import * as THREE from "three";
import { sss } from "../SparrFiveReel/actor";
import type { Cam, Shot } from "../SparrFiveReel/camera";
import { type WorldId, DG, D_SWAPS, FAR, K, T_ } from "./timeline";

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
  // comfortable: close and level, a slow drift round to your side
  A: [
    S(-2, K.relaxed, O, [-9, 3], [5, 5], [6.1, 5.8], [1.1, 1.1], { sway: 0.45, up: -0.03 }),
    S(K.relaxed, T_.TB, [-0.05, 0], [3, -10], [5, 6], [5.8, 5.3], [1.12, 1.14], { sway: 0.25 }),
  ],
  // THE TURN: the lens goes over the ladder, you on the top rung
  B: [S(T_.TB, T_.TC, [0, -0.45], [-3, 5], [84, 82], [12.4, 11.6], [0.6, 0.6], { up: 0, sway: 0.15 })],
  // the same four on the rungs under you
  C: [S(T_.TC, T_.TD, [0, 0.3], [3, -4], [85, 83], [13.4, 12.8], [0.6, 0.6], { up: 0, sway: 0.15, ease: "lin" })],
  // nobody bothers you: low and diagonal, the ladder running away under your feet
  D: [S(T_.TD, T_.TP, [0, -0.7], [-72, -58], [12, 9], [5.8, 5.2], [1.1, 1.1], { sway: 0.4 })],
  // three men you have never met: a new side of the ring for each
  P: [
    S(T_.TP, D_SWAPS[0], O, [-8, -2], [5, 5], [6.0, 5.8], [1.1, 1.1], { sway: 0.5 }),
    S(D_SWAPS[0], D_SWAPS[1], [-0.05, 0], [10, 4], [5, 5], [6.3, 6.1], [1.16, 1.16], { sway: 0.5 }),
    S(D_SWAPS[1], T_.TG, O, [-10, -2], [5, 4], [5.9, 5.4], [1.08, 1.12], { sway: 0.5 }),
  ],
  // everyone joins one session: from above the near ropes
  H: [S(T_.TH, T_.TEND + 1.2, [0, -0.3], [-6, 4], [58, 52], [11.8, 10.8], [0.5, 0.5], { up: 0.02, sway: 0.2 })],
};

/* ---------------------------------------------- E · the crane (its own) -- */

const D2R = Math.PI / 180;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** where the lens looks once it is up: between the two men, nearer the far one */
const MID: [number, number] = [FAR[0] * 0.5, FAR[1] * 0.3 - 0.1];

/**
 * One move: low on the man who is alone, then straight up until the city is the floor and the
 * other man is on the frame, then a slow drift that never stops.
 */
export const craneCam = (t: number): Cam => {
  const up = sss(Math.min(1, Math.max(0, (t - DG.crane) / 2.5)));
  const pre = Math.min(1, Math.max(0, (t - T_.TG) / (DG.crane - T_.TG)));
  const drift = Math.max(0, t - (DG.crane + 2.5));
  const az = lerp(lerp(-26, -12, pre), 0, up) + drift * 0.9;
  const el = lerp(lerp(7, 9, pre), 61, up);
  const r = lerp(lerp(6.0, 6.3, pre), 23.5, up) - drift * 0.2;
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

