import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { Field } from "./Network";
import { HookLines, L1_TOP } from "./Hook";

const ip = (f: number, i: number[], o: number[], easing?: (t: number) => number) =>
  interpolate(f, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/**
 * End card = the hook, completed. Same two lines in the same place as frame 68,
 * so when Instagram loops the reel the ask replays instead of a brand plate.
 * Conversion furniture (mark, two store badges) sits around it, and the share
 * line sits in steel under the badges — one red CTA, never two.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const markIn = ip(frame, [2, 18], [0, 1], Easing.out(Easing.cubic));
  const markRise = ip(frame, [2, 20], [20, 0], Easing.out(Easing.cubic));
  const badgesIn = ip(frame, [22, 36], [0, 1]);
  const shareIn = ip(frame, [30, 46], [0, 1]);
  const field = ip(frame, [0, 30], [0, 0.22]);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Field opacity={field} scale={ip(frame, [0, 121], [1.1, 1.0])} />
      <Img
        src={staticFile("reel-ar/wordmark_white.png")}
        style={{
          position: "absolute",
          top: L1_TOP - 170,
          left: (1080 - 300) / 2,
          width: 300,
          opacity: markIn * 0.95,
          transform: `translateY(${markRise}px)`,
        }}
      />
      <HookLines frame={frame} l1In={3} aloneAt={9} />
      <div
        style={{
          position: "absolute",
          top: 1200,
          left: 0,
          width: 1080,
          display: "flex",
          justifyContent: "center",
          gap: 26,
          opacity: badgesIn,
        }}
      >
        <Img src={staticFile("app-store-badge.svg")} style={{ height: 76 }} />
        <Img src={staticFile("google-play-badge.svg")} style={{ height: 76 }} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 1312,
          left: 0,
          width: 1080,
          textAlign: "center",
          direction: "rtl",
          fontFamily: ALEX,
          fontWeight: 700,
          fontSize: 40,
          lineHeight: 1.3,
          letterSpacing: 0,
          color: C.steel,
          opacity: shareIn,
        }}
      >
        ابعته لشباب ناديك، ونزّلوه سوا
      </div>
      <div
        style={{
          position: "absolute",
          top: 1408,
          left: 0,
          width: 1080,
          textAlign: "center",
          fontFamily: mono,
          fontSize: 22,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: C.ba(0.34),
          opacity: shareIn,
        }}
      >
        sparr.world
      </div>
    </AbsoluteFill>
  );
};
