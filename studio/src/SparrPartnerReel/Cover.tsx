import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { ALEX, C, mono } from "./tokens";

/**
 * The Reels-tab cover.
 *
 * The reel itself stays OFF the main grid (decided 2026-08-28 — the grid is the
 * product page a gym owner reads for two seconds, the Reels tab is where video
 * lives). But the Reels tab is a grid too, and it crops the cover to the CENTRE
 * SQUARE: y 480–1560 of this 1080x1920 frame. Everything that has to survive
 * that crop sits inside it. Nothing important goes above y=480 or below y=1560.
 */
const SQ_TOP = 480;

export const SparrPartnerCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/* the still bag — the hook frame, and the one image that reads at 200px */}
    <AbsoluteFill style={{ transform: "scale(1.06)" }}>
      <OffthreadVideo
        src={staticFile("reel-ar/clips/01_bag.mp4")}
        startFrom={26}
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

    {/* everything below lives inside the square crop */}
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
        padding: "0 88px 118px 88px",
      }}
    >
      <div
        style={{
          fontFamily: mono,
          fontSize: 21,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: C.steel,
          marginBottom: 30,
        }}
      >
        Sparr
      </div>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 112,
          lineHeight: 1.2,
          color: C.bone,
          direction: "rtl",
          textAlign: "right",
          textShadow: `0 4px 42px ${C.ia(0.8)}`,
        }}
      >
        الكيس <span style={{ color: C.red }}>ما بيرد</span>
      </div>
      <div
        style={{ width: 148, height: 3, backgroundColor: C.red, marginTop: 28 }}
      />
    </div>

    <Img
      src={staticFile("reel-ar/mark_white.png")}
      style={{ position: "absolute", top: SQ_TOP + 64, right: 88, width: 74, opacity: 0.9 }}
    />
  </AbsoluteFill>
);
