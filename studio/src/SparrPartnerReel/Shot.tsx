import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C } from "./tokens";
import type { Shot as ShotType } from "./edl";

/**
 * One graded clip on screen.
 *
 * The source files are rendered at 1350x2400 (125% of the canvas) by the colorist
 * pass, so every drift/punch value below stays a DOWNSCALE of the source and the
 * frame never goes soft. Max usable scale is 1.25; nothing here exceeds 1.09.
 */
export const Shot: React.FC<{ shot: ShotType; dir?: string }> = ({
  shot,
  // Which public/ folder the graded clips live in. Defaults to this reel's own
  // so nothing about SparrPartnerReel changes; SparrBraveReel passes its own and
  // therefore inherits this component's motion contract exactly rather than
  // owning a second copy of it that can drift.
  dir = "reel-ar",
}) => {
  const frame = useCurrentFrame();
  const { len, drift, pan = 0, trim = 0 } = shot;

  // Slow continuous push across the whole shot — linear, no easing. An eased
  // drift decelerates visibly and reads as an effect; a linear one reads as a
  // camera on a slider, which is the whole point.
  const base = interpolate(frame, [0, len], drift, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Entry punch: 8 frames of settle on top of the drift, so the cut LANDS.
  const punch = interpolate(frame, [0, 8], [1.035, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const x = interpolate(frame, [0, len], [0, pan], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Two-frame shutter on the outgoing edge. This is NOT a fade — the brand rule
  // is hard cuts only. It is the motion smear a real shutter leaves between two
  // frames, and it stops back-to-back hard cuts from feeling like a slideshow.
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
          src={staticFile(`${dir}/clips/${shot.src}.mp4`)}
          startFrom={Math.round(trim * 30)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          muted
        />
      </AbsoluteFill>

      {/*
        Legibility scrim. Identical on every single shot — same gradient, same
        stops, no per-shot tuning. Consistency across cuts is what separates a
        graded piece from ten stock clips in a row, and it is the same argument
        the Visual System makes about margins on the grid.
      */}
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
    </AbsoluteFill>
  );
};
