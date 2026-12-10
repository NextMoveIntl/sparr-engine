/**
 * SparrCompeteReel — «مية دينار لأكثر لاعب قتالي نشاطًا». Every time here is a second on
 * Musab's VO (Abdullah, 2026-10-16). Pure functions of t: any frame renders alone.
 *
 * Three places in one world, the camera whips between them:
 *   BOARD (x=0)   the race: one pillar per fighter, height = points, the ١٠٠ hovers over #1
 *   PHONE (x=20)  the real app: host → people join → QR check-in → photos
 *   RULE  (x=40)  host-only and attend-only stall under the glass; both ways breaks it
 */
import * as THREE from "three";

export const FPS = 30;
export const END = 50.2; // VO ends 48.9; the wordmark holds, then the tail is the hook's lead-in
export const DURATION = Math.round(END * FPS);
export const TAIL = 0.55;
export const G = 9.8 * 1.6; // 1 unit ≈ 60 cm: a pillar of 41 points is ~1.2 m

/* ---------------------------------------------------------------- math -- */

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ss = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
export const sss = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const win = (t: number, a: number, b: number, c: number, d: number) => ss(a, b, t) * (1 - ss(c, d, t));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export type V3 = [number, number, number];
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** a damped spring released at t0 from `from` towards `to` */
export const spring = (t: number, t0: number, from: number, to: number, f = 2.0, z = 0.38) => {
  if (t <= t0) return from;
  const w = 2 * Math.PI * f;
  const tau = t - t0;
  return to + (from - to) * Math.exp(-z * w * tau) * Math.cos(w * Math.sqrt(1 - z * z) * tau);
};
export const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const noise = (t: number, seed: number) =>
  Math.sin(t * 1.31 + seed) * 0.5 + Math.sin(t * 2.17 + seed * 2.3) * 0.3 + Math.sin(t * 3.73 + seed * 4.1) * 0.2;

/** the hook's own clock: the tail is the TAIL seconds before frame 0 */
export const hookClock = (t: number) => (t >= END - TAIL ? t - END : t);

/** ballistic fall from y0 at t0 onto yRest, with real bounces (restitution e) */
export const dropY = (t: number, t0: number, y0: number, yRest: number, e = 0.3, g = G) => {
  if (t <= t0) return y0;
  let tau = t - t0;
  const tFall = Math.sqrt((2 * (y0 - yRest)) / g);
  if (tau < tFall) return y0 - 0.5 * g * tau * tau;
  tau -= tFall;
  let v = g * tFall * e;
  for (let b = 0; b < 4; b++) {
    const tb = (2 * v) / g;
    if (tau < tb) return yRest + v * tau - 0.5 * g * tau * tau;
    tau -= tb;
    v *= e;
  }
  return yRest;
};
export const landT = (t0: number, y0: number, yRest: number, g = G) => t0 + Math.sqrt((2 * (y0 - yRest)) / g);

/* -------------------------------------------------------------- beats -- */

export const S = {
  HIT: 0.1, // «مية» — the numerals land
  MOST: 1.38,
  JORDAN: 3.1,
  WEEKS: 3.56,
  Q: 5.07,
  YOU: 6.18,
  PASS: 7.9, // «يسبقك»
  HOST: 8.93,
  PHONE: 9.77,
  JOIN: 11.24,
  PTS1: 12.91,
  ATTEND: 14.21,
  SCAN: 15.76,
  QR: 16.75,
  OK: 16.95,
  PTS2: 17.68,
  MORE: 19.25,
  PHOTOS: 21.12,
  BACK: 22.83,
  WIN: 23.66,
  WARN: 24.64,
  ONLY_HOST: 25.67,
  ONLY_ATT: 27.76,
  BOTH: 29.37,
  BREAK: 30.04,
  STORY: 31.33,
  AHEAD: 34.82,
  GAP: 36.12,
  FIRST: 37.88,
  START: 38.79,
  RESET: 39.4,
  TOMORROW: 39.94,
  PRIZE_Q: 40.75,
  PRIZE: 41.74,
  SHARE: 42.86,
  RIVALS: 45.13,
  CTA: 46.58,
  COLLECT: 47.65,
  MARK: 48.95,
};

/* -------------------------------------------------------------- fighters -- */

