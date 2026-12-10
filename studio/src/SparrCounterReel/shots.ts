import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, DA, DB, DJ } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: the hero screen-right). "M" keeps
 * both men in a 9:16 frame; "H" is the one-man close shot.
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
  // the hook in profile, creeping in; round a little for the second counter; in on your face
  // for «بس هو مش أسرع منك»; back to profile for the line of the jab
  A: [
    S(-1.5, K.youThrow, "M", [-10, 0], [7, 6], [4.4, 4.1], [1.05, 1.1], [34, 34], { sway: 0.4 }),
    S(K.youThrow, K.youLeave, "M", [0, 12], [6, 5], [4.1, 3.9], [1.1, 1.12], [34, 34], { sway: 0.45 }),
    S(K.youLeave, DA.stop, "M", [12, -4], [5, 6], [3.9, 4.3], [1.12, 1.06], [34, 34], { sway: 0.25 }),
    S(DA.stop, DA.back - 0.3, "H", [-24, -42], [5, 4], [4.6, 4.0], [1.22, 1.3], [34, 31], { up: 0.04, sway: 0.15 }),
    S(DA.back - 0.3, DA.load, "M", [-6, 2], [6, 6], [4.2, 4.0], [1.1, 1.12], [34, 34], { sway: 0.25 }),
    S(DA.load, n("A"), "M", [2, 10], [6, 5], [4.0, 3.9], [1.12, 1.12], [34, 34], { sway: 0.4 }),
  ],
  // the feint: level, in profile; closer for the shoulder; wide for the miss and the way in
  B: [
    S(c("B"), DB.shoulder - 0.3, "M", [-8, 2], [7, 6], [4.3, 4.1], [1.06, 1.1], [34, 34], { sway: 0.35 }),
    S(DB.shoulder - 0.3, DB.bite - 0.2, "M", [2, 10], [6, 5], [4.1, 3.9], [1.1, 1.14], [34, 34], { sway: 0.3 }),
    S(DB.bite - 0.2, K.then, "M", [10, 4], [5, 7], [3.9, 4.3], [1.14, 1.08], [34, 34], { sway: 0.45 }),
    S(K.then, n("B"), "M", [4, -8], [7, 5], [4.3, 4.0], [1.08, 1.12], [34, 34], { sway: 0.5 }),
  ],
  // the bag: pulling back, and it stays where it hangs
  H: [S(c("H"), n("H"), [0.3, 0], [-16, -4], [5, 4], [6.2, 7.4], [1.2, 1.15], [34, 34], { up: 0.1, sway: 0.2, ease: "out" })],
  // the app: the map floor under the phone
  I: [S(c("I"), n("I"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the one who always leads — and this time the answer goes past him
  J: [
    S(c("J"), DJ.sendOut, "M", [8, 0], [6, 5], [4.2, 4.0], [1.1, 1.12], [34, 34], { sway: 0.5 }),
    S(DJ.sendOut, DJ.endIn, "M", [0, -10], [5, 7], [4.0, 4.4], [1.12, 1.06], [34, 34], { sway: 0.35 }),
    S(DJ.endIn, n("J"), "M", [-10, -16], [7, 9], [4.4, 4.8], [1.06, 1.0], [34, 34], { sway: 0.2 }),
  ],
};
