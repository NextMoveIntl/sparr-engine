#!/usr/bin/env node
// TikTok API v2 for the Sparr content engine. No dependencies.
//
//   node engine/tt.mjs auth                 one-time browser login, stores the tokens
//   node engine/tt.mjs whoami               the account this token belongs to, with follower stats
//   node engine/tt.mjs videos [--json]      every public video with views, likes, comments, shares
//   node engine/tt.mjs creator              what TikTok lets this account post right now
//   node engine/tt.mjs draft <queue-dir> [--commit]   send the reel to the account's TikTok inbox as a draft
//   node engine/tt.mjs post <queue-dir> [--test]      direct post, SELF_ONLY (see the note below)
//   node engine/tt.mjs status <publish-id>  where an upload is
//   node engine/tt.mjs seal                 encrypt the credentials into data/secrets/tt_token.enc for CI
//
// What TikTok allows (developers.tiktok.com, read 2026-11-28):
//   - Reading is open: user.info.stats and video.list give followers and per-video counts.
//     The API has NO watch time, completion rate, reach or traffic source. Those live only in the app.
//   - Direct Post from an unaudited app is forced to SELF_ONLY and the account must be PRIVATE at the
//     moment of posting. The audit rejects "a utility tool to help upload contents to the account(s)
//     you or your team manages", which is exactly this. So `post` is for testing only.
//   - `draft` sends the file to the account's inbox; a person opens the notification in the TikTok
//     app and posts it. At most 5 pending drafts in 24 hours.
//
// Credentials, first match wins:
//   1. data/secrets/tt_token.enc + ENGINE_KEY                          (CI)
//   2. <keys>/tiktok.txt (client key on line 1, secret on line 2) + <keys>/tiktok_token.json
//      keys = TT_KEYS_DIR or ../../sparr keys
// TikTok ROTATES the refresh token: every refresh returns a new one and kills the old. This file
// writes the new one back wherever the old one came from, every time. In CI the changed
// data/secrets/tt_token.enc must be committed by the workflow or the next run is locked out.

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import crypto from "node:crypto";
import readline from "node:readline";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const NL = String.fromCharCode(10);
const API = "https://open.tiktokapis.com/v2";
const SCOPES = (process.env.TT_SCOPES ?? "user.info.basic,user.info.profile,user.info.stats,video.list,video.upload,video.publish").split(",");
// Register this exact URI on the app's Desktop platform (Login Kit). Override with TT_REDIRECT;
// an https one (Web platform) switches to paste-the-code mode.
const REDIRECT = process.env.TT_REDIRECT ?? "http://127.0.0.1:8721/callback/";

const KEYS = process.env.TT_KEYS_DIR ?? path.resolve(ROOT, "..", "..", "sparr keys");
const CLIENT_FILE = path.join(KEYS, "tiktok.txt");
const TOKEN_FILE = path.join(KEYS, "tiktok_token.json");
const ENC = path.join(HERE, "../data/secrets/tt_token.enc"); // sealed, in the private state repo
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function readClientFile() {
  if (!fs.existsSync(CLIENT_FILE)) throw new Error(`missing ${CLIENT_FILE} (client key on line 1, client secret on line 2)`);
  const [client_key, client_secret] = fs.readFileSync(CLIENT_FILE, "utf8").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!client_key || !client_secret) throw new Error(`${CLIENT_FILE} needs two lines: client key, then client secret`);
  return { client_key, client_secret };
}

