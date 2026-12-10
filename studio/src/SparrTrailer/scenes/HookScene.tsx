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

const SparrPin: React.FC = () => (
  <div style={{ position: "relative", width: 72, display: "flex", flexDirection: "column", alignItems: "center" }}>
    {/* Outer glow ring */}
    <div
      style={{
        position: "absolute",
        top: -6,
        left: "50%",
        transform: "translateX(-50%)",
        width: 84,
        height: 84,
        borderRadius: 42,
        background: `radial-gradient(circle, ${C.ra(0.18)} 0%, transparent 70%)`,
      }}
    />
    {/* Circle body */}
    <div
      style={{
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: C.red,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: `0 0 0 3px ${C.ra(0.25)}, 0 8px 32px ${C.ra(0.4)}`,
      }}
    >
      <Img
        src={staticFile("sparr-icon.png")}
        style={{ width: 42, height: 42 }}
      />
    </div>
    {/* Tail */}
    <div
      style={{
        width: 14,
        height: 12,
        clipPath: "polygon(0 0, 100% 0, 50% 100%)",
        backgroundColor: C.red,
      }}
    />
  </div>
);

const RippleRing: React.FC<{ startFrame: number; maxRadius: number }> = ({
  startFrame,
  maxRadius,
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
  return (
    <circle
      cx={960}
      cy={430}
      r={radius}
      fill="none"
      stroke={C.red}
      strokeWidth={1.5}
      opacity={opacity}
    />
  );
};

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pinY = spring({
    frame: frame - 5,
    fps,
    config: { damping: 8, stiffness: 160, mass: 0.5 },
    from: -200,
    to: 0,
  });
  const pinOpacity = interpolate(frame, [5, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pinSquash = interpolate(frame, [28, 34, 42], [1, 0.70, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const line1Y = interpolate(frame, [35, 44], [60, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  const line1Op = interpolate(frame, [35, 43], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const line2Y = interpolate(frame, [48, 57], [60, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  const line2Op = interpolate(frame, [48, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 28,
      }}
    >
      {/* Ripple rings — absolute SVG behind everything */}
      <svg
        style={{ position: "absolute", pointerEvents: "none" }}
        width={1920}
        height={1080}
      >
        <RippleRing startFrame={27} maxRadius={110} />
        <RippleRing startFrame={37} maxRadius={180} />
        <RippleRing startFrame={49} maxRadius={260} />
      </svg>

      {/* Pin */}
      <div
        style={{
          opacity: pinOpacity,
          transform: `translateY(${pinY}px) scaleY(${pinSquash})`,
          transformOrigin: "center bottom",
        }}
      >
        <SparrPin />
      </div>

      {/* Text block */}
      <div
        style={{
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
            fontSize: 96,
            color: C.white,
            letterSpacing: -4,
            lineHeight: 1,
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
            fontSize: 96,
            color: C.red,
            letterSpacing: -4,
            lineHeight: 1,
          }}
        >
          wants to spar.
        </div>
      </div>
    </AbsoluteFill>
  );
};
