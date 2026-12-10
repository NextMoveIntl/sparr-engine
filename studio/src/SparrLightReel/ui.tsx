import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { PORTRAITS, U, clockSec, meterAt } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
const back = Easing.out(Easing.back(2.2));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** keep a label inside the frame */
const cx = (x: number, half = 230) => Math.min(1080 - half, Math.max(half, x));
const cy = (y: number) => Math.min(1500, Math.max(130, y));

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

export const Tag: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean; size?: number; solid?: boolean }> = ({ x, y, text, a, red = false, size = 40, solid = false }) =>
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

/* ------------------------------------------------------ the three bars -- */

/** the app's own way of drawing intensity: one, two or three bars, like signal strength */
const Bars: React.FC<{ v: number; h: number; red?: boolean; dim?: string }> = ({ v, h, red = false, dim = C.ba(0.22) }) => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: Math.round(h * 0.13), direction: "ltr" }}>
    {[0, 1, 2].map((i) => {
      const k = clamp01(v - i);
      const bh = h * (0.5 + 0.25 * i);
      return (
        <div key={i} style={{ width: Math.round(h * 0.36), height: bh, background: dim, position: "relative", borderRadius: 3 }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${k * 100}%`, background: red ? C.red : C.bone, borderRadius: 3 }} />
        </div>
      );
    })}
  </div>
);

const LEVEL = (v: number) => (v < 1.5 ? "خفيف" : v < 2.5 ? "قوي" : "حرب");

/**
 * The reel's one device: how hard this is, right now. It sits at the top of the frame and
 * reads the men under it. «حرب» fills all three and turns red.
 */
export const Meter: React.FC<{ t: number }> = ({ t }) => {
  const m = meterAt(t);
  if (m.a <= 0.01) return null;
  const war = m.v > 2.5;
  const pop = ease(m.since, 0, 0.28, war ? 1.5 : 1.22, 1, back);
  const shake = war ? Math.sin(m.since * 70) * 7 * clamp01(1 - m.since / 0.45) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: m.a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, direction: "rtl", marginBottom: 10, background: C.ia(0.55), padding: "2px 16px" }}>الشدة</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 30, direction: "ltr", transform: `translateX(${shake}px)`, background: C.ia(0.62), border: `2px solid ${war ? C.red : C.ba(0.2)}`, padding: "16px 34px 14px" }}>
        <Bars v={m.v} h={92} red={war} />
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 96, lineHeight: 1, color: war ? C.red : C.bone, direction: "rtl", textShadow: shadow, transform: `scale(${pop})`, transformOrigin: "50% 80%", minWidth: 250, textAlign: "center" }}>{LEVEL(m.v)}</div>
      </div>
    </AbsoluteFill>
  );
};

/** what one man thinks this round is: a small chip over his head */
export const IntentChip: React.FC<{ x: number; y: number; a: number; level: number; since?: number; size?: number }> = ({ x, y, a, level, since = 1, size = 50 }) => {
  if (a <= 0.01) return null;
  const war = level > 2.5;
  const pop = ease(since, 0, 0.26, 1.45, 1, back);
  return (
    <div
      style={{
        position: "absolute",
        left: cx(x, 170),
        top: cy(y),
        transform: `translate(-50%, -50%) scale(${(0.8 + 0.2 * a) * pop})`,
        opacity: a,
        display: "flex",
        alignItems: "flex-end",
        gap: 16,
        direction: "ltr",
        padding: "10px 20px 9px",
        background: war ? C.red : C.ia(0.8),
        border: `3px solid ${war ? C.red : C.bone}`,
        boxShadow: war ? `0 0 44px ${C.ra(0.7)}` : `0 6px 26px ${C.ia(0.6)}`,
      }}
    >
      <Bars v={level} h={size * 0.9} dim={war ? "rgba(255,255,255,0.3)" : C.ba(0.22)} />
      <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: 1, color: C.bone, direction: "rtl", whiteSpace: "nowrap" }}>{LEVEL(level)}</span>
    </div>
  );
};

/* ------------------------------------------------------------- the hook -- */

/**
 * Frame 0 carries the whole question. The words wait dim and light on the voice; a word that
 * has not been spoken yet carries no start scale, so nothing overlaps while it waits.
 */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const H = U.hook;
  const a = 1 - ease(t, H.out, H.out + 0.3);
  if (a <= 0.01) return null;
  const lit = (at: number) => 0.4 + 0.6 * ease(t, at - 0.03, at + 0.12);
  const bump = (at: number) => 1 + 0.07 * clamp01(1 - Math.abs(t - at - 0.1) / 0.16);
  const word = (txt: string, at: number, color: string, size = 134) => (
    <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: 1.1, color, opacity: lit(at), display: "inline-block", transform: `scale(${bump(at)})`, textShadow: shadow, whiteSpace: "nowrap" }}>{txt}</span>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 60, color: C.bone, direction: "rtl", opacity: lit(H.kicker), textShadow: shadow, background: C.ia(0.5), padding: "2px 22px" }}>السبارينغ لازم يكون</div>
      <div style={{ direction: "rtl", display: "flex", alignItems: "baseline", gap: 24, marginTop: 6 }}>
        {word("خفيف", H.light, C.bone)}
        {word("ولا", H.or, C.steel, 70)}
        {word("قوي؟", H.hard, C.red)}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the places -- */

const Portrait: React.FC<{ file: string; size?: number; ring?: string }> = ({ file, size = 170, ring = C.red }) => (
  <div style={{ width: size, height: size, borderRadius: size, overflow: "hidden", border: `5px solid ${ring}`, boxShadow: `0 10px 40px ${C.ia(0.7)}`, flex: "none", background: C.slate }}>
    <Img src={staticFile(`reel-light/${file}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);

/** where we are: a name at the top of the frame, a line under it, a face when there is one */
export const Place: React.FC<{ t: number; tIn: number; tOut: number; title: string; sub?: string; subAt?: number; latin?: boolean; img?: string; red?: boolean; kicker?: string }> = ({ t, tIn, tOut, title, sub, subAt, latin = false, img, red = false, kicker }) => {
  const a = win(t, tIn, tIn + 0.18, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  const s = ease(t, tIn, tIn + 0.3, 1.25, 1, back);
  const sa = sub ? ease(t, subAt ?? tIn + 0.3, (subAt ?? tIn + 0.3) + 0.3) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      {kicker ? <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.steel, direction: "rtl", marginBottom: 10, background: C.ia(0.55), padding: "2px 16px" }}>{kicker}</div> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 26, direction: "ltr" }}>
        {img && sa > 0.01 ? (
          <div style={{ opacity: sa, transform: `scale(${0.7 + 0.3 * sa})` }}>
            <Portrait file={img} />
          </div>
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: latin ? 104 : 120, lineHeight: 1.05, color: C.bone, letterSpacing: latin ? 3 : 0, direction: latin ? "ltr" : "rtl", transform: `scale(${s})`, textShadow: shadow, background: red ? C.ra(0.82) : C.ia(0.6), border: `4px solid ${red ? C.red : C.bone}`, padding: "4px 28px", whiteSpace: "nowrap" }}>{title}</div>
          {sub ? <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 42, color: C.bone, direction: "rtl", marginTop: 14, opacity: sa, transform: `translateY(${(1 - sa) * 10}px)`, background: C.ia(0.6), padding: "2px 18px", whiteSpace: "nowrap" }}>{sub}</div> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the round clock -- */

const BellIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * The round clock of the Dog House. It reaches 3:00, where a bell would go — and there is no
 * bell: the icon is struck, the digits turn red and keep counting. For the Spence story a
 * track comes in under it with the normal round marked on it, and the fill runs past seven.
 */
export const RoundClock: React.FC<{ t: number }> = ({ t }) => {
  const K = U.clock;
  const a = win(t, K.in, K.in + 0.25, K.out, K.out + 0.3);
  if (a <= 0.01) return null;
  const sec = clockSec(t);
  const over = sec >= 180;
  const strike = ease(t, K.strike, K.strike + 0.25);
  const overPop = ease(t, K.bell, K.bell + 0.3, 1.25, 1, back);
  const track = ease(t, K.track, K.track + 0.35);
  const W = 780;
  const MAX = 480;
  const fill = clamp01(sec / MAX);
  const seven = ease(t, K.seven, K.seven + 0.25, 0, 1, back);
  const name = ease(t, K.name, K.name + 0.3);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      {name > 0.01 ? (
        <div style={{ display: "flex", alignItems: "center", gap: 20, direction: "rtl", marginBottom: 12, opacity: name, transform: `translateY(${(1 - name) * 10}px)` }}>
          {PORTRAITS.spence ? <Portrait file="p_spence.jpg" size={112} /> : null}
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 54, color: C.bone, background: C.ia(0.65), padding: "2px 20px", textShadow: shadow, whiteSpace: "nowrap" }}>إيرول سبينس</div>
        </div>
      ) : (
        <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, direction: "rtl", marginBottom: 10, background: C.ia(0.55), padding: "2px 16px" }}>الجولة</div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 28, direction: "ltr", background: C.ia(0.62), border: `2px solid ${over ? C.red : C.ba(0.2)}`, padding: "8px 30px" }}>
        <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 132, lineHeight: 1, color: over ? C.red : C.bone, fontVariantNumeric: "tabular-nums", transform: `scale(${over ? overPop : 1})`, textShadow: shadow, minWidth: 330, textAlign: "center" }}>{mmss(sec)}</div>
        <div style={{ position: "relative", width: 92, height: 92, opacity: 0.35 + 0.65 * (1 - strike * 0.4) }}>
          <BellIcon size={92} color={strike > 0.5 ? C.steel : C.bone} />
          {strike > 0.01 ? <div style={{ position: "absolute", left: -8, top: 42, width: 108 * strike, height: 9, background: C.red, transform: "rotate(-38deg)", transformOrigin: "50% 50%" }} /> : null}
        </div>
      </div>
      {strike > 0.01 && track < 0.5 ? <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 50, color: C.bone, direction: "rtl", marginTop: 14, opacity: strike * (1 - track * 2) * (1 - ease(t, K.strike + 1.5, K.strike + 1.8)), background: C.ra(0.8), padding: "2px 20px" }}>بدون جرس</div> : null}
      {track > 0.01 ? (
        <div style={{ width: W, marginTop: 26, opacity: track, direction: "ltr", position: "relative", height: 110 }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 26, background: C.ia(0.7), border: `2px solid ${C.ba(0.25)}` }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: W * Math.min(fill, 180 / MAX), height: 26, background: C.bone }} />
          {fill > 180 / MAX ? <div style={{ position: "absolute", left: (W * 180) / MAX, top: 0, width: W * (fill - 180 / MAX), height: 26, background: C.red, boxShadow: `0 0 26px ${C.ra(0.7)}` }} /> : null}
          <div style={{ position: "absolute", left: (W * 180) / MAX - 2, top: -8, width: 4, height: 42, background: C.bone }} />
          <div style={{ position: "absolute", left: (W * 180) / MAX, top: 42, transform: "translateX(-50%)", fontFamily: ALEX, fontWeight: 700, fontSize: 32, color: C.steel, direction: "rtl", whiteSpace: "nowrap" }}>
            جولة عادية · <bdi style={{ fontFamily: mono }}>3:00</bdi>
          </div>
          {seven > 0.01 ? (
            <div style={{ position: "absolute", left: (W * 420) / MAX, top: 40, transform: `translateX(-50%) scale(${seven}) rotate(-3deg)`, fontFamily: ALEX, fontWeight: 900, fontSize: 46, color: C.bone, background: C.red, padding: "0 16px", direction: "rtl", whiteSpace: "nowrap" }}>
              أكثر من <bdi style={{ fontFamily: mono }}>7:00</bdi>
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- chips in a row -- */

export const Chips: React.FC<{ t: number; at: number[]; items: string[]; tOut: number; y?: number; red?: boolean }> = ({ t, at, items, tOut, y = 170, red = false }) => {
  const a = win(t, at[0] - 0.05, at[0] + 0.2, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 16 }}>
        {items.map((s, i) => {
          const k = ease(t, at[i], at[i] + 0.3, 0, 1, back);
          const live = i === at.filter((x) => t >= x).length - 1;
          return (
            <div key={s} style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 56, color: live ? (red ? C.bone : C.ink) : C.bone, background: live ? (red ? C.red : C.bone) : C.ia(0.72), border: `3px solid ${live ? (red ? C.red : C.bone) : C.ba(0.25)}`, padding: "6px 28px", whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 30}px) scale(${0.8 + 0.2 * k})` }}>
              {s}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------- the Thai month -- */

/** one month in a Thai camp: every box a session, the red ones fights. Most boxes are one bar. */
export const Month: React.FC<{ t: number }> = ({ t }) => {
  const M = U.month;
  const a = win(t, M.in, M.in + 0.25, M.out, M.out + 0.3);
  if (a <= 0.01) return null;
  const FIGHTS = [6, 13, 20, 27];
  const S = 60;
  const calm = ease(t, M.calm, M.calm + 0.4);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.steel, direction: "rtl", marginBottom: 12, background: C.ia(0.55), padding: "2px 16px" }}>شهر واحد</div>
      <div style={{ direction: "rtl", display: "grid", gridTemplateColumns: `repeat(7, ${S}px)`, gap: 9 }}>
        {Array.from({ length: 28 }, (_, i) => {
          const fi = FIGHTS.indexOf(i);
          const k = ease(t, M.in + 0.1 + i * 0.03, M.in + 0.32 + i * 0.03, 0, 1, back);
          const fight = fi >= 0 ? ease(t, M.fights + fi * 0.16, M.fights + fi * 0.16 + 0.22, 0, 1, back) : 0;
          return (
            <div key={i} style={{ width: S, height: S, display: "flex", alignItems: "center", justifyContent: "center", background: fight > 0.5 ? C.red : C.ia(0.72), border: `2px solid ${fight > 0.5 ? C.red : C.ba(0.28)}`, transform: `scale(${k * (1 + 0.14 * Math.sin(Math.PI * clamp01(fight)) * (fight < 1 ? 1 : 0))})`, opacity: Math.min(1, k * 1.5), boxShadow: fight > 0.5 ? `0 0 22px ${C.ra(0.6)}` : "none" }}>
              {fight > 0.5 ? <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 22, color: C.bone }}>نزال</span> : <div style={{ opacity: 0.35 + 0.65 * calm }}><Bars v={1} h={30} /></div>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------- Holloway -- */

/** Max Holloway: the gym was harder than the fights — until he took the wars out of it */
export const Holloway: React.FC<{ t: number }> = ({ t }) => {
  const M = U.max;
  const a = win(t, M.in, M.in + 0.25, M.out, M.out + 0.3);
  if (a <= 0.01) return null;
  const s = ease(t, M.in, M.in + 0.3, 0.8, 1, back);
  const grow = ease(t, M.harder - 0.25, M.harder + 0.35, 0, 1, Easing.out(Easing.cubic));
  const drop = ease(t, M.ease, M.ease + 0.6, 0, 1, Easing.inOut(Easing.cubic));
  const fights = ease(t, M.fights - 0.2, M.fights + 0.3);
  const W = 560;
  const tw = W * (grow * (1 - 0.62 * drop));
  const hot = drop < 0.5;
  const row = (label: string, w: number, color: string, glow: boolean, o: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl", opacity: o }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: C.bone, width: 190, textAlign: "right", whiteSpace: "nowrap", textShadow: shadow }}>{label}</div>
      <div style={{ width: W, height: 40, background: C.ia(0.7), border: `2px solid ${C.ba(0.22)}`, position: "relative" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: w, background: color, boxShadow: glow ? `0 0 26px ${C.ra(0.7)}` : "none" }} />
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 130, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "rtl", transform: `scale(${s})`, marginBottom: 20 }}>
        {PORTRAITS.max ? <Portrait file="p_max.jpg" size={150} /> : null}
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 70, color: C.bone, background: C.ia(0.65), padding: "2px 24px", textShadow: shadow, whiteSpace: "nowrap" }}>ماكس هولواي</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {row("التدريب", tw, hot ? C.red : C.bone, hot && grow > 0.9, Math.min(1, grow * 3 + 0.001))}
        {row("النزالات", W * 0.52 * fights, C.bone, false, fights)}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ the study -- */

/** who was tested and how: Stirling, twenty fighters, three rounds of three minutes */
export const Study: React.FC<{ t: number }> = ({ t }) => {
  const S = U.study;
  const a = win(t, S.in, S.in + 0.25, S.out, S.out + 0.3);
  if (a <= 0.01) return null;
  const head = ease(t, S.in, S.in + 0.3, 0, 1, back);
  const n = Math.round(ease(t, S.n, S.n + 0.7) * 20);
  const pips = ease(t, S.n - 0.1, S.n + 0.1);
  const rounds = ease(t, S.rounds - 0.1, S.rounds + 0.15);
  const mins = ease(t, S.min, S.min + 0.25, 0, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 130, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 16, transform: `scale(${0.8 + 0.2 * head})`, opacity: Math.min(1, head * 1.5), background: C.bone, padding: "6px 26px" }}>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 50, color: C.ink, whiteSpace: "nowrap" }}>دراسة · جامعة ستيرلينغ</span>
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.slate }}>{ar(2019)}</span>
      </div>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 26, marginTop: 22, opacity: pips }}>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 124, lineHeight: 1, color: C.bone, textShadow: shadow, minWidth: 150, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{ar(n)}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 34px)", gap: 8, direction: "rtl" }}>
            {Array.from({ length: 20 }, (_, i) => (
              <div key={i} style={{ width: 34, height: 34, borderRadius: 34, background: i < n ? C.bone : C.ia(0.6), border: `2px solid ${i < n ? C.bone : C.ba(0.3)}` }} />
            ))}
          </div>
          <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.bone, background: C.ia(0.6), padding: "0 12px", whiteSpace: "nowrap", textAlign: "center" }}>ملاكم ولاعب مواي تاي</div>
        </div>
      </div>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 14, marginTop: 22, opacity: rounds }}>
        {[0, 1, 2].map((i) => {
          const k = ease(t, S.rounds + i * 0.14, S.rounds + i * 0.14 + 0.25, 0, 1, back);
          return (
            <div key={i} style={{ width: 150, height: 96, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: C.ia(0.72), border: `3px solid ${C.bone}`, transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>
              <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 28, color: C.steel, lineHeight: 1.1 }}>جولة {ar(i + 1)}</span>
              <span style={{ fontFamily: mono, fontWeight: 500, fontSize: 46, color: C.bone, lineHeight: 1.05, opacity: mins, transform: `scale(${0.7 + 0.3 * mins})` }}>3:00</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** what it found: memory down, brain-to-muscle slower — temporary, and gone inside a day */
export const Result: React.FC<{ t: number }> = ({ t }) => {
  const R = U.result;
  const a = win(t, R.in, R.in + 0.25, R.out, R.out + 0.3);
  if (a <= 0.01) return null;
  const W = 430;
  const row = (label: string, at: number, lost: number) => {
    const k = ease(t, at - 0.15, at + 0.15);
    const d = ease(t, at + 0.1, at + 0.9, 0, 1, Easing.inOut(Easing.cubic));
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl", opacity: k, transform: `translateX(${(1 - k) * -30}px)` }}>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 44, color: C.bone, width: 400, textAlign: "right", whiteSpace: "nowrap", textShadow: shadow }}>{label}</div>
        <div style={{ width: W, height: 44, background: C.ia(0.7), border: `2px solid ${C.ba(0.22)}`, position: "relative" }}>
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: W * (1 - lost * d), background: C.bone }} />
          <div style={{ position: "absolute", right: W * (1 - lost * d), top: 0, bottom: 0, width: W * lost * d, background: C.ra(0.85) }} />
        </div>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 50, color: C.red, opacity: d, transform: `translateY(${(1 - d) * -14}px)` }}>▼</div>
      </div>
    );
  };
  const day = ease(t, R.day - 0.2, R.day + 0.15);
  const hrs = Math.round(ease(t, R.day, R.day + 1.3, 0, 24, Easing.out(Easing.quad)));
  const sweep = ease(t, R.day, R.day + 1.3, 0, 1, Easing.out(Easing.quad));
  const temp = ease(t, R.temp, R.temp + 0.25, 0, 1, back);
  const CIRC = 2 * Math.PI * 50;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 130, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, direction: "rtl", marginBottom: 16 }}>
        <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.steel, background: C.ia(0.55), padding: "2px 16px" }}>بعد السبارينغ</div>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 36, color: C.ink, background: C.bone, padding: "2px 16px", transform: `scale(${temp})`, opacity: Math.min(1, temp * 1.5) }}>مؤقت</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {row("الذاكرة", R.memory, 0.26)}
        {row("الدماغ ← العضلات", R.signal, 0.22)}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "rtl", marginTop: 20, opacity: day }}>
        <svg width={124} height={124} viewBox="0 0 124 124">
          <circle cx={62} cy={62} r={50} fill="rgba(13,13,14,0.6)" stroke="rgba(228,227,222,0.25)" strokeWidth={8} />
          <circle cx={62} cy={62} r={50} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray={`${CIRC * sweep} ${CIRC}`} transform="rotate(-90 62 62)" strokeLinecap="butt" />
          <line x1={62} y1={62} x2={62 + 34 * Math.sin(sweep * 2 * Math.PI)} y2={62 - 34 * Math.cos(sweep * 2 * Math.PI)} stroke={C.bone} strokeWidth={6} strokeLinecap="round" />
          <circle cx={62} cy={62} r={6} fill={C.bone} />
        </svg>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, direction: "rtl" }}>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 42, color: C.bone, textShadow: shadow }}>لحد</span>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 124, lineHeight: 1, color: C.bone, textShadow: shadow, minWidth: 150, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{ar(hrs)}</span>
          <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 52, color: C.bone, textShadow: shadow }}>ساعة</span>
        </div>
      </div>
    </AbsoluteFill>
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

const SRC_W = 1170;
const SRC_H = 2532;
const PH_W = 660;
const PH_H = 900;
const SC = PH_W / SRC_W;
/** the three level cards in the capture, source px (centre y) */
const CARD_Y = [1530, 1757, 2011];
const Tap: React.FC<{ x: number; y: number; t: number; at: number }> = ({ x, y, t, at }) => {
  const a = ease(t, at - 0.3, at - 0.15) * (1 - ease(t, at + 0.35, at + 0.6));
  if (a <= 0.01) return null;
  const close = ease(t, at - 0.3, at, 1.6, 1);
  const pulse = ease(t, at, at + 0.45);
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, background: "rgba(13,13,14,0.28)", border: "3px solid #fff", transform: `scale(${close * (1 - 0.15 * (1 - pulse))})`, opacity: a, boxShadow: "0 4px 20px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: x, top: y, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${1 + pulse * 1.6})`, opacity: (1 - pulse) * a }} />
    </>
  );
};

