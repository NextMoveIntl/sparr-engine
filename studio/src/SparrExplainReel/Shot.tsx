import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import { Vignette } from "../SparrHowReel/Grain";
import type { Shot as ShotType } from "./edl";

/**
 * One graded live clip.
 *
 * Deliberately a copy of SparrPartnerReel/Shot rather than an import: that file
 * hardcodes `reel-ar/clips/`, and SparrPartnerReel is a shipped, posted reel.
 * Parameterising it would mean editing a composition that is already public.
 *
 * Sources are graded to 1350x2400 (125% of canvas) so every drift value stays a
 * DOWNSCALE and no frame goes soft. Ceiling is 1.25; nothing here exceeds 1.08.
 */
export const Shot: React.FC<{ shot: ShotType }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { len, drift, pan = 0, trim = 0 } = shot;

  // Linear, never eased — an eased drift decelerates visibly and reads as an
  // effect; a linear one reads as a camera on a slider.
  const base = interpolate(frame, [0, len], drift, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 8 frames of settle on the entry, so the cut lands instead of appearing.
  const punch = interpolate(frame, [0, 8], [1.035, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const x = interpolate(frame, [0, len], [0, pan], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Two-frame shutter on the outgoing edge. Not a fade — hard cuts are the rule.
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${base * punch}) translateX(${x}px)`,
          filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined,
        }}
      >
        <OffthreadVideo
          src={staticFile(`reel-explain/clips/${shot.src}.mp4`)}
          startFrom={Math.round(trim * 30)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          muted
        />
      </AbsoluteFill>

      {/* Identical scrim on every live shot — same gradient, same stops, no
          per-shot tuning. Consistency across cuts is what separates a graded
          piece from three stock clips in a row. */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(to top, ${C.ia(0.9)} 0%, ${C.ia(
            0.68,
          )} 22%, ${C.ia(0.12)} 52%, transparent 72%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(to bottom, ${C.ia(0.45)} 0%, transparent 24%)`,
        }}
      />
      {/* The vignette belongs to the dark scenes, not to the whole reel — over
          a bone product page it turns the paper grey at the edges. */}
      <Vignette />
    </AbsoluteFill>
  );
};
