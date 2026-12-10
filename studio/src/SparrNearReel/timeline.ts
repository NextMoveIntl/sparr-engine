/**
 * SparrNearReel — «إذا إنت بتتمرّن بعمّان، اسمع هالمعلومة». Every time here is a second on
 * Musab's VO (ElevenLabs take, 2026-10-19). Pure functions of t: any frame renders alone.
 *
 * One world: Amman at night, drawn from its real OpenStreetMap streets (1 unit = 1 km, x east,
 * z south). Fighters are lights snapped onto those streets. The dots are illustrative and
 * anonymous; the numbers on screen are the measured 2026-10-19 area counts (3 km radius).
 */
import * as THREE from "three";
import DOTS from "./dots";
import { clamp01, lerp, noise, sss, ss, type V3 } from "../SparrCompeteReel/timeline";

export { clamp01, lerp, noise, rnd, ss, sss, spring, win } from "../SparrCompeteReel/timeline";
export type { V3 };

export const FPS = 30;
export const VO_END = 64.34;
export const END = 66.8;
export const DURATION = Math.round(END * FPS);

/* ------------------------------------------------------------- the city -- */

const LAT0 = 31.9539;
const LON0 = 35.9106;
const KX = Math.cos((LAT0 * Math.PI) / 180) * 111.32;
export const geo = (lat: number, lon: number): [number, number] => [(lon - LON0) * KX, -(lat - LAT0) * 110.57];

export type Area = { ar: string; n: number; x: number; z: number };
const area = (ar: string, n: number, lat: number, lon: number): Area => {
  const [x, z] = geo(lat, lon);
  return { ar, n, x, z };
};
/** measured 2026-10-19, users within 3 km of each centre, ranked */
export const TOP: Area[] = [
  area("أم أذينة", 34, 31.968, 35.87),
  area("تلاع العلي", 33, 31.996, 35.857),
  area("جبل الحسين", 32, 31.97, 35.92),
  area("الهاشمي والنزهة", 31, 31.975, 35.945),
  area("الصويفية", 30, 31.957, 35.863),
  area("دير غبار", 29, 31.955, 35.84),
  area("وسط البلد", 25, 31.951, 35.934),
  area("الجبيهة", 24, 32.021, 35.87),
  area("عبدون", 23, 31.945, 35.885),
  area("البنيات", 23, 31.893, 35.873),
];
/** the rest of the map, no number on screen ("the rest are in the post") */
export const REST: Area[] = [
  area("الشميساني", 0, 31.97, 35.9),
  area("الرابية", 0, 31.975, 35.885),
  area("خلدا", 0, 31.995, 35.835),
  area("العبدلي", 0, 31.962, 35.91),
  area("المقابلين", 0, 31.91, 35.91),
  area("طبربور", 0, 32.01, 35.94),
  area("صويلح", 0, 32.025, 35.84),
  area("ماركا", 0, 31.985, 35.99),
  area("مرج الحمام", 0, 31.88, 35.83),
];

export const YOU: [number, number] = DOTS.you as [number, number];
export const PTS: [number, number][] = DOTS.dots as [number, number][];
export const NEAR: number[] = DOTS.near;
export const EDGES: [number, number][] = DOTS.edges as [number, number][];
export const NP = PTS.length;
export const distYou = (i: number) => Math.hypot(PTS[i][0] - YOU[0], PTS[i][1] - YOU[1]);

/** the same three every time */
export const CREW = [NEAR[0], NEAR[2], NEAR[4]];
/** who you follow, in the order the arcs fly */
export const FOLLOW = [NEAR[1], NEAR[3], NEAR[5], NEAR[6], NEAR[7], NEAR[9], NEAR[10], NEAR[12], NEAR[14], NEAR[16], NEAR[19], NEAR[22]];
/** the four who join your session */
export const JOIN = [NEAR[8], NEAR[11], NEAR[13], NEAR[17]];
/** the training partner the reel ends on */
export const PARTNER = NEAR[3];

/* -------------------------------------------------------------- beats -- */

export const S = {
  IGNITE: 0.0,
  UMU: 3.14,
  UMU_N: 4.17,
  TLA: 5.91,
  TLA_N: 7.05,
  HUS: 8.18,
  HUS_N: 9.2,
  AROUND: 10.83,
  DOZENS: 12.04,
  SAME: 14.96,
  GYM: 16.69,
  GYM_OUT: 18.22,
  KNOW: 18.99,
  SCAN: 20.08,
  WIDEN: 21.2,
  PHONE1: 24.2,
  TAP_FOLLOW: 26.34,
  PHONE1_OUT: 27.15,
  ARCS: 27.5,
  EASIER: 29.04,
  WAIT: 31.16,
  PHONE2: 33.3,
  TAP_HOST: 33.75,
  PUBLISHED: 34.3,
  PHONE2_OUT: 35.08,
  PIN: 35.16,
  PUSH: 36.48,
  NOTIF: 37.06,
  JOINT: 39.18,
  NET: 40.54,
  NET_GROW: 41.74,
  STUCK: 44.61,
  TOP: 47.16,
  REST: 50.22,
  INPOST: 52.72,
  CARD: 53.5,
  MINE: 54.86,
  LIKE: 55.98,
  CARD_OUT: 56.7,
  MORE: 57.06,
  FOLLOW2: 59.39,
  PARTNER: 61.34,
  CLOSER: 62.84,
  CTA: 64.2,
};

