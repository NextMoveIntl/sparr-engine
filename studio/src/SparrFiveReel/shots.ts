import type { Shot } from "./camera";
import type { WorldId } from "./timeline";

/**
 * Camera plan, read against the VO. az 0 = camera on +z (profile), -90 = in front
 * of the hero (he faces -x), +90 = behind him. `up` lifts the subject so the
 * lower third stays clear for the captions.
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
  // the punch at the lens, an orbit through the combination, then a slow push onto his face
  W0: [
    S(-3, 1.75, "H", [-78, -64], [3, 5], [3.6, 3.1], [1.12, 1.12], [36, 35], { up: 0.03 }),
    S(1.75, 3.38, "H", [-64, -22], [5, 9], [3.1, 3.4], [1.1, 1.05], [35, 34], { ease: "lin" }),
    S(3.38, 6.58, "H", [-22, -40], [9, 3], [3.3, 2.1], [1.0, 1.38], [34, 30], { up: 0.03, sway: 0.2 }),
  ],
  // high three-quarter: the wandering path and the target he never reaches
  W1: [S(6.58, 11.3, "H", [18, 58], [40, 46], [6.6, 6.2], [0.55, 0.5], [34, 34], { ease: "lin", up: 0.05 })],
  // profile, drifting: three identical rounds
  W2: [
    S(11.3, 13.3, "M", [6, 16], [7, 8], [3.7, 3.5], [1.15, 1.15], [34, 34]),
    S(13.3, 15.26, "M", [16, 30], [8, 10], [3.5, 3.3], [1.15, 1.15], [34, 34]),
  ],
  // the flurry from his shoulder, then down to the feet that never moved
  W3: [
    S(15.26, 17.6, "M", [52, 34], [7, 8], [3.6, 3.2], [1.1, 1.1], [34, 33]),
    S(17.6, 18.5, "M", [34, 20], [8, 10], [3.4, 3.6], [1.05, 0.95], [33, 34]),
    S(18.5, 19.62, "H", [20, 8], [24, 40], [3.0, 3.2], [0.55, 0.25], [34, 34], { up: 0.02 }),
  ],
  // timelapse orbit, then a still wait while the ring of progress barely moves
  W4: [
    S(19.62, 22.02, "H", [-60, 60], [16, 22], [4.6, 4.6], [1.15, 1.15], [34, 34], { ease: "lin", sway: 0.1, up: -0.04 }),
    S(22.02, 25.18, "H", [-10, 6], [28, 36], [4.8, 5.4], [1.0, 0.85], [34, 34], { sway: 0.15, up: -0.04 }),
  ],
  W5: [
    // «والخامس… والأهم»: alone in the one light, the camera comes down to him
    S(25.18, 27.1, "H", [-36, -28], [42, 18], [7.2, 4.2], [0.95, 1.05], [34, 33], { sway: 0.1 }),
    // the same man walks in
    S(27.1, 29.44, "M", [12, 26], [8, 10], [4.2, 4.0], [1.05, 1.05], [34, 34]),
    // crane up as the other nine appear around him
    S(29.44, 33.3, [0, 0], [26, 40], [22, 52], [6.8, 10.5], [1.0, 0.4], [34, 36], { up: 0.04, sway: 0.15 }),
    // from behind his shoulder: the clones in front of him, throwing the same thing at the same second
    S(33.3, 36.7, [-1.1, 0], [100, 72], [20, 24], [5.0, 4.6], [1.0, 0.95], [42, 42], { up: 0.06, sway: 0.25 }),
    // straight down: the closed circle turning
    S(36.7, 39.9, [0, 0], [0, 80], [86, 86], [14.5, 14.0], [0.5, 0.5], [34, 34], { ease: "lin", up: 0, sway: 0.05 }),
    // the circle opens and the camera climbs with it
    S(39.9, 42.98, [0, 0], [80, 122], [86, 74], [14.0, 33.0], [0.5, 0.5], [34, 36], { up: 0, sway: 0.05 }),
  ],
  W7a: [S(42.98, 44.48, "M", [-22, -2], [6, 8], [3.9, 3.6], [1.1, 1.1], [34, 34])],
  W7b: [S(44.48, 46.38, "M", [34, 12], [5, 8], [3.7, 3.4], [1.0, 1.0], [34, 34])],
  W7c: [S(46.38, 47.74, "M", [-12, 18], [8, 10], [3.9, 3.7], [1.05, 1.05], [34, 34])],
  // behind him, low: he walks toward the new people standing in the dark
  W7d: [S(47.74, 51.0, "H", [98, 84], [5, 9], [3.0, 4.4], [1.25, 1.05], [36, 36], { up: 0.05 })],
  // the floor becomes the map: crane to straight down, then down onto the nearest one
  W8: [
    S(51.0, 53.6, "H", [70, 15], [12, 82], [4.0, 22.5], [1.0, 0.3], [34, 34], { up: 0.02, sway: 0.1 }),
    S(53.6, 55.5, [0, -0.3], [15, 6], [82, 84], [22.5, 23.0], [0.3, 0.3], [34, 34], { up: 0, sway: 0.05 }),
    S(55.5, 57.2, [1.1, -1.0], [6, -6], [84, 54], [23.0, 7.4], [0.3, 0.9], [34, 34], { up: 0.02, sway: 0.1 }),
  ],
  W9: [
    S(57.2, 59.5, "H", [-58, -40], [8, 5], [3.6, 3.1], [1.05, 1.1], [34, 33]),
    S(59.5, 61.62, "M", [-2, 8], [4, 3], [3.9, 3.4], [1.12, 1.15], [34, 33]),
  ],
};
