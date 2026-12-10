import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * The Reels-tab cover.
 *
 * A COVER IS NOT AN OPENING FRAME (§13c). The opening frame here is a single
 * glove in macro, and at 200px that is an unreadable brown shape — worse, it is
 * a *boxing* shape, which is the one thing this reel must not look like in a
 * grid of thirteen boxing reels.
 *
 * So the cover is the gi. Two men in white jackets against a dark mat is a high
 * contrast pair of SHAPES, legible before any detail is, and it is the first gi
 * this account has ever put on its grid. The line says the rest.
 *
 * The Reels tab crops to the CENTRE SQUARE, y 480–1560 of this 1080x1920 frame.
 * Everything that matters lives inside it. The mark sits top-left because the
 * subject and the RTL type both live right.
 */
const SQ_TOP = 480;

export const SparrFightersCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <AbsoluteFill style={{ transform: "scale(1.04)" }}>
      <OffthreadVideo
        src={staticFile("reel-fighters/clips/07_gi.mp4")}
        startFrom={46}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        muted
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(to top, ${C.ia(0.95)} 10%, ${C.ia(
          0.6,
        )} 36%, ${C.ia(0.18)} 64%, transparent 82%)`,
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
        padding: "0 76px 70px 76px",
      }}
    >
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: C.bone,
          direction: "rtl",
          textAlign: "right",
          whiteSpace: "nowrap",
          textShadow: `0 4px 46px ${C.ia(0.8)}`,
        }}
      >
        مش تطبيق <span style={{ color: C.red }}>ملاكمة</span>
      </div>
      <div
        style={{
          marginTop: 24,
          width: 190,
          height: 4,
          backgroundColor: C.red,
        }}
      />
    </div>

    <Img
      src={staticFile("reel-ar/wordmark_white.png")}
      style={{
        position: "absolute",
        top: SQ_TOP + 58,
        left: 76,
        width: 238,
        opacity: 0.92,
      }}
    />

    <div
      style={{
        position: "absolute",
        top: SQ_TOP + 126,
        left: 78,
        fontFamily: mono,
        fontSize: 19,
        letterSpacing: "0.24em",
        textTransform: "uppercase",
        color: C.ba(0.42),
      }}
    >
      1993
    </div>
  </AbsoluteFill>
);
