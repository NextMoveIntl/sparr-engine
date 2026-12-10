import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * End card. Same graphite ground, same wordmark, same red rule as #7, #10 and
 * #11 — deliberately not a new design. One typographic system used without
 * exception is what reads as a design department.
 *
 * Two changes from #10's card, both earned:
 *   • The line is two lines, because the payoff is a pair — many arts, one
 *     community — and splitting it is what makes the second half land.
 *   • It carries the ASK. #10 and #11 left the ask to the caption and #11
 *     returned three commenters off a question that cost four decisions
 *     (§16e). This one is a single word the viewer already knows: what do you
 *     train. sparr.world drops to a footer so there is still one loud CTA.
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
  const lineIn = interpolate(frame, [18, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const line2In = interpolate(frame, [28, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const askIn = interpolate(frame, [44, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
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
            fontSize: 84,
            lineHeight: 1.3,
            letterSpacing: 0,
            color: C.bone,
            direction: "rtl",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          <div style={{ opacity: lineIn }}>رياضات كثيرة</div>
          <div style={{ opacity: line2In }}>مجتمع واحد</div>
        </div>

        <div
          style={{
            marginTop: 52,
            fontFamily: ALEX,
            fontWeight: 700,
            fontSize: 38,
            letterSpacing: 0,
            lineHeight: 1.3,
            color: C.steel,
            direction: "rtl",
            textAlign: "center",
            opacity: askIn,
          }}
        >
          شو بتتدرّب؟ اكتبها بالكومنت
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 132,
            fontFamily: mono,
            fontSize: 22,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: C.ba(0.34),
            opacity: askIn,
          }}
        >
          sparr.world
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
