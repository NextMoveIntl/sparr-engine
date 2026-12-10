import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { U } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number) => String(n).replace(/\d/g, (d) => AR[+d]);
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
/** keep a label inside the frame (and off the action rail) */
const cx = (x: number, half = 230) => Math.min(1080 - half, Math.max(half, x));
const cy = (y: number) => Math.min(1500, Math.max(130, y));

/* ------------------------------------------------------------- captions -- */

/**
 * Word by word, on the voice. The whole chunk is laid out from the start so nothing reflows;
 * a word rises and un-blurs in 4 frames; the live word sits a hair larger; red words are the
 * one idea of the line. `top` chunks sit under the status bar (the phone owns the middle).
 */
const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 118 : c.words.length > 3 ? 84 : 94;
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

/* ----------------------------------------------------------- floor tags -- */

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
        background: red ? C.red : solid ? C.bone : C.ia(0.7),
        borderRight: red || solid ? "none" : `4px solid ${C.red}`,
      }}
    >
      {text}
    </div>
  );

/** a stamp where a punch ended: «فاتت» (missed), «الكبد» (the liver), «متوقع» (read) */
export const Stamp: React.FC<{ x: number; y: number; t: number; at: number; text: string; red?: boolean; hold?: number; size?: number }> = ({
  x,
  y,
  t,
  at,
  text,
  red = false,
  hold = 0.8,
  size = 54,
}) => {
  const a = ease(t, at, at + 0.1) * (1 - ease(t, at + hold, at + hold + 0.25));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.22, 1.3, 1, Easing.out(Easing.back(2.2)));
  return (
    <div
      style={{
        position: "absolute",
        left: cx(x, text.length > 8 ? 350 : 220),
        top: cy(y),
        transform: `translate(-50%, -50%) scale(${s}) rotate(-4deg)`,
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

/** a dashed line between two screen points (the glove to the liver) */
export const Link: React.FC<{ a: [number, number]; b: [number, number]; k: number; alpha: number; color?: string }> = ({ a, b, k, alpha, color = C.bone }) => {
  if (alpha <= 0.01) return null;
  const x2 = a[0] + (b[0] - a[0]) * k;
  const y2 = a[1] + (b[1] - a[1]) * k;
  return (
    <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920}>
      <line x1={a[0]} y1={a[1]} x2={x2} y2={y2} stroke={color} strokeWidth={5} strokeDasharray="16 14" opacity={alpha} strokeLinecap="round" />
      <circle cx={a[0]} cy={a[1]} r={9} fill={color} opacity={alpha} />
    </svg>
  );
};

/* -------------------------------------------------------------- tracker -- */

/**
 * Three boxes at the top from «ثلاث شغلات». The live one is red; a done one turns bone with a
 * tick. The live box carries its label.
 */
export const THINGS = [
  { n: "١", label: "رجلك برا رجله" },
  { n: "٢", label: "الكبد" },
  { n: "٣", label: "لا تصير متوقع" },
];
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.three, U.three + 0.35) * (1 - ease(t, U.trackerOut, U.trackerOut + 0.3));
  if (a <= 0.01) return null;
  const live = U.starts.filter((s) => t >= s).length - 1;
  const label = live >= 0 ? THINGS[live].label : "";
  const la = live >= 0 ? ease(t, U.starts[live] + 0.1, U.starts[live] + 0.4) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 16 }}>
        {THINGS.map((m, i) => {
          const land = ease(t, U.three + i * 0.09, U.three + i * 0.09 + 0.3, 0.4, 1, Easing.out(Easing.back(2.4)));
          const on = i === live;
          const done = i < live;
          const pop = on ? ease(t, U.starts[i], U.starts[i] + 0.3, 1.35, 1, Easing.out(Easing.back(2.2))) : 1;
          return (
            <div
              key={i}
              style={{
                width: 104,
                height: 104,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: on ? C.red : done ? C.bone : C.ia(0.6),
                border: `2px solid ${on ? C.red : done ? C.bone : C.ba(0.25)}`,
                boxShadow: on ? `0 0 34px ${C.ra(0.55)}` : "none",
                transform: `scale(${land * pop})`,
              }}
            >
              <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 60, color: on ? C.bone : done ? C.ink : C.steel, lineHeight: 1 }}>{done ? "✓" : m.n}</span>
            </div>
          );
        })}
      </div>
      {label ? (
        <div
          style={{
            marginTop: 22,
            direction: "rtl",
            fontFamily: ALEX,
            fontWeight: 700,
            fontSize: 40,
            color: C.bone,
            background: C.ia(0.7),
            borderRight: `5px solid ${C.red}`,
            padding: "6px 18px",
            opacity: la,
            transform: `translateY(${(1 - la) * 10}px)`,
          }}
        >
          {label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the liver -- */

/** a target on the body: rings that breathe, four ticks, and a burst when the hook arrives */
export const Target: React.FC<{ x: number; y: number; a: number; t: number; burst: number; label?: string }> = ({ x, y, a, t, burst, label }) => {
  if (a <= 0.01 && burst <= 0.01) return null;
  const br = 1 + 0.06 * Math.sin(t * 7);
  const R = 92 * br;
  const b = burst;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <svg style={{ position: "absolute", left: -200, top: -200 }} width={400} height={400} viewBox="-200 -200 400 400">
        <circle r={R} fill="none" stroke={C.red} strokeWidth={5} opacity={a} />
        <circle r={R * 0.55} fill="none" stroke={C.red} strokeWidth={4} opacity={a * 0.9} />
        <circle r={10} fill={C.red} opacity={a} />
        {[0, 90, 180, 270].map((d) => (
          <line key={d} x1={0} y1={-R - 6} x2={0} y2={-R - 30} stroke={C.red} strokeWidth={6} transform={`rotate(${d + t * 25})`} opacity={a} />
        ))}
        {b > 0.01 ? (
          <>
            <circle r={R * (1 + b * 2.2)} fill="none" stroke={C.red} strokeWidth={8 * (1 - b)} opacity={(1 - b) * 0.9} />
            <circle r={R * (0.3 + b * 1.4)} fill={C.red} opacity={(1 - b) * 0.5} />
          </>
        ) : null}
      </svg>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: R + 26,
            top: -26,
            fontFamily: ALEX,
            fontWeight: 800,
            fontSize: 44,
            color: C.bone,
            background: C.red,
            padding: "4px 16px",
            direction: "rtl",
            whiteSpace: "nowrap",
            opacity: a,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

/* -------------------------------------------------------- level meter -- */

/** «غيّر مستوى هجومك»: two rows, head and body; the mark goes where the attack is */
export const LevelMeter: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.level, U.level + 0.3, U.levelOut, U.levelOut + 0.3);
  if (a <= 0.01) return null;
  // 0 = head row, 1 = body row
  const row = ease(t, U.levelLow - 0.1, U.levelLow + 0.2, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const high = ease(t, U.levelHigh, U.levelHigh + 0.1);
  const lowHit = ease(t, U.levelLow + 0.8, U.levelLow + 0.9);
  return (
    <div style={{ position: "absolute", left: 60, top: 440, opacity: a, display: "flex", flexDirection: "column", gap: 12, direction: "rtl" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 30, color: C.steel, marginBottom: 2 }}>مستوى الهجوم</div>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 12 }}>
        {["راس", "جسم"].map((r, i) => {
          const on = i === 0 ? (1 - row) * high : row;
          return (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 56, height: 56, background: on > 0.5 ? C.red : C.ia(0.6), border: `2px solid ${on > 0.5 ? C.red : C.ba(0.25)}`, boxShadow: on > 0.5 ? `0 0 26px ${C.ra(0.6)}` : "none", transform: `scale(${1 + 0.15 * (i === 1 ? lowHit : 0)})` }} />
              <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: on > 0.5 ? C.bone : C.steel }}>{r}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------ the pattern -- */

/** «لا تصير متوقع»: the same 1-2 written three times; the southpaw's read fills to full */
export const Pattern: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.pattern[0] - 0.1, U.pattern[0] + 0.2, U.patternOut, U.patternOut + 0.3);
  if (a <= 0.01) return null;
  const n = U.pattern.filter((p) => t >= p + 0.3).length;
  const read = ease(t, U.pattern[0] + 0.3, U.predictable, 0, 1, Easing.linear);
  const full = read >= 0.999;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 420, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 18 }}>
        {[0, 1, 2].map((i) => {
          const on = i < n;
          const pop = ease(t, U.pattern[i] + 0.3, U.pattern[i] + 0.55, 1.3, 1, Easing.out(Easing.back(2)));
          return (
            <div key={i} style={{ display: "flex", gap: 6, opacity: on ? 1 : 0.35, transform: `scale(${on ? pop : 1})` }}>
              {["١", "٢"].map((d) => (
                <div key={d} style={{ width: 60, height: 60, display: "flex", alignItems: "center", justifyContent: "center", background: on ? C.bone : C.ia(0.6), border: `2px solid ${C.ba(0.3)}` }}>
                  <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 36, color: on ? C.ink : C.steel, lineHeight: 1 }}>{d}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 16, width: 420, height: 14, background: C.ia(0.7), border: `2px solid ${C.ba(0.25)}` }}>
        <div style={{ width: `${read * 100}%`, height: "100%", background: full ? C.red : C.bone }} />
      </div>
      <div style={{ marginTop: 8, fontFamily: ALEX, fontWeight: 700, fontSize: 30, color: full ? C.red : C.steel, direction: "rtl" }}>{full ? "قرأك" : "بيقرأك…"}</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------- the question -- */

/** «متى آخر مرة لعبت سبارينغ مع ساوث باو؟»: a counter that runs and never lands — the ask */
export const QuestionCard: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.question, U.question + 0.3, U.questionOut, U.questionOut + 0.25);
  if (a <= 0.01) return null;
  const run = ease(t, U.counterRun, U.counterRun + 1.1, 0, 1, Easing.in(Easing.cubic));
  const settled = t >= U.counterRun + 1.15;
  const days = Math.floor(run * 400);
  const blink = settled ? (Math.floor((t - U.counterRun) * 3) % 2 === 0 ? 1 : 0.35) : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 330, opacity: a }}>
      <div style={{ direction: "rtl", background: C.ia(0.72), border: `2px solid ${C.ba(0.2)}`, borderRight: `8px solid ${C.red}`, padding: "22px 36px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel }}>آخر سبارينغ مع ساوث باو</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 110, color: settled ? C.red : C.bone, lineHeight: 1, opacity: blink, minWidth: 180, textAlign: "center" }}>{settled ? "؟" : ar(days)}</span>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.bone, opacity: settled ? 0.35 : 1 }}>يوم</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

/** «افتح Sparr»: the name lands on the word */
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

const PINS: [number, number][] = [
  [0.67, 0.272],
  [0.67, 0.398],
  [0.77, 0.533],
  [0.24, 0.64],
  [0.58, 0.735],
];

/**
 * The real screens: the map («لاقي مقاتلين قريبين منك», the pins ping), the host tap on
 * «استضف» («رتبوا جولة»), the published screen.
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.4) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const rise = ease(t, P.in, P.in + 0.6, 1, 0, Easing.out(Easing.cubic));
  const pub = ease(t, P.published, P.published + 0.4, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const leave = ease(t, P.out - 0.4, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const left = (1080 - PH_W) / 2;
  const top = 560;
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
        <Img src={staticFile("reel-near/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${1 + 0.04 * ease(t, P.in + 0.4, P.host)})` }} />
        {PINS.map((p, i) => {
          const at = P.pins[i];
          const k = ease(t, at, at + 0.7);
          if (k <= 0 || k >= 1 || pub > 0.5) return null;
          return (
            <div key={i} style={{ position: "absolute", left: p[0] * PH_W - 50, top: p[1] * PH_H - 50, width: 100, height: 100, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.5 + k * 1.4})`, opacity: 1 - k }} />
          );
        })}
        <Tap x={0.205 * (PH_W - 20)} y={0.793 * (PH_H - 20)} t={t} at={P.host} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - pub) * 105}%)` }}>
          <Img src={staticFile("reel-near/ar_17-host-invite.jpg")} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** the handle, small, under the status bar while the app is on screen */
export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.phone.in + 0.2, U.phone.in + 0.6) * (1 - ease(t, U.phone.out, U.phone.out + 0.3));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 92, opacity: a * 0.85 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 170 }} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the end -- */

/** «من فايترز إلى فايترز»: the wordmark and his line; it holds into the loop */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.endIn, U.endIn + 0.35) * (1 - ease(t, U.end - 0.3, U.end - 0.05));
  if (a <= 0.01) return null;
  const rule = ease(t, U.endIn + 0.15, U.endIn + 0.6, 0, 240);
  const line = ease(t, U.tagline, U.tagline + 0.35);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.78) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow }}>
        من فايترز إلى فايترز
      </div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, marginTop: 26, direction: "rtl", opacity: ease(t, U.tagline + 0.6, U.tagline + 1.0) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the target on the southpaw, the hook over it */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.6)} 35%, ${C.ia(0.3)} 60%, ${C.ia(0.6)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 60px" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.12, color: C.bone, textShadow: shadow }}>
        بتلعب ضد
        <br />
        <span style={{ color: C.red }}>ساوث باو؟</span>
      </div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "40px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.bone, marginTop: 36, opacity: 0.9 }}>٣ شغلات بتفرق معك بالمواجهة الجاية</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 150, width: 260, opacity: 0.9 }} />
  </AbsoluteFill>
);

export { mono };
