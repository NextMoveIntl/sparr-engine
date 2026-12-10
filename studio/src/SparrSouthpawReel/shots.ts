import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, U, D0, D1, D2, D3, D4, D7 } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: hero screen-right, the southpaw
 * screen-left, and the southpaw's right flank — the liver — nearest the lens). +90 = behind
 * the hero, -90 = behind the southpaw. `up` lifts the subject so the lower third stays clear
 * for the captions. Lesson from the details reel: the rig's man is ~1.9 m, so an `H` shot wants
 * r ≥ 4.5 at fov 34 and up ≤ 0.05, or his head is cut.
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

const c = (w: WorldId) => T.CUTS.find(([, id]) => id === w)![0];
const n = (w: WorldId) => {
  const i = T.CUTS.findIndex(([, id]) => id === w);
  return T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
};

export const SHOTS: Record<WorldId, Shot[]> = {
  // the hook: profile on the two men, the lens creeping in on the southpaw's loaded left, then
  // a hand-held push as his left lands
  W0: [
    S(-1.5, D0.glowOut, "M", [-6, 6], [8, 7], [4.4, 4.0], [1.05, 1.1], [34, 34], { up: 0.12, sway: 0.3 }),
    S(D0.glowOut, D0.left - 0.3, "M", [6, 14], [7, 7], [4.0, 3.8], [1.1, 1.1], [34, 34], { up: 0.12 }),
    S(D0.left - 0.3, n("W0"), "M", [14, 2], [7, 5], [3.8, 3.3], [1.1, 1.3], [34, 31], { up: 0.08, sway: 0.55 }),
  ],
  // first: straight down on the feet, the step out, then the lens drops for the right hand,
  // and a slow three-quarter for the ghost on the line
  W1: [
    S(c("W1"), D1.step - 0.3, "M", [16, 38], [84, 82], [5.6, 5.4], [0.3, 0.3], [34, 34], { up: 0.14, sway: 0.08, ease: "lin" }),
    S(D1.step - 0.3, U.why, "M", [38, 52], [82, 70], [5.4, 5.0], [0.3, 0.5], [34, 34], { up: 0.12, sway: 0.1, dx: [-0.1, -0.3] }),
    S(U.why, D1.cross - 0.4, "M", [52, 40], [70, 24], [5.0, 4.0], [0.5, 1.0], [34, 34], { up: 0.12 }),
    S(D1.cross - 0.4, D1.ghost - 0.2, "M", [40, 26], [24, 12], [4.0, 3.8], [1.0, 1.05], [34, 34], { up: 0.12, sway: 0.3 }),
    S(D1.ghost - 0.2, n("W1"), "M", [26, 58], [12, 40], [3.8, 5.2], [1.05, 0.6], [34, 34], { up: 0.12, sway: 0.12, ease: "lin" }),
  ],
  // second: profile, the southpaw's right flank to the lens for the target; tight for the naked
  // hook and its answer; back to profile, the lens closing, for the feint and the liver shot
  W2: [
    S(c("W2"), D2.side, "M", [-14, -4], [9, 8], [4.2, 3.9], [1.1, 1.15], [34, 34], { up: 0.12 }),
    S(D2.side, D2.naked - 0.5, "O", [-4, 4], [8, 7], [4.8, 4.6], [1.15, 1.15], [34, 32], { up: 0.04, dx: [0.3, 0.35] }),
    S(D2.naked - 0.5, U.level, "M", [4, 12], [7, 7], [3.9, 3.6], [1.1, 1.15], [34, 34], { up: 0.12, sway: 0.5 }),
    S(U.level, D2.feint - 0.3, "M", [12, 4], [7, 7], [4.0, 3.8], [1.1, 1.1], [34, 34], { up: 0.12 }),
    S(D2.feint - 0.3, D2.hook, "M", [4, -8], [7, 6], [3.8, 3.5], [1.1, 1.2], [34, 32], { up: 0.1 }),
    S(D2.hook, n("W2"), [-0.12, 0.05], [18, 30], [8, 6], [6.2, 5.8], [1.05, 1.05], [34, 34], { up: 0.1, sway: 0.15 }),
  ],
  // third: profile for the pattern, over the hero's shoulder as the left loads, tight for the
  // gap, then a high three-quarter for the exit and the ghost on the spot
  W3: [
    S(c("W3"), D3.charge, "M", [-10, 2], [8, 7], [4.2, 3.9], [1.05, 1.1], [34, 34], { up: 0.12, sway: 0.4 }),
    S(D3.charge, D3.fire + 0.6, "O", [2, 24], [7, 6], [4.9, 4.5], [1.15, 1.2], [34, 32], { up: 0.04, dx: [0.35, 0.3] }),
    S(D3.fire + 0.6, D3.slip - 0.3, "M", [24, 8], [7, 7], [4.0, 3.8], [1.1, 1.1], [34, 34], { up: 0.12 }),
    S(D3.slip - 0.3, D3.counter + 0.5, "M", [8, -6], [6, 5], [3.5, 3.2], [1.2, 1.3], [32, 30], { up: 0.08, sway: 0.15 }),
    S(D3.counter + 0.5, n("W3"), "M", [-6, 62], [5, 58], [3.2, 6.0], [1.3, 0.5], [30, 34], { up: 0.12, sway: 0.1 }),
  ],
  // remember: from above, three southpaws around him; the lens settles lower for the reading
  W4: [
    S(c("W4"), D4.tags[2] + 0.4, [0, 0], [-20, 20], [76, 70], [10.8, 10.0], [0.4, 0.5], [34, 34], { up: 0.1, sway: 0.1, ease: "lin" }),
    S(D4.tags[2] + 0.4, n("W4"), [0, 0], [20, 60], [70, 40], [10.0, 8.4], [0.5, 0.9], [34, 34], { up: 0.12, sway: 0.1, ease: "lin" }),
  ],
  // the question: the man alone in the ring, hands down, the lens slowly closing
  W5: [S(c("W5"), n("W5"), "H", [-34, -20], [10, 11], [5.4, 4.9], [1.0, 1.0], [34, 34], { up: 0.04, sway: 0.2, ease: "lin" })],
  // the app: the map floor under the phone
  W6: [S(c("W6"), n("W6"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the move in the ring, and the end card over the folded man
  W7: [
    S(c("W7"), D7.hook, "M", [-12, -2], [8, 7], [4.2, 3.8], [1.05, 1.15], [34, 34], { up: 0.12, sway: 0.3 }),
    S(D7.hook, n("W7"), [-0.12, 0.05], [12, 28], [8, 6], [6.2, 5.8], [1.05, 1.05], [34, 34], { up: 0.1, sway: 0.15, ease: "lin" }),
  ],
};
