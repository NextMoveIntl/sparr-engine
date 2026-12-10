import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, DA, DC, DE, DF, DG, DJ } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: the hero screen-right, his ropes at
 * the right of the ring). "M" keeps both men in a 9:16 frame whatever `r` says; "H"/"O" are the
 * one-man close shots. The three OVERHEAD shots (el 72+, r 16) are where the reel's point is
 * made: the straight line, the step off it, whose ground is whose.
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
const TOP = { up: 0.1, sway: 0.05 } as const;

export const SHOTS: Record<WorldId, Shot[]> = {
  // the hook in profile, creeping in; the lens walks back with the three steps; close on you
  // while he unloads; in on your face for «شو لو»; then straight up to show the line
  A: [
    S(-1.5, K.youHit - 0.2, "M", [-10, 2], [7, 6], [4.5, 4.1], [1.05, 1.1], [34, 34], { sway: 0.4 }),
    S(K.youHit - 0.2, K.youStep, "M", [2, 12], [6, 5], [4.0, 3.9], [1.1, 1.12], [34, 34], { sway: 0.45 }),
    S(K.youStep, K.after, "M", [12, 20], [5, 6], [3.9, 4.2], [1.12, 1.08]),
    S(K.after, DA.ropes + 0.3, "M", [20, 8], [6, 4], [4.2, 4.0], [1.08, 1.1], [34, 34], { sway: 0.5 }),
    S(DA.ropes + 0.3, DA.bell, "H", [8, -10], [4, 3], [4.6, 4.2], [1.22, 1.26], [34, 33], { dx: [0.3, 0.36], up: 0.06, sway: 0.8 }),
    S(DA.bell, DA.stop, "M", [-10, 6], [5, 6], [4.2, 4.4], [1.1, 1.05], [34, 34], { sway: 0.25 }),
    S(DA.stop, DA.lane - 0.25, "H", [-26, -46], [5, 4], [4.6, 3.9], [1.22, 1.3], [34, 31], { up: 0.04, sway: 0.15 }),
    S(DA.lane - 0.25, n("A"), [0, 0], [0, 0], [58, 63], [18, 17.5], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),
  ],
  // he presses; you give his line twice; then the lens lifts as you step off it, and goes right
  // up when you are out of his way
  C: [
    S(c("C"), K.three, "M", [-12, 0], [7, 6], [4.4, 4.2], [1.05, 1.1], [34, 34], { sway: 0.4 }),
    S(K.three, DC.one, "M", [0, 8], [6, 6], [4.2, 4.2], [1.1, 1.1]),
    S(DC.one, DC.oneBack, "M", [8, 16], [6, 8], [4.2, 4.4], [1.1, 1.08], [34, 34], { sway: 0.4 }),
    S(DC.oneBack, DC.chips[0], "M", [16, 8], [8, 16], [4.4, 5.2], [1.08, 1.0], [34, 34], { sway: 0.3 }),
    S(DC.chips[0], DC.over, "M", [8, -6], [16, 12], [5.2, 4.8], [1.0, 1.05], [34, 34], { sway: 0.25 }),
    S(DC.over, n("C"), [0, 0], [0, 0], [58, 63], [18, 17.5], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),
  ],
  // every step costs: level, in profile, then round to his side while he thinks about it
  D: [
    S(c("D"), K.asSoon, "M", [-6, 6], [6, 6], [4.3, 4.1], [1.08, 1.1], [34, 34], { sway: 0.4 }),
    S(K.asSoon, K.letThink, "M", [6, -8], [6, 5], [4.1, 4.0], [1.1, 1.12], [34, 34], { sway: 0.5 }),
    S(K.letThink, n("D"), "M", [-8, -24], [5, 6], [4.0, 4.2], [1.12, 1.1], [34, 34], { sway: 0.25 }),
  ],
  // on the ropes: tight and rough for the trade, round them for the clinch and the turn, out
  // with you to the middle, then up
  E: [
    S(c("E"), DE.warFrom, "M", [10, 2], [5, 5], [4.2, 4.0], [1.1, 1.12], [34, 34], { sway: 0.5 }),
    S(DE.warFrom, DE.clinch, "M", [2, -8], [5, 4], [4.0, 3.9], [1.12, 1.15], [34, 34], { sway: 0.8 }),
    S(DE.clinch, DE.turn + 0.15, "M", [-8, 2], [4, 38], [4.2, 4.6], [1.15, 0.92], [34, 34], { sway: 0.4, up: 0.08 }),
    S(DE.turn + 0.15, DE.exit, "M", [2, 10], [38, 44], [4.6, 4.6], [0.92, 0.9], [34, 34], { sway: 0.3, up: 0.08 }),
    S(DE.exit, DE.over, "M", [10, 22], [44, 16], [4.6, 5.0], [0.9, 1.0], [34, 34], { sway: 0.3 }),
    S(DE.over, n("E"), [0, 0], [0, 0], [58, 63], [18, 17.5], [0.3, 0.3], [34, 34], { ...TOP, ease: "out" }),
  ],
  // Mayweather v Hatton: the lens orbits while Hatton comes forward, settles for the tenth,
  // and goes low and still for the hook
  F: [
    S(c("F"), DF.cardOut, "M", [-16, -6], [6, 5], [4.4, 4.2], [1.08, 1.1], [34, 34], { sway: 0.3 }),
    S(DF.cardOut, DF.ten, "M", [-6, 8], [5, 10], [4.2, 4.6], [1.1, 1.05], [34, 34], { sway: 0.5 }),
    S(DF.ten, DF.pivot, "M", [8, 2], [10, 6], [4.6, 4.2], [1.05, 1.1], [34, 34], { sway: 0.5 }),
    S(DF.pivot, DF.land + 0.3, "M", [2, -4], [6, 3], [4.2, 3.9], [1.1, 1.18], [34, 33], { sway: 0.3, ease: "lin" }),
    S(DF.land + 0.3, n("F"), "M", [-4, -10], [3, 6], [3.9, 4.4], [1.18, 1.05], [33, 34], { sway: 0.2 }),
  ],
  // the idea, then the man who presses for real
  G: [
    S(c("G"), DG.x, "M", [-8, 4], [7, 6], [4.4, 4.2], [1.05, 1.1], [34, 34], { sway: 0.4 }),
    S(DG.x, K.butTo, "M", [4, 10], [6, 12], [4.2, 4.8], [1.1, 1.0], [34, 34], { sway: 0.3 }),
    S(K.butTo, n("G"), "M", [10, 0], [12, 6], [4.8, 4.2], [1.0, 1.1], [34, 34], { sway: 0.45 }),
  ],
  // the bag: pulling back as you step away from it, and it stays where it hangs
  H: [S(c("H"), n("H"), [0.3, 0], [-16, -4], [5, 4], [6.2, 7.6], [1.2, 1.15], [34, 34], { up: 0.1, sway: 0.2, ease: "out" })],
  // the app: the map floor under the phone
  I: [S(c("I"), n("I"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the one who always ends up there — and the way out
  J: [
    S(c("J"), DJ.clinch, "M", [10, 2], [5, 4], [4.2, 4.0], [1.1, 1.12], [34, 34], { sway: 0.7 }),
    S(DJ.clinch, DJ.turn + 0.15, "M", [2, 6], [4, 38], [4.0, 4.6], [1.12, 0.92], [34, 34], { sway: 0.4, up: 0.08 }),
    S(DJ.turn + 0.15, DJ.exit, "M", [6, 12], [38, 44], [4.6, 4.6], [0.92, 0.9], [34, 34], { sway: 0.3, up: 0.08 }),
    S(DJ.exit, DJ.endIn, "M", [12, 18], [44, 14], [4.6, 4.8], [0.9, 1.02], [34, 34], { sway: 0.3 }),
    S(DJ.endIn, n("J"), "M", [18, 24], [14, 12], [4.8, 5.0], [1.02, 1.0], [34, 34], { sway: 0.2 }),
  ],
};
