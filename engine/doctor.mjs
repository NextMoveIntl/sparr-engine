#!/usr/bin/env node
// The doctor: puts the engine's state back in order after a delay, a dead runner or a killed run, so a
// stuck piece never stops the posting and an outage never ends in a burst of catch-up posts.
//
//   node engine/doctor.mjs [recent.json]     heal, then write data/state/health.json
//
// recent.json is `node engine/ig.mjs recent` (the last feed posts with their captions). Without it the
// doctor heals what the repository alone can tell.
//
// What it heals (every rule is idempotent: running it twice changes nothing the second time):
//   1. posted, not filed    a piece with a media_id went out on a run that died before "File it": file it
//   2. posted, unrecorded   a ready piece whose caption is already on the account: record it and file it
//   3. stuck building       a slot "building" longer than its lease: planned again, or rejected after two tries
//   4. late feed pieces     a ready reel or post more than max_late_days late becomes a reserve: it posts
//                           only when nothing fresh is due, never as a catch-up burst after an outage
//   5. dead Stories         a ready Story from an earlier day is rejected (a Story only lives on its date)
// Then it reports: hours since the last post, what is ready, what is planned ahead, the breaker.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const W = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 1) + "\n"); };
const cfg = J(path.join(ROOT, "engine/config.json"));
const R = { lease_hours: 9, max_late_days: 1, stall_hours: 30, ...(cfg.recovery ?? {}) };
const PLAN = path.join(ROOT, "data/plan/current.json");
const Q = path.join(ROOT, "data/queue");
const ammanNow = new Date(Date.now() + 3 * 3600e3);
const today = ammanNow.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(new Date(d + "T00:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
const queue = (...a) => execFileSync(process.execPath, [path.join(ROOT, "engine/queue.mjs"), ...a], { cwd: ROOT, encoding: "utf8" });
const pieces = () => (fs.existsSync(Q) ? fs.readdirSync(Q).filter((d) => fs.existsSync(path.join(Q, d, "post.json"))).map((d) => ({ id: d, dir: path.join(Q, d), p: J(path.join(Q, d, "post.json")) })) : []);
const norm = (t) => (t ?? "").normalize("NFKC").replace(/[ً-ْـ]/g, "").replace(/\s+/g, " ").trim().slice(0, 140);
const did = [];

const recentFile = process.argv[2];
let recent = null;
if (recentFile && fs.existsSync(recentFile)) { try { recent = J(recentFile); } catch { recent = null; } }

// 1 and 2: posted pieces are filed, never posted again.
for (const { id, dir, p } of pieces()) {
  if (!p.media_id && recent && p.kind !== "story" && ["ready", "held"].includes(p.status)) {
    const cap = fs.existsSync(path.join(dir, p.caption_file ?? "caption.txt")) ? norm(fs.readFileSync(path.join(dir, p.caption_file ?? "caption.txt"), "utf8")) : "";
    const hit = cap.length >= 40 && recent.media?.find((m) => { const c = norm(m.caption); return c && (c.startsWith(cap.slice(0, 80)) || cap.startsWith(c.slice(0, 80))); });
    if (hit) {
      p.media_id = hit.id; p.permalink = hit.permalink; p.posted_utc = hit.timestamp; W(path.join(dir, "post.json"), p);
      did.push(`${id}: already on Instagram (${hit.permalink}), recorded`);
    }
  }
  if (p.media_id && p.status !== "posted") {
    try { queue("file", id, p.media_id, p.permalink ?? ""); did.push(`${id}: posted as ${p.media_id} but never filed, filed now`); }
    catch (e) { did.push(`${id}: could not be filed (${e.message.split("\n")[0]})`); }
  }
}

// 3: a slot that has been "building" longer than any build can take was left by a killed run.
const plan = fs.existsSync(PLAN) ? J(PLAN) : { slots: [] };
let planDirty = false;
for (const s of plan.slots) {
  if (s.status !== "building") continue;
  const since = Date.parse(s.building_since ?? "") || null;
  if (since && (Date.now() - since) / 36e5 < R.lease_hours) continue;
  if (!since && s.date >= today) { s.building_since = new Date().toISOString(); planDirty = true; continue; } // start the lease clock on old records
  if ((s.attempts ?? 0) < 2 && s.date >= addDays(today, -1)) { s.status = "planned"; s.status_reason = `stuck in building past its ${R.lease_hours} h lease: planned again`; did.push(`${s.id}: stuck building, planned again`); }
  else { s.status = "rejected"; s.status_reason = "stuck in building twice, or its date has passed"; did.push(`${s.id}: stuck building and out of tries, rejected`); }
  delete s.building_since; planDirty = true;
}
if (planDirty) W(PLAN, plan);

// 4 and 5: an outage never ends in a burst. Late pieces step aside; dead Stories go.
const lateBefore = addDays(today, -R.max_late_days);
for (const { id, dir, p } of pieces()) {
  if (p.status !== "ready" || p.media_id) continue;
  if (p.kind === "story" && (p.date ?? today) < today) {
    queue("set", id, "rejected", "a Story only lives on its date (doctor)");
    did.push(`${id}: Story from ${p.date}, rejected`);
  } else if (p.kind !== "story" && !p.reserve && (p.date ?? today) < lateBefore) {
    p.reserve = true; p.reserve_reason = `${p.date} piece still waiting on ${today}: posts only when nothing fresh is due`;
    W(path.join(dir, "post.json"), p);
    did.push(`${id}: ${p.date} piece is late, now a reserve`);
  }
}

// Report.
const now = pieces();
const br = fs.existsSync(path.join(ROOT, "data/state/breaker.json")) ? J(path.join(ROOT, "data/state/breaker.json")) : { fails: 0 };
const health = {
  checked_utc: new Date().toISOString(),
  enabled: cfg.enabled,
  hours_since_last_post: recent?.hours_since_last_post ?? null,
  ready: now.filter((x) => x.p.status === "ready" && !x.p.media_id).map((x) => `${x.id}${x.p.reserve ? " (reserve)" : ""}`),
  held: now.filter((x) => x.p.status === "held").map((x) => x.id),
  planned_next_3_days: plan.slots.filter((s) => s.status === "planned" && s.date >= today && s.date <= addDays(today, 2)).length,
  building: plan.slots.filter((s) => s.status === "building").map((s) => s.id),
  breaker: br,
  healed: did,
};
health.stalled = Boolean(cfg.enabled && health.hours_since_last_post !== null && health.hours_since_last_post > R.stall_hours);
W(path.join(ROOT, "data/state/health.json"), health);
console.log(did.length ? did.map((d) => `healed: ${d}`).join("\n") : "nothing to heal");
console.log(`last post ${health.hours_since_last_post ?? "?"} h ago · ready ${health.ready.length} · held ${health.held.length} · planned in 3 days ${health.planned_next_3_days} · breaker ${br.cooldown_until ? "OPEN" : "closed"}`);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `healed=${did.length}\nstalled=${health.stalled}\nhours=${health.hours_since_last_post ?? ""}\n`);
