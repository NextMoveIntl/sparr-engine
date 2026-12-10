import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { DR, DRC, K, POINTS, TRACK, U, type Seg, SEAM, SEAM_HOOK, seamTop } from "./timeline";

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
 * Word-synced captions (the Bag reel's). Low on a full frame; in the seam when the frame is cut in
 * two; at the top while the phone is up. During the hook the seam carries the hook itself, so the
 * first two lines step aside.
 */
const ChunkView: React.FC<{ c: Chunk; t: number; seg: Seg }> = ({ c, t, seg }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  if (seg.seam === SEAM_HOOK) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const split = !!seg.bot;
  const sh = seg.seam ?? SEAM;
  const chars = c.words.reduce((n, w) => n + w.w.length, 0) + c.words.length;
  const size = split ? (chars > 20 ? 64 : chars > 15 ? 72 : 80) : c.big ? 116 : c.words.length > 3 ? 82 : 92;
  const style: React.CSSProperties = split
    ? { position: "absolute", left: 0, width: 1080, top: seamTop(sh), height: sh, display: "flex", alignItems: "center", justifyContent: "center" }
    : { position: "absolute", left: 0, width: 1080, top: 0, height: 1920, display: "flex", alignItems: "center", justifyContent: c.top ? "flex-start" : "flex-end", flexDirection: "column", padding: c.top ? "236px 70px 0" : `0 70px ${c.big ? 540 : 520}px`, boxSizing: "border-box" };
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
                fontSize: c.top ? Math.min(size, 76) : size,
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

export const Seam: React.FC<{ top: number; h: number; flash?: number }> = ({ top, h, flash = 0 }) => (
  <div style={{ position: "absolute", left: 0, top, width: 1080, height: h, background: C.ink }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 5, background: C.red }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 5, background: C.red }} />
    {flash > 0.01 ? <div style={{ position: "absolute", inset: 0, background: C.red, opacity: flash * 0.5 }} /> : null}
  </div>
);

/**
 * Frame 0. The hook is the seam: «قريب» on the close half's side of it, «بعيد؟» on the far half's
 * side, each lit as it is said. All of it is on the frame before the first word is spoken.
 */
export const HookSeam: React.FC<{ t: number; top: number; h: number; cover?: boolean }> = ({ t, top, h, cover = false }) => {
  const on = (at: number) => (cover ? 1 : 0.72 + 0.28 * ease(t, at - 0.04, at + 0.1));
  const pop = (at: number) => (cover ? 1 : ease(t, at - 0.04, at + 0.2, 1.12, 1, back));
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", direction: "rtl" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 30, marginTop: -30 }}>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.0, color: C.red, opacity: on(K.close0), transform: `scale(${pop(K.close0)})`, whiteSpace: "nowrap" }}>قريب</span>
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 84, lineHeight: 1.0, color: C.steel, opacity: on(K.or0), whiteSpace: "nowrap" }}>ولا</span>
      </div>
      <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 140, lineHeight: 1.0, color: C.bone, opacity: on(K.far0), transform: `scale(${pop(K.far0)})`, whiteSpace: "nowrap", marginTop: -4 }}>بعيد؟</span>
    </div>
  );
};

/* ------------------------------------------------------- tags, plates -- */

export const Tag: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean; size?: number; solid?: boolean; maxY?: number }> = ({ x, y, text, a, red = false, size = 40, solid = false, maxY = 1500 }) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: Math.min(1080 - 150, Math.max(150, x)),
        top: Math.min(maxY, Math.max(340, y)),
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

export const Plate: React.FC<{ text: string; a: number; y?: number; on?: boolean }> = ({ text, a, y = 24, on = true }) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", right: 36, top: y, opacity: a, transform: `translateX(${(1 - a) * 30}px)`, fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: on ? C.ink : C.bone, background: on ? C.bone : C.ia(0.72), border: `3px solid ${on ? C.bone : C.ba(0.3)}`, padding: "2px 18px", direction: "rtl", whiteSpace: "nowrap" }}>{text}</div>
  );

