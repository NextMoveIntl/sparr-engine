import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, DA, DB, DC, DD, DE, DJ } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: the hero screen-right, his jab arm
 * the near one). A two-number focus is a fixed point between the men, so `r` is what it says
 * (the "M" focus would pull back to ~6.7 m to hold both whole bodies; the tape needs to be read,
 * so most shots here sit at 3.5 to 5 m). The frozen beats are slow ORBITS: the men stop, the
 * lens does not. Mistake one is read from above, where a shoulder line is a line.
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
): Shot => ({ a, b, f, az, el, r, h, fov, up: 0.08, sway: 0.35, ...extra });

const c = (w: WorldId) => T.CUTS.find(([, id]) => id === w)![0];
const n = (w: WorldId) => {
  const i = T.CUTS.findIndex(([, id]) => id === w);
  return T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
};
const mid = (w: WorldId): [number, number] => {
  const s = T.sceneOf(w);
  const p = s.p!.pos();
  const a = s.a ? s.a.pos() : p;
  return [(p[0] + a[0]) / 2, (p[1] + a[1]) / 2];
};
/** the middle of each two-man world as it STARTS (the men move little in this reel) */
const MA: [number, number] = [0, 0];
const MB: [number, number] = T.B_MID;
const [BX, BZ] = T.B_MID;
const MC: [number, number] = [0.03, -0.1];
const MD: [number, number] = [0.1, 0.1];
const ME: [number, number] = [0.05, -0.2];
const MF: [number, number] = [0.04, 0];
const MJ: [number, number] = [0.05, 0];
void mid;

