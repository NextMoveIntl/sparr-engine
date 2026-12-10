import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, poppins } from "../SparrTrailer/tokens";
import { useSplit, wordDelay } from "./motion";

type Props = {
  text: string;
  size: number;
  color?: string;
  /** words (0-indexed) painted in Sparr red */
  accentWords?: number[];
  delay?: number;
  step?: number;
  align?: "left" | "center";
  split?: boolean;
};

/**
 * Kinetic type: each word slams up into place on its own beat with a slight
 * over-rotation, and the whole line carries a red chromatic ghost for the
 * first few frames of the cut. This is the reel's main visual engine — the
 * copy IS the content, so the type has to carry all the motion.
 */
export const KineticLine: React.FC<Props> = ({
  text,
  size,
  color = C.white,
  accentWords = [],
  delay = 0,
  step = 3,
  align = "left",
  split = true,
}) => {
  const frame = useCurrentFrame();
  const splitOffset = useSplit();
  const words = text.split(" ");

  const body = (ghost: boolean) => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: `0 ${size * 0.22}px`,
        justifyContent: align === "center" ? "center" : "flex-start",
        fontFamily: poppins,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.02,
        letterSpacing: -size * 0.035,
        textTransform: "uppercase",
      }}
    >
      {words.map((w, i) => {
        const at = delay + wordDelay(i, step);
        const o = interpolate(frame, [at, at + 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const y = interpolate(frame, [at, at + 9], [size * 0.55, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.back(2.2)),
        });
        const rot = interpolate(frame, [at, at + 11], [4.5, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <span
            key={`${w}-${i}`}
            style={{
              display: "inline-block",
              opacity: ghost ? o * 0.55 : o,
              transform: `translateY(${y}px) rotate(${rot}deg)`,
              color: ghost ? C.red : accentWords.includes(i) ? C.red : color,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );

  if (!split || splitOffset < 0.4) return body(false);

  return (
    <div style={{ position: "relative" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${-splitOffset}px)`,
          mixBlendMode: "screen",
        }}
      >
        {body(true)}
      </div>
      {body(false)}
    </div>
  );
};
