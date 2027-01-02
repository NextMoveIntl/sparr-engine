#!/usr/bin/env node
// What the reels are for: sign-ups and sessions in the Sparr app. READ-ONLY, aggregates only.
// No dependencies: a service-account JWT, then the Firestore REST API.
//
//   node engine/app.mjs pull      write data/app/daily.json and data/app/latest.json
//   node engine/app.mjs whoami    prove the credential reads, print three counts
//
// Nothing that identifies a person is ever written: no uid, name, handle, email, phone, photo or
// coordinate. Only counts per day, per country and per funnel step. A count of 1 or 2 inside a
// breakdown is folded into "other" so a single person cannot be picked out of the file.
//
// Credential, first match wins:
//   1. APP_SA_B64                          a service-account JSON, base64 (CI secret). Give it the
//                                          role "Cloud Datastore Viewer" and nothing else.
//   2. APP_ENV_FILE or ../sparr_website/.env.local, key FIREBASE_SERVICE_ACCOUNT_BASE64  (this laptop)
// With no credential it prints one line and exits 0: the engine keeps running without app numbers.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { atLeast } from "./game.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const ALL = JSON.parse(fs.readFileSync(path.join(HERE, "config.json"), "utf8"));
const CFG = ALL.app ?? {}, GAME = ALL.game;
const DAY = 864e5, AMMAN = 3 * 36e5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function credential() {
  let b64 = process.env.APP_SA_B64;
  if (!b64) {
    const f = process.env.APP_ENV_FILE ?? path.resolve(ROOT, "..", "sparr_website", ".env.local");
    if (fs.existsSync(f)) b64 = fs.readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*FIREBASE_SERVICE_ACCOUNT_BASE64\s*=\s*["']?([^"'\s]+)/)?.[1]).find(Boolean);
  }
  if (!b64) return null;
  const j = JSON.parse(Buffer.from(b64.trim(), "base64").toString("utf8"));
  if (!j.client_email || !j.private_key || !j.project_id) throw new Error("the app credential is not a service-account JSON");
  return j;
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const unsigned = `${enc({ alg: "RS256", typ: "JWT" })}.${enc({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 900 })}`;
  const sig = crypto.createSign("RSA-SHA256").update(unsigned).sign(sa.private_key).toString("base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${sig}` }).toString() });
  const j = await res.json();
  if (!res.ok) throw new Error(`Google token ${res.status}: ${j.error ?? ""} ${j.error_description ?? ""}`);
  return j.access_token;
}

// Firestore's typed JSON to plain values.
function val(v) {
  if (v == null) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return +v.integerValue;
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return { ts: Date.parse(v.timestampValue) };
  if ("arrayValue" in v) return (v.arrayValue.values ?? []).map(val);
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, val(x)]));
  return null;
}
// Any time encoding to milliseconds (the app has written seconds, millis, ISO strings and timestamps).
function toMs(v) {
  if (v == null) return null;
  if (typeof v === "number") return v > 1e12 ? v : v > 1e9 ? v * 1000 : null;
  if (typeof v === "string") { const t = Date.parse(v); return Number.isNaN(t) ? null : t; }
  if (typeof v === "object") { if (typeof v.ts === "number") return v.ts; const s = v.seconds ?? v._seconds; if (typeof s === "number") return s * 1000; }
  return null;
}
const strs = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);

async function readAll(sa, token, coll, fields) {
  const out = [];
  let pageToken = "";
  for (;;) {
    const url = new URL(`https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/${coll}`);
    url.searchParams.set("pageSize", "300");
    for (const f of fields) url.searchParams.append("mask.fieldPaths", f);
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    let j;
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      j = await res.json().catch(() => ({}));
      if (res.ok) break;
      if ((res.status >= 500 || res.status === 429) && attempt < 3) { await sleep(3000 * (attempt + 1)); continue; }
      throw new Error(`Firestore ${res.status} reading ${coll}: ${j.error?.status ?? ""} ${String(j.error?.message ?? "").slice(0, 200)}`);
    }
    for (const d of j.documents ?? []) out.push({ id: d.name.split("/").pop(), ...Object.fromEntries(Object.entries(d.fields ?? {}).map(([k, v]) => [k, val(v)])) });
    if (!j.nextPageToken) break;
    pageToken = j.nextPageToken;
  }
  return out;
}

