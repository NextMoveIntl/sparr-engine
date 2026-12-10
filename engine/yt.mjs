#!/usr/bin/env node
// YouTube Data API v3 for the Sparr content engine. No dependencies.
//
//   node engine/yt.mjs auth                      one-time browser login, stores the refresh token
//   node engine/yt.mjs whoami                    the channel this token posts to
//   node engine/yt.mjs upload <queue-dir> [--commit] [--test] [--force]
//   node engine/yt.mjs delete <video-id>         remove a video (test uploads)
//   node engine/yt.mjs seal                      encrypt the credentials into data/secrets/yt_token.enc for CI
//
// upload reads the same <queue-dir>/post.json the Instagram publisher reads (kind "reel" only) and
// sends the file's bytes; YouTube needs no public URL. Optional per-post overrides:
//   "youtube": { "title": "...", "description": "...", "tags": ["..."], "privacy": "public" }
// Without them the title is the caption's first line and the description is the caption.
//   (no flag)  dry run: prints what would be sent, uploads nothing
//   --test     uploads as PRIVATE
//   --commit   uploads with the post's privacy (default public)
//
// Credentials, first match wins:
//   1. data/secrets/yt_token.enc + ENGINE_KEY                     (CI)
//   2. YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN     (env or engine/.env)
//   3. <keys>/youtube_client.json + <keys>/youtube_token.json   (local; keys = YT_KEYS_DIR or ../../sparr keys)

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const NL = String.fromCharCode(10);
const API = "https://www.googleapis.com/youtube/v3";
const SCOPES = [
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube.force-ssl", // read the channel, list and reply to comments
  "https://www.googleapis.com/auth/yt-analytics.readonly",
];

function loadEnv() {
  const p = path.join(HERE, ".env");
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}
loadEnv();

const KEYS = process.env.YT_KEYS_DIR ?? path.resolve(ROOT, "..", "..", "sparr keys");
const CLIENT_FILE = path.join(KEYS, "youtube_client.json");
const TOKEN_FILE = path.join(KEYS, "youtube_token.json");
const ENC = path.join(HERE, "../data/secrets/yt_token.enc"); // sealed, in the private state repo
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function readClientFile() {
  if (!fs.existsSync(CLIENT_FILE)) throw new Error(`missing ${CLIENT_FILE} (the OAuth client JSON downloaded from Google Cloud, type Desktop app)`);
  const j = JSON.parse(fs.readFileSync(CLIENT_FILE, "utf8"));
  const c = j.installed;
  if (!c) throw new Error(`${CLIENT_FILE} is a "${Object.keys(j)[0]}" client; create the OAuth client as type "Desktop app" and download that one`);
  return { client_id: c.client_id, client_secret: c.client_secret };
}

const kdf = (salt) => crypto.scryptSync(process.env.ENGINE_KEY, salt, 32);
function sealCreds(creds) {
  if (!process.env.ENGINE_KEY) throw new Error("ENGINE_KEY is not set");
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", kdf(salt), iv);
  const body = Buffer.concat([c.update(JSON.stringify(creds), "utf8"), c.final()]);
  fs.writeFileSync(ENC, JSON.stringify({ v: 1, saved: new Date().toISOString().slice(0, 10), salt: salt.toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), body: body.toString("base64") }) + NL);
}
function openCreds() {
  if (process.env.ENGINE_KEY && fs.existsSync(ENC)) {
    const j = JSON.parse(fs.readFileSync(ENC, "utf8"));
    const d = crypto.createDecipheriv("aes-256-gcm", kdf(Buffer.from(j.salt, "base64")), Buffer.from(j.iv, "base64"));
    d.setAuthTag(Buffer.from(j.tag, "base64"));
    return JSON.parse(Buffer.concat([d.update(Buffer.from(j.body, "base64")), d.final()]).toString("utf8"));
  }
  const e = process.env;
  if (e.YT_CLIENT_ID && e.YT_CLIENT_SECRET && e.YT_REFRESH_TOKEN) return { client_id: e.YT_CLIENT_ID, client_secret: e.YT_CLIENT_SECRET, refresh_token: e.YT_REFRESH_TOKEN };
  if (!fs.existsSync(TOKEN_FILE)) throw new Error(`not logged in: run "node engine/yt.mjs auth" first (no ${TOKEN_FILE})`);
  return { ...readClientFile(), refresh_token: JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8")).refresh_token };
}

async function tokenCall(params) {
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params).toString() });
  const j = await res.json();
  if (!res.ok) {
    const hint = j.error === "invalid_grant" ? ' (the login was revoked or expired: run "node engine/yt.mjs auth" again; if it expires weekly the consent screen is still in Testing)' : "";
    throw new Error(`token ${res.status}: ${j.error} ${j.error_description ?? ""}${hint}`);
  }
  return j;
}

