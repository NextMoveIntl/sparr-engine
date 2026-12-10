#!/usr/bin/env node
// Instagram Graph API (Instagram Login, graph.instagram.com) for the Sparr content engine.
// No dependencies. Credentials come from env (CI secrets) or engine/.env (local, gitignored).
//
//   node engine/ig.mjs pull                       read every post + insights into data/
//   node engine/ig.mjs refresh                    extend the 60-day token, print the new one to $GITHUB_OUTPUT
//   node engine/ig.mjs publish <queue-dir> [--commit] [--test]
//   node engine/ig.mjs whoami
//   node engine/ig.mjs stories                    live Stories (last 24 h) + their insights into data/stories/
//   node engine/ig.mjs stories-today              how many Stories went up since 00:00 Amman (any hand)
//   node engine/ig.mjs cleanup [--commit]         delete the feed posts listed in data/plan/cleanup.json
//
// publish reads <queue-dir>/post.json:
//   { "kind": "reel" | "carousel" | "image" | "story", "caption_file": "caption.txt",
//     "video": "reel.mp4", "cover": "cover.jpg", "images": ["01.jpg", ...] }
// Instagram fetches every file itself from a public HTTPS URL: pass MEDIA_BASE_URL (the folder the
// reel, cover and images were pushed to).
// --test builds the containers and waits for Instagram to accept them, then stops WITHOUT publishing.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const V = "v23.0";
const BASE = `https://graph.instagram.com/${V}`;

function loadEnv() {
  const p = path.join(HERE, ".env");
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}
loadEnv();

// The token lives encrypted in the repo (data/secrets/ig_token.enc, AES-256-GCM, key = ENGINE_KEY secret) so the
// weekly refresh can renew it without permission to write GitHub secrets. Refreshing returns a NEW
// string valid 60 days; the old one keeps working until its own expiry (measured 2026-11-24).
import crypto from "node:crypto";
const ENC = path.join(HERE, "../data/secrets/ig_token.enc"); // sealed, in the private state repo
const kdf = (salt) => crypto.scryptSync(process.env.ENGINE_KEY, salt, 32);
function sealToken(token) {
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", kdf(salt), iv);
  const body = Buffer.concat([c.update(token, "utf8"), c.final()]);
  fs.writeFileSync(ENC, JSON.stringify({ v: 1, saved: new Date().toISOString().slice(0, 10), salt: salt.toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), body: body.toString("base64") }) + String.fromCharCode(10));
}
function openToken() {
  if (!process.env.ENGINE_KEY || !fs.existsSync(ENC)) return null;
  const j = JSON.parse(fs.readFileSync(ENC, "utf8"));
  const d = crypto.createDecipheriv("aes-256-gcm", kdf(Buffer.from(j.salt, "base64")), Buffer.from(j.iv, "base64"));
  d.setAuthTag(Buffer.from(j.tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(j.body, "base64")), d.final()]).toString("utf8");
}
const TOKEN = openToken() ?? process.env.IG_ACCESS_TOKEN;
const UID = process.env.IG_USER_ID;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(p, params = {}, method = "GET") {
  const url = new URL(p.startsWith("http") ? p : `${BASE}/${p}`);
  const all = { ...params, access_token: TOKEN };
  let init = { method };
  if (method === "GET") for (const [k, v] of Object.entries(all)) url.searchParams.set(k, v);
  else init = { method, headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(all).toString() };
  for (let attempt = 0; ; attempt++) {
    let res, json;
    try {
      res = await fetch(url, init);
      json = await res.json();
    } catch (e) {
      if (attempt < 3) { await sleep(2000 * (attempt + 1)); continue; }
      throw e;
    }
    if (res.ok && !json.error) return json;
    const transient = json?.error?.is_transient || res.status >= 500;
    if (transient && attempt < 3) { await sleep(3000 * (attempt + 1)); continue; }
    const err = new Error(`Graph ${res.status}: ${JSON.stringify(json.error || json).slice(0, 400)}`);
    err.graph = json.error;
    throw err;
  }
}

