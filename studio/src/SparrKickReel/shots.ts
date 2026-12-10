import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, DC, DD, DS2, DT2, DU2, DF, DJ } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z: profile, the boxer screen-right, and the
 * kicker's kicking leg the near one. Positive az goes round behind the boxer (the kicker seen from
 * the front), negative behind the kicker. Shots inside a world blend; worlds cut.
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
): Shot => ({ a, b, f, az, el, r, h, fov, up: 0.06, sway: 0.35, ...extra });

const c = (w: WorldId) => T.spans(w)[0];
const n = (w: WorldId) => T.spans(w)[1];

export const SHOTS: Record<WorldId, Shot[]> = {
  // above the line: close on the two boxers' hands and heads (a 1080×960 frame); then the whole
  // frame as he walks his partner back
  A: [
    S(-1.5, T.SPLIT_END, "M", [-44, -36], [5, 5], [3.2, 3.0], [1.36, 1.38], [34, 34], { up: 0, sway: 0.4 }),
    S(T.SPLIT_END, n("A"), "M", [-10, 12], [5, 6], [5.0, 4.6], [1.1, 1.12], [34, 34], { sway: 0.45 }),
  ],
  // under the line: close on the legs, from the boxer's side, the kicking leg coming at the lens
  Z: [S(-1.5, T.SPLIT_END, "M", [20, 27], [7, 8], [3.15, 2.95], [0.6, 0.6], [34, 34], { up: 0, sway: 0.4 })],
  // the floor turns over (wide and a little high, so the tiles are seen); in for the first shin;
  // slowed: in on the thigh; then the man on one leg
  C: [
    S(c("C"), K.firstAs - 0.15, "M", [-10, 2], [17, 11], [6.5, 5.9], [0.8, 0.9], [34, 34], { sway: 0.3, up: 0.04 }),
    S(K.firstAs - 0.15, K.same - 0.2, "M", [8, 16], [7, 6], [5.2, 4.7], [1.0, 1.0], [34, 34], { sway: 0.45 }),
    S(K.same - 0.2, K.after - 0.1, "M", [14, 26], [8, 10], [3.3, 2.7], [0.66, 0.6], [34, 34], { sway: 0.15, ease: "out", up: -0.04 }),
    S(K.after - 0.1, n("C"), "M", [-10, -2], [6, 5], [5.1, 4.6], [0.98, 0.95], [34, 34], { sway: 0.4 }),
  ],
  // the turn: up and round the two of them, the arc in the air; down again for the three boxes
  D: [
    S(c("D"), DD.sendIn - 0.1, "M", [-22, 20], [24, 30], [6.2, 5.8], [0.75, 0.8], [34, 34], { sway: 0.15, up: 0.04, ease: "out" }),
    S(DD.sendIn - 0.1, DD.boxes - 0.2, "M", [20, 12], [30, 16], [5.8, 5.3], [0.8, 0.95], [34, 34], { sway: 0.2, up: 0.04 }),
    S(DD.boxes - 0.2, n("D"), "M", [12, -8], [10, 6], [5.2, 4.7], [1.0, 1.02], [34, 34], { sway: 0.4 }),
  ],
  // the stance on the boxing floor: the floor turning back, then high on his side for the two feet
  S1: [
    S(c("S1"), K.youStand - 0.3, "M", [10, 0], [18, 12], [6.0, 5.4], [0.85, 0.95], [34, 34], { sway: 0.3, up: 0.04 }),
    S(K.youStand - 0.3, n("S1"), "M", [-18, -28], [22, 26], [5.6, 5.3], [0.56, 0.54], [34, 34], { sway: 0.25, up: 0.04 }),
  ],
  // the same stance on the mats; his feet; then high for the two reaches
  S2: [
    S(c("S2"), DS2.hisFeet - 0.35, "M", [-20, 6], [20, 10], [5.8, 5.0], [0.82, 0.95], [34, 34], { sway: 0.35, up: 0.04 }),
    S(DS2.hisFeet - 0.35, DS2.legRing - 0.4, "M", [22, 34], [22, 18], [5.5, 5.1], [0.8, 0.82], [34, 34], { sway: 0.25, up: 0.04 }),
    S(DS2.legRing - 0.4, n("S2"), "M", [8, -6], [50, 56], [7.0, 6.8], [0.5, 0.48], [34, 34], { sway: 0.12, up: 0.04, ease: "out" }),
  ],
  // the distance, boxing: profile, so the gap in front of the face is read
  T1: [
    S(c("T1"), K.likes - 0.1, "M", [8, 0], [16, 8], [5.8, 5.0], [0.9, 1.1], [34, 34], { sway: 0.3, up: 0.04 }),
    S(K.likes - 0.1, n("T1"), "M", [0, -8], [6, 6], [4.8, 4.5], [1.18, 1.2], [34, 34], { sway: 0.35, up: 0.03 }),
  ],
  // the same spot on the mats; a little higher for far and near; overhead for the leg's ground
  T2: [
    S(c("T2"), DT2.out - 0.25, "M", [-10, 12], [16, 8], [5.6, 4.9], [0.9, 1.0], [34, 34], { sway: 0.4, up: 0.04 }),
    S(DT2.out - 0.25, DT2.band - 0.15, "M", [12, 4], [14, 18], [6.1, 5.8], [0.95, 0.9], [34, 34], { sway: 0.3, up: 0.04 }),
    S(DT2.band - 0.15, n("T2"), "M", [4, -6], [58, 64], [7.2, 7.0], [0.45, 0.42], [34, 34], { sway: 0.1, up: 0.04, ease: "out" }),
  ],
  // the head, boxing: profile, the punch over the lowered head
  U1: [
    S(c("U1"), K.boxer3 - 0.1, "M", [10, 2], [16, 8], [5.8, 5.0], [0.9, 1.1], [34, 34], { sway: 0.3, up: 0.04 }),
    S(K.boxer3 - 0.1, n("U1"), "M", [2, -10], [6, 6], [4.7, 4.3], [1.2, 1.22], [34, 34], { sway: 0.35, up: 0.03 }),
  ],
  // the head on the mats: slowed, round to the boxer's side as the shin comes; then level for the guard
  U2: [
    S(c("U2"), DU2.arc - 0.1, "M", [-8, 10], [15, 8], [5.6, 4.9], [0.95, 1.08], [34, 34], { sway: 0.4, up: 0.04 }),
    S(DU2.arc - 0.1, DU2.up - 0.05, "M", [10, 26], [8, 11], [4.7, 4.0], [1.08, 1.12], [34, 34], { sway: 0.12, up: 0.03, ease: "out" }),
    S(DU2.up - 0.05, n("U2"), "M", [12, 2], [7, 6], [4.9, 4.6], [1.2, 1.22], [34, 34], { sway: 0.35, up: 0.03 }),
  ],
  // Klitschko: from the other man's side, so the man who kicks and then boxes faces the lens
  F: [
    S(c("F"), DF.flip - 0.15, "M", [18, 8], [10, 8], [5.5, 5.1], [1.0, 1.0], [34, 34], { sway: 0.3, up: 0.03 }),
    S(DF.flip - 0.15, n("F"), "M", [8, -8], [15, 8], [5.6, 5.0], [0.95, 1.08], [34, 34], { sway: 0.3, up: 0.03 }),
  ],
  // both floors in one frame: high enough to read the seam; in for the shin; round for the hands
  G: [
    S(c("G"), K.if2 - 0.1, "M", [-4, 4], [26, 20], [6.3, 5.9], [0.75, 0.82], [34, 34], { sway: 0.25, up: 0.04 }),
    S(K.if2 - 0.1, K.andIf - 0.1, "M", [6, 14], [9, 7], [5.1, 4.7], [1.0, 1.0], [34, 34], { sway: 0.4 }),
    S(K.andIf - 0.1, n("G"), "M", [-10, -20], [7, 7], [4.9, 4.4], [1.15, 1.18], [34, 34], { sway: 0.4, up: 0.03 }),
  ],
  // the bag
  H: [S(c("H"), n("H"), [0.0, 0], [-14, -2], [6, 4], [5.6, 6.3], [1.25, 1.2], [34, 34], { up: 0.06, sway: 0.25, ease: "out" })],
  // the app: the map floor under the phone
  P: [S(c("P"), n("P"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the end: both floors, the check and the jab
  J: [
    S(c("J"), K.tryIt - 0.1, "M", [-6, 2], [22, 16], [6.0, 5.6], [0.8, 0.9], [34, 34], { sway: 0.3, up: 0.04 }),
    S(K.tryIt - 0.1, n("J"), "M", [4, 14], [10, 7], [5.2, 4.6], [0.98, 1.0], [34, 34], { sway: 0.3, up: 0.02 }),
  ],
};
void DC;
void DJ;
