#!/usr/bin/env node
// What posts best, per platform, learned from every reel the account has posted, and what the next
// reels should be. Deterministic: no agent writes a number here.
//
//   node engine/patterns.mjs          writes data/insights/patterns.json and patterns.md,
//                                     appends today's draws to data/plan/draws.json and one line to
//                                     data/insights/patterns_log.jsonl
//   node engine/patterns.mjs pick <platform> hour
//                                     one Thompson pick of a posting hour for youtube or tiktok (JSON)
//
// Musab, 2026-12-19: "make the engine find the best pattern to post and adapt to it and post based on
// it, for every platform, an actual real research and analysis, not randomly, and keep improving day
// by day." Daily reels with one hook shape lost reach (22.6k to 3.7k median) while the analyst, all
// prose, chased the skip line. This replaces taste with a model that is refitted every evening.
//
// The method, in one paragraph. Each platform's outcome is the log of its reach or views at a fixed
// age (Instagram 48 h, TikTok and YouTube 72 h), so a reel posted yesterday is comparable with one
// posted in August; a reel that has not reached that age yet is projected from the account's own
// growth curve and counts for less. The log outcome is regressed on what the engine controls (hook
// shape, frame-0 world, length, posting hour, days since the last reel) and on what it must control
// for (job, who built it, trial, language, weekday, time). It is a Bayesian linear model: every level
// starts at "no effect" and is pulled there in proportion to how little evidence it has, recent reels
// weigh more (half-life in config), and the posterior gives each effect a spread, not just a value.
// Decisions come from that spread by Thompson sampling: draw one plausible world from the posterior,
// do what is best in it. A level that is clearly best is drawn most of the time (exploit); a level the
// data has barely seen is still drawn sometimes, because it might be best (explore). Every evening the
// model is refitted on one more day, so the draws move toward what works. A walk-forward backtest
// (predict every reel from the reels before it only) is written beside a naive guess every run, so it
// is visible whether the model knows anything, and whether it is getting better.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const opt = (p, d) => { const f = path.join(ROOT, p); return fs.existsSync(f) ? J(f) : d; };
const W = (p, o) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), typeof o === "string" ? o : JSON.stringify(o, null, 1) + "\n"); };
const cfg = J(path.join(ROOT, "engine/config.json"));
const PC = {
  half_life_days: 30, window_days: 150, tau: 0.5, samples: 4000, draws: 14, explore_max_per_7: 2,
  unproven_n: 3, cadence_options: [3, 4, 5, 6, 7], reel_cost_share: 0.35, tune_tau: [0.25, 0.4, 0.6], tune_half_life: [14, 30, 60], ...(cfg.patterns ?? {}), ...JSON.parse(process.env.PATTERNS_TUNE ?? "{}"),
};
const NOW = Date.now();
const today = new Date(NOW + 3 * 36e5).toISOString().slice(0, 10); // Amman

// ---------------------------------------------------------------- the levels the engine can choose
const HOURS = { "12-16": 15, "17-18": 18, "19": 19, "20": 20, "21": 21, "22-23": 22 };
const LENS = { "<60": 55, "60-80": 72, "80-100": 88, "100+": 105 };
const WORLDS = ["ring-overhead", "gym-floor", "pov", "close-object", "body-part", "face-off", "low-canvas", "walked-down", "ring-profile"];
const REACH_SHAPES = ["a-or-b", "your-opponent-is-x", "three-mistakes-in-x", "sparring-as-the-lesson"];
const GAPS = ["1", "2", "3+"];
const hourLevel = (h) => (h <= 16 ? "12-16" : h <= 18 ? "17-18" : h >= 22 ? "22-23" : String(h));
const lenLevel = (s) => (s == null ? null : s < 60 ? "<60" : s < 80 ? "60-80" : s < 100 ? "80-100" : "100+");
const gapLevel = (d) => (d == null ? "3+" : d < 1.5 ? "1" : d < 2.5 ? "2" : "3+");
const normShape = (s) => (s === "three-mistakes" ? "three-mistakes-in-x" : s);
// Hand-built reels carry no shape: read it off the hook, and say it was read (shape_inferred).
function inferShape(hook) {
  const h = (hook ?? "").trim();
  if (/^خصمك/.test(h)) return "your-opponent-is-x";
  if (/(\.\.\.|…|،)?\s*ولا\s+[^؟?]{1,40}[؟?]/.test(h) || /\bor\b[^?]{1,40}\?/i.test(h)) return "a-or-b";
  if (/(^|\s)(٣|3|ثلاث|٥|5|خمس)\s/.test(h)) return "three-mistakes-in-x";
  if (/[؟?]/.test(h)) return "other-question";
  return "statement";
}