/**
 * The real sheet (design source, shipped Arabic strings): «ماذا» scrolls to «الشدة: ما يتّفق عليه
 * الجميع» and the three levels are chosen one after the other on their words.
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.4) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const rise = ease(t, P.in, P.in + 0.6, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.4, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const scroll = ease(t, P.scroll, P.scroll + 0.7, 60, 470, Easing.bezier(0.7, 0, 0.2, 1));
  const pick = t >= P.levels[2] ? 3 : t >= P.levels[1] ? 2 : t >= P.levels[0] ? 1 : 0;
  const left = (1080 - PH_W) / 2;
  const top = 250;
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left, top, width: PH_W, height: PH_H, transform: `translateY(${rise * 1200 + leave * 1500}px) rotate(${rise * 5 - leave * 4}deg)`, transformOrigin: "50% 0%", borderRadius: 60, border: "10px solid #111214", boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`, overflow: "hidden", background: "#FAF9F6" }}>
        <div style={{ position: "absolute", left: 0, top: -scroll, width: PH_W, height: SRC_H * SC }}>
          {[0, 1, 2, 3].map((i) => (
            <Img key={i} src={staticFile(`reel-light/ui/ar_14-what_l${i}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: i === pick ? 1 : 0 }} />
          ))}
          {P.levels.map((at, i) => (
            <Tap key={i} x={(SRC_W - 138) * SC} y={CARD_Y[i] * SC} t={t} at={at} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.phone.in + 0.2, U.phone.in + 0.6) * (1 - ease(t, U.phone.out, U.phone.out + 0.3));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 120, opacity: a * 0.9 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 190 }} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the end -- */

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.endIn, U.endIn + 0.35);
  if (a <= 0.01) return null;
  const rule = ease(t, U.endIn + 0.15, U.endIn + 0.6, 0, 240);
  const line = ease(t, U.tagline, U.tagline + 0.35);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.82) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow }}>من فايترز إلى فايترز</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, marginTop: 26, direction: "rtl", opacity: ease(t, U.tagline + 0.5, U.tagline + 0.9) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the two men, one chip each, the question over them */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 300 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.95)} 0%, ${C.ia(0.84)} 30%, ${C.ia(0.3)} 50%, ${C.ia(0.05)} 68%, ${C.ia(0.5)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 60px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 64, color: C.bone, textShadow: shadow, marginBottom: 4 }}>السبارينغ</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 176, lineHeight: 1.1, color: C.bone, textShadow: shadow, whiteSpace: "nowrap" }}>
        خفيف <span style={{ fontSize: 88, color: C.steel }}>ولا</span>
        <br />
        <span style={{ color: C.red }}>قوي؟</span>
      </div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "34px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.bone, marginTop: 32, opacity: 0.92 }}>المشكلة مش بالقوي ولا بالخفيف</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 130, width: 240, opacity: 0.9 }} />
  </AbsoluteFill>
);