export const SHOTS: Record<WorldId, Shot[]> = {
  // frame 0 in profile, the jab out and short. The room stops on the second one and the lens
  // goes round to the jab side and in, onto the tape and the gap. Then back out for the boxes.
  A: [
    S(-1.5, K.hand - 0.1, MA, [-8, -3], [5, 5], [4.9, 4.7], [1.08, 1.08], [34, 34], { sway: 0.4, up: 0 }),
    S(K.hand - 0.1, DA.unfreeze + 0.1, [0.1, 0], [-3, 22], [5, 8], [4.7, 3.9], [1.08, 1.3], [34, 34], { sway: 0.15, ease: "out", up: 0.03 }),
    S(DA.unfreeze + 0.1, n("A"), MA, [22, 6], [8, 6], [3.9, 5.0], [1.3, 1.08], [34, 34], { sway: 0.4 }),
  ],
  // first: profile for the jab that is short; up over them for the chest and the shoulder;
  // down to the arm for the measure (frozen, orbiting); up again for the turn; and the proof
  B: [
    S(c("B"), DB.bar - 0.15, MB, [-6, 2], [6, 6], [4.9, 4.7], [1.08, 1.1], [34, 34], { sway: 0.4 }),
    // over them, looking into the far corner: two runs of rope, the post and the canvas edge behind the men
    S(DB.bar - 0.15, K.thus - 0.25, MB, [19, 25], [54, 57], [6.0, 5.7], [0.9, 0.9], [34, 34], { sway: 0.1, up: 0.06 }),
    S(K.thus - 0.25, DB.unfreeze + 0.1, [BX + 0.1, BZ], [-4, 18], [5, 8], [4.6, 3.9], [1.2, 1.3], [34, 34], { sway: 0.15, ease: "out", up: 0.04 }),
    S(DB.unfreeze + 0.1, K.same - 0.12, MB, [26, 18], [55, 57], [5.9, 5.6], [0.9, 0.9], [34, 34], { sway: 0.1, up: 0.06 }),
    S(K.same - 0.12, n("B"), [BX + 0.07, BZ], [-6, 14], [5, 7], [4.4, 3.9], [1.25, 1.3], [34, 34], { sway: 0.15, ease: "out", up: 0.04 }),
  ],
  // second: profile, so the path of the glove is a drawing; in on your open face; rough for his
  // right hand; out again for the line
  C: [
    S(c("C"), K.what, MC, [-5, 5], [5, 5], [4.6, 4.3], [1.15, 1.2], [34, 34], { sway: 0.4 }),
    S(K.what, K.opp3, [0.16, -0.1], [5, 16], [5, 6], [4.3, 3.6], [1.2, 1.3], [34, 34], { sway: 0.3 }),
    S(K.opp3, DC.cross + 0.5, [0.1, -0.1], [16, 2], [6, 4], [3.6, 4.0], [1.3, 1.28], [34, 34], { sway: 0.7 }),
    // he has knocked you a step back, and followed: the middle of the two of them has moved
    S(DC.cross + 0.5, n("C"), [0.25, -0.1], [2, -8], [4, 6], [4.0, 4.5], [1.28, 1.2], [34, 34], { sway: 0.4 }),
  ],
  // third: low and wide, the feet in the frame the whole way
  D: [
    // the canvas line sits just under the captions, so the feet, the pins and the arrow are in the clear
    S(c("D"), K.either, MD, [-8, 0], [4, 6], [6.2, 6.0], [1.07, 1.07], [34, 34], { sway: 0.35, up: 0 }),
    S(K.either, K.or - 0.1, MD, [0, 10], [6, 6], [6.0, 6.0], [1.07, 1.07], [34, 34], { sway: 0.5, up: 0 }),
    S(K.or - 0.1, K.move - 0.1, MD, [10, 16], [6, 6], [6.0, 5.1], [1.07, 1.2], [34, 34], { sway: 0.3, up: 0.02 }),
    S(K.move - 0.1, K.theHand - 0.1, MD, [-10, -2], [9, 8], [6.2, 6.0], [1.07, 1.07], [34, 34], { sway: 0.35, up: 0 }),
    S(K.theHand - 0.1, n("D"), MD, [-2, 9], [8, 6], [6.0, 5.6], [1.07, 1.07], [34, 34], { sway: 0.25, up: 0, ease: "lin" }),
  ],
  // Golovkin: the men low in the frame under the card, then the count, then in on the jab
  E: [
    S(c("E"), DE.cardOut, ME, [-16, -6], [5, 5], [5.6, 5.3], [1.62, 1.55], [34, 34], { sway: 0.3, up: 0 }),
    S(DE.cardOut, DE.barIn, ME, [-6, 8], [5, 7], [5.3, 4.9], [1.55, 1.3], [34, 34], { sway: 0.5, up: 0.02 }),
    S(DE.barIn, n("E"), ME, [8, 20], [7, 6], [4.9, 4.2], [1.3, 1.35], [34, 34], { sway: 0.35, up: 0.02 }),
  ],
  // the idea: level, then round to the side his right hand travels on
  F: [
    S(c("F"), K.butIt, MF, [-8, 0], [6, 6], [4.9, 4.7], [1.1, 1.12], [34, 34], { sway: 0.4 }),
    S(K.butIt, n("F"), MF, [0, 12], [6, 5], [4.7, 4.3], [1.12, 1.2], [34, 34], { sway: 0.7 }),
  ],
  // the bag: wide enough for the chains, drifting, while it swings and stays
  G: [S(c("G"), n("G"), [0.0, 0], [-12, -2], [5, 4], [5.7, 6.2], [1.25, 1.2], [34, 34], { up: 0.06, sway: 0.25, ease: "out" })],
  // a man: from over your lead shoulder and a little above, so his step off the line is a step
  // across the frame and your jab is seen going where he stood
  M: [S(c("M"), n("M"), [0.05, 0.25], [34, 46], [24, 28], [6.0, 5.6], [1.0, 1.0], [34, 34], { sway: 0.5, up: 0.06 })],
  // the app: the map floor under the phone
  H: [S(c("H"), n("H"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the round of jabs; then frame 0's shot again, and in as it arrives
  J: [
    S(c("J"), K.send - 0.1, MJ, [12, 2], [6, 6], [5.3, 5.0], [1.08, 1.1], [34, 34], { sway: 0.5 }),
    S(K.send - 0.1, DJ.answer - 0.2, [-0.1, 0], [-8, -4], [5, 5], [4.9, 4.7], [1.08, 1.08], [34, 34], { sway: 0.4, up: 0 }),
    S(DJ.answer - 0.2, n("J"), [-0.1, 0], [-4, 4], [5, 6], [4.7, 4.3], [1.08, 1.12], [34, 34], { sway: 0.3, up: 0 }),
  ],
};
void DD;