/** chips in a row, each lit as it is said */
export const Chips: React.FC<{ t: number; at: number[]; items: string[]; tOut: number; y?: number }> = ({ t, at, items, tOut, y = 345 }) => {
  const a = win(t, at[0] - 0.05, at[0] + 0.2, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 14, alignItems: "center" }}>
        {items.map((s, i) => {
          const k = ease(t, at[i], at[i] + 0.3, 0, 1, back);
          const live = i === at.filter((x) => t >= x).length - 1;
          return (
            <div key={s} style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 54, color: live ? C.ink : C.bone, background: live ? C.bone : C.ia(0.72), border: `3px solid ${live ? C.bone : C.ba(0.25)}`, padding: "6px 24px", whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 30}px) scale(${0.8 + 0.2 * k})` }}>
              {s}
            </div>
          );
        })}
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
export const Dist: React.FC<{ x: number; y: number; m: number | null; a: number; red?: boolean; lock?: boolean; maxY?: number }> = ({ x, y, m, a, red = false, lock = false, maxY = 1500 }) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", left: Math.min(900, Math.max(180, x)), top: Math.min(maxY, Math.max(260, y)), transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * a})`, opacity: a, display: "flex", alignItems: "center", gap: 12, direction: "rtl", background: red ? C.red : C.bone, padding: "2px 16px", whiteSpace: "nowrap" }}>
      {lock ? <Lock color={red ? C.bone : C.ink} /> : null}
      {m === null ? null : <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: red ? C.bone : C.ink, fontVariantNumeric: "tabular-nums" }}>{ar(m.toFixed(1)).replace(".", "٫")}</span>}
      {m === null ? null : <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 36, color: red ? C.bone : C.ink }}>م</span>}
    </div>
  );

/* ------------------------------------------------- a round, as a clock -- */

