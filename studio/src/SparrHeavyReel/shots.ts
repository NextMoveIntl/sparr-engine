import type { HShot as Shot } from "./camera";
import * as T from "./timeline";
import { type WorldId, K, DA, DD, DP1, DP2, DP3, DG, DJ } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z; positive az goes round behind YOU (+x), negative
 * behind HIM. The gym's back wall of bags is at -z, so every lens sits on +z and sees it. Focus "M"
 * here is the plain midpoint (index.tsx passes no span rule: the men stand close, and the span rule
 * would throw the lens across the gym). Shots inside a world blend; worlds cut.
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

const c = (w: WorldId) => T.spans(w)[0];
const n = (w: WorldId) => T.spans(w)[1];

export const SHOTS: Record<WorldId, Shot[]> = {
  // walked down: frame 0 is the cover's lens (fix round 1): long (26°), nearly square to their line and
  // about as far from him as from you, so his extra height and width read at 200 px; on the lean; round to the push
  // and the exchange; the bell from his side, you bent over in front of the round clock
  A: [
    S(-1.5, K.lean - 0.1, "M", [11, 11], [10, 11], [7.1, 7.0], [0.9, 0.9], [26, 26], { sway: 0.45, up: 0.03, dx: [-0.15, -0.15] }),
    S(K.lean - 0.1, K.andYou - 0.25, "M", [11, 9], [11, 12], [7.0, 6.5], [0.9, 0.88], [26, 26], { sway: 0.4, up: 0.03, dx: [-0.18, -0.15] }),
    S(K.andYou - 0.25, DA.bell - 0.2, "M", [26, 16], [8, 10], [5.2, 6.0], [1.04, 1.0], [34, 34], { sway: 0.5 }),
    S(DA.bell - 0.2, n("A"), "M", [4, -4], [9, 11], [6.0, 6.2], [0.98, 0.96], [34, 34], { sway: 0.3 }),
  ],
  // the turn: up over them, the weight pooled under him and you off to his side; down to your feet in
  // it as you step in front; eye level for the boxes
  D: [
    S(c("D"), DD.stretch + 0.1, "M", [8, 16], [60, 66], [5.2, 5.0], [0.45, 0.4], [34, 34], { sway: 0.15, up: 0, ease: "out" }),
    S(DD.stretch + 0.1, DD.boxes - 0.3, "M", [22, 30], [42, 34], [5.0, 4.8], [0.45, 0.6], [34, 34], { sway: 0.15, up: 0 }),
    S(DD.boxes - 0.3, n("D"), "M", [20, 12], [8, 8], [4.8, 4.6], [1.16, 1.18], [34, 34], { sway: 0.4 }),
  ],
  // in front: level, the two of you square, his line on the floor; up for the question, the step, the
  // miss and the send
  P1: [
    S(c("P1"), DP1.high - 0.1, "M", [18, 8], [9, 12], [4.8, 4.6], [1.2, 1.2], [34, 34], { sway: 0.45 }),
    S(DP1.high - 0.1, DP1.out - 0.2, [-0.15, -0.4], [22, 26], [54, 56], [7.6, 7.6], [0.4, 0.4], [34, 34], { sway: 0.12, up: 0, ease: "out" }),
    S(DP1.out - 0.2, n("P1"), [-0.1, -0.55], [26, 30], [55, 58], [7.6, 7.8], [0.4, 0.4], [34, 34], { sway: 0.12, up: 0 }),
  ],
  // make him turn: high and three-quarter, so the line, the step and the two arcs read on the floor
  P2: [
    S(c("P2"), DP2.out1 - 0.2, "M", [-8, -16], [30, 34], [7.2, 7.0], [0.55, 0.55], [34, 34], { sway: 0.25, up: 0 }),
    S(DP2.out1 - 0.2, n("P2"), [-0.75, 0.5], [-18, -28], [54, 58], [7.2, 7.0], [0.45, 0.45], [34, 34], { sway: 0.2, up: 0 }),
  ],
  // work and leave: level for the first, then up so his feet and their discs read
  P3: [
    S(c("P3"), DP3.off1 - 0.1, "M", [-14, -6], [10, 14], [6.6, 6.5], [0.7, 0.7], [34, 34], { sway: 0.35, up: 0 }),
    S(DP3.off1 - 0.1, DP3.reset - 0.1, "M", [-26, -32], [46, 50], [7.2, 7.2], [0.55, 0.55], [34, 34], { sway: 0.3, up: 0 }),
    S(DP3.reset - 0.1, n("P3"), "M", [-32, -40], [50, 54], [7.0, 7.2], [0.55, 0.55], [34, 34], { sway: 0.25, up: 0 }),
  ],
  // the proof: level, the two names; profile for the height and the reach; a hard cut up for the twelve
  // rounds and the moves
  F: [
    S(c("F"), K.taller - 0.3, "M", [12, 6], [6, 6], [6.4, 6.2], [1.0, 1.0], [34, 34], { sway: 0.35 }),
    S(K.taller - 0.3, K.twelve - 0.12, "M", [2, -4], [4, 4], [6.3, 6.2], [1.0, 1.0], [34, 34], { sway: 0.25 }),
    S(K.twelve - 0.12, n("F"), "M", [170, 154], [24, 32], [6.4, 6.6], [0.8, 0.7], [34, 34], { sway: 0.25, up: 0.03, cut: true }),
  ],
  // the two noes and the idea: level and wide for the running and the trading; level as he leans and
  // you carry it; up as it lands on nothing (slowed)
  G: [
    S(c("G"), DG.off - 0.2, "M", [-4, 4], [14, 16], [6.6, 6.2], [0.9, 0.95], [34, 34], { sway: 0.4 }),
    S(DG.off - 0.2, n("G"), "M", [-34, -50], [32, 38], [7.5, 7.7], [0.6, 0.55], [34, 34], { sway: 0.15, up: 0.02, ease: "out", dx: [0.0, 0.05] }),
  ],
  // the bag
  H: [S(c("H"), n("H"), [0.15, 0.3], [-14, -4], [6, 4], [4.6, 5.0], [1.2, 1.15], [34, 34], { up: 0.06, sway: 0.25, ease: "out" })],
  // frame 0's lens again
  A2: [S(c("A2"), n("A2"), "M", [30, 22], [6, 9], [7.0, 6.6], [0.95, 0.95], [26, 26], { sway: 0.5, dx: [-0.2, -0.2] })],
  // the app: the map floor under the phone
  P: [S(c("P"), n("P"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the end: frame 0's long lens for the lean, then up three-quarter for the step, the drop and your right
  J: [
    S(c("J"), DJ.off - 0.1, "M", [24, 18], [5, 7], [7.4, 7.0], [0.95, 0.95], [26, 26], { sway: 0.4 }),
    S(DJ.off - 0.1, n("J"), "M", [-4, 4], [50, 54], [6.4, 6.2], [0.5, 0.5], [34, 34], { sway: 0.3, up: 0 }),
  ],
};