const kdf = (salt) => crypto.scryptSync(process.env.ENGINE_KEY, salt, 32);
function sealCreds(creds) {
  if (!process.env.ENGINE_KEY) throw new Error("ENGINE_KEY is not set");
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", kdf(salt), iv);
  const body = Buffer.concat([c.update(JSON.stringify(creds), "utf8"), c.final()]);
  fs.writeFileSync(ENC, JSON.stringify({ v: 1, saved: new Date().toISOString().slice(0, 10), salt: salt.toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), body: body.toString("base64") }) + NL);
}
const fromEnc = () => Boolean(process.env.ENGINE_KEY) && fs.existsSync(ENC);
function openCreds() {
  if (fromEnc()) {
    const j = JSON.parse(fs.readFileSync(ENC, "utf8"));
    const d = crypto.createDecipheriv("aes-256-gcm", kdf(Buffer.from(j.salt, "base64")), Buffer.from(j.iv, "base64"));
    d.setAuthTag(Buffer.from(j.tag, "base64"));
    return JSON.parse(Buffer.concat([d.update(Buffer.from(j.body, "base64")), d.final()]).toString("utf8"));
  }
  if (!fs.existsSync(TOKEN_FILE)) throw new Error(`not logged in: run "node engine/tt.mjs auth" first (no ${TOKEN_FILE})`);
  return { ...readClientFile(), ...JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8")) };
}
// Persist a token response. Local file when the keys folder is there, and the sealed copy when ENGINE_KEY is set.
function saveTokens(client, j) {
  const now = Date.now();
  const t = {
    refresh_token: j.refresh_token,
    refresh_until: new Date(now + (j.refresh_expires_in ?? 180 * 86400) * 1000).toISOString(),
    access_token: j.access_token,
    access_until: new Date(now + (j.expires_in - 120) * 1000).toISOString(),
    open_id: j.open_id, scope: j.scope, saved: new Date(now).toISOString(),
  };
  if (fs.existsSync(KEYS)) fs.writeFileSync(TOKEN_FILE, JSON.stringify(t, null, 1) + NL);
  if (process.env.ENGINE_KEY) sealCreds({ ...client, ...t });
  return t;
}

async function tokenCall(params) {
  const res = await fetch(`${API}/oauth/token/`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "Cache-Control": "no-cache" }, body: new URLSearchParams(params).toString() });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error || !j.access_token) {
    const hint = j.error === "invalid_grant" ? ' (the login expired, was revoked, or an older refresh token was used: run "node engine/tt.mjs auth" again)' : "";
    throw new Error(`token ${res.status}: ${j.error ?? "?"} ${j.error_description ?? ""}${hint}`);
  }
  return j;
}

let cached;
async function accessToken() {
  if (cached && cached.until > Date.now()) return cached.token;
  const c = openCreds();
  if (c.access_token && Date.parse(c.access_until) > Date.now()) { cached = { token: c.access_token, until: Date.parse(c.access_until) }; return cached.token; }
  const client = { client_key: c.client_key, client_secret: c.client_secret };
  const j = await tokenCall({ ...client, grant_type: "refresh_token", refresh_token: c.refresh_token });
  const t = saveTokens(client, j); // the old refresh token is dead from here on
  // TikTok keeps ONE live refresh token. Once the engine is hosted, the sealed copy in the repo is that
  // one; a refresh made anywhere else locks the hosted engine out until the new copy is pushed.
  if (!process.env.GITHUB_ACTIONS && fs.existsSync(ENC)) console.error("WARNING: the TikTok login was just renewed on this machine. The hosted engine's copy (data/secrets/tt_token.enc) is now dead. Run `node engine/tt.mjs seal` with ENGINE_KEY set, then commit and push data/secrets/tt_token.enc.");
  cached = { token: t.access_token, until: Date.parse(t.access_until) };
  return cached.token;
}

async function api(p, { fields, body, method } = {}) {
  const url = new URL(`${API}/${p}`);
  if (fields) url.searchParams.set("fields", fields);
  for (let attempt = 0; ; attempt++) {
    const headers = { Authorization: `Bearer ${await accessToken()}` };
    if (body) headers["Content-Type"] = "application/json; charset=UTF-8";
    let res, json;
    try {
      res = await fetch(url, { method: method ?? (body ? "POST" : "GET"), headers, body: body ? JSON.stringify(body) : undefined });
      json = await res.json();
    } catch (e) {
      if (attempt < 3) { await sleep(2000 * (attempt + 1)); continue; }
      throw e;
    }
    const code = json.error?.code;
    if (res.ok && (!code || code === "ok")) return json.data ?? {};
    if ((res.status >= 500 || res.status === 429) && attempt < 3) { await sleep(5000 * (attempt + 1)); continue; }
    throw new Error(`TikTok ${res.status} ${code ?? ""}: ${json.error?.message ?? JSON.stringify(json).slice(0, 300)} (log ${json.error?.log_id ?? "-"})`);
  }
}

function openBrowser(url) {
  const [cmd, args] = process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  try { spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref(); } catch { /* the URL is printed too */ }
}

