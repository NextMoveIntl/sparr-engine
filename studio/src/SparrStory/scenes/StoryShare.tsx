import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, Img, staticFile } from "remotion";
import { C, poppins } from "../tokens";
import { Grain } from "../Grain";

const ShareIcon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bob = interpolate(Math.sin((frame / 22) * Math.PI), [-1, 1], [-6, 6]);
  const scale = spring({ frame, fps, config: { damping: 16, stiffness: 160, mass: 0.5 } });

  return (
    <div style={{ transform: `scale(${scale}) translateY(${bob}px)` }}>
      <svg width={72} height={72} viewBox="0 0 24 24" fill="none">
        <circle cx={18} cy={5} r={3} stroke={C.red} strokeWidth={1.6} />
        <circle cx={6} cy={12} r={3} stroke={C.red} strokeWidth={1.6} />
        <circle cx={18} cy={19} r={3} stroke={C.red} strokeWidth={1.6} />
        <line x1={8.6} y1={10.6} x2={15.4} y2={6.4} stroke={C.red} strokeWidth={1.6} />
        <line x1={8.6} y1={13.4} x2={15.4} y2={17.6} stroke={C.red} strokeWidth={1.6} />
      </svg>
    </div>
  );
};

export const StoryShare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconOpacity = interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const line1Y = interpolate(frame, [16, 27], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const line1Op = interpolate(frame, [16, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const line2Y = interpolate(frame, [30, 41], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const line2Op = interpolate(frame, [30, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const iconScale = spring({
    frame: frame - 50,
    fps,
    config: { damping: 20, stiffness: 100, mass: 0.7 },
    from: 0.6,
    to: 1,
  });
  const iconLogoOpacity = interpolate(frame, [50, 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      <div style={{ opacity: iconOpacity, marginBottom: 34 }}>
        <ShareIcon />
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: 60,
        }}
      >
        <div
          style={{
            opacity: line1Op,
            transform: `translateY(${line1Y}px)`,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 58,
            color: C.white,
            letterSpacing: -2,
            lineHeight: 1.1,
            textAlign: "center",
          }}
        >
          Tag your training
        </div>
        <div
          style={{
            opacity: line2Op,
            transform: `translateY(${line2Y}px)`,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 58,
            color: C.red,
            letterSpacing: -2,
            lineHeight: 1.1,
            textAlign: "center",
          }}
        >
          partner. Share this.
        </div>
      </div>

      <div
        style={{
          opacity: iconLogoOpacity,
          transform: `scale(${iconScale})`,
        }}
      >
        <Img src={staticFile("sparr-icon.png")} style={{ width: 64, height: 64, opacity: 0.9 }} />
      </div>

      <Grain />
    </AbsoluteFill>
  );
};
