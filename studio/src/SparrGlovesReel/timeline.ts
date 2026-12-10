/**
 * SparrGlovesReel — «ثلاث معلومات عن كفوف الملاكمة». Every time here is a second on
 * Musab's VO (see captions.ts). Pure functions of t: no state, so any frame renders alone.
 *
 * World units: the glove is 1.0 tall (≈30 cm), so real gravity is ≈32 units/s².
 */
import * as THREE from "three";

export const FPS = 30;
export const END = 51.5; // VO ends 50.16; wordmark, then the tail replays the hook's lead-in
export const DURATION = Math.round(END * FPS);
export const TAIL = 0.7; // the last 0.7 s are the 0.7 s before frame 0
export const G = 32;
export const FLOOR = -0.62;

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
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export type V3 = [number, number, number];

/** a damped spring released at t0 from `from` towards `to` */
export const spring = (t: number, t0: number, from: number, to: number, f = 2.2, z = 0.32) => {
  if (t <= t0) return from;
  const w = 2 * Math.PI * f;
  const tau = t - t0;
  return to + (from - to) * Math.exp(-z * w * tau) * Math.cos(w * Math.sqrt(1 - z * z) * tau);
};
export const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** cheap smooth 1D noise for handheld drift */
export const noise = (t: number, seed: number) =>
  Math.sin(t * 1.31 + seed) * 0.5 + Math.sin(t * 2.17 + seed * 2.3) * 0.3 + Math.sin(t * 3.73 + seed * 4.1) * 0.2;

/** the hook's own clock: the tail is the 0.7 s before frame 0 */
export const hookClock = (t: number) => (t >= END - TAIL ? t - END : t);

/* -------------------------------------------------------------- beats -- */

export const S = {
  F1: 3.92,
  OZ: 5.28,
  SCALE: 8.54,
  DROP: 8.78,
  XRAY: 10.0,
  PAIR: 13.1,
  F2: 15.86,
  TYPES: 17.12,
  BAG: 19.58,
  SPAR: 22.5,
  SPAR_HIT: 24.02,
  GRAPH: 24.74,
  MATRIX: 28.1,
  F3: 31.0,
  ARMOR: 33.08,
  SHATTER: 33.88,
  PUNCH: 35.94,
  PUNCH_HIT: 36.92,
  ABSORB: 37.84,
  RING: 40.9,
  CLOSE: 46.28,
  MARK: 50.2,
};

export const HOOK_HIT = 0.22;
/** contact times on the heavy bag, on the words */
export const BAG_HITS = [20.18, 21.1, 21.64, 22.1];
/** grams on the scale for each step of «كل ما زاد الوزن» */
export const OZ_STEPS: [number, number][] = [
  [S.XRAY, 8],
  [10.64, 10],
  [10.92, 12],
  [11.32, 14],
  [11.92, 16],
];
export const ozAt = (t: number) => {
  let o = 16;
  if (t >= S.XRAY && t < S.PAIR) {
    o = 8;
    OZ_STEPS.forEach(([a, v]) => {
      if (t >= a) o = v;
    });
  }
  return o;
};
export const gramsOf = (oz: number) => Math.round(oz * 28.3495);
/** foam fill for a given weight: more ounces, more padding */
export const foamOf = (oz: number) => 0.5 + ((oz - 8) / 8) * 0.36;

/* -------------------------------------------------------------- camera -- */

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number };
type Key = { t: number; p: V3; tg: V3; fov: number; d: number; orb?: number };

const KEYS: Key[] = [
  { t: -1, p: [0, 0.08, 4.4], tg: [0, 0, 0], fov: 32, d: 0.01 },
  { t: 0.45, p: [0.55, 0.22, 3.55], tg: [0, 0.02, 0], fov: 32, d: 3.4 },
  { t: S.F1, p: [1.35, 0.35, 2.95], tg: [0, 0.05, 0], fov: 34, d: 0.32, orb: 0.06 },
  { t: S.OZ, p: [-0.95, 0.4, 3.1], tg: [0, 0.3, 0], fov: 34, d: 1.3, orb: -0.035 },
  { t: S.SCALE, p: [1.75, 0.5, 3.85], tg: [0, -0.02, 0], fov: 36, d: 0.45 },
  { t: S.XRAY, p: [1.1, 0.4, 3.2], tg: [0, 0.0, 0], fov: 36, d: 1.6, orb: 0.07 },
  { t: S.PAIR, p: [0, 0.18, 3.65], tg: [0, 0.02, 0], fov: 36, d: 0.5, orb: 0.015 },
  { t: S.F2, p: [0.45, 0.25, 3.85], tg: [0, 0.05, 0], fov: 36, d: 0.32, orb: 0.03 },
  { t: S.BAG, p: [-3.3, 1.0, 3.5], tg: [-0.08, 0.4, 0], fov: 36, d: 0.42, orb: 0.02 },
  { t: S.SPAR, p: [0.25, 0.3, 3.3], tg: [0, 0.15, 0], fov: 34, d: 0.42 },
  { t: S.GRAPH, p: [0, 0.35, 4.6], tg: [0, -0.29, 0], fov: 34, d: 0.6, orb: 0.03 },
  { t: S.MATRIX, p: [0, 0.3, 3.9], tg: [0, -0.12, 0], fov: 36, d: 0.5 },
  { t: S.F3, p: [0, 0.1, 3.5], tg: [0, 0.02, 0], fov: 34, d: 0.01 },
  { t: 32.3, p: [0.55, 0.15, 2.85], tg: [0, 0.02, 0], fov: 36, d: 3.4 },
  { t: S.PUNCH, p: [0, 0.1, 3.6], tg: [0, 0.05, 0], fov: 34, d: 0.4 },
  { t: S.ABSORB, p: [-0.85, 0.3, 3.0], tg: [0, 0.02, 0], fov: 34, d: 0.8, orb: 0.05 },
  { t: S.RING, p: [0, 1.05, 3.9], tg: [0, -0.04, 0], fov: 38, d: 0.8, orb: 0.07 },
  { t: S.CLOSE, p: [0, 0.15, 4.05], tg: [0, 0.05, 0], fov: 36, d: 0.4 },
  { t: 46.9, p: [0, -0.1, 3.8], tg: [0, 0.04, 0], fov: 36, d: 3.6 },
];

