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

const PlayStoreBadge: React.FC = () => (
  <div
    style={{
      backgroundColor: C.s11,
      border: `1px solid ${C.s22}`,
      borderRadius: 14,
      padding: "14px 28px",
      display: "flex",
      alignItems: "center",
      gap: 14,
    }}
  >
    <svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <path d="M3 3L13.5 12L3 21V3Z" fill={C.white} />
      <path d="M3 3L21 8L13.5 12L3 3Z" fill="#4CAF50" />
      <path d="M3 21L13.5 12L21 16L3 21Z" fill="#F44336" />
      <path d="M21 8L13.5 12L21 16V8Z" fill="#FFCA28" />
    </svg>
    <div>
      <div style={{ fontSize: 10, color: C.steel, fontFamily: "sans-serif", letterSpacing: 1.5 }}>
        GET IT ON
      </div>
      <div style={{ fontSize: 18, fontWeight: 700, color: C.white, fontFamily: poppins, lineHeight: 1.2 }}>
        Google Play
      </div>
    </div>
  </div>
);

export const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Breathing red glow
  const glowPulse = (Math.sin((frame / 36) * Math.PI) + 1) / 2;
  const glowSize = 220 + glowPulse * 100;
  const glowOpacity = 0.10 + glowPulse * 0.10;

  // SPARR scales in
  const logoScale = spring({
    frame,
    fps,
    config: { damping: 22, stiffness: 80, mass: 1 },
    from: 0.72,
    to: 1,
  });
  const logoOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Underline draws
  const lineWidth = interpolate(frame, [20, 52], [0, 300], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Tagline slides up
  const tagOpacity = interpolate(frame, [55, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tagY = interpolate(frame, [55, 76], [28, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Play Store badge springs up
  const badgeY = spring({
    frame: frame - 105,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.6 },
    from: 40,
    to: 0,
  });
  const badgeOpacity = interpolate(frame, [105, 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // iOS line
  const iosOpacity = interpolate(frame, [142, 158], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Website
  const urlOpacity = interpolate(frame, [175, 192], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Final fade out
  const finalFade = interpolate(frame, [375, 420], [1, 0], {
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
        gap: 0,
        opacity: finalFade,
      }}
    >
      {/* Breathing glow */}
      <div
        style={{
          position: "absolute",
          width: glowSize,
          height: glowSize,
          borderRadius: glowSize / 2,
          backgroundColor: C.red,
          opacity: glowOpacity,
          filter: "blur(80px)",
        }}
      />

      {/* SPARR logo */}
      <div
        style={{
          opacity: logoOpacity,
          transform: `scale(${logoScale})`,
          filter: `drop-shadow(0 0 60px ${C.ra(0.45)}) drop-shadow(0 0 120px ${C.ra(0.2)})`,
        }}
      >
        <Img
          src={staticFile("sparr-logo.png")}
          style={{ width: 660, display: "block" }}
        />
      </div>

      {/* Underline */}
      <div
        style={{
          width: lineWidth,
          height: 5,
          backgroundColor: C.red,
          borderRadius: 3,
          marginTop: -12,
          marginBottom: 40,
          boxShadow: `0 0 24px ${C.ra(0.7)}`,
        }}
      />

      {/* Tagline */}
      <div
        style={{
          opacity: tagOpacity,
          transform: `translateY(${tagY}px)`,
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 56,
          letterSpacing: -1.5,
          marginBottom: 52,
          textAlign: "center",
        }}
      >
        <span style={{ color: C.white }}>Find Your </span>
        <span style={{ color: C.red }}>Fight.</span>
      </div>

      {/* Play Store */}
      <div
        style={{
          opacity: badgeOpacity,
          transform: `translateY(${badgeY}px)`,
          marginBottom: 18,
        }}
      >
        <PlayStoreBadge />
      </div>

      {/* iOS */}
      <div
        style={{
          opacity: iosOpacity,
          fontSize: 12,
          color: C.steel,
          fontFamily: "sans-serif",
          letterSpacing: 2.5,
          textTransform: "uppercase",
          marginBottom: 36,
        }}
      >
        iOS Coming Soon
      </div>

      {/* URL */}
      <div
        style={{
          opacity: urlOpacity,
          fontFamily: poppins,
          fontWeight: 700,
          fontSize: 18,
          color: C.dimGray,
          letterSpacing: 2,
        }}
      >
        sparr.world
      </div>
    </AbsoluteFill>
  );
};
