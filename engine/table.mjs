#!/usr/bin/env node
// Deterministic numbers for the analyst: data/insights/table.md and table.json.
// Nothing here is an opinion. The analyst agent reads this and writes the "why".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const media = fs.readdirSync(path.join(ROOT, "data/media")).map((f) => J(path.join(ROOT, "data/media", f)));
const lib = (slug, f) => { const p = path.join(ROOT, "data/library", slug ?? "_", f); return fs.existsSync(p) ? p : null; };

const rows = [];
for (const m of media) {
  const L = m.latest ?? {};
  if (!L.reach) continue;
  const meta = m.library && lib(m.library, "meta.json") ? J(lib(m.library, "meta.json")) : {};
  const aw = L.ig_reels_avg_watch_time ? L.ig_reels_avg_watch_time / 1000 : null;
  // The words being spoken when the average viewer leaves, and the first three seconds as spoken.
  let leaveLine = null, first3 = null;
  const al = m.library && lib(m.library, "aligned.json");
  if (al && aw) {
    const w = J(al);
    first3 = w.filter(([t]) => t < 3).map(([, x]) => x).join(" ");
    const i = w.findIndex(([t]) => t > aw);
    if (i > 0) leaveLine = w.slice(Math.max(0, i - 6), i + 3).map(([, x]) => x).join(" ");
  }
  const at = (h) => m.history.filter((p) => p.hours_since_post >= h).sort((a, b) => a.hours_since_post - b.hours_since_post)[0];
  rows.push({
    id: m.id, slug: m.library, kind: m.kind, posted: m.posted_amman, hours: L.hours_since_post,
    name: meta.name ?? null, cls: meta.class ?? null, dur: meta.duration_s ?? null, voice: meta.voice ?? null,
    made_by: meta.made_by ?? null, comp: meta.composition ?? null,
    hook: (m.caption.split("\n")[0] ?? "").slice(0, 90),
    reach: L.reach, views: L.views, skip: L.reels_skip_rate ?? null, watch_s: aw,
    watch_pct: aw && meta.duration_s ? +(aw / meta.duration_s * 100).toFixed(0) : null,
    save_pct: +(100 * (L.saved ?? 0) / L.reach).toFixed(2), share_pct: +(100 * (L.shares ?? 0) / L.reach).toFixed(2),
    like_pct: +(100 * (L.likes ?? 0) / L.reach).toFixed(2), comments: L.comments ?? 0,
    saves: L.saved ?? 0, shares: L.shares ?? 0, follows: L.follows ?? null,
    reach_24h: at(24)?.reach ?? null, first3, leave_line: leaveLine,
  });
}
rows.sort((a, b) => b.reach - a.reach);

// ---- What the reel did for the app. Sign-ups and sessions per Amman day come from engine/app.mjs.
// A reel posts in the evening, so the day AFTER posting is its first full day. "lift" is that day's
// sign-ups minus the median day of the 28 days before the post. It is a reading, not an attribution:
// when another reel went out the day before or the same day, the lift is shared and marked so.
const cfg = J(path.join(ROOT, "engine/config.json"));
const opt = (p, d) => (fs.existsSync(path.join(ROOT, p)) ? J(path.join(ROOT, p)) : d);
const appDaily = opt("data/app/daily.json", []);
const appLatest = opt("data/app/latest.json", null);
const byDay = Object.fromEntries(appDaily.map((d) => [d.day, d]));
const dayAdd = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const medianOf = (v) => { const s = v.filter((x) => x != null).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const reelDays = rows.filter((r) => r.kind === "reel").map((r) => r.posted.slice(0, 10));
for (const r of rows) {
  if (r.kind !== "reel" || !appDaily.length) continue;
  const p = r.posted.slice(0, 10), next = byDay[dayAdd(p, 1)];
  const base = medianOf(Array.from({ length: cfg.app?.baseline_days ?? 28 }, (_, i) => byDay[dayAdd(p, -1 - i)]?.signups));
  if (!next || base == null || dayAdd(p, 1) >= new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10)) continue; // the next day is not over yet
  r.app = {
    signups_post_day: byDay[p]?.signups ?? null, signups_next_day: next.signups, baseline_per_day: base,
    lift: +(next.signups - base).toFixed(1), lift_x: base ? +(next.signups / base).toFixed(1) : null,
    sessions_posted_next_day: next.sessions_posted, first_time_hosts_next_day: next.first_time_hosts,
    reach_per_extra_signup: next.signups - base > 0 && r.reach_24h ? Math.round(r.reach_24h / (next.signups - base)) : null,
    shared_with_another_reel: reelDays.filter((d) => d === p || d === dayAdd(p, -1)).length > 1,
  };
}