// ---------------------------------------------------------------- reading a series at a fixed age
// pts: [[hours, value]] sorted. Interpolated in log-log space, only inside the measured range.
const series = (raw) => [...new Map(raw.filter(([h, v]) => h > 0 && v > 0).map(([h, v]) => [Math.round(h * 10) / 10, v])).entries()].sort((a, b) => a[0] - b[0]);
function at(pts, h) {
  if (!pts.length || h < pts[0][0] || h > pts.at(-1)[0]) return null;
  for (let i = 1; i < pts.length; i++) if (pts[i][0] >= h) {
    const [h0, v0] = pts[i - 1], [h1, v1] = pts[i];
    if (h1 === h0) return Math.log(v1);
    const t = (Math.log(h) - Math.log(h0)) / (Math.log(h1) - Math.log(h0));
    return Math.log(v0) + t * (Math.log(v1) - Math.log(v0));
  }
  return pts.length === 1 && pts[0][0] === h ? Math.log(pts[0][1]) : null;
}
const GRID = [8, 12, 18, 24, 36, 48, 72, 96, 120, 168, 240, 336, 500, 720, 1000, 1500, 2500, 4000];
const median = (v) => { const s = v.filter((x) => Number.isFinite(x)).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
// How a reel's log value at hour g sits against its value at the target age, the account's median.
function growthCurve(all, target) {
  return GRID.map((g) => [g, median(all.map((p) => { const a = at(p, g), b = at(p, target); return a != null && b != null ? a - b : NaN; }))]).filter(([, c]) => c != null);
}
function curveAt(curve, h) {
  if (!curve.length) return null;
  if (h <= curve[0][0]) return curve[0][1];
  if (h >= curve.at(-1)[0]) return curve.at(-1)[1];
  for (let i = 1; i < curve.length; i++) if (curve[i][0] >= h) { const [g0, c0] = curve[i - 1], [g1, c1] = curve[i]; const t = (Math.log(h) - Math.log(g0)) / (Math.log(g1) - Math.log(g0)); return c0 + t * (c1 - c0); }
  return null;
}
// The value at the target age: measured when the history covers it, otherwise projected from the
// nearest reading through the curve, with a weight that says how much to trust the projection.
function valueAtAge(pts, target, curve, minHours) {
  if (!pts.length || pts.at(-1)[0] < minHours) return null;
  const y = at(pts, target);
  if (y != null) return { y, w: 1, how: "measured" };
  const young = pts.at(-1)[0] < target, h = young ? pts.at(-1)[0] : pts[0][0];
  const c = curveAt(curve, h);
  if (c == null) return null;
  return { y: Math.log(young ? pts.at(-1)[1] : pts[0][1]) - c, w: young ? Math.max(0.3, Math.min(0.9, h / target)) : (h > 400 ? 0.6 : 0.8), how: young ? `projected from ${Math.round(h)} h` : `back-cast from ${Math.round(h)} h` };
}

// ---------------------------------------------------------------- the rows
const media = fs.readdirSync(path.join(ROOT, "data/media")).filter((f) => f.endsWith(".json")).map((f) => J(path.join(ROOT, "data/media", f)));
const libMeta = (slug) => { const p = path.join(ROOT, "data/library", slug ?? "_", "meta.json"); return slug && fs.existsSync(p) ? J(p) : {}; };
const parseT = (s) => Date.parse(String(s).replace(/([+-]\d{2})(\d{2})$/, "$1:$2"));
const ammanOf = (t) => new Date(t + 3 * 36e5);
const flat = (s) => (s ?? "").replace(/[^\p{L}\p{N}]/gu, "");
const isArabic = (s) => /[\u0600-\u06FF]/.test(s ?? "");

const igReels = media.filter((m) => m.kind === "reel" && (m.history?.length || m.latest)).map((m) => {
  const meta = libMeta(m.library), t = parseT(m.posted_utc), hook = meta.hook ?? (m.caption ?? "").split("\n")[0];
  return {
    id: m.id, slug: m.library ?? null, t, hook, meta,
    pts: series([...(m.history ?? []), m.latest].filter(Boolean).map((p) => [p.hours_since_post, p.reach])),
    content: {
      shape: normShape(meta.shape) ?? inferShape(hook), shape_inferred: !meta.shape,
      world: meta.frame0_world && WORLDS.includes(meta.frame0_world) ? meta.frame0_world : "unknown",
      len: lenLevel(meta.duration_s) ?? "unknown",
      job: ["reach", "convert", "identity", "activate"].includes(meta.job) ? meta.job : "unknown",
      made_by: meta.made_by === "engine" ? "engine" : "hand",
      trial: meta.trial ? "yes" : "no", lang: isArabic(hook) ? "ar" : "en",
    },
  };
}).sort((a, b) => a.t - b.t);

// TikTok and YouTube: matched to the Instagram reel by library slug, or by day and opening words.
function matchIG(v, text) {
  if (v.library) { const r = igReels.find((r) => r.slug === v.library); if (r) return r; }
  const d = v.posted_amman?.slice(0, 10), f = flat(text).slice(0, 10);
  return igReels.find((r) => f.length >= 6 && flat(r.hook).startsWith(f.slice(0, Math.min(10, flat(r.hook).length))) && Math.abs(Date.parse(d) - Date.parse(ammanOf(r.t).toISOString().slice(0, 10))) <= 3 * 864e5) ?? null;
}
const other = (file, textOf) => opt(file, []).map((v) => {
  const t = parseT(v.posted_utc), ig = matchIG(v, textOf(v));
  return {
    id: v.id, slug: ig?.slug ?? v.library ?? null, t, hook: textOf(v), ig,
    pts: series([...(v.history ?? []), v.latest].filter(Boolean).map((p) => [(parseT(p.at) - t) / 36e5, p.views])),
    content: ig ? { ...ig.content, len: lenLevel(v.duration_s) ?? ig.content.len } : { shape: inferShape(textOf(v)), shape_inferred: true, world: "unknown", len: lenLevel(v.duration_s) ?? "unknown", job: "unknown", made_by: "hand", trial: "no", lang: isArabic(textOf(v)) ? "ar" : "en" },
  };
}).sort((a, b) => a.t - b.t);

const PLATFORMS = {
  instagram: { metric: "reach", target: 48, rows: igReels },
  tiktok: { metric: "views", target: 72, rows: other("data/tiktok/videos.json", (v) => v.text ?? "") },
  youtube: { metric: "views", target: 72, rows: other("data/youtube/videos.json", (v) => v.title ?? "") },
};

// Each platform's own sequence gives the gap (days since its previous reel) and the posting hour.
for (const P of Object.values(PLATFORMS)) {
  const all = P.rows.map((r) => r.pts);
  P.curve = growthCurve(all, P.target);
  let prev = null;
  for (const r of P.rows) {
    const a = ammanOf(r.t), dow = a.getUTCDay();
    r.x = { ...r.content, hour: hourLevel(a.getUTCHours()), gap: gapLevel(prev == null ? null : (r.t - prev) / 864e5), dow: dow === 5 || dow === 6 ? "fri-sat" : "sun-thu" };
    r.date = a.toISOString().slice(0, 10); r.hour = a.getUTCHours();
    prev = r.t;
    r.obs = valueAtAge(r.pts, P.target, P.curve, 12);
  }
  // Momentum: where the account stood when the reel went out, as the median of the platform's last
  // seven readings before it. Known at posting time, and it carries what a calendar trend cannot
  // (a hit lifting the next reels, a slump dragging them).
  P.center = median(P.rows.filter((r) => r.obs).map((r) => r.obs.y)) ?? 0;
  const momAt = (t) => { const prev = P.rows.filter((q) => q.obs && q.t < t).slice(-7).map((q) => q.obs.y); return prev.length >= 3 ? median(prev) - P.center : 0; };
  for (const r of P.rows) r.mom = momAt(r.t);
  P.momNow = momAt(NOW);
}

// ---------------------------------------------------------------- the model
const DIMS = {
  shape: { choose: REACH_SHAPES }, world: { choose: WORLDS }, len: { choose: Object.keys(LENS) },
  hour: { choose: Object.keys(HOURS) }, gap: { choose: GAPS },
  job: {}, made_by: {}, trial: {}, lang: {}, dow: {},
};
const CHOOSABLE = ["shape", "world", "len", "hour", "gap"];

function design(rows) {
  const cols = [["_", "intercept"], ["_", "trend"], ["_", "momentum"]];
  for (const [d, spec] of Object.entries(DIMS)) for (const v of [...new Set([...(spec.choose ?? []), ...rows.map((r) => r.x[d])])]) cols.push([d, v]);
  return cols;
}
const xOf = (cols, x, t, mom = 0) => cols.map(([d, v]) => (d === "_" ? (v === "intercept" ? 1 : v === "momentum" ? mom : (t - NOW) / (30 * 864e5)) : x[d] === v ? 1 : 0));

// Small dense linear algebra: Cholesky of the posterior precision, and solves against it.
function chol(A) {
  const n = A.length, L = A.map(() => new Float64Array(n));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j];
    for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    if (i === j) { if (s <= 0) throw new Error("posterior precision is not positive definite"); L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
  }
  return L;
}
const fwd = (L, b) => { const n = b.length, x = new Float64Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * x[k]; x[i] = s / L[i][i]; } return x; };
const bwd = (L, b) => { const n = b.length, x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / L[i][i]; } return x; };

