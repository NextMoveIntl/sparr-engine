import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, poppins } from "../SparrTrailer/tokens";

/**
 * Structural backdrop — brutalist, not decorative: a drifting diagonal rule
 * field plus an oversized ghosted index numeral. Gives the flat typographic
 * scenes depth and parallax so nothing sits still on screen.
 */
export const Backdrop: React.FC<{
  index?: string;
  drift?: number;
  /**
   * Which edge the ghosted numeral hangs off. 1 = right (the original and
   * default behaviour for every existing reel), -1 = left, used by the flip
   * reel to mirror the whole composition when the UI turns RTL.
   */
  side?: 1 | -1;
}> = ({ index, drift = 1, side = 1 }) => {
  const frame = useCurrentFrame();
  const slide = (frame * 1.6 * drift) % 160;
  const numY = interpolate(frame, [0, 45], [40 * drift, -30 * drift], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {/* diagonal hairline field, drifting opposite the foreground text */}
      <div
        style={{
          position: "absolute",
          inset: -400,
          transform: `translateX(${slide}px)`,
          backgroundImage: `repeating-linear-gradient(115deg, ${C.wa(0.045)} 0px, ${C.wa(0.045)} 2px, transparent 2px, transparent 78px)`,
        }}
      />
      {/* red edge rails */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8, backgroundColor: C.ra(0.5) }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 8, backgroundColor: C.ra(0.5) }} />

      {index ? (
        <div
          style={{
            position: "absolute",
            ...(side === 1 ? { right: -60 } : { left: -60 }),
            top: 210,
            transform: `translateY(${numY}px)`,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 560,
            lineHeight: 1,
            letterSpacing: -30,
            color: "transparent",
            WebkitTextStroke: `3px ${C.wa(0.075)}`,
          }}
        >
          {index}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
