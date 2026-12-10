import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { FOOTAGE, FPS, U } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
const back = Easing.out(Easing.back(2.2));
/** keep a label inside the frame */
const cx = (x: number, half = 230) => Math.min(1080 - half, Math.max(half, x));
const cy = (y: number) => Math.min(1500, Math.max(130, y));
const BLUE = "#4C78C8";

/* ------------------------------------------------------------- captions -- */

const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 112 : c.words.length > 3 ? 82 : 92;
  const pad = c.top ? { justifyContent: "flex-start" as const, padding: "250px 70px 0" } : { justifyContent: "flex-end" as const, padding: `0 70px ${c.big ? 540 : 520}px` };
  return (
    <AbsoluteFill style={{ alignItems: "center", ...pad }}>
      <div style={{ direction: "rtl", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: Math.round(size * 0.28), maxWidth: 940, opacity: out, transform: `translateY(${(1 - out) * -12}px)` }}>
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = c.big ? ease(t, w.t - 0.03, w.t + 0.16, 1.25, 1, back) : 1;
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

/* ------------------------------------------------------- tags, stamps -- */

export const Tag: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean; blue?: boolean; size?: number; solid?: boolean }> = ({ x, y, text, a, red = false, blue = false, size = 40, solid = false }) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: cx(x, 150),
        top: cy(y),
        transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * a})`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 700,
        fontSize: size,
        color: solid ? C.ink : C.bone,
        direction: "rtl",
        whiteSpace: "nowrap",
        padding: "6px 16px",
        background: red ? C.red : blue ? BLUE : solid ? C.bone : C.ia(0.7),
        borderRight: red || blue || solid ? "none" : `4px solid ${C.red}`,
      }}
    >
      {text}
    </div>
  );

export const Stamp: React.FC<{ x: number; y: number; t: number; at: number; text: string; red?: boolean; hold?: number; size?: number; rot?: number }> = ({ x, y, t, at, text, red = false, hold = 0.8, size = 54, rot = -4 }) => {
  const a = ease(t, at, at + 0.1) * (1 - ease(t, at + hold, at + hold + 0.25));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.22, 1.3, 1, back);
  return (
    <div
      style={{
        position: "absolute",
        left: cx(x, text.length > 8 ? 350 : 220),
        top: cy(y),
        transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 900,
        fontSize: size,
        color: C.bone,
        border: `3px solid ${red ? C.red : C.bone}`,
        padding: "2px 16px",
        direction: "rtl",
        background: red ? C.ra(0.75) : C.ia(0.45),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/* ------------------------------------------------------------ the tape -- */

export type Row = { at: number; l: string; r: string };
/**
 * The tale of the tape: two columns, «هواة» left and «محترفين» right (screen order matches the
 * men), rows landing on their words. `strike` crosses the rows out («مش بس»).
 */
export const Tape: React.FC<{ t: number; tIn: number; tOut: number; rows: Row[]; strike?: number; y?: number; equal?: boolean }> = ({ t, tIn, tOut, rows, strike, y = 150, equal = false }) => {
  const a = win(t, tIn, tIn + 0.3, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  const st = strike !== undefined ? ease(t, strike, strike + 0.35) : 0;
  const col = (title: string, color: string, i: number) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 330 }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 40, color: C.bone, background: color, padding: "4px 26px", direction: "rtl", whiteSpace: "nowrap", transform: `scale(${ease(t, tIn + i * 0.08, tIn + i * 0.08 + 0.3, 0.6, 1, back)})` }}>{title}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      <div style={{ display: "flex", gap: 24, direction: "ltr" }}>
        {col("هواة", BLUE, 0)}
        {col("محترفين", C.red, 1)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
        {rows.map((r, i) => {
          const k = ease(t, r.at, r.at + 0.3, 0, 1, back);
          if (k <= 0) return null;
          const cell = (txt: string, color: string) => (
            <div style={{ width: 330, textAlign: "center", fontFamily: ALEX, fontWeight: 800, fontSize: 44, color: C.bone, background: C.ia(0.72), padding: "6px 0", direction: "rtl", borderBottom: `4px solid ${color}`, position: "relative" }}>
              {txt}
              {st > 0.01 ? <div style={{ position: "absolute", left: "8%", top: "50%", height: 6, width: `${84 * st}%`, background: C.red, transform: "translateY(-50%) rotate(-3deg)" }} /> : null}
            </div>
          );
          return (
            <div key={i} style={{ display: "flex", gap: 24, direction: "ltr", opacity: Math.min(1, k * 1.5) * (st > 0.5 ? 0.6 : 1), transform: `scale(${0.7 + 0.3 * k})` }}>
              {cell(r.l, equal ? C.bone : BLUE)}
              {cell(r.r, equal ? C.bone : C.red)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------- rounds -- */

/** boxes, one per round, lit as `n` says, with an optional timer under them */
export const Rounds: React.FC<{ t: number; tIn: number; tOut: number; n: number; max: number; timer?: string; label?: string; y?: number; red?: boolean }> = ({ t, tIn, tOut, n, max, timer, label, y = 150, red = false }) => {
  const a = win(t, tIn, tIn + 0.3, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  const boxes = Array.from({ length: max }, (_, i) => i);
  const size = max > 6 ? 62 : 96;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      {label ? <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, direction: "rtl", marginBottom: 14 }}>{label}</div> : null}
      <div style={{ direction: "rtl", display: "flex", gap: max > 6 ? 10 : 16, flexWrap: "wrap", justifyContent: "center", maxWidth: 900 }}>
        {boxes.map((i) => {
          const on = i < n;
          const live = i === n - 1;
          return (
            <div key={i} style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: on ? (red ? C.red : BLUE) : C.ia(0.6), border: `2px solid ${on ? (red ? C.red : BLUE) : C.ba(0.25)}`, boxShadow: live ? `0 0 30px ${red ? C.ra(0.6) : "rgba(76,120,200,0.6)"}` : "none", transform: `scale(${live ? 1.12 : 1})` }}>
              <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: size * 0.56, color: on ? C.bone : C.steel, lineHeight: 1 }}>{ar(i + 1)}</span>
            </div>
          );
        })}
      </div>
      {timer ? (
        <div style={{ marginTop: 18, fontFamily: ALEX, fontWeight: 900, fontSize: 70, color: C.bone, direction: "ltr", fontVariantNumeric: "tabular-nums", textShadow: shadow }}>
          <bdi>{timer}</bdi>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** «عدد اللكمات أعلى»: a counter that runs on the flurry */
export const PunchCounter: React.FC<{ t: number }> = ({ t }) => {
  const P = U.counter;
  const a = win(t, P.in, P.in + 0.25, P.out, P.out + 0.3);
  if (a <= 0.01) return null;
  const n = Math.max(0, Math.min(Math.floor((t - P.flurry.t0) / P.flurry.step) + 1, Math.floor((P.flurry.t1 - P.flurry.t0) / P.flurry.step) + 1));
  const bump = ease(((t - P.flurry.t0) % P.flurry.step) / P.flurry.step, 0, 0.5, 1.18, 1);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.bone, textShadow: shadow, transform: `scale(${t >= P.flurry.t0 ? bump : 1})`, display: "inline-block", fontVariantNumeric: "tabular-nums", minWidth: 200, textAlign: "center" }}>{ar(n)}</span>
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: BLUE }}>لكمة</span>
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------- records -- */

/** the amateur record: chips, a loss that turns into a lesson, a new bout appended */
export const AmateurRecord: React.FC<{ t: number }> = ({ t }) => {
  const R = U.record1;
  const a = win(t, R.in, R.in + 0.3, R.out, R.out + 0.3);
  if (a <= 0.01) return null;
  const base = ["ف", "ف", "خ", "ف", "ف", "خ", "ف"];
  const lossK = ease(t, R.loss, R.loss + 0.3, 0, 1, back);
  const learnK = ease(t, R.learn, R.learn + 0.35);
  const nextK = ease(t, R.next, R.next + 0.3, 0, 1, back);
  const chip = (txt: string, loss: boolean, k: number, key: number, wide = false) => (
    <div key={key} style={{ minWidth: wide ? 150 : 64, height: 64, padding: wide ? "0 16px" : 0, display: "flex", alignItems: "center", justifyContent: "center", background: loss ? C.red : C.bone, transform: `scale(${k})`, opacity: Math.min(1, k * 1.4) }}>
      <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: wide ? 34 : 40, color: loss ? C.bone : C.ink, lineHeight: 1, direction: "rtl", whiteSpace: "nowrap" }}>{txt}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 160, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, direction: "rtl", marginBottom: 14 }}>سجلّك بالهواة</div>
      <div style={{ direction: "rtl", display: "flex", gap: 10, alignItems: "center" }}>
        {base.map((c, i) => chip(c, c === "خ", ease(t, R.in + 0.1 + i * 0.05, R.in + 0.4 + i * 0.05, 0, 1, back), i))}
        {lossK > 0 ? chip(learnK > 0.5 ? "تعلّمت" : "خ", learnK <= 0.5, lossK * (learnK > 0.5 ? ease(t, R.learn + 0.17, R.learn + 0.4, 0.6, 1, back) : 1), 100, learnK > 0.5) : null}
        {nextK > 0 ? chip("ف", false, nextK, 101) : null}
      </div>
    </AbsoluteFill>
  );
};

/** «وما في مقابل مادي»: the purse line, zero */
export const NoMoney: React.FC<{ t: number }> = ({ t }) => {
  const M = U.money;
  const a = win(t, M.in, M.in + 0.25, M.out, M.out + 0.3);
  if (a <= 0.01) return null;
  const s = ease(t, M.in, M.in + 0.3, 1.3, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 320, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "baseline", gap: 16, background: C.ia(0.72), border: `2px solid ${C.ba(0.2)}`, padding: "12px 30px", transform: `scale(${s})` }}>
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.steel }}>المقابل</span>
        <span style={{ fontFamily: mono, fontWeight: 500, fontSize: 84, color: C.bone, lineHeight: 1 }}>$0</span>
      </div>
    </AbsoluteFill>
  );
};

/** the pro record: «٢٤ – ٠», the loss that becomes «٢٤ – ١» */
export const ProRecord: React.FC<{ t: number }> = ({ t }) => {
  const R = U.record3;
  const a = win(t, R.in, R.in + 0.3, R.out, R.out + 0.3);
  if (a <= 0.01) return null;
  const wins = t >= R.win ? 24 : 23;
  const losses = t >= R.loss ? 1 : 0;
  const wPop = ease(t, R.win, R.win + 0.25, 1.3, 1, back);
  const lPop = ease(t, R.loss, R.loss + 0.25, 1.5, 1, back);
  const label = ease(t, R.label, R.label + 0.3);
  const flash = clamp01(1 - (t - R.loss) / 0.5) * (t >= R.loss ? 1 : 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 160, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, direction: "rtl", marginBottom: 10, opacity: 0.4 + 0.6 * label }}>السجل الاحترافي</div>
      <div style={{ direction: "ltr", display: "flex", alignItems: "baseline", gap: 24, textShadow: shadow }}>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.bone, display: "inline-block", transform: `scale(${wPop})` }}>{ar(wins)}</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 90, lineHeight: 1, color: C.steel }}>–</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1, color: losses ? C.red : C.bone, display: "inline-block", transform: `scale(${lPop})`, filter: flash > 0 ? `drop-shadow(0 0 ${30 * flash}px ${C.red})` : undefined }}>{ar(losses)}</span>
      </div>
    </AbsoluteFill>
  );
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/* ----------------------------------------------------- the three cards -- */

export const Cards: React.FC<{ t: number }> = ({ t }) => {
  const K = U.cards;
  const a = win(t, K.at[0] - 0.05, K.at[0] + 0.2, K.out, K.out + 0.3);
  if (a <= 0.01) return null;
  const items = ["التدريب", "التحضير", "أسلوب اللعب"];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 14 }}>
        {items.map((s, i) => {
          const k = ease(t, K.at[i], K.at[i] + 0.3, 0, 1, back);
          const live = i === K.at.filter((x) => t >= x).length - 1;
          return (
            <div key={s} style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: live ? C.bone : C.steel, background: live ? C.red : C.ia(0.72), border: `2px solid ${live ? C.red : C.ba(0.2)}`, padding: "8px 22px", whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 30}px) scale(${0.8 + 0.2 * k})` }}>
              {s}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the purse -- */