const orbit = (p: V3, tg: V3, ang: number): V3 => {
  if (!ang) return p;
  const dx = p[0] - tg[0];
  const dz = p[2] - tg[2];
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return [tg[0] + dx * c + dz * s, p[1], tg[2] - dx * s + dz * c];
};

/** where key i's camera sits at time t (its own drift included) */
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
  // handheld: a breath of drift, never a wobble
  const hx = noise(t * 0.6, 1) * 0.012;
  const hy = noise(t * 0.6, 7) * 0.01;
  return {
    pos: new THREE.Vector3(c.p[0] + hx, c.p[1] + hy, c.p[2]),
    target: new THREE.Vector3(c.tg[0], c.tg[1], c.tg[2]),
    fov: c.fov,
  };
};

/* ------------------------------------------------------- transitions -- */

export const WHIPS = [S.F1, S.F2, S.BAG, S.SPAR, S.MATRIX, S.CLOSE];
export const whipAt = (t: number) => {
  for (const b of WHIPS) {
    const d = t - b;
    if (Math.abs(d) < 0.18) {
      const k = 1 - Math.abs(d) / 0.18;
      return { ang: (d < 0 ? 1 : -1) * k * k * 0.5, blur: k * k * 20 };
    }
  }
  return { ang: 0, blur: 0 };
};

/** camera shake: [time, strength] */
const SHAKES: [number, number][] = [
  [HOOK_HIT, 1],
  [3.54, 0.25],
  [8.955, 0.3],
  ...BAG_HITS.map((t): [number, number] => [t, 0.35]),
  [S.SPAR_HIT, 0.25],
  [S.F3, 0.6],
  [S.SHATTER, 0.7],
  [S.PUNCH_HIT, 1.2],
  [45.18, 0.25],
  [46.62, 0.3],
];
export const shakeAt = (t: number) => {
  const h = hookClock(t);
  let x = 0;
  let y = 0;
  for (const [s, a] of SHAKES) {
    const tt = (s === HOOK_HIT ? h : t) - s;
    if (tt < 0 || tt > 0.6) continue;
    const e = Math.exp(-tt * 9) * a;
    x += Math.sin(tt * 71) * e * 0.06;
    y += Math.cos(tt * 59) * e * 0.05;
  }
  return { x, y };
};

/* ------------------------------------------------------------ physics -- */

/** heavy bag: a damped pendulum kicked at every contact. Pivot 2.2 above the bag's centre. */
export const BAG = { x: 0.32, pivotY: 2.62, L: 2.2, r: 0.36, half: 0.55 };
const BAG_W = Math.sqrt(G / BAG.L);
export const bagAngle = (t: number) => {
  let th = 0;
  for (const h of BAG_HITS) {
    const tau = t - h;
    if (tau <= 0) continue;
    th += 0.075 * Math.exp(-0.11 * BAG_W * tau) * Math.sin(BAG_W * tau);
  }
  return th;
};
/** the bag's near surface, on the glove's line, at time t */
export const bagSurfaceX = (t: number) => BAG.x + Math.sin(bagAngle(t)) * BAG.L - BAG.r;

/** a glove falling from y0 at t0 onto a surface at yRest, with a real bounce */
export const dropY = (t: number, t0: number, y0: number, yRest: number, e = 0.22) => {
  if (t <= t0) return y0;
  let tau = t - t0;
  const h = y0 - yRest;
  const tFall = Math.sqrt((2 * h) / G);
  if (tau < tFall) return y0 - 0.5 * G * tau * tau;
  tau -= tFall;
  let v = G * tFall * e;
  for (let b = 0; b < 4; b++) {
    const tb = (2 * v) / G;
    if (tau < tb) return yRest + v * tau - 0.5 * G * tau * tau;
    tau -= tb;
    v *= e;
  }
  return yRest;
};
export const landT = (t0: number, y0: number, yRest: number) => t0 + Math.sqrt((2 * (y0 - yRest)) / G);
