import * as THREE from "three";
import { sss } from "../SparrFiveReel/actor";
import type { Cam, Focus, Shot } from "../SparrFiveReel/camera";
import { type WorldId, BAG, HX, K, T_, POV, DA1, DA3, DB, DBD, DR, DX, DY, END_SECONDS } from "./timeline";

/**
 * The lens is the lesson. The outside world is shot FAR AND WIDE (high, the whole canvas, the
 * bands on the floor). The inside world is shot from INSIDE THE GUARD: a short wide lens at chest
 * height between the two men's forearms (r ≈ 1.6 m, 56°), and — cut in by `index.tsx` on the
 * `pov` segments — the lens behind your own gloves.
 *
 * FULL frames use the Five reel's camera (`Shot`, az 0 = lens on +z, you screen-left). No span
 * rule is used: every distance is set by hand, so the inside lens can stay inside.
 * The two HALVES of a split frame use the Bag reel's `PShot` (a long lens framed by metres).
 */
const S = (
  a: number,
  b: number,
  f: Shot["f"],
  az: [number, number],
  el: [number, number],
  r: [number, number],
  h: [number, number],
  fov: [number, number] = [34, 34],
  extra: Partial<Shot> = {},
): Shot => ({ a, b, f, az, el, r, h, fov, up: 0.1, sway: 0.35, ...extra });

/** the inside lens: between the forearms, chest high, wide */
const G = (a: number, b: number, az: [number, number], r: [number, number] = [1.65, 1.55], extra: Partial<Shot> = {}): Shot =>
  S(a, b, "M", az, [3, 4], r, [1.2, 1.2], [56, 56], { up: 0, sway: 0.7, ...extra });

const BM: [number, number] = [(HX + BAG[0]) / 2, 0];