/** «بملايين الدولارات»: a counter that climbs; «تخسر فرص كبيرة» kills it */
export const Purse: React.FC<{ t: number }> = ({ t }) => {
  const P = U.purse;
  const a = win(t, P.in, P.in + 0.25, P.out, P.out + 0.3);
  if (a <= 0.01) return null;
  const run = ease(t, P.run, P.run + 1.5, 0, 1, Easing.inOut(Easing.cubic));
  const locked = t >= P.lock;
  const v = Math.floor(run * 10_000_000);
  const txt = "$" + v.toLocaleString("en-US");
  const shake = locked ? Math.sin((t - P.lock) * 60) * 4 * clamp01(1 - (t - P.lock) / 0.4) : 0;
  const strike = ease(t, P.lock, P.lock + 0.3);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 160, opacity: a }}>
      <div style={{ position: "relative", fontFamily: mono, fontWeight: 500, fontSize: 104, color: locked ? C.steel : "#E8C96A", lineHeight: 1, textShadow: shadow, transform: `translateX(${shake}px)`, direction: "ltr" }}>
        {txt}
        {strike > 0.01 ? <div style={{ position: "absolute", left: 0, top: "50%", height: 10, width: `${100 * strike}%`, background: C.red, transform: "translateY(-50%) rotate(-2deg)" }} /> : null}
      </div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: locked ? C.red : C.steel, direction: "rtl", marginTop: 12 }}>{locked ? "راحت" : "المقابل"}</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------- the pros' amateur records -- */

