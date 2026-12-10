import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { Vignette } from "./Grain";

/**
 * End card.
 *
 * DIFFERENT FROM SparrPartnerReel's ON PURPOSE. That one carries a single line
 * and no badges, because an audience reel's job is the follow and the badges
 * would have been the second CTA that kills the first. This reel is conversion
 * content (§1), so the store link IS the primary action and the badges earn
 * their place. There is still exactly one ask on the frame — no FOLLOW stamp,
 * no URL under the badges, no second line. One card, one thing to do.
 *
 * The line is the punch line, not a tagline: موعد / وعد is the same word with
 * one letter moved, which is the whole argument the reel just made.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();

  const markIn = interpolate(frame, [2, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const markRise = interpolate(frame, [2, 22], [22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rule = interpolate(frame, [12, 28], [0, 210], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const lineIn = interpolate(frame, [18, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgesIn = interpolate(frame, [16, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
      {/* the logomark's own 115° slash at 3.5% — a dark ground has to read as
          material, not as absence */}
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(
            0.035,
          )} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at 50% 42%, ${C.ba(
            0.05,
          )} 0%, transparent 70%)`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 240, // clear of the caption strip
        }}
      >
        <Img
          src={staticFile("reel-ar/wordmark_white.png")}
          style={{
            width: 430,
            opacity: markIn,
            transform: `translateY(${markRise}px)`,
          }}
        />

        <div
          style={{
            width: rule,
            height: 4,
            backgroundColor: C.red,
            margin: "42px 0 40px",
          }}
        />

        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 78,
            lineHeight: 1.24,
            color: C.bone,
            direction: "rtl",
            textAlign: "center",
            opacity: lineIn,
          }}
        >
          سبارينج <span style={{ color: C.red }}>بموعد</span>
          <br />
          مش بوعد
        </div>

        <div
          style={{
            display: "flex",
            gap: 26,
            marginTop: 54,
            opacity: badgesIn,
            alignItems: "center",
          }}
        >
          <Img src={staticFile("app-store-badge.svg")} style={{ height: 74 }} />
          <Img
            src={staticFile("google-play-badge.svg")}
            style={{ height: 74 }}
          />
        </div>

      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};