export const SHOTS: Partial<Record<WorldId, Shot[]>> = {
  // «كم شبر»: profile, high enough to see the spans on the canvas, coming in
  S: [
    S(T_.T1, K.between, "M", [-14, -4], [26, 22], [6.4, 6.0], [0.9, 0.95], [34, 34], { up: 0.22, sway: 0.4 }),
    S(K.between, T_.T2, "M", [-4, 4], [22, 16], [6.0, 5.6], [0.95, 1.05], [34, 34], { up: 0.22, sway: 0.4 }),
  ],
  // two men who are nothing alike: low for the heights, then up for the two reaches on the floor
  P: [
    S(T_.T2, K.notAlike - 0.2, "M", [-6, 4], [2, 3], [6.6, 6.3], [1.12, 1.12], [34, 34], { up: 0.04, sway: 0.3 }),
    S(K.notAlike - 0.2, T_.T3, "M", [4, -8], [3, 26], [6.3, 7.0], [1.12, 0.9], [34, 34], { sway: 0.3 }),
  ],
  // a third place: the lens rises over the canvas while the bands draw
  M: [
    S(T_.T3, K.mid - 0.3, "M", [-12, -22], [16, 40], [7.0, 7.6], [0.9, 0.6], [34, 34], { sway: 0.25 }),
    S(K.mid - 0.3, T_.T4, "M", [-22, -30], [40, 48], [7.6, 7.2], [0.6, 0.6], [34, 34], { sway: 0.2 }),
  ],
  // THE OUTSIDE MAN: far and wide, the whole canvas
  A1: [
    S(T_.T4, K.lives, "M", [-34, -24], [34, 30], [10.0, 9.4], [0.8, 0.8], [34, 34], { sway: 0.25 }),
    S(K.lives, DA1.rule, "M", [-24, -14], [30, 26], [9.4, 8.8], [0.8, 0.85], [34, 34], { sway: 0.25 }),
    S(DA1.rule, K.hisHand, "M", [-14, -10], [26, 24], [8.8, 8.6], [0.85, 0.85], [34, 34], { sway: 0.2 }),
    S(K.hisHand, T_.T5, "M", [-10, -4], [22, 16], [8.0, 7.2], [0.9, 0.95], [34, 34], { sway: 0.3 }),
  ],
  A2: [
    S(T_.T5, K.angle, "M", [12, 4], [26, 30], [8.8, 9.0], [0.8, 0.8], [34, 34], { sway: 0.3 }),
    S(K.angle, K.usually, "M", [4, -16], [30, 32], [9.0, 9.2], [0.8, 0.8], [34, 34], { sway: 0.3 }),
    // the chips: on him, low, so the height, the arm and the feet read
    S(K.usually, T_.T6, "O", [-4, 8], [5, 6], [6.0, 5.7], [1.16, 1.16], [34, 34], { up: 0, sway: 0.4 }),
  ],
  // «والأهم؟»: in on the word, then back out while the range does not change
  A3: [
    S(T_.T6, K.he, "M", [-6, -2], [10, 12], [6.4, 6.0], [1.0, 1.0], [34, 34], { sway: 0.3 }),
    S(K.he, T_.T7, "M", [-2, -16], [12, 28], [6.0, 9.0], [1.0, 0.8], [34, 34], { sway: 0.25 }),
  ],
  // the drill, from high: the steps go round the ring
  A4: [
    S(T_.T7, K.round, "O", [0, 20], [54, 60], [7.4, 7.6], [0.3, 0.3], [34, 34], { up: 0.02, sway: 0.15 }),
    S(K.round, T_.T8, "O", [20, 50], [60, 64], [7.6, 8.2], [0.3, 0.3], [34, 34], { up: 0.02, sway: 0.12, ease: "lin" }),
  ],
  // THE INSIDE MAN. The turn: low, dark, he walks in; then the lens goes inside the guard
  B: [
    S(T_.T8, K.other, "M", [-8, 2], [8, 4], [6.6, 4.4], [1.05, 1.1], [34, 34], { sway: 0.5 }),
    G(K.other, POV[0][0], [-10, 6]),
    G(POV[0][1], K.body - 0.2, [8, -4], [1.6, 1.5], { sway: 0.9 }),
    G(K.body - 0.2, K.stays2 - 0.1, [-4, -10], [1.5, 1.3], { sway: 0.3, ease: "lin" }),
    S(K.stays2 - 0.1, POV[1][0], "M", [-10, -2], [5, 5], [3.2, 3.6], [1.12, 1.12], [44, 44], { up: 0.02, sway: 0.8 }),
    // «غالباً أقصر»: back for the whole of him
    S(POV[1][1], DB.cross - 0.3, "O", [-18, -26], [4, 5], [5.0, 4.8], [0.95, 0.98], [34, 34], { up: 0.05, sway: 0.4 }),
    G(DB.cross - 0.3, T_.T9, [-14, -4], [1.8, 1.6], { sway: 0.8 }),
  ],
  // his drill: inside, then up for the line behind his heels
  BD: [
    G(T_.T9, K.noStep - 0.3, [-6, 10], [1.8, 1.65], { sway: 0.6 }),
    S(K.noStep - 0.3, T_.T10, "M", [18, 26], [20, 24], [5.0, 5.2], [1.0, 1.0], [34, 34], { up: 0, sway: 0.3 }),
  ],
  // the proof
  R: [
    S(T_.T10, K.tszyu2, "M", [-8, 4], [8, 7], [7.2, 6.8], [1.0, 1.0], [34, 34], { sway: 0.3 }),
    S(K.tszyu2, K.puncher, "O", [-30, -38], [5, 4], [5.2, 4.8], [1.22, 1.25], [34, 34], { up: 0, sway: 0.3 }),
    S(K.puncher, DR.close + 0.6, "M", [-10, -24], [24, 32], [7.6, 8.0], [0.85, 0.8], [34, 34], { sway: 0.25 }),
    G(DR.close + 0.6, T_.T11, [-6, 8], [2.5, 2.3], { sway: 0.8, h: [1.32, 1.3] }),
  ],
  // his corner: Tszyu stays by his post, Hatton waits in the middle
  RC: [S(T_.T11, T_.T12, [1.0, 0.6], [-110, -118], [12, 10], [7.4, 7.0], [1.05, 1.05], [34, 34], { up: 0.02, sway: 0.2 })],
  // the middle
  X: [
    S(T_.T13, K.middle - 0.1, "M", [-26, -16], [36, 28], [8.4, 7.8], [0.8, 0.85], [34, 34], { sway: 0.25 }),
    S(K.middle - 0.1, K.meaning, "M", [-16, -6], [24, 14], [7.8, 6.4], [0.95, 1.05], [34, 34], { up: 0, sway: 0.4 }),
    S(K.meaning, T_.T14, "M", [-10, -18], [10, 8], [5.8, 5.1], [1.08, 1.12], [34, 34], { up: 0.02, sway: 0.2, ease: "lin" }),
  ],
  // try both: from high, so both bands read
  Y: [
    S(T_.T14, DY.out, "M", [-10, -20], [16, 30], [7.0, 8.0], [0.9, 0.8], [34, 34], { sway: 0.3 }),
    S(DY.out, T_.T15, "M", [-20, -28], [30, 32], [8.0, 7.6], [0.8, 0.8], [34, 34], { sway: 0.3 }),
  ],
  // the bag
  YB: [S(T_.T15, T_.T16, BM, [-14, -2], [5, 4], [5.8, 5.4], [1.18, 1.2], [34, 34], { sway: 0.5 })],
  // the app: the map floor under the phone
  I: [S(T_.T16, T_.T17, [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the send, and the end: the lens rises until the red band is the picture
  J: [S(T_.T17, END_SECONDS, "M", [-10, -26], [16, 40], [6.6, 8.8], [0.95, 0.6], [34, 34], { sway: 0.2 })],
};
void DBD;
void DX;
void DA3;

/* ------------------------------------------------------- the two halves -- */

export type PShot = {
  a: number;
  b: number;
  f: Focus;
  az: [number, number];
  el: [number, number];
  /** metres across the pane */
  w: [number, number];
  /** world height at the pane's top edge */
  top: [number, number];
  /** subject shift, metres (+ = to the right) */
  dx?: [number, number];
  sway?: number;
  ease?: "io" | "lin" | "out";
};
const P = (a: number, b: number, f: Focus, az: [number, number], w: [number, number], top: [number, number], extra: Partial<PShot> = {}): PShot => ({ a, b, f, az, el: [5, 5], w, top, sway: 0.3, ...extra });

const RANGE = 9;
const D = Math.PI / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const one = (s: PShot, t: number, focus: (f: Focus, t: number) => [number, number], aspect: number): Cam => {
  const u = Math.min(1, Math.max(0, (t - s.a) / Math.max(1e-3, s.b - s.a)));
  const k = s.ease === "lin" ? u : s.ease === "out" ? 1 - (1 - u) * (1 - u) : sss(u);
  const tt = Math.min(s.b, Math.max(s.a, t));
  let fx = 0;
  let fz = 0;
  for (let i = 0; i < 6; i++) {
    const p = focus(s.f, tt - (i / 5) * 0.5);
    fx += p[0] / 6;
    fz += p[1] / 6;
  }
  const az = lerp(s.az[0], s.az[1], k) * D;
  const el = lerp(s.el[0], s.el[1], k) * D;
  const w = lerp(s.w[0], s.w[1], k);
  const top = lerp(s.top[0], s.top[1], k);
  const halfV = w / 2 / aspect;
  const fov = (2 * Math.atan(halfV / RANGE)) / D;
  const h = top - halfV;
  const sw = (s.sway ?? 0.3) * 0.012;
  const sx = Math.sin(t * 1.3) * sw + Math.sin(t * 3.1) * sw * 0.4;
  const sy = Math.sin(t * 1.1 + 1.0) * sw * 0.7;
  const pos = new THREE.Vector3(fx + RANGE * Math.sin(az) * Math.cos(el) + sx, h + RANGE * Math.sin(el) + sy, fz + RANGE * Math.cos(az) * Math.cos(el));
  const target = new THREE.Vector3(fx, h, fz);
  if (s.dx) {
    const sh = lerp(s.dx[0], s.dx[1], k);
    const right = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
    pos.addScaledVector(right, -sh);
    target.addScaledVector(right, -sh);
  }
  return { pos, target, fov };
};
const mix = (a: Cam, b: Cam, w: number): Cam => ({ pos: a.pos.clone().lerp(b.pos, w), target: a.target.clone().lerp(b.target, w), fov: lerp(a.fov, b.fov, w) });

export const paneCam = (shots: PShot[], t: number, focus: (f: Focus, t: number) => [number, number], aspect: number, blend = 0.7): Cam => {
  let i = shots.findIndex((s) => t >= s.a && t < s.b);
  if (i < 0) i = t < shots[0].a ? 0 : shots.length - 1;
  const cur = shots[i];
  let cam = one(cur, t, focus, aspect);
  const next = shots[i + 1];
  if (next && t > cur.b - blend / 2) cam = mix(cam, one(next, Math.max(t, next.a), focus, aspect), sss((t - (cur.b - blend / 2)) / blend));
  const prev = shots[i - 1];
  if (prev && t < cur.a + blend / 2) cam = mix(one(prev, Math.min(t, prev.b), focus, aspect), cam, sss((t - (cur.a - blend / 2)) / blend));
  return cam;
};

export const PSHOTS: Partial<Record<WorldId, PShot[]>> = {
  // the hook: close above (the frame is as tight as the men), far below (as wide as the range)
  H0: [P(-2, T_.T1, "M", [-8, 6], [2.3, 2.1], [2.05, 2.0], { sway: 0.6 })],
  H1: [P(-2, T_.T1, "M", [-6, 4], [3.9, 3.6], [2.3, 2.25], { sway: 0.4, el: [12, 10] })],
  // neither is better
  NO: [P(T_.T12, T_.T13, "M", [8, -4], [3.9, 3.7], [2.5, 2.5], { el: [10, 9] })],
  NI: [P(T_.T12, T_.T13, "M", [-8, 4], [2.5, 2.3], [2.15, 2.1], { sway: 0.5 })],
};