async function auth() {
  const client = readClientFile();
  const loopback = REDIRECT.startsWith("http://");
  const state = crypto.randomBytes(16).toString("hex");
  // TikTok's desktop PKCE wants the SHA-256 as HEX, not base64url. TT_PKCE=b64 if that ever changes.
  const verifier = crypto.randomBytes(48).toString("base64url");
  const hash = crypto.createHash("sha256").update(verifier);
  const challenge = process.env.TT_PKCE === "b64" ? hash.digest("base64url") : hash.digest("hex");
  const url = new URL("https://www.tiktok.com/v2/auth/authorize/");
  const q = { client_key: client.client_key, response_type: "code", scope: SCOPES.join(","), redirect_uri: REDIRECT, state };
  if (loopback) Object.assign(q, { code_challenge: challenge, code_challenge_method: "S256" });
  for (const [k, v] of Object.entries(q)) url.searchParams.set(k, v);
  console.log("Opening the browser. Log in as the Sparr TikTok account and approve every permission." + NL + "If it does not open, paste this:" + NL + NL + url.toString() + NL);

  let code;
  if (loopback) {
    const r = new URL(REDIRECT);
    const server = http.createServer();
    await new Promise((ok, bad) => server.once("error", bad).listen(+r.port, r.hostname, ok));
    if (!process.env.TT_NO_OPEN) openBrowser(url.toString());
    code = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("no login within 10 minutes")), 10 * 60e3);
      server.on("request", (req, res) => {
        const p = new URL(req.url, REDIRECT).searchParams;
        if (!p.has("code") && !p.has("error")) { res.writeHead(404).end(); return; }
        const ok = p.get("state") === state && p.has("code");
        const why = p.get("error_description") ?? p.get("error") ?? "state mismatch";
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(`<body style="font:18px system-ui;padding:48px">${ok ? "Sparr is connected to TikTok. You can close this tab." : "Login failed: " + why.replace(/[<>&]/g, "")}</body>`);
        clearTimeout(timer);
        ok ? resolve(p.get("code")) : reject(new Error(`login failed: ${why}`));
      });
    }).finally(() => server.close());
  } else {
    if (!process.env.TT_NO_OPEN) openBrowser(url.toString());
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const pasted = await new Promise((r) => rl.question("After approving, paste the full address the browser landed on: ", r));
    rl.close();
    const p = new URL(pasted.trim()).searchParams;
    if (p.get("state") !== state || !p.has("code")) throw new Error(`login failed: ${p.get("error_description") ?? p.get("error") ?? "state mismatch"}`);
    code = p.get("code");
  }
  const params = { ...client, code, grant_type: "authorization_code", redirect_uri: REDIRECT };
  if (loopback) params.code_verifier = verifier;
  const j = await tokenCall(params);
  const t = saveTokens(client, j);
  cached = { token: t.access_token, until: Date.parse(t.access_until) };
  console.log(`tokens saved to ${TOKEN_FILE} (refresh token good until ${t.refresh_until.slice(0, 10)})`);
  const granted = (j.scope ?? "").split(",");
  const missing = SCOPES.filter((s) => !granted.includes(s));
  if (missing.length) console.log(`WARNING: not granted: ${missing.join(", ")}`);
  await whoami();
}

async function me() {
  const scope = openCreds().scope ?? "";
  const f = ["open_id", "display_name", "avatar_url"];
  if (scope.includes("user.info.profile")) f.push("username", "bio_description", "is_verified", "profile_deep_link");
  if (scope.includes("user.info.stats")) f.push("follower_count", "following_count", "likes_count", "video_count");
  return (await api("user/info/", { fields: f.join(",") })).user;
}
async function whoami() { const { avatar_url, ...u } = await me(); console.log(JSON.stringify(u, null, 1)); }

const VIDEO_FIELDS = "id,create_time,title,video_description,duration,share_url,cover_image_url,view_count,like_count,comment_count,share_count";
async function listVideos() {
  const out = [];
  for (let cursor; ; ) {
    const d = await api("video/list/", { fields: VIDEO_FIELDS, body: cursor ? { max_count: 20, cursor } : { max_count: 20 } });
    out.push(...(d.videos ?? []));
    if (!d.has_more) break;
    cursor = d.cursor;
  }
  return out;
}
async function videos(json) {
  const v = await listVideos();
  if (json) { console.log(JSON.stringify(v.map(({ cover_image_url, ...x }) => x), null, 1)); return; }
  const total = v.reduce((n, x) => n + (x.view_count ?? 0), 0);
  console.log(`${v.length} public videos, ${total.toLocaleString("en")} views in total` + NL);
  for (const x of v) {
    const day = new Date(x.create_time * 1000).toISOString().slice(0, 10);
    const text = (x.title || x.video_description || "").replace(/\s+/g, " ").slice(0, 60);
    console.log(`${day}  ${String(x.view_count ?? 0).padStart(9)} views  ${String(x.like_count ?? 0).padStart(7)} likes  ${String(x.comment_count ?? 0).padStart(5)} c  ${String(x.share_count ?? 0).padStart(5)} s  ${String(x.duration ?? "?").padStart(3)}s  ${text}`);
  }
}

