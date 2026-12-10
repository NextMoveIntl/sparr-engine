import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, mono } from "../SparrPartnerReel/tokens";

/**
 * Instagram Story-highlight cover — the circular badge above the grid.
 *
 * This one is NOT about Brave Boxing. It is the cover for the **GYMS** highlight,
 * the tray every gym Sparr signs will be added to, so it has to be generic,
 * reusable and legible when Instagram crops it to a circle and serves it at
 * roughly 64px. Brave's Story is simply the first thing inside it.
 *
 * Three rules the size forces, and the small size is the whole brief:
 *  - Render square, compose inside the INSCRIBED CIRCLE. The corners are gone.
 *  - One shape, no type. A word at 64px is a smudge; the covers that read are
 *    a single glyph with a lot of air around it. The mono label below is at
 *    ~9px on a phone and exists only so the exported PNG is self-identifying —
 *    it sits outside the circle and Instagram never shows it.
 *  - Red ground, not ink. The profile avatar was moved to red `#C21026` in
 *    August for exactly this reason: a dark disc inside a dark feed disappears,
 *    and a saturated red one is the only thing that reads at badge size.
 *
 * The glyph is the Sparr logomark itself, from the brand asset. It is never
 * redrawn — the hand-drawn icon set was rejected on legibility, and a mark that
 * has to survive 64px is the last place to start improvising one.
 */
export const BraveHighlightCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.red }}>
    {/* the logomark's own 115° slash, at 4% ink, so the disc reads as material */}
    <AbsoluteFill
      style={{
        backgroundImage: `repeating-linear-gradient(115deg, ${C.ia(
          0.05,
        )} 0px, ${C.ia(0.05)} 1px, transparent 1px, transparent 15px)`,
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 42%, ${C.ba(
          0.10,
        )} 0%, transparent 62%)`,
      }}
    />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Img
        src={staticFile("reel-ar/mark_white.png")}
        style={{ width: 400, marginTop: -14 }}
      />
    </AbsoluteFill>
    {/* Outside the circle by design: Instagram crops this away. It is here so
        the exported file is identifiable in a folder six months from now. */}
    <div
      style={{
        position: "absolute",
        bottom: 34,
        width: "100%",
        textAlign: "center",
        fontFamily: mono,
        fontSize: 22,
        letterSpacing: "0.3em",
        color: C.ba(0.35),
      }}
    >
      HUBS
    </div>
  </AbsoluteFill>
);
