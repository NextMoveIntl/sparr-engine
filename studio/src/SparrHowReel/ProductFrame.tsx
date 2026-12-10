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
import type { Step } from "./edl";

const SAFE_W = 904; // 1080 canvas minus the Visual System's 88px side margins

/** Same width model as ArabicLine, so both type systems in this reel agree. */
const sizeFor = (text: string) =>
  Math.max(80, Math.min(104, Math.floor(SAFE_W / (text.length * 0.62))));

/**
 * One product step, on a light ground.
 *
 * This is the Visual System's product tile in motion: bone or paper page, a
 * numbered marker, an Arabic headline with the red hairline under it, and the
 * app's own dark capture floated on top with a real shadow. The two type voices
 * stay separate — marketing type is Alexandria on the page, product type stays
 * inside the screenshot, and they never mix on one surface.
 *
 * The screen is deliberately NOT wrapped in a drawn phone body. SparrFlipReel
 * learned that device chrome has to match the source hardware or it reads as a
 * mistake (an iPhone island drawn over an Android capture). A plain rounded
 * plate makes no claim about the hardware and cannot be wrong.
 */
export const ProductFrame: React.FC<{ step: Step }> = ({ step }) => {
  const frame = useCurrentFrame();
  const { len, headline, accent, num, ground } = step;

  const page = ground === "bone" ? C.bone : C.paper;

  // Headline wipes in from the RIGHT — the direction an Arabic reader's eye
  // enters the line. Identical timing to ArabicLine so the two grounds feel
  // like one reel rather than two.
  const wipe = interpolate(frame, [2, 17], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rise = interpolate(frame, [2, 20], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rule = interpolate(frame, [8, 26], [0, 148], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const numIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // The screen arrives from below and then creeps. Linear creep, same rule as
  // the live shots: an eased drift reads as an effect, a linear one reads as a
  // camera. 1.0 -> 1.035 only; the capture is 720px wide and cannot take more.
  const screenIn = interpolate(frame, [4, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const screenRise = interpolate(frame, [4, 26], [44, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const creep = interpolate(frame, [0, len], [1, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Two-frame shutter on the way out, matching Shot. Every cut in this reel
  // leaves the same smear whether it is leaving footage or leaving a page.
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const size = sizeFor(headline);
  const words = headline.split(" ");

  return (
    <AbsoluteFill style={{ backgroundColor: page, overflow: "hidden" }}>
      <AbsoluteFill
        style={{ filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined }}
      >
        {/* The header block. RTL, hard against the right margin, exactly where
            the burned lines over the live shots sit. */}
        <AbsoluteFill
          style={{
            justifyContent: "flex-start",
            alignItems: "flex-end",
            padding: "156px 88px 0 88px",
          }}
        >
          <div style={{ direction: "rtl", textAlign: "right" }}>
            <div
              style={{
                fontFamily: ALEX,
                fontWeight: 700,
                fontSize: 36,
                // steel, not red: the accent word and the hairline are already
                // carrying red on this frame, and one red idea per frame is the
                // rule. Three reds is decoration.
                color: C.steel,
                opacity: numIn,
                marginBottom: 14,
              }}
            >
              {num}
            </div>

            <div
              style={{
                fontFamily: ALEX,
                fontWeight: 900,
                fontSize: size,
                lineHeight: 1.22,
                letterSpacing: 0, // never positive on Arabic — it severs the joins
                whiteSpace: "nowrap",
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
                marginTop: 24,
                marginRight: 2,
                marginLeft: "auto",
                width: rule,
                height: 3,
                backgroundColor: C.red,
              }}
            />
          </div>
        </AbsoluteFill>

        {/* The capture. Height is pinned across all four steps — one mount size
            is what makes the middle act read as one system. */}
        <AbsoluteFill
          style={{
            justifyContent: "flex-start",
            alignItems: "center",
            paddingTop: 430,
          }}
        >
          <Img
            src={staticFile(`reel-how/ui/${step.src}.png`)}
            style={{
              height: 1120,
              width: "auto",
              borderRadius: 26,
              opacity: screenIn,
              transform: `translateY(${screenRise}px) scale(${creep})`,
              boxShadow: `0 34px 74px ${C.ia(0.3)}, 0 4px 14px ${C.ia(0.18)}`,
              border: `1px solid ${C.ia(0.1)}`,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
