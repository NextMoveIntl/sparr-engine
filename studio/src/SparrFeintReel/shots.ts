import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, DC, DD, DE, DF, DG, DJ, DT } from "./timeline";

/**
 * Camera plan against the VO (real seconds). az 0 = camera on +z (profile: the hero screen-right).
 * "M" keeps both men in a 9:16 frame. The turn (T) is ONE move: the lens walks round the frozen
 * pair. The knockdown's canvas shot is not here: it is an override in index.tsx (POV).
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

const c = (w: WorldId) => T.startOf(w);
const n = (w: WorldId) => T.endOf(w);

export const SHOTS: Record<WorldId, Shot[]> = {
  // the hook in profile, creeping in; round a little with each answer; a slow push while you
  // stand there afraid to throw; back and up as you walk off
  A: [
    S(-1.5, K.youThrow, "M", [-8, 0], [7, 6], [4.5, 4.2], [1.05, 1.1], [34, 34], { sway: 0.4, up: 0.07 }),
    S(K.youThrow, K.goIn, "M", [0, 12], [6, 5], [4.1, 3.9], [1.1, 1.12], [34, 34], { sway: 0.45 }),
    S(K.goIn, K.after, "M", [12, 22], [5, 6], [3.9, 3.8], [1.12, 1.12], [34, 34], { sway: 0.55 }),
    S(K.after, K.leave, "M", [22, -8], [6, 5], [4.2, 3.7], [1.1, 1.18], [34, 33], { sway: 0.2 }),
    S(K.leave, n("A"), "M", [-8, -20], [5, 9], [4.0, 4.7], [1.14, 1.05], [34, 34], { sway: 0.25 }),
  ],
  // THE TURN: time has stopped; the lens leaves the profile and walks round the two men
  T: [
    S(c("T"), DT.stop, "M", [-20, -22], [7, 7], [4.4, 4.3], [1.1, 1.12], [34, 34], { sway: 0.3, up: 0.17 }),
    S(DT.stop, DT.go, "M", [-22, 38], [7, 12], [4.3, 3.8], [1.12, 1.22], [34, 33], { sway: 0.08, ease: "lin", up: 0.17 }),
    S(DT.go, n("T"), "M", [38, 30], [12, 8], [3.8, 4.0], [1.22, 1.15], [33, 34], { sway: 0.3, up: 0.17 }),
  ],
  // the room after the turn: he does nothing until you move
  B: [
    S(c("B"), K.three, "M", [-14, -2], [7, 6], [4.4, 4.2], [1.05, 1.1], [34, 34], { sway: 0.4 }),
    S(K.three, n("B"), "M", [-2, 8], [6, 6], [4.2, 4.3], [1.1, 1.1], [34, 34], { sway: 0.3 }),
  ],
  // one: level for the wrong one; close and to your side for the three feints; wide for the
  // bite; a slow push on him while he is open; out again for your right hand
  C: [
    S(c("C"), DC.x, "M", [-8, 2], [7, 6], [4.3, 4.1], [1.06, 1.1], [34, 34], { sway: 0.4 }),
    S(DC.x, DC.feintAt - 0.3, "M", [2, 16], [6, 5], [4.1, 3.8], [1.1, 1.16], [34, 34], { sway: 0.3 }),
    S(DC.feintAt - 0.3, DC.open, "M", [16, 6], [5, 6], [3.8, 4.2], [1.16, 1.1], [34, 34], { sway: 0.45 }),
    S(DC.open, DC.jabLand - 0.25, "M", [6, -12], [6, 4], [4.2, 3.7], [1.1, 1.2], [34, 33], { sway: 0.12, ease: "lin" }),
    S(DC.jabLand - 0.25, n("C"), "M", [-12, -2], [4, 6], [3.7, 4.2], [1.2, 1.1], [33, 34], { sway: 0.5 }),
  ],
  // two: the strip is at the top, so the men sit a little lower; the lens drifts with the entries
  D: [
    S(c("D"), DD.x, "M", [8, 0], [6, 6], [4.3, 4.2], [1.08, 1.1], [34, 34], { sway: 0.4 }),
    S(DD.x, K.once3, "M", [0, -12], [6, 5], [4.2, 4.0], [1.1, 1.12], [34, 34], { sway: 0.45 }),
    S(K.once3, K.because, "M", [-12, 4], [5, 6], [4.0, 4.1], [1.12, 1.1], [34, 34], { sway: 0.4 }),
    S(K.because, n("D"), "M", [4, 18], [6, 9], [4.1, 4.4], [1.1, 1.06], [34, 34], { sway: 0.3 }),
  ],
  // three: level for the one punch; round to your side for the three lines; low for the roll
  E: [
    S(c("E"), DE.x, "M", [-6, 4], [6, 6], [4.3, 4.1], [1.08, 1.1], [34, 34], { sway: 0.4 }),
    S(DE.x, DE.linesOut, "M", [4, 18], [6, 7], [4.1, 3.9], [1.1, 1.14], [34, 34], { sway: 0.3 }),
    S(DE.linesOut, DE.his, "M", [18, 8], [7, 4], [3.9, 4.1], [1.14, 1.12], [34, 34], { sway: 0.5 }),
    S(DE.his, n("E"), "M", [8, -8], [5, 9], [4.1, 4.4], [1.12, 1.08], [34, 34], { sway: 0.3 }),
  ],
  // Calzaghe v Hopkins: the lens orbits under the card, settles for the round, goes low and still
  // for the short right; after the canvas shot it comes back wide and keeps moving with the volume
  F: [
    S(c("F"), DF.cardOut, "M", [-18, -6], [6, 5], [4.5, 4.3], [1.06, 1.1], [34, 34], { sway: 0.3 }),
    S(DF.cardOut, DF.round, "M", [-6, 8], [5, 7], [4.3, 4.3], [1.1, 1.1], [34, 34], { sway: 0.5 }),
    S(DF.round, DF.povIn, "M", [8, 2], [7, 3], [4.3, 3.8], [1.1, 1.2], [34, 33], { sway: 0.2, ease: "lin" }),
    S(DF.povIn, DF.double, "M", [-16, 6], [6, 8], [4.3, 4.4], [1.1, 1.08], [34, 34], { sway: 0.55 }),
    S(DF.double, DF.points - 0.3, "M", [6, 10], [8, 6], [4.4, 4.2], [1.08, 1.1], [34, 34], { sway: 0.45 }),
    S(DF.points - 0.3, n("F"), "M", [10, 0], [6, 8], [4.2, 4.8], [1.1, 1.04], [34, 34], { sway: 0.2 }),
  ],
  // the idea: the whole reel in one exchange
  G: [
    S(c("G"), DG.x, "M", [-8, 4], [7, 6], [4.4, 4.1], [1.05, 1.1], [34, 34], { sway: 0.4 }),
    S(DG.x, DG.bite, "M", [4, 14], [6, 6], [4.1, 3.9], [1.1, 1.14], [34, 34], { sway: 0.3 }),
    S(DG.bite, n("G"), "M", [14, 2], [6, 5], [3.9, 4.1], [1.14, 1.1], [34, 34], { sway: 0.5 }),
  ],
  // the bag: the lens comes in while you feint at it, and it just hangs there
  H: [S(c("H"), n("H"), [0.08, 0], [-22, -6], [5, 4], [7.6, 6.3], [1.25, 1.2], [34, 34], { up: 0.17, sway: 0.2, ease: "out" })],
  // the app: the map floor under the phone
  I: [S(c("I"), n("I"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the one who always leads with it, and this time the answer goes past him
  J: [
    S(c("J"), DJ.sendOut, "M", [8, 0], [6, 5], [4.2, 4.0], [1.1, 1.12], [34, 34], { sway: 0.5 }),
    S(DJ.sendOut, DJ.endIn, "M", [0, -10], [5, 7], [4.0, 4.3], [1.12, 1.08], [34, 34], { sway: 0.4 }),
    S(DJ.endIn, n("J"), "M", [-10, -16], [7, 9], [4.3, 4.8], [1.08, 1.0], [34, 34], { sway: 0.2 }),
  ],
};