/* ------------------------------------------------------------- camera -- */

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number };
type Key = { t: number; tgt: V3; dist: number; elev: number; az: number; fov: number; e?: "io" | "out" };
const k = (t: number, tgt: [number, number], dist: number, elev: number, az: number, fov = 40, e: "io" | "out" = "io"): Key => ({
  t,
  tgt: [tgt[0], 0, tgt[1]],
  dist,
  elev,
  az,
  fov,
  e,
});
const at = (a: Area): [number, number] => [a.x, a.z];
const mid = (a: [number, number], b: [number, number], f = 0.5): [number, number] => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
const SWF = TOP[4];
const CITY: [number, number] = [-1.6, -1.2];

const KEYS: Key[] = [
  k(0.0, YOU, 0.55, 24, -30, 52),
  k(2.75, YOU, 12.5, 58, 8, 40, "out"),
  k(3.0, YOU, 12.8, 58, 9, 40),
  k(3.55, at(TOP[0]), 8.6, 50, 0),
  k(5.75, at(TOP[0]), 8.2, 50, 7),
  k(6.25, at(TOP[1]), 8.6, 48, -10),
  k(7.95, at(TOP[1]), 8.2, 48, -3),
  k(8.5, at(TOP[2]), 8.6, 50, 14),
  k(10.6, at(TOP[2]), 8.2, 50, 21),
  k(11.35, YOU, 5.6, 50, 0),
  k(13.5, YOU, 5.0, 50, 6),
  k(14.1, YOU, 3.3, 56, 12),
  k(16.5, YOU, 3.0, 56, 26),
  k(17.0, YOU, 3.6, 44, 20),
  k(18.9, YOU, 3.4, 44, 12),
  k(19.6, YOU, 7.2, 60, 6),
  k(21.1, YOU, 7.6, 60, 0),
  k(22.6, YOU, 9.8, 62, -6),
  k(24.2, YOU, 9.6, 62, -10),
  k(27.15, YOU, 6.0, 52, -12),
  k(27.6, YOU, 4.3, 48, -12),
  k(31.0, YOU, 4.7, 50, 6),
  k(31.55, YOU, 1.9, 40, 0),
  k(33.3, YOU, 1.6, 40, -6),
  k(35.1, YOU, 1.9, 44, -6),
  k(35.6, YOU, 5.8, 56, 8),
  k(37.7, YOU, 6.6, 56, 14),
  k(38.3, YOU, 3.2, 46, 24),
  k(40.4, YOU, 3.0, 46, 32),
  k(43.6, CITY, 20, 60, 2),
  k(46.6, CITY, 21, 60, 8),
  k(47.25, [-1.4, -0.9], 25, 46, -8),
  k(53.4, [-1.4, -0.9], 24.5, 48, 8),
  k(56.6, [-1.4, -0.9], 24, 50, 12),
  k(57.15, at(SWF), 6.2, 46, 0),
  k(59.2, at(SWF), 5.8, 46, 8),
  k(60.0, YOU, 3.6, 48, -14),
  k(61.2, YOU, 3.3, 48, -6),
  k(62.6, mid(YOU, PTS[PARTNER]), 1.7, 36, 8),
  k(64.2, mid(YOU, PTS[PARTNER]), 1.5, 36, 14),
  k(66.8, YOU, 9, 66, 24),
];

const place = (tgt: V3, dist: number, elev: number, az: number) => {
  const e = (elev * Math.PI) / 180;
  const a = (az * Math.PI) / 180;
  return new THREE.Vector3(tgt[0] + Math.sin(a) * Math.cos(e) * dist, Math.sin(e) * dist, tgt[2] + Math.cos(a) * Math.cos(e) * dist);
};

const camRaw = (t: number): Cam => {
  let i = 0;
  while (i < KEYS.length - 2 && t >= KEYS[i + 1].t) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const u = clamp01((t - a.t) / (b.t - a.t));
  const f = b.e === "out" ? 1 - Math.pow(1 - u, 4) : sss(0, 1, u);
  // distance is eased in log space, so a long pull-back feels like one even move
  const dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), f));
  const tgt: V3 = [lerp(a.tgt[0], b.tgt[0], f), 0, lerp(a.tgt[2], b.tgt[2], f)];
  const pos = place(tgt, dist, lerp(a.elev, b.elev, f), lerp(a.az, b.az, f));
  return { pos, target: new THREE.Vector3(...tgt), fov: lerp(a.fov, b.fov, f) };
};

/** the camera plus a breathing hand-held drift, scaled to how far away it is */
export const camAt = (t: number): Cam => {
  const c = camRaw(t);
  const d = c.pos.distanceTo(c.target);
  const h = 0.006 * d;
  c.pos.add(new THREE.Vector3(noise(t * 0.7, 1) * h, noise(t * 0.6, 2) * h, noise(t * 0.5, 3) * h));
  return c;
};

/** screen-space speed of the camera, for the motion blur on fast moves */
export const camSpeed = (t: number) => {
  const a = camRaw(t - 1 / 60);
  const b = camRaw(t + 1 / 60);
  const d = Math.max(0.5, b.pos.distanceTo(b.target));
  const mv = a.target.distanceTo(b.target) / d + Math.abs(a.pos.distanceTo(a.target) - d) / d * 0.6;
  return mv * 30;
};

export const ssw = ss;
