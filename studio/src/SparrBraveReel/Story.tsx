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

export const BRAVE_STORY_DURATION = 150; // 5.0s

/**
 * The Story that goes into the HUBS highlight.
 *
 * This is a CARD, not a cut-down of the reel, and the difference is the job.
 * A reel is watched once in a feed; a highlight is opened months later by
 * somebody deciding whether Sparr is real. So the highlight wants one legible
 * fact per story — which gym, where — and a shape that repeats identically for
 * gym #2 and #3. Swap the mark and the city line and this file is the template.
 *
 * Story-safe area: Instagram covers the top ~250px with the profile bar and the
 * bottom ~250px with the reply field. The stack is centred and both ends stay
 * clear of those bands.
 */
export const BraveStory: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (a: number, b: number, from = 0, to = 1) =>
    interpolate(frame, [a, b], [from, to], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });

  const sparrIn = at(2, 20);
  const xIn = at(12, 26);
  const braveIn = at(18, 38);
  const braveRise = at(18, 40, 24, 0);
  const rule = at(34, 52, 0, 190);
  const lineIn = at(44, 60);
  const cityIn = at(56, 72);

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
          background: `radial-gradient(ellipse 72% 46% at 50% 42%, ${C.ba(
            0.05,
          )} 0%, transparent 70%)`,
        }}
      />

      <AbsoluteFill
        style={{ justifyContent: "center", alignItems: "center", padding: "0 88px" }}
      >
        <Img
          src={staticFile("reel-ar/wordmark_white.png")}
          style={{ width: 330, opacity: sparrIn }}
        />
        <div
          style={{
            margin: "38px 0 34px",
            fontFamily: mono,
            fontSize: 52,
            letterSpacing: 0, // never track a single glyph — see EndCard

            color: C.steel,
            opacity: xIn,
          }}
        >
          ×
        </div>
        <Img
          src={staticFile("reel-brave/ui/brave_mark.png")}
          style={{
            width: 400,
            opacity: braveIn,
            transform: `translateY(${braveRise}px)`,
          }}
        />
        <div
          style={{
            width: rule,
            height: 4,
            backgroundColor: C.red,
            margin: "62px 0 52px",
          }}
        />
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 88,
            lineHeight: 1.24,
            letterSpacing: 0,
            color: C.bone,
            direction: "rtl",
            textAlign: "center",
            opacity: lineIn,
          }}
        >
          أول نادٍ على Sparr
        </div>
        <div
          style={{
            marginTop: 40,
            fontFamily: mono,
            fontSize: 24,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: C.steel,
            opacity: cityIn,
          }}
        >
          Amman, Jordan
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          bottom: 264, // clear of the reply field
          width: "100%",
          textAlign: "center",
          fontFamily: mono,
          fontSize: 22,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: C.ba(0.34),
          opacity: cityIn,
        }}
      >
        sparr.world
      </div>
    </AbsoluteFill>
  );
};
