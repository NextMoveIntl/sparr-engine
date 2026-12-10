import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { D5, DB1, DB3, DR1, DR6, K, POINTS, T_, U, type Seg, SEAM, seamTop } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
const back = Easing.out(Easing.back(2.2));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/* ------------------------------------------------------------- captions -- */

/**
 * Word-synced captions. On a full frame they sit low, as in every reel since the Five reel. When
 * the frame is cut in two they sit IN THE SEAM: one line, between the two worlds, so neither
 * half has type over a man.
 */
const ChunkView: React.FC<{ c: Chunk; t: number; seg: Seg }> = ({ c, t, seg }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const split = !!seg.bot;
  const sh = seg.seam ?? SEAM;
  const chars = c.words.reduce((n, w) => n + w.w.length, 0) + c.words.length;
  const size = split ? (chars > 20 ? 64 : chars > 15 ? 72 : 80) : c.big ? 116 : c.words.length > 3 ? 82 : 92;
  const style: React.CSSProperties = split
    ? { position: "absolute", left: 0, width: 1080, top: seamTop(sh), height: sh, display: "flex", alignItems: "center", justifyContent: "center" }
    : { position: "absolute", left: 0, width: 1080, top: 0, height: 1920, display: "flex", alignItems: "center", justifyContent: c.top ? "flex-start" : "flex-end", flexDirection: "column", padding: c.top ? "250px 70px 0" : `0 70px ${c.big ? 540 : 520}px`, boxSizing: "border-box" };
  return (
    <div style={style}>
      <div style={{ direction: "rtl", display: "flex", flexWrap: split ? "nowrap" : "wrap", justifyContent: "center", columnGap: Math.round(size * 0.28), maxWidth: split ? 1040 : 940, opacity: out, transform: `translateY(${(1 - out) * -10}px)` }}>
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = c.big && !split ? ease(t, w.t - 0.03, w.t + 0.16, 1.25, 1, back) : 1;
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
                transform: `translateY(${(1 - p) * 14}px) scale(${(live && !c.big ? 1.04 : 1) * pop})`,
                filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                textShadow: split ? "none" : shadow,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Captions: React.FC<{ t: number; seg: Seg }> = ({ t, seg }) => (
  <>
    {CHUNKS.map((c, i) => (
      <ChunkView key={i} c={c} t={t} seg={seg} />
    ))}
  </>
);

/* ------------------------------------------------------------- the seam -- */

/** the band between the two worlds: ink, a red hairline above and below */
export const Seam: React.FC<{ top: number; h: number; flash?: number }> = ({ top, h, flash = 0 }) => (
  <div style={{ position: "absolute", left: 0, top, width: 1080, height: h, background: C.ink }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 5, background: C.red }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 5, background: C.red }} />
    {flash > 0.01 ? <div style={{ position: "absolute", inset: 0, background: C.red, opacity: flash * 0.5 }} /> : null}
  </div>
);

/**
 * Frame 0. The three words of the hook are the seam: «كيس» on the bag's side of it, «سبارينغ؟»
 * on the ring's side, lit as each is said. All three are on the frame before the first is spoken.
 */
export const HookSeam: React.FC<{ t: number; top: number; h: number; cover?: boolean }> = ({ t, top, h, cover = false }) => {
  const on = (at: number) => (cover ? 1 : 0.72 + 0.28 * ease(t, at - 0.04, at + 0.1));
  const pop = (at: number) => (cover ? 1 : ease(t, at - 0.04, at + 0.2, 1.12, 1, back));
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", direction: "rtl" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 30, marginTop: -40 }}>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 140, lineHeight: 1.0, color: C.bone, opacity: on(K.bag0), transform: `scale(${pop(K.bag0)})`, whiteSpace: "nowrap" }}>كيس</span>
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 84, lineHeight: 1.0, color: C.steel, opacity: on(K.or0), whiteSpace: "nowrap" }}>ولا</span>
      </div>
      <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 132, lineHeight: 1.0, color: C.red, opacity: on(K.spar0), transform: `scale(${pop(K.spar0)})`, whiteSpace: "nowrap", marginTop: -6 }}>سبارينغ؟</span>
    </div>
  );
};

/* ------------------------------------------------------- tags, stamps -- */

