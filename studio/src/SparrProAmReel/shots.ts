import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, D0, D1, D4, D5, D7 } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: the pro screen-right, the amateur
 * screen-left, the wall between them). +90 = behind the pro, -90 = behind the amateur. `up`
 * lifts the subject so the lower third stays clear for the captions. The rig's man is ~1.9 m,
 * so a one-man shot wants r ≥ 4.5 at fov 34 and up ≤ 0.05; a fixed-focus two-shot r ≈ 6.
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
  // the hook: profile on the face-off, a slow creep in; «عالمين» pulls straight back to show the wall whole
  W0: [
    S(-1.5, D0.rowsStrike, "M", [-4, 4], [8, 7], [4.6, 4.2], [1.05, 1.1], [34, 34], { up: 0.12, sway: 0.3 }),
    S(D0.rowsStrike, D0.split, "M", [4, 8], [7, 7], [4.2, 4.0], [1.1, 1.1], [34, 34], { up: 0.12 }),
    S(D0.split, n("W0"), [0, 0], [8, 0], [7, 9], [6.4, 7.2], [1.0, 1.05], [34, 36], { up: 0.12, sway: 0.15, ease: "lin" }),
  ],
  // amateur: bright profile, the lens closing on the headgear and gloves, a high three-quarter for the
  // movement and the flurry, a still frame for «والأهم», tight on the red man for the record, and the
  // slow push through the turn
  W1: [
    S(c("W1"), K.olympic, "M", [-6, 2], [8, 8], [4.4, 4.2], [1.05, 1.1], [34, 34], { up: 0.12, sway: 0.3 }),
    S(K.olympic, K.padded - 0.2, "M", [2, 14], [8, 7], [4.2, 3.8], [1.1, 1.15], [34, 33], { up: 0.12 }),
    S(K.padded - 0.2, K.ages + 0.8, "O", [14, 26], [7, 6], [4.4, 4.1], [1.15, 1.2], [33, 32], { up: 0.1, dx: [-0.15, -0.2] }),
    S(K.ages + 0.8, K.faster - 0.3, "M", [26, 48], [30, 42], [5.2, 5.6], [0.8, 0.7], [34, 34], { up: 0.12, sway: 0.15, ease: "lin" }),
    S(K.faster - 0.3, K.most - 0.2, "M", [48, 22], [42, 14], [5.6, 4.4], [0.7, 1.0], [34, 34], { up: 0.12, sway: 0.5 }),
    S(K.most - 0.2, K.lose - 0.3, "M", [22, 12], [14, 9], [4.4, 4.2], [1.0, 1.05], [34, 34], { up: 0.12, sway: 0.1, ease: "lin" }),
    S(K.lose - 0.3, K.noMoney, "O", [12, -10], [9, 8], [4.0, 3.8], [1.1, 1.15], [34, 33], { up: 0.06, dx: [0.3, 0.3], sway: 0.35 }),
    S(K.noMoney, D1.dim, "M", [-10, -4], [8, 8], [4.3, 4.3], [1.05, 1.05], [34, 34], { up: 0.12, sway: 0.2 }),
    S(D1.dim, n("W1"), "M", [-4, 10], [8, 5], [4.3, 3.7], [1.05, 1.15], [34, 32], { up: 0.1, sway: 0.1, ease: "lin" }),
  ],
  // pro: low and close in the dark; over the hero's shoulder for the small gloves, profile for the
  // rounds, a tight low angle for the heavy shot and the K.O, back to a three-quarter for the training,
  // profile for the record and the belt, then the fall
  W3: [
    S(c("W3"), K.noHeadgear - 0.2, "H", [-6, 8], [6, 5], [4.4, 4.2], [1.15, 1.2], [33, 32], { up: 0.08, dx: [-0.2, -0.25], sway: 0.3 }),
    S(K.noHeadgear - 0.2, K.roundsCan, "H", [8, 18], [5, 5], [4.2, 4.1], [1.2, 1.2], [32, 32], { up: 0.06, dx: [-0.25, -0.2] }),
    S(K.roundsCan, K.heavier - 0.4, "M", [18, 4], [5, 4], [4.4, 4.0], [1.1, 1.1], [34, 34], { up: 0.12, sway: 0.25 }),
    S(K.heavier - 0.4, K.part - 0.2, "M", [4, -10], [4, 2], [4.0, 3.5], [1.1, 1.2], [34, 31], { up: 0.1, sway: 0.55 }),
    S(K.part - 0.2, K.important - 0.3, "H", [-10, 34], [2, 10], [4.6, 4.9], [1.05, 1.0], [34, 34], { up: 0.04, sway: 0.2, ease: "lin" }),
    S(K.important - 0.3, K.name - 0.3, "M", [34, 14], [10, 8], [4.9, 4.3], [1.0, 1.05], [34, 34], { up: 0.12, sway: 0.25 }),
    S(K.name - 0.3, K.loseChances, "H", [14, -8], [8, 6], [5.3, 5.2], [1.05, 1.05], [34, 34], { up: 0.06, sway: 0.15, dx: [0.3, 0.3] }),
    S(K.loseChances, n("W3"), "M", [-8, -20], [6, 4], [4.5, 3.8], [1.05, 1.15], [34, 32], { up: 0.1, sway: 0.45 }),
  ],
  // the records: a slow orbit around the man working alone, the ledger over him
  W4: [S(c("W4"), n("W4"), "H", [-30, 30], [10, 8], [5.0, 4.8], [1.0, 1.0], [34, 34], { up: 0.03, sway: 0.2, ease: "lin" })],
  // neither is better: the face-off wide with the wall, then the lens settles low as they meet
  W5: [
    S(c("W5"), D5.wallOut - 0.5, [0, 0], [-4, 6], [8, 7], [6.4, 6.0], [1.0, 1.05], [34, 34], { up: 0.12, sway: 0.15, ease: "lin" }),
    S(D5.wallOut - 0.5, D5.touch + 0.6, "M", [6, 14], [7, 5], [4.6, 3.9], [1.05, 1.15], [34, 33], { up: 0.1, sway: 0.2 }),
    S(D5.touch + 0.6, n("W5"), "M", [14, 2], [5, 7], [3.9, 4.3], [1.15, 1.05], [33, 34], { up: 0.12, sway: 0.3 }),
  ],
  // the app: the map floor under the phone
  W6: [S(c("W6"), n("W6"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the same four: a slow lateral from behind the hero's shoulder, the four men in a row beyond him
  W7: [S(c("W7"), n("W7"), [-0.25, 0], [20, 8], [9, 8], [8.2, 7.8], [1.0, 1.0], [34, 34], { up: 0.1, sway: 0.15, ease: "lin" })],
};

export { D7, D4 };