let cached;
async function accessToken() {
  if (cached && cached.until > Date.now()) return cached.token;
  const c = openCreds();
  const j = await tokenCall({ client_id: c.client_id, client_secret: c.client_secret, refresh_token: c.refresh_token, grant_type: "refresh_token" });
  cached = { token: j.access_token, until: Date.now() + (j.expires_in - 120) * 1000 };
  return cached.token;
}

async function api(p, params = {}, { method = "GET", body } = {}) {
  const url = new URL(`${API}/${p}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  for (let attempt = 0; ; attempt++) {
    const headers = { Authorization: `Bearer ${await accessToken()}` };
    if (body) headers["Content-Type"] = "application/json";
    let res, json;
    try {
      res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
      json = await res.json();
    } catch (e) {
      if (attempt < 3) { await sleep(2000 * (attempt + 1)); continue; }
      throw e;
    }
    if (res.ok) return json;
    if (res.status >= 500 && attempt < 3) { await sleep(3000 * (attempt + 1)); continue; }
    throw new Error(`YouTube ${res.status}: ${JSON.stringify(json.error?.errors?.[0] ?? json.error ?? json).slice(0, 400)}`);
  }
}

function openBrowser(url) {
  const [cmd, args] = process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  try { spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref(); } catch { /* the URL is printed too */ }
}

async function auth() {
  const client = readClientFile();
  const verifier = crypto.randomBytes(48).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  const state = crypto.randomBytes(16).toString("hex");
  const server = http.createServer();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  for (const [k, v] of Object.entries({ client_id: client.client_id, redirect_uri: redirect, response_type: "code", scope: SCOPES.join(" "), access_type: "offline", prompt: "consent", state, code_challenge: challenge, code_challenge_method: "S256" })) url.searchParams.set(k, v);
  console.log("Opening the browser. Sign in with the Google account that owns the Sparr channel, and pick the Sparr channel if asked." + NL + "If it does not open, paste this:" + NL + NL + url.toString() + NL);
  if (!process.env.YT_NO_OPEN) openBrowser(url.toString()); // YT_NO_OPEN=1: open the printed link yourself, in the browser profile that owns the channel
  const code = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("no login within 10 minutes")), 10 * 60e3);
    server.on("request", (req, res) => {
      const q = new URL(req.url, redirect).searchParams;
      if (!q.has("code") && !q.has("error")) { res.writeHead(404).end(); return; }
      const ok = q.get("state") === state && q.has("code");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(`<body style="font:18px system-ui;padding:48px">${ok ? "Sparr is connected to YouTube. You can close this tab." : "Login failed: " + (q.get("error") ?? "state mismatch")}</body>`);
      clearTimeout(timer);
      ok ? resolve(q.get("code")) : reject(new Error(`login failed: ${q.get("error") ?? "state mismatch"}`));
    });
  }).finally(() => server.close());
  const j = await tokenCall({ client_id: client.client_id, client_secret: client.client_secret, code, code_verifier: verifier, redirect_uri: redirect, grant_type: "authorization_code" });
  if (!j.refresh_token) throw new Error("Google returned no refresh token; remove the app at myaccount.google.com/permissions and run auth again");
  fs.writeFileSync(TOKEN_FILE, JSON.stringify({ refresh_token: j.refresh_token, scope: j.scope, saved: new Date().toISOString() }, null, 1) + NL);
  console.log(`refresh token saved to ${TOKEN_FILE}`);
  const missing = SCOPES.filter((s) => !j.scope.split(" ").includes(s));
  if (missing.length) console.log(`WARNING: these permissions were not ticked on the consent screen: ${missing.join(", ")}`);
  if (process.env.ENGINE_KEY) { sealCreds({ ...client, refresh_token: j.refresh_token }); console.log("sealed into data/secrets/yt_token.enc"); }
  cached = { token: j.access_token, until: Date.now() + (j.expires_in - 120) * 1000 };
  await whoami();
}

async function whoami() {
  const r = await api("channels", { part: "snippet,statistics,status", mine: "true" });
  const c = r.items?.[0];
  if (!c) throw new Error("this Google login has no YouTube channel; run auth again and pick the Sparr channel");
  console.log(JSON.stringify({ id: c.id, title: c.snippet.title, handle: c.snippet.customUrl ?? null, url: `https://www.youtube.com/channel/${c.id}`, subscribers: +c.statistics.subscriberCount, videos: +c.statistics.videoCount, views: +c.statistics.viewCount, long_uploads: c.status?.longUploadsStatus ?? null }, null, 1));
}

async function seal() { sealCreds(openCreds()); console.log("sealed into data/secrets/yt_token.enc"); }

const clean = (s) => s.replace(/[<>]/g, "").trim();
function metadata(dir, post, { commit }) {
  const caption = fs.readFileSync(path.join(dir, post.caption_file ?? "caption.txt"), "utf8").trim();
  const y = post.youtube ?? {};
  let title = clean(y.title ?? caption.split(/\r?\n/).find((l) => l.trim() && !l.trim().startsWith("#")) ?? "");
  if (!title) throw new Error("no title: the caption has no text line and post.json has no youtube.title");
  if ([...title].length > 100) title = [...title].slice(0, 99).join("").trimEnd() + "…";
  // YouTube has no bio link: the caption's «الرابط بالبايو» becomes the address itself.
  const description = clean(y.description ?? caption.replace(/الرابط بالبايو/g, "sparr.world"));
  if (Buffer.byteLength(description, "utf8") > 5000) throw new Error("description is over YouTube's 5000 bytes");
  const tags = y.tags ?? [...new Set((caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((t) => t.slice(1)))].slice(0, 15);
  return {
    snippet: { title, description, tags, categoryId: "17", defaultLanguage: y.language ?? "ar", defaultAudioLanguage: y.language ?? "ar" },
    // "youtube": { "publishAt": "2026-11-29T15:00:00Z" } schedules it: YouTube holds it private and makes it public at that time.
    status: { privacyStatus: commit && !y.publishAt ? (y.privacy ?? "public") : "private", ...(commit && y.publishAt ? { publishAt: y.publishAt } : {}), selfDeclaredMadeForKids: false, embeddable: true },
  };
}

async function upload(dir, { commit, test, force }) {
  if (!dir) throw new Error("usage: yt.mjs upload <queue-dir> [--commit|--test]");
  const pfile = path.join(dir, "post.json");
  const post = JSON.parse(fs.readFileSync(pfile, "utf8"));
  if (post.kind !== "reel") { console.log(`${post.kind} is not a video; nothing to upload to YouTube`); return; }
  if (post.youtube_video?.id && !force) throw new Error(`already uploaded as ${post.youtube_video.url}; pass --force to upload again`);
  const video = path.resolve(dir, post.video);
  const size = fs.statSync(video).size;
  const meta = metadata(dir, post, { commit });
  console.log(`reel ${video} (${(size / 1048576).toFixed(1)} MB)  mode ${commit ? "COMMIT" : test ? "TEST (private)" : "dry run"}`);
  console.log(JSON.stringify(meta, null, 1));
  if (!commit && !test) return;
  const start = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=" + (commit ? "true" : "false"), {
    method: "POST",
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": String(size), "X-Upload-Content-Type": "video/mp4" },
    body: JSON.stringify(meta),
  });
  if (!start.ok) throw new Error(`upload start ${start.status}: ${(await start.text()).slice(0, 400)}`);
  const session = start.headers.get("location");
  const bytes = fs.readFileSync(video);
  let v;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(session, { method: "PUT", headers: { "Content-Type": "video/mp4", "Content-Length": String(size) }, body: bytes });
    if (res.ok) { v = await res.json(); break; }
    if (res.status >= 500 && attempt < 3) { await sleep(5000 * (attempt + 1)); continue; }
    throw new Error(`upload ${res.status}: ${(await res.text()).slice(0, 400)}`);
  }
  const url = `https://www.youtube.com/shorts/${v.id}`;
  console.log(`uploaded ${v.id}, waiting for YouTube to process it`);
  // Read it back: an unaudited API project gets its uploads locked private whatever was asked for.
  let st = v.status;
  for (let i = 0; i < 20; i++) {
    await sleep(6000);
    const r = await api("videos", { part: "status,processingDetails", id: v.id });
    st = r.items?.[0]?.status ?? st;
    if (st.uploadStatus !== "uploaded") break;
  }
  if (st.uploadStatus === "rejected" || st.uploadStatus === "failed") throw new Error(`YouTube ${st.uploadStatus} the video: ${st.rejectionReason ?? st.failureReason ?? ""} ${url}`);
  if (st.privacyStatus !== meta.status.privacyStatus) console.log(`WARNING: asked for ${meta.status.privacyStatus}, YouTube set ${st.privacyStatus}. The API project is probably not audited yet.`);
  post.youtube_video = { id: v.id, url, uploaded_utc: new Date().toISOString(), privacy: st.privacyStatus, upload_status: st.uploadStatus, ...(st.publishAt ? { publish_at: st.publishAt } : {}) };
  fs.writeFileSync(pfile, JSON.stringify(post, null, 1) + NL);
  console.log(`${!commit ? "TEST UPLOAD" : st.publishAt ? "SCHEDULED for " + st.publishAt : "PUBLISHED"} ${url}  privacy ${st.privacyStatus}  status ${st.uploadStatus}`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `youtube_id=${v.id}${NL}youtube_url=${url}${NL}`);
}

