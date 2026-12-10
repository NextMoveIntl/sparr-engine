import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";

/**
 * The Reels-tab cover.
 *
 * ⚠️ A COVER IS NOT AN OPENING FRAME. The tab crops to the centre square —
 * y 480–1560 of the 1080x1920 frame — so everything that has to survive lives
 * inside that band, and the frame is composed for the crop rather than for the
 * reel.
 *
 * It carries the hook and not the subject. "نفس الأربع شباب" is the one line in
 * the reel a fighter can claim about himself in the half second a thumbnail
 * gets, and it is a fact about his week rather than a verdict on it — the same
 * rule that rewrote #11 before it shipped. A cover that said "شرح التطبيق"
 * would be a table of contents, which is the draft #11 threw away.
 *
 * Judge it at 200px before anything else. If the two figures are not readable
 * as two people at that size, the cover has failed however good it looks here.
 */
export const SparrExplainCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
    <Img
      src={staticFile("reel-explain/ui/cover_still.png")}
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: "scale(1.06)",
      }}
    />

    {/* Same scrim stack as every live shot in the reel, plus a heavier floor:
        the type sits low in the centre square and needs a ground under it. */}
    <AbsoluteFill
      style={{
        background: `linear-gradient(to top, ${C.ia(0.94)} 0%, ${C.ia(
          0.8,
        )} 26%, ${C.ia(0.2)} 56%, transparent 76%)`,
      }}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(to bottom, ${C.ia(0.5)} 0%, transparent 22%)`,
      }}
    />

    {/* Everything below is inside y 480–1560. */}
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "flex-end",
        padding: "0 88px 400px 88px",
        direction: "rtl",
        textAlign: "right",
      }}
    >
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 104,
          lineHeight: 1.16,
          letterSpacing: 0,
          color: C.bone,
        }}
      >
        <span style={{ color: C.red }}>نفس</span> الأربع شباب
      </div>
      <div
        style={{
          marginTop: 26,
          marginLeft: "auto",
          width: 210,
          height: 5,
          backgroundColor: C.red,
        }}
      />
    </AbsoluteFill>
  </AbsoluteFill>
);
