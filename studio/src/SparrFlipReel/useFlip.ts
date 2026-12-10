import { Easing, interpolate, useCurrentFrame } from "remotion";

/**
 * The reel's whole idea in one hook: a 180° Y-axis rotation with almost all of
 * its travel crammed into the middle third, so the phone *snaps* rather than
 * turns. Everything else (blur, the layout mirror, the flash) is derived from
 * the same angle, which is what makes the cut read as a single event instead of
 * three effects that happen to overlap.
 */
export const useFlip = (start: number, duration: number) => {
  const frame = useCurrentFrame();

  // Slow ends, violent middle. A plain inOut cubic still reads as a "turn";
  // this bezier is what makes it land like a hit.
  const t = interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.85, 0, 0.12, 1),
  });

  const angle = t * 180;
  const rad = (angle * Math.PI) / 180;

  /** 0 → 1 → 0, peaking exactly at the 90° edge-on crossing. */
  const speed = Math.sin(rad);

  return {
    angle,
    speed,
    /** true once the back (Arabic) face is the one pointing at camera */
    flipped: angle > 90,
    /** -1 before the flip, 1 after — drives the mirrored layout */
    side: (angle > 90 ? 1 : -1) as -1 | 1,
    /** has the flip finished settling */
    settled: t >= 1,
    t,
  };
};