export const Tag: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean; size?: number; solid?: boolean; maxY?: number }> = ({ x, y, text, a, red = false, size = 40, solid = false, maxY = 1500 }) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: Math.min(1080 - 150, Math.max(150, x)),
        top: Math.min(maxY, Math.max(60, y)),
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

export const Stamp: React.FC<{ x: number; y: number; t: number; at: number; text: string; red?: boolean; hold?: number; size?: number; rot?: number; maxY?: number }> = ({ x, y, t, at, text, red = false, hold = 0.8, size = 54, rot = -4, maxY = 1500 }) => {
  const a = ease(t, at, at + 0.1) * (1 - ease(t, at + hold, at + hold + 0.25));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.22, 1.3, 1, back);
  return (
    <div
      style={{
        position: "absolute",
        left: Math.min(1080 - 240, Math.max(240, x)),
        top: Math.min(maxY, Math.max(70, y)),
        transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 900,
        fontSize: size,
        color: C.bone,
        border: `3px solid ${red ? C.red : C.bone}`,
        padding: "2px 18px",
        direction: "rtl",
        background: red ? C.ra(0.82) : C.ia(0.5),
        whiteSpace: "nowrap",
        textShadow: shadow,
      }}
    >
      {text}
    </div>
  );
};

/** which world a half is: a small plate in its top right corner */
export const Plate: React.FC<{ text: string; a: number; y?: number; on?: boolean }> = ({ text, a, y = 24, on = true }) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", right: 36, top: y, opacity: a, transform: `translateX(${(1 - a) * 30}px)`, fontFamily: ALEX, fontWeight: 800, fontSize: 38, color: on ? C.ink : C.bone, background: on ? C.bone : C.ia(0.72), border: `3px solid ${on ? C.bone : C.ba(0.3)}`, padding: "2px 18px", direction: "rtl", whiteSpace: "nowrap" }}>{text}</div>
  );

