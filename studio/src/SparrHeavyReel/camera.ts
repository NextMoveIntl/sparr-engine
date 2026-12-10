import { camAt as camAtBase, type Cam, type Focus, type Shot } from "../SparrFiveReel/camera";

/** A shot that may open on a hard cut instead of the house's soft move (fix round 2: F's third lens). */
export type HShot = Shot & { cut?: boolean };

/**
 * Same as SparrFiveReel's camAt, except a shot flagged `cut` starts on a hard cut: the shots before it
 * and from it on are blended only among themselves, so the lens never sweeps through the ring.
 */
export const camAt = (
  shots: HShot[],
  t: number,
  focus: (f: Focus, t: number) => [number, number],
  span?: (t: number) => number,
  blend = 0.9,
): Cam => {
  const k = shots.findIndex((s, i) => i > 0 && s.cut && t < s.a);
  const j = shots.map((s, i) => (i > 0 && s.cut && t >= s.a ? i : 0)).reduce((a, b) => Math.max(a, b), 0);
  const group = shots.slice(j, k < 0 ? shots.length : k);
  return camAtBase(group, t, focus, span, blend);
};
