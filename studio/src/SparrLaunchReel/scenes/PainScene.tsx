import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash, usePunchScale } from "./Impact";

const Line: React.FC<{
  text: string;
  color?: string;
  startFrame: number;
  size?: number;
}> = ({ text, color = C.white, startFrame, size = 66 }) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [startFrame, startFrame + 10], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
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
        textTransform: "uppercase",
      }}
    >
      {text}
    </div>
  );
};

// Names the actual friction — a bloated group chat, not a vague "coordination
// problem" — then gets out fast. Hard cut in, hard cut out.
export const PainScene: React.FC = () => {
  const scale = usePunchScale(1.08, 8);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "0 110px",
        transform: `scale(${scale})`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <Line text="Your gym chat" startFrame={4} />
        <Line text="has 200 people." startFrame={22} size={48} color={C.gray} />
        <Line text="Zero sparring partners." startFrame={42} color={C.red} />
      </div>
      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};