async function creator() { console.log(JSON.stringify(await api("post/publish/creator_info/query/", { method: "POST" }), null, 1)); }

// <5 MB must go whole; a chunk is 5-64 MB; the last chunk carries the remainder (up to 128 MB).
function chunkPlan(size) {
  const MB = 1048576;
  if (size <= 64 * MB) return { chunk_size: size, total_chunk_count: 1 };
  const chunk_size = 10 * MB;
  return { chunk_size, total_chunk_count: Math.floor(size / chunk_size) };
}
async function sendBytes(uploadUrl, file, size, plan) {
  const fd = fs.openSync(file, "r");
  try {
    for (let i = 0; i < plan.total_chunk_count; i++) {
      const start = i * plan.chunk_size;
      const end = i === plan.total_chunk_count - 1 ? size - 1 : start + plan.chunk_size - 1;
      const buf = Buffer.alloc(end - start + 1);
      fs.readSync(fd, buf, 0, buf.length, start);
      for (let attempt = 0; ; attempt++) {
        const res = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": "video/mp4", "Content-Length": String(buf.length), "Content-Range": `bytes ${start}-${end}/${size}` }, body: buf });
        if (res.status === 201 || res.status === 206 || res.ok) break;
        if (res.status >= 500 && attempt < 3) { await sleep(5000 * (attempt + 1)); continue; }
        throw new Error(`upload chunk ${i + 1}/${plan.total_chunk_count} ${res.status}: ${(await res.text()).slice(0, 300)}`);
      }
    }
  } finally { fs.closeSync(fd); }
}
async function waitFor(publishId, done) {
  let d;
  for (let i = 0; i < 40; i++) {
    await sleep(5000);
    d = await api("post/publish/status/fetch/", { body: { publish_id: publishId } });
    if (d.status === "FAILED") throw new Error(`TikTok failed the upload: ${d.fail_reason ?? "no reason given"}`);
    if (done.includes(d.status)) return d;
  }
  return d;
}

function readPost(dir) {
  if (!dir) throw new Error("usage: tt.mjs draft|post <queue-dir>");
  const pfile = path.join(dir, "post.json");
  const post = JSON.parse(fs.readFileSync(pfile, "utf8"));
  const video = post.kind === "reel" ? path.join(dir, post.video) : null;
  const caption = fs.readFileSync(path.join(dir, post.caption_file ?? "caption.txt"), "utf8").trim();
  return { pfile, post, video, caption: post.tiktok?.caption ?? caption };
}

async function draft(dir, { commit, force }) {
  const { pfile, post, video, caption } = readPost(dir);
  if (!video) { console.log(`${post.kind} is not a video; nothing to send to TikTok`); return; }
  if (post.tiktok_draft?.publish_id && !force) throw new Error(`already sent as draft ${post.tiktok_draft.publish_id}; pass --force to send again`);
  const size = fs.statSync(video).size, plan = chunkPlan(size);
  console.log(`reel ${video} (${(size / 1048576).toFixed(1)} MB, ${plan.total_chunk_count} chunk)  mode ${commit ? "COMMIT" : "dry run"}`);
  console.log("A draft carries no caption. Paste this one in the app:" + NL + NL + caption + NL);
  if (!commit) return;
  const init = await api("post/publish/inbox/video/init/", { body: { source_info: { source: "FILE_UPLOAD", video_size: size, ...plan } } });
  await sendBytes(init.upload_url, video, size, plan);
  const st = await waitFor(init.publish_id, ["SEND_TO_USER_INBOX", "PUBLISH_COMPLETE"]);
  post.tiktok_draft = { publish_id: init.publish_id, sent_utc: new Date().toISOString(), status: st?.status ?? null };
  fs.writeFileSync(pfile, JSON.stringify(post, null, 1) + NL);
  console.log(`DRAFT SENT ${init.publish_id}  status ${st?.status}. Open the TikTok app, tap the inbox notification, paste the caption, post.`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `tiktok_publish_id=${init.publish_id}${NL}`);
}

