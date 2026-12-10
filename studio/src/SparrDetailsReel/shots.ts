import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, U, D1, D2, D3, D4, D5, D7 } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: hero screen-right, the other
 * man screen-left), +90 = behind the hero, -90 = behind the other man. `up` lifts the
 * subject so the lower third stays clear for the captions. Every shot's seconds are
 * derived from the cut list and the named cues, so retiming the VO retimes the lens.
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
  // the hook: low and close on the man working the bag, the lens drifting around him;
  // «والأخيرة» pulls back and up so the five boxes own the top
  W0: [
    S(-1.5, U.years, "H", [-40, -18], [8, 10], [5.2, 4.9], [0.95, 0.95], [34, 34], { up: 0.02, sway: 0.3 }),
    S(U.years, U.last, "H", [-18, 6], [10, 12], [4.9, 4.7], [0.95, 0.95], [34, 32], { up: 0.04 }),
    S(U.last, n("W0"), "H", [6, 24], [12, 20], [4.7, 5.6], [0.95, 0.95], [32, 34], { up: 0.06, sway: 0.2 }),
  ],
  // detail 1: profile on the two men, then over the hero's shoulder for the parry,
  // tight on the gloves for the button, back to profile for the slow motion
  W1: [
    S(c("W1"), D1.jab1 - 0.3, "M", [-10, -2], [8, 7], [4.6, 4.2], [1.05, 1.05], [34, 34], { up: 0.12 }),
    S(D1.jab1 - 0.3, D1.stop, "M", [-2, 10], [7, 7], [4.2, 3.8], [1.05, 1.1], [34, 34], { up: 0.12 }),
    S(D1.stop, D1.jab2 - 0.4, "M", [10, 4], [7, 7], [3.8, 3.7], [1.1, 1.1], [34, 34], { up: 0.12, sway: 0.2 }),
    S(D1.jab2 - 0.4, U.button + 0.9, "H", [30, 18], [6, 5], [4.6, 4.3], [1.15, 1.15], [34, 32], { up: 0.04, dx: [-0.35, -0.3] }),
    S(U.button + 0.9, D1.still - 0.6, "M", [4, -4], [7, 6], [3.9, 3.6], [1.1, 1.15], [34, 34], { up: 0.12 }),
    S(D1.still - 0.6, n("W1"), "M", [-4, -14], [5, 4], [3.2, 2.9], [1.35, 1.4], [30, 30], { up: 0.06, sway: 0.15 }),
  ],
  // detail 2: tight on the head for the crosshair, the hook in profile, then a high
  // three-quarter so the spot on the canvas and the way out of it read
  W2: [
    S(c("W2"), D2.lock + 0.3, "H", [14, 6], [6, 5], [2.8, 2.6], [1.4, 1.42], [30, 30], { up: 0.06, dx: [0.2, 0.2] }),
    S(D2.lock + 0.3, D2.cross2 - 0.5, "M", [6, -4], [7, 7], [4.0, 3.8], [1.05, 1.05], [34, 34], { up: 0.12 }),
    S(D2.cross2 - 0.5, D2.place, "M", [-4, 10], [8, 10], [3.8, 3.9], [1.05, 1.0], [34, 34], { up: 0.12 }),
    S(D2.place, n("W2"), "M", [10, 26], [44, 52], [5.2, 5.4], [0.7, 0.6], [34, 34], { up: 0.1, sway: 0.15 }),
  ],
  // detail 3: straight down on the feet, lower for the cross and the uppercut, a slow orbit on the line
  W3: [
    S(c("W3"), D3.outside - 0.3, "M", [20, 40], [84, 82], [5.6, 5.4], [0.3, 0.3], [34, 34], { up: 0.14, sway: 0.08, ease: "lin" }),
    S(D3.outside - 0.3, D3.angle, "M", [40, 54], [82, 62], [5.4, 4.6], [0.3, 0.6], [34, 34], { up: 0.12, sway: 0.1 }),
    S(D3.angle, D3.ghost - 0.4, "M", [54, 36], [62, 26], [4.6, 4.0], [0.6, 1.0], [34, 34], { up: 0.12 }),
    S(D3.ghost - 0.4, U.angleBig, "M", [36, 66], [26, 70], [4.0, 5.6], [1.0, 0.4], [34, 34], { up: 0.12, sway: 0.1 }),
    S(U.angleBig, n("W3"), "M", [66, 20], [70, 14], [5.6, 4.2], [0.4, 1.05], [34, 34], { up: 0.12, ease: "lin" }),
  ],
  // detail 4: alone in the ring, around him; the ghost steps in and the lens squares up on the two
  W4: [
    S(c("W4"), U.half - 0.2, "H", [-30, -8], [10, 10], [4.9, 4.5], [1.0, 1.0], [34, 34], { up: 0.06 }),
    S(U.half - 0.2, D4.ghostIn - 0.3, "H", [-8, 14], [10, 9], [4.5, 4.7], [1.0, 1.0], [34, 34], { up: 0.08, sway: 0.2 }),
    S(D4.ghostIn - 0.3, D4.counters[1] - 0.4, "M", [14, 2], [8, 7], [4.0, 3.8], [1.05, 1.05], [34, 34], { up: 0.12 }),
    S(D4.counters[1] - 0.4, D4.counters[2] - 0.3, "M", [2, -40], [7, 8], [3.8, 3.4], [1.05, 1.1], [34, 34], { up: 0.12 }),
    S(D4.counters[2] - 0.3, n("W4"), "M", [-40, -8], [8, 7], [3.4, 3.9], [1.1, 1.05], [34, 34], { up: 0.12 }),
  ],
  // detail 5: a sparring round, hand-held; then down onto the tired man in the corner
  W5: [
    S(c("W5"), U.pickOne - 0.3, "M", [-12, 8], [8, 7], [4.4, 4.0], [1.05, 1.05], [34, 34], { up: 0.12, sway: 0.6 }),
    S(U.pickOne - 0.3, D5.reps[0] - 0.5, "M", [8, 2], [7, 7], [4.0, 3.8], [1.05, 1.1], [34, 34], { up: 0.12, sway: 0.5 }),
    S(D5.reps[0] - 0.5, D5.reps[2] + 0.6, "M", [2, 16], [7, 8], [3.8, 3.7], [1.1, 1.1], [34, 34], { up: 0.12, sway: 0.5 }),
    S(D5.reps[2] + 0.6, n("W5"), "M", [16, 24], [8, 10], [3.7, 4.2], [1.1, 1.0], [34, 34], { up: 0.12, sway: 0.4 }),
  ],
  // the tired man in the corner, from the ropes' side
  W5b: [S(c("W5b"), n("W5b"), "H", [60, 72], [10, 8], [5.6, 5.0], [0.9, 0.9], [34, 34], { up: 0.0, sway: 0.2, dx: [0.45, 0.45] })],
  // the app: the man alone at a bag, hands down; then the map floor under the phone
  W6a: [S(c("W6a"), n("W6a"), "H", [-34, -18], [10, 12], [4.8, 4.4], [1.0, 1.0], [34, 34], { up: 0.06, sway: 0.25 })],
  W6b: [S(c("W6b"), n("W6b"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // different people: from above, three men around him; each one lights as he is named
  W7: [
    S(c("W7"), D7.tags[2] + 0.2, [0, 0], [-20, 20], [76, 72], [10.8, 10.2], [0.4, 0.5], [34, 34], { up: 0.1, sway: 0.1, ease: "lin" }),
    S(D7.tags[2] + 0.2, n("W7"), [0, 0], [20, 60], [72, 44], [10.2, 8.6], [0.5, 0.9], [34, 34], { up: 0.12, sway: 0.1, ease: "lin" }),
  ],
  // the share: the two men easy in profile, the lens slowly closing; the end card sits over it
  W8: [S(c("W8"), n("W8"), "M", [-8, 8], [6, 6], [4.6, 4.1], [1.1, 1.1], [34, 34], { up: 0.12, ease: "lin" })],
};
