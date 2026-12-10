import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, DA, DB, DC, DD, DE, DF, DG, DJ, CLOCK } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: the hero screen-right). The clock lies
 * on the canvas in front of the men (z = +0.95), so a shot that must read it looks DOWN at the
 * canvas (el 30 to 75°) with its focus between the men and the clock. A two-number focus is a fixed
 * point, so `r` is what it says.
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
/** the middle of a two-man world as it starts */
const mid = (w: WorldId, dz = 0): [number, number] => {
  const s = T.sceneOf(w);
  const p = s.p!.pos();
  const a = s.a ? s.a.pos() : p;
  return [(p[0] + a[0]) / 2, (p[1] + a[1]) / 2 + dz];
};
/** between the men and the clock: what an elevated shot centres on */
const toClock = (w: WorldId, k = 0.5, dx = 0): [number, number] => {
  const m = mid(w, CLOCK.z * k);
  return [m[0] + dx, m[1]];
};

export const SHOTS: Record<WorldId, Shot[]> = {
  // frame 0 in profile, his jab in the air. «بترفعها…»: slowed, the lens goes in round his side
  // as the right travels. Then back out for the three boxes.
  A: [
    S(-1.5, K.lift - 0.25, mid("A"), [-8, -3], [5, 5], [4.9, 4.6], [1.08, 1.1], [34, 34], { sway: 0.45, up: 0 }),
    S(K.lift - 0.25, DA.guardUp + 0.7, "M", [-6, -20], [5, 6], [4.6, 4.0], [1.15, 1.28], [34, 34], { sway: 0.2, ease: "out", up: 0.03 }),
    S(DA.guardUp + 0.7, n("A"), "M", [8, 2], [6, 5], [4.6, 5.4], [1.22, 1.1], [34, 34], { sway: 0.45 }),
  ],
  // the turn: up and over, looking down on the clock; the race slowed under the lens. On
  // «وإنت عم تعطيه» it goes overhead.
  B: [
    S(c("B"), DB.turn - 0.1, toClock("B", 0.45), [-4, 6], [30, 35], [7.2, 6.8], [0.75, 0.7], [34, 34], { sway: 0.2, up: 0.04, ease: "out" }),
    S(DB.turn - 0.1, n("B"), toClock("B", 0.45), [6, 0], [62, 72], [6.9, 7.2], [0.5, 0.45], [34, 34], { sway: 0.1, up: 0.04, ease: "out" }),
  ],
  // first: from high, the ring of his reach on the canvas and the clock in front. In close on the
  // jammed hand, then high again.
  C: [
    S(c("C"), DC.inStep - 0.4, toClock("C", 0.4, 0.15), [0, -10], [62, 56], [7.4, 7.1], [0.5, 0.55], [34, 34], { sway: 0.15, up: 0.04 }),
    S(DC.inStep - 0.4, DC.backIn - 0.1, toClock("C", 0.4, 0.15), [-10, 6], [56, 50], [7.1, 6.9], [0.55, 0.6], [34, 34], { sway: 0.2, up: 0.04 }),
    S(DC.backIn - 0.1, n("C"), toClock("C", 0.75, 0.1), [8, 18], [42, 38], [6.4, 6.1], [0.6, 0.65], [34, 34], { sway: 0.3, up: 0.04, ease: "out" }),
  ],
  // second: the ring round your head. In profile while the head stays and the right comes over;
  // then over his shoulder, where a head that moves moves across the frame.
  D: [
    S(c("D"), K.move - 0.15, [mid("D")[0] + 0.14, mid("D")[1]], [-6, -16], [6, 7], [4.5, 4.0], [1.3, 1.38], [34, 34], { sway: 0.35, up: 0.02 }),
    // fix round 1: three-quarters front of YOU (his side of the ring), the two men on a diagonal, so a
    // head that leaves the line is seen to leave it and his glove goes through the empty sight
    S(K.move - 0.15, K.becauseF, [0.12, -0.05], [-34, -40], [9, 10], [4.4, 4.1], [1.36, 1.38], [34, 34], { sway: 0.3, up: 0.02 }),
    S(K.becauseF, n("D"), [0.14, -0.05], [-38, -34], [11, 10], [4.0, 3.7], [1.4, 1.42], [34, 34], { sway: 0.15, ease: "out", up: 0.02 }),
  ],
  // third: the body shot in profile; down at his feet; up for the liver and the belly; then up
  // over the clock for the late rounds
  E: [
    S(c("E"), K.hisSpeed - 0.1, mid("E"), [-8, 2], [6, 6], [4.4, 4.2], [1.05, 1.05], [34, 34], { sway: 0.4, up: 0.02 }),
    S(K.hisSpeed - 0.1, K.everyP - 0.1, [mid("E")[0] - 0.2, 0.05], [-20, -12], [3, 4], [4.9, 4.6], [0.85, 0.85], [34, 34], { sway: 0.3, up: 0.04 }),
    S(K.everyP - 0.1, DE.riseAt, mid("E"), [8, 16], [7, 6], [4.2, 3.8], [1.0, 1.0], [34, 34], { sway: 0.4, up: 0.02 }),
    S(DE.riseAt, n("E"), toClock("E", 0.56), [-6, 4], [32, 36], [7.0, 6.7], [0.75, 0.7], [34, 34], { sway: 0.2, up: 0.04, ease: "out" }),
  ],
  // Mayweather v Judah: from above with the clock counting the rounds; down to the side for the
  // fifth; up again to twelve
  F: [
    S(c("F"), DF.fifth - 0.1, toClock("F", 0.45), [-10, 2], [30, 33], [7.4, 7.0], [0.8, 0.75], [34, 34], { sway: 0.25, up: 0.04 }),
    S(DF.fifth - 0.1, DF.toTwelve[0] - 0.05, mid("F"), [6, 14], [7, 6], [5.7, 5.2], [1.12, 1.15], [34, 34], { sway: 0.45, up: 0.02 }),
    S(DF.toTwelve[0] - 0.05, n("F"), toClock("F", 0.45), [4, -6], [32, 36], [7.0, 6.7], [0.75, 0.7], [34, 34], { sway: 0.2, up: 0.04, ease: "out" }),
  ],
  // the idea: level for «مش إنك تسبقه», then up over the clock as he steps onto the chest
  G: [
    S(c("G"), K.idea2 - 0.1, mid("G"), [-6, 4], [6, 6], [4.8, 4.5], [1.1, 1.12], [34, 34], { sway: 0.4 }),
    S(K.idea2 - 0.1, n("G"), toClock("G", 0.45), [6, -4], [32, 36], [7.0, 6.7], [0.75, 0.7], [34, 34], { sway: 0.2, up: 0.04, ease: "out" }),
  ],
  // the bag
  H: [S(c("H"), n("H"), [0.0, 0], [-12, -2], [5, 4], [5.7, 6.2], [1.25, 1.2], [34, 34], { up: 0.06, sway: 0.25, ease: "out" })],
  // a man: over your lead shoulder and a little above
  M: [S(c("M"), n("M"), [0.05, 0.2], [30, 42], [16, 20], [5.4, 5.0], [1.05, 1.05], [34, 34], { sway: 0.5, up: 0.06 })],
  // the app: the map floor under the phone
  P: [S(c("P"), n("P"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the send line over frame 0's shot; then in on the answer
  J: [
    S(c("J"), K.send - 0.1, mid("J"), [12, 4], [6, 6], [5.2, 5.0], [1.08, 1.1], [34, 34], { sway: 0.5 }),
    S(K.send - 0.1, DJ.inStep - 0.1, mid("J"), [-8, -4], [5, 5], [4.9, 4.7], [1.08, 1.08], [34, 34], { sway: 0.4, up: 0 }),
    S(DJ.inStep - 0.1, n("J"), [0.05, 0], [-4, 6], [5, 7], [4.6, 4.2], [1.08, 1.12], [34, 34], { sway: 0.3, up: 0 }),
  ],
};
void DD;
void DG;
