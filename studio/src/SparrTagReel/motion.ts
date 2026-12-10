import { Easing, interpolate, random, useCurrentFrame } from "remotion";

// Motion primitives for the tag reel. Everything here is deterministic
// (remotion's `random`, never Math.random) so renders stay frame-identical.

/**
 * Handheld camera shake that decays to zero. Fired on every hard cut so each
 * scene lands like a hit rather than simply appearing.
 */
export const useShake = (intensity: number, decayFrames: number, seed = "a") => {
  const frame = useCurrentFrame();
  const decay = interpolate(frame, [0, decayFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const x = (random(`${seed}x${frame}`) - 0.5) * 2 * intensity * decay;
  const y = (random(`${seed}y${frame}`) - 0.5) * 2 * intensity * decay;
  const rotate = (random(`${seed}r${frame}`) - 0.5) * 0.8 * decay;
  return { x, y, rotate };
};

/**
 * Whip-pan entry: the frame flies in off-axis with directional blur that
 * resolves as it settles. `dir` is -1 (from left) or 1 (from right).
 */
export const useWhipIn = (dir: -1 | 1, frames = 8, distance = 1150) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, frames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return { x: (1 - p) * distance * dir, blur: (1 - p) * 30 };
};

/**
 * Snap zoom that overshoots then settles — the "punch". Distinct from the
 * launch reel's version in that it also drifts slowly for the whole scene,
 * so no frame is ever fully static.
 */
export const usePunchDrift = (overshoot: number, settle: number, drift: number, total: number) => {
  const frame = useCurrentFrame();
  const punch = interpolate(frame, [0, settle], [overshoot, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const creep = interpolate(frame, [settle, total], [0, drift], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.linear,
  });
  return punch + creep;
};

/**
 * Chromatic-split offset for the first few frames of a cut. Sparr red only —
 * a cyan/magenta split would break the monochrome+red palette rule.
 */
export const useSplit = (frames = 7, maxOffset = 16) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, frames], [maxOffset, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
};

/** Staggered per-word reveal timing. */
export const wordDelay = (i: number, step = 3, base = 2) => base + i * step;
