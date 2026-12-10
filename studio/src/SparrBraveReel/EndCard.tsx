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
 * The collab lockup — the frame this whole reel exists to deliver, and the one
 * another gym owner screenshots.
 *
 * Graphite ground with the logomark's own 115° diagonal at 3.5% white, so a
 * dark ground reads as material rather than as absence. Same end-card
 * construction as SparrPartnerReel; what is new is that there are two marks on
 * it.
 *
 * THREE DECISIONS ABOUT CO-BRANDING, ALL OF WHICH RESIST AN INSTINCT:
 *
 * 1. Their mark is used EXACTLY AS SUPPLIED. It is a mascot logo with chrome
 *    bevels and a drop shadow — the opposite of everything the Sparr system is.
 *    The temptation is to flatten it, monochrome it, or redraw it into the
 *    palette. That is not restraint, it is vandalism: a partner's mark is the
 *    one element on a Sparr frame that Sparr does not own. Restraint here means
 *    controlling the CONTEXT — one ground, one size, one position, nothing
 *    added — and letting their mark be loud inside it.
 * 2. It is keyed off its black field rather than pasted as a black square,
 *    because a black tile on graphite is the void problem in miniature.
 * 3. It is STACKED under the Sparr wordmark rather than set beside it. A
 *    side-by-side lockup is the classier object and it was built first — but
 *    matching a tall mascot to a wide wordmark forces the mascot down to ~155px,
 *    which is 58px at Instagram's delivered feed width and completely
 *    illegible. The stack lets their mark run at 330px and stay readable at
 *    feed size. Legibility beats the nicer diagram.
 *
 * ONE primary CTA, as ever. `جِدهم على الخريطة` — "find them on the map" — points
 * at the app and nowhere else. There is no FOLLOW stamp and no download badge
 * pair: this is audience content, the follow ask lives in the caption where it
 * costs the frame nothing, and two equal CTAs means neither gets done.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();

  const at = (a: number, b: number, from = 0, to = 1) =>
    interpolate(frame, [a, b], [from, to], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });

  const sparrIn = at(2, 20);
  const sparrRise = at(2, 22, 20, 0);
  const xIn = at(14, 26);
  // Their mark lands LAST of the two and from below, so the reel reads as Sparr
  // opening the door and the gym walking through it, not as two logos appearing.
  const braveIn = at(20, 38);
  const braveRise = at(20, 40, 26, 0);
  const rule = at(36, 52, 0, 190);
  const lineIn = at(46, 60);
  const urlIn = at(58, 70);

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
          background: `radial-gradient(ellipse 70% 45% at 50% 40%, ${C.ba(
            0.05,
          )} 0%, transparent 70%)`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 168, // clear of the caption strip
        }}
      >
        <Img
          src={staticFile("reel-ar/wordmark_white.png")}
          style={{
            width: 380,
            opacity: sparrIn,
            transform: `translateY(${sparrRise}px)`,
          }}
        />

        {/* The collab signifier. Mono and steel — it is punctuation between two
            marks, not a third mark, so it must not compete with either. */}
        <div
          style={{
            margin: "40px 0 36px",
            fontFamily: mono,
            fontSize: 52,
            // NO letter-spacing. Tracking on a SINGLE character appends the
            // space after the glyph and nothing before it, so a centred flex
            // child ends up visibly left of centre — which is exactly what the
            // first render did, on top of the mark being too small to see at
            // all at 34px.
            letterSpacing: 0,
            color: C.steel,
            opacity: xIn,
          }}
        >
          ×
        </div>

        <Img
          src={staticFile("reel-brave/ui/brave_mark.png")}
          style={{
            width: 330,
            opacity: braveIn,
            transform: `translateY(${braveRise}px)`,
          }}
        />

        <div
          style={{
            width: rule,
            height: 4,
            backgroundColor: C.red,
            margin: "66px 0 54px",
          }}
        />

        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 78,
            lineHeight: 1.24,
            letterSpacing: 0,
            color: C.bone,
            direction: "rtl",
            textAlign: "center",
            opacity: lineIn,
          }}
        >
          جِدهم على الخريطة
        </div>

        <div
          style={{
            marginTop: 62,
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