const REEL_METRICS = "reels_skip_rate,reach,views,likes,comments,shares,saved,total_interactions,ig_reels_avg_watch_time,ig_reels_video_view_total_time";
const FEED_METRICS = "reach,views,likes,comments,shares,saved,total_interactions,follows,profile_visits";

function amman(ts) {
  // Amman is UTC+3 all year (no DST since 2022).
  const d = new Date(new Date(ts).getTime() + 3 * 3600e3);
  return d.toISOString().slice(0, 16).replace("T", " ");
}

async function pull() {
  const now = new Date();
  const me = await api(UID ?? "me", { fields: "id,username,followers_count,media_count" });
  const media = [];
  let next = `${BASE}/${me.id}/media?fields=id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count&limit=50&access_token=${TOKEN}`;
  while (next) {
    const page = await (await fetch(next)).json();
    if (page.error) throw new Error(JSON.stringify(page.error));
    media.push(...page.data);
    next = page.paging?.next;
  }
  const dir = path.join(ROOT, "data", "media");
  fs.mkdirSync(dir, { recursive: true });
  let errors = 0;
  for (const m of media) {
    const reel = m.media_product_type === "REELS";
    let ins = {};
    try {
      const r = await api(`${m.id}/insights`, { metric: reel ? REEL_METRICS : FEED_METRICS });
      for (const x of r.data) ins[x.name] = x.values?.[0]?.value ?? x.total_value?.value ?? null;
    } catch (e) {
      // Older posts reject some metrics; retry with the safe core so one bad metric does not blank the row.
      try {
        const r = await api(`${m.id}/insights`, { metric: reel ? "reach,views,likes,comments,shares,saved,ig_reels_avg_watch_time" : "reach,views,likes,comments,shares,saved" });
        for (const x of r.data) ins[x.name] = x.values?.[0]?.value ?? null;
      } catch (e2) { errors++; ins = { error: String(e2.message).slice(0, 160) }; }
    }
    const file = path.join(dir, `${m.id}.json`);
    const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { history: [] };
    const hours = Math.round((now - new Date(m.timestamp)) / 36e5);
    const point = { at: now.toISOString().slice(0, 16) + "Z", hours_since_post: hours, ...ins };
    const history = prev.history.filter((h) => h.at.slice(0, 13) !== point.at.slice(0, 13));
    history.push(point);
    const rec = {
      id: m.id,
      kind: reel ? "reel" : m.media_type === "CAROUSEL_ALBUM" ? "carousel" : "image",
      permalink: m.permalink,
      posted_utc: m.timestamp,
      posted_amman: amman(m.timestamp),
      caption: m.caption ?? "",
      library: prev.library ?? null,
      latest: point,
      history,
    };
    fs.writeFileSync(file, JSON.stringify(rec, null, 1) + "\n");
    await sleep(120);
  }
  // Account level: daily reach and follower change, plus 7 and 28 day totals.
  const until = Math.floor(now / 1000), since = until - 29 * 86400;
  const acct = { pulled: now.toISOString(), followers: me.followers_count, media_count: me.media_count };
  for (const metric of ["reach", "follower_count"]) {
    try {
      const r = await api(`${me.id}/insights`, { metric, period: "day", since, until });
      acct[metric + "_daily"] = (r.data?.[0]?.values ?? []).map((v) => ({ day: v.end_time.slice(0, 10), value: v.value }));
    } catch (e) { acct[metric + "_daily"] = { error: String(e.message).slice(0, 160) }; }
  }
  for (const days of [7, 28]) {
    try {
      const r = await api(`${me.id}/insights`, { metric: "reach,views,accounts_engaged,total_interactions,profile_links_taps", period: "day", metric_type: "total_value", since: until - days * 86400, until });
      acct[`last_${days}d`] = Object.fromEntries(r.data.map((x) => [x.name, x.total_value?.value ?? null]));
    } catch (e) { acct[`last_${days}d`] = { error: String(e.message).slice(0, 160) }; }
  }
  try {
    const r = await api(`${me.id}/insights`, { metric: "follower_demographics", period: "lifetime", metric_type: "total_value", breakdown: "country" });
    acct.followers_by_country = Object.fromEntries((r.data?.[0]?.total_value?.breakdowns?.[0]?.results ?? []).map((x) => [x.dimension_values[0], x.value]).sort((a, b) => b[1] - a[1]).slice(0, 12));
  } catch { /* needs 100+ followers and can lag; optional */ }
  const adir = path.join(ROOT, "data", "account");
  fs.mkdirSync(adir, { recursive: true });
  fs.writeFileSync(path.join(adir, `${now.toISOString().slice(0, 10)}.json`), JSON.stringify(acct, null, 1) + "\n");
  fs.writeFileSync(path.join(adir, "latest.json"), JSON.stringify(acct, null, 1) + "\n");
  console.log(`pulled ${media.length} posts (${errors} insight errors), followers ${me.followers_count}`);
}

