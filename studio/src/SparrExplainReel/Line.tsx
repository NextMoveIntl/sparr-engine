import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import type { Line } from "./edl";

const SAFE_W = 872; // 1080 canvas minus this component's own 96px padding, twice, minus slack

/**
 * Arabic display type.
 *
 * ALL-CAPS does not exist in Arabic, and the whole Sparr type identity leans on
 * it. The substitute, per the reel playbook's Arabic override: heaviest weight,
 * larger size, tight-but-not-negative tracking, and one red word. Arabic must
 * never get positive letter-spacing — it breaks the joins between letters and
 * the word falls apart.
 */
/**
 * ⚠️ A LOCAL COPY, and the width model is the reason.
 *
 * SparrPartnerReel/ArabicLine sizes type as SAFE_W / (chars * 0.62), which means
 * every line of 14 characters or more comes out at EXACTLY the safe width — the
 * formula has no slack in it by construction. Its own padding then takes 96px a
 * side, so a long line overflows by a few pixels and loses its first word off the
 * right edge. Short lines hit the 104 ceiling and never showed it; this reel has
 * the first long ones.
 *
 * Fixed here rather than there because three posted reels depend on that file and
 * re-typesetting them is not this composition's business. Sizing divides by 0.68 against
 * a real average of ~0.62, which leaves about 10% of measured slack.
 *
 * Calibrated against Alexandria Black, not guessed: 0.55 let `وبتوقف عند حدّ`
 * wrap silently to two lines and wreck the vertical rhythm, which is the same
 * trap §4 of the playbook flags for Poppins. 0.62 is measured off the render.
 * Most lines land on the 104 ceiling, which is a feature — one size across the
 * reel is one typographic system, and that is what reads as a design department.
 */
const sizeFor = (text: string) =>
  Math.max(80, Math.min(104, Math.floor(SAFE_W / (text.length * 0.68))));

export const ExplainLine: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { len, text, accent } = line;

  // Reveal: a wipe from the RIGHT, because that is the direction the reader's
  // eye enters an Arabic line. A left-to-right wipe on Arabic type looks wrong
  // to a native reader even when they cannot say why.
  const p = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const rise = interpolate(frame, [0, 18], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Held, then leaves as a clean opacity drop over 7 frames — no slide-out.
  const out = interpolate(frame, [len - 7, len], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // The red hairline. Same device as the Visual System's statement tiles, which
  // is the point: a viewer who has seen the grid should recognise the rule.
  const rule = interpolate(frame, [6, 24], [0, 148], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const size = sizeFor(text);
  const words = text.split(" ");

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "flex-end",
        // Bottom ~350px of a reel is covered by caption + username, and the right
        // edge by the action rail. Everything below sits clear of both.
        padding: "0 96px 545px 96px",
        opacity: out,
      }}
    >
      <div style={{ direction: "rtl", textAlign: "right" }}>
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1.22, // Arabic needs headroom for dots and descenders
            letterSpacing: 0, // never positive — it severs the joins
            whiteSpace: "nowrap", // overflow loudly in QA rather than wrap silently
            color: C.bone,
            transform: `translateY(${rise}px)`,
            clipPath: `inset(-14% 0% -22% ${(1 - p) * 100}%)`,
            textShadow: `0 4px 42px ${C.ia(0.75)}`,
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
            marginTop: 26,
            marginRight: 2,
            width: rule,
            height: 3,
            backgroundColor: C.red,
            marginLeft: "auto",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
