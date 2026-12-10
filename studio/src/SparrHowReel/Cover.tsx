import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * The Reels-tab cover.
 *
 * The Reels tab is a grid and it crops the cover to the CENTRE SQUARE — y
 * 480–1560 of this 1080x1920 frame. Everything that has to survive lives inside
 * that band; nothing important goes above 480 or below 1560.
 *
 * Bone rather than a frame grab, and that is a deliberate difference from
 * SparrPartnerCover. Reel #7's cover is a photograph because the reel is a
 * photograph. This one is an explainer, its own middle act is bone pages, and
 * the Reels tab currently has four dark tiles in it — a light one is the same
 * argument the Visual System makes about a row of three on the main grid.
 *
 * It is also the only thing that survives the 200px test with room to spare:
 * ink type on bone at this size reads at thumbnail, where a dark gym interior
 * turns into a smudge.
 */
const SQ_TOP = 480;

export const SparrHowCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bone }}>
    <div
      style={{
        position: "absolute",
        top: SQ_TOP,
        left: 0,
        width: 1080,
        height: 1080,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        padding: "72px 88px 0 88px",
      }}
    >
      <div
        style={{
          fontFamily: mono,
          fontSize: 22,
          letterSpacing: "0.24em",
          textTransform: "uppercase",
          color: C.steel,
          marginBottom: 26,
        }}
      >
        Sparr
      </div>

      <div
        style={{
          direction: "rtl",
          textAlign: "right",
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 128,
          lineHeight: 1.16,
          letterSpacing: 0,
          color: C.ink,
        }}
      >
        هيك <span style={{ color: C.red }}>بتشتغل</span>
      </div>

      <div
        style={{
          width: 210,
          height: 5,
          backgroundColor: C.red,
          margin: "30px 2px 0 auto",
        }}
      />

      {/* One screen, the most recognisable one. It sits low inside the square so
          the type takes the top half — at 200px the type is the whole cover and
          the screen is texture. */}
      <Img
        src={staticFile("reel-how/ui/screen_host.png")}
        style={{
          position: "absolute",
          top: 432,
          left: 399,
          height: 600,
          width: "auto",
          borderRadius: 22,
          boxShadow: `0 30px 68px ${C.ia(0.28)}`,
          border: `1px solid ${C.ia(0.1)}`,
        }}
      />
    </div>
  </AbsoluteFill>
);