async function refresh() {
  const r = await api("https://graph.instagram.com/refresh_access_token", { grant_type: "ig_refresh_token" });
  const days = Math.round(r.expires_in / 86400);
  if (process.env.ENGINE_KEY) { sealToken(r.access_token); console.log(`token refreshed, valid ${days} days, sealed into data/secrets/ig_token.enc`); }
  const p = path.join(HERE, ".env");
  if (fs.existsSync(p)) { fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/^IG_ACCESS_TOKEN=.*$/m, `IG_ACCESS_TOKEN=${r.access_token}`)); console.log("engine/.env updated"); }
  if (!process.env.ENGINE_KEY && !fs.existsSync(p)) throw new Error("refreshed, but nowhere to keep the new token (no ENGINE_KEY, no engine/.env)");
}
async function seal() { sealToken(process.env.IG_ACCESS_TOKEN); console.log("sealed"); }
async function lastPost() {
  const me = UID ?? "me";
  const r = await api(`${me}/media`, { fields: "timestamp,media_product_type,permalink", limit: "1" });
  const m = r.data?.[0]; const hours = m ? (Date.now() - new Date(m.timestamp)) / 36e5 : 9999;
  console.log(JSON.stringify({ hours_since_last_post: +hours.toFixed(1), last: m ?? null }));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `hours=${Math.floor(hours)}` + String.fromCharCode(10));
}

// The last few feed posts with their captions: the doctor matches them against the queue, so a piece
// that went out on a run that died before it was filed is filed, never posted again.
async function recent() {
  const me = UID ?? "me";
  const r = await api(`${me}/media`, { fields: "id,caption,permalink,timestamp,media_product_type", limit: "12" });
  const list = (r.data ?? []).map((m) => ({ id: m.id, caption: m.caption ?? "", permalink: m.permalink ?? null, timestamp: m.timestamp, kind: m.media_product_type ?? null }));
  const hours = list[0] ? +((Date.now() - new Date(list[0].timestamp)) / 36e5).toFixed(1) : 9999;
  console.log(JSON.stringify({ hours_since_last_post: hours, media: list }));
}

async function waitReady(id, label, timeoutMs = 15 * 60e3) {
  const t0 = Date.now();
  for (;;) {
    const s = await api(id, { fields: "status_code,status" });
    if (s.status_code === "FINISHED") return;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new Error(`${label} container ${s.status_code}: ${s.status ?? ""}`);
    if (Date.now() - t0 > timeoutMs) throw new Error(`${label} container timed out (${s.status_code})`);
    await sleep(6000);
  }
}

