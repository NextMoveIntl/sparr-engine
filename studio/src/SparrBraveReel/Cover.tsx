import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * The Reels-tab cover.
 *
 * Reels stay off the main grid, but the Reels tab is a grid too and it crops
 * the cover to the CENTRE SQUARE: y 480–1560 of this 1080x1920 frame. Nothing
 * that matters goes above 480 or below 1560.
 *
 * REJECTED FIRST PASS, and the reason is worth keeping. The cover was originally
 * the hall wide — the same frame that opens the reel — on the argument that
 * perspective survives a downscale where bodies do not. Musab's note: *"the scene
 * you chose is bad"*, and he was right. That argument holds for an OPENING shot,
 * which has motion, a cut coming, and a line arriving on top of it. A cover is a
 * still in a grid competing with eleven other stills, and there it just read as
 * an empty room: figures scattered small, no subject, no focal point.
 *
 * **An opening frame and a cover are different jobs.** An opener establishes a
 * place. A cover has to survive being one thumbnail among many, which means ONE
 * subject, doing ONE readable thing, with contrast around it.
 *
 * What replaced it: a fighter mid-guard between two heavy bags. It works at
 * 200px for the same reason the hall did not — two black vertical masses with a
 * lit figure between them is a shape, and the shape is legible before any detail
 * is. Also chosen over the pad-work frames, which are better lit and higher
 * energy but have the fighter grinning straight down the lens on every frame —
 * friendly, and the wrong register for the reel it fronts.
 */
const SQ_TOP = 480;

export const SparrBraveCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/* scaled and pushed left: at 1.05 with no offset the fighter sits hard on
        the right edge with the mark on top of his head. */}
    <AbsoluteFill style={{ transform: "scale(1.06) translateX(-34px)" }}>
      <OffthreadVideo
        src={staticFile("reel-brave/clips/04_bag.mp4")}
        startFrom={18}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        muted
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(to top, ${C.ia(0.94)} 8%, ${C.ia(
          0.58,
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
        padding: "0 88px 112px 88px",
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
        Sparr × Brave Boxing
      </div>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 104,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: C.bone,
          direction: "rtl",
          textAlign: "right",
          textShadow: `0 4px 42px ${C.ia(0.8)}`,
        }}
      >
        أول نادٍ على <span style={{ color: C.red }}>Sparr</span>
      </div>
      <div style={{ width: 148, height: 3, backgroundColor: C.red, marginTop: 26 }} />
    </div>

    <Img
      src={staticFile("reel-ar/mark_white.png")}
      // top-LEFT, not top-right: the subject and the RTL type both live on the
      // right of this frame, and the mark was landing on the fighter's head.
      // On the left it sits on a black bag, which is the quietest area of the
      // picture and the only place a white mark reads without competing.
      style={{ position: "absolute", top: SQ_TOP + 60, left: 88, width: 74, opacity: 0.92 }}
    />
  </AbsoluteFill>
);
