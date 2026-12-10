import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CAPTIONS } from "./captions";
import { FPS, LIGHT, NO_CAPTION, type Line, type Statement } from "./edl";

/**
 * Latin display type is Alexandria Black, ALL-CAPS (brand §4: motion uses Alexandria,
 * marketing display is all-caps). Width model measured for Alexandria Black caps:
 * ~0.74em average advance, so a line is sized to fit rather than wrapped.
 */
const CAP_W = 0.74;
const fit = (text: string, max: number, min: number, safe = 904) =>
  Math.max(min, Math.min(max, Math.floor(safe / (text.length * CAP_W))));

const inRanges = (f: number, rs: [number, number][]) => rs.some(([a, b]) => f >= a && f < b);

/** Word-by-word captions for the whole read. The active word is red; each group rises
 *  in as one and each word pops as it is spoken — the voice and the eye on one beat.
 *  Sits in the band under the plate / above the IG caption strip. */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  if (inRanges(frame, NO_CAPTION)) return null;
  const t = frame / FPS;
  const gi = CAPTIONS.findIndex((g, i) => {
    const next = CAPTIONS[i + 1];
    const end = Math.min(g.e + 0.35, next ? next.s : g.e + 0.35);
    return t >= g.s - 0.04 && t < end;
  });
  if (gi < 0) return null;
  const g = CAPTIONS[gi];
  const light = inRanges(frame, LIGHT);
  const gf = frame - Math.round(g.s * FPS);
  const rise = interpolate(gf, [-1, 5], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const op = interpolate(gf, [-1, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const text = g.w.map((w) => w.t).join(" ");
  const size = fit(text, 76, 52, 880);

  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div
        style={{
          position: "absolute", top: 1318, width: 1080, textAlign: "center",
          fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: 1.1, letterSpacing: -size * 0.015,
          whiteSpace: "nowrap", opacity: op, transform: `translateY(${rise}px)`,
          textShadow: light ? "none" : `0 4px 30px ${C.ia(0.85)}, 0 2px 6px ${C.ia(0.7)}`,
        }}
      >
        {g.w.map((w, i) => {
          const wf = frame - Math.round(w.s * FPS);
          const on = t >= w.s && (i === g.w.length - 1 || t < g.w[i + 1].s);
          const pop = interpolate(wf, [0, 3, 7], [1, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const shown = wf >= -1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: i < g.w.length - 1 ? size * 0.26 : 0,
                color: on ? C.red : light ? C.ink : C.bone,
                opacity: shown ? 1 : 0.28,
                transform: `scale(${shown ? pop : 1})`,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** A burned line over footage: words slam up one after another, red hairline under. */
export const BurnLine: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = line.text.split(" ");
  const size = fit(line.text, 118, 70);
  const out = interpolate(frame, [line.len - 6, line.len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rule = interpolate(frame, [6, 22], [0, 170], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 88px 520px 88px", opacity: out }}>
      <div
        style={{
          fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: 1.05, letterSpacing: -size * 0.02,
          color: C.bone, whiteSpace: "nowrap", textShadow: `0 6px 44px ${C.ia(0.8)}`,
        }}
      >
        {words.map((w, i) => {
          const sp = spring({ frame: frame - i * 3, fps, config: { damping: 14, stiffness: 190, mass: 0.6 } });
          return (
            <span
              key={i}
              style={{
                display: "inline-block", marginRight: i < words.length - 1 ? size * 0.24 : 0,
                color: w === line.accent ? C.red : undefined,
                opacity: Math.min(1, sp * 1.4),
                transform: `translateY(${(1 - sp) * 70}px) rotate(${(1 - sp) * (i % 2 ? 3 : -3)}deg)`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      <div style={{ marginTop: 22, width: rule, height: 4, backgroundColor: C.red }} />
    </AbsoluteFill>
  );
};

/** A statement page: big words that land on their syllable, one red. */
export const StatementPage: React.FC<{ s: Statement }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dark = s.ground === "ink";
  const shutter = interpolate(frame, [s.len - 2, s.len], [0, 3.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kick = s.kickerAt ?? 1e9;
  const kIn = interpolate(frame, [kick, kick + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const size = s.size ?? 200;
  const stacked = !!s.stack;
  // camera shake on each landing, decaying — the word hits the frame
  let shake = 0;
  for (const w of s.words) {
    const d = frame - w.at;
    if (d >= 0 && d < 10) shake += (1 - d / 10) * (d % 2 ? 1 : -1) * 7;
  }
  const creep = interpolate(frame, [0, s.len], [1, 1.04]);
  return (
    <AbsoluteFill style={{ backgroundColor: dark ? C.ink : C.bone, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(115deg, ${dark ? C.ba(0.035) : C.ia(0.035)} 0px, ${dark ? C.ba(0.035) : C.ia(0.035)} 1px, transparent 1px, transparent 13px)`,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center", alignItems: "flex-start", padding: "0 88px 180px 88px",
          transform: `translate(${shake}px, ${-shake * 0.5}px) scale(${creep})`,
          filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined,
        }}
      >
        <div style={{ display: "flex", flexDirection: stacked ? "column" : "row", gap: stacked ? 0 : size * 0.22, alignItems: stacked ? "flex-start" : "baseline" }}>
          {s.words.map((w, i) => {
            const sp = spring({ frame: frame - w.at, fps, config: { damping: 12, stiffness: 220, mass: 0.7 } });
            const landed = frame >= w.at;
            // in a stacked list, a word that has been said steps back to steel
            const nextAt = s.words[i + 1]?.at ?? 1e9;
            const spent = !!s.dim && frame >= nextAt;
            return (
              <div
                key={i}
                style={{
                  fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: stacked ? 0.98 : 1,
                  letterSpacing: -size * 0.03,
                  color: w.red ? C.red : spent ? C.steel : dark ? C.bone : C.ink,
                  opacity: landed ? Math.min(1, sp * 1.5) : 0,
                  transform: `scale(${landed ? 1.35 - 0.35 * sp : 1.35})`,
                  transformOrigin: "left center",
                }}
              >
                {w.t}
              </div>
            );
          })}
        </div>
        {s.kicker ? (
          <div
            style={{
              marginTop: 44, fontFamily: mono, fontWeight: 500, fontSize: 36, letterSpacing: 3,
              color: dark ? C.steel : C.ia(0.7), opacity: kIn, transform: `translateY(${(1 - kIn) * 16}px)`,
              maxWidth: 900, lineHeight: 1.35,
            }}
          >
            {s.kicker}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