export const PK = 0.05; // world units per point
export const PILLAR_X = [-1.1, -0.55, 0, 0.55, 1.1];
export type Fighter = { name: string; av: string | null; you?: boolean; keys: [number, number][] };

/** points over time; every change is a spring, so a gain lands with weight */
export const FIGHTERS: Fighter[] = [
  { name: "حمزة", av: "av_a11.jpg", keys: [[1.5, 12], [S.RESET, 0], [45.3, 5]] },
  { name: "ليث", av: "av_a1.jpg", keys: [[1.62, 27], [S.PASS - 0.12, 34], [S.RESET, 0], [45.45, 7]] },
  { name: "إنت", av: null, you: true, keys: [[1.42, 30], [23.0, 41], [S.RESET, 0], [45.2, 6]] },
  { name: "كريم", av: "av_a5.jpg", keys: [[1.56, 22], [S.RESET, 0], [45.6, 6]] },
  { name: "رامي", av: "av_a10.jpg", keys: [[1.7, 17], [S.RESET, 0], [45.75, 4]] },
];

/** a fighter's points at t: rises are springy; the reset at «بتبدأ» is a collapse */
export const ptsAt = (f: Fighter, t: number) => {
  let v = 0;
  let prev = 0;
  let t0 = -99;
  for (const [kt, kv] of f.keys) {
    if (t >= kt) {
      prev = v;
      v = kv;
      t0 = kt;
    }
  }
  if (t0 < -90) return 0;
  // the opening race: a fast, staggered climb, not a spring from zero
  if (t0 < 2) return v * sss(t0, t0 + 2.6 + rnd(v, 1) * 0.6, t);
  if (v < prev) return lerp(prev, v, ss(S.RESET - 0.05, S.RESET + 0.25, t));
  return spring(t, t0, prev, v, 1.6, 0.42);
};
export const heightOf = (f: Fighter, t: number) => 0.06 + Math.max(0, ptsAt(f, t)) * PK;

/** whose pillar the ١٠٠ hovers over */
export const leaderAt = (t: number) => {
  let best = 0;
  FIGHTERS.forEach((f, i) => {
    if (ptsAt(f, t) > ptsAt(FIGHTERS[best], t) + 0.001) best = i;
  });
  return best;
};

/** your running total, for the HUD: each chip lands on its own frame */
export const YOU_GAINS: [number, number, string][] = [
  [13.0, 3, "استضافة"],
  [13.26, 1, "لاعب"],
  [13.42, 1, "لاعب"],
  [13.58, 1, "لاعب"],
  [17.86, 2, "حضور"],
  [20.32, 1, "لاعب"],
  [20.58, 1, "لاعب"],
  [21.98, 1, "صور"],
];
export const youTotal = (t: number) => {
  if (t >= S.COLLECT) return 0;
  let s = 30;
  for (const [g, v] of YOU_GAINS) if (t >= g + 0.42) s += v;
  return s;
};

/* ---------------------------------------------------------------- phone -- */

export const PHONE_C: V3 = [20, 1.15, 0];
export const RULE_C: V3 = [40, 0, 0];

/** avatars who join the session: [t lands, angle around the phone, ring radius] */
export const JOINERS: { t: number; av: string; ang: number; r: number }[] = [
  { t: 11.5, av: "av_a2.jpg", ang: 2.5, r: 0.78 },
  { t: 11.75, av: "av_a3.jpg", ang: 0.55, r: 0.8 },
  { t: 12.02, av: "av_a4.jpg", ang: -0.45, r: 0.78 },
  { t: 19.75, av: "av_a6.jpg", ang: 3.4, r: 0.95 },
  { t: 19.95, av: "av_a8.jpg", ang: -1.3, r: 0.98 },
  { t: 20.25, av: "av_a9.jpg", ang: 1.6, r: 1.0 },
  { t: 20.45, av: "av_a11.jpg", ang: 4.3, r: 0.96 },
  { t: 20.62, av: "av_a10.jpg", ang: -2.3, r: 1.0 },
];