// Bayesian linear regression with recency weights. prior: intercept flat, trend ±0.5 a month, every
// level N(0, tau²). Noise variance is re-estimated from the weighted residuals.
function fit(rows, asOf = NOW, hp = { tau: PC.tau, half_life_days: PC.half_life_days }) {
  const use = rows.filter((r) => r.obs && r.t < asOf && asOf - r.t <= PC.window_days * 864e5);
  if (use.length < 6) return null;
  const cols = design(use), p = cols.length;
  const prec = cols.map(([d, v]) => (d === "_" ? (v === "intercept" ? 1e-6 : 1 / 0.25) : 1 / hp.tau ** 2)); // trend ±0.5 a month, momentum ±0.5
  const X = use.map((r) => xOf(cols, r.x, r.t, r.mom)), y = use.map((r) => r.obs.y);
  const w = use.map((r) => r.obs.w * 0.5 ** ((asOf - r.t) / 864e5 / hp.half_life_days));
  let s2 = Math.max(0.05, y.reduce((a, v) => a + (v - median(y)) ** 2, 0) / y.length), mu, L;
  for (let it = 0; it < 4; it++) {
    const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => (i === j ? prec[i] : 0)));
    const b = new Float64Array(p);
    X.forEach((x, n) => { for (let i = 0; i < p; i++) { if (!x[i]) continue; b[i] += (w[n] * x[i] * y[n]) / s2; for (let j = 0; j < p; j++) if (x[j]) A[i][j] += (w[n] * x[i] * x[j]) / s2; } });
    L = chol(A); mu = bwd(L, fwd(L, b));
    const sw = w.reduce((a, v) => a + v, 0);
    s2 = Math.max(0.05, X.reduce((a, x, n) => a + w[n] * (y[n] - x.reduce((s, xi, i) => s + xi * mu[i], 0)) ** 2, 0) / Math.max(1, sw - 2));
  }
  const counts = {};
  for (const r of use) for (const d of Object.keys(DIMS)) (counts[d] ??= {})[r.x[d]] = (counts[d][r.x[d]] ?? 0) + 1;
  return { hp, cols, mu, L, s2, n: use.length, counts, use, predict: (x, t, mom) => xOf(cols, x, t, mom).reduce((s, xi, i) => s + xi * mu[i], 0) };
}

