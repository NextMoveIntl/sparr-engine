import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Img,
  staticFile,
} from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { PlayStoreBadge, AppStoreBadge } from "../../SparrStory/Badges";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash, usePunchScale } from "./Impact";

const DownArrow: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const bob = interpolate(Math.sin(((frame - delay) / 20) * Math.PI), [-1, 1], [-8, 8]);
  const opacity = interpolate(frame, [delay, delay + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ opacity, transform: `translateY(${bob}px)` }}>
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none">
        <path d="M12 4v14M12 18l-6-6M12 18l6-6" stroke={C.red} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// End screen: a hard line, the mark, live-on-both-platforms, then LINK IN BIO —
// the single highest-leverage frame for conversion.
export const LaunchCTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = usePunchScale(1.1, 10);

  const headOpacity = interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const glowPulse = (Math.sin((frame / 34) * Math.PI) + 1) / 2;
  const glowSize = 260 + glowPulse * 100;
  const glowOpacity = 0.1 + glowPulse * 0.1;

  const logoScale = spring({ frame: frame - 22, fps, config: { damping: 22, stiffness: 90, mass: 1 }, from: 0.72, to: 1 });
  const logoOpacity = interpolate(frame, [22, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const tagOpacity = interpolate(frame, [40, 54], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tagScale = spring({ frame: frame - 40, fps, config: { damping: 14, stiffness: 200, mass: 0.4 } });

  const badge1Y = spring({ frame: frame - 58, fps, config: { damping: 18, stiffness: 120, mass: 0.6 }, from: 40, to: 0 });
  const badge1Opacity = interpolate(frame, [58, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const badge2Y = spring({ frame: frame - 70, fps, config: { damping: 18, stiffness: 120, mass: 0.6 }, from: 40, to: 0 });
  const badge2Opacity = interpolate(frame, [70, 84], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bioScale = spring({ frame: frame - 98, fps, config: { damping: 12, stiffness: 180, mass: 0.5 }, from: 0.7, to: 1 });
  const bioOpacity = interpolate(frame, [98, 111], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const finalFade = interpolate(frame, [120, 135], [1, 0], {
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
        opacity: finalFade,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          opacity: headOpacity,
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 44,
          letterSpacing: -1,
          textTransform: "uppercase",
          textAlign: "center",
          lineHeight: 1.1,
          marginBottom: 28,
        }}
      >
        <span style={{ color: C.white }}>Your next opponent</span>
        <br />
        <span style={{ color: C.red }}>is waiting.</span>
      </div>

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
          marginBottom: 14,
        }}
      >
        <Img src={staticFile("sparr-logo.png")} style={{ width: 460, display: "block" }} />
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
          marginBottom: 30,
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.red, boxShadow: `0 0 8px ${C.red}` }} />
        <span style={{ fontFamily: poppins, fontWeight: 700, fontSize: 17, color: C.white, letterSpacing: 1, textTransform: "uppercase" }}>
          Now on iOS &amp; Android
        </span>
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 30 }}>
        <div style={{ opacity: badge1Opacity, transform: `translateY(${badge1Y}px)` }}>
          <AppStoreBadge />
        </div>
        <div style={{ opacity: badge2Opacity, transform: `translateY(${badge2Y}px)` }}>
          <PlayStoreBadge />
        </div>
      </div>

      <div
        style={{
          opacity: bioOpacity,
          transform: `scale(${bioScale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
        }}
      >
        <DownArrow delay={98} />
        <div style={{ fontFamily: poppins, fontWeight: 900, fontSize: 40, color: C.white, letterSpacing: -1, textTransform: "uppercase" }}>
          Link in <span style={{ color: C.red }}>bio</span>
        </div>
      </div>

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};
