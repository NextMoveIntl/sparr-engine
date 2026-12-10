import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash, usePunchScale } from "./Impact";

// The scroll-stopper. No pin-drop preamble — straight to the line, brutalist
// all-caps per brand guidelines, hits on frame 0 with the rest of the punch.
export const LaunchHookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = usePunchScale(1.12, 10);

  const line2Opacity = interpolate(frame, [10, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const line2Y = interpolate(frame, [10, 20], [22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.6)),
  });

  const lineWidth = interpolate(frame, [0, 14], [0, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        transform: `scale(${scale})`,
      }}
    >
      <div style={{ width: lineWidth, height: 6, backgroundColor: C.red, borderRadius: 3, marginBottom: 30 }} />
      <div
        style={{
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 92,
          color: C.white,
          letterSpacing: -3,
          lineHeight: 1,
          textTransform: "uppercase",
          textAlign: "center",
        }}
      >
        Find someone
      </div>
      <div
        style={{
          opacity: line2Opacity,
          transform: `translateY(${line2Y}px)`,
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 92,
          color: C.red,
          letterSpacing: -3,
          lineHeight: 1,
          textTransform: "uppercase",
          textAlign: "center",
        }}
      >
        who hits back.
      </div>
      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};
