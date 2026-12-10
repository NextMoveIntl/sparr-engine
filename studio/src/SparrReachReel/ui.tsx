import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, MISTAKES, type Chunk } from "./captions";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number) => String(n).replace(/\d/g, (d) => AR[+d]);
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;

/* ------------------------------------------------------------- captions -- */

/**
 * Word by word, on the voice. The whole chunk is laid out from the start (each word
 * invisible until spoken) so nothing reflows. A word rises and un-blurs in 4 frames,
 * the live word sits a hair larger, red words are the one idea of the line.
 */
const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 128 : c.words.length > 3 ? 84 : 94;
  const pad = c.top ? { justifyContent: "flex-start" as const, padding: "250px 70px 0" } : { justifyContent: "flex-end" as const, padding: `0 70px ${c.big ? 540 : 520}px` };
  return (
    <AbsoluteFill style={{ alignItems: "center", ...pad }}>
      <div
        style={{
          direction: "rtl",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: Math.round(size * 0.28),
          maxWidth: 940,
          opacity: out,
          transform: `translateY(${(1 - out) * -12}px)`,
        }}
      >
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = c.big ? ease(t, w.t - 0.03, w.t + 0.16, 1.25, 1, Easing.out(Easing.back(2))) : 1;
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
                transform: `translateY(${(1 - p) * 16}px) scale(${(live && !c.big ? 1.04 : 1) * pop})`,
                filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                textShadow: shadow,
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
 * Three boxes at the top from «ثلاث غلطات». The live one is red and names the mistake;
 * once its fix has been shown it turns bone with a tick. In the sparring scene each box
 * ticks again when he actually does the thing.
 */
const FIXED = [27.6, 32.6, 39.1];
const SPAR_TICKS = [64.62, 65.45, 66.42];
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a1 = ease(t, 19.86, 20.2) * (1 - ease(t, 42.55, 42.85));
  const a2 = ease(t, 58.6, 58.9) * (1 - ease(t, 67.5, 67.75));
  const show = Math.max(a1, a2);
  if (show <= 0.01) return null;
  const second = a2 > a1;
  let active = -1;
  if (!second) MISTAKES.forEach((m, i) => (t >= m.t - 0.02 ? (active = i) : null));
  const crossed = second && t >= 60.5 && t < 63.95; // «ما بتتعلمها عالكيس»
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: show }}>
      <div style={{ direction: "rtl", display: "flex", gap: 16, position: "relative" }}>
        {MISTAKES.map((m, i) => {
          const on = i === active;
          const fixed = second ? t >= SPAR_TICKS[i] : t >= FIXED[i];
          const t0 = second ? 58.6 : 19.86;
          const pop = ease(t, t0 + i * 0.09, t0 + 0.3 + i * 0.09);
          const hit = on ? 1 - ease(t, m.t, m.t + 0.3) : 0;
          const tickAt = second ? SPAR_TICKS[i] : FIXED[i];
          const tk = fixed ? 1 - ease(t, tickAt, tickAt + 0.3) : 0;
          const bg = fixed ? C.bone : on ? C.red : C.ia(0.6);
          return (
            <div
              key={i}
              style={{
                width: 96,
                height: 96,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: bg,
                border: `2px solid ${fixed ? C.bone : on ? C.red : C.ba(0.25)}`,
                transform: `translateY(${(1 - pop) * -20}px) scale(${1 + hit * 0.18 + tk * 0.2})`,
                opacity: pop,
                boxShadow: on && !fixed ? `0 0 ${30 + 30 * hit}px ${C.ra(0.55)}` : "none",
              }}
            >
              {fixed ? (
                <svg width={52} height={52} viewBox="0 0 24 24">
                  <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={C.ink} strokeWidth={3.2} strokeLinecap="square" />
                </svg>
              ) : (
                <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 56, color: on ? C.bone : C.steel, lineHeight: 1 }}>{m.n}</span>
              )}
            </div>
          );
        })}
        {crossed ? (
          <div
            style={{
              position: "absolute",
              left: -24,
              right: -24,
              top: "50%",
              height: 10,
              background: C.red,
              transformOrigin: "right center",
              transform: `scaleX(${ease(t, 60.5, 60.8, 0, 1, Easing.inOut(Easing.cubic))}) rotate(-6deg)`,
              boxShadow: `0 0 20px ${C.ra(0.6)}`,
            }}
          />
        ) : null}
      </div>
      <TrackerLabel t={t} active={active} second={second} />
    </AbsoluteFill>
  );
};