// Seeded so a run can be repeated: the same day and the same data give the same draws.
let seed = [...(today + (process.env.PATTERNS_SEED ?? ""))].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const rand = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = () => { let u = 0; while (!u) u = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand()); };
const sample = (M) => { const z = Float64Array.from(M.mu, gauss); const e = bwd(M.L, z); return Float64Array.from(M.mu, (m, i) => m + e[i]); };
const eff = (M, beta, d, v) => { const i = M.cols.findIndex(([a, b]) => a === d && b === v); return i < 0 ? 0 : beta[i]; };

// ---------------------------------------------------------------- the backtest: does it know anything?
function backtest(name, hp) {
  const P = PLATFORMS[name], rows = P.rows.filter((r) => r.obs && r.obs.w >= 0.6);
  const out = [];
  for (let i = 10; i < rows.length; i++) {
    const r = rows[i], M = fit(rows.slice(0, i), r.t, hp);
    if (!M) continue;
    const naive = median(rows.slice(Math.max(0, i - 7), i).map((q) => q.obs.y));
    out.push({ date: r.date, model: Math.abs(M.predict(r.x, r.t, r.mom) - r.obs.y), naive: Math.abs(naive - r.obs.y) });
  }
  const last = out.slice(-20);
  if (last.length < 5) return { n: last.length, note: "fewer than 5 reels to test on" };
  const m = last.reduce((a, o) => a + o.model, 0) / last.length, nv = last.reduce((a, o) => a + o.naive, 0) / last.length;
  return { n: last.length, err: m, model_off_by: +Math.exp(m).toFixed(2), naive_off_by: +Math.exp(nv).toFixed(2), beats_naive: m < nv };
}
// The engine tunes itself: every evening each platform's prior width and memory are chosen by the
// walk-forward error above, so the model keeps whichever settings predicted the latest reels best.
function tune(name) {
  let best = { hp: { tau: PC.tau, half_life_days: PC.half_life_days }, bt: backtest(name, { tau: PC.tau, half_life_days: PC.half_life_days }) };
  if (best.bt.err == null) return best;
  for (const tau of PC.tune_tau ?? [0.25, 0.4, 0.6]) for (const half_life_days of PC.tune_half_life ?? [14, 30, 60]) {
    const bt = backtest(name, { tau, half_life_days });
    if (bt.err != null && bt.err < best.bt.err - 1e-9) best = { hp: { tau, half_life_days }, bt };
  }
  return best;
}