/** the thesis, one line in each half: «كيف تضرب» / «كيف تقاتل» */
export const BigLine: React.FC<{ t: number; words: [number, string][]; out: number; red?: boolean; y: number }> = ({ t, words, out, red = false, y }) => {
  const a = ease(t, words[0][0] - 0.04, words[0][0] + 0.1) * (1 - ease(t, out, out + 0.2));
  if (a <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y, display: "flex", justifyContent: "center", direction: "rtl", gap: 26, opacity: a }}>
      {words.map(([at, w], i) => {
        const p = ease(t, at - 0.03, at + 0.12);
        const s = ease(t, at - 0.03, at + 0.22, 1.3, 1, back);
        return (
          <span key={i} style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 132, lineHeight: 1.1, color: i === words.length - 1 && red ? C.red : C.bone, opacity: p, transform: `scale(${s})`, display: "inline-block", whiteSpace: "nowrap", textShadow: shadow }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** chips in a row, each lit as it is said */
export const Chips: React.FC<{ t: number; at: number[]; items: string[]; tOut: number; y?: number; lead?: string }> = ({ t, at, items, tOut, y = 240, lead }) => {
  const a = win(t, at[0] - 0.05, at[0] + 0.2, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 14, alignItems: "center" }}>
        {lead ? <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 44, color: C.bone, background: C.ia(0.6), padding: "4px 16px", whiteSpace: "nowrap", textShadow: shadow }}>{lead}</div> : null}
        {items.map((s, i) => {
          const k = ease(t, at[i], at[i] + 0.3, 0, 1, back);
          const live = i === at.filter((x) => t >= x).length - 1;
          return (
            <div key={s} style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 58, color: live ? C.ink : C.bone, background: live ? C.bone : C.ia(0.72), border: `3px solid ${live ? C.bone : C.ba(0.25)}`, padding: "6px 26px", whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 30}px) scale(${0.8 + 0.2 * k})` }}>
              {s}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- B1 · six rounds, power -- */

/** «ست جولات»: six round boxes that fill, one by one */
export const Rounds: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DB1.pipsIn, DB1.pipsIn + 0.2, DB1.load - 0.1, DB1.load + 0.2);
  if (a <= 0.01) return null;
  const n = Math.floor(clamp01((t - DB1.pipsFrom) / (DB1.pipsTo - DB1.pipsFrom)) * 6.999);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 205, opacity: a }}>
      <div style={{ display: "flex", gap: 12, direction: "rtl" }}>
        {Array.from({ length: 6 }, (_, i) => {
          const on = i < n;
          const since = t - (DB1.pipsFrom + ((i + 1) / 7) * (DB1.pipsTo - DB1.pipsFrom));
          return (
            <div key={i} style={{ width: 96, height: 96, display: "flex", alignItems: "center", justifyContent: "center", background: on ? C.bone : C.ia(0.72), border: `3px solid ${on ? C.bone : C.ba(0.3)}`, transform: `scale(${on ? ease(since, 0, 0.22, 1.3, 1, back) : 1})`, fontFamily: ALEX, fontWeight: 900, fontSize: 56, lineHeight: 1, color: on ? C.ink : C.steel }}>
              {ar(i + 1)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** «قوته»: a bar that fills as he loads it and is past the end when it lands */
export const Power: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DB1.load, DB1.load + 0.2, DB1.out, DB1.out + 0.2);
  if (a <= 0.01) return null;
  const load = ease(t, DB1.load, DB1.big - 0.1, 0.12, 0.72, Easing.inOut(Easing.cubic));
  const hit = ease(t, DB1.big - 0.03, DB1.big + 0.08);
  const k = load + (1 - load) * hit;
  const shake = hit > 0 ? Math.sin(t * 95) * 9 * Math.exp(-(t - DB1.big) / 0.2) * (t > DB1.big ? 1 : 0) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 205, opacity: a }}>
      <div style={{ width: 760, height: 60, background: C.ia(0.72), border: `3px solid ${hit > 0.5 ? C.red : C.ba(0.4)}`, transform: `translateX(${shake}px)`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${k * 100}%`, background: hit > 0.5 ? C.red : C.bone }} />
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${(i + 1) * 10}%`, width: 3, background: C.ia(0.55) }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------- R1 · two minutes and done -- */

export const RoundClock: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DR1.clockIn, DR1.clockIn + 0.2, DR1.clockOut, DR1.clockOut + 0.2);
  if (a <= 0.01) return null;
  const u = ease(t, DR1.clockFrom, DR1.clockTo, 0, 1, Easing.inOut(Easing.quad));
  const sec = Math.round(u * 120);
  const done = sec >= 120;
  const pop = done ? ease(t, DR1.clockTo, DR1.clockTo + 0.3, 1.35, 1, back) : 1;
  const mm = Math.floor(sec / 60);
  const ss2 = String(sec % 60).padStart(2, "0");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 205, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, direction: "rtl", background: done ? C.ra(0.9) : C.ia(0.72), border: `3px solid ${done ? C.red : C.ba(0.3)}`, padding: "4px 28px", transform: `scale(${pop})` }}>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 46, color: C.bone, whiteSpace: "nowrap" }}>الجولة {ar(1)}</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.05, color: C.bone, direction: "ltr", fontVariantNumeric: "tabular-nums", textShadow: shadow }}>{ar(`${mm}:${ss2}`)}</span>
      </div>
      {/* the round he never finishes: three minutes, and he is done at two */}
      <div style={{ width: 520, height: 12, background: C.ia(0.72), border: `1px solid ${C.ba(0.3)}`, marginTop: 14, position: "relative" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${(sec / 180) * 100}%`, background: done ? C.red : C.bone }} />
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------- B3 · thousands of them -- */

export const Counter: React.FC<{ t: number; hits: number }> = ({ t, hits }) => {
  const a = win(t, DB3.count - 0.05, DB3.count + 0.2, DB3.countOut, DB3.countOut + 0.2);
  if (a <= 0.01) return null;
  const u = ease(t, DB3.count, DB3.countTo, 0, 1, Easing.in(Easing.quad));
  const n = Math.round(hits + u * 4200);
  const txt = n >= 1000 ? `${Math.floor(n / 1000)}٬${String(n % 1000).padStart(3, "0")}` : String(n);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 205, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, direction: "rtl", background: C.ia(0.72), border: `3px solid ${C.ba(0.3)}`, padding: "4px 28px" }}>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.05, color: C.bone, minWidth: 330, textAlign: "center", fontVariantNumeric: "tabular-nums", textShadow: shadow }}>{ar(txt)}</span>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 46, color: C.bone, whiteSpace: "nowrap" }}>ضربة</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------- the distance, as a number -- */

