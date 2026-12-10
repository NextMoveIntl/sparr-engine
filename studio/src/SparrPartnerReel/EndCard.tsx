import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ALEX, C, mono } from "./tokens";

/**
 * End card. Graphite ground with the logomark's own 115° diagonal at 3.5% white —
 * the Visual System's rule that a dark ground must read as material, not absence.
 *
 * ONE primary CTA. There is deliberately no download badge pair and no FOLLOW
 * stamp: the playbook's "two equal CTAs = neither gets done" holds, and a stacked
 * end card is exactly the tell that separates a solo build from a company's ad.
 * The follow ask lives in the caption, where it costs the frame nothing.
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
  const rule = interpolate(frame, [14, 30], [0, 210], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const lineIn = interpolate(frame, [20, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const urlIn = interpolate(frame, [34, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
      {/* the diagonal is the logomark's own slash — the only decorative device allowed */}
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
            width: 470,
            opacity: markIn,
            transform: `translateY(${markRise}px)`,
          }}
        />

        <div
          style={{
            width: rule,
            height: 4,
            backgroundColor: C.red,
            margin: "46px 0 44px",
          }}
        />

        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 86,
            lineHeight: 1.24,
            color: C.bone,
            direction: "rtl",
            textAlign: "center",
            opacity: lineIn,
          }}
        >
          لاقي شريك تمرينك
        </div>

        <div
          style={{
            marginTop: 54,
            fontFamily: mono,
            fontSize: 24,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: C.steel,
            opacity: urlIn,
          }}
        >
          sparr.world
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
