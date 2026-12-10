import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, poppins } from "../tokens";

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Red dot springs in
  const dotScale = spring({ frame: frame - 8, fps, config: { damping: 12, stiffness: 200, mass: 0.4 } });

  // Dot expands into ring
  const ringRadius = interpolate(frame, [20, 55], [0, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const ringOpacity = interpolate(frame, [20, 55], [0.8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Second ring — delayed
  const ring2Radius = interpolate(frame, [35, 70], [0, 180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const ring2Opacity = interpolate(frame, [35, 70], [0.4, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Ghost SPARR text
  const textOpacity = interpolate(frame, [50, 72, 82, 90], [0, 0.06, 0.06, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, alignItems: "center", justifyContent: "center" }}>
      {/* Rings */}
      <svg
        style={{ position: "absolute" }}
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
      >
        <circle
          cx={960}
          cy={540}
          r={ringRadius}
          fill="none"
          stroke={C.red}
          strokeWidth={2}
          opacity={ringOpacity}
        />
        <circle
          cx={960}
          cy={540}
          r={ring2Radius}
          fill="none"
          stroke={C.red}
          strokeWidth={1}
          opacity={ring2Opacity}
        />
      </svg>

      {/* Red dot */}
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: C.red,
          transform: `scale(${dotScale * (frame < 20 ? 1 : interpolate(frame, [20, 30], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))})`,
          boxShadow: `0 0 30px ${C.ra(0.8)}, 0 0 60px ${C.ra(0.4)}`,
          position: "absolute",
        }}
      />

      {/* Ghost wordmark */}
      <div
        style={{
          position: "absolute",
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 220,
          color: C.white,
          letterSpacing: -8,
          opacity: textOpacity,
          userSelect: "none",
        }}
      >
        SPARR
      </div>
    </AbsoluteFill>
  );
};
