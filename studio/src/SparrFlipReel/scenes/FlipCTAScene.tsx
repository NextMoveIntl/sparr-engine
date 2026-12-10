import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { zain } from "../../SparrStory/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../../SparrTagReel/Backdrop";
import { usePunchDrift, useShake } from "../../SparrTagReel/motion";

const DUR = 72;

/**
 * End card. This reel shows the product, so unlike the tag/pick reels the
 * single loudest CTA is the download — FOLLOW drops to the secondary line.
 * (Playbook §2: audience reel → FOLLOW biggest; conversion content → reverse.)
 */
export const FlipCTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = usePunchDrift(1.15, 12, 0.06, DUR);
  const shake = useShake(14, 13, "flipcta");

  const logoSpring = spring({
    frame: frame - 6,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.7 },
    from: 0.62,
    to: 1,
  });
  const logoOpacity = interpolate(frame, [6, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const glowPulse = (Math.sin((frame / 26) * Math.PI) + 1) / 2;

  const ctaSpring = spring({
    frame: frame - 26,
    fps,
    config: { damping: 11, stiffness: 200, mass: 0.5 },
    from: 0.72,
    to: 1,
  });
  const ctaOpacity = interpolate(frame, [26, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ctaPulse = 1 + Math.sin((frame / 15) * Math.PI) * 0.02;

  const tailOpacity = interpolate(frame, [44, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tailLine = interpolate(frame, [46, 62], [0, 340], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <Backdrop drift={1} />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          transform: `scale(${scale}) translate(${shake.x}px, ${shake.y}px) rotate(${shake.rotate}deg)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 300 + glowPulse * 120,
            height: 300 + glowPulse * 120,
            borderRadius: "50%",
            backgroundColor: C.red,
            opacity: 0.1 + glowPulse * 0.09,
            filter: "blur(95px)",
          }}
        />

        <div
          style={{
            opacity: logoOpacity,
            transform: `scale(${logoSpring})`,
            filter: `drop-shadow(0 0 55px ${C.ra(0.45)})`,
            marginBottom: 34,
          }}
        >
          <Img src={staticFile("sparr-logo.png")} style={{ width: 430, display: "block" }} />
        </div>

        <div
          style={{
            opacity: ctaOpacity,
            transform: `scale(${ctaSpring * ctaPulse})`,
            backgroundColor: C.red,
            padding: "22px 56px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <span
            style={{
              fontFamily: poppins,
              fontWeight: 900,
              fontSize: 50,
              color: C.white,
              letterSpacing: -1,
              textTransform: "uppercase",
            }}
          >
            Download Sparr
          </span>
          <span style={{ fontFamily: zain, fontWeight: 800, fontSize: 40, color: C.white, direction: "rtl" }}>
            حمّل سبار
          </span>
        </div>

        <div
          style={{
            opacity: tailOpacity,
            marginTop: 28,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              fontFamily: poppins,
              fontWeight: 700,
              fontSize: 29,
              color: C.steel,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            Link in bio · iOS &amp; Android
          </div>
          <div style={{ height: 4, width: tailLine, backgroundColor: C.ra(0.8) }} />
        </div>
      </AbsoluteFill>

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};

export const FLIP_CTA_DUR = DUR;