// ---- The same piece on TikTok and YouTube. TikTok is matched by posting day and opening words
// (a draft is posted by hand, so there is no id to carry); YouTube by the id filed with the piece.
const flat = (s) => (s ?? "").replace(/[ً-ْـ🥊\s?؟.,،!]/g, "").replace(/[أإآ]/g, "ا").slice(0, 14);
const tiktok = opt("data/tiktok/videos.json", []);
const youtube = opt("data/youtube/videos.json", []);
for (const r of rows) {
  if (r.kind !== "reel") continue;
  const p = r.posted.slice(0, 10);
  const t = tiktok.find((v) => v.library === r.slug && r.slug) ?? tiktok.find((v) => [0, 1, 2].some((n) => dayAdd(p, n) === v.posted_amman.slice(0, 10)) && flat(r.hook).length > 5 && flat(v.text).startsWith(flat(r.hook).slice(0, 10)));
  if (t) r.tiktok = { id: t.id, posted: t.posted_amman, views: t.latest.views, likes: t.latest.likes, comments: t.latest.comments, shares: t.latest.shares };
  const y = youtube.find((v) => v.library === r.slug && r.slug);
  if (y) r.youtube = { id: y.id, views: y.latest.views, likes: y.latest.likes, avg_view_s: y.latest.avg_view_s, avg_view_pct: y.latest.avg_view_pct };
}

