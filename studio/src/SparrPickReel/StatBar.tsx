import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, poppins } from "../SparrTrailer/tokens";

/**
 * One stat row from the select screen. The whole self-ID mechanic rides on
 * these: every archetype gets one maxed bar (the flex) and one near-empty bar
 * (the flaw). Pure roast content doesn't get claimed — nobody reshares an
 * insult about themselves. A full red bar next to an empty one reads in a
 * glance, which is all the time a 1.6s cut gives you.
 */
export const StatBar: React.FC<{
  label: string;
  /** 0..1 fill */
  value: number;
  /** the number that counts up on the right */
  display: number;
  tone: "hot" | "cold";
  delay?: number;
}> = ({ label, value, display, tone, delay = 0 }) => {
  const frame = useCurrentFrame();

  const p = interpolate(frame, [delay, delay + 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const opacity = interpolate(frame, [delay, delay + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // The weak stat reads as steel, not gray — at phone size a #555 fill on a
  // dark track disappears entirely and the flaw stops registering, which kills
  // half the joke. Length carries the meaning; colour just has to be visible.
  const fill = tone === "hot" ? C.red : C.steel;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, opacity, marginTop: 16 }}>
      {/* Single-word labels only — a two-word label wraps at this width and
          knocks the bar out of alignment with its own row. */}
      <div
        style={{
          width: 300,
          whiteSpace: "nowrap",
          fontFamily: poppins,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: 4,
          color: C.steel,
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>

      <div style={{ position: "relative", flex: 1, height: 18, backgroundColor: C.wa(0.08) }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * value * 100}%`, backgroundColor: fill }} />
        {/* segment ticks — reads as a readout, not a progress bar */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(90deg, transparent 0px, transparent 17px, ${C.black} 17px, ${C.black} 21px)`,
          }}
        />
      </div>

      <div
        style={{
          width: 76,
          textAlign: "right",
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 30,
          color: tone === "hot" ? C.white : C.steel,
          letterSpacing: -1,
        }}
      >
        {String(Math.round(p * display)).padStart(2, "0")}
      </div>
    </div>
  );
};
