import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, poppins } from "../tokens";

const Line: React.FC<{
  text: string;
  color?: string;
  startFrame: number;
  size?: number;
}> = ({ text, color = C.white, startFrame, size = 72 }) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [startFrame, startFrame + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.ease),
  });
  const y = interpolate(frame, [startFrame, startFrame + 18], [28, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        fontFamily: poppins,
        fontWeight: 900,
        fontSize: size,
        color,
        letterSpacing: -2,
        lineHeight: 1.1,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {text}
    </div>
  );
};

export const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();

  const fadeOut = interpolate(frame, [210, 240], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "0 140px",
        opacity: fadeOut,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Line text="You want to train." startFrame={15} />
        <Line text="But finding the right people..." startFrame={65} size={52} color={C.gray} />
        <Line text="is the problem." startFrame={120} color={C.red} />
      </div>
    </AbsoluteFill>
  );
};