const rank = (v) => { const o = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = []; o.forEach(([, i], k) => (r[i] = k)); return r; };
const corr = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return c / Math.sqrt(va * vb); };
const med = (v) => { const s = v.filter((x) => x != null).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const f = (x, d = 1) => (x == null ? "" : typeof x === "number" ? x.toFixed(d) : x);

// Only reels that have had a full day are comparable.
const reels = rows.filter((r) => r.kind === "reel");
const mature = reels.filter((r) => r.hours >= 24 && r.skip != null && r.watch_s != null);
const sp = {};
for (const k of ["skip", "watch_s", "save_pct", "share_pct", "like_pct", "comments", "dur"]) {
  const g = mature.filter((r) => r[k] != null);
  if (g.length >= 6) sp[k] = { n: g.length, rho: +corr(rank(g.map((r) => r[k])), rank(g.map((r) => Math.log(r.reach)))).toFixed(2) };
}
const classes = {};
for (const c of ["K", "S", "P", "A", "T"]) {
  const g = mature.filter((r) => r.cls === c);
  if (g.length) classes[c] = { n: g.length, reach: med(g.map((r) => r.reach)), skip: med(g.map((r) => r.skip)), watch_s: med(g.map((r) => r.watch_s)), save_pct: med(g.map((r) => r.save_pct)), share_pct: med(g.map((r) => r.share_pct)) };
}
const acct = fs.existsSync(path.join(ROOT, "data/account/latest.json")) ? J(path.join(ROOT, "data/account/latest.json")) : {};

let md = `# Sparr Instagram, measured\n\nGenerated ${new Date().toISOString().slice(0, 16)}Z by \`engine/table.mjs\`. Do not edit by hand.\n\n`;
md += `Followers **${acct.followers ?? "?"}**. Last 7 days reach ${acct.last_7d?.reach ?? "?"}, last 28 days ${acct.last_28d?.reach ?? "?"}.\n\n`;
md += `Targets at 24h: skip ≤ 40%, average watch ≥ 20s, saves ≥ 1.5% of reach.\n\n## Reels, by reach\n\n`;
md += `| posted (Amman) | h | name | cls | by | dur | reach | skip% | watch s | watch% | save% | share% | com | library |\n|---|--:|---|---|---|--:|--:|--:|--:|--:|--:|--:|--:|---|\n`;
for (const r of reels) md += `| ${r.posted} | ${r.hours} | ${r.name ?? r.hook.slice(0, 40)} | ${r.cls ?? ""} | ${(r.made_by ?? "").startsWith("engine") ? "engine" : "hand"} | ${f(r.dur, 0)} | ${r.reach} | ${f(r.skip)} | ${f(r.watch_s)} | ${f(r.watch_pct, 0)} | ${f(r.save_pct, 2)} | ${f(r.share_pct, 2)} | ${r.comments} | ${r.slug ?? ""} |\n`;
md += `\nClasses: K boxing knowledge, S boxing story, P fighter's problem with the app as the answer, A about Sparr, T early tag reels.\n`;
md += `\n## What tracks reach (Spearman, reels older than 24h)\n\n| metric | n | rho |\n|---|--:|--:|\n`;
for (const [k, v] of Object.entries(sp)) md += `| ${k} | ${v.n} | ${v.rho > 0 ? "+" : ""}${v.rho} |\n`;
md += `\n## Medians by class\n\n| class | n | reach | skip% | watch s | save% | share% |\n|---|--:|--:|--:|--:|--:|--:|\n`;
for (const [c, v] of Object.entries(classes)) md += `| ${c} | ${v.n} | ${f(v.reach, 0)} | ${f(v.skip)} | ${f(v.watch_s)} | ${f(v.save_pct, 2)} | ${f(v.share_pct, 2)} |\n`;
md += `\n## The first three seconds as spoken, and the words at the average exit\n\nInstagram's API gives one skip rate (left inside 3 seconds) and one average watch time per reel. It does not give the second-by-second retention curve. "leave line" is what the voice was saying at the average watch second, from the word timings.\n\n| reel | skip% | first 3s spoken | watch s | leave line |\n|---|--:|---|--:|---|\n`;
for (const r of reels.filter((r) => r.first3)) md += `| ${r.name} | ${f(r.skip)} | ${r.first3} | ${f(r.watch_s)} | ${r.leave_line ?? ""} |\n`;
// ---- The goal: the app.
md += `\n## What each reel did for the app (the goal)\n\n`;
if (!appDaily.length) md += `No app numbers yet (\`engine/app.mjs\` has no credential). Conversion is unmeasured.\n`;
else {
  md += `Sign-ups on the day after posting against the median day of the 28 days before it. "shared" means another reel went out the same day or the day before, so the lift belongs to both. Sorted by lift.\n\n`;
  md += `| posted | name | cls | reach 24h | sign-ups next day | usual day | lift | × usual | reach per extra sign-up | sessions posted next day | first-time hosts | shared |\n|---|---|---|--:|--:|--:|--:|--:|--:|--:|--:|---|\n`;
  for (const r of reels.filter((r) => r.app).sort((a, b) => b.app.lift - a.app.lift)) md += `| ${r.posted.slice(0, 10)} | ${r.name ?? r.hook.slice(0, 40)} | ${r.cls ?? ""} | ${r.reach_24h ?? ""} | ${r.app.signups_next_day} | ${f(r.app.baseline_per_day, 0)} | ${r.app.lift > 0 ? "+" : ""}${f(r.app.lift, 0)} | ${f(r.app.lift_x)} | ${r.app.reach_per_extra_signup ?? ""} | ${r.app.sessions_posted_next_day} | ${r.app.first_time_hosts_next_day} | ${r.app.shared_with_another_reel ? "shared" : ""} |\n`;
  if (appLatest) {
    const s = appLatest.sessions, g = appLatest.signups;
    md += `\n## The app now\n\nRead ${appLatest.pulled.slice(0, 16)}Z. ${appLatest.users_total} accounts. Sign-ups: ${g.last_7d} in the last 7 days, ${g.previous_7d} in the 7 before, median day ${g.median_per_day_28d}.\n\n`;
    md += `| window | sessions posted | cancelled | sessions held | held with a joiner | fill % | joins | hosts |\n|---|--:|--:|--:|--:|--:|--:|--:|\n`;
    for (const [k, v] of [["last 7 days", s.last_7d], ["7 days before", s.previous_7d], ["last 30 days", s.last_30d]]) md += `| ${k} | ${v.sessions_posted} | ${v.canceled} | ${v.sessions_held} | ${v.with_a_joiner} | ${f(v.fill_pct)} | ${v.joins} | ${v.hosts} |\n`;
    md += `\nFunnel, people who ${appLatest.funnel_cohort}:\n\n| step | people | of sign-ups % | of the step before % |\n|---|--:|--:|--:|\n`;
    for (const x of appLatest.funnel) md += `| ${x.step.replace(/_/g, " ")} | ${x.n} | ${f(x.of_signed_up_pct)} | ${x.of_previous_pct == null ? "" : f(x.of_previous_pct)} |\n`;
    if (appLatest.weakest_step) md += `\n**Weakest step: ${appLatest.weakest_step.from.replace(/_/g, " ")} to ${appLatest.weakest_step.to.replace(/_/g, " ")}** (${appLatest.weakest_step.kept_pct}% carry on, ${appLatest.weakest_step.lost} people lost). This is what a campaign is aimed at.\n`;
    const cg = appLatest.coaches_and_gyms;
    if (cg) md += `\nCoaches and gyms (never said; read after invite pieces, HARD_RULES §4d): ${cg.coaches_listed ?? "?"} coaches listed, ${cg.coaches_listed_7d ?? "?"} listed in the last 7 days (${cg.coaches_listed_prev_7d ?? "?"} the 7 before), ${cg.gym_applications_7d ?? "?"} gym applications in 7 days (${cg.gym_applications_30d ?? "?"} in 30), ${cg.gyms_active ?? "?"} gyms run by their owners and ${cg.gyms_listed ?? "?"} more listed on the map by Sparr.\n`;
    const jo = appLatest.jordan;
    if (jo) {
      md += `\n## Amman (the city plan, standards/AMMAN.md §7)\n\nRead by country: Jordan. ${jo.accounts} accounts, ${opt("data/account/latest.json", {}).followers_by_country?.JO ?? "?"} followers on Instagram. The number that decides is joins; sign-ups up with joins flat is the failure.\n\n| window | sign-ups | sessions posted | held | held with a joiner | joins |\n|---|--:|--:|--:|--:|--:|\n`;
      for (const [k, v] of [["last 7 days", jo.last_7d], ["7 days before", jo.previous_7d], ["last 30 days", jo.last_30d]]) md += `| ${k} | ${v.signups} | ${v.sessions_posted} | ${v.sessions_held} | ${v.with_a_joiner} | ${v.joins} |\n`;
    }
    const gm = appLatest.game, sto = opt("data/app/stores.json", null);
    if (gm) {
      const p = (v) => (v.seen ? `${v.updated} of ${v.seen} (${f(v.pct)}%)` : "nobody seen"), sum = (o) => (o ? Object.values(o).reduce((a, b) => a + b, 0) : "");
      md += `\n## The game (standards/SHADOW.md §7)\n\nStores: App Store ${sto?.ios ?? "?"}, Google Play ${sto?.android ?? "?"}; ${sto?.live_since ? `both have ${gm.min_version} since ${sto.live_since}` : `**not live on both**: ${gm.min_version} is needed, nothing about the game goes out`}. ${gm.players_total ?? "?"} people have played, ${gm.new_players_7d ?? "?"} for the first time in the last 7 days.\n\n**Current users on ${gm.min_version} or later** (people whose phone told us its version):\n\n| seen in | iPhone | Android | all |\n|---|--:|--:|--:|\n| last 7 days | ${p(gm.seen_7d.ios)} | ${p(gm.seen_7d.android)} | ${p(gm.seen_7d.all)} |\n| last 30 days | ${p(gm.seen_30d.ios)} | ${p(gm.seen_30d.android)} | ${p(gm.seen_30d.all)} |\n`;
      if (gm.days?.length) {
        md += `\n| day | saw the card | opened | played | first time | back next day | from Today / push / inbox / link | shares |\n|---|--:|--:|--:|--:|--:|---|--:|\n`;
        for (const d of gm.days.slice(-14)) md += `| ${d.day} | ${d.card_seen ?? ""} | ${d.opened ?? ""} | ${d.played ?? ""} | ${d.first_time ?? ""} | ${d.back_next_day?.n ? `${d.back_next_day.k} of ${d.back_next_day.n}` : ""} | ${d.from ? [d.from.today, d.from.push, d.from.inbox, d.from.link].join(" / ") : ""} | ${sum(d.shares)} |\n`;
      }
    }
    md += `\nSign-ups in 30 days by country: ${Object.entries(appLatest.signups_30d_by_country).map(([k, v]) => `${k} ${v}`).join(", ")}.\n`;
  }
  md += `\n## The app, day by day (30 days, Amman days)\n\n| day | reel posted | sign-ups | sessions posted | sessions held | joins | first-time hosts |\n|---|---|--:|--:|--:|--:|--:|\n`;
  for (const d of appDaily.slice(-30)) md += `| ${d.day} | ${reels.filter((r) => r.posted.slice(0, 10) === d.day).map((r) => (r.name ?? r.hook).slice(0, 28)).join("; ")} | ${d.signups} | ${d.sessions_posted} | ${d.sessions_held} | ${d.joins} | ${d.first_time_hosts} |\n`;

  // ---- The hour curve. See standards/ANALYSIS_METHOD.md, "Attribution": a reel's own effect starts
  // within an hour or two of posting and decays; a wave that starts later is another source.
  const hourly = opt("data/app/hourly.json", null);
  if (hourly) {
    const hk = (ms) => new Date(ms + 3 * 36e5).toISOString().slice(0, 13);
    const sumH = (from, n) => { let s = 0; for (let i = 0; i < n; i++) s += hourly[hk(from + i * 36e5)] ?? 0; return s; };
    const keys = Object.keys(hourly).sort(), first = Date.parse(keys[0] + ":00:00Z") - 3 * 36e5;
    md += `\n## Sign-ups by the hour after each recent reel (Amman)\n\nSign-ups in each window after posting, from every source. "Quiet rate" is the median sign-ups per hour over the 7 days before the post, times the window's hours: what the window would hold with no reel. A reel's own effect rises in the first hours and decays; a block that rises later, with Instagram reach flat, is another source (read the method).\n\n| posted | name | 48h before | 0-3h | 3-12h | 12-24h | 24-48h | quiet rate per 24h |\n|---|---|--:|--:|--:|--:|--:|--:|\n`;
    for (const r of reels.filter((r) => Date.parse(r.posted.replace(" ", "T").slice(0, 16) + ":00+03:00") - 7 * 864e5 >= first)) {
      const t = Math.floor(Date.parse(r.posted.replace(" ", "T").slice(0, 16) + ":00+03:00") / 36e5) * 36e5;
      const prior = Array.from({ length: 168 }, (_, i) => hourly[hk(t - (i + 1) * 36e5)]).filter((v) => v != null);
      const q = medianOf(prior);
      const cap = (h0, n) => (t + (h0 + n) * 36e5 <= Date.now() ? sumH(t + h0 * 36e5, n) : `${sumH(t + h0 * 36e5, n)} (open)`);
      md += `| ${r.posted.slice(0, 16)} | ${(r.name ?? r.hook).slice(0, 34)} | ${sumH(t - 48 * 36e5, 48)} | ${cap(0, 3)} | ${cap(3, 9)} | ${cap(12, 12)} | ${cap(24, 24)} | ${q == null ? "" : f(q * 24, 0)} |\n`;
    }
    md += `\nThe last four days, hour by hour (hour:count, zero hours left out):\n\n`;
    const dayKeys = [...new Set(keys.map((k) => k.slice(0, 10)))].slice(-4);
    for (const d of dayKeys) md += `- ${d}: ${keys.filter((k) => k.startsWith(d) && hourly[k] > 0).map((k) => `${k.slice(11)}:${hourly[k]}`).join(" ")} (total ${keys.filter((k) => k.startsWith(d)).reduce((s, k) => s + hourly[k], 0)})\n`;
    const pbd = appLatest?.signups_by_platform_by_day;
    if (pbd) md += `\nSign-ups by phone, last 10 days: ${Object.entries(pbd).slice(-10).map(([d, v]) => `${d.slice(5)} ${Object.entries(v).map(([k, n]) => `${k} ${n}`).join("/")}`).join(" · ")}.\n`;
  }

  // ---- Quality: who comes back and who acts. A sign-up who never returns is not a user.
  if (appLatest?.cohorts_by_week) {
    md += `\n## Who comes back and who acts, by sign-up week\n\nSeen after 1 or 7 days comes from lastActive, which about seven in ten profiles carry: compare rows, do not quote the level as exact. Blank = too young to read.\n\n| week of | sign-ups | seen after 1 day % | seen after 7 days % | hosted % | joined someone % |\n|---|--:|--:|--:|--:|--:|\n`;
    for (const c of appLatest.cohorts_by_week) md += `| ${c.week_of} | ${c.signups} | ${f(c.seen_after_1d_pct)} | ${f(c.seen_after_7d_pct)} | ${f(c.hosted_pct)} | ${f(c.joined_pct)} |\n`;
    md += `\nBy region, people who signed up 7 to 37 days ago (a join needs two people near each other, so where sign-ups land matters as much as how many):\n\n| region | sign-ups | seen after 1 day % | seen after 7 days % | hosted % | joined someone % |\n|---|--:|--:|--:|--:|--:|\n`;
    for (const c of appLatest.cohorts_by_region_30d) md += `| ${c.region} | ${c.signups} | ${f(c.seen_after_1d_pct)} | ${f(c.seen_after_7d_pct)} | ${f(c.hosted_pct)} | ${f(c.joined_pct)} |\n`;
  }
}
md += `\n## The same reels on TikTok and YouTube\n\nTikTok's API gives views, likes, comments and shares only: no watch time, no skip rate, no reach. YouTube adds average view time when its Analytics API is enabled.\n\n| posted | name | Instagram reach | TikTok views | TikTok shares | YouTube views | YouTube avg view s |\n|---|---|--:|--:|--:|--:|--:|\n`;
for (const r of reels.filter((r) => r.tiktok || r.youtube)) md += `| ${r.posted.slice(0, 10)} | ${r.name ?? r.hook.slice(0, 40)} | ${r.reach} | ${r.tiktok?.views ?? ""} | ${r.tiktok?.shares ?? ""} | ${r.youtube?.views ?? ""} | ${f(r.youtube?.avg_view_s)} |\n`;
const loose = tiktok.filter((v) => !reels.some((r) => r.tiktok?.id === v.id));
if (loose.length) { md += `\nTikTok videos not matched to a library piece:\n\n| posted | views | shares | text |\n|---|--:|--:|---|\n`; for (const v of loose) md += `| ${v.posted_amman} | ${v.latest.views} | ${v.latest.shares} | ${v.text.slice(0, 60).replace(/\|/g, "/")} |\n`; }
const hoursRow = {};
for (const r of mature) { const h = r.posted.slice(11, 13); (hoursRow[h] ??= []).push(r); }
md += `\n## Posting hour (Amman), reels older than 24h\n\n| hour | reels | median reach | median skip% |\n|---|--:|--:|--:|\n`;
for (const [h, g] of Object.entries(hoursRow).sort()) md += `| ${h}:00 | ${g.length} | ${f(med(g.map((r) => r.reach)), 0)} | ${f(med(g.map((r) => r.skip)))} |\n`;
md += `\n## Length, reels older than 24h\n\n| seconds | reels | median reach | median skip% | median watch s |\n|---|--:|--:|--:|--:|\n`;
for (const [lo, hi] of [[0, 40], [40, 60], [60, 80], [80, 100], [100, 200]]) { const g = mature.filter((r) => r.dur != null && r.dur >= lo && r.dur < hi); if (g.length) md += `| ${lo} to ${hi} | ${g.length} | ${f(med(g.map((r) => r.reach)), 0)} | ${f(med(g.map((r) => r.skip)))} | ${f(med(g.map((r) => r.watch_s)))} |\n`; }
md += `\n## Carousels and images, by reach\n\n| posted | hook | reach | save% | share% | follows |\n|---|---|--:|--:|--:|--:|\n`;
for (const r of rows.filter((r) => r.kind !== "reel")) md += `| ${r.posted} | ${r.hook.slice(0, 60).replace(/\|/g, "/")} | ${r.reach} | ${f(r.save_pct, 2)} | ${f(r.share_pct, 2)} | ${r.follows ?? ""} |\n`;
if (Array.isArray(acct.reach_daily)) {
  md += `\n## Daily reach and follower change (30 days)\n\n| day | reach | new followers |\n|---|--:|--:|\n`;
  const fc = Object.fromEntries((Array.isArray(acct.follower_count_daily) ? acct.follower_count_daily : []).map((x) => [x.day, x.value]));
  for (const d of acct.reach_daily) md += `| ${d.day} | ${d.value} | ${fc[d.day] ?? ""} |\n`;
}
fs.mkdirSync(path.join(ROOT, "data/insights"), { recursive: true });
// Stories (2026-12-07): their numbers are readable only while live, so each row is the last reading taken
// by the hourly publish run (hours = how old the Story was then). Exit% = tap_exit / reach.
{
  const SD = path.join(ROOT, "data/stories");
  const st = (fs.existsSync(SD) ? fs.readdirSync(SD).filter((x) => x.endsWith(".json")).map((x) => JSON.parse(fs.readFileSync(path.join(SD, x), "utf8"))) : []).filter((x) => x.posted_utc).sort((a, b) => String(b.posted_utc).localeCompare(String(a.posted_utc)));
  if (st.length) {
    md += `\n## Stories (last reading while live)\n\nA Story's job is to convert or to engage (STORIES.md): judge it on replies, profile visits, follows and exits, not on reach. Frames of one set are separate rows; the engine's sets carry a format.\n\n| posted (Amman) | format | read at h | reach | replies | profile visits | follows | shares | exit% | forward | back |\n|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|\n`;
    const fmt = Object.fromEntries(st.filter((x) => x.format).flatMap((x) => (x.story_ids ?? [x.id]).map((id) => [id, x.format])));
    for (const x of st.slice(0, 40)) { const l = x.latest ?? {}, n = l.navigation ?? {}; md += `| ${x.posted_amman ?? ""} | ${fmt[x.id] ?? x.format ?? "by hand"} | ${x.hours_since_post ?? ""} | ${l.reach ?? ""} | ${l.replies ?? ""} | ${l.profile_visits ?? ""} | ${l.follows ?? ""} | ${l.shares ?? ""} | ${x.exit_pct ?? ""} | ${n.tap_forward ?? ""} | ${n.tap_back ?? ""} |\n`; }
  }
}
fs.writeFileSync(path.join(ROOT, "data/insights/table.md"), md);
fs.writeFileSync(path.join(ROOT, "data/insights/table.json"), JSON.stringify({ generated: new Date().toISOString(), spearman: sp, classes, rows }, null, 1) + "\n");
console.log(`table: ${reels.length} reels (${mature.length} mature), ${rows.length - reels.length} posts`);
