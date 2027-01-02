#!/usr/bin/env node
// The plan and the queue. Files are the state; this script is the only thing that moves a piece.
//
//   plan slot (data/plan/current.json):  planned -> building -> ready | held | rejected -> posted
//   queue folder (data/queue/<id>/):     everything a post needs except the reel file (a release asset)
//
//   node engine/queue.mjs next               the slot to build now (or nothing)
//   node engine/queue.mjs due [hours]        the piece to publish now (hours = since the last feed post); a Story when no feed piece is due
//   node engine/queue.mjs set <id> <status> [reason]
//   node engine/queue.mjs rebuild <id> [why]        a reel held after its paid voice: plan it again once (exit 1 if not)
//   node engine/queue.mjs file <id> <media_id> <permalink>     move a posted piece into data/library/
//   node engine/queue.mjs status             a table of everything in flight
//   node engine/queue.mjs check              is the plan inside the fixed limits? (exit 1 and a list if not)
//   node engine/queue.mjs breaker ok|fail    record an Instagram attempt (opens the circuit breaker after repeated failures)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { planErrors } from "./city.mjs";
import { planErrors as gameErrors } from "./game.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const W = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 1) + "\n"); };
const cfg = J(path.join(ROOT, "engine/config.json"));
const PLAN = path.join(ROOT, "data/plan/current.json");
const Q = path.join(ROOT, "data/queue");
const plan = fs.existsSync(PLAN) ? J(PLAN) : { slots: [] };
const ammanNow = new Date(Date.now() + 3 * 3600e3);
const today = ammanNow.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(new Date(d + "T00:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
const out = (o) => { console.log(JSON.stringify(o)); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(o).map(([k, v]) => `${k}=${typeof v === "object" ? JSON.stringify(v) : v}`).join("\n") + "\n"); };
const queued = () => (fs.existsSync(Q) ? fs.readdirSync(Q).filter((d) => fs.existsSync(path.join(Q, d, "post.json"))).map((d) => ({ dir: path.join(Q, d), ...J(path.join(Q, d, "post.json")) })) : []);
// A piece with a media_id went out (ig.mjs writes it the moment Instagram accepts the post). It is never
// due again, whatever its status says: the doctor files it. This is what makes a publish safe to retry.
const unposted = (p) => !p.media_id;
// The circuit breaker (data/state/breaker.json): after repeated Instagram failures publishing stops for a
// while instead of hammering the API every hour, which is how an account gets flagged.
const BREAKER = path.join(ROOT, "data/state/breaker.json");
const breaker = () => (fs.existsSync(BREAKER) ? J(BREAKER) : { fails: 0, cooldown_until: null });
// Frame 0 of every reel posted or waiting, oldest first (HARD_RULES §4b). The world is the planner's
// frame0_world, carried in brief.frame0.world and, once filed, in meta.json.
function frame0History() {
  const LIB = path.join(ROOT, "data/library"), rows = [];
  const tryJ = (p) => { try { return J(p); } catch { return null; } };
  for (const d of fs.existsSync(LIB) ? fs.readdirSync(LIB) : []) {
    const m = tryJ(path.join(LIB, d, "meta.json")); if (!m || m.posted !== true) continue;
    if (!/reel/.test(m.kind ?? d)) continue;
    const date = d.slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const bf = tryJ(path.join(LIB, d, "brief.json"));
    rows.push({ date, id: d, world: m.frame0_world ?? bf?.frame0?.world ?? null, shape: bf?.shape ?? null });
  }
  for (const p of queued()) if (p.kind === "reel" && !["rejected", "held"].includes(p.status)) { const bf = tryJ(path.join(p.dir, "brief.json")); rows.push({ date: p.date ?? today, id: p.id, world: p.frame0_world ?? bf?.frame0?.world ?? null, shape: p.shape ?? bf?.shape ?? null }); }
  return rows.sort((x, y) => x.date.localeCompare(y.date));
}
const [cmd, a, b, ...rest] = process.argv.slice(2);

if (cmd === "next") {
  if (!cfg.enabled) { out({ id: "", why: "engine disabled" }); process.exit(0); }
  const waiting = queued().filter((p) => p.status === "ready").length;
  if (waiting >= 6) { out({ id: "", why: `${waiting} pieces already ready` }); process.exit(0); } // a reel, a post and a Story a day
  // Build up to two days ahead, oldest date first; a slot stuck in "building" for a day is retried once.
  const horizon = addDays(today, 2);
  const slot = plan.slots.filter((s) => (s.status === "planned" || (s.status === "building" && (s.attempts ?? 0) < 2)) && s.date <= horizon && s.date >= addDays(today, -1)).sort((x, y) => x.date.localeCompare(y.date))[0];
  if (!slot) { out({ id: "", why: "nothing planned inside the next two days" }); process.exit(0); }
  slot.status = "building"; slot.attempts = (slot.attempts ?? 0) + 1; slot.building_since = new Date().toISOString(); W(PLAN, plan);
  out({ id: slot.id, kind: slot.kind === "news" ? (slot.format ?? "image") : slot.kind, type: slot.kind, date: slot.date });
} else if (cmd === "due") {
  const hours = a ? +a : 999;
  if (!cfg.enabled) { out({ id: "", why: "engine disabled" }); process.exit(0); }
  const br = breaker();
  if (br.cooldown_until && Date.parse(br.cooldown_until) > Date.now()) { out({ id: "", why: `circuit breaker open until ${br.cooldown_until} after ${br.fails} Instagram failures` }); process.exit(0); }
  // Stories (Musab, 2026-12-07: "stories for conversion and engaging") sit outside the feed limits: they
  // never count as a post, never block one and are never blocked by one. A Story only posts on its own
  // date, at or after its hour; a Story from yesterday is dead and is set rejected.
  const minutesNow0 = ammanNow.getUTCHours() * 60 + ammanNow.getUTCMinutes();
  const storyDue = () => {
    for (const p of queued().filter((p) => p.kind === "story" && p.status === "ready" && (p.date ?? today) < today)) { const pp = J(path.join(p.dir, "post.json")); pp.status = "rejected"; pp.status_reason = "a Story is only posted on its own date"; W(path.join(p.dir, "post.json"), pp); const sl = plan.slots.find((x) => x.id === p.id); if (sl) { sl.status = "rejected"; W(PLAN, plan); } }
    return queued().filter((p) => p.kind === "story" && p.status === "ready" && unposted(p) && (cfg.autopost || p.approved === true) && (p.date ?? today) === today && minutesNow0 >= (Number.isFinite(+p.post_hour) ? +p.post_hour : (cfg.stories?.default_hour ?? 17)) * 60 - 20).sort((x, y) => (x.post_hour ?? 0) - (y.post_hour ?? 0))[0];
  };
  const goStory = (why) => { const s = storyDue(); if (s) { out({ id: s.id, kind: "story", asset: "" }); process.exit(0); } out({ id: "", why }); process.exit(0); };
  if (hours < cfg.cadence.min_hours_between_posts) goStory(`last post was ${hours}h ago, minimum is ${cfg.cadence.min_hours_between_posts}h`);
  // The day's limits: at most max_posts_per_day pieces, and max_reels_per_day of them reels (data/media is every post we filed).
  const M = path.join(ROOT, "data/media");
  const amman = (m) => m.posted_amman ?? (m.posted_utc ?? m.timestamp ? new Date(Date.parse(m.posted_utc ?? m.timestamp) + 3 * 3600e3).toISOString() : "");
  const doneToday = (fs.existsSync(M) ? fs.readdirSync(M).filter((f) => f.endsWith(".json")).map((f) => J(path.join(M, f))) : []).filter((m) => amman(m).slice(0, 10) === today);
  if (doneToday.length >= (cfg.cadence.max_posts_per_day ?? 1)) goStory(`${doneToday.length} posted today, the limit is ${cfg.cadence.max_posts_per_day ?? 1}`);
  const reelToday = doneToday.filter((m) => /reel|video/i.test(m.kind ?? m.media_product_type ?? m.media_type ?? "")).length >= (cfg.cadence.max_reels_per_day ?? 1);
  // Each piece carries the hour the planner chose for it. The publish workflow runs every hour at :45,
  // so a piece goes out on the run just before its hour. An overdue piece goes on the next run.
  const minutesNow = ammanNow.getUTCHours() * 60 + ammanNow.getUTCMinutes();
  const [h0, h1] = cfg.cadence.post_hours_allowed ?? [12, 23];
  const hourOf = (p) => Math.min(h1, Math.max(h0, Number.isFinite(+p.post_hour) ? +p.post_hour : cfg.cadence.post_hour_amman));
  const ok = (p) => p.kind !== "story" && p.status === "ready" && unposted(p) && !(reelToday && p.kind === "reel") && (cfg.autopost || p.approved === true) && ((p.date ?? today) < today || ((p.date ?? today) === today && minutesNow >= hourOf(p) * 60 - 20));
  const ready = queued().filter(ok).sort((x, y) => (x.date ?? "").localeCompare(y.date ?? ""));
  // A reel that is due goes first. With no reel due, a dated carousel goes. With nothing dated and the
  // account quiet for two days, the reserve goes, so a held reel never becomes a gap.
  const pick = ready.find((p) => p.kind === "reel" && !p.reserve) ?? ready.find((p) => !p.reserve) ?? (hours >= 44 && minutesNow >= cfg.cadence.post_hour_amman * 60 - 20 ? queued().find((p) => p.kind !== "story" && p.status === "ready" && unposted(p) && p.reserve && (cfg.autopost || p.approved)) : null);
  if (!pick) goStory("nothing ready and due");
  // News goes stale: never post a news piece more than 36 hours after it was checked.
  if (pick.type === "news" && pick.checked_on && (Date.now() - new Date(pick.checked_on + "T12:00:00Z")) / 36e5 > 48) { out({ id: "", why: `${pick.id} is stale news; set it rejected` }); process.exit(0); }
  out({ id: pick.id, kind: pick.kind, asset: pick.kind === "reel" ? `${pick.id}.mp4` : "" });
} else if (cmd === "breaker") {
  // node engine/queue.mjs breaker ok|fail   after each Instagram attempt
  const br = breaker(), lim = cfg.recovery?.breaker_fails ?? 3, coolH = cfg.recovery?.breaker_cooldown_hours ?? 6;
  if (a === "ok") { br.fails = 0; br.cooldown_until = null; br.last_ok = new Date().toISOString(); }
  else { br.fails = (br.fails ?? 0) + 1; br.last_fail = new Date().toISOString(); if (br.fails >= lim) br.cooldown_until = new Date(Date.now() + coolH * 36e5).toISOString(); }
  W(BREAKER, br); out({ fails: br.fails, open: br.cooldown_until ? "true" : "false", cooldown_until: br.cooldown_until ?? "" });
} else if (cmd === "set") {
  const dir = path.join(Q, a);
  const reason = rest.join(" ") || undefined;
  if (fs.existsSync(path.join(dir, "post.json"))) { const p = J(path.join(dir, "post.json")); p.status = b; if (reason) p.status_reason = reason; if (b === "ready" && process.env.APPROVED_BY) p.approved = true; W(path.join(dir, "post.json"), p); }
  const slot = plan.slots.find((s) => s.id === a);
  if (slot) { slot.status = b; if (reason) slot.status_reason = reason; W(PLAN, plan); }
  console.log(`${a} -> ${b}${reason ? ` (${reason})` : ""}`);
} else if (cmd === "rebuild") {
  // A reel held after its voice was paid for goes back to planned once; the next build reuses the voice.
  const slot = plan.slots.find((s) => s.id === a);
  if (!slot || (slot.rebuilds ?? 0) >= 1 || slot.date < today) { console.log(`${a}: not rebuilt (${!slot ? "no slot" : slot.date < today ? "its date has passed" : "already rebuilt once"})`); process.exit(1); }
  slot.status = "planned"; slot.rebuilds = (slot.rebuilds ?? 0) + 1; slot.attempts = 0; slot.status_reason = `rebuild on the paid voice: ${[b, ...rest].join(" ")}`; W(PLAN, plan);
  fs.rmSync(path.join(Q, a), { recursive: true, force: true });
  console.log(`${a} -> planned again (rebuild ${slot.rebuilds}, same voice)`);
} else if (cmd === "file") {
  const dir = path.join(Q, a);
  const p = J(path.join(dir, "post.json"));
  const brief = fs.existsSync(path.join(dir, "brief.json")) ? J(path.join(dir, "brief.json")) : {};
  const vo = fs.existsSync(path.join(dir, "vo.json")) ? J(path.join(dir, "vo.json")) : {};
  // The day it went out, not the day it was filed: the doctor can file a piece days later.
  const postedAt = Date.parse(p.posted_utc ?? "") || Date.now();
  const postedAmman = new Date(postedAt + 3 * 3600e3).toISOString();
  const slug = `${postedAmman.slice(0, 10)}_${a.replace(/^\d{4}-\d{2}-\d{2}-/, "")}`;
  const dest = path.join(ROOT, "data/library", slug);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.renameSync(dir, dest);
  W(path.join(dest, "meta.json"), { slug, kind: p.kind, made_by: "engine", posted: true, name: brief.premise?.slice(0, 60) ?? a, class: brief.class ?? null, shape: brief.shape ?? null, job: brief.job ?? null, model: brief.model?.slug ?? null, campaign: brief.campaign ?? null, target_seconds: brief.target_seconds ?? null, post_hour: p.post_hour ?? null, youtube: p.youtube_video ?? null, tiktok: p.tiktok_draft ?? null, duration_s: p.duration_s ?? null, composition: p.composition ?? null, voice: vo.voice ?? null, hook: brief.hook_onscreen ?? null, frame0_world: brief.frame0?.world ?? p.frame0_world ?? null, feature: brief.feature ?? null, invite: brief.invite ?? null, speaks_to: brief.speaks_to ?? null, game: brief.game ?? null, game_ask: brief.game_ask ?? null, trial: p.trial_posted ?? null, media_id: b, permalink: rest[0] ?? null, critic_score: fs.existsSync(path.join(dest, "critic.json")) ? J(path.join(dest, "critic.json")).score : null });
  if (p.kind === "story") {
    const sf = path.join(ROOT, "data/stories", `${b}.json`), prev = fs.existsSync(sf) ? J(sf) : {};
    W(sf, { ...prev, id: b, story_ids: p.story_ids ?? [b], library: slug, format: brief.format ?? p.format ?? null, job: brief.job ?? p.job ?? null, posted_utc: prev.posted_utc ?? new Date().toISOString(), posted_amman: ammanNow.toISOString().slice(0, 16).replace("T", " ") });
  } else {
    // Merge, never replace: `ig.mjs pull` may already hold this post's numbers (a late filing).
    const mf = path.join(ROOT, "data/media", `${b}.json`), prev = fs.existsSync(mf) ? J(mf) : {};
    W(mf, { ...prev, id: b, kind: prev.kind ?? p.kind, permalink: prev.permalink || rest[0] || null, posted_utc: prev.posted_utc ?? new Date(postedAt).toISOString(), posted_amman: prev.posted_amman ?? postedAmman.slice(0, 16).replace("T", " "), caption: prev.caption || (fs.existsSync(path.join(dest, p.caption_file ?? "caption.txt")) ? fs.readFileSync(path.join(dest, p.caption_file ?? "caption.txt"), "utf8") : ""), library: slug, latest: prev.latest ?? {}, history: prev.history ?? [] });
  }
  // Tie the YouTube upload to the library piece so its numbers land on the same row.
  if (p.youtube_video?.id) { const yf = path.join(ROOT, "data/youtube/videos.json"); const list = fs.existsSync(yf) ? J(yf) : []; if (!list.some((v) => v.id === p.youtube_video.id)) { list.unshift({ id: p.youtube_video.id, url: p.youtube_video.url, posted_utc: p.youtube_video.uploaded_utc, posted_amman: ammanNow.toISOString().slice(0, 16).replace("T", " "), title: "", privacy: p.youtube_video.privacy, library: slug, latest: { views: 0, likes: 0, comments: 0, avg_view_s: null, avg_view_pct: null }, history: [] }); W(yf, list); } }
  const slot = plan.slots.find((s) => s.id === a);
  if (slot) { slot.status = "posted"; slot.media_id = b; slot.posted_on = postedAmman.slice(0, 10); W(PLAN, plan); }
  console.log(`filed ${a} as data/library/${slug}`);
} else if (cmd === "status") {
  console.log(`engine ${cfg.enabled ? "ON" : "OFF"} · autopost ${cfg.autopost ? "ON" : "OFF"} · today ${today} (Amman)\n`);
  console.log("| date | id | kind | plan | queue |\n|---|---|---|---|---|");
  const q = Object.fromEntries(queued().map((p) => [p.id, p]));
  for (const s of plan.slots) console.log(`| ${s.date} | ${s.id} | ${s.kind} | ${s.status} | ${q[s.id]?.status ?? ""}${q[s.id]?.status_reason ? ` (${q[s.id].status_reason})` : ""} |`);
} else if (cmd === "check") {
  // The planner owns the strategy. This only refuses a plan that breaks a fixed limit or that the
  // writer could not build from. Errors go back to the planner once; after that Musab is told.
  const err = [], c = cfg.cadence, lib = path.join(ROOT, "data/library");
  const all14 = plan.slots.filter((s) => s.date > today && s.date <= addDays(today, 14) && !["rejected"].includes(s.status)).sort((x, y) => x.date.localeCompare(y.date));
  // Stories are checked on their own below; the feed limits (posts a day, hours, gaps) are about the feed.
  const ahead = all14.filter((s) => s.kind !== "story");
  const storiesAhead = all14.filter((s) => s.kind === "story");
  for (const s of all14.filter((s) => !["reel", "carousel", "image", "news", "story"].includes(s.kind))) err.push(`${s.id}: kind «${s.kind}»`);
  const perDay = {};
  for (const s of ahead) {
    (perDay[s.date] ??= []).push(s.id);
    if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(s.id ?? "")) err.push(`${s.id}: the id is the date, then lower-case words joined by hyphens`);
    if (s.status !== "planned") continue; // built pieces are not re-judged
    if (!s.why_this || !/\d/.test(s.why_this)) err.push(`${s.id}: why_this must quote the numbers it rests on`);
    if (s.post_hour != null && (s.post_hour < c.post_hours_allowed[0] || s.post_hour > c.post_hours_allowed[1])) err.push(`${s.id}: post_hour ${s.post_hour} is outside ${c.post_hours_allowed.join(" to ")}`);
    if (!s.vo_provided && !s.model) err.push(`${s.id}: no model (the posted piece it is built on)`);
    if (s.model && !fs.existsSync(path.join(lib, s.model))) err.push(`${s.id}: model «${s.model}» is not in data/library`);
    if (s.kind === "reel") {
      if (!["reach", "convert", "activate", "identity"].includes(s.job)) err.push(`${s.id}: job is reach, convert, activate or identity`);
      if (!s.vo_provided && !(s.target_seconds >= cfg.reel.min_seconds && s.target_seconds <= cfg.reel.max_seconds)) err.push(`${s.id}: target_seconds ${s.target_seconds} is outside ${cfg.reel.min_seconds} to ${cfg.reel.max_seconds}`);
      if (s.model && !s.vo_provided && !fs.existsSync(path.join(lib, s.model, "script.txt"))) err.push(`${s.id}: model «${s.model}» has no script.txt`);
    }
  }
  for (const [d, ids] of Object.entries(perDay)) { const r = ahead.filter((s) => s.date === d && s.kind === "reel"); if (r.length > (c.max_reels_per_day ?? 1)) err.push(`${d}: ${r.length} reels in one day`); if (ids.length > 1 && new Set(ahead.filter((s) => s.date === d).map((s) => s.post_hour ?? c.post_hour_amman)).size < ids.length) err.push(`${d}: two posts at the same hour; give the carousel its own hour, at least ${c.min_hours_between_posts} hours from the reel`); }
  for (const [d, ids] of Object.entries(perDay)) if (ids.length > c.max_posts_per_day) err.push(`${d}: ${ids.length} posts in one day (${ids.join(", ")})`);
  let last = today;
  for (const d of [...Object.keys(perDay).sort(), addDays(today, 15)]) { const gap = (Date.parse(d) - Date.parse(last)) / 864e5 - 1; if (gap > c.max_gap_days) err.push(`${gap} empty days between ${last} and ${d}; the limit is ${c.max_gap_days}`); last = d; }
  for (const [lo, hi] of [[1, 7], [8, 14]]) { const n = ahead.filter((s) => s.kind === "reel" && s.date >= addDays(today, lo) && s.date <= addDays(today, hi)).length; if (n < c.reels_per_week_range[0] || n > c.reels_per_week_range[1]) err.push(`${n} reels planned for ${addDays(today, lo)} to ${addDays(today, hi)}; the range is ${c.reels_per_week_range.join(" to ")}`); }
  // Musab, 2026-12-07 (HARD_RULES §4b): frame 0 rotates, the features are told, and two misses trigger recovery.
  {
    const WORLDS = ["ring-overhead", "gym-floor", "pov", "close-object", "body-part", "face-off", "low-canvas", "walked-down", "ring-profile"];
    const FEATURES = ["coaching", "gyms-map", "groups", "shadow"];
    const hist = frame0History(); // reels already posted or queued, oldest first: { date, id, world }
    const reelsAhead = ahead.filter((s) => s.kind === "reel");
    const seq = [...hist.filter((h) => !reelsAhead.some((s) => s.id === h.id)), ...reelsAhead.map((s) => ({ date: s.date, id: s.id, world: s.frame0_world ?? null, shape: s.shape ?? null, job: s.job, planned: s.status === "planned" }))].sort((x, y) => x.date.localeCompare(y.date));
    seq.forEach((r, i) => {
      if (!r.planned) return;
      if (!WORLDS.includes(r.world)) { err.push(`${r.id}: frame0_world «${r.world}» is not one of ${WORLDS.join(", ")}`); return; }
      const prev3 = seq.slice(Math.max(0, i - 3), i).filter((p) => p.world);
      if (prev3.some((p) => p.world === r.world)) err.push(`${r.id}: frame0_world «${r.world}» repeats one of the three reels before it (${prev3.map((p) => `${p.id}=${p.world}`).join(", ")})`);
      const last5 = seq.slice(Math.max(0, i - 4), i + 1);
      if (r.world === "ring-profile" && last5.filter((p) => p.world === "ring-profile").length > 1) err.push(`${r.id}: ring-profile opens at most one reel in five`);
      // 2026-12-19: the hook shape rotates like the frame. 7 of 8 reels from 12-11 to 12-18 were a-or-b and
      // reach fell from 22,617 to 3,726. At most one a-or-b in any four reels; never the same shape three running.
      const prev = seq.slice(Math.max(0, i - 3), i);
      if (r.shape === "a-or-b" && prev.filter((p) => p.shape === "a-or-b").length >= 1) err.push(`${r.id}: shape a-or-b, and ${prev.filter((p) => p.shape === "a-or-b").map((p) => p.id).join(", ")} was too; at most one a-or-b in four reels (HARD_RULES §4b)`);
      if (r.shape && prev.length >= 2 && prev.slice(-2).every((p) => p.shape === r.shape)) err.push(`${r.id}: shape «${r.shape}» three reels running`);
    });
    // 2026-12-19 (DOCTRINE §4): one identity film a week, at most two, never two days running.
    for (const [lo, hi] of [[1, 7], [8, 14]]) { const n = reelsAhead.filter((s) => s.job === "identity" && s.date >= addDays(today, lo) && s.date <= addDays(today, hi)).length; if (n < 1) err.push(`no identity film for ${addDays(today, lo)} to ${addDays(today, hi)}; one a week (DOCTRINE §4)`); if (n > 2) err.push(`${n} identity films for ${addDays(today, lo)} to ${addDays(today, hi)}; at most two`); }
    { const idn = reelsAhead.filter((s) => s.job === "identity"); for (let i = 1; i < idn.length; i++) if (addDays(idn[i - 1].date, 1) === idn[i].date && idn[i].status === "planned") err.push(`${idn[i].id}: identity films on consecutive days`); }
    for (const s of reelsAhead.filter((s) => s.status === "planned")) {
      if (s.feature != null && !FEATURES.includes(s.feature)) err.push(`${s.id}: feature «${s.feature}» is not one of ${FEATURES.join(", ")}`);
      if (s.feature && s.job !== "convert") err.push(`${s.id}: a feature reel has job convert (the problem first, the feature as the answer)`);
    }
    const feat = reelsAhead.filter((s) => s.feature);
    for (const [lo, hi] of [[1, 7], [8, 14]]) { const n = feat.filter((s) => s.date >= addDays(today, lo) && s.date <= addDays(today, hi)).length; if (n < 2) err.push(`${n} feature reels for ${addDays(today, lo)} to ${addDays(today, hi)}; at least 2 a week (${FEATURES.join(", ")}), Musab 2026-12-07`); }
    for (let i = 1; i < feat.length; i++) { if (feat[i].feature === feat[i - 1].feature && (feat[i].status === "planned")) err.push(`${feat[i].id}: the same feature («${feat[i].feature}») twice in a row; rotate`); if (addDays(feat[i - 1].date, 1) === feat[i].date && feat[i].status === "planned") err.push(`${feat[i].id}: feature reels on consecutive days`); }
    // Musab, 2026-12-11 (HARD_RULES §4d): invite the coaches and the gyms, every week, through the fighter's send.
    for (const s of all14.filter((s) => s.status === "planned" && s.invite != null)) {
      if (!["coach", "gym"].includes(s.invite)) err.push(`${s.id}: invite «${s.invite}» is coach, gym or null`);
      if (s.kind === "reel" && s.invite && (s.job !== "convert" || s.feature !== (s.invite === "coach" ? "coaching" : "gyms-map"))) err.push(`${s.id}: an invite reel is a convert reel with feature ${s.invite === "coach" ? "coaching" : "gyms-map"} (HARD_RULES §4d)`);
    }
    for (const [lo, hi] of [[1, 7], [8, 14]]) {
      const win = all14.filter((s) => s.date >= addDays(today, lo) && s.date <= addDays(today, hi));
      for (const who of ["coach", "gym"]) if (!win.some((s) => s.invite === who)) err.push(`no ${who} invite for ${addDays(today, lo)} to ${addDays(today, hi)}; at least one a week (HARD_RULES §4d, Musab 2026-12-11)`);
      const reels = win.filter((s) => s.kind === "reel" && s.invite);
      if (reels.length > 1) err.push(`${reels.length} invite reels for ${addDays(today, lo)} to ${addDays(today, hi)} (${reels.map((s) => s.id).join(", ")}); at most one a week`);
    }
    // Musab, 2026-12-15 (HARD_RULES §4e): pieces that speak to the gym owner and the coach themselves.
    for (const s of all14.filter((s) => s.status === "planned")) {
      const to = s.speaks_to ?? "fighter";
      if (!["fighter", "gym", "coach"].includes(to)) err.push(`${s.id}: speaks_to «${to}» is fighter, gym or coach`);
      else if (to !== "fighter" && s.kind === "reel") err.push(`${s.id}: a reel never speaks to the ${to} (pitches to owners skipped 69 to 80%); a carousel, tile or Story set (HARD_RULES §4e)`);
    }
    for (const [lo, hi] of [[1, 7], [8, 14]]) {
      const win = all14.filter((s) => s.date >= addDays(today, lo) && s.date <= addDays(today, hi));
      for (const who of ["gym", "coach"]) if (!win.some((s) => s.speaks_to === who)) err.push(`nothing speaks to the ${who === "gym" ? "gym owner" : "coach"} for ${addDays(today, lo)} to ${addDays(today, hi)}; at least one a week (speaks_to ${who}, HARD_RULES §4e, Musab 2026-12-15)`);
      const supply = win.filter((s) => (s.speaks_to && s.speaks_to !== "fighter") || s.invite);
      if (supply.length > 4) err.push(`${supply.length} gym and coach pieces for ${addDays(today, lo)} to ${addDays(today, hi)} (${supply.map((s) => s.id).join(", ")}); at most four a week, so reach is not starved (HARD_RULES §4e)`);
    }
    // Musab, 2026-12-27 (AMMAN.md): the city layer.
    err.push(...planErrors(all14, today, cfg.city));
    // Musab, 2027-01-02 (SHADOW.md): the game layer, once the game is on both stores.
    { const sf = path.join(ROOT, "data/app/stores.json"); err.push(...gameErrors(all14, today, cfg.game, fs.existsSync(sf) ? J(sf) : null)); }
    // Recovery: the last two posted reels both missed the skip target at their latest reading.
    const tf = path.join(ROOT, "data/insights/table.json");
    if (fs.existsSync(tf)) {
      const rows = (J(tf).rows ?? []).filter((r) => r.kind === "reel" && r.skip != null).sort((x, y) => String(y.posted).localeCompare(String(x.posted)));
      const target = cfg.targets_24h?.skip_max_pct ?? 40;
      if (rows.length >= 2 && rows[0].skip > target && rows[1].skip > target) {
        const next3 = reelsAhead.filter((s) => s.status === "planned").slice(0, 3);
        const MODELS = ["2026-11-23_reel-ar-pressure-fighter", "2026-11-25_reel-ar-bag-or-sparring", "2026-11-07_reel-ar-pro-vs-amateur", "2026-11-21_reel-ar-light-or-hard", "2026-11-27_reel-ar-read-or-memorised"];
        for (const s of next3) {
          const why = `${s.id}: recovery (the last two reels skipped ${rows[1].skip}% and ${rows[0].skip}%, over ${target}%)`;
          if (s.recovery !== true) err.push(`${why}: mark it "recovery": true`);
          // 2026-12-19: recovery used to force a-or-b, and a-or-b on every hook is what wore the account out.
          if (!["a-or-b", "your-opponent-is-x", "three-mistakes"].includes(s.shape)) err.push(`${why}: shape is a-or-b, your-opponent-is-x or three-mistakes, not «${s.shape}»`);
          if (!MODELS.includes(s.model)) err.push(`${why}: model is one of the five biggest hand-built reels (${MODELS.join(", ")})`);
          if (s.job === "reach" && s.trial !== true) err.push(`${why}: a recovery reach reel goes as a trial reel ("trial": true)`);
          const i = seq.findIndex((r) => r.id === s.id), last5 = seq.slice(Math.max(0, i - 5), i).map((r) => r.world);
          if (last5.includes(s.frame0_world)) err.push(`${why}: frame0_world «${s.frame0_world}» was used in the last five reels (${last5.join(", ")})`);
        }
      }
    }
  }
  // Musab, 2026-12-07 (HARD_RULES §4c): reels to get people, Stories to convert and engage, posts in the theme.
  {
    const st = cfg.stories ?? {}, FORMATS = st.formats ?? [];
    const perStoryDay = {};
    for (const s of storiesAhead) {
      (perStoryDay[s.date] ??= []).push(s);
      if (!/^\d{4}-\d{2}-\d{2}-story-[a-z0-9-]+$/.test(s.id ?? "")) err.push(`${s.id}: a Story id is the date, then story-, then words`);
      if (s.status !== "planned") continue;
      if (!FORMATS.includes(s.format)) err.push(`${s.id}: format «${s.format}» is not one of ${FORMATS.join(", ")}`);
      if (!["convert", "engage"].includes(s.job)) err.push(`${s.id}: a Story's job is convert or engage`);
      if (!s.why_this || !/\d/.test(s.why_this)) err.push(`${s.id}: why_this must quote the numbers it rests on`);
      if (s.format === "tonight") err.push(`${s.id}: «tonight» is made by story.yml from the day's real sessions on any day with no other Story; do not plan it`);
      if (s.post_hour != null && (s.post_hour < (st.hours_allowed ?? [9, 23])[0] || s.post_hour > (st.hours_allowed ?? [9, 23])[1])) err.push(`${s.id}: post_hour ${s.post_hour} is outside ${(st.hours_allowed ?? [9, 23]).join(" to ")}`);
    }
    for (const [d, list] of Object.entries(perStoryDay)) if (list.length > (st.max_sets_per_day ?? 2)) err.push(`${d}: ${list.length} Story sets in one day; at most ${st.max_sets_per_day ?? 2} (Musab: "i dont want to stack a billion stories")`);
    for (const [lo, hi] of [[1, 7], [8, 14]]) {
      const n = storiesAhead.filter((s) => s.date >= addDays(today, lo) && s.date <= addDays(today, hi)).length;
      if (n < (st.planned_per_week_min ?? 4)) err.push(`${n} Stories planned for ${addDays(today, lo)} to ${addDays(today, hi)}; at least ${st.planned_per_week_min ?? 4} a week (the «tonight» Story fills the days left empty)`);
      const f = ahead.filter((s) => (s.kind === "carousel" || s.kind === "image") && s.date >= addDays(today, lo) && s.date <= addDays(today, hi)).length;
      if (f < (c.feed_posts_per_week_min ?? 3)) err.push(`${f} feed posts (carousel or image) planned for ${addDays(today, lo)} to ${addDays(today, hi)}; at least ${c.feed_posts_per_week_min ?? 3} a week in the theme (standards/SOCIAL_THEME.md)`);
    }
    for (const s of ahead.filter((s) => (s.kind === "carousel" || s.kind === "image") && s.status === "planned" && s.date >= (c.theme_from ?? "2026-12-09"))) if (!["photo", "screen", "statement", "proof", "marker", "steps"].includes(s.tile)) err.push(`${s.id}: a feed post from ${c.theme_from ?? "2026-12-09"} names its theme tile type in "tile" (photo, screen, statement, proof, marker, steps): SOCIAL_THEME.md §4`);
  }
  // Musab, 2026-12-19: "make the engine find the best pattern to post and adapt to it and post based on it,
  // for every platform". engine/patterns.mjs fits what posts best every evening and writes Thompson draws;
  // every planned reel follows its draw, and the number of reels sits inside the cadence it picked.
  {
    const pj = path.join(ROOT, "data/insights/patterns.json"), dj = path.join(ROOT, "data/plan/draws.json");
    const pat = fs.existsSync(pj) ? J(pj) : null;
    if (pat?.cadence && Date.parse(today) - Date.parse(pat.today) <= 3 * 864e5) {
      const [lo, hi] = pat.cadence.allowed;
      for (const [a, b] of [[1, 7], [8, 14]]) { const n = ahead.filter((s) => s.kind === "reel" && s.date >= addDays(today, a) && s.date <= addDays(today, b)).length; if (n < lo || n > hi) err.push(`${n} reels planned for ${addDays(today, a)} to ${addDays(today, b)}; the pattern engine picked ${pat.cadence.pick} a week, so ${lo} to ${hi} (data/insights/patterns.md, Cadence)`); }
      const byId = Object.fromEntries(Object.values(fs.existsSync(dj) ? J(dj).runs ?? {} : {}).flat().map((d) => [d.id, d]));
      const used = new Set();
      let n = 0, dev = 0;
      for (const s of ahead.filter((s) => s.kind === "reel" && s.status === "planned" && !s.recovery && !s.vo_provided)) {
        n++;
        const d = byId[s.draw];
        if (!d) { err.push(`${s.id}: no «draw». Take the next unused draw in data/insights/patterns.md (Draws for the next reels), write its id in "draw" and follow it`); continue; }
        if (used.has(s.draw)) err.push(`${s.id}: draw ${s.draw} is already used by another slot`);
        used.add(s.draw);
        const miss = [];
        if (+s.post_hour !== d.post_hour) miss.push(`post_hour ${s.post_hour}, draw ${d.post_hour}`);
        if (s.frame0_world !== d.frame0_world) miss.push(`frame0_world ${s.frame0_world}, draw ${d.frame0_world}`);
        if (s.job === "reach" && s.shape !== d.shape) miss.push(`shape ${s.shape}, draw ${d.shape}`);
        if (s.job === "reach" && Math.abs((s.target_seconds ?? 0) - d.target_seconds) > 10) miss.push(`target_seconds ${s.target_seconds}, draw ${d.target_seconds}`);
        if (miss.length) dev++;
        if (miss.length && String(s.pattern_deviation ?? "").length < 20) err.push(`${s.id}: does not follow draw ${s.draw} (${miss.join("; ")}). Follow it, or write in "pattern_deviation" which fixed rule forces the change`);
      }
      const maxDev = cfg.patterns?.max_deviation_share ?? 0.3;
      if (n >= 3 && dev / n > maxDev) err.push(`${dev} of ${n} planned reels deviate from their draws; at most ${Math.round(maxDev * 100)}% may. The draws are the decision; deviation is for a fixed rule only`);
    }
  }
  const sf = path.join(ROOT, "data/plan/strategy.json");
  if (!fs.existsSync(sf)) err.push("data/plan/strategy.json is missing");
  else { const st = J(sf); for (const k of ["reels_per_week", "mix", "lengths", "hours", "platforms"]) if (!st[k]?.decision || !st[k]?.evidence) err.push(`strategy.json: «${k}» needs a decision and its evidence`); }
  console.log(JSON.stringify({ ok: !err.length, slots_ahead: ahead.length, errors: err }, null, 1));
  process.exit(err.length ? 1 : 0);
} else { console.error("usage: queue.mjs next | check | due [hours] | set <id> <status> [reason] | file <id> <media_id> <permalink> | status"); process.exit(2); }
