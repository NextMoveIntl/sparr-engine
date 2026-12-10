import * as THREE from "three";
import { sss } from "../SparrFiveReel/actor";
import type { Cam, Focus, Shot } from "../SparrFiveReel/camera";
import { type WorldId, BAG, HX, K, T_, DB1, DR1, DR3, DR6, DG, DJ, DZ, D4, D5, D7, END_SECONDS } from "./timeline";

/**
 * Two cameras.
 *
 * FULL frames use the Five reel's camera (`Shot`, az 0 = lens on +z, the hero screen-right).
 *
 * The two HALVES use `PShot`: a long lens at a fixed distance, framed by what it must show —
 * `w` metres across the pane, `top` the world height at the pane's top edge. So a head never
 * meets the top of a half and a half never changes scale by accident. Both halves are shot from
 * the same side at the same scale: that is what makes them one picture.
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
): Shot => ({ a, b, f, az, el, r, h, fov, up: 0.12, sway: 0.35, ...extra });

/** the point between the hero and the bag */
const BM: [number, number] = [(HX + BAG[0]) / 2, 0];

export const SHOTS: Partial<Record<WorldId, Shot[]>> = {
  // the man who owns the bag: wide and low, round to his side for the combination, then still
  // and close for the one that is meant
  B1: [
    S(T_.T1, K.six, BM, [-20, -8], [6, 5], [6.6, 6.0], [1.18, 1.18], [34, 34], { sway: 0.4 }),
    S(K.six, K.hits, BM, [-8, 6], [5, 5], [6.0, 5.8], [1.18, 1.18], [34, 34], { sway: 0.4 }),
    S(K.hits, DB1.load, BM, [6, 20], [5, 4], [5.8, 5.6], [1.18, 1.2], [34, 34], { sway: 0.6 }),
    S(DB1.load, T_.T2, BM, [20, 12], [4, 3], [5.6, 5.0], [1.2, 1.22], [34, 33], { sway: 0.3, ease: "lin" }),
  ],
  // his first round: he walks in; the lens goes round as the man goes off the line; tight on
  // him while he is hit; then in on his face for «ليش؟»
  R1: [
    S(T_.T2, K.hisPunches, "M", [-12, -2], [6, 5], [4.4, 4.2], [1.08, 1.1], [34, 34], { sway: 0.4 }),
    S(K.hisPunches, K.eats, "M", [-2, -30], [5, 8], [4.2, 4.4], [1.1, 1.06], [34, 34], { sway: 0.45 }),
    S(K.eats, K.after, "M", [-30, -50], [8, 6], [4.4, 4.2], [1.06, 1.1], [34, 34], { sway: 0.8 }),
    S(K.after, DR1.stop, "M", [-50, -40], [6, 5], [4.2, 4.4], [1.1, 1.08], [34, 34], { sway: 0.3 }),
    S(DR1.stop, T_.T3, "H", [-40, -58], [5, 4], [4.8, 4.2], [1.2, 1.26], [34, 32], { up: 0.05, sway: 0.15 }),
  ],
  // the bag's world: round it with him while it hangs still, level for what he controls,
  // close and low for what he builds, then back for the thousands
  B3: [
    S(T_.T4, K.noAnswer - 0.3, BM, [-24, -6], [10, 6], [6.4, 6.0], [1.15, 1.18], [34, 34], { sway: 0.3 }),
    S(K.noAnswer - 0.3, K.andYou, BM, [-6, 6], [6, 5], [6.0, 5.6], [1.18, 1.2], [34, 34], { sway: 0.3 }),
    S(K.andYou, K.here, BM, [6, 16], [5, 6], [5.6, 6.2], [1.2, 1.15], [34, 34], { sway: 0.4 }),
    S(K.here, K.thousands, BM, [16, -4], [6, 4], [6.2, 5.6], [1.15, 1.2], [34, 34], { sway: 0.5 }),
    S(K.thousands, T_.T5, BM, [-4, -18], [4, 8], [5.6, 6.6], [1.2, 1.12], [34, 34], { sway: 0.4 }),
  ],
  // sparring's world: the lens goes the other way round, with the man who moves
  R3: [
    S(T_.T5, K.opp, "M", [10, 2], [6, 6], [4.4, 4.2], [1.08, 1.1], [34, 34], { sway: 0.4 }),
    S(K.opp, K.answers, "M", [2, -46], [6, 12], [4.2, 4.6], [1.1, 1.02], [34, 34], { sway: 0.4 }),
    S(K.answers, K.dist2, "M", [-46, -40], [12, 6], [4.6, 4.2], [1.02, 1.1], [34, 34], { sway: 0.7 }),
    S(K.dist2, K.andYouNot, "M", [-40, -52], [6, 5], [4.2, 4.2], [1.1, 1.1], [34, 34], { sway: 0.4 }),
    S(K.andYouNot, T_.T6, "M", [-52, -42], [5, 4], [4.2, 4.0], [1.1, 1.14], [34, 34], { sway: 0.6 }),
  ],
  // Tyson: level and still while the plan is said, low and close for what ends it
  R6: [
    S(T_.T8, K.everyone, "M", [-14, -4], [6, 5], [4.4, 4.2], [1.08, 1.1], [34, 34], { sway: 0.3 }),
    S(K.everyone, K.until, "M", [-4, 6], [5, 5], [4.2, 4.1], [1.1, 1.12], [34, 34], { sway: 0.4 }),
    S(K.until, T_.T9, "M", [6, 12], [5, 3], [4.1, 3.9], [1.12, 1.16], [34, 33], { sway: 0.25, ease: "lin" }),
  ],
  // a bag in every gym: from high and far, where the bags are; then down into the ring to the
  // man and the place opposite him
  G: [
    S(T_.T10, DG.down, [-4.5, 0.4], [16, 24], [9, 7], [8.6, 7.6], [1.5, 1.5], [34, 34], { up: 0.04, sway: 0.25, ease: "lin" }),
    S(DG.down, T_.T11, [0, 0], [-14, -4], [7, 6], [7.6, 7.2], [1.1, 1.1], [34, 34], { up: 0.1, sway: 0.2 }),
  ],
  // the app: the map floor under the phone
  I: [S(T_.T11, T_.T12, [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the bag champion
  J: [
    S(T_.T12, DJ.big - 0.3, BM, [14, 2], [5, 4], [6.0, 5.6], [1.18, 1.2], [34, 34], { sway: 0.5 }),
    S(DJ.big - 0.3, T_.T13, BM, [2, -4], [4, 3], [5.6, 5.2], [1.2, 1.22], [34, 34], { sway: 0.3, ease: "lin" }),
  ],
  // somebody is standing there
  Z: [
    S(T_.T13, DZ.touch, [0, 0], [8, 2], [6, 5], [7.4, 7.0], [1.1, 1.1], [34, 34], { sway: 0.3 }),
    S(DZ.touch, END_SECONDS, [0, 0], [2, -6], [5, 5], [7.0, 6.8], [1.1, 1.1], [34, 34], { sway: 0.2 }),
  ],
};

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

/** pane shots are contiguous; a boundary is a soft move */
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

/** the upper half (the bag): his shins are under the seam, so the head sits clear of the tracker */
const TB = 2.5;
/** the lower half (the ring): the feet are on the frame, the right-hand rail is clear */
const TR = 2.3;
const LEFT: [number, number] = [-0.14, -0.14];

export const PSHOTS: Partial<Record<WorldId, PShot[]>> = {
  // the hook: the same side, the same scale, already close
  B0: [P(-2, T_.T1, BM, [-6, 4], [2.9, 2.7], [2.44, 2.4], { sway: 0.5 })],
  R0: [P(-2, T_.T1, "M", [-6, 4], [2.9, 2.7], [2.22, 2.18], { sway: 0.5, dx: LEFT })],
  // the two worlds
  B2: [P(T_.T3, T_.T4, BM, [8, -4], [3.1, 2.9], [TB, TB])],
  R2: [P(T_.T3, T_.T4, "M", [8, -4], [3.1, 2.9], [TR, TR], { dx: LEFT })],
  // the thesis: both halves come in on the last word of each line
  B4: [
    P(T_.T6, D4.topOn, BM, [-10, -4], [3.1, 3.0], [TB, TB]),
    P(D4.topOn, D4.botOn, BM, [-4, 6], [3.0, 2.7], [TB, 2.42], { sway: 0.4 }),
    P(D4.botOn, T_.T7, BM, [6, 10], [2.7, 2.9], [2.42, TB]),
  ],
  R4: [
    P(T_.T6, D4.botOn, "M", [-10, 0], [3.1, 3.0], [TR, TR], { dx: LEFT }),
    P(D4.botOn, T_.T7, "M", [0, 12], [3.0, 2.7], [TR, 2.22], { sway: 0.5, dx: LEFT }),
  ],
  // three things: each one gets its own side of the two men, and the half that is speaking
  // comes a little closer
  B5: [
    P(T_.T7, D5.one, BM, [-8, 0], [3.1, 3.0], [TB, TB]),
    P(D5.one, D5.two, BM, [0, 10], [3.0, 2.9], [TB, TB]),
    P(D5.two, D5.thr, BM, [10, -6], [2.9, 2.7], [TB, 2.42], { sway: 0.4 }),
    P(D5.thr, T_.T8, BM, [-6, 4], [2.7, 3.0], [2.42, TB]),
  ],
  R5: [
    P(T_.T7, D5.one, "M", [-8, 0], [3.1, 3.0], [TR, TR], { dx: LEFT }),
    P(D5.one, D5.two, "M", [0, 10], [3.0, 3.1], [TR, TR], { dx: LEFT }),
    P(D5.two, D5.botOn2, "M", [10, 2], [3.1, 2.9], [TR, TR], { dx: LEFT }),
    P(D5.botOn2, D5.thr, "M", [2, -6], [2.9, 2.5], [TR, 2.16], { dx: LEFT, sway: 0.2, ease: "lin" }),
    P(D5.thr, D5.open - 0.4, "M", [-6, 2], [2.5, 3.0], [2.16, TR], { dx: LEFT }),
    P(D5.open - 0.4, T_.T8, "M", [2, 8], [3.0, 2.7], [TR, 2.22], { dx: LEFT, sway: 0.25 }),
  ],
  // both matter
  B7: [
    P(T_.T9, D7.topOn, BM, [8, 0], [3.1, 3.0], [TB, TB]),
    P(D7.topOn, D7.botOn, BM, [0, -8], [3.0, 2.6], [TB, 2.4], { sway: 0.4 }),
    P(D7.botOn, T_.T10, BM, [-8, 6], [2.6, 3.1], [2.4, TB]),
  ],
  R7: [
    P(T_.T9, D7.botOn, "M", [8, 0], [3.1, 3.0], [TR, TR], { dx: LEFT }),
    P(D7.botOn, D7.bothOn, "M", [0, -8], [3.0, 2.7], [TR, 2.22], { dx: LEFT, sway: 0.4 }),
    P(D7.bothOn, D7.sparOnly, "M", [-8, 4], [2.7, 3.3], [2.22, TR], { dx: LEFT }),
    P(D7.sparOnly, T_.T10, "M", [4, 12], [3.3, 2.8], [TR, 2.24], { dx: LEFT, sway: 0.5 }),
  ],
};
void DR3;
void DR6;
