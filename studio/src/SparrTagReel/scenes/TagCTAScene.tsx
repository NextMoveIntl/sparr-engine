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
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../Backdrop";
import { KineticLine } from "../KineticLine";
import { usePunchDrift, useShake } from "../motion";

const DUR = 78;

/**
 * End card. Deliberately different from the launch reel's CTA: no store badges,
 * no feature claims. This reel's job is audience, so the single loudest element
 * is FOLLOW — the download link stays as the secondary line.
 */
export const TagCTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = usePunchDrift(1.16, 12, 0.07, DUR);
  const shake = useShake(14, 14, "cta");

  const logoSpring = spring({
    frame: frame - 20,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.7 },
    from: 0.6,
    to: 1,
  });
  const logoOpacity = interpolate(frame, [20, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const glowPulse = (Math.sin((frame / 26) * Math.PI) + 1) / 2;

  const followSpring = spring({
    frame: frame - 38,
    fps,
    config: { damping: 11, stiffness: 200, mass: 0.5 },
    from: 0.7,
    to: 1,
  });
  const followOpacity = interpolate(frame, [38, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // the pill breathes so the eye lands on it last and stays
  const followPulse = 1 + Math.sin((frame / 15) * Math.PI) * 0.02;

  const bioOpacity = interpolate(frame, [54, 64], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bioLine = interpolate(frame, [56, 70], [0, 300], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <Backdrop drift={-1} />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          transform: `scale(${scale}) translate(${shake.x}px, ${shake.y}px) rotate(${shake.rotate}deg)`,
        }}
      >
        <div style={{ width: 880, marginBottom: 46 }}>
          <KineticLine text="Find someone who hits back." size={104} align="center" delay={0} step={2} accentWords={[3, 4]} />
        </div>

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
            marginBottom: 40,
          }}
        >
          <Img src={staticFile("sparr-logo.png")} style={{ width: 430, display: "block" }} />
        </div>

        <div
          style={{
            opacity: followOpacity,
            transform: `scale(${followSpring * followPulse})`,
            backgroundColor: C.red,
            padding: "22px 58px",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <svg width={38} height={38} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 5v14M5 12h14"
              stroke={C.white}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
          </svg>
          <span
            style={{
              fontFamily: poppins,
              fontWeight: 900,
              fontSize: 52,
              color: C.white,
              letterSpacing: -1,
              textTransform: "uppercase",
            }}
          >
            Follow
          </span>
        </div>

        <div style={{ opacity: bioOpacity, marginTop: 30, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div
            style={{
              fontFamily: poppins,
              fontWeight: 700,
              fontSize: 30,
              color: C.steel,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            App in bio · iOS &amp; Android
          </div>
          <div style={{ height: 4, width: bioLine, backgroundColor: C.ra(0.8) }} />
        </div>
      </AbsoluteFill>

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};

export const CTA_DUR = DUR;
