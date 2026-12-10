import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, MISTAKES, type Chunk } from "./captions";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/* ------------------------------------------------------------- captions -- */

/**
 * Word by word, on the voice. Every word of the chunk is laid out from the start
 * (invisible until spoken) so nothing reflows as words arrive. A word rises 16 px
 * and un-blurs in 4 frames; red words are the one idea of the line.
 */
const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 150 : c.words.length > 4 ? 84 : 94;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: `0 70px ${c.big ? 560 : 520}px` }}>
      <div
        style={{
          direction: "rtl",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: Math.round((c.big ? 150 : 90) * 0.3),
          rowGap: 0,
          maxWidth: 900,
          opacity: out,
          transform: `translateY(${(1 - out) * -12}px)`,
        }}
      >
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          return (
            <span
              key={i}
              style={{
                fontFamily: ALEX,
                fontWeight: c.big ? 900 : 800,
                fontSize: size,
                lineHeight: 1.22,
                color: w.hot ? C.red : C.bone,
                opacity: p,
                display: "inline-block",
                whiteSpace: "nowrap",
                transform: `translateY(${(1 - p) * 16}px) scale(${live && !c.big ? 1.04 : 1})`,
                filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                textShadow: `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ t: number }> = ({ t }) => (
  <>
    {CHUNKS.map((c, i) => (
      <ChunkView key={i} c={c} t={t} />
    ))}
  </>
);

/* -------------------------------------------------------------- tracker -- */

/**
 * The open loop: five boxes, number five held as a question from «وآخر واحد»
 * until it is said. The live box is red and names the mistake under it.
 */
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const show = ease(t, 0.1, 0.5) * (1 - ease(t, 50.85, 51.2));
  if (show <= 0.01) return null;
  let active = -1;
  MISTAKES.forEach((m, i) => {
    if (t >= m.t - 0.02) active = i;
  });
  const q = t >= 3.38 && t < 25.18; // «وآخر واحد؟» — five is a question until it is named
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
  const label = active >= 0 ? MISTAKES[active] : null;
  const labIn = label ? ease(t, label.t + 0.05, label.t + 0.35) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: show }}>
      <div style={{ direction: "rtl", display: "flex", gap: 14 }}>
        {MISTAKES.map((m, i) => {
          const isOn = i === active;
          const done = i < active;
          const pop = ease(t, 0.1 + i * 0.07, 0.4 + i * 0.07);
          const hit = isOn ? 1 - ease(t, m.t, m.t + 0.3) : 0;
          const five = i === 4;
          return (
            <div
              key={i}
              style={{
                width: 92,
                height: 92,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: isOn ? C.red : done ? C.ba(0.1) : C.ia(0.55),
                border: `2px solid ${isOn ? C.red : five && q ? C.ra(0.45 + 0.55 * pulse) : done ? C.ba(0.22) : C.ba(0.2)}`,
                transform: `translateY(${(1 - pop) * -20}px) scale(${1 + hit * 0.18})`,
                opacity: pop,
                boxShadow: isOn ? `0 0 ${30 + 30 * hit}px ${C.ra(0.55)}` : five && q ? `0 0 ${22 * pulse}px ${C.ra(0.5)}` : "none",
              }}
            >
              <span
                style={{
                  fontFamily: ALEX,
                  fontWeight: 900,
                  fontSize: 54,
                  color: isOn ? C.bone : done ? C.ba(0.55) : five && q ? C.red : C.steel,
                  lineHeight: 1,
                }}
              >
                {five && q ? "؟" : m.n}
              </span>
            </div>
          );
        })}
      </div>
      {label ? (
        <div
          style={{
            marginTop: 20,
            direction: "rtl",
            fontFamily: ALEX,
            fontWeight: 700,
            fontSize: 40,
            color: C.bone,
            opacity: labIn,
            transform: `translateY(${(1 - labIn) * 10}px)`,
            letterSpacing: "0.02em",
            textShadow: `0 2px 18px ${C.ia(0.9)}`,
          }}
        >
          {label.label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- big numerals -- */

/** a giant outlined numeral BEHIND the 3D (the canvas is transparent above the floor) */
export const BigNumeral: React.FC<{ t: number }> = ({ t }) => {
  const ends = [11.3, 15.26, 19.62, 25.18, 42.98];
  const i = MISTAKES.findIndex((m, k) => t >= m.t && t < ends[k]);
  if (i < 0) return null;
  const m = MISTAKES[i];
  const k = ease(t, m.t, m.t + 0.45);
  const out = 1 - ease(t, ends[i] - 0.25, ends[i]);
  const five = i === 4;
  const flash = 1 - ease(t, m.t + 0.05, m.t + 0.9);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: five ? 260 : 300 }}>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: five ? 1250 : 1050,
          lineHeight: 1,
          color: five ? C.ra(0.08 + 0.5 * flash) : "transparent",
          WebkitTextStroke: `${five ? 4 : 3}px ${C.ra(0.22 + 0.6 * flash)}`,
          opacity: k * out,
          transform: `scale(${1.12 - 0.12 * k})`,
        }}
      >
        {m.n}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the labels -- */

export const Tag: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean; size?: number }> = ({
  x,
  y,
  text,
  a,
  red = false,
  size = 40,
}) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * a})`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 700,
        fontSize: size,
        color: C.bone,
        direction: "rtl",
        whiteSpace: "nowrap",
        padding: "6px 16px",
        background: red ? C.red : C.ia(0.7),
        borderRight: red ? "none" : `4px solid ${C.red}`,
      }}
    >
      {text}
    </div>
  );

