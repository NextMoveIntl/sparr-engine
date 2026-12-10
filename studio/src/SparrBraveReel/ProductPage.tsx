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
import type { Page } from "./edl";

const SAFE_W = 904; // 1080 canvas minus the Visual System's 88px side margins

/** Same width model as ArabicLine, so both type systems in this reel agree. */
const sizeFor = (text: string) =>
  Math.max(80, Math.min(104, Math.floor(SAFE_W / (text.length * 0.62))));

/** Both captures hang from one vertical centre. */
const CENTRE_Y = 985;

/**
 * One product page — the Visual System's product tile in motion, the same
 * pattern SparrHowReel established: light ground, Arabic headline hard against
 * the right margin, red hairline under it, the app's own dark capture floated
 * on top with a real shadow.
 *
 * The two pages carry DIFFERENT mount sizes on purpose, which is a deliberate
 * break from SparrHowReel's "one mount size across the act". One capture is a
 * portrait phone screen and the other is a landscape profile header; forcing a
 * shared height would have blown the card past the side margins. What they
 * share instead is a vertical CENTRE, which is the honest equivalent — the eye
 * lands in the same place on both cuts.
 *
 * No drawn phone body on either. SparrFlipReel learned that device chrome has
 * to match the source hardware or it reads as a mistake, and these two captures
 * come off DIFFERENT hardware — the map is an Android handset, the profile is an
 * iPhone. A plain rounded plate makes no claim and cannot be wrong.
 */
export const ProductPage: React.FC<{ page: Page }> = ({ page }) => {
  const frame = useCurrentFrame();
  const { len, headline, accent, ground, h } = page;
  const bg = ground === "bone" ? C.bone : C.paper;

  // Headline wipes in from the RIGHT — the direction an Arabic reader's eye
  // enters a line. Identical timing to ArabicLine so the light pages and the
  // dark shots feel like one reel rather than two.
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
  const screenIn = interpolate(frame, [4, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const screenRise = interpolate(frame, [4, 26], [42, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Linear creep, same rule as the live shots: an eased drift decelerates
  // visibly and reads as an effect, a linear one reads as a camera. Both
  // captures are already being shown BELOW their native pixel width, so this
  // small push still never takes either of them past 1.0x.
  const creep = interpolate(frame, [0, len], [1, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Two-frame shutter out, matching Shot. Every cut in this reel leaves the
  // same smear whether it is leaving footage or leaving a page.
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const size = sizeFor(headline);
  const words = headline.split(" ");

  return (
    <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{ filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined }}
      >
        <AbsoluteFill
          style={{
            justifyContent: "flex-start",
            alignItems: "flex-end",
            padding: "168px 88px 0 88px",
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
                whiteSpace: "nowrap", // overflow loudly in QA rather than wrap quietly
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

        <AbsoluteFill
          style={{ justifyContent: "flex-start", alignItems: "center" }}
        >
          <Img
            src={staticFile(`reel-brave/ui/${page.src}.png`)}
            style={{
              position: "absolute",
              top: CENTRE_Y - h / 2,
              height: h,
              width: "auto",
              maxWidth: SAFE_W,
              objectFit: "contain",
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
