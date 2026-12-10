import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * SparrSchoolsReel — the Reels-tab cover, built 2026-09-10.
 *
 * ⚠️ THE REEL SHIPPED WITHOUT ONE. It was the last open item on 2026-09-09 and it
 * was never made; the reel posted anyway and did 1,063 organic reach. This is the
 * retrofit, and an Instagram reel cover can be changed after posting.
 *
 * §13c, applied rather than rediscovered: `01_ring` is one lit figure standing
 * between two heavy bags — two black vertical masses with a body between them,
 * which is the exact shape the Brave cover was rebuilt around. The board frames
 * were passed over: a tier board is legible at render size and turns to grey mush
 * at 200px, and it would advertise the format instead of the argument.
 *
 * The line is the reel's own opening sentence, split — cover and voice in one
 * register (§14g). Mark top-LEFT, away from the subject and the RTL type.
 */
const SQ_TOP = 480;

export const SparrSchoolsCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <AbsoluteFill style={{ transform: "scale(1.06)" }}>
      <OffthreadVideo
        src={staticFile("reel-schools/clips/01_ring.mp4")}
        startFrom={52}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        muted
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(to top, ${C.ia(0.95)} 10%, ${C.ia(
          0.6,
        )} 33%, ${C.ia(0.16)} 61%, transparent 79%)`,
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
          fontSize: 94,
          lineHeight: 1.24,
          letterSpacing: 0,
          color: C.bone,
          direction: "rtl",
          textAlign: "right",
          textShadow: `0 4px 42px ${C.ia(0.85)}`,
        }}
      >
        كوبا زي الأردن
        <br />
        <span style={{ color: C.red }}>عشر ملايين</span>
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