async function post(dir, { test, force }) {
  const { pfile, post, video, caption } = readPost(dir);
  if (!video) { console.log(`${post.kind} is not a video; nothing to send to TikTok`); return; }
  if (post.tiktok_video?.publish_id && !force) throw new Error(`already posted as ${post.tiktok_video.publish_id}; pass --force to post again`);
  const info = await api("post/publish/creator_info/query/", { method: "POST" });
  const size = fs.statSync(video).size, plan = chunkPlan(size);
  const post_info = { title: [...caption].slice(0, 2200).join(""), privacy_level: "SELF_ONLY", disable_comment: Boolean(info.comment_disabled), disable_duet: true, disable_stitch: true };
  console.log(`reel ${video} (${(size / 1048576).toFixed(1)} MB)  as @${info.creator_username}  mode ${test ? "TEST (SELF_ONLY)" : "dry run"}`);
  console.log(`TikTok offers: ${(info.privacy_level_options ?? []).join(", ")}; this app is unaudited, so only SELF_ONLY goes through, and only while the account is private.`);
  console.log(JSON.stringify(post_info, null, 1));
  if (!test) return;
  const init = await api("post/publish/video/init/", { body: { post_info, source_info: { source: "FILE_UPLOAD", video_size: size, ...plan } } });
  await sendBytes(init.upload_url, video, size, plan);
  const st = await waitFor(init.publish_id, ["PUBLISH_COMPLETE"]);
  post.tiktok_video = { publish_id: init.publish_id, posted_utc: new Date().toISOString(), status: st?.status ?? null, privacy: "SELF_ONLY", ids: st?.publicaly_available_post_id ?? [] };
  fs.writeFileSync(pfile, JSON.stringify(post, null, 1) + NL);
  console.log(`TEST POST ${init.publish_id}  status ${st?.status}  (visible to the account only)`);
}

// The numbers TikTok gives, kept per day so the analyst can see a video grow. TikTok's API has no
// watch time, completion or reach: views, likes, comments and shares are all there is.
async function pull() {
  const now = new Date(), at = now.toISOString().slice(0, 16) + "Z";
  const dir = path.join(ROOT, "data", "tiktok");
  fs.mkdirSync(dir, { recursive: true });
  const read = (f, d) => (fs.existsSync(path.join(dir, f)) ? JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) : d);
  const { avatar_url, open_id, ...u } = await me();
  const acct = read("account.json", { history: [] });
  const point = { at, followers: u.follower_count ?? null, likes: u.likes_count ?? null, videos: u.video_count ?? null };
  acct.history = [...acct.history.filter((h) => h.at.slice(0, 10) !== at.slice(0, 10)), point];
  fs.writeFileSync(path.join(dir, "account.json"), JSON.stringify({ username: u.username ?? null, latest: point, history: acct.history }, null, 1) + NL);
  const prev = Object.fromEntries(read("videos.json", []).map((v) => [v.id, v]));
  const list = (await listVideos()).map((x) => {
    const p = { at, views: x.view_count ?? 0, likes: x.like_count ?? 0, comments: x.comment_count ?? 0, shares: x.share_count ?? 0 };
    const history = [...(prev[x.id]?.history ?? []).filter((h) => h.at.slice(0, 10) !== at.slice(0, 10)), p];
    const created = new Date(x.create_time * 1000);
    return { id: x.id, posted_utc: created.toISOString(), posted_amman: new Date(created.getTime() + 3 * 3600e3).toISOString().slice(0, 16).replace("T", " "), text: (x.title || x.video_description || "").replace(/\s+/g, " ").slice(0, 200), duration_s: x.duration ?? null, url: x.share_url ?? null, library: prev[x.id]?.library ?? null, latest: p, history };
  }).sort((a, b) => b.posted_utc.localeCompare(a.posted_utc));
  fs.writeFileSync(path.join(dir, "videos.json"), JSON.stringify(list, null, 1) + NL);
  console.log(`tiktok: ${list.length} videos, ${list.reduce((n, v) => n + v.latest.views, 0).toLocaleString("en")} views, ${point.followers} followers`);
}

async function status(id) { console.log(JSON.stringify(await api("post/publish/status/fetch/", { body: { publish_id: id } }), null, 1)); }
async function seal() { sealCreds(openCreds()); console.log("sealed into data/secrets/tt_token.enc"); }

const [cmd, arg, ...rest] = process.argv.slice(2);
const flags = [arg, ...rest];
const has = (f) => flags.includes(f);
const run = {
  auth, whoami, creator, seal, pull,
  videos: () => videos(has("--json")),
  status: () => status(arg),
  draft: () => draft(arg, { commit: has("--commit"), force: has("--force") }),
  post: () => post(arg, { test: has("--test"), force: has("--force") }),
}[cmd];
if (!run) { console.error("usage: tt.mjs auth | whoami | pull | videos [--json] | creator | draft <dir> [--commit] | post <dir> [--test] | status <publish-id> | seal"); process.exit(2); }
run().catch((e) => { console.error(e.message); process.exit(1); });