const TrackerLabel: React.FC<{ t: number; active: number; second: boolean }> = ({ t, active, second }) => {
  if (second) {
    const words = ["رجليك", "راسك", "الزاوية"];
    const i = SPAR_TICKS.reduce((k, s, j) => (t >= s ? j : k), -1);
    if (i < 0) return null;
    const a = ease(t, SPAR_TICKS[i], SPAR_TICKS[i] + 0.25);
    return <Label a={a} text={`${words[i]} ✓`} />;
  }
  if (active < 0) return null;
  const m = MISTAKES[active];
  const fixed = t >= FIXED[active];
  const a = fixed ? ease(t, FIXED[active], FIXED[active] + 0.3) : ease(t, m.t + 0.05, m.t + 0.35);
  return <Label a={a} text={fixed ? m.fix : m.label} red={!fixed} />;
};

const Label: React.FC<{ a: number; text: string; red?: boolean }> = ({ a, text, red }) => (
  <div
    style={{
      marginTop: 22,
      direction: "rtl",
      fontFamily: ALEX,
      fontWeight: 700,
      fontSize: 40,
      color: red ? C.bone : C.ink,
      background: red ? C.ia(0.7) : C.bone,
      borderRight: red ? `5px solid ${C.red}` : "none",
      padding: "6px 18px",
      opacity: a,
      transform: `translateY(${(1 - a) * 10}px)`,
    }}
  >
    {text}
  </div>
);

/* ---------------------------------------------------------- floor tags -- */

export const Tag: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean; size?: number; solid?: boolean }> = ({
  x,
  y,
  text,
  a,
  red = false,
  size = 40,
  solid = false,
}) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * a})`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 700,
        fontSize: size,
        color: solid ? C.ink : C.bone,
        direction: "rtl",
        whiteSpace: "nowrap",
        padding: "6px 16px",
        background: red ? C.red : solid ? C.bone : C.ia(0.7),
        borderRight: red || solid ? "none" : `4px solid ${C.red}`,
      }}
    >
      {text}
    </div>
  );

/** «فاتت»: a miss, stamped where the punch ended */
export const Miss: React.FC<{ x: number; y: number; t: number; at: number }> = ({ x, y, t, at }) => {
  const a = ease(t, at, at + 0.1) * (1 - ease(t, at + 0.8, at + 1.05));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.22, 1.5, 1, Easing.out(Easing.back(2.2)));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s}) rotate(-4deg)`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 900,
        fontSize: 54,
        color: C.bone,
        border: `3px solid ${C.bone}`,
        padding: "2px 16px",
        direction: "rtl",
        background: C.ia(0.45),
      }}
    >
      فاتت
    </div>
  );
};