const ammanDay = (ms) => new Date(ms + AMMAN).toISOString().slice(0, 10);
const median = (v) => { const s = [...v].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const pct = (n, d) => (d ? +(100 * n / d).toFixed(1) : null);
// Fold small cells so no breakdown can point at one person.
function safeBreakdown(map, top = 10) {
  const rows = Object.entries(map).sort((a, b) => b[1] - a[1]);
  const keep = rows.filter(([, n]) => n >= 3).slice(0, top);
  const other = rows.reduce((s, [, n]) => s + n, 0) - keep.reduce((s, [, n]) => s + n, 0);
  return { ...Object.fromEntries(keep), ...(other ? { other } : {}) };
}

async function load() {
  const sa = credential();
  if (!sa) return null;
  const token = await accessToken(sa);
  const [u, a, h] = await Promise.all([
    readAll(sa, token, "users", ["createdOn", "username", "latitude", "longitude", "detectedCountry", "platform", "lastActive", "appVersion"]),
    readAll(sa, token, "activities", ["creatorId", "participants", "verifiedAttendees", "scheduledTimestamp", "createdAt", "status"]),
    readAll(sa, token, "hub_activities", ["coachId", "participants", "verifiedAttendees", "dateMillis", "createdAt", "status"]),
  ]);
  // Coaches and gyms (HARD_RULES §4d): counts only, read after invite pieces. A read that fails leaves them out.
  const [c, ga, g] = await Promise.all([
    readAll(sa, token, "coaches", ["active", "listed", "suspended", "firstListedAt"]).catch(() => null),
    readAll(sa, token, "hub_applications", ["status", "submittedAt"]).catch(() => null),
    readAll(sa, token, "hubs", ["status"]).catch(() => null),
  ]);
  // The game (standards/SHADOW.md §7): the server's own nightly counts, and when each player first played.
  const [gd, gp] = await Promise.all([
    readAll(sa, token, "shadow_metrics_daily", ["day", "all.people", "all.visits.source", "all.shares", "returned", "firstTimers", "push.sent", "pushTaps"]).catch(() => null),
    readAll(sa, token, "shadow_players", ["playedAt"]).catch(() => null),
  ]);
  return { sa, u, a, h, c, ga, g, gd, gp };
}

async function pull() {
  const data = await load();
  if (!data) { console.log("no app credential (APP_SA_B64): skipping app numbers. Conversion stays unmeasured."); return; }
  const now = Date.now();
  const skip = (uid) => (CFG.exclude_uid_prefixes ?? []).some((p) => uid && uid.startsWith(p));
  const users = data.u.filter((x) => !skip(x.id)).map((x) => ({
    uid: x.id, created: toMs(x.createdOn), last: toMs(x.lastActive),
    named: typeof x.username === "string" && x.username.length > 0,
    located: x.latitude != null && Number.isFinite(+x.latitude) && Number.isFinite(+x.longitude) && !(+x.latitude === 0 && +x.longitude === 0),
    country: typeof x.detectedCountry === "string" && x.detectedCountry ? x.detectedCountry : "unset",
    version: typeof x.appVersion === "string" ? x.appVersion : null,
    platform: x.platform === "ios" || x.platform === "android" ? x.platform : "unknown",
  }));
  const sess = [
    ...data.a.map((x) => ({ kind: "p2p", host: x.creatorId || "", joiners: strs(x.participants).filter((p) => p !== x.creatorId), attended: strs(x.verifiedAttendees).filter((p) => p !== x.creatorId), at: toMs(x.scheduledTimestamp), created: toMs(x.createdAt), canceled: x.status === "CANCELED" })),
    ...data.h.map((x) => ({ kind: "class", host: x.coachId || "", joiners: strs(x.participants), attended: strs(x.verifiedAttendees), at: toMs(x.dateMillis), created: toMs(x.createdAt), canceled: x.status === "CANCELED" })),
  ].filter((s) => !skip(s.host));

  // Per Amman day, the last 90 days.
  const days = {};
  const D = (day) => (days[day] ??= { day, signups: 0, finished: 0, sessions_posted: 0, sessions_held: 0, joins: 0, checkins: 0, first_time_hosts: 0 });
  const from = now - 90 * DAY;
  for (let t = from; t <= now; t += DAY) D(ammanDay(t));
  const countryByDay = {};
  for (const x of users) if (x.created && x.created >= from) {
    const d = D(ammanDay(x.created)); d.signups++; if (x.named) d.finished++;
    (countryByDay[d.day] ??= {})[x.country] = (countryByDay[d.day][x.country] ?? 0) + 1;
  }
  const firstHost = new Map();
  for (const s of sess) if (s.host && s.created) firstHost.set(s.host, Math.min(firstHost.get(s.host) ?? Infinity, s.created));
  for (const [, t] of firstHost) if (t >= from) D(ammanDay(t)).first_time_hosts++;
  for (const s of sess) {
    if (s.created && s.created >= from) D(ammanDay(s.created)).sessions_posted++;
    if (s.at && s.at >= from && s.at <= now && !s.canceled) { const d = D(ammanDay(s.at)); d.sessions_held++; d.joins += s.joiners.length; d.checkins += s.attended.length; }
  }
  const daily = Object.values(days).sort((x, y) => x.day.localeCompare(y.day)).map((d) => ({ ...d, signups_by_country: countryByDay[d.day] ? safeBreakdown(countryByDay[d.day], 6) : {} }));

  // The funnel: of people who signed up 3 to 33 days ago (so each has had 72 hours), how far did they get?
  const cohort = users.filter((x) => x.created && now - x.created >= 3 * DAY && now - x.created <= 33 * DAY);
  const acted = new Map(); // uid -> earliest session role time
  const note = (uid, t) => { if (uid && t) acted.set(uid, Math.min(acted.get(uid) ?? Infinity, t)); };
  for (const s of sess) { note(s.host, s.created); for (const j of s.joiners) note(j, s.created ?? s.at); for (const j of s.attended) note(j, s.at); }
  const hosts = new Set(sess.filter((s) => s.host).map((s) => s.host));
  const within = (x, hrs) => acted.has(x.uid) && acted.get(x.uid) - x.created <= hrs * 36e5;
  const steps = [
    ["signed_up", cohort.length],
    ["finished_profile", cohort.filter((x) => x.named).length],
    ["shared_location", cohort.filter((x) => x.named && x.located).length],
    ["in_a_session_within_72h", cohort.filter((x) => x.named && within(x, 72)).length],
    ["in_a_session_ever", cohort.filter((x) => x.named && acted.has(x.uid)).length],
    ["hosted_ever", cohort.filter((x) => x.named && hosts.has(x.uid)).length],
  ];
  // The first four are one path. The last two are side readings of the same cohort, not further steps.
  const funnel = steps.map(([step, n], i) => ({ step, n, of_signed_up_pct: pct(n, steps[0][1]), ...(i < 4 ? { of_previous_pct: i ? pct(n, steps[i - 1][1]) : 100 } : {}) }));
  // The weakest step is the largest drop between two adjacent steps of the main path (first four).
  const drops = funnel.slice(1, 4).map((f, i) => ({ from: funnel[i].step, to: f.step, lost: funnel[i].n - f.n, kept_pct: f.of_previous_pct }));
  const weakest = drops.filter((d) => d.kept_pct != null).sort((x, y) => x.kept_pct - y.kept_pct)[0] ?? null;

  const win = (lo, hi) => (s) => s.at && s.at >= now - hi * DAY && s.at < now - lo * DAY && !s.canceled;
  const supply = (lo, hi) => {
    const g = sess.filter(win(lo, hi));
    const posted = sess.filter((s) => s.created && s.created >= now - hi * DAY && s.created < now - lo * DAY);
    return {
      sessions_held: g.length, sessions_posted: posted.length, canceled: posted.filter((s) => s.canceled).length,
      with_a_joiner: g.filter((s) => s.joiners.length > 0).length, fill_pct: pct(g.filter((s) => s.joiners.length > 0).length, g.length),
      joins: g.reduce((n, s) => n + s.joiners.length, 0), checkins: g.reduce((n, s) => n + s.attended.length, 0),
      hosts: new Set(g.map((s) => s.host).filter(Boolean)).size,
    };
  };
  const signupsIn = (lo, hi) => users.filter((x) => x.created && x.created >= now - hi * DAY && x.created < now - lo * DAY).length;
  const recent = users.filter((x) => x.created && now - x.created <= 30 * DAY);
  const cc = {}; for (const x of recent) cc[x.country] = (cc[x.country] ?? 0) + 1;
  const pf = {}; for (const x of recent) pf[x.platform] = (pf[x.platform] ?? 0) + 1;
  // Sign-ups per Amman hour, last 14 days. A reel's own effect starts within an hour or two of posting
  // and decays; a wave that starts later is another source. Totals only, no breakdown, so no person.
  const hourly = {};
  for (let t = now - 14 * DAY; t <= now; t += 36e5) hourly[new Date(t + AMMAN).toISOString().slice(0, 13)] = 0;
  for (const x of users) if (x.created && x.created >= now - 14 * DAY) { const k = new Date(x.created + AMMAN).toISOString().slice(0, 13); if (k in hourly) hourly[k]++; }
  const platformByDay = {};
  for (const x of users) if (x.created && x.created >= now - 30 * DAY) { const k = ammanDay(x.created); (platformByDay[k] ??= {})[x.platform] = (platformByDay[k][x.platform] ?? 0) + 1; }

  // Who comes back, and who acts. lastActive is the LAST time seen, so "seen 7+ days after sign-up" is
  // last - created >= 7 days, read only for people who signed up 7+ days ago. About seven in ten profiles
  // carry lastActive: read the direction between rows, not the level.
  const joinerSet = new Set(sess.flatMap((s) => s.joiners));
  const REGION = { Jordan: "Jordan", Egypt: "North Africa", Algeria: "North Africa", Morocco: "North Africa", Tunisia: "North Africa", Libya: "North Africa",
    "Saudi Arabia": "Gulf + Iraq", Iraq: "Gulf + Iraq", Kuwait: "Gulf + Iraq", "United Arab Emirates": "Gulf + Iraq", Qatar: "Gulf + Iraq", Bahrain: "Gulf + Iraq", Oman: "Gulf + Iraq",
    Syria: "Levant (other)", Lebanon: "Levant (other)", Palestine: "Levant (other)", "Palestinian Territories": "Levant (other)", unset: "unset" };
  const quality = (list) => {
    const n = list.length, n1 = list.filter((x) => now - x.created >= DAY), n7 = list.filter((x) => now - x.created >= 7 * DAY);
    return { signups: n, hosted_pct: pct(list.filter((x) => hosts.has(x.uid)).length, n), joined_pct: pct(list.filter((x) => joinerSet.has(x.uid)).length, n),
      // Read a rate only when nearly the whole group is old enough; a half-old week reads as a collapse.
      seen_after_1d_pct: n1.length >= 5 && n1.length >= 0.9 * n ? pct(n1.filter((x) => x.last && x.last - x.created >= DAY).length, n1.length) : null,
      seen_after_7d_pct: n7.length >= 5 && n7.length >= 0.9 * n ? pct(n7.filter((x) => x.last && x.last - x.created >= 7 * DAY).length, n7.length) : null };
  };
  const weekStart = (ms) => { const d = new Date(ms + AMMAN); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
  const byWeek = {};
  for (const x of users) if (x.created && x.created >= now - 84 * DAY) (byWeek[weekStart(x.created)] ??= []).push(x);
  const cohorts_by_week = Object.keys(byWeek).sort().map((w) => ({ week_of: w, ...quality(byWeek[w]) }));
  const byRegion = {};
  for (const x of users) if (x.created && x.created >= now - 37 * DAY && x.created <= now - 7 * DAY) (byRegion[REGION[x.country] ?? "Rest of world"] ??= []).push(x);
  const cohorts_by_region_30d = Object.entries(byRegion).filter(([, l]) => l.length >= 5).map(([region, l]) => ({ region, ...quality(l) })).sort((a, b) => b.signups - a.signups);

  // The city layer (standards/AMMAN.md §7). A session has no reliable city, so it is read by its host's country.
  const homeOf = new Map(users.map((x) => [x.uid, x.country]));
  const jo = (lo, hi) => {
    const mine = sess.filter((s) => homeOf.get(s.host) === "Jordan"), g = mine.filter(win(lo, hi));
    return { signups: users.filter((x) => x.country === "Jordan" && x.created >= now - hi * DAY && x.created < now - lo * DAY).length,
      sessions_posted: mine.filter((s) => s.created && s.created >= now - hi * DAY && s.created < now - lo * DAY).length,
      sessions_held: g.length, with_a_joiner: g.filter((s) => s.joiners.length > 0).length, joins: g.reduce((n, s) => n + s.joiners.length, 0) };
  };
  const quiet = daily.slice(-29, -1).map((d) => d.signups);
  // Who already has the game: of the people seen in the last 7 and 30 days whose phone told us its version.
  const updated = (d) => Object.fromEntries(["ios", "android", "all"].map((pf) => {
    const seen = users.filter((x) => x.last && now - x.last <= d * DAY && x.version && (pf === "all" || x.platform === pf));
    const n = seen.filter((x) => atLeast(x.version, GAME.min_version)).length;
    return [pf, { seen: seen.length, updated: n, pct: pct(n, seen.length) }];
  }));
  const players = (data.gp ?? []).filter((x) => !skip(x.id)).map((x) => toMs(x.playedAt)).filter(Boolean);
  const gameNow = GAME ? {
    min_version: GAME.min_version, seen_7d: updated(7), seen_30d: updated(30),
    players_total: data.gp ? players.length : null, new_players_7d: data.gp ? players.filter((t) => now - t <= 7 * DAY).length : null,
    days: data.gd ? data.gd.sort((x, y) => String(x.day).localeCompare(String(y.day))).slice(-28).map((x) => ({
      day: x.day, card_seen: x.all?.people?.seen ?? null, opened: x.all?.people?.opened ?? null, played: x.all?.people?.played ?? null, finished: x.all?.people?.finished ?? null,
      from: x.all?.visits?.source ?? null, shares: x.all?.shares ?? null, first_time: x.firstTimers ?? null, back_next_day: x.returned?.d1 ?? null, back_after_7d: x.returned?.d7 ?? null,
      beaten_push: x.push?.sent ?? null, beaten_push_taps: x.pushTaps ?? null })) : null,
  } : null;
  const latest = {
    pulled: new Date(now).toISOString(),
    note: "Aggregates only. The owner's own account is excluded from hosting and joining numbers.",
    users_total: users.length, users_finished: users.filter((x) => x.named).length,
    active_7d: users.filter((x) => x.last && now - x.last <= 7 * DAY).length, active_30d: users.filter((x) => x.last && now - x.last <= 30 * DAY).length,
    signups: { last_1d: signupsIn(0, 1), last_7d: signupsIn(0, 7), previous_7d: signupsIn(7, 14), last_30d: signupsIn(0, 30), median_per_day_28d: median(quiet) },
    signups_30d_by_country: safeBreakdown(cc, 12), signups_30d_by_platform: safeBreakdown(pf, 3),
    sessions: { last_7d: supply(0, 7), previous_7d: supply(7, 14), last_30d: supply(0, 30) },
    funnel_cohort: "signed up 3 to 33 days ago", funnel, weakest_step: weakest,
    cohorts_by_week, cohorts_by_region_30d,
    jordan: { accounts: users.filter((x) => x.country === "Jordan").length, last_7d: jo(0, 7), previous_7d: jo(7, 14), last_30d: jo(0, 30) },
    coaches_and_gyms: {
      coaches_listed: data.c ? data.c.filter((x) => x.active === true && x.listed === true && x.suspended !== true).length : null,
      coaches_listed_7d: data.c ? data.c.filter((x) => toMs(x.firstListedAt) && now - toMs(x.firstListedAt) <= 7 * DAY).length : null,
      coaches_listed_prev_7d: data.c ? data.c.filter((x) => toMs(x.firstListedAt) && now - toMs(x.firstListedAt) > 7 * DAY && now - toMs(x.firstListedAt) <= 14 * DAY).length : null,
      gym_applications_7d: data.ga ? data.ga.filter((x) => toMs(x.submittedAt) && now - toMs(x.submittedAt) <= 7 * DAY).length : null,
      gym_applications_30d: data.ga ? data.ga.filter((x) => toMs(x.submittedAt) && now - toMs(x.submittedAt) <= 30 * DAY).length : null,
      gyms_listed: data.g ? data.g.filter((x) => x.status === "LISTED").length : null,
      gyms_active: data.g ? data.g.filter((x) => x.status === "ACTIVE").length : null,
      note: "Never said on the feed (FACTS.md). Read after invite pieces (HARD_RULES §4d).",
    },
    game: gameNow,
    signups_by_platform_by_day: Object.fromEntries(Object.entries(platformByDay).sort().map(([k, v]) => [k, safeBreakdown(v, 3)])),
  };
  const dir = path.join(ROOT, "data", "app");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "daily.json"), JSON.stringify(daily, null, 1) + "\n");
  fs.writeFileSync(path.join(dir, "latest.json"), JSON.stringify(latest, null, 1) + "\n");
  fs.writeFileSync(path.join(dir, "hourly.json"), JSON.stringify(hourly) + "\n");
  console.log("app: numbers written to data/app (not printed: the run logs are public)");
}

