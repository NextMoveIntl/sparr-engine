import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { C, poppins } from "../tokens";
import { Grain } from "../Grain";

// Same visual language as the real app's activity pin (SparrGunmetal + CrimsonStrike border)
// blown up for the opening brand beat.
const SparrPin: React.FC = () => (
  <div style={{ position: "relative", width: 100, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div
      style={{
        position: "absolute",
        top: -10,
        left: "50%",
        transform: "translateX(-50%)",
        width: 118,
        height: 118,
        borderRadius: 59,
        background: `radial-gradient(circle, ${C.ra(0.22)} 0%, transparent 70%)`,
      }}
    />
    <div
      style={{
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: C.surface,
        border: `2.5px solid ${C.red}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: `0 0 0 4px ${C.ra(0.18)}, 0 10px 40px rgba(0,0,0,0.7)`,
      }}
    >
      <Img src={staticFile("sparr-icon.png")} style={{ width: 50, height: 50 }} />
    </div>
    <div
      style={{
        width: 18,
        height: 16,
        clipPath: "polygon(0 0, 100% 0, 50% 100%)",
        backgroundColor: C.red,
      }}
    />
  </div>
);

const RippleRing: React.FC<{ startFrame: number; maxRadius: number; cx: number; cy: number }> = ({
  startFrame,
  maxRadius,
  cx,
  cy,
}) => {
  const frame = useCurrentFrame();
  const radius = interpolate(frame, [startFrame, startFrame + 48], [0, maxRadius], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const opacity = interpolate(frame, [startFrame, startFrame + 48], [0.65, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <circle cx={cx} cy={cy} r={radius} fill="none" stroke={C.red} strokeWidth={2} opacity={opacity} />;
};

export const StoryHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const cx = width / 2;
  const cy = height * 0.4;

  const pinY = spring({
    frame: frame - 4,
    fps,
    config: { damping: 8, stiffness: 160, mass: 0.5 },
    from: -220,
    to: 0,
  });
  const pinOpacity = interpolate(frame, [4, 11], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pinSquash = interpolate(frame, [26, 32, 40], [1, 0.68, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const line1Y = interpolate(frame, [33, 42], [50, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  const line1Op = interpolate(frame, [33, 41], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const line2Y = interpolate(frame, [46, 55], [50, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  const line2Op = interpolate(frame, [46, 54], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      <svg style={{ position: "absolute", pointerEvents: "none" }} width={width} height={height}>
        <RippleRing startFrame={25} maxRadius={130} cx={cx} cy={cy} />
        <RippleRing startFrame={35} maxRadius={210} cx={cx} cy={cy} />
        <RippleRing startFrame={47} maxRadius={300} cx={cx} cy={cy} />
      </svg>

      <div
        style={{
          position: "absolute",
          top: cy - 300,
          opacity: pinOpacity,
          transform: `translateY(${pinY}px) scaleY(${pinSquash})`,
          transformOrigin: "center bottom",
        }}
      >
        <SparrPin />
      </div>

      <div
        style={{
          position: "absolute",
          top: cy + 90,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
        }}
      >
        <div
          style={{
            opacity: line1Op,
            transform: `translateY(${line1Y}px)`,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 76,
            color: C.white,
            letterSpacing: -3,
            lineHeight: 1,
            textAlign: "center",
          }}
        >
          Someone near you
        </div>
        <div
          style={{
            opacity: line2Op,
            transform: `translateY(${line2Y}px)`,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 76,
            color: C.red,
            letterSpacing: -3,
            lineHeight: 1,
            textAlign: "center",
          }}
        >
          wants to spar.
        </div>
      </div>

      <Grain />
    </AbsoluteFill>
  );
};