const Lock: React.FC<{ color: string }> = ({ color }) => (
  <svg width={34} height={40} viewBox="0 0 34 40" style={{ flex: "none" }}>
    <path d="M9 17 V11 a8 8 0 0 1 16 0 V17" fill="none" stroke={color} strokeWidth={4.5} />
    <rect x={3} y={17} width={28} height={21} fill={color} />
  </svg>
);
/** the metres between two things, at the middle of the line that joins them */
export const Dist: React.FC<{ x: number; y: number; m: number; a: number; red?: boolean; lock?: boolean; maxY?: number }> = ({ x, y, m, a, red = false, lock = false, maxY = 1500 }) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", left: Math.min(940, Math.max(140, x)), top: Math.min(maxY, y), transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * a})`, opacity: a, display: "flex", alignItems: "center", gap: 12, direction: "rtl", background: red ? C.red : C.bone, padding: "2px 16px", whiteSpace: "nowrap" }}>
      {lock ? <Lock color={C.ink} /> : null}
      <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: red ? C.bone : C.ink, fontVariantNumeric: "tabular-nums" }}>{ar(m.toFixed(1)).replace(".", "٫")}</span>
      <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 36, color: red ? C.bone : C.ink }}>م</span>
    </div>
  );

/* --------------------------------------------- the opening, as a ring -- */

/**
 * A ring on the place a punch can land. OPEN: bone, and an arc that runs down while it stays
 * open (`k` 1 → 0). SHUT: red, with a bar across it.
 */