// ---------------------------------------------------------------- what the posterior says
const GAP_MIX = { 7: { 1: 7 }, 6: { 1: 5, 2: 1 }, 5: { 1: 3, 2: 2 }, 4: { 1: 1, 2: 3 }, 3: { 2: 2, "3+": 1 } };
const models = {}, report = { generated: new Date(NOW).toISOString(), today, method: "engine/patterns.mjs header", config: PC, platforms: {} };
for (const [name, P] of Object.entries(PLATFORMS)) {
  const tuned = tune(name), M = fit(P.rows, NOW, tuned.hp);
  if (!M) { report.platforms[name] = { n: P.rows.filter((r) => r.obs).length, note: "too few reels with a reading to fit (fewer than 6)" }; continue; }
  models[name] = M;
  const S = Array.from({ length: PC.samples }, () => sample(M));
  const dims = {};
  for (const d of CHOOSABLE) {
    const levels = DIMS[d].choose;
    const wins = Object.fromEntries(levels.map((v) => [v, 0]));
    for (const b of S) { let best = null, bv = -Infinity; for (const v of levels) { const e = eff(M, b, d, v); if (e > bv) { bv = e; best = v; } } wins[best]++; }
    const seen = levels.filter((v) => M.counts[d]?.[v]);
    const avg = (b) => (seen.length ? seen.reduce((a, v) => a + eff(M, b, d, v), 0) / seen.length : 0);
    dims[d] = Object.fromEntries(levels.map((v) => {
      const rel = S.map((b) => eff(M, b, d, v) - avg(b)).sort((a, b) => a - b);
      return [v, { n: M.counts[d]?.[v] ?? 0, x: +Math.exp(rel[Math.floor(rel.length / 2)]).toFixed(2), lo80: +Math.exp(rel[Math.floor(rel.length * 0.1)]).toFixed(2), hi80: +Math.exp(rel[Math.floor(rel.length * 0.9)]).toFixed(2), p_best: +(wins[v] / S.length).toFixed(3) }];
    }));
  }
  // Cadence: expected views a week at k reels, from the gap effects and the recent level of the account.
  const recent = M.use.slice(-7);
  const cad = Object.fromEntries(PC.cadence_options.map((k) => [k, []]));
  for (const b of S) {
    const base = recent.reduce((a, r) => a + xOf(M.cols, r.x, NOW, P.momNow).reduce((s, xi, i) => s + xi * b[i], 0) - eff(M, b, "gap", r.x.gap), 0) / recent.length;
    for (const k of PC.cadence_options) cad[k].push(Object.entries(GAP_MIX[k]).reduce((a, [g, c]) => a + c * Math.exp(base + eff(M, b, "gap", g === "3+" ? "3+" : String(g))), 0));
  }
  models[name].S = S; models[name].cad = cad;
  const mature = P.rows.filter((r) => r.obs);
  report.platforms[name] = {
    metric: `${P.metric} at ${P.target} h`, n: M.n, tuned: tuned.hp, backtest: tuned.bt, measured: mature.filter((r) => r.obs.how === "measured").length,
    typical: Math.round(Math.exp(median(recent.map((r) => r.obs.y)))), noise_factor: +Math.exp(Math.sqrt(M.s2)).toFixed(2),
    recent: recent.map((r) => ({ date: r.date, hook: r.hook?.slice(0, 50), value: Math.round(Math.exp(r.obs.y)), how: r.obs.how, ...Object.fromEntries(CHOOSABLE.map((d) => [d, r.x[d]])) })),
    dims,
    cadence: Object.fromEntries(PC.cadence_options.map((k) => [k, { week: Math.round(median(cad[k])), per_reel: Math.round(median(cad[k]) / k) }])),
  };
}