/** photos dropped onto the floor round the phone: [t released, x, z, yaw] */
export const PHOTOS: { t: number; x: number; z: number; yaw: number; src: string }[] = [
  { t: 21.18, x: -0.55, z: 0.35, yaw: 0.25, src: "ph_1.jpg" },
  { t: 21.4, x: 0.5, z: 0.5, yaw: -0.3, src: "ph_2.jpg" },
  { t: 21.6, x: -0.2, z: 0.8, yaw: -0.08, src: "ph_5.jpg" },
  { t: 21.78, x: 0.65, z: 0.05, yaw: 0.4, src: "ph_8.jpg" },
  { t: 21.95, x: -0.75, z: -0.15, yaw: -0.45, src: "ph_7.jpg" },
  { t: 22.12, x: 0.15, z: 0.35, yaw: 0.12, src: "ph_4.jpg" },
];

/* -------------------------------------------------------------- camera -- */

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number };
type Key = { t: number; p: V3; tg: V3; fov: number; d: number; orb?: number };

const P = PHONE_C;
const R = RULE_C;
const KEYS: Key[] = [
  { t: -1, p: [0, 0.62, 4.2], tg: [0, 0.08, 0.95], fov: 34, d: 0.01 },
  { t: 0.3, p: [0.28, 0.55, 3.75], tg: [0, 0.1, 0.95], fov: 34, d: 1.1 },
  { t: S.MOST, p: [2.3, 2.6, 6.0], tg: [0, 1.15, 0], fov: 36, d: 1.5, orb: -0.035 },
  { t: S.WEEKS, p: [1.6, 3.1, 6.6], tg: [0, 1.15, 0.3], fov: 36, d: 0.9 },
  { t: S.Q, p: [0.9, 2.2, 4.4], tg: [0, 1.25, 0], fov: 34, d: 1.0 },
  { t: S.YOU, p: [0.55, 2.0, 3.1], tg: [0, 1.45, 0], fov: 34, d: 0.5 },
  { t: 7.3, p: [-1.5, 2.6, 4.3], tg: [-0.3, 1.55, 0], fov: 36, d: 0.7 },
  // the phone
  { t: S.HOST, p: [P[0] + 0.35, 1.45, 5.7], tg: [P[0], 1.0, 0], fov: 34, d: 0.01 },
  { t: 9.0, p: [P[0] - 0.2, 1.35, 5.1], tg: [P[0], 0.98, 0], fov: 34, d: 2.4 },
  { t: S.JOIN, p: [P[0] + 0.5, 1.75, 5.7], tg: [P[0], 0.95, 0], fov: 36, d: 1.0, orb: 0.03 },
  { t: S.ATTEND, p: [P[0] - 0.35, 1.35, 5.0], tg: [P[0], 1.0, 0], fov: 34, d: 0.5 },
  { t: S.SCAN, p: [P[0], 1.35, 4.5], tg: [P[0], 1.02, 0], fov: 34, d: 0.8 },
  { t: S.OK + 0.3, p: [P[0] + 0.3, 1.4, 5.1], tg: [P[0], 1.0, 0], fov: 34, d: 0.8 },
  { t: S.MORE, p: [P[0] - 0.4, 2.4, 5.6], tg: [P[0], 0.8, 0], fov: 38, d: 1.2, orb: 0.035 },
  { t: S.PHOTOS, p: [P[0] + 0.25, 2.5, 3.9], tg: [P[0], 0.3, 0.4], fov: 38, d: 0.9 },
  // back to the board: you climb past ليث
  { t: S.BACK, p: [1.2, 1.4, 4.9], tg: [0, 1.25, 0], fov: 36, d: 0.01 },
  { t: 22.9, p: [0.8, 2.6, 5.8], tg: [0, 1.75, 0], fov: 36, d: 1.4 },
  // the rule
  { t: S.WARN, p: [R[0], 1.35, 6.0], tg: [R[0], 1.0, 0], fov: 36, d: 0.01 },
  { t: 24.7, p: [R[0] + 0.3, 1.45, 5.6], tg: [R[0], 1.0, 0], fov: 36, d: 4.0 },
  { t: S.BOTH, p: [R[0] + 0.8, 1.7, 5.8], tg: [R[0] + 0.3, 1.35, 0], fov: 36, d: 0.8 },
  { t: S.BREAK, p: [R[0] + 1.0, 1.5, 5.4], tg: [R[0] + 0.5, 1.6, 0], fov: 38, d: 0.25 },
  { t: 30.4, p: [R[0] + 1.2, 2.0, 6.0], tg: [R[0] + 0.4, 1.4, 0], fov: 38, d: 1.0 },
  // the story leaderboard sits over a slow top-down of the board
  { t: S.STORY, p: [0.2, 6.5, 2.4], tg: [0, 0.6, 0], fov: 36, d: 0.01, orb: 0.05 },
  // the reset and the prize
  { t: S.START, p: [1.8, 2.3, 5.8], tg: [0, 0.75, 0], fov: 36, d: 0.01 },
  { t: 38.85, p: [1.2, 2.0, 5.3], tg: [0, 0.7, 0], fov: 36, d: 1.8 },
  { t: S.PRIZE_Q, p: [0.2, 0.95, 5.0], tg: [0, 0.3, 1.2], fov: 34, d: 0.9 },
  { t: S.PRIZE, p: [0.3, 0.75, 4.6], tg: [0, 0.18, 1.6], fov: 34, d: 0.3 },
  // share: the board widens, rivals rise
  { t: S.SHARE, p: [-0.6, 2.6, 6.4], tg: [0, 1.0, 0], fov: 38, d: 1.5, orb: 0.03 },
  { t: S.RIVALS, p: [1.6, 1.8, 5.2], tg: [0, 0.75, 0], fov: 36, d: 1.2 },
  { t: S.CTA, p: [0, 2.6, 6.8], tg: [0, 0.9, 0], fov: 36, d: 2.5 },
];

