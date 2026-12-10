import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Img, staticFile } from "remotion";
import { C, poppins } from "../tokens";
import { PlayStoreBadge, AppStoreBadge } from "../Badges";
import { Grain } from "../Grain";

export const StoryDownload: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const glowPulse = (Math.sin((frame / 34) * Math.PI) + 1) / 2;
  const glowSize = 260 + glowPulse * 100;
  const glowOpacity = 0.1 + glowPulse * 0.1;

  const logoScale = spring({
    frame,
    fps,
    config: { damping: 22, stiffness: 80, mass: 1 },
    from: 0.72,
    to: 1,
  });
  const logoOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const tagOpacity = interpolate(frame, [20, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tagScale = spring({
    frame: frame - 20,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.4 },
  });

  const badge1Y = spring({
    frame: frame - 48,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.6 },
    from: 40,
    to: 0,
  });
  const badge1Opacity = interpolate(frame, [48, 65], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const badge2Y = spring({
    frame: frame - 66,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.6 },
    from: 40,
    to: 0,
  });
  const badge2Opacity = interpolate(frame, [66, 83], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const urlOpacity = interpolate(frame, [100, 116], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: glowSize,
          height: glowSize,
          borderRadius: glowSize / 2,
          backgroundColor: C.red,
          opacity: glowOpacity,
          filter: "blur(90px)",
        }}
      />

      <div
        style={{
          opacity: logoOpacity,
          transform: `scale(${logoScale})`,
          filter: `drop-shadow(0 0 60px ${C.ra(0.45)}) drop-shadow(0 0 120px ${C.ra(0.2)})`,
          marginBottom: 18,
        }}
      >
        <Img src={staticFile("sparr-logo.png")} style={{ width: 560, display: "block" }} />
      </div>

      <div
        style={{
          opacity: tagOpacity,
          transform: `scale(${tagScale})`,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          backgroundColor: C.ra(0.12),
          border: `1px solid ${C.ra(0.4)}`,
          borderRadius: 40,
          padding: "10px 22px",
          marginBottom: 48,
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.red, boxShadow: `0 0 8px ${C.red}` }} />
        <span
          style={{
            fontFamily: poppins,
            fontWeight: 700,
            fontSize: 18,
            color: C.white,
            letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          Now on iOS &amp; Android
        </span>
      </div>

      <div style={{ opacity: badge1Opacity, transform: `translateY(${badge1Y}px)`, marginBottom: 16 }}>
        <AppStoreBadge />
      </div>

      <div style={{ opacity: badge2Opacity, transform: `translateY(${badge2Y}px)`, marginBottom: 40 }}>
        <PlayStoreBadge />
      </div>

      <div
        style={{
          opacity: urlOpacity,
          fontFamily: poppins,
          fontWeight: 700,
          fontSize: 20,
          color: C.dimGray,
          letterSpacing: 2,
        }}
      >
        sparr.world
      </div>

      <Grain />
    </AbsoluteFill>
  );
};