// Cadence across platforms: the k that is best for the sum of what every platform brings in a week.
{
  const names = Object.keys(models), wins = Object.fromEntries(PC.cadence_options.map((k) => [k, 0]));
  // A reel is not free: the voice, the agents' minutes, Musab's attention, and the follower's patience.
  // A reel has to add at least reel_cost_share of a typical reel's views across the platforms to be worth
  // posting, so a seventh reel that adds almost nothing loses to six.
  const typical = names.reduce((a, n) => a + report.platforms[n].typical, 0), cost = PC.reel_cost_share * typical;
  for (let s = 0; s < PC.samples; s++) { let best = null, bv = -Infinity; for (const k of PC.cadence_options) { const v = names.reduce((a, n) => a + models[n].cad[k][s], 0) - cost * k; if (v > bv) { bv = v; best = k; } } wins[best]++; }
  const p = Object.fromEntries(Object.entries(wins).map(([k, v]) => [k, +(v / PC.samples).toFixed(3)]));
  const pick = +Object.entries(p).sort((a, b) => b[1] - a[1])[0][0];
  const [lo, hi] = cfg.cadence.reels_per_week_range;
  const allowed = [Math.max(lo, pick - 1), Math.min(hi, pick + 1)];
  report.cadence = { p_best: p, pick, allowed, cost_per_reel: Math.round(cost), why: `expected Instagram reach plus TikTok and YouTube views in a week, from each platform's gap effect at its recent level, less ${PC.reel_cost_share} of a typical reel for every reel posted; the plan may sit one either side of the pick` };
}



