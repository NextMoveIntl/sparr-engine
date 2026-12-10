import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K } from "./timeline";

/**
 * The lens. az 0 = camera on +z: profile, the red man screen-right. az 40..60 = over the red man's
 * left shoulder, onto the other man's front and his right (liver) side.
 *
 * THE LIFT (the thing never shown before): inside a world the lens stays on the same man and only its
 * height changes, jaw (HEAD) ↔ ribs (RIBS) ↔ feet (FEET), so the change of target is travelled. The
 * shots of a world are contiguous and blend over LIFT seconds; worlds cut.
 */
const S = (a: number, b: number, f: Shot["f"], az: [number, number], el: [number, number], r: [number, number], h: [number, number], extra: Partial<Shot> = {}): Shot => ({ a, b, f, az, el, r, h, fov: [34, 34], up: 0, sway: 0.3, ...extra });

/** target heights of the lift, metres */
export const HEAD = 1.5;
export const RIBS = 1.1;
export const FEET = 0.3;
/** the lift takes this long (camAt's blend) */
export const LIFT = 0.5;

const c = (w: WorldId) => T.spans(w)[0];
const n = (w: WorldId) => T.spans(w)[1];
const hh = (v: number): [number, number] => [v, v];

export const SHOTS: Record<WorldId, Shot[]> = {
  // frame 0: arm's length from his torso; the lift goes jaw → ribs on «ولا جسم؟»
  Z: [S(-2, 0.7, "O", [58, 56], [3, 3], [1.75, 1.72], [1.47, 1.46]), S(0.7, n("Z"), "O", [56, 55], [3, 3], [1.72, 1.7], hh(RIBS + 0.02))],
  // the ring, both men; on «الراس والجسم» onto him, head, then the lift down and back
  A: [
    S(c("A"), K.jism2 + 0.3, "M", [-18, -8], [7, 6], [5, 5], hh(1.15), { up: 0.16 }),
    S(K.jism2 + 0.3, K.lu3ba - 0.1, "O", [48, 52], [4, 4], [2.6, 2.5], hh(HEAD)),
    S(K.lu3ba - 0.1, K.lahal + 0.35, "O", [52, 54], [3, 3], [2.4, 2.3], hh(RIBS)),
    S(K.lahal + 0.35, n("A"), "O", [54, 55], [4, 4], [2.3, 2.3], hh(HEAD)),
  ],
  // world one: the head
  B: [S(c("B"), n("B"), "O", [50, 40], [4, 5], [2.6, 2.3], hh(HEAD - 0.02), { sway: 0.4 })],
  // the turn: the head, then the lift down to the ribs for good; wide for the send
  C: [
    S(c("C"), K.jism3 + 0.25, "O", [40, 44], [5, 5], [2.4, 2.4], hh(HEAD)),
    S(K.jism3 + 0.25, K.ib3ath - 0.1, "O", [44, 56], [4, 3], [2.4, 2.1], hh(RIBS), { ease: "out" }),
    S(K.ib3ath - 0.1, n("C"), "M", [-14, -6], [8, 8], [5, 5], hh(1.1), { up: 0.16 }),
  ],
  // world two: ribs (the shot); up to his face (nothing); down to his feet (planted); wide; the mistake pushed in
  D: [
    S(c("D"), K.btbayyen - 0.25, "O", [34, 48], [4, 4], [2.6, 2.3], hh(RIBS)),
    S(K.btbayyen - 0.25, K.wa23a - 0.35, "O", [48, 50], [4, 4], [2.2, 2.2], hh(HEAD + 0.02)),
    S(K.wa23a - 0.35, K.khasmak - 0.15, "O", [50, 46], [10, 12], [2.5, 2.5], hh(FEET + 0.05)),
    S(K.khasmak - 0.15, K.btirja3 - 0.1, "M", [-12, -4], [6, 6], [5, 5], hh(1.15), { up: 0.16 }),
    S(K.btirja3 - 0.1, n("D"), "O", [40, 46], [4, 3], [2.7, 1.9], hh(HEAD), { ease: "out" }),
  ],
  // the replay: from his liver side, the hook arriving, then the lift follows the pulse up
  E: [S(c("E"), K.ween + 0.1, "O", [26, 30], [3, 3], [1.95, 1.7], hh(RIBS + 0.02), { ease: "out", up: 0.1 }), S(K.ween + 0.1, n("E"), "O", [30, 32], [3, 3], [1.7, 1.7], hh(1.22), { up: 0.12 })],
  // next round: the chest; chest and jaw (the mouth); the feet of both; the ribs (the elbow); the head
  F: [
    S(c("F"), K.jawla - 0.1, "O", [40, 44], [4, 4], [2.0, 1.95], hh(1.32)),
    S(K.jawla - 0.1, K.rijleh - 0.2, "O", [44, 48], [3, 3], [1.95, 1.85], hh(1.42)),
    S(K.rijleh - 0.2, K.ko3o - 0.05, [0.1, 0.15], [4, 0], [12, 12], [4.0, 3.9], hh(FEET)),
    S(K.ko3o - 0.05, K.whon2 - 0.15, "O", [46, 52], [3, 3], [2.1, 2.0], hh(RIBS)),
    S(K.whon2 - 0.15, n("F"), "O", [50, 54], [3, 3], [2.1, 1.9], hh(HEAD), { ease: "out" }),
  ],
  // the reverse: up, down, (in) down, up; wide for «إنت اللي بتختار»
  G: [
    S(c("G"), K.birfa3 + 0.35, "O", [44, 48], [4, 4], [2.4, 2.3], hh(HEAD)),
    S(K.birfa3 + 0.35, K.wraso - 0.3, "O", [48, 52], [3, 3], [2.3, 2.2], hh(RIBS)),
    S(K.wraso - 0.3, K.whek, "O", [52, 54], [3, 3], [2.2, 2.2], hh(HEAD)),
    S(K.whek, n("G"), "M", [-12, -4], [7, 7], [5, 5], hh(1.15), { up: 0.16 }),
  ],
  // the names: the dark ring, empty, under the two cards
  H: [S(c("H"), n("H"), [0.1, 0], [10, 0], [12, 10], [6.5, 6.0], hh(1.0), { up: 0 })],
  // the re-enactment: both men; then the lift follows the hook from the head down to the liver
  I: [
    S(c("I"), K.hook - 0.1, "M", [-14, -6], [7, 6], [5, 5], hh(1.2), { up: 0.16 }),
    S(K.hook - 0.1, K.ta7t2, "O", [36, 30], [4, 4], [2.3, 2.1], [HEAD + 0.03, 1.32]),
    S(K.ta7t2, n("I"), "O", [30, 26], [3, 3], [2.1, 1.85], hh(RIBS), { ease: "out" }),
  ],
  X: [S(c("X"), n("X"), [0, 0], [0, 0], [10, 10], [6, 6], hh(1))],
  // one opens the other
  J: [
    S(c("J"), K.tdall - 0.3, "M", [-10, 0], [6, 6], [5, 5], hh(1.15), { up: 0.16 }),
    S(K.tdall - 0.3, K.ras7 - 0.3, "O", [46, 50], [4, 4], [2.3, 2.2], hh(RIBS)),
    S(K.ras7 - 0.3, K.jism6 - 0.35, "O", [50, 52], [4, 4], [2.2, 2.2], hh(HEAD)),
    S(K.jism6 - 0.35, n("J"), "O", [52, 54], [3, 3], [2.2, 2.2], hh(RIBS)),
  ],
  // the bag
  KB: [S(c("KB"), n("KB"), [0.0, 0], [-14, -2], [6, 4], [5.6, 6.3], [1.25, 1.2], { up: 0.06, sway: 0.25, ease: "out" })],
  // someone who guards
  L: [S(c("L"), n("L"), "M", [-16, -6], [6, 6], [5, 5], hh(1.15), { up: 0.16 })],
  // the app: the map floor under the phone
  P: [S(c("P"), n("P"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], { ease: "lin", sway: 0.05 })],
  // the end: frame 0's lens; on «تحت» the hook, then the lift UP to the open jaw
  Q: [S(c("Q"), K.ta7t4 + 0.45, "O", [56, 56], [3, 3], [1.76, 1.72], hh(RIBS + 0.02)), S(K.ta7t4 + 0.45, n("Q"), "O", [56, 55], [3, 3], [1.72, 1.7], hh(HEAD - 0.02))],
};
