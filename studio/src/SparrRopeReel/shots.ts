import * as THREE from "three";
import { sss } from "../SparrFiveReel/actor";
import type { Cam, Shot } from "../SparrFiveReel/camera";
import { type WorldId, BAGB, CITY, DF, K, ROW_X, T_ } from "./timeline";

/**
 * The Five reel's camera (`Shot`, az 0 = lens on +z, the hero screen-right). Every two-shot uses
 * an ARRAY focus: the "M" focus forces the lens back to ~7 m in a 9:16 frame.
 */
const S = (
  a: number,
  b: number,
  f: Shot["f"],
  az: [number, number],
  el: [number, number],
  r: [number, number],
  h: [number, number],
  extra: Partial<Shot> = {},
): Shot => ({ a, b, f, az, el, r, h, fov: [34, 34], up: 0.07, sway: 0.35, ...extra });

const O: [number, number] = [-0.02, 0];
const BF: [number, number] = [BAGB[0] + 0.43, BAGB[1]];

export const SHOTS: Partial<Record<WorldId, Shot[]>> = {
  // the one you had: profile, close, a slow drift
  A: [S(-2, T_.TB, O, [-9, -3], [5, 6], [6.0, 5.7], [1.1, 1.1], { sway: 0.45, up: -0.02 })],
  // alone on the bag, the empty ring behind you; on «لحالك» the lens backs off to show it
  B: [
    S(T_.TB, K.alone - 0.12, BF, [-62, -54], [6, 7], [5.2, 4.8], [1.12, 1.12], { sway: 0.4 }),
    S(K.alone - 0.12, T_.TC, [-3.6, 0.7], [-54, -47], [8, 13], [6.2, 8.6], [1.1, 1.05], { sway: 0.3, ease: "out", up: 0.02 }),
  ],
  // he's gone: the same profile, wider, so the far rope's fall reads
  C: [S(T_.TC, T_.TD, [-0.1, -0.2], [-6, 5], [8, 11], [7.0, 7.6], [1.0, 0.95], { sway: 0.3, up: 0.04 })],
  // THE TURN: the lens climbs over the ring. up 0.03 (fix 1, was -0.06) lifts the canvas so his
  // floor mark sits above the caption band instead of cutting through «عندك».
  D: [S(T_.TD, T_.TE, [0, -0.9], [-20, -10], [26, 40], [9.6, 10.8], [0.7, 0.5], { up: 0.03, sway: 0.15 })],
  // a pro's camp: warm, bright; the ropes come tight behind the pair
  E: [
    S(T_.TE, K.partners, [-0.05, -0.2], [-10, -5], [6, 8], [6.8, 7.4], [1.1, 1.1], { sway: 0.45 }),
    S(K.partners, T_.TF, [-0.3, -0.3], [-5, 6], [8, 9], [7.4, 6.9], [1.1, 1.1], { sway: 0.4 }),
  ],
  // the same four, on the bags: down the row from beside you
  H: [S(T_.TH, T_.TUI2 + 0.3, [ROW_X + 0.75, 0.1], [20, 25], [12, 15], [10.2, 9.6], [1.1, 1.0], { sway: 0.3, up: 0.05 })],
  // they join: from above the near ropes
  I: [S(T_.TI, T_.TJ, [0.1, 0], [-14, -6], [30, 33], [11.2, 10.6], [0.7, 0.7], { up: 0.03, sway: 0.2 })],
  // tomorrow: two pairs; a new angle on the jump cut
  J: [
    S(T_.TJ, T_.TJ2, [0.45, -0.55], [12, 17], [8, 10], [8.0, 7.6], [1.05, 1.05], { sway: 0.4, up: 0.05 }),
    S(T_.TJ2, T_.TK, [0.3, -0.5], [30, 24], [9, 8], [7.6, 7.1], [1.05, 1.05], { sway: 0.4, up: 0.05 }),
  ],
  // a gym: the lens lifts wide over the ring and the two rows of bags
  K: [S(T_.TK, T_.TEND + 0.3, [0, -0.2], [-18, -10], [34, 44], [14.5, 19.5], [0.8, 0.6], { up: 0.0, sway: 0.15, ease: "out" })],
  // the send over the ring of five: frame 0's profile, a little wider
  L: [S(T_.TL, T_.TL + 6, [0.3, -0.5], [12, 17], [6, 7], [7.6, 7.0], [1.1, 1.1], { sway: 0.4, up: 0.04 })],
};

/* ---------------------------------------------- F · the crane (its own) -- */

const D2R = Math.PI / 180;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const FAR = CITY[0];
/** where the lens looks once it is up: between you and the men a few streets away */
const MID: [number, number] = [FAR.x * 0.35, FAR.z * 0.36];

/**
 * One move: low on the man alone in his ring, then straight up until the city is the floor and
 * the others are on the frame, then a slow drift that never stops.
 */
export const craneCam = (t: number): Cam => {
  const up = sss(Math.min(1, Math.max(0, (t - DF.crane) / 2.4)));
  const pre = Math.min(1, Math.max(0, (t - T_.TF) / (DF.crane - T_.TF)));
  const drift = Math.max(0, t - (DF.crane + 2.4));
  const az = lerp(lerp(-26, -14, pre), 0, up) + drift * 0.8;
  const el = lerp(lerp(7, 9, pre), 60, up);
  const r = lerp(lerp(6.0, 6.2, pre), 25.5, up) - drift * 0.18;
  const h = lerp(1.1, 0.2, up);
  const fx = lerp(0, MID[0], up);
  const fz = lerp(0, MID[1], up);
  const sw = 0.004 * (1 - up) + 0.0015;
  const a = az * D2R;
  const e = el * D2R;
  const pos = new THREE.Vector3(fx + r * Math.sin(a) * Math.cos(e) + Math.sin(t * 1.3) * sw, h + r * Math.sin(e) + Math.sin(t * 1.1 + 1) * sw, fz + r * Math.cos(a) * Math.cos(e));
  const target = new THREE.Vector3(fx, h, fz);
  const shift = 0.1 * (1 - up) * 2 * r * Math.tan(17 * D2R);
  pos.y -= shift;
  target.y -= shift;
  return { pos, target, fov: 34 };
};

/** the cover keeps the turn's first framing: the title sits on the dark house, clear of the dashed tiers */
export const COVER_D: Shot[] = [S(T_.TD, T_.TE, [0, -0.9], [-20, -10], [26, 40], [9.6, 10.8], [0.7, 0.5], { up: -0.06, sway: 0.15 })];