const orbit = (p: V3, tg: V3, ang: number): V3 => {
  if (!ang) return p;
  const dx = p[0] - tg[0];
  const dz = p[2] - tg[2];
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return [tg[0] + dx * c + dz * s, p[1], tg[2] - dx * s + dz * c];
};

const keyAt = (i: number, t: number): { p: V3; tg: V3; fov: number } => {
  const k = KEYS[i];
  if (i === 0) return { p: k.p, tg: k.tg, fov: k.fov };
  const prev = keyAt(i - 1, Math.min(t, k.t));
  const a = sss(k.t, k.t + k.d, t);
  const end = orbit(k.p, k.tg, (k.orb ?? 0) * Math.max(0, t - k.t));
  return { p: lerp3(prev.p, end, a), tg: lerp3(prev.tg, k.tg, a), fov: lerp(prev.fov, k.fov, a) };
};

export const camAt = (t: number): Cam => {
  let i = 0;
  for (let j = 0; j < KEYS.length; j++) if (t >= KEYS[j].t) i = j;
  const c = keyAt(i, t);
  const hx = noise(t * 0.6, 1) * 0.014;
  const hy = noise(t * 0.6, 7) * 0.011;
  return { pos: new THREE.Vector3(c.p[0] + hx, c.p[1] + hy, c.p[2]), target: new THREE.Vector3(...c.tg), fov: c.fov };
};

/* ------------------------------------------------------- transitions -- */

export const WHIPS = [S.HOST, S.BACK, S.STORY, S.START];
export const whipAt = (t: number) => {
  for (const b of WHIPS) {
    const d = t - b;
    if (Math.abs(d) < 0.16) {
      const k = 1 - Math.abs(d) / 0.16;
      return { ang: (d < 0 ? 1 : -1) * k * k * 0.5, blur: k * k * 22 };
    }
  }
  return { ang: 0, blur: 0 };
};

export const PHOTO_LAND = PHOTOS.map((p) => landT(p.t, 2.6, 0.012));

const SHAKES: [number, number][] = [
  [S.HIT, 1.1],
  [S.PASS, 0.45],
  [S.HOST, 0.3],
  [S.QR, 0.25],
  ...PHOTO_LAND.map((t): [number, number] => [t, 0.12]),
  [S.WIN, 0.4],
  [S.WARN, 0.6],
  [S.BREAK, 0.9],
  [S.RESET + 0.15, 0.5],
  [S.PRIZE + 0.0, 1.0],
  [S.CTA, 0.3],
];
export const shakeAt = (t: number) => {
  const h = hookClock(t);
  let x = 0;
  let y = 0;
  for (const [s, a] of SHAKES) {
    const tt = (s === S.HIT ? h : t) - s;
    if (tt < 0 || tt > 0.6) continue;
    const e = Math.exp(-tt * 9) * a;
    x += Math.sin(tt * 71) * e * 0.06;
    y += Math.cos(tt * 59) * e * 0.05;
  }
  return { x, y };
};