/** a name under a fighter's feet */
export const Name: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean }> = ({ x, y, text, a, red }) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, 0) translateY(${(1 - a) * 12}px)`,
        opacity: a,
        textAlign: "center",
        direction: "rtl",
      }}
    >
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 44, color: C.bone, textShadow: shadow, whiteSpace: "nowrap" }}>{text}</div>
      <div style={{ height: 5, width: 70, margin: "8px auto 0", background: red ? C.red : C.bone }} />
    </div>
  );

/* -------------------------------------------------------- W1 · 2016 -- */

/** the year, huge and outlined, BEHIND the fighters (the canvas is transparent above the floor) */
export const Year: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 6.3, 6.75) * (1 - ease(t, 9.0, 9.5));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 300 }}>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 380,
          lineHeight: 1,
          color: C.ra(0.12),
          WebkitTextStroke: `4px ${C.ra(0.85)}`,
          opacity: a,
          letterSpacing: "-0.02em",
          transform: `scale(${1.1 - 0.1 * ease(t, 6.3, 7.4)})`,
        }}
      >
        2016
      </div>
    </AbsoluteFill>
  );
};

/** «٢١ ضربة قاضية»: the count runs up under Walters' name */
export const KO: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const a = ease(t, 10.28, 10.45) * (1 - ease(t, 11.7, 11.95));
  if (a <= 0.01) return null;
  const n = Math.round(ease(t, 10.32, 10.95, 0, 21, Easing.out(Easing.quad)));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", opacity: a, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 170, lineHeight: 1, color: C.red, textShadow: shadow }}>{ar(n)}</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.bone, marginTop: 6, textShadow: shadow }}>ضربة قاضية</div>
    </div>
  );
};

/** «وإيديه أطول من لوماتشينكو بكثير»: the two reaches as bars, the gap in red */
export const ReachBars: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 11.9, 12.2) * (1 - ease(t, 13.8, 14.05));
  if (a <= 0.01) return null;
  const k = ease(t, 12.0, 12.7, 0, 1, Easing.inOut(Easing.cubic));
  const gap = ease(t, 12.75, 13.05);
  const W = 760;
  const row = (name: string, cm: number, red: boolean, delay: number) => {
    const kk = ease(t, 12.0 + delay, 12.7 + delay, 0, 1, Easing.inOut(Easing.cubic));
    return (
      <div style={{ direction: "rtl", marginBottom: 26 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", width: W, marginBottom: 10 }}>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 38, color: C.bone }}>{name}</span>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 52, color: red ? C.red : C.bone }}>
            {ar(Math.round(cm * kk))} <span style={{ fontSize: 30, fontWeight: 700 }}>سم</span>
          </span>
        </div>
        <div style={{ width: W, height: 16, background: C.ba(0.12) }}>
          <div style={{ width: (W * (cm / 185)) * kk, height: 16, background: red ? C.red : C.bone }} />
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170, opacity: a }}>
      <div style={{ background: C.ia(0.55), padding: "30px 40px 10px", backdropFilter: "blur(6px)" }}>
        <div style={{ direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 32, color: C.steel, marginBottom: 18 }}>طول الإيدين</div>
        {row("والترز", 185, true, 0)}
        {row("لوماتشينكو", 166, false, 0.08)}
        <div style={{ direction: "rtl", fontFamily: ALEX, fontWeight: 900, fontSize: 46, color: C.red, opacity: gap * k, marginBottom: 14 }}>
          +{ar(19)} سم لوالترز
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** «فكيف…؟»: the open question, behind the 3D */
export const BigQ: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 17.9, 18.05) * (1 - ease(t, 18.5, 18.7));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140 }}>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 900,
          lineHeight: 1,
          color: C.ra(0.18),
          WebkitTextStroke: `4px ${C.ra(0.8)}`,
          opacity: a,
          transform: `scale(${ease(t, 17.9, 18.3, 1.2, 1)})`,
        }}
      >
        ؟
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ W6 · the crosshair -- */

export const Crosshair: React.FC<{ x: number; y: number; lock: number; a: number; red: boolean }> = ({ x, y, lock, a, red }) => {
  if (a <= 0.01) return null;
  const r = 120 - 55 * lock;
  const col = red ? C.red : C.bone;
  return (
    <svg style={{ position: "absolute", left: x - 200, top: y - 200, opacity: a }} width={400} height={400} viewBox="-200 -200 400 400">
      <circle r={r} fill="none" stroke={col} strokeWidth={4} />
      {[0, 90, 180, 270].map((d) => (
        <line key={d} x1={0} y1={-r - 26} x2={0} y2={-r + 18} stroke={col} strokeWidth={4} transform={`rotate(${d})`} />
      ))}
      <circle r={5} fill={col} />
    </svg>
  );
};

/* ------------------------------------------------- W8 · the numbers -- */

export const Stats: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 47.8, 48.1) * (1 - ease(t, 53.1, 53.4));
  if (a <= 0.01) return null;
  const loma = Math.round(ease(t, 49.95, 50.6, 0, 80, Easing.out(Easing.quad)));
  const walt = Math.round(ease(t, 51.75, 52.15, 0, 28, Easing.out(Easing.quad)));
  const wA = ease(t, 51.05, 51.25);
  const lA = ease(t, 49.1, 49.3);
  const col = (name: string, n: number, red: boolean, al: number, max: number) => (
    <div style={{ width: 420, textAlign: "center", opacity: al, direction: "rtl" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 200, lineHeight: 1, color: red ? C.red : C.bone, textShadow: shadow }}>{ar(n)}</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.bone, marginTop: 8, textShadow: shadow }}>{name}</div>
      <div style={{ height: 12, width: 300, margin: "16px auto 0", background: C.ba(0.12) }}>
        <div style={{ height: 12, width: (300 * n) / max, background: red ? C.red : C.bone, marginRight: 0 }} />
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 160, opacity: a }}>
      <div style={{ direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 38, color: C.steel, marginBottom: 20, opacity: ease(t, 47.9, 48.3) }}>
        ضربات أصابت · آخر {ar(4)} جولات
      </div>
      <div style={{ display: "flex", gap: 40 }}>
        {col("والترز", walt, false, wA, 80)}
        {col("لوماتشينكو", loma, true, lA, 80)}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------- W9 · after round seven -- */

export const RoundCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 53.55, 53.8) * (1 - ease(t, 57.1, 57.4));
  if (a <= 0.01) return null;
  const done = ease(t, 56.7, 56.95);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 18 }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((r) => {
          const seven = r === 7;
          const past = r <= 7;
          const hl = seven ? ease(t, 54.12, 54.4) : 0;
          return (
            <div
              key={r}
              style={{
                width: seven ? 64 : 40,
                height: seven ? 64 : 40,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: ALEX,
                fontWeight: 800,
                fontSize: seven ? 36 : 22,
                color: seven ? C.bone : past ? C.ba(0.8) : C.ba(0.25),
                background: seven ? C.ra(hl) : "transparent",
                border: `2px solid ${seven ? C.red : past ? C.ba(0.4) : C.ba(0.15)}`,
                opacity: r > 7 ? 1 - 0.75 * done : 1,
                textDecoration: r > 7 && done > 0.5 ? "line-through" : "none",
              }}
            >
              {ar(r)}
            </div>
          );
        })}
      </div>
      <div style={{ direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 38, color: C.steel, marginTop: 22, opacity: ease(t, 53.8, 54.2) }}>
        الجولات
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

/** «وعلى سبار»: the name lands on the word */
export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 67.98, 68.12) * (1 - ease(t, 68.5, 68.75));
  if (a <= 0.01) return null;
  const s = ease(t, 67.98, 68.4, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, 68.08, 68.45, 0, 300);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.7) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 620, transform: `scale(${s})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- W12 · the app -- */