async function whoami() {
  const data = await load();
  if (!data) { console.log("no app credential"); process.exit(2); }
  console.log(JSON.stringify({ project: data.sa.project_id, users: data.u.length, sessions: data.a.length, classes: data.h.length }));
}

// The day's sessions on the map, for the «tonight on the map» story (Musab, 2026-12-07: "i love to
// post the daily activities, people engage with the account because they see each other").
// Only what the public share page already publishes about a session: discipline, intensity, the
// country, the wall-clock time and how many places are left (the city field is often a street, so it
// is never read). Never a name, a handle, a photo, the free
// text, a gym or a coordinate. Sessions of excluded uids (Musab's own) are left out.
//   node engine/app.mjs today [hoursAhead=14]   writes data/app/today.json
async function today() {
  const sa = credential();
  const outFile = path.join(ROOT, "data", "app", "today.json");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  if (!sa) { fs.writeFileSync(outFile, JSON.stringify({ written: new Date().toISOString(), sessions: [], why: "no app credential" }, null, 1) + "\n"); console.log("no app credential"); return; }
  const token = await accessToken(sa);
  const ahead = (+process.argv[3] || 14) * 36e5, now = Date.now();
  const skip = (uid) => (CFG.exclude_uid_prefixes ?? []).some((p) => uid && uid.startsWith(p));
  const a = await readAll(sa, token, "activities", ["creatorId", "participants", "maxParticipants", "scheduledTimestamp", "status", "discipline", "intensity", "country", "time", "type"]);
  const clean = (s) => (typeof s === "string" ? s.trim().slice(0, 24) : "");
  const sessions = a
    .filter((x) => !skip(x.creatorId) && x.status !== "CANCELED")
    .map((x) => ({ at: toMs(x.scheduledTimestamp), max: +x.maxParticipants || null, joined: strs(x.participants).length, discipline: clean(x.discipline || x.type), intensity: clean(x.intensity), country: clean(x.country), time: clean(x.time) }))
    .filter((s) => s.at && s.at >= now - 3600e3 && s.at <= now + ahead)
    .map((s) => ({ ...s, left: s.max ? Math.max(0, s.max - s.joined) : null, at_utc: new Date(s.at).toISOString() }))
    .sort((x, y) => x.at - y.at)
    .map(({ at, joined, max, ...s }) => s);
  const countries = [...new Set(sessions.map((s) => s.country).filter(Boolean))];
  fs.writeFileSync(outFile, JSON.stringify({ written: new Date(now).toISOString(), window_hours: ahead / 36e5, count: sessions.length, countries: countries.length, sessions }, null, 1) + "\n");
  console.log(`today: ${sessions.length} sessions in the next ${ahead / 36e5} h in ${countries.length} countries`);
}

const cmd = process.argv[2];
const run = { pull, whoami, today }[cmd];
if (!run) { console.error("usage: app.mjs pull | whoami | today [hours]"); process.exit(2); }
run().catch((e) => { console.error(e.message); process.exit(1); });