/* ---------------------------------------------------- W4 · the counter -- */

const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number) => String(n).replace(/\d/g, (d) => AR[+d]);

export const DayCounter: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 19.75, 20.0) * (1 - ease(t, 24.95, 25.18));
  if (a <= 0.01) return null;
  const day = Math.max(1, Math.min(30, Math.floor(1 + ((t - 19.7) / (22.02 - 19.7)) * 29)));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 335, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.steel }}>اليوم</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 96, color: C.bone, minWidth: 120, textAlign: "center" }}>{ar(day)}</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- W7d · three years -- */

export const ThreeYears: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 49.6, 49.85) * (1 - ease(t, 50.85, 51.05));
  if (a <= 0.01) return null;
  const s = ease(t, 50.0, 50.28, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 400, opacity: a }}>
      <div style={{ position: "relative", direction: "rtl" }}>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 170, color: C.ba(1 - 0.5 * s), lineHeight: 1.1 }}>٣ سنين</div>
        <div
          style={{
            position: "absolute",
            left: -20,
            right: -20,
            top: "54%",
            height: 14,
            background: C.red,
            transformOrigin: "right center",
            transform: `scaleX(${s}) rotate(-4deg)`,
            boxShadow: `0 0 24px ${C.ra(0.6)}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

/** «ومن هون بيجي دور Sparr» — the name lands on the word */
export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 52.55, 52.72) * (1 - ease(t, 53.45, 53.75));
  if (a <= 0.01) return null;
  const s = ease(t, 52.55, 52.95, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, 52.7, 53.1, 0, 300);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 30% at 50% 47%, ${C.ia(0.75)}, transparent 70%)` }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 620, transform: `scale(${s})`, filter: `drop-shadow(0 6px 40px ${C.ia(0.8)})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
    </AbsoluteFill>
  );
};

/** the sign-off over the last second, gone before frame 0 comes round again */
export const Outro: React.FC<{ t: number; end: number }> = ({ t, end }) => {
  const a = ease(t, 61.62, 61.95) * (1 - ease(t, end - 0.45, end - 0.08));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 560, opacity: a }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 330, filter: `drop-shadow(0 4px 24px ${C.ia(0.9)})` }} />
    </AbsoluteFill>
  );
};