const PH_W = 600;
const PH_H = PH_W * (2532 / 1170);
/** a tap: a ring that closes onto the point, then a pulse */
const Tap: React.FC<{ x: number; y: number; t: number; at: number }> = ({ x, y, t, at }) => {
  const a = ease(t, at - 0.3, at - 0.15) * (1 - ease(t, at + 0.35, at + 0.6));
  if (a <= 0.01) return null;
  const close = ease(t, at - 0.3, at, 1.6, 1);
  const pulse = ease(t, at, at + 0.45);
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, background: "rgba(255,255,255,0.55)", border: "3px solid #fff", transform: `scale(${close * (1 - 0.15 * (1 - pulse))})`, opacity: a, boxShadow: "0 4px 20px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: x, top: y, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${1 + pulse * 1.6})`, opacity: (1 - pulse) * a }} />
    </>
  );
};

export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 68.45, 68.85) * (1 - ease(t, 72.7, 72.8));
  if (a <= 0.01) return null;
  const rise = ease(t, 68.45, 69.05, 1, 0, Easing.out(Easing.cubic));
  const sess = ease(t, 71.18, 71.55, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const leave = ease(t, 72.3, 72.75, 0, 1, Easing.in(Easing.cubic));
  const left = (1080 - PH_W) / 2;
  const top = 470;
  // pins on the map screenshot (fractions of the shot): 18:30, 19:00, the live one
  const pins = [
    { x: 0.67, y: 0.398, at: 69.6 },
    { x: 0.765, y: 0.533, at: 69.85 },
    { x: 0.3, y: 0.452, at: 70.1 },
    { x: 0.24, y: 0.64, at: 70.35 },
  ];
  const joined = ease(t, 71.98, 72.12);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div
        style={{
          position: "absolute",
          left,
          top,
          width: PH_W,
          height: PH_H,
          transform: `translateY(${rise * 1200 + leave * 1300}px) rotate(${rise * 6 - leave * 4}deg)`,
          transformOrigin: "50% 0%",
          borderRadius: 66,
          border: "10px solid #111214",
          boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`,
          overflow: "hidden",
          background: "#000",
        }}
      >
        <Img src={staticFile("reel-v3/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${1 + 0.04 * ease(t, 68.9, 71.2)})` }} />
        {pins.map((p, i) => {
          const k = ease(t, p.at, p.at + 0.6);
          if (k <= 0 || k >= 1 || sess > 0.5) return null;
          return (
            <div key={i} style={{ position: "absolute", left: p.x * PH_W - 50, top: p.y * PH_H - 50, width: 100, height: 100, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.5 + k * 1.4})`, opacity: 1 - k }} />
          );
        })}
        <Tap x={0.67 * (PH_W - 20)} y={0.398 * (PH_H - 20)} t={t} at={70.95} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - sess) * 105}%)` }}>
          <Img src={staticFile("reel-v3/ar_11-session.jpg")} style={{ width: "100%", height: "100%" }} />
          {/* the join press */}
          <div
            style={{
              position: "absolute",
              left: "5%",
              right: "5%",
              top: "84.8%",
              height: "6.1%",
              borderRadius: 18,
              background: "#0D0D0E",
              opacity: joined,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              direction: "rtl",
            }}
          >
            <svg width={34} height={34} viewBox="0 0 24 24">
              <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#fff" strokeWidth={3} />
            </svg>
            <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 32, color: "#fff" }}>انضممت</span>
          </div>
        </div>
        <Tap x={0.5 * (PH_W - 20)} y={0.878 * (PH_H - 20)} t={t} at={71.95} />
      </div>
    </AbsoluteFill>
  );
};

