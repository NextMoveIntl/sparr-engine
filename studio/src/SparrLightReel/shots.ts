import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, D0, D3, D5, D6, D7, D9 } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: the hero screen-right, his partner
 * screen-left). `up` lifts the subject so the lower third stays clear for the captions. The rig's
 * man is ~1.9 m, so a one-man shot wants r ≥ 4.5 at fov 34 and up ≤ 0.05; "M" keeps both men in.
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

const c = (w: WorldId) => T.CUTS.find(([, id]) => id === w)![0];
const n = (w: WorldId) => {
  const i = T.CUTS.findIndex(([, id]) => id === w);
  return T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
};

export const SHOTS: Record<WorldId, Shot[]> = {
  // the hook in profile, creeping in; an easy drift for the glove touch and the agreement;
  // then the lens goes low and closes as the right hand is loaded
  W0: [
    S(-1.5, K.imagine - 0.3, "M", [-6, 3], [7, 6], [4.4, 4.0], [1.05, 1.1], [34, 34], { sway: 0.4 }),
    S(K.imagine - 0.3, K.agreed - 0.2, "M", [3, 16], [6, 6], [4.0, 3.8], [1.1, 1.12]),
    S(K.agreed - 0.2, D0.load, "M", [16, 8], [6, 6], [3.8, 4.0], [1.12, 1.1], [34, 34], { sway: 0.25 }),
    S(D0.load, n("W0"), "M", [8, -12], [6, 2], [4.0, 3.6], [1.1, 1.22], [34, 31], { sway: 0.6, ease: "lin" }),
  ],
  // two worlds: high and wide, both halves and the wall whole
  W2: [S(c("W2"), n("W2"), [0, 0], [-6, 5], [27, 23], [10.0, 10.8], [0.7, 0.7], [36, 36], { up: 0.06, sway: 0.15, ease: "lin" })],
  // the Dog House: low, close, always moving round them
  W3: [
    S(c("W3"), K.dog, "M", [-22, -8], [5, 4], [4.6, 4.2], [1.1, 1.1], [34, 34], { sway: 0.4 }),
    S(K.dog, K.accounts, "M", [-8, 10], [4, 4], [4.2, 4.0], [1.1, 1.12], [34, 34], { sway: 0.4 }),
    S(K.accounts, D3.clockZero, "M", [10, 26], [4, 7], [4.0, 4.3], [1.12, 1.08], [34, 34], { sway: 0.4 }),
    S(D3.clockZero, K.inOne, "M", [26, 6], [7, 3], [4.3, 3.8], [1.08, 1.15], [34, 33], { sway: 0.55 }),
    S(K.inOne, n("W3"), "M", [6, -24], [3, 6], [3.9, 4.4], [1.15, 1.05], [33, 34], { sway: 0.6, ease: "lin" }),
  ],
  // Thailand: arriving from above into the light, then an open, level orbit
  W5: [
    S(c("W5"), K.thailand, "M", [34, 12], [44, 14], [6.2, 4.7], [0.7, 1.0], [34, 34], { sway: 0.15, ease: "out" }),
    S(K.thailand, K.controlled - 0.2, "M", [12, -6], [10, 7], [4.7, 4.2], [1.0, 1.1]),
    S(K.controlled - 0.2, D5.pause, "M", [-6, -22], [7, 6], [4.2, 4.0], [1.1, 1.1]),
    S(D5.pause, D5.maxIn, "M", [-22, 0], [6, 9], [4.0, 4.5], [1.1, 1.05], [34, 34], { sway: 0.25, up: 0.07 }),
    S(D5.maxIn, n("W5"), "M", [0, 20], [9, 7], [4.5, 4.2], [1.05, 1.1], [34, 34], { sway: 0.25, up: 0.07 }),
  ],
  // the study: the lens closes on his head, opens for the three rounds, then stays on him —
  // head, shoulder, glove — while the result is read
  W6: [
    S(c("W6"), K.study - 0.1, "H", [-12, -20], [6, 4], [4.8, 3.9], [1.1, 1.3], [34, 31], { up: 0.05, sway: 0.2, dx: [0, 0.1] }),
    S(K.study - 0.1, D6.freeze - 0.3, "M", [-20, 10], [5, 7], [4.2, 4.4], [1.1, 1.1], [34, 34], { sway: 0.4 }),
    S(D6.freeze - 0.3, D6.wake - 0.2, "H", [10, -32], [4, 6], [3.9, 3.6], [1.3, 1.34], [32, 31], { up: 0.03, sway: 0.2, ease: "lin", dx: [0.12, 0.2] }),
    S(D6.wake - 0.2, n("W6"), "M", [-32, -10], [6, 6], [4.4, 4.2], [1.05, 1.1]),
  ],
  // neither, then the problem: the two of them square in profile, the lens settling as the chips land
  W7: [
    S(c("W7"), D7.no1, "M", [-8, 4], [7, 6], [4.5, 4.2], [1.05, 1.1], [34, 34], { sway: 0.4 }),
    S(D7.no1, K.problem1, "M", [4, 14], [6, 6], [4.2, 4.2], [1.1, 1.1]),
    S(K.problem1, K.problem2, "M", [14, 4], [6, 7], [4.2, 4.6], [1.1, 1.05], [34, 34], { sway: 0.2 }),
    S(K.problem2, n("W7"), "M", [4, -4], [7, 6], [4.6, 4.1], [1.05, 1.1], [34, 34], { sway: 0.2 }),
  ],
  // the app: the map floor under the phone
  W8: [S(c("W8"), n("W8"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the same page; then the one who never hears «خفيف»
  W9: [
    S(c("W9"), K.send, "M", [-6, 3], [7, 6], [4.4, 4.1], [1.05, 1.1]),
    S(K.send, D9.swing + 0.4, "M", [3, -10], [6, 4], [4.1, 3.8], [1.1, 1.15], [34, 33], { sway: 0.5 }),
    S(D9.swing + 0.4, n("W9"), "M", [-10, -16], [4, 5], [3.8, 4.3], [1.15, 1.05], [33, 34], { sway: 0.3 }),
  ],
};
