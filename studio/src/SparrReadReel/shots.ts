import * as THREE from "three";
import { sss } from "../SparrFiveReel/actor";
import type { Cam, Shot } from "../SparrFiveReel/camera";
import { type WorldId, DA, DC, DE, DF, D_SWAPS, FAR, K, T_ } from "./timeline";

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

const O: [number, number] = [0, 0];

export const SHOTS: Partial<Record<WorldId, Shot[]>> = {
  // the man you have memorised: close and level; a slow push while the ghost waits for him;
  // round to your side for the answer; then away and up a little while it all happens again
  A: [
    S(-2, K.before, O, [-9, 3], [5, 5], [6.1, 5.8], [1.1, 1.1], { sway: 0.45, up: -0.03 }),
    S(K.before, K.know, [-0.12, 0], [3, -3], [5, 4], [5.8, 5.2], [1.12, 1.16], { sway: 0.15, ease: "lin" }),
    S(K.know, K.thisNot, O, [-3, -16], [4, 5], [5.2, 5.9], [1.16, 1.1], { sway: 0.7 }),
    S(K.thisNot, K.youJust, O, [-16, 6], [5, 8], [5.9, 6.3], [1.1, 1.06], { sway: 0.3 }),
    S(K.youJust, T_.TC, [0.1, 0], [6, 12], [8, 5], [6.3, 5.6], [1.06, 1.14], { sway: 0.25, ease: "lin" }),
  ],
  // the same four: from over your shoulder, their four faces; then back to the profile for
  // the one that lands
  C: [
    S(T_.TC, K.same, [0, -0.55], [-9, -2], [27, 26], [8.3, 8.0], [0.95, 0.95], { up: 0.03, sway: 0.3 }),
    S(K.same, K.andThey, [0, -0.6], [-2, 5], [26, 24], [8.0, 7.7], [0.95, 0.95], { up: 0.03, sway: 0.25, ease: "lin" }),
    S(K.andThey, DC.land - 0.25, [0.1, 0], [5, 4], [14, 6], [6.8, 6.0], [1.0, 1.12], { sway: 0.4 }),
    S(DC.land - 0.25, T_.TD, [0.2, 0], [6, 0], [5, 4], [6.0, 5.5], [1.12, 1.16], { sway: 0.2, ease: "lin" }),
  ],
  // three men you have never met: a new side of the ring for each
  D: [
    S(T_.TD, D_SWAPS[0], O, [-8, -2], [5, 5], [6.0, 5.8], [1.1, 1.1], { sway: 0.5 }),
    S(D_SWAPS[0], D_SWAPS[1], [-0.05, 0], [10, 4], [5, 5], [6.3, 6.1], [1.16, 1.16], { sway: 0.5 }),
    S(D_SWAPS[1], T_.TE, O, [-10, -2], [5, 4], [5.9, 5.4], [1.08, 1.12], { sway: 0.5 }),
  ],
  // «إحنا أربعة، وناقصنا خامس»: from above the near ropes, the three on the far side of the ring
  F: [
    S(T_.TF, DF.five, [0, -0.55], [-8, -2], [27, 25], [8.2, 7.8], [0.95, 0.95], { up: 0.04, sway: 0.3 }),
    S(DF.five, T_.TEND + 1.2, [0, -0.45], [-2, 5], [25, 21], [7.8, 7.1], [0.95, 1.0], { up: 0.05, sway: 0.2, ease: "lin" }),
  ],
};

/* ---------------------------------------------- E · the crane (its own) -- */

const D2R = Math.PI / 180;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** where the lens looks once it is up: between the two men, nearer the far one */
const MID: [number, number] = [FAR[0] * 0.5, FAR[1] * 0.22];

/**
 * One move: low on the man who is alone, then straight up until the city is the floor and the
 * other man is on the frame, then a slow drift that never stops.
 */
export const craneCam = (t: number): Cam => {
  const up = sss(Math.min(1, Math.max(0, (t - DE.crane) / 2.5)));
  const pre = Math.min(1, Math.max(0, (t - T_.TE) / (DE.crane - T_.TE)));
  const drift = Math.max(0, t - (DE.crane + 2.5));
  const az = lerp(lerp(-26, -12, pre), 0, up) + drift * 0.9;
  const el = lerp(lerp(7, 9, pre), 61, up);
  const r = lerp(lerp(6.0, 6.3, pre), 20.5, up) - drift * 0.2;
  const h = lerp(1.1, 0.2, up);
  const fx = lerp(0, MID[0], up);
  const fz = lerp(0, MID[1], up);
  const sw = 0.004 * (1 - up) + 0.0015;
  const a = az * D2R;
  const e = el * D2R;
  const pos = new THREE.Vector3(fx + r * Math.sin(a) * Math.cos(e) + Math.sin(t * 1.3) * sw, h + r * Math.sin(e) + Math.sin(t * 1.1 + 1) * sw, fz + r * Math.cos(a) * Math.cos(e));
  const target = new THREE.Vector3(fx, h, fz);
  // low: raise the man in the frame, as every `Shot` does
  const shift = 0.1 * (1 - up) * 2 * r * Math.tan(17 * D2R);
  pos.y -= shift;
  target.y -= shift;
  return { pos, target, fov: 34 };
};
void DA;
