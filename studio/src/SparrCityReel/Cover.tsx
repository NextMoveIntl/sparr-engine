import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * The Reels-tab cover.
 *
 * A COVER IS NOT AN OPENING FRAME (playbook §13c — Musab rejected reel #9's
 * first cover, which was its own opening shot). An opener has motion, a cut
 * coming and a line landing on it; a cover is one still among many thumbnails.
 * So this is not the reel's hook shot — that frame is two overlapping torsos and
 * at 200px it is one dark mass. This is 04_alone: **one lit figure against a
 * dark room**, which is a SHAPE, and a shape is legible before any detail is.
 *
 * The Reels tab crops to the CENTRE SQUARE, y 480–1560 of this 1080x1920 frame.
 * Everything that matters lives inside it.
 *
 * The mark sits top-LEFT because the subject and the RTL type both live right —
 * the other §13c rule from the Brave cover.
 */
const SQ_TOP = 480;

export const SparrCityCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <AbsoluteFill style={{ transform: "scale(1.05)" }}>
      <OffthreadVideo
        src={staticFile("reel-city/clips/04_alone.mp4")}
        startFrom={34}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        muted
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(to top, ${C.ia(0.94)} 8%, ${C.ia(
          0.55,
        )} 34%, ${C.ia(0.15)} 62%, transparent 80%)`,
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
        padding: "0 88px 108px 88px",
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
          fontSize: 94,
          lineHeight: 1.24,
          letterSpacing: 0,
          color: C.bone,
          direction: "rtl",
          textAlign: "right",
          textShadow: `0 4px 42px ${C.ia(0.85)}`,
        }}
      >
        تعرف ضربته
        <br />
        <span style={{ color: C.red }}>قبل أن يرميها</span>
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
