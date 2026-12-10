import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * Reels-tab cover — the house card, copied, not redesigned (§21d: a cover is
 * judged in the row). A frame of the reel's own footage, the scrim, wordmark
 * top-left, the line bottom-right in Alexandria Black with one red word, the
 * red rule under it. Everything inside the centre square, y 480–1560.
 *
 * The frame is `read` — two fighters mid-exchange in smoke, the shot the reel
 * draws the prediction over. Two bodies still read as two bodies at 200px.
 */
const SQ_TOP = 480;

export const SparrRingIQCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <AbsoluteFill style={{ transform: "scale(1.05)" }}>
      <OffthreadVideo
        src={staticFile("reel-ringiq/clips/read.mp4")}
        startFrom={30}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        muted
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(to top, ${C.ia(0.95)} 10%, ${C.ia(0.62)} 36%, ${C.ia(0.18)} 64%, transparent 82%)`,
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
          fontSize: 84,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: C.bone,
          direction: "rtl",
          textAlign: "right",
          whiteSpace: "nowrap",
          textShadow: `0 4px 46px ${C.ia(0.85)}`,
        }}
      >
        أفضل ملاكم <span style={{ color: C.red }}>بالعالم</span>
      </div>
      <div
        style={{
          marginTop: 22,
          fontFamily: ALEX,
          fontWeight: 700,
          fontSize: 52,
          letterSpacing: 0,
          color: C.ba(0.72),
          direction: "rtl",
        }}
      >
        كان عنده شغلة وحدة
      </div>
      <div style={{ marginTop: 26, width: 190, height: 4, backgroundColor: C.red }} />
    </div>
    <Img
      src={staticFile("reel-ar/wordmark_white.png")}
      style={{ position: "absolute", top: SQ_TOP + 58, left: 76, width: 238, opacity: 0.92 }}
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
      RING IQ
    </div>
  </AbsoluteFill>
);
