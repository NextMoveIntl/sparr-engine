import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * SparrFootReel — the Reels-tab cover.
 *
 * A COVER IS NOT AN OPENING FRAME (§13c). This one goes further than #9's fix:
 * the subject is not a fighter, it is **two bare feet leaving the floor**. Every
 * competing thumbnail in this feed is a face or a glove; a pair of feet is the
 * one shape in the category nobody else is posting, and the reel is about the
 * one skill nobody films.
 *
 * The shape test: a lit pair of legs against a flat dark floor, bags as two soft
 * vertical masses behind. That reads at 200px before any detail does.
 *
 * The Reels tab crops to the CENTRE SQUARE, y 480–1560 of this 1080x1920 frame.
 * Everything that matters lives inside it.
 *
 * The line is spoken in the reel — cover and voice must never be two registers
 * (§14g). Mark top-LEFT, away from the subject and the RTL type (§13c).
 */
const SQ_TOP = 480;

export const SparrFootCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <AbsoluteFill style={{ transform: "scale(1.14) translateY(-25%)" }}>
      <OffthreadVideo
        src={staticFile("reel-foot/clips/01_feet.mp4")}
        startFrom={78}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        muted
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(to top, ${C.ink} 0%, ${C.ink} 15%, ${C.ia(
          0.9,
        )} 27%, ${C.ia(0.55)} 45%, ${C.ia(0.15)} 66%, transparent 82%)`,
      }}
    />

    <div
      style={{
        position: "absolute",
        top: SQ_TOP,
        left: 0,
        width: 1080,
        height: 1080,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "flex-end",
        padding: "0 88px 104px 88px",
      }}
    >
      <div
        style={{
          fontFamily: mono,
          fontSize: 21,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: C.steel,
          marginBottom: 28,
        }}
      >
        Sparr
      </div>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1.22,
          letterSpacing: 0,
          color: C.bone,
          direction: "rtl",
          textAlign: "right",
          textShadow: `0 4px 42px ${C.ia(0.85)}`,
        }}
      >
        ما في آلة
        <br />
        <span style={{ color: C.red }}>بتتراجع</span>
      </div>
      <div
        style={{ width: 148, height: 3, backgroundColor: C.red, marginTop: 26 }}
      />
    </div>

    <Img
      src={staticFile("reel-ar/mark_white.png")}
      style={{
        position: "absolute",
        top: SQ_TOP + 64,
        left: 88,
        width: 74,
        opacity: 0.9,
      }}
    />
  </AbsoluteFill>
);