// ---------------------------------------------------------------- the draws: what the next reels do
// One posterior sample per reel slot, best level in that sample, inside the rotation rules that
// engine/queue.mjs check enforces (HARD_RULES §4b): a frame-0 world differs from the three reels
// before it and ring-profile at most once in five; at most one a-or-b in four reels; never one shape
// three running. A level with fewer than `unproven_n` reels is an exploration; at most
// `explore_max_per_7` explorations in any seven draws. Hours for Instagram come from the Instagram
// model; YouTube and TikTok hours are picked at publish time from their own (`pick`).
function sequenceSoFar() {
  const seq = igReels.map((r) => ({ date: r.date, shape: r.x.shape, world: r.x.world }));
  const plan = opt("data/plan/current.json", { slots: [] });
  for (const s of plan.slots ?? []) if (s.kind === "reel" && s.status !== "planned" && !["rejected", "held", "posted"].includes(s.status) && s.date >= today) seq.push({ date: s.date, shape: s.shape, world: s.frame0_world });
  return seq.sort((a, b) => a.date.localeCompare(b.date)).slice(-6);
}
function makeDraws() {
  const M = models.instagram;
  if (!M) return [];
  const seq = sequenceSoFar(), draws = [], explores = [];
  const unproven = (d, v) => (M.counts[d]?.[v] ?? 0) < PC.unproven_n;
  for (let i = 0; i < PC.draws; i++) {
    const b = sample(M), prev = seq.slice(-4), pick = {}, explored = [];
    const budget = PC.explore_max_per_7 - explores.slice(-6).filter(Boolean).length;
    for (const d of ["shape", "world", "len", "hour"]) {
      const order = [...DIMS[d].choose].sort((x, y) => eff(M, b, d, y) - eff(M, b, d, x));
      // The rotation rules are fixed (the check refuses them); the exploration budget gives way first.
      // Worlds are outside the budget: the rotation already forces them to vary.
      const rotates = (v) => !(
        (d === "shape" && v === "a-or-b" && prev.slice(-3).some((p) => p.shape === "a-or-b")) ||
        (d === "shape" && prev.slice(-2).length === 2 && prev.slice(-2).every((p) => p.shape === v)) ||
        (d === "world" && prev.slice(-3).some((p) => p.world === v)) ||
        (d === "world" && v === "ring-profile" && prev.slice(-4).some((p) => p.world === "ring-profile")));
      const inBudget = (v) => d === "world" || !unproven(d, v) || budget - explored.length > 0;
      const v = order.find((v) => rotates(v) && inBudget(v)) ?? order.find(rotates) ?? order[0];
      pick[d] = v; if (d !== "world" && unproven(d, v)) explored.push(`${d}=${v}`);
    }
    explores.push(explored.length > 0);
    const pred = M.predict({ ...M.use.at(-1).x, ...pick, gap: "1" }, NOW, PLATFORMS.instagram.momNow);
    draws.push({ id: `${today}#${i + 1}`, shape: pick.shape, frame0_world: pick.world, target_seconds: LENS[pick.len], len: pick.len, post_hour: HOURS[pick.hour], explores: explored, expected_reach_48h: Math.round(Math.exp(pred)) });
    seq.push({ shape: pick.shape, world: pick.world });
  }
  return draws;
}
const draws = makeDraws();
report.draws = draws;

// One Thompson pick of a posting hour on one platform (publish time, YouTube and TikTok).
if (process.argv[2] === "pick") {
  const M = models[process.argv[3]];
  if (!M) { console.log(JSON.stringify({ platform: process.argv[3], hour: null, why: "no model for this platform yet" })); process.exit(0); }
  seed = (Date.now() >>> 0) ^ 0x5bd1e995;
  const b = sample(M), lv = Object.keys(HOURS).sort((x, y) => eff(M, b, "hour", y) - eff(M, b, "hour", x))[0];
  console.log(JSON.stringify({ platform: process.argv[3], hour: HOURS[lv], level: lv, n_at_level: M.counts.hour?.[lv] ?? 0, p_best: report.platforms[process.argv[3]].dims.hour[lv].p_best }));
  process.exit(0);
}