const [cmd, arg, ...rest] = process.argv.slice(2);
const flags = [arg, ...rest];
async function remove(id) {
  const res = await fetch(`${API}/videos?id=${encodeURIComponent(id)}`, { method: "DELETE", headers: { Authorization: `Bearer ${await accessToken()}` } });
  if (res.status !== 204) throw new Error(`delete ${res.status}: ${(await res.text()).slice(0, 300)}`);
  console.log(`deleted ${id}`);
}
// The channel's numbers, kept per day. Views, likes and comments come from the Data API. Average view
// duration and percentage come from the Analytics API when it is enabled on the Cloud project; without
// it those two stay null and nothing else breaks.
async function pull() {
  const now = new Date(), at = now.toISOString().slice(0, 16) + "Z";
  const dir = path.join(ROOT, "data", "youtube");
  fs.mkdirSync(dir, { recursive: true });
  const read = (f, d) => (fs.existsSync(path.join(dir, f)) ? JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) : d);
  const ch = (await api("channels", { part: "snippet,statistics,contentDetails", mine: "true" })).items?.[0];
  if (!ch) throw new Error("this login has no YouTube channel");
  const acct = read("account.json", { history: [] });
  const point = { at, subscribers: +ch.statistics.subscriberCount, views: +ch.statistics.viewCount, videos: +ch.statistics.videoCount };
  acct.history = [...acct.history.filter((h) => h.at.slice(0, 10) !== at.slice(0, 10)), point];
  fs.writeFileSync(path.join(dir, "account.json"), JSON.stringify({ channel: ch.id, handle: ch.snippet.customUrl ?? null, latest: point, history: acct.history }, null, 1) + NL);
  const ids = [];
  for (let pageToken; ; ) {
    const r = await api("playlistItems", { part: "contentDetails", playlistId: ch.contentDetails.relatedPlaylists.uploads, maxResults: "50", ...(pageToken ? { pageToken } : {}) }).catch(() => ({ items: [] })); // an empty channel has no uploads playlist yet
    ids.push(...(r.items ?? []).map((i) => i.contentDetails.videoId));
    if (!r.nextPageToken) break;
    pageToken = r.nextPageToken;
  }
  const watch = {};
  if (ids.length) {
    try {
      const u = new URL("https://youtubeanalytics.googleapis.com/v2/reports");
      for (const [k, v] of Object.entries({ ids: "channel==MINE", startDate: "2026-01-01", endDate: now.toISOString().slice(0, 10), metrics: "views,averageViewDuration,averageViewPercentage,subscribersGained", dimensions: "video", sort: "-views", maxResults: "200" })) u.searchParams.set(k, v);
      const res = await fetch(u, { headers: { Authorization: `Bearer ${await accessToken()}` } });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error?.message ?? String(res.status));
      for (const [id, , dur, pc, subs] of j.rows ?? []) watch[id] = { avg_view_s: dur, avg_view_pct: pc, subscribers_gained: subs };
    } catch (e) { console.error(`youtube analytics not read (${String(e.message).slice(0, 140)}): watch time stays empty`); }
  }
  const prev = Object.fromEntries(read("videos.json", []).map((v) => [v.id, v]));
  const list = [];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await api("videos", { part: "snippet,statistics,status,contentDetails", id: ids.slice(i, i + 50).join(",") });
    for (const v of r.items ?? []) {
      const p = { at, views: +(v.statistics.viewCount ?? 0), likes: +(v.statistics.likeCount ?? 0), comments: +(v.statistics.commentCount ?? 0), ...(watch[v.id] ?? { avg_view_s: null, avg_view_pct: null, subscribers_gained: null }) };
      const history = [...(prev[v.id]?.history ?? []).filter((h) => h.at.slice(0, 10) !== at.slice(0, 10)), p];
      list.push({ id: v.id, url: `https://www.youtube.com/shorts/${v.id}`, posted_utc: v.snippet.publishedAt, posted_amman: new Date(Date.parse(v.snippet.publishedAt) + 3 * 3600e3).toISOString().slice(0, 16).replace("T", " "), title: v.snippet.title, privacy: v.status.privacyStatus, library: prev[v.id]?.library ?? null, latest: p, history });
    }
  }
  list.sort((a, b) => b.posted_utc.localeCompare(a.posted_utc));
  fs.writeFileSync(path.join(dir, "videos.json"), JSON.stringify(list, null, 1) + NL);
  console.log(`youtube: ${list.length} videos, ${point.views} views, ${point.subscribers} subscribers`);
}

const run = { auth, whoami, seal, pull, delete: () => remove(arg), upload: () => upload(arg, { commit: flags.includes("--commit"), test: flags.includes("--test"), force: flags.includes("--force") }) }[cmd];
if (!run) { console.error("usage: yt.mjs auth | whoami | pull | seal | delete <video-id> | upload <dir> [--commit|--test] [--force]"); process.exit(2); }
run().catch((e) => { console.error(e.message); process.exit(1); });
