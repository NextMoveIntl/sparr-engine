import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import type { Cap, Chapter } from "./config";

const ease = (f: number, a: number, b: number, from: number, to: number, e = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lin = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const SAFE_W = 888;

/**
 * House line, kept from the earlier Sparr reels: bottom-right, RTL, one red
 * hairline. The motion is the new part: words rise in on a soft stagger (no
 * overshoot, no slam), and the whole line settles upward a few pixels as it leaves.
 */
export const Caption: React.FC<{ cap: Cap; t: number; bottom?: number }> = ({ cap, t, bottom = 470 }) => {
  const f = (t - cap.t0) * 30;
  const len = (cap.t1 - cap.t0) * 30;
  if (f < -1 || f > len + 8) return null;
  const lines = cap.text.split("\n");
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.max(60, Math.min(92, Math.floor(SAFE_W / (longest * 0.6))));
  const out = lin(f, len - 6, len + 4, 1, 0);
  const lift = ease(f, len - 6, len + 4, 0, -10, Easing.in(Easing.quad));
  const rule = ease(f, 4, 26, 0, 132);
  let wi = 0;
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "flex-end",
        padding: `0 90px ${bottom}px 90px`,
        opacity: out,
        transform: `translateY(${lift}px)`,
      }}
    >
      <div style={{ direction: "rtl", textAlign: "right" }}>
        {lines.map((line, li) => (
          <div
            key={li}
            style={{
              fontFamily: ALEX,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 1.26,
              color: C.bone,
              whiteSpace: "nowrap",
              textShadow: `0 2px 24px ${C.ia(0.55)}`,
            }}
          >
            {line.split(" ").map((w, i, a) => {
              const k = wi++;
              const p = ease(f, k * 3.2, k * 3.2 + 12, 0, 1);
              const hot = cap.accent?.includes(w);
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    opacity: p,
                    transform: `translateY(${(1 - p) * 20}px)`,
                    filter: p < 1 ? `blur(${(1 - p) * 3}px)` : undefined,
                    color: hot ? C.red : C.bone,
                    marginLeft: i < a.length - 1 ? "0.26em" : 0,
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        ))}
        <div style={{ width: rule, height: 4, backgroundColor: C.red, marginTop: 20, marginLeft: "auto" }} />
      </div>
    </AbsoluteFill>
  );
};

/** Chapter card: a thin numeral, the name, one word for the job. Top-right, over the dark. */
export const ChapterCard: React.FC<{ ch: Chapter; t: number }> = ({ ch, t }) => {
  const f = (t - ch.t0) * 30;
  const len = (ch.t1 - ch.t0) * 30;
  if (f < 0 || f > len + 10) return null;
  const inn = ease(f, 0, 16, 0, 1);
  const out = lin(f, len - 6, len + 8, 1, 0);
  const rule = ease(f, 6, 30, 0, 220);
  return (
    <AbsoluteFill
      style={{ alignItems: "flex-end", justifyContent: "flex-start", padding: "190px 90px 0 90px", opacity: out }}
    >
      <div style={{ direction: "rtl", textAlign: "right", transform: `translateY(${(1 - inn) * -18}px)`, opacity: inn }}>
        <div style={{ fontFamily: ALEX, fontWeight: 300 as never, fontSize: 210, lineHeight: 0.9, color: C.ra(0.9) }}>{ch.n}</div>
        <div style={{ width: rule, height: 3, backgroundColor: C.red, margin: "14px 0 18px auto" }} />
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 96, lineHeight: 1.1, color: C.bone }}>{ch.name}</div>
        <div style={{ fontFamily: mono, fontSize: 26, letterSpacing: "0.3em", color: C.steel, direction: "rtl", marginTop: 8 }}>
          {ch.job}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** small floating label pinned to a projected point */
export const Tag: React.FC<{ x: number; y: number; text: string; a: number; color?: string; align?: "r" | "l" | "c" }> = ({
  x,
  y,
  text,
  a,
  color = C.bone,
  align = "c",
}) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${align === "c" ? "-50%" : align === "r" ? "0" : "-100%"}, -50%)`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 600,
        fontSize: 40,
        color,
        direction: "rtl",
        whiteSpace: "nowrap",
        padding: "6px 14px",
        background: C.ia(0.55),
        borderRadius: 6,
        borderLeft: `3px solid ${C.red}`,
      }}
    >
      {text}
    </div>
  );