export const Opening: React.FC<{ x: number; y: number; a: number; open: boolean; k?: number; size?: number; hit?: number }> = ({ x, y, a, open, k = 1, size = 150, hit = 0 }) => {
  if (a <= 0.01) return null;
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  const col = open ? C.bone : C.red;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, opacity: a, transform: `scale(${1 + 0.35 * hit})` }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill={open ? "rgba(228,227,222,0.10)" : "rgba(194,16,38,0.22)"} stroke={col} strokeOpacity={0.35} strokeWidth={6} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={9} strokeDasharray={`${c * clamp01(open ? k : 1)} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        {!open ? <rect x={size * 0.22} y={size / 2 - 7} width={size * 0.56} height={14} fill={C.red} /> : null}
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------- the tracker -- */

/** the three things: three empty boxes on «ثلاث شغلات»; each opens with its name when reached */
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, D5.three - 0.05, D5.three + 0.2, D5.out, D5.out + 0.2);
  if (a <= 0.01) return null;
  const cur = POINTS.filter((p) => t >= p.at).length - 1;
  const arrive = ease(t, D5.three, D5.three + 0.5);
  const big = 1 + 0.5 * (1 - ease(t, D5.three + 0.7, D5.three + 1.2, 0, 1, Easing.inOut(Easing.cubic)));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 118, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 12, transform: `translateY(${(big - 1) * 120}px) scale(${big})`, transformOrigin: "50% 0%" }}>
        {POINTS.map((p, i) => {
          const k = ease(t, D5.three + i * 0.12, D5.three + i * 0.12 + 0.28, 0, 1, back) * arrive;
          const on = i === cur;
          const done = i < cur;
          const open = on ? ease(t, p.at, p.at + 0.35) : 0;
          const pop = on ? ease(t, p.at, p.at + 0.3, 1.3, 1, back) : 1;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 74, background: on ? C.bone : C.ia(0.78), border: `3px solid ${on ? C.bone : done ? C.ba(0.55) : C.ba(0.3)}`, transform: `scale(${Math.max(0.001, k) * pop})`, opacity: Math.min(1, k * 1.5), overflow: "hidden" }}>
              <div style={{ width: 68, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 46, lineHeight: 1, color: on ? C.red : done ? C.bone : C.steel }}>{ar(i + 1)}</div>
              {open > 0.01 ? (
                <div style={{ maxWidth: open * 640, overflow: "hidden" }}>
                  <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 42, color: C.ink, whiteSpace: "nowrap", paddingLeft: 22, opacity: open }}>{p.title}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- Tyson's line -- */

/** who said it: the face and the name, before the words */
export const QuoteCard: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DR6.card, DR6.card + 0.2, DR6.cardOut, DR6.cardOut + 0.25);
  if (a <= 0.01) return null;
  const k = ease(t, DR6.card, DR6.card + 0.35, 0, 1, back);
  const n = ease(t, K.tyson - 0.1, K.tyson + 0.25, 0, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 28, direction: "rtl" }}>
        <div style={{ width: 230, height: 230, borderRadius: 230, overflow: "hidden", border: `6px solid ${C.red}`, boxShadow: `0 10px 40px ${C.ia(0.7)}`, flex: "none", background: C.slate, transform: `scale(${0.7 + 0.3 * k})` }}>
          <Img src={staticFile("reel-bag/p_tyson.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.15)" }} />
        </div>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 76, lineHeight: 1.15, color: C.bone, background: C.ia(0.7), padding: "2px 22px", whiteSpace: "nowrap", textShadow: shadow, opacity: Math.min(1, n * 1.5), transform: `scale(${0.8 + 0.2 * n})` }}>مايك تايسون</div>
      </div>
    </AbsoluteFill>
  );
};

/** «خطة»: the combination he came with, written down. It is struck out on «تمه». */
export const Plan: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const a = win(t, DR6.plan, DR6.plan + 0.18, DR6.out, DR6.out + 0.2);
  if (a <= 0.01) return null;
  const hit = t >= DR6.land;
  const dt = t - DR6.land;
  const fall = hit ? ease(dt, 0.25, 1.1, 0, 1, Easing.in(Easing.quad)) : 0;
  const strike = hit ? ease(dt, 0, 0.14) : 0;
  const jolt = hit ? Math.sin(dt * 70) * 10 * Math.exp(-dt / 0.14) : 0;
  const steps = ["جاب", "ستريت", "هوك"];
  return (
    <div style={{ position: "absolute", left: Math.min(700, Math.max(320, x)), top: Math.max(250, y), transform: `translate(-50%, -100%) translate(${jolt}px, ${fall * 260}px) rotate(${fall * 14 - 2}deg)`, opacity: a * (1 - fall * 0.85), direction: "rtl" }}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, background: hit ? C.ia(0.78) : C.bone, border: `3px solid ${hit ? C.red : C.bone}`, padding: "8px 18px" }}>
        {steps.map((s, i) => {
          const k = ease(t, DR6.plan + 0.1 + i * 0.16, DR6.plan + 0.34 + i * 0.16, 0, 1, back);
          return (
            <React.Fragment key={s}>
              {i ? <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 34, color: hit ? C.steel : C.steel }}>←</span> : null}
              <span style={{ display: "flex", alignItems: "center", gap: 8, opacity: Math.min(1, k * 1.5), transform: `scale(${0.7 + 0.3 * k})` }}>
                <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 30, color: hit ? C.bone : C.bone, background: hit ? C.slate : C.ink, width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center" }}>{ar(i + 1)}</span>
                <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 44, color: hit ? C.steel : C.ink, whiteSpace: "nowrap" }}>{s}</span>
              </span>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", right: -8, top: "50%", height: 10, marginTop: -5, width: `calc(${strike * 100}% + ${strike * 16}px)`, background: C.red }} />
      </div>
    </div>
  );
};

/** «مهم»: a tick, stamped on a half */
export const Ok: React.FC<{ t: number; at: number; out: number; y: number }> = ({ t, at, out, y }) => {
  const a = ease(t, at, at + 0.1) * (1 - ease(t, out, out + 0.25));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.26, 1.5, 1, back);
  const draw = ease(t, at + 0.04, at + 0.26);
  return (
    <div style={{ position: "absolute", left: 60, top: y, opacity: a, transform: `scale(${s}) rotate(-5deg)`, transformOrigin: "50% 50%" }}>
      <svg width={150} height={150} viewBox="0 0 150 150">
        <rect x={4} y={4} width={142} height={142} fill={C.ia(0.6)} stroke={C.bone} strokeWidth={6} />
        <path d="M34 78 L64 108 L118 44" fill="none" stroke={C.bone} strokeWidth={16} strokeLinecap="square" strokeDasharray={140} strokeDashoffset={140 * (1 - draw)} />
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------- the places -- */

export const Place: React.FC<{ t: number; tIn: number; tOut: number; title: string; red?: boolean }> = ({ t, tIn, tOut, title, red = false }) => {
  const a = win(t, tIn, tIn + 0.18, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  const s = ease(t, tIn, tIn + 0.3, 1.25, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 120, lineHeight: 1.05, color: C.bone, direction: "rtl", transform: `scale(${s})`, textShadow: shadow, background: red ? C.ra(0.82) : C.ia(0.6), border: `4px solid ${red ? C.red : C.bone}`, padding: "4px 28px", whiteSpace: "nowrap" }}>{title}</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.sparr, U.sparr + 0.14) * (1 - ease(t, U.sparr + 0.5, U.sparr + 0.72));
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
/** «انضم إلى الجلسة» in the session capture, source px (centre) */
const JOIN: [number, number] = [585, 2228];
/** three session pins on the map capture, source px */
const PINS: [number, number][] = [
  [783, 1005],
  [352, 1146],
  [896, 1352],
];
const Tap: React.FC<{ x: number; y: number; t: number; at: number }> = ({ x, y, t, at }) => {
  const a = ease(t, at - 0.3, at - 0.15) * (1 - ease(t, at + 0.35, at + 0.6));
  if (a <= 0.01) return null;
  const close = ease(t, at - 0.3, at, 1.6, 1);
  const pulse = ease(t, at, at + 0.45);
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, background: "rgba(13,13,14,0.28)", border: "3px solid #fff", transform: `scale(${close * (1 - 0.15 * (1 - pulse))})`, opacity: a, boxShadow: "0 4px 20px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: x, top: y, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, border: `4px solid #fff`, transform: `scale(${1 + pulse * 1.6})`, opacity: (1 - pulse) * a }} />
    </>
  );
};

