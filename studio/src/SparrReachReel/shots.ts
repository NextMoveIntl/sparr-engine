import type { Shot } from "../SparrFiveReel/camera";
import type { WorldId } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: Lomachenko right,
 * Walters left), +90 = behind Lomachenko, -90 = behind Walters. `up` lifts the
 * subject so the lower third stays clear for the captions.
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

export const SHOTS: Record<Exclude<WorldId, "TAIL">, Shot[]> = {
  // straight down on the two reaches, then down to the canvas as he steps into Walters' range
  W0: [
    S(-1.5, 1.9, "M", [92, 84], [82, 80], [7.6, 7.2], [0.5, 0.5], [34, 34], { up: 0.17, sway: 0.1, ease: "lin" }),
    S(1.9, 3.95, "M", [84, 56], [80, 50], [7.2, 6.0], [0.5, 0.8], [34, 34], { up: 0.15, sway: 0.15 }),
    S(3.95, 6.1, "M", [56, 30], [50, 12], [6.0, 3.9], [0.8, 1.1], [34, 34], { up: 0.12 }),
  ],
  // the matchup in profile; on «أطول» the lens squares up so the two arms can be compared
  W1: [
    S(6.1, 9.3, "M", [-14, -2], [10, 6], [5.2, 4.6], [1.05, 1.05], [34, 34], { up: 0.12 }),
    S(9.3, 11.75, "M", [-2, 6], [6, 6], [4.6, 4.3], [1.05, 1.1], [34, 34], { up: 0.12 }),
    S(11.75, 14.05, "M", [2, 0], [4, 3], [4.0, 3.7], [1.25, 1.3], [34, 32], { up: 0.08, sway: 0.15 }),
  ],
  // over Lomachenko's shoulder: the long arm keeps arriving at the lens
  W2: [
    S(14.05, 16.3, "M", [62, 52], [5, 4], [2.9, 2.6], [1.25, 1.3], [34, 34], { up: 0.1 }),
    S(16.3, 18.7, "M", [52, 44], [4, 3], [2.6, 2.3], [1.3, 1.35], [34, 32], { up: 0.1 }),
  ],
  // around him: three
  W3: [S(18.7, 21.1, "H", [-58, -14], [12, 8], [3.8, 3.4], [1.05, 1.1], [34, 34], { up: 0.06 })],
  W4: [
    // the heels on the canvas
    S(21.1, 23.0, "H", [24, 12], [12, 18], [2.4, 2.1], [0.2, 0.2], [34, 34], { up: 0.02, sway: 0.2 }),
    // late
    S(23.0, 24.75, "M", [4, 8], [7, 7], [3.9, 3.7], [1.0, 1.0], [34, 34], { up: 0.12 }),
    // up on the balls of his feet
    S(24.75, 26.6, "H", [-12, -26], [9, 12], [2.4, 2.2], [0.28, 0.3], [34, 34], { up: 0.02, sway: 0.2 }),
    // ready: the same jab, gone
    S(26.6, 28.95, "M", [0, 10], [8, 8], [4.0, 3.8], [1.0, 1.0], [34, 34], { up: 0.12 }),
  ],
  // high three-quarter so the line of attack reads on the canvas
  W5: [
    S(28.95, 31.3, "M", [22, 30], [52, 56], [5.8, 5.6], [0.6, 0.6], [34, 34], { up: 0.08, sway: 0.15 }),
    S(31.3, 33.7, "M", [30, 18], [56, 68], [5.6, 6.0], [0.6, 0.5], [34, 34], { up: 0.08, sway: 0.1 }),
    S(33.7, 35.2, "M", [18, 34], [40, 22], [5.2, 4.2], [0.8, 1.0], [34, 34], { up: 0.1 }),
  ],
  // tight on the heads; then over Walters' shoulder, hunting
  W6: [
    S(35.2, 37.0, "M", [4, 2], [4, 4], [2.9, 2.6], [1.45, 1.45], [30, 30], { up: 0.04, sway: 0.15 }),
    S(37.0, 40.1, "M", [2, -10], [4, 5], [2.6, 2.6], [1.45, 1.45], [30, 30], { up: 0.04 }),
    S(40.1, 42.8, "M", [-64, -56], [6, 6], [2.5, 2.3], [1.5, 1.5], [34, 34], { up: 0.04, dx: [-0.3, -0.26] }),
  ],
  // from above: he circles, Walters keeps turning late
  W7: [S(42.8, 47.65, [0, 0], [90, 140], [82, 85], [8.8, 8.4], [0.4, 0.4], [34, 34], { ease: "lin", up: 0.08, sway: 0.08 })],
  W8: [
    S(47.65, 51.0, "M", [-6, 6], [7, 6], [4.2, 3.9], [1.05, 1.05], [34, 34], { up: 0.14 }),
    S(51.0, 53.4, "M", [6, 18], [6, 8], [3.9, 3.7], [1.05, 1.05], [34, 34], { up: 0.14 }),
  ],
  // wide, then down onto Walters walking to his corner
  W9: [
    S(53.4, 55.6, [-0.2, 0], [34, 22], [18, 15], [9.6, 9.0], [1.0, 1.0], [34, 34], { up: 0.12 }),
    S(55.6, 57.4, "O", [-118, -128], [12, 10], [5.2, 4.7], [1.15, 1.2], [34, 34], { up: 0.1 }),
  ],
  // the bag, then from the bag's side: it never comes back
  W10: [
    S(57.4, 60.85, [0.15, 0], [10, 22], [8, 8], [6.4, 6.0], [1.1, 1.1], [34, 34], { up: 0.12 }),
    S(60.85, 63.95, [0.15, 0], [-52, -66], [7, 5], [6.0, 5.6], [1.15, 1.15], [34, 34], { up: 0.12, sway: 0.2 }),
  ],
  W11: [
    S(63.95, 66.2, "M", [-4, 6], [7, 7], [4.3, 4.0], [1.05, 1.05], [34, 34], { up: 0.12 }),
    S(66.2, 67.75, "M", [6, 20], [7, 9], [4.0, 3.9], [1.05, 1.05], [34, 34], { up: 0.12 }),
  ],
  // the floor is the map: the phone sits over it
  W12: [S(67.75, 73.4, [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  W13: [S(73.4, 79.65, "M", [-6, 6], [5, 5], [4.7, 4.3], [1.1, 1.1], [34, 34], { up: 0.12, ease: "lin" })],
};
