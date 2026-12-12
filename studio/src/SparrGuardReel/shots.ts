import type { HShot as Shot } from "../SparrHeavyReel/camera";
import { type WorldId, K, spans, DD, DG2, AC_B, AC_E } from "./timeline";

/**
 * Camera plan against the VO (third-person worlds; the pov worlds compute their own lens in index.tsx).
 * az 0 = camera on +z; positive az goes round behind YOU (+x). "M" = the midpoint of you and the man
 * in front of you. Shots inside a world blend; worlds cut.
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
): Shot => ({ a, b, f, az, el, r, h, fov, up: 0.05, sway: 0.35, ...extra });

const c = (w: WorldId) => spans(w)[0];
const n = (w: WorldId) => spans(w)[1];
const midX = (AC_B[0] + 0.25) / 2;

export const SHOTS: Partial<Record<WorldId, Shot[]>> = {
  // frame 0: tight past your right shoulder at him, a slow push in
  A: [S(-0.5, n("A"), [-0.1, 0], [140, 136], [4, 4], [3.3, 3.1], [1.5, 1.5], [32, 32], { up: 0.0, sway: 0.3 })],
  Aq: [S(c("Aq"), n("Aq"), [-0.1, 0], [140, 136], [3, 3], [3.2, 3.0], [1.45, 1.45], [32, 32], { up: 0.0, sway: 0.3 })],
  // from behind you, the two of them ahead, one on each side
  Ac: [S(c("Ac"), n("Ac"), [midX, (AC_B[1] + AC_E[1]) / 2], [90, 90], [10, 13], [4.4, 4.6], [1.2, 1.15], [48, 48], { up: 0.02, sway: 0.25 })],
  // the gym from high: the better man far, the man your size near, you on the line
  C: [S(c("C"), n("C"), [0, 0.1], [4, 10], [60, 64], [7.6, 7.4], [0.5, 0.5], [34, 34], { up: 0, sway: 0.15 })],
  D: [
    S(c("D"), DD.jab - 0.2, "M", [-8, -12], [7, 8], [5.6, 5.3], [1.6, 1.6], [34, 34], { up: 0, sway: 0.35 }),
    S(DD.jab - 0.2, n("D"), "M", [-14, -18], [6, 6], [4.4, 4.0], [1.68, 1.68], [34, 34], { up: 0, sway: 0.2, ease: "out" }),
  ],
  // the camp: the two figures low in the frame, the photo cards above them
  E: [S(c("E"), n("E"), "M", [10, 2], [5, 6], [6.6, 6.3], [1.75, 1.75], [34, 34], { up: 0, sway: 0.25 })],
  F: [S(c("F"), n("F"), [0.15, 0.1], [26, 18], [30, 32], [5.2, 5.0], [0.75, 0.75], [34, 34], { sway: 0.3 })],
  G2: [
    S(c("G2"), DG2.walk - 0.1, "M", [14, 8], [6, 6], [5.0, 4.6], [1.4, 1.4], [36, 36], { up: 0.02, sway: 0.3 }),
    S(DG2.walk - 0.1, n("G2"), [-0.2, 0.0], [8, 4], [7, 8], [5.4, 5.8], [1.35, 1.35], [36, 36], { up: 0.02, sway: 0.2 }),
  ],
  // across the gym: the man your size, then the lit empty spot where nobody stands
  H: [
    S(c("H"), K.usually - 0.2, [0.55, 0.7], [20, 8], [10, 12], [5.0, 5.4], [1.15, 1.05], [34, 34], { sway: 0.3 }),
    S(K.usually - 0.2, n("H"), [-0.5, -0.15], [8, -14], [16, 20], [6.4, 6.8], [0.8, 0.7], [34, 34], { sway: 0.2, ease: "out" }),
  ],
  P: [S(c("P"), n("P"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  I2b: [S(c("I2b"), n("I2b"), "M", [-12, -6], [8, 9], [4.4, 4.2], [1.2, 1.2], [34, 34], { sway: 0.35 })],
  J: [S(c("J"), n("J"), [0, 0.1], [-6, -10], [62, 64], [7.4, 7.4], [0.5, 0.5], [34, 34], { up: 0, sway: 0.15 })],
  K1: [S(c("K1"), n("K1"), "M", [18, 12], [8, 9], [4.4, 4.2], [1.2, 1.2], [34, 34], { sway: 0.4 })],
  K1b: [S(c("K1b"), n("K1b"), "M", [-12, -16], [6, 6], [4.8, 4.3], [1.66, 1.68], [34, 34], { up: 0, sway: 0.25, ease: "out" })],
  // frame 0's lens again
  L: [
    S(c("L"), K.let - 0.2, [-0.1, 0], [140, 136], [4, 4], [3.3, 3.1], [1.5, 1.5], [32, 32], { up: 0.0, sway: 0.3 }),
    S(K.let - 0.2, n("L"), [-0.1, 0], [136, 128], [4, 10], [3.1, 3.8], [1.5, 1.4], [32, 32], { up: 0.0, sway: 0.25 }),
  ],
};
