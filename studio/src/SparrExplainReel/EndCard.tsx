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
import { Vignette } from "../SparrHowReel/Grain";

/**
 * The end card, in two states.
 *
 * `cta` is the ask: the mark, the rule, one line, the two store badges. This is
 * conversion content, so the install IS the primary action and the badges earn
 * their place — but there is still exactly one thing to do on the frame. No
 * FOLLOW stamp, no URL under the badges (with badges present it says the same
 * thing twice), no second line.
 *
 * `close` is the last frame of the reel and carries the share lever underneath
 * the badges in steel, deliberately NOT as a second red CTA. ابعتها لشريك
 * التمرين تبعك is a sentence about the viewer and his crew rather than a second
 * ask competing with the first — an argument gets saved, an identity gets sent.
 * Reel #11 reached 1,063 people and took zero shares for want of this line.
 */
export const EndCard: React.FC<{ len: number; variant: "cta" | "close" }> = ({
  len,
  variant,
}) => {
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
  const badgesIn = interpolate(frame, [16, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shareIn = interpolate(frame, [26, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], {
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
          filter: shutter > 0.01 && variant === "cta" ? `blur(${shutter}px)` : undefined,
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
            margin: "42px 0 38px",
          }}
        />

        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 74,
            lineHeight: 1.24,
            color: C.bone,
            direction: "rtl",
            textAlign: "center",
            opacity: lineIn,
          }}
        >
          {variant === "cta" ? (
            <>
              نزّله <span style={{ color: C.red }}>ببلاش</span>
            </>
          ) : (
            <>
              ناقصكم <span style={{ color: C.red }}>واحد ثالث</span>
            </>
          )}
        </div>

        <div
          style={{
            display: "flex",
            gap: 26,
            marginTop: 50,
            opacity: badgesIn,
            alignItems: "center",
          }}
        >
          <Img src={staticFile("app-store-badge.svg")} style={{ height: 74 }} />
          <Img src={staticFile("google-play-badge.svg")} style={{ height: 74 }} />
        </div>

        {variant === "close" ? (
          <div
            style={{
              marginTop: 40,
              fontFamily: ALEX,
              fontWeight: 400,
              fontSize: 36,
              color: C.steel,
              direction: "rtl",
              opacity: shareIn,
            }}
          >
            ابعتها لشريك التمرين تبعك
          </div>
        ) : null}
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};
