import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, poppins } from "../tokens";

const PainLine: React.FC<{
  text: string;
  color: string;
  size: number;
  enterFrame: number;
  exitFrame?: number;
}> = ({ text, color, size, enterFrame, exitFrame }) => {
  const frame = useCurrentFrame();
  const isExiting = exitFrame !== undefined && frame >= exitFrame;

  const y = isExiting
    ? interpolate(frame, [exitFrame!, exitFrame! + 8], [0, -65], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.cubic),
      })
    : interpolate(frame, [enterFrame, enterFrame + 9], [70, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.back(1.5)),
      });

  const opacity = isExiting
    ? interpolate(frame, [exitFrame!, exitFrame! + 8], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(frame, [enterFrame, enterFrame + 7], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingLeft: 120,
        paddingRight: 120,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: size,
          color,
          letterSpacing: -2,
          lineHeight: 1.08,
          textAlign: "center",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const PainScene: React.FC = () => {
  const frame = useCurrentFrame();

  const bgOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, opacity: bgOpacity }}>
      <PainLine
        text="You've been looking."
        color={C.white}
        size={82}
        enterFrame={8}
        exitFrame={55}
      />
      <PainLine
        text="WhatsApp groups. Empty gyms."
        color={C.steel}
        size={66}
        enterFrame={52}
        exitFrame={105}
      />
      <PainLine
        text="Wrong city. Wrong time."
        color={C.red}
        size={88}
        enterFrame={102}
      />
    </AbsoluteFill>
  );
};