async function publish(dir, { commit, test }) {
  const post = JSON.parse(fs.readFileSync(path.join(dir, "post.json"), "utf8"));
  const capFile = path.join(dir, post.caption_file ?? "caption.txt");
  const caption = fs.existsSync(capFile) ? fs.readFileSync(capFile, "utf8").trim() : "";
  if (post.kind !== "story" && !caption) throw new Error("caption is empty");
  if (caption.length > 2200) throw new Error(`caption is ${caption.length} chars, Instagram allows 2200`);
  if ((caption.match(/#/g) ?? []).length > 30) throw new Error("more than 30 hashtags");
  const base = (process.env.MEDIA_BASE_URL ?? "").replace(/\/$/, "");
  const url = (f) => { if (!base) throw new Error("MEDIA_BASE_URL is required for images and covers"); return `${base}/${encodeURIComponent(f)}`; };
  const go = commit || test;
  console.log(`${post.kind} from ${dir}  caption ${caption.length} chars  mode ${commit ? "COMMIT" : test ? "TEST (no publish)" : "dry run"}`);
  if (!go) return;
  const me = UID ?? (await api("me", { fields: "id" })).id;
  let creation;
  if (post.kind === "reel") {
    // Instagram Login (graph.instagram.com) has no byte upload: it answers "The parameter video_url is
    // required" (measured 2026-11-24). The reel is fetched by Instagram from a public HTTPS URL.
    const params = { media_type: "REELS", video_url: url(post.video), caption, share_to_feed: String(JSON.parse(fs.readFileSync(path.join(ROOT, "engine/config.json"), "utf8")).platforms?.instagram?.reels_share_to_feed !== false) };
    if (post.cover) params.cover_url = url(post.cover);
    else if (post.thumb_offset_ms != null) params.thumb_offset = String(post.thumb_offset_ms);
    // Trial reel (HARD_RULES §4b): shown to non-followers first, and to the followers only if it performs.
    // The planner sets "trial" on the slot; slot.json travels with the piece. If Instagram refuses the
    // field, the reel posts as a normal reel: a trial is never a reason for a gap.
    let slot = {}; try { slot = JSON.parse(fs.readFileSync(path.join(dir, "slot.json"), "utf8")); } catch {}
    const trial = (post.trial ?? slot.trial) === true;
    if (trial) params.trial_params = JSON.stringify({ graduation_strategy: "SS_PERFORMANCE" });
    try { creation = (await api(`${me}/media`, params, "POST")).id; }
    catch (e) {
      if (!trial) throw e;
      console.log(`trial reel refused (${String(e.message ?? e).slice(0, 200)}); posting as a normal reel`);
      delete params.trial_params;
      creation = (await api(`${me}/media`, params, "POST")).id;
    }
    if (trial && params.trial_params) { post.trial_posted = true; fs.writeFileSync(path.join(dir, "post.json"), JSON.stringify(post, null, 1) + "\n"); console.log("posted as a TRIAL reel (non-followers first, graduates on performance)"); }
    console.log("container created, waiting for Instagram to fetch and process the video");
    await waitReady(creation, "reel");
  } else if (post.kind === "image") {
    creation = (await api(`${me}/media`, { image_url: url(post.images[0]), caption }, "POST")).id;
    await waitReady(creation, "image");
  } else if (post.kind === "carousel") {
    if (post.images.length < 2 || post.images.length > 10) throw new Error("a carousel needs 2 to 10 images");
    const kids = [];
    for (const f of post.images) {
      const k = await api(`${me}/media`, { image_url: url(f), is_carousel_item: "true" }, "POST");
      await waitReady(k.id, f);
      kids.push(k.id);
    }
    creation = (await api(`${me}/media`, { media_type: "CAROUSEL", children: kids.join(","), caption }, "POST")).id;
    await waitReady(creation, "carousel");
  } else if (post.kind === "story") {
    // A Story set: each frame is its own Story, published in order a few seconds apart. The API carries
    // no stickers (poll, link, question): the ask is written on the frame and answered by reply (a DM).
    const frames = post.video ? [{ video: post.video }] : (post.images ?? []).map((f) => ({ image: f }));
    if (!frames.length || frames.length > 4) throw new Error("a story set is 1 to 4 frames");
    const made = [];
    for (const f of frames) {
      const c = (await api(`${me}/media`, f.video ? { media_type: "STORIES", video_url: url(f.video) } : { media_type: "STORIES", image_url: url(f.image) }, "POST")).id;
      await waitReady(c, f.video ?? f.image);
      made.push(c);
    }
    if (test || !commit) { console.log(`TEST mode: ${made.length} story containers FINISHED, nothing posted.`); return; }
    const ids = [];
    for (const c of made) {
      ids.push((await api(`${me}/media_publish`, { creation_id: c }, "POST")).id);
      post.media_id = ids[0]; post.story_ids = ids; fs.writeFileSync(path.join(dir, "post.json"), JSON.stringify(post, null, 1) + "\n"); // recorded at once: never posted twice
      await sleep(4000);
    }
    let link = null; try { link = (await api(ids[0], { fields: "permalink" })).permalink ?? null; } catch {}
    post.media_id = ids[0]; post.story_ids = ids; post.permalink = link; post.posted_utc = new Date().toISOString();
    fs.writeFileSync(path.join(dir, "post.json"), JSON.stringify(post, null, 1) + "\n");
    console.log(`PUBLISHED story set ${ids.join(",")}`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `media_id=${ids[0]}\npermalink=${link ?? "story:" + ids[0]}\n`);
    return;
  } else throw new Error(`unknown kind ${post.kind}`);
  console.log(`container ${creation} is FINISHED`);
  if (test || !commit) { console.log("TEST mode: stopping before media_publish. Nothing was posted."); return; }
  const pub = await api(`${me}/media_publish`, { creation_id: creation }, "POST");
  // The post is live from this line on. Record it BEFORE anything else can fail, or the piece stays
  // "ready" and the next run posts it a second time (queue.mjs due skips any piece with a media_id).
  post.media_id = pub.id; post.posted_utc = new Date().toISOString();
  fs.writeFileSync(path.join(dir, "post.json"), JSON.stringify(post, null, 1) + "\n");
  let info = {}; try { info = await api(pub.id, { fields: "permalink,timestamp" }); } catch (e) { console.log(`posted ${pub.id}; permalink not read yet (${e.message})`); }
  post.permalink = info.permalink ?? null; post.posted_utc = info.timestamp ?? post.posted_utc;
  fs.writeFileSync(path.join(dir, "post.json"), JSON.stringify(post, null, 1) + "\n");
  console.log(`PUBLISHED ${pub.id} ${info.permalink}`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `media_id=${pub.id}\npermalink=${info.permalink}\n`);
}

// Stories live 24 hours and their insights can only be read while they are live, so this runs on every
// publish tick and keeps the last reading of each frame in data/stories/<id>.json.
const STORY_METRICS = "reach,views,replies,shares,total_interactions,follows,profile_visits";
async function stories() {
  const me = UID ?? "me";
  const r = await api(`${me}/stories`, { fields: "id,timestamp,media_type,permalink" });
  const dir = path.join(ROOT, "data", "stories");
  fs.mkdirSync(dir, { recursive: true });
  for (const m of r.data ?? []) {
    const ins = {};
    // Measured 2026-12-07: the core metrics read together, navigation only on its own with its breakdown.
    try { const x = await api(`${m.id}/insights`, { metric: STORY_METRICS }); for (const d of x.data ?? []) ins[d.name] = d.values?.[0]?.value ?? d.total_value?.value ?? null; }
    catch (e) { ins.error = String(e.message).slice(0, 160); }
    try {
      const x = await api(`${m.id}/insights`, { metric: "navigation", breakdown: "story_navigation_action_type" });
      const d = x.data?.[0];
      ins.navigation_total = d?.values?.[0]?.value ?? d?.total_value?.value ?? null;
      const br = d?.total_value?.breakdowns?.[0]?.results ?? [];
      if (br.length) ins.navigation = Object.fromEntries(br.map((b) => [String(b.dimension_values?.[0]).toLowerCase(), b.value]));
    } catch { /* optional */ }
    const f = path.join(dir, `${m.id}.json`);
    const prev = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
    const nav = ins.navigation ?? {};
    const exits = nav.tap_exit ?? null;
    fs.writeFileSync(f, JSON.stringify({ ...prev, id: m.id, posted_utc: m.timestamp, posted_amman: amman(m.timestamp), media_type: m.media_type, hours_since_post: +((Date.now() - new Date(m.timestamp)) / 36e5).toFixed(1), latest: ins, exit_pct: exits != null && ins.reach ? +(100 * exits / ins.reach).toFixed(1) : null }, null, 1) + "\n");
  }
  console.log(`stories: ${(r.data ?? []).length} live`);
}
async function storiesToday() {
  const me = UID ?? "me";
  const r = await api(`${me}/stories`, { fields: "id,timestamp" });
  const day = amman(new Date().toISOString()).slice(0, 10);
  const n = (r.data ?? []).filter((m) => amman(m.timestamp).slice(0, 10) === day).length;
  console.log(JSON.stringify({ day, stories_today: n }));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `stories_today=${n}\n`);
}
// Musab, 2026-12-07: "he can remove any of the older posts if he wants". The planner lists them in
// data/plan/cleanup.json: [{ "media_id", "why" }]. Reels are never deleted (they carry the reach), nor a
// post younger than 3 days; at most 3 a run. The numbers are kept in data/media/<id>.json, marked deleted.
async function cleanup(commit) {
  const f = path.join(ROOT, "data", "plan", "cleanup.json");
  if (!fs.existsSync(f)) { console.log("no cleanup list"); return; }
  const list = JSON.parse(fs.readFileSync(f, "utf8"));
  const todo = (Array.isArray(list) ? list : list.delete ?? []).filter((x) => x.media_id && !x.done);
  let n = 0;
  for (const x of todo) {
    if (n >= 3) break;
    let m;
    try { m = await api(x.media_id, { fields: "id,media_product_type,media_type,timestamp,permalink,caption" }); }
    catch (e) { x.done = "gone"; x.note = String(e.message).slice(0, 120); continue; }
    if (m.media_product_type === "REELS" || m.media_type === "VIDEO") { x.done = "refused"; x.note = "reels are never deleted"; continue; }
    if ((Date.now() - new Date(m.timestamp)) / 864e5 < 3) { x.note = "younger than 3 days, waits"; continue; }
    const mf = path.join(ROOT, "data", "media", `${m.id}.json`);
    const rec = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : { id: m.id, permalink: m.permalink, posted_utc: m.timestamp, caption: m.caption ?? "" };
    if (!commit) { console.log(`would delete ${m.id} ${m.permalink} (${x.why ?? ""})`); continue; }
    try {
      await api(m.id, {}, "DELETE");
      rec.deleted_utc = new Date().toISOString(); rec.deleted_why = x.why ?? null;
      fs.mkdirSync(path.dirname(mf), { recursive: true }); fs.writeFileSync(mf, JSON.stringify(rec, null, 1) + "\n");
      x.done = "deleted"; x.deleted_utc = rec.deleted_utc; n++;
      console.log(`deleted ${m.id} ${m.permalink}`);
    } catch (e) { x.done = "failed"; x.note = String(e.message).slice(0, 200); console.log(`delete refused for ${m.id}: ${x.note}`); }
  }
  fs.writeFileSync(f, JSON.stringify(list, null, 1) + "\n");
}

const [cmd, arg, ...rest] = process.argv.slice(2);
if (!TOKEN) { console.error("IG_ACCESS_TOKEN is not set"); process.exit(2); }
const run = { pull, refresh, seal, stories, "stories-today": storiesToday, cleanup: () => cleanup(process.argv.includes("--commit")), "last-post": lastPost, recent, whoami: async () => console.log(await api("me", { fields: "id,username,followers_count,media_count" })), publish: () => publish(arg, { commit: rest.includes("--commit"), test: rest.includes("--test") }) }[cmd];
if (!run) { console.error("usage: ig.mjs pull | refresh | seal | last-post | recent | whoami | stories | stories-today | cleanup [--commit] | publish <dir> [--commit|--test]"); process.exit(2); }
run().catch((e) => { console.error(e.message); process.exit(1); });
