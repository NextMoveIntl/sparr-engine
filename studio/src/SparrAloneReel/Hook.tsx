import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { Field } from "./Network";

const ip = (f: number, i: number[], o: number[], easing?: (t: number) => number) =>
  interpolate(f, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/**
 * One layout for the hook, the end card and the cover — so the last frame of the
 * reel IS the first frame plus one word, and the loop replays the ask.
 * Everything sits inside the Reels-tab centre square (y 480–1560).
 */
export const L1_TOP = 740;
export const L2_TOP = 880;
export const DOT_Y = 1250;

export const HookLines: React.FC<{ frame: number; aloneAt: number; l1In?: number }> = ({
  frame,
  aloneAt,
  l1In,
}) => {
  const s1 = l1In === undefined ? frame : frame - l1In;
  const l1Scale = ip(s1, [0, 10], [1.05, 1], Easing.out(Easing.cubic));
  const l1Op = l1In === undefined ? 1 : ip(s1, [0, 6], [0, 1]);

  const s2 = frame - aloneAt;
  const l2Scale = ip(s2, [0, 7], [1.5, 1], Easing.out(Easing.cubic));
  const l2Blur = ip(s2, [0, 5], [16, 0]);
  const streak = ip(s2, [0, 3, 24], [0, 1, 0]);

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: L1_TOP,
          left: 0,
          width: 1080,
          textAlign: "center",
          direction: "rtl",
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 104,
          lineHeight: 1.22,
          letterSpacing: 0,
          whiteSpace: "nowrap",
          color: C.bone,
          opacity: l1Op,
          transform: `scale(${l1Scale})`,
          textShadow: `0 6px 50px ${C.ia(0.85)}`,
        }}
      >
        لا تنزّل سبار
      </div>
      {s2 >= 0 && (
        <>
          {/* A red light streak on the slam — the cut happening in the light. */}
          <div
            style={{
              position: "absolute",
              top: L2_TOP + 150,
              left: 0,
              width: 1080,
              height: 8,
              background: `linear-gradient(to right, transparent 5%, ${C.ra(0.95)} 50%, transparent 95%)`,
              transform: `scaleX(${0.3 + streak * 1.1})`,
              opacity: streak,
              filter: "blur(4px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: L2_TOP,
              left: 0,
              width: 1080,
              textAlign: "center",
              direction: "rtl",
              fontFamily: ALEX,
              fontWeight: 900,
              fontSize: 220,
              lineHeight: 1.22,
              letterSpacing: 0,
              whiteSpace: "nowrap",
              color: C.red,
              transform: `scale(${l2Scale})`,
              filter: l2Blur > 0.2 ? `blur(${l2Blur}px)` : undefined,
              textShadow: `0 0 70px ${C.ra(0.3)}`,
            }}
          >
            لحالك.
          </div>
        </>
      )}
    </>
  );
};

/** The one dot left when the field drops away on "لحالك". */
export const LoneDot: React.FC<{ frame: number }> = ({ frame }) => {
  const ph = (frame % 30) / 30;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={540} cy={DOT_Y} r={16 + ph * 40} fill="none" stroke={C.red} strokeWidth={2.4} opacity={(1 - ph) * 0.7} />
      <circle cx={540} cy={DOT_Y} r={12} fill={C.red} />
    </svg>
  );
};

export const HookCard: React.FC<{ aloneAt: number }> = ({ aloneAt }) => {
  const frame = useCurrentFrame();
  const s2 = frame - aloneAt;
  // The crowd of dots is there from frame 0 and drops out on the word "alone",
  // leaving one. The picture says the word a beat after the voice does.
  const field = s2 < 0 ? 0.55 : ip(s2, [0, 5], [0.55, 0]);
  const push = ip(frame, [0, 96], [1.0, 1.06]);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {field > 0 && <Field opacity={field} scale={push} />}
      {s2 >= 0 && <LoneDot frame={s2} />}
      <HookLines frame={frame} aloneAt={aloneAt} />
    </AbsoluteFill>
  );
};