export const PROS: [string, number, number][] = [
  ["لوماتشينكو", 396, 1],
  ["أوسيك", 335, 15],
  ["غولوفكين", 345, 5],
];
/** three real men, three real amateur records: the wins glow on «انتصارات», the losses on «وخسارات» */
export const Ledger: React.FC<{ t: number }> = ({ t }) => {
  const L = U.ledger;
  const a = win(t, L.in, L.in + 0.3, L.out, L.out + 0.3);
  if (a <= 0.01) return null;
  const wg = win(t, L.wins, L.wins + 0.15, L.losses - 0.05, L.losses + 0.1);
  const lg = win(t, L.losses, L.losses + 0.15, L.out - 1.2, L.out - 0.8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.steel, direction: "rtl", marginBottom: 14, background: C.ia(0.6), padding: "2px 18px" }}>سجل الهواة</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {PROS.map(([name, w, l], i) => {
          const k = ease(t, L.rows[i], L.rows[i] + 0.35, 0, 1, back);
          if (k <= 0) return null;
          return (
            <div key={name} style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 26, background: C.ia(0.74), borderRight: `6px solid ${C.red}`, padding: "8px 24px", width: 720, opacity: Math.min(1, k * 1.4), transform: `translateX(${(1 - k) * -40}px)` }}>
              <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 46, color: C.bone, flex: 1, whiteSpace: "nowrap" }}>{name}</span>
              <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 58, color: C.bone, direction: "ltr", display: "flex", gap: 12, alignItems: "baseline", lineHeight: 1 }}>
                <span style={{ color: wg > 0.5 ? BLUE : C.bone, transform: `scale(${1 + 0.12 * wg})`, display: "inline-block" }}>{ar(w)}</span>
                <span style={{ color: C.steel, fontSize: 44 }}>–</span>
                <span style={{ color: lg > 0.5 ? C.red : C.bone, transform: `scale(${1 + 0.12 * lg})`, display: "inline-block" }}>{ar(l)}</span>
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the knockout -- */