// ---------------------------------------------------------------- writing it down
W("data/insights/patterns.json", report);
const book = opt("data/plan/draws.json", { _how: "Thompson draws from engine/patterns.mjs, one list per evening. A planned reel slot names one in its `draw` field and follows it (engine/queue.mjs check). Kept 14 days.", runs: {} });
book.runs[today] = draws;
for (const d of Object.keys(book.runs)) if (Date.parse(d) < Date.parse(today) - 14 * 864e5) delete book.runs[d];
W("data/plan/draws.json", book);
const logLine = { date: today, at: report.generated, cadence: report.cadence, ...Object.fromEntries(Object.entries(report.platforms).map(([k, v]) => [k, { n: v.n, typical: v.typical, backtest: v.backtest, best: v.dims && Object.fromEntries(CHOOSABLE.map((d) => { const e = Object.entries(v.dims[d]).sort((a, b) => b[1].p_best - a[1].p_best)[0]; return [d, `${e[0]} ${Math.round(e[1].p_best * 100)}%`]; })) }])) };
const logPath = path.join(ROOT, "data/insights/patterns_log.jsonl");
const prior = fs.existsSync(logPath) ? fs.readFileSync(logPath, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((l) => l.date !== today) : [];
fs.writeFileSync(logPath, [...prior, logLine].map((l) => JSON.stringify(l)).join("\n") + "\n");

// The page the analyst and the planner read.
const pct = (v) => `${Math.round(v * 100)}%`;
let md = `# Patterns: what posts best, per platform\n\nGenerated ${report.generated} by \`engine/patterns.mjs\`. Numbers only; never edit. How to read it: \`x\` is the level's effect on the platform's number against the average of the levels seen, with its 80% range; \`P(best)\` is how often that level came out best across ${PC.samples} plausible worlds drawn from the evidence. A level with n under ${PC.unproven_n} is barely known: a high P(best) there means "worth trying", not "proven". Recent reels weigh more; how much, and how hard a level is pulled toward "no effect", is re-chosen every evening per platform by the backtest (shown under each platform).\n\n`;
md += `## Cadence\n\nReels a week, judged on Instagram reach plus TikTok and YouTube views in the week:\n\n| reels a week | P(best) | ${Object.keys(models).map((n) => `${n} a week`).join(" | ")} |\n|--:|--:|${Object.keys(models).map(() => "--:").join("|")}|\n`;
for (const k of PC.cadence_options) md += `| ${k} | ${pct(report.cadence.p_best[k])} | ${Object.keys(models).map((n) => report.platforms[n].cadence[k].week.toLocaleString("en")).join(" | ")} |\n`;
md += `\n**Pick: ${report.cadence.pick} reels a week** (the plan may hold ${report.cadence.allowed.join(" to ")}).\n\n`;
for (const [name, R] of Object.entries(report.platforms)) {
  md += `## ${name[0].toUpperCase() + name.slice(1)}\n\n`;
  if (!R.dims) { md += `${R.note} (n=${R.n}).\n\n`; continue; }
  md += `${R.metric}, n=${R.n} (${R.measured} measured, the rest projected from the account's growth curve). A typical recent reel: ${R.typical.toLocaleString("en")}. Two reels with the same pattern still differ by about ×${R.noise_factor} (the noise).\n\n`;
  const bt = R.backtest;
  md += `Tuned tonight: prior width ${R.tuned.tau}, memory half-life ${R.tuned.half_life_days} days.\n\n`;
  md += bt.model_off_by ? `Backtest, last ${bt.n} reels each predicted from the ones before it only: the model is off by ×${bt.model_off_by} on average, the median of the last seven reels by ×${bt.naive_off_by}. ${bt.beats_naive ? "The model beats the naive guess." : "**The model does not beat the naive guess yet: treat its picks as tests, not knowledge.**"}\n\n` : `Backtest: ${bt.note}.\n\n`;
  for (const d of CHOOSABLE) {
    md += `| ${d} | n | x | 80% | P(best) |\n|---|--:|--:|---|--:|\n`;
    for (const [v, e] of Object.entries(R.dims[d]).sort((a, b) => b[1].p_best - a[1].p_best)) md += `| ${v} | ${e.n} | ×${e.x} | ×${e.lo80} to ×${e.hi80} | ${pct(e.p_best)} |\n`;
    md += "\n";
  }
  md += `Last seven reels: ${R.recent.map((r) => `${r.date} ${r.value.toLocaleString("en")} (${r.shape}, ${r.hour}, gap ${r.gap})`).join("; ")}.\n\n`;
}
md += `## Draws for the next reels\n\nEach planned reel slot takes the next unused draw, in date order, writes its id in \`draw\`, and follows its shape (reach reels), frame-0 world, length (reach reels, ±10 s) and hour. A slot that cannot follow writes why in \`pattern_deviation\`. An exploration is a level the data barely knows; it is how the engine learns.\n\n| draw | shape | world | seconds | hour | explores | expected IG reach 48 h |\n|---|---|---|--:|--:|---|--:|\n`;
for (const d of draws) md += `| ${d.id} | ${d.shape} | ${d.frame0_world} | ${d.target_seconds} | ${d.post_hour}:00 | ${d.explores.join(", ") || "none"} | ${d.expected_reach_48h.toLocaleString("en")} |\n`;
const trend = [...prior, logLine].slice(-14);
md += `\n## Is it getting better?\n\nOne line per evening (\`patterns_log.jsonl\`). The backtest error should fall as the reels add up; the picks should settle.\n\n| date | IG n | IG off by (model / naive) | IG typical | cadence pick |\n|---|--:|---|--:|--:|\n`;
for (const l of trend) md += `| ${l.date} | ${l.instagram?.n ?? ""} | ${l.instagram?.backtest?.model_off_by ? `×${l.instagram.backtest.model_off_by} / ×${l.instagram.backtest.naive_off_by}` : ""} | ${l.instagram?.typical?.toLocaleString("en") ?? ""} | ${l.cadence?.pick ?? ""} |\n`;
W("data/insights/patterns.md", md);
console.log(md);