/** a round clock that runs from ٠:٠٠ to ٣:٠٠ between `from` and `to` */
export const Clock: React.FC<{ t: number; tIn: number; from: number; to: number; tOut: number; label: string; y?: number }> = ({ t, tIn, from, to, tOut, label, y = 345 }) => {
  const a = win(t, tIn, tIn + 0.2, tOut, tOut + 0.2);
  if (a <= 0.01) return null;
  const u = ease(t, from, to, 0, 1, Easing.inOut(Easing.quad));
  const sec = Math.round(u * 180);
  const done = sec >= 180;
  const pop = done ? ease(t, to, to + 0.3, 1.3, 1, back) : 1;
  const mm = Math.floor(sec / 60);
  const ss2 = String(sec % 60).padStart(2, "0");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, direction: "rtl", background: done ? C.bone : C.ia(0.72), border: `3px solid ${done ? C.bone : C.ba(0.3)}`, padding: "2px 28px", transform: `scale(${pop})` }}>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 44, color: done ? C.ink : C.bone, whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 96, lineHeight: 1.05, color: done ? C.ink : C.bone, direction: "ltr", fontVariantNumeric: "tabular-nums" }}>{ar(`${mm}:${ss2}`)}</span>
      </div>
      <div style={{ width: 520, height: 12, background: C.ia(0.72), border: `1px solid ${C.ba(0.3)}`, marginTop: 12, position: "relative" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${(sec / 180) * 100}%`, background: done ? C.bone : C.red }} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the tracker -- */

/** the three: two players and the place between them. The third box is a «؟» until it is reached. */
export const Tracker: React.FC<{ t: number; hidden?: boolean }> = ({ t, hidden = false }) => {
  const a = win(t, TRACK.in, TRACK.in + 0.25, TRACK.out, TRACK.out + 0.2) * (hidden ? 0 : 1);
  if (a <= 0.01) return null;
  const cur = POINTS.filter((p) => t >= p.at).length - 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 236, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 12 }}>
        {POINTS.map((p, i) => {
          const k = ease(t, TRACK.in + i * 0.12, TRACK.in + i * 0.12 + 0.28, 0, 1, back);
          const on = i === cur;
          const done = i < cur;
          const open = on ? ease(t, p.at, p.at + 0.35) : 0;
          const pop = on ? ease(t, p.at, p.at + 0.3, 1.3, 1, back) : 1;
          const q = i === 2 && i > cur;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 74, background: on ? (i === 2 ? C.red : C.bone) : C.ia(0.78), border: `3px solid ${on ? (i === 2 ? C.red : C.bone) : q ? C.ra(0.9) : done ? C.ba(0.55) : C.ba(0.3)}`, transform: `scale(${Math.max(0.001, k) * pop})`, opacity: Math.min(1, k * 1.5), overflow: "hidden" }}>
              <div style={{ width: 68, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 46, lineHeight: 1, color: on ? (i === 2 ? C.bone : C.red) : q ? C.red : done ? C.bone : C.steel }}>{q ? "؟" : ar(i + 1)}</div>
              {open > 0.01 ? (
                <div style={{ maxWidth: open * 640, overflow: "hidden" }}>
                  <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 42, color: i === 2 ? C.bone : C.ink, whiteSpace: "nowrap", paddingLeft: 22, opacity: open }}>{p.title}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the proof -- */

/** «ريكي هاتون ضد كوستيا تسيو، سنة ٢٠٠٥»: two names, the year under them. No photographs. */
export const NameCard: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DR.card, DR.card + 0.2, DR.cardOut, DR.cardOut + 0.25);
  if (a <= 0.01) return null;
  const n1 = ease(t, K.ricky - 0.06, K.ricky + 0.25, 0, 1, back);
  const vs = ease(t, K.vs - 0.04, K.vs + 0.2);
  const n2 = ease(t, K.kostya - 0.06, K.kostya + 0.25, 0, 1, back);
  const yr = ease(t, K.year - 0.04, K.year + 0.3, 0, 1, back);
  const name = (s: string, k: number, red: boolean) => (
    <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 54, lineHeight: 1.15, color: C.bone, background: C.ia(0.74), borderRight: `8px solid ${red ? C.red : C.bone}`, padding: "2px 22px", whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), transform: `scale(${0.8 + 0.2 * k})` }}>{s}</div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 345, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "rtl" }}>
        {name("ريكي هاتون", n1, true)}
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 46, color: C.steel, opacity: vs }}>ضد</span>
        {name("كوستيا تسيو", n2, false)}
      </div>
      <div style={{ marginTop: 18, fontFamily: ALEX, fontWeight: 900, fontSize: 84, color: C.ink, background: C.bone, padding: "0 30px", lineHeight: 1.15, opacity: Math.min(1, yr * 1.5), transform: `scale(${0.7 + 0.3 * yr})` }}>{ar(2005)}</div>
    </AbsoluteFill>
  );
};

/** «جولة ورا جولة»: twelve boxes. They fill to eleven; on «الأخيرة» the twelfth stays empty, red. */
export const RoundStrip: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DR.strip, DR.strip + 0.25, K.but2 - 0.3, K.but2 - 0.1);
  if (a <= 0.01) return null;
  const n = Math.floor(clamp01((t - DR.stripFrom) / (DR.stripTo - DR.stripFrom)) * 10.999) + 1;
  const last = ease(t, DRC.box, DRC.box + 0.25);
  const blink = t > DRC.box ? 0.6 + 0.4 * Math.cos((t - DRC.box) * 7) : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 345, opacity: a }}>
      <div style={{ display: "flex", gap: 8, direction: "rtl" }}>
        {Array.from({ length: 12 }, (_, i) => {
          const on = i < n && i < 11;
          const twelve = i === 11;
          return (
            <div key={i} style={{ width: 66, height: 78, display: "flex", alignItems: "center", justifyContent: "center", background: on ? C.bone : twelve && last > 0.01 ? C.ra(0.25 * last) : C.ia(0.72), border: `3px solid ${twelve && last > 0.01 ? C.red : on ? C.bone : C.ba(0.3)}`, opacity: twelve ? 0.5 + 0.5 * Math.max(last * blink, 1 - last) : 1, fontFamily: ALEX, fontWeight: 900, fontSize: 38, lineHeight: 1, color: on ? C.ink : twelve && last > 0.01 ? C.red : C.steel }}>
              {ar(i + 1)}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 14, fontFamily: ALEX, fontWeight: 800, fontSize: 44, color: C.bone, opacity: last, direction: "rtl", background: C.ra(0.85), padding: "0 18px" }}>الجولة الأخيرة</div>
    </AbsoluteFill>
  );
};

/** «كل واحد بربَح بمكانه»: a tick, stamped on a half */
export const Ok: React.FC<{ t: number; at: number; out: number; x: number; y: number }> = ({ t, at, out, x, y }) => {
  const a = ease(t, at, at + 0.1) * (1 - ease(t, out, out + 0.25));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.26, 1.5, 1, back);
  const draw = ease(t, at + 0.04, at + 0.26);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: a, transform: `scale(${s}) rotate(-5deg)`, transformOrigin: "50% 50%" }}>
      <svg width={130} height={130} viewBox="0 0 150 150">
        <rect x={4} y={4} width={142} height={142} fill={C.ia(0.6)} stroke={C.bone} strokeWidth={6} />
        <path d="M34 78 L64 108 L118 44" fill="none" stroke={C.bone} strokeWidth={16} strokeLinecap="square" strokeDasharray={140} strokeDashoffset={140 * (1 - draw)} />
      </svg>
    </div>
  );
};

export const Place: React.FC<{ t: number; tIn: number; tOut: number; title: string; red?: boolean; y?: number }> = ({ t, tIn, tOut, title, red = false, y = 300 }) => {
  const a = win(t, tIn, tIn + 0.18, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  const s = ease(t, tIn, tIn + 0.3, 1.25, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.05, color: C.bone, direction: "rtl", transform: `scale(${s})`, textShadow: shadow, background: red ? C.ra(0.82) : C.ia(0.6), border: `4px solid ${red ? C.red : C.bone}`, padding: "4px 28px", whiteSpace: "nowrap" }}>{title}</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number; at: number; hold?: number }> = ({ t, at, hold = 0.5 }) => {
  const a = ease(t, at, at + 0.14) * (1 - ease(t, at + hold, at + hold + 0.22));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.42, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, at + 0.1, at + 0.47, 0, 300);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.74) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 620, transform: `scale(${s})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the app -- */

const SRC_W = 1170;
const SRC_H = 2532;
const PH_W = 640;
const PH_H = 1010;
const SC = PH_W / SRC_W;
/** three fighter pins on the map capture, source px */
const PINS: [number, number][] = [
  [783, 1005],
  [352, 1146],
  [896, 1352],
];
/** the intensity sheet's radio buttons, source px: خفيف, قوي */
const LIGHT_BTN: [number, number] = [1029, 1530];
const HARD_BTN: [number, number] = [1029, 1764];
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
 * Real screens: the map with fighters near you on «بتلاقي ملاكمين قريبين منك»; then the «ماذا»
 * sheet, and the intensity picked on its own word: «خفيف», then «قوي».
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.35) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const sl = Easing.bezier(0.7, 0, 0.2, 1);
  const rise = ease(t, P.in, P.in + 0.55, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.14, P.out + 0.1, 0, 1, Easing.in(Easing.cubic));
  const sheet = ease(t, P.sheet, P.sheet + 0.45, 0, 1, sl);
  // the sheet's lower half is where the intensity is: scroll it up into the window
  const scroll = ease(t, P.sheet + 0.5, P.light - 0.35, 0, 370, sl);
  const lvl = t >= P.hard ? 2 : t >= P.light ? 1 : 0;
  const left = (1080 - PH_W) / 2;
  const top = 400;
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
        <div style={{ ...full, top: -scroll, transform: `translateY(${(1 - sheet) * (PH_H * 1.05 + scroll)}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          {[0, 1, 2].map((i) => (
            <Img key={i} src={staticFile(`reel-light/ui/ar_14-what_l${i}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: i === lvl ? 1 : 0 }} />
          ))}
          <Tap x={LIGHT_BTN[0] * SC} y={LIGHT_BTN[1] * SC} t={t} at={P.light} />
          <Tap x={HARD_BTN[0] * SC} y={HARD_BTN[1] * SC} t={t} at={P.hard} />
        </div>
      </div>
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
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.8) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow }}>من فايترز إلى فايترز</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.bone, marginTop: 26, direction: "rtl", opacity: 0.9 * ease(t, U.tagline + 0.4, U.tagline + 0.8) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/** the cover's wordmark, low */
export const CoverExtras: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.6)} 14%, transparent 28%)` }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 285 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 240, opacity: 0.92 }} />
    </AbsoluteFill>
  </>
);