/**
 * Real screens (the design source, shipped Arabic strings): the map with its sessions on «تلاقي»,
 * a fighter 0.6 km away on «قريبين منك», then a sparring session and the join button on «معهم».
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.35) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const sl = Easing.bezier(0.7, 0, 0.2, 1);
  const rise = ease(t, P.in, P.in + 0.55, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.14, P.out + 0.1, 0, 1, Easing.in(Easing.cubic));
  const prof = ease(t, P.profile, P.profile + 0.4, 0, 1, sl);
  const ses = ease(t, P.session, P.session + 0.4, 0, 1, sl);
  const scroll = ease(t, P.scroll + 0.2, P.scroll + 0.62, 40, 520, sl);
  const left = (1080 - PH_W) / 2;
  const top = 250;
  const full = { position: "absolute" as const, left: 0, top: 0, width: PH_W, height: SRC_H * SC };
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left, top, width: PH_W, height: PH_H, transform: `translateY(${rise * 1200 + leave * 1500}px) rotate(${rise * 5 - leave * 4}deg)`, transformOrigin: "50% 0%", borderRadius: 60, border: "10px solid #111214", boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`, overflow: "hidden", background: "#FAF9F6" }}>
        <div style={full}>
          <Img src={staticFile("reel-bag/ui/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          {PINS.map((p, i) => {
            const k = ease(t, P.pins[i], P.pins[i] + 0.7);
            if (k <= 0 || k >= 1) return null;
            return <div key={i} style={{ position: "absolute", left: p[0] * SC - 55, top: p[1] * SC - 55, width: 110, height: 110, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.4 + k * 1.3})`, opacity: 1 - k }} />;
          })}
        </div>
        <div style={{ ...full, transform: `translateY(${(1 - prof) * PH_H * 1.05}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-bag/ui/ar_28-profile-other.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        </div>
        <div style={{ ...full, top: -scroll, transform: `translateY(${(1 - ses) * (PH_H * 1.05 + scroll)}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-bag/ui/ar_11-session.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          <Tap x={JOIN[0] * SC} y={JOIN[1] * SC} t={t} at={P.tap} />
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
  const a = ease(t, U.endIn, U.endIn + 0.4);
  if (a <= 0.01) return null;
  const rule = ease(t, U.endIn + 0.15, U.endIn + 0.6, 0, 240);
  const line = ease(t, U.tagline, U.tagline + 0.35);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.84) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow }}>من فايترز إلى فايترز</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.bone, marginTop: 26, direction: "rtl", opacity: 0.9 * ease(t, U.tagline + 0.4, U.tagline + 0.8) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/** the cover's own line, under the hook, and the wordmark */
export const CoverExtras: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.6)} 16%, transparent 30%)` }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 285 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 240, opacity: 0.92 }} />
    </AbsoluteFill>
  </>
);
void T_;