/** «K.O»: the lights go out on the frame, the stamp comes up in the black, then «T.K.O» beside it */
export const Knockout: React.FC<{ t: number }> = ({ t }) => {
  const black = ease(t, U.blackout, U.blackout + 0.04) * (1 - ease(t, U.blackout + 0.55, U.blackout + 0.9));
  const a = ease(t, U.ko, U.ko + 0.1) * (1 - ease(t, U.stampsOut, U.stampsOut + 0.3));
  if (black <= 0.01 && a <= 0.01) return null;
  const s1 = ease(t, U.ko, U.ko + 0.25, 1.6, 1, back);
  const s2 = ease(t, U.tko, U.tko + 0.25, 1.6, 1, back);
  const a2 = ease(t, U.tko, U.tko + 0.1);
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: black }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260, opacity: a }}>
        <div style={{ display: "flex", gap: 40, alignItems: "center", direction: "ltr" }}>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 170, lineHeight: 1, color: C.bone, letterSpacing: 6, transform: `scale(${s1}) rotate(-5deg)`, textShadow: shadow, border: `6px solid ${C.red}`, padding: "0 28px", background: C.ra(0.5) }}>K.O</div>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 96, lineHeight: 1, color: C.bone, letterSpacing: 4, transform: `scale(${s2}) rotate(4deg)`, opacity: a2, textShadow: shadow, border: `4px solid ${C.bone}`, padding: "4px 20px", background: C.ia(0.5) }}>T.K.O</div>
        </div>
      </AbsoluteFill>
    </>
  );
};

/* ------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.sparr, U.sparr + 0.14) * (1 - ease(t, U.sparr + 0.6, U.sparr + 0.85));
  if (a <= 0.01) return null;
  const s = ease(t, U.sparr, U.sparr + 0.42, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, U.sparr + 0.1, U.sparr + 0.47, 0, 300);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.72) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 620, transform: `scale(${s})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the app -- */

const PH_W = 600;
const PH_H = PH_W * (2532 / 1170);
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