/** «الرابط بالبايو» */
export const Bio: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 72.4, 72.6) * (1 - ease(t, 73.25, 73.45));
  if (a <= 0.01) return null;
  const nudge = Math.sin(Math.max(0, t - 72.6) * 9) * 8 * (1 - ease(t, 72.6, 73.3));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 80, opacity: a }}>
      <svg width={70} height={90} viewBox="0 0 24 30" style={{ marginBottom: 26, transform: `translateY(${nudge * 1.5}px)` }}>
        <path d="M12 28V3M3 12l9-9 9 9" fill="none" stroke={C.bone} strokeWidth={2.6} />
      </svg>
      <div
        style={{
          direction: "rtl",
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: C.red,
          padding: "18px 34px",
          transform: `translateY(${nudge}px) scale(${ease(t, 72.4, 72.62, 0.85, 1, Easing.out(Easing.back(2)))})`,
          boxShadow: `0 20px 60px ${C.ra(0.45)}`,
        }}
      >
        <Img src={staticFile("reel-ar/mark_white.png")} style={{ height: 52 }} />
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 48, color: C.bone }}>الرابط بالبايو</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------- W13 · send it, comment -- */

const SendIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M22 3L9.2 10.1M22 3l-6.8 18-4-8.9L2 8.5 22 3z" fill="none" stroke={color} strokeWidth={1.9} strokeLinejoin="round" />
  </svg>
);
const CommentIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M20.6 16.8A9.5 9.5 0 1 0 17 20.4L22 22l-1.4-5.2z" fill="none" stroke={color} strokeWidth={1.9} strokeLinejoin="round" />
  </svg>
);

export const ShareCue: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const a = ease(t, 73.6, 73.85) * (1 - ease(t, 75.95, 76.15));
  if (a <= 0.01) return null;
  const fly = ease(t, 75.55, 75.95, 0, 1, Easing.in(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) translate(${fly * -260}px, ${fly * -200}px) rotate(${fly * -18}deg)`, opacity: a * (1 - fly * 0.9) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: C.ia(0.7), padding: "12px 22px", direction: "rtl" }}>
        <SendIcon size={48} color={C.bone} />
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.bone }}>لصاحبك</span>
      </div>
    </div>
  );
};

export const CommentCue: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 76.2, 76.45) * (1 - ease(t, 79.45, 79.65));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 210, opacity: a }}>
      <div style={{ transform: `scale(${ease(t, 76.2, 76.5, 0.6, 1, Easing.out(Easing.back(2.4)))})` }}>
        <CommentIcon size={120} color={C.bone} />
      </div>
    </AbsoluteFill>
  );
};

/** «إنت الطويل، ولا القصير؟»: the two answers, over the two men */
export const Pick: React.FC<{ t: number; tall: [number, number]; short: [number, number] }> = ({ t, tall, short }) => {
  const at = ease(t, 77.86, 78.05);
  const as = ease(t, 78.7, 78.9);
  const out = 1 - ease(t, 79.45, 79.65);
  const pill = (p: [number, number], text: string, a: number, red: boolean) =>
    a <= 0.01 ? null : (
      <div
        style={{
          position: "absolute",
          left: p[0],
          top: p[1],
          transform: `translate(-50%, -100%) scale(${ease(a, 0, 1, 0.7, 1, Easing.out(Easing.back(2.2)))})`,
          opacity: a * out,
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 66,
          color: red ? C.bone : C.ink,
          background: red ? C.red : C.bone,
          padding: "8px 30px",
          direction: "rtl",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    );
  return (
    <>
      {pill(tall, "الطويل", at, false)}
      {pill(short, "القصير", as, true)}
    </>
  );
};

/** the handle, small, in the last breath before the loop */
export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 73.6, 74.0) * (1 - ease(t, 79.4, 79.62));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 92, opacity: a * 0.85 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 170 }} />
    </AbsoluteFill>
  );
};
