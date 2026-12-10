import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import type { Statement } from "./edl";

const SAFE_W = 904;
const sizeFor = (text: string) =>
  Math.max(76, Math.min(112, Math.floor(SAFE_W / (text.length * 0.58))));

/**
 * A light page carrying one sentence and no screenshot.
 *
 * Two of them in the reel, and both exist because the claim is stronger as type
 * than as picture:
 *
 *   ببلاش — the word the voice could not say. The engine cannot pronounce the
 *   doubled b-b, so it was cut from the take; a claim the voice cannot hold at
 *   quality belongs in the picture, and free is the single most persuasive thing
 *   this product has to say. It is louder here than it was going to be spoken.
 *
 *   بروفايلك سيرتك الذاتية — the best line in the script, given the only frame
 *   in the reel with nothing else on it.
 *
 * Same grounds, margins and hairline as the product pages, so a statement reads
 * as the same publication rather than as an interruption.
 */
export const StatementPage: React.FC<{ s: Statement; len: number }> = ({
  s,
  len,
}) => {
  const frame = useCurrentFrame();
  const { text, accent, kicker, ground = "bone" } = s;

  const wipe = interpolate(frame, [2, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rise = interpolate(frame, [2, 22], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rule = interpolate(frame, [10, 30], [0, 210], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const kickIn = interpolate(frame, [16, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const words = text.split(" ");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ground === "bone" ? C.bone : C.paper,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{ filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined }}
      >
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "flex-end",
            padding: "0 88px 120px 88px",
            direction: "rtl",
            textAlign: "right",
          }}
        >
          <div
            style={{
              fontFamily: ALEX,
              fontWeight: 900,
              fontSize: sizeFor(text),
              lineHeight: 1.2,
              letterSpacing: 0,
              color: C.ink,
              transform: `translateY(${rise}px)`,
              clipPath: `inset(-14% 0% -22% ${(1 - wipe) * 100}%)`,
            }}
          >
            {words.map((w, i) => (
              <span
                key={i}
                style={{ color: accent && w === accent ? C.red : undefined }}
              >
                {w}
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </div>

          <div
            style={{
              marginTop: 30,
              marginLeft: "auto",
              width: rule,
              height: 4,
              backgroundColor: C.red,
            }}
          />

          {kicker ? (
            <div
              style={{
                marginTop: 30,
                fontFamily: ALEX,
                fontWeight: 400,
                fontSize: 40,
                lineHeight: 1.4,
                color: C.ia(0.62),
                opacity: kickIn,
              }}
            >
              {kicker}
            </div>
          ) : null}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