const PINS: [number, number][] = [
  [0.67, 0.272],
  [0.67, 0.398],
  [0.77, 0.533],
  [0.24, 0.64],
  [0.58, 0.735],
];

/**
 * The real screens: the map («ملاكمين ومقاتلين», the pins ping), a fighter's profile slides up on
 * «تتواصل», the host tap on «وتنظم نزالات», the published screen.
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.4) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const rise = ease(t, P.in, P.in + 0.6, 1, 0, Easing.out(Easing.cubic));
  const prof = ease(t, P.profile, P.profile + 0.4, 0, 1, Easing.bezier(0.7, 0, 0.2, 1)) * (1 - ease(t, P.host - 0.45, P.host - 0.1, 0, 1, Easing.bezier(0.7, 0, 0.2, 1)));
  const pub = ease(t, P.published, P.published + 0.4, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const leave = ease(t, P.out - 0.4, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const left = (1080 - PH_W) / 2;
  const top = 560;
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left, top, width: PH_W, height: PH_H, transform: `translateY(${rise * 1200 + leave * 1300}px) rotate(${rise * 6 - leave * 4}deg)`, transformOrigin: "50% 0%", borderRadius: 66, border: "10px solid #111214", boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`, overflow: "hidden", background: "#000" }}>
        <Img src={staticFile("reel-near/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${1 + 0.04 * ease(t, P.in + 0.4, P.host)})` }} />
        {PINS.map((p, i) => {
          const at = P.pins[i];
          const k = ease(t, at, at + 0.7);
          if (k <= 0 || k >= 1 || pub > 0.5) return null;
          return <div key={i} style={{ position: "absolute", left: p[0] * PH_W - 50, top: p[1] * PH_H - 50, width: 100, height: 100, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.5 + k * 1.4})`, opacity: 1 - k }} />;
        })}
        <Tap x={0.67 * PH_W} y={0.398 * PH_H} t={t} at={P.profile} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - prof) * 105}%)` }}>
          <Img src={staticFile("reel-near/ar_28-profile-other.jpg")} style={{ width: "100%", height: "100%" }} />
        </div>
        <Tap x={0.205 * (PH_W - 20)} y={0.793 * (PH_H - 20)} t={t} at={P.host} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - pub) * 105}%)` }}>
          <Img src={staticFile("reel-near/ar_17-host-invite.jpg")} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.phone.in + 0.2, U.phone.in + 0.6) * (1 - ease(t, U.phone.out, U.phone.out + 0.3));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 92, opacity: a * 0.85 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 170 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ footage -- */

/** the real frames: each clip in its own Sequence so it plays from its cut */
export const Footage: React.FC<{ t: number }> = ({ t }) => (
  <>
    {FOOTAGE.map((f) => {
      const from = Math.round(f.a * FPS);
      const dur = Math.round((f.b - f.a) * FPS);
      const a = ease(t, f.a, f.a + 0.06) * (1 - ease(t, f.b - 0.1, f.b));
      return (
        <Sequence key={f.clip} from={from} durationInFrames={dur} layout="none">
          <AbsoluteFill style={{ opacity: a, backgroundColor: C.ink }}>
            <OffthreadVideo src={staticFile(`reel-proam/clips/${f.clip}`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.4)} 25%, transparent 45%)` }} />
          </AbsoluteFill>
        </Sequence>
      );
    })}
  </>
);

/* --------------------------------------------------------- the end -- */

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.endIn, U.endIn + 0.35) * (1 - ease(t, U.end - 0.3, U.end - 0.05));
  if (a <= 0.01) return null;
  const rule = ease(t, U.endIn + 0.15, U.endIn + 0.6, 0, 240);
  const line = ease(t, U.tagline, U.tagline + 0.35);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.8) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow }}>من فايترز إلى فايترز</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, marginTop: 26, direction: "rtl", opacity: ease(t, U.tagline + 0.6, U.tagline + 1.0) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the two men across the wall, the question over them */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 300 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.94)} 0%, ${C.ia(0.82)} 30%, ${C.ia(0.35)} 52%, ${C.ia(0.1)} 70%, ${C.ia(0.55)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 60px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.12, color: C.bone, textShadow: shadow }}>
        <span style={{ color: BLUE }}>هاوي</span>
        <br />
        ولا
        <br />
        <span style={{ color: C.red }}>محترف؟</span>
      </div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "40px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.bone, marginTop: 36, opacity: 0.9 }}>الفرق مش بس بالجولات والقفازات</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 130, width: 240, opacity: 0.9 }} />
  </AbsoluteFill>
);

export { mono };
