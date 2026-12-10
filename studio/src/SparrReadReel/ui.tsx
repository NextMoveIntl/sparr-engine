import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { DA, DC, DD, DE, DF, END, K, STEPS, STEP3_OPEN, STEP3_TITLE, T_, UI, D_SWAPS, inUI, pageAt } from "./timeline";

export const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const boneGlow = `0 2px 22px rgba(241,240,236,0.95), 0 0 2px rgba(241,240,236,1)`;
const back = Easing.out(Easing.back(2.2));
const inOut = Easing.inOut(Easing.cubic);
const ltr: React.CSSProperties = { direction: "ltr", unicodeBidi: "isolate", display: "inline-block" };

/* ------------------------------------------------------------- captions -- */

/**
 * Word by word on the voice. Over the ring the line sits low in bone. Over the app (bone pages)
 * it goes to one band above the plate in ink, so no word ever sits on the screen it describes.
 */
const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const bone = inUI(t0);
  const chars = c.words.reduce((n, w) => n + w.w.length, 0) + c.words.length;
  const size = bone ? (chars > 20 ? 62 : chars > 15 ? 70 : 78) : c.big ? 132 : c.words.length > 3 ? 82 : 92;
  const style: React.CSSProperties = bone
    ? { position: "absolute", left: 0, width: 1080, top: 222, height: 150, display: "flex", alignItems: "center", justifyContent: "center" }
    : { position: "absolute", left: 0, width: 1080, top: 0, height: 1920, display: "flex", alignItems: "center", justifyContent: "flex-end", flexDirection: "column", padding: `0 70px ${c.big ? 440 : 440}px`, boxSizing: "border-box" };
  return (
    <div style={style}>
      <div style={{ direction: "rtl", display: "flex", flexWrap: bone ? "nowrap" : "wrap", justifyContent: "center", columnGap: Math.round(size * 0.28), maxWidth: bone ? 1040 : 940, opacity: out, transform: `translateY(${(1 - out) * -10}px)` }}>
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = c.big && !bone ? ease(t, w.t - 0.03, w.t + 0.18, 1.3, 1, back) : 1;
          return (
            <span
              key={i}
              style={{
                fontFamily: ALEX,
                fontWeight: c.big ? 900 : 800,
                fontSize: size,
                lineHeight: 1.22,
                color: w.hot ? C.red : bone ? C.ink : C.bone,
                opacity: p,
                display: "inline-block",
                whiteSpace: "nowrap",
                transform: `translateY(${(1 - p) * 14}px) scale(${(live && !c.big ? 1.04 : 1) * pop})`,
                filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                textShadow: bone ? boneGlow : shadow,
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

export const Captions: React.FC<{ t: number }> = ({ t }) => (
  <>
    {CHUNKS.map((c, i) => (
      <ChunkView key={i} c={c} t={t} />
    ))}
  </>
);

/* ------------------------------------------------------------- the hook -- */

/** Frame 0: the whole question, on the frame before a word is said. It leaves for the captions. */
export const HookTitle: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const a = cover ? 1 : 1 - ease(t, K.before - 0.3, K.before - 0.08);
  if (a <= 0.01) return null;
  const pop = (at: number) => (cover ? 1 : ease(t, at, at + 0.24, 1.14, 1, back));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: cover ? 176 : 232, opacity: a }}>
      <div style={{ direction: "rtl", textAlign: "center", transform: `translateY(${(1 - a) * -30}px)` }}>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.12, color: C.bone, textShadow: shadow, transform: `scale(${pop(0)})`, whiteSpace: "nowrap" }}>بتقرأه؟</div>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 120, lineHeight: 1.16, color: C.red, textShadow: shadow, transform: `scale(${pop(K.memorised - 0.1)})`, whiteSpace: "nowrap" }}>
          ولا حافظه؟
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- tags, stamps -- */

export const Tag: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean; size?: number; solid?: boolean; maxY?: number; ghost?: boolean }> = ({ x, y, text, a, red = false, size = 40, solid = false, maxY = 1380, ghost = false }) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: Math.min(1080 - 150, Math.max(150, x)),
        top: Math.min(maxY, Math.max(350, y)),
        transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * a})`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.25,
        color: solid ? C.ink : C.bone,
        direction: "rtl",
        whiteSpace: "nowrap",
        padding: "4px 18px",
        background: red ? C.red : solid ? C.bone : ghost ? "rgba(228,227,222,0.16)" : C.ia(0.7),
        border: ghost ? `3px dashed ${C.ba(0.8)}` : "none",
        borderRight: red || solid || ghost ? undefined : `4px solid ${C.red}`,
      }}
    >
      {text}
    </div>
  );

/* ------------------------- A · the three things he always does -- */

const ORDER = ["جاب", "ستريت", "هوك"];
/** «حافظه»: his three punches, in the order he has thrown them for two years, and the arrow back */
export const Strip: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DA.strip, DA.strip + 0.25, DA.stripOut, DA.stripOut + 0.2);
  if (a <= 0.01) return null;
  // which one is being thrown: lit from a little before it lands
  let cur = -1;
  let since = 9;
  DA.loop.forEach(([land], i) => {
    if (t >= land - 0.42) {
      cur = i % 3;
      since = t - (land - 0.42);
    }
  });
  const turns = DA.loop.filter(([land], i) => i % 3 === 0 && i > 0 && t >= land - 0.42).length;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 215, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 12 }}>
        {ORDER.map((s, i) => {
          const on = i === cur;
          const k = ease(t, DA.strip + i * 0.1, DA.strip + 0.3 + i * 0.1, 0, 1, back);
          return (
            <React.Fragment key={s}>
              {i ? <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 40, color: C.steel }}>←</span> : null}
              <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 56, lineHeight: 1.3, color: on ? C.ink : C.bone, background: on ? C.bone : C.ia(0.72), border: `3px solid ${on ? C.bone : C.ba(0.3)}`, padding: "2px 24px", whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), transform: `scale(${(0.8 + 0.2 * k) * (on ? ease(since, 0, 0.22, 1.18, 1, back) : 1)})` }}>{s}</div>
            </React.Fragment>
          );
        })}
        <svg width={64} height={64} viewBox="0 0 64 64" style={{ transform: `rotate(${-turns * 360 * ease(t, DA.loop[3][0] - 0.42, DA.loop[3][0] - 0.05)}deg)`, opacity: ease(t, DA.strip + 0.4, DA.strip + 0.6) }}>
          <path d="M50 32 a18 18 0 1 1 -6 -13.4" fill="none" stroke={turns ? C.red : C.steel} strokeWidth={6} />
          <path d="M38 12 L48 19 L39 27 Z" fill={turns ? C.red : C.steel} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------- C · the round you have had before -- */

export const RoundCount: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DC.count - 0.05, DC.count + 0.2, DC.countOut, DC.countOut + 0.25);
  if (a <= 0.01) return null;
  const n = Math.round(ease(t, DC.count, DC.countTo, 1, 840, Easing.inOut(Easing.cubic)));
  const done = t >= DC.countTo;
  const pop = done ? ease(t, DC.countTo, DC.countTo + 0.3, 1.25, 1, back) : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 205, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, direction: "rtl", background: C.ia(0.72), border: `3px solid ${C.ba(0.3)}`, padding: "4px 28px", transform: `scale(${pop})` }}>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 46, color: C.bone, whiteSpace: "nowrap" }}>الجولة</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.05, color: C.bone, minWidth: 210, textAlign: "center", fontVariantNumeric: "tabular-nums", textShadow: shadow }}>{ar(n)}</span>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------- D · a new man, three times -- */

export const Partners: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DD.boxes, DD.boxes + 0.2, DD.out, DD.out + 0.2);
  if (a <= 0.01) return null;
  const at = [DD.boxes, D_SWAPS[0], D_SWAPS[1]];
  const cur = at.filter((x) => t >= x).length - 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 205, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, direction: "rtl" }}>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 50, color: C.bone, background: C.ia(0.6), padding: "2px 16px", whiteSpace: "nowrap", textShadow: shadow }}>شريك</span>
        {at.map((x, i) => {
          const on = i === cur;
          const seen = i <= cur;
          return (
            <div key={i} style={{ width: 96, height: 96, display: "flex", alignItems: "center", justifyContent: "center", background: on ? C.bone : C.ia(0.72), border: `3px solid ${seen ? C.bone : C.ba(0.3)}`, transform: `scale(${on ? ease(t, x, x + 0.25, 1.35, 1, back) : 1})`, fontFamily: ALEX, fontWeight: 900, fontSize: 56, lineHeight: 1, color: on ? C.ink : seen ? C.bone : C.steel }}>
              {ar(i + 1)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- F · four of five -- */

export const FiveChip: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DF.chip, DF.chip + 0.2, T_.TEND - 0.05, T_.TEND + 0.1);
  if (a <= 0.01) return null;
  const full = t >= DF.five;
  const pop = full ? ease(t, DF.five, DF.five + 0.3, 1.4, 1, back) : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 205, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "rtl", background: full ? C.bone : C.ia(0.72), border: `3px solid ${full ? C.bone : C.red}`, padding: "4px 30px", transform: `scale(${pop})` }}>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 48, color: full ? C.ink : C.bone, whiteSpace: "nowrap" }}>انضمّوا</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.05, color: full ? C.ink : C.bone, ...ltr, fontVariantNumeric: "tabular-nums" }}>{ar(full ? "5/5" : "4/5")}</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number; at: number; out: number; dim?: number }> = ({ t, at, out, dim = 0.6 }) => {
  const a = ease(t, at, at + 0.12) * (1 - ease(t, out, out + 0.22));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.42, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, at + 0.1, at + 0.47, 0, 300);
  const flash = ease(t, at, at + 0.08, 0.45, 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 160, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(dim) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 640, transform: `scale(${s})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
      {flash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the tracker -- */

/**
 * Three steps. On «ثلاث خطوات» the three boxes land big in the middle of the frame, the third one
 * red with «؟» in it: that is the open loop. They go up to the top and stay there for the whole
 * walk through the app; the third opens on «إنك أول واحد».
 */
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DE.boxes - 0.05, DE.boxes + 0.15, T_.TF - 0.15, T_.TF);
  if (a <= 0.01) return null;
  const rise = ease(t, T_.TUI - 0.38, T_.TUI + 0.02, 0, 1, inOut);
  const cur = STEPS.filter((p) => t >= p.at).length - 1;
  const bone = t >= T_.TUI;
  const y = 760 + (112 - 760) * rise;
  const sc = 1.75 + (1 - 1.75) * rise;
  const q = t >= DE.third && t < STEP3_OPEN;
  const pulse = q ? 1 + 0.06 * Math.sin((t - DE.third) * 7) : 1;
  const opened = t >= STEP3_OPEN;
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 12, transform: `scale(${sc})`, transformOrigin: "50% 0%" }}>
        {STEPS.map((p, i) => {
          const k = ease(t, DE.boxes + i * 0.13, DE.boxes + i * 0.13 + 0.3, 0, 1, back);
          const on = i === cur;
          const done = i < cur;
          const third = i === 2;
          const hot = third && (q || (on && !opened));
          const open = on ? ease(t, third ? STEP3_OPEN : p.at, (third ? STEP3_OPEN : p.at) + 0.35) : 0;
          const pop = on ? ease(t, p.at, p.at + 0.3, 1.3, 1, back) : third && q ? ease(t, DE.third, DE.third + 0.3, 1.5, 1, back) * pulse : 1;
          const opop = third && opened ? ease(t, STEP3_OPEN, STEP3_OPEN + 0.35, 1.25, 1, back) : 1;
          const bg = hot ? C.red : on ? (bone ? C.ink : C.bone) : bone ? "rgba(13,13,14,0.08)" : C.ia(0.78);
          const fg = hot ? C.bone : on ? (bone ? C.bone : C.ink) : bone ? (done ? C.ink : C.steel) : C.bone;
          const bd = hot ? C.red : on ? (bone ? C.ink : C.bone) : bone ? C.ia(done ? 0.55 : 0.22) : C.ba(0.75);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 76, background: bg, border: `3px solid ${bd}`, transform: `scale(${Math.max(0.001, k) * pop * opop})`, opacity: Math.min(1, k * 1.5), overflow: "hidden" }}>
              <div style={{ width: 70, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 46, lineHeight: 1, color: third && opened && on ? C.red : fg }}>{hot ? "؟" : ar(i + 1)}</div>
              {open > 0.01 && !(third && !opened) ? (
                <div style={{ maxWidth: open * 640, overflow: "hidden" }}>
                  <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: fg, whiteSpace: "nowrap", paddingLeft: 22, opacity: open }}>{third ? STEP3_TITLE : p.title}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ the pages -- */

/** the plate is a WINDOW (w x vh) over the capture, which is w x h at zoom 1 */
export const PLATE = { w: 780, h: Math.round((780 * 2532) / 1170), vh: 1240, left: 150, top: 392 };
export type View = { t: number; cx: number; cy: number; z: number; dur?: number; e?: (x: number) => number };

/** the camera over a capture: eased between crop rects */
export const viewAt = (keys: View[], t: number): { cx: number; cy: number; z: number } => {
  let v = { cx: keys[0].cx, cy: keys[0].cy, z: keys[0].z };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (t < k.t) break;
    const u = ease(t, k.t, k.t + (k.dur ?? 0.3), 0, 1, k.e ?? Easing.out(Easing.cubic));
    v = { cx: v.cx + (k.cx - v.cx) * u, cy: v.cy + (k.cy - v.cy) * u, z: v.z + (k.z - v.z) * u };
  }
  return v;
};

export type Proj = (fx: number, fy: number) => [number, number];

/**
 * One page of the app: the real capture (design source, shipped Arabic strings) in a plain rounded
 * plate. `view` is a camera over it: centre in source fractions and a zoom, clamped so the plate
 * never shows paper. Overlays go through `P`, so a ring lands on the pixel it names. `patch`
 * draws INSIDE the capture, in source pixels × k.
 */
export const Page: React.FC<{
  src: string;
  view: { cx: number; cy: number; z: number };
  press?: number;
  slide?: number;
  grow?: number;
  opacity?: number;
  sat?: number;
  patch?: (k: number) => React.ReactNode;
  children?: (P: Proj, z: number) => React.ReactNode;
}> = ({ src, view, press = 0, slide = 0, grow = 1, opacity = 1, sat = 1, patch, children }) => {
  const imgW = PLATE.w * view.z;
  const imgH = PLATE.h * view.z;
  let left = PLATE.w / 2 - view.cx * imgW;
  let top = PLATE.vh / 2 - view.cy * imgH;
  left = Math.min(0, Math.max(PLATE.w - imgW, left));
  top = Math.min(0, Math.max(PLATE.vh - imgH, top));
  const P: Proj = (fx, fy) => [PLATE.left + left + fx * imgW, PLATE.top + top + fy * imgH + slide * PLATE.vh * 1.12];
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: PLATE.left,
          top: PLATE.top,
          width: PLATE.w,
          height: PLATE.vh,
          borderRadius: 40,
          overflow: "hidden",
          boxShadow: `0 34px 74px ${C.ia(0.3)}, 0 4px 14px ${C.ia(0.18)}`,
          border: `1px solid ${C.ia(0.1)}`,
          transform: `translateY(${slide * PLATE.vh * 1.12}px) scale(${(1 - press * 0.014) * grow})`,
          transformOrigin: "50% 42%",
          background: "#F1F0EC",
          opacity,
        }}
      >
        <div style={{ position: "absolute", left, top, width: imgW, height: imgH }}>
          <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", display: "block", filter: sat < 1 ? `saturate(${sat})` : undefined }} />
          {patch ? patch(imgW / 1170) : null}
        </div>
      </div>
      {children && opacity > 0.5 && grow > 0.98 ? children(P, view.z) : null}
    </>
  );
};

/** a tap: a ring closing on the point, then a pulse */
export const Tap: React.FC<{ p: [number, number]; t: number; at: number }> = ({ p, t, at }) => {
  const a = ease(t, at - 0.3, at - 0.15) * (1 - ease(t, at + 0.35, at + 0.6));
  if (a <= 0.01) return null;
  const close = ease(t, at - 0.3, at, 1.6, 1);
  const pulse = ease(t, at, at + 0.45);
  return (
    <>
      <div style={{ position: "absolute", left: p[0], top: p[1], width: 76, height: 76, marginLeft: -38, marginTop: -38, borderRadius: 99, background: "rgba(13,13,14,0.2)", border: "4px solid #fff", transform: `scale(${close * (1 - 0.15 * (1 - pulse))})`, opacity: a, boxShadow: "0 4px 20px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: p[0], top: p[1], width: 76, height: 76, marginLeft: -38, marginTop: -38, borderRadius: 99, border: `5px solid ${C.red}`, transform: `scale(${1 + pulse * 1.6})`, opacity: (1 - pulse) * a }} />
    </>
  );
};
export const press = (t: number, at: number) => ease(t, at - 0.05, at + 0.04) * (1 - ease(t, at + 0.06, at + 0.22));

/** a ping: a ring that grows and fades on a pin */
export const Ping: React.FC<{ p: [number, number]; t: number; at: number; r?: number; color?: string }> = ({ p, t, at, r = 60, color = C.red }) => {
  const k = ease(t, at, at + 0.7, 0, 1, Easing.out(Easing.quad));
  if (k <= 0 || k >= 1) return null;
  return <div style={{ position: "absolute", left: p[0] - r, top: p[1] - r, width: r * 2, height: r * 2, borderRadius: 999, border: `5px solid ${color}`, transform: `scale(${0.3 + k * 1.5})`, opacity: 1 - k }} />;
};

/** a soft ring from the dot: «حواليك» */
export const Radius: React.FC<{ p: [number, number]; t: number; at: number; r: number }> = ({ p, t, at, r }) => {
  const k = ease(t, at, at + 0.6, 0, 1, Easing.out(Easing.cubic));
  const a = ease(t, at, at + 0.2) * (1 - ease(t, at + 1.4, at + 1.8));
  if (a <= 0.01) return null;
  const R = r * k;
  return <div style={{ position: "absolute", left: p[0] - R, top: p[1] - R, width: R * 2, height: R * 2, borderRadius: 999, border: `4px solid rgba(43,99,232,0.75)`, background: "rgba(43,99,232,0.09)", opacity: a }} />;
};

/** a box on the thing the word names */
export const Box: React.FC<{ p: [number, number]; w: number; h: number; t: number; at: number; hold?: number; r?: number }> = ({ p, w, h, t, at, hold = 0.9, r = 18 }) => {
  const a = ease(t, at, at + 0.12) * (1 - ease(t, at + hold, at + hold + 0.2));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.25, 1.14, 1, back);
  return <div style={{ position: "absolute", left: p[0] - w / 2, top: p[1] - h / 2, width: w, height: h, borderRadius: r, border: `5px solid ${C.red}`, boxShadow: `0 0 24px ${C.ra(0.35)}`, opacity: a, transform: `scale(${s})` }} />;
};

/** «+ استضف», breathing red */
export const Glow: React.FC<{ p: [number, number]; w: number; h: number; t: number; from: number; to: number }> = ({ p, w, h, t, from, to }) => {
  const a = ease(t, from, from + 0.25) * (1 - ease(t, to, to + 0.15));
  if (a <= 0.01) return null;
  const br = 0.8 + 0.2 * Math.sin((t - from) * 9);
  return <div style={{ position: "absolute", left: p[0] - w / 2, top: p[1] - h / 2, width: w, height: h, borderRadius: 999, boxShadow: `0 0 ${40 * br}px ${14 * br}px ${C.ra(0.6)}`, opacity: a }} />;
};

/* ------------------------------------------------- the real map, in fractions -- */
/** points on ar_08-map.jpg (1170×2532), as fractions of the capture */
export const MAP = {
  dot: [0.461, 0.593] as [number, number],
  host: [0.206, 0.795] as [number, number],
  chips: [
    [0.67, 0.272],
    [0.67, 0.398],
    [0.3, 0.454],
    [0.77, 0.533],
    [0.24, 0.64],
    [0.585, 0.735],
  ] as [number, number][],
  people: [
    [0.185, 0.345],
    [0.525, 0.487],
    [0.845, 0.711],
  ] as [number, number][],
};
const UIP = "reel-remember/ui/";
const SHEET = "#FBFAF7";

/** the app's own icon, as it is on the stores: the S on ink */
export const AppIcon: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.225, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 ${size * 0.12}px ${size * 0.3}px ${C.ia(0.35)}`, flex: "none" }}>
    <Img src={staticFile("reel-ar/mark_red.png")} style={{ width: size * 0.62 }} />
  </div>
);

/* ------------------------------------------- the empty map, from real pixels -- */

const Cut: React.FC<{ x0: number; y0: number; x1: number; y1: number; sat: number; mask?: string }> = ({ x0, y0, x1, y1, sat, mask }) => (
  <div style={{ position: "absolute", left: x0 * PLATE.w, top: y0 * PLATE.h, width: (x1 - x0) * PLATE.w, height: (y1 - y0) * PLATE.h, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
    <Img src={staticFile(UIP + "ar_08-map.jpg")} style={{ position: "absolute", left: -x0 * PLATE.w, top: -y0 * PLATE.h, width: PLATE.w, height: PLATE.h, maxWidth: "none", filter: `saturate(${sat})` }} />
  </div>
);
/**
 * The map with every pin gone. No capture of an empty Sparr 3 map exists, so it is assembled from
 * shipped pixels, as in the Remember reel: the clean map behind the check-in sheet fills the
 * plate, and the search bar, the two buttons, «استضف» and the tab bar are cut from the map capture
 * and laid back where they belong. Only the blue dot is drawn.
 */
/** where the capture sits inside the window on the empty map: centred a little above the dot */
const EOFF = Math.min(0, Math.max(PLATE.vh - PLATE.h, PLATE.vh / 2 - 0.56 * PLATE.h));
const EmptyPlate: React.FC<{ t: number; sat: number; slide?: number }> = ({ t, sat }) => {
  const pulse = ((t + 9) % 1.3) / 1.3;
  return (
    <div style={{ position: "absolute", left: PLATE.left, top: PLATE.top, width: PLATE.w, height: PLATE.vh, borderRadius: 40, overflow: "hidden", boxShadow: `0 34px 74px ${C.ia(0.3)}, 0 4px 14px ${C.ia(0.18)}`, border: `1px solid ${C.ia(0.1)}`, background: "#ECEBE7" }}>
     <div style={{ position: "absolute", left: 0, top: EOFF, width: PLATE.w, height: PLATE.h }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: PLATE.w, height: PLATE.h, overflow: "hidden" }}>
        <Img src={staticFile(UIP + "ar_20-checked-in.jpg")} style={{ position: "absolute", left: -PLATE.w * 0.6, top: -PLATE.h * 2.3 * 0.045, width: PLATE.w * 2.3, height: PLATE.h * 2.3, maxWidth: "none", filter: `saturate(${sat})` }} />
      </div>
      <Cut x0={0} y0={0} x1={1} y1={0.175} sat={sat} mask="linear-gradient(to bottom, black 78%, transparent 100%)" />
      <Cut x0={0.052} y0={0.192} x1={0.163} y1={0.249} sat={sat} />
      <Cut x0={0.052} y0={0.252} x1={0.163} y1={0.309} sat={sat} />
      <Cut x0={0.045} y0={0.762} x1={0.375} y1={0.83} sat={sat} mask="radial-gradient(ellipse 50% 50% at 50% 50%, black 70%, transparent 100%)" />
      <Cut x0={0} y0={0.885} x1={1} y1={1} sat={sat} mask="linear-gradient(to top, black 85%, transparent 100%)" />
      <div style={{ position: "absolute", left: MAP.dot[0] * PLATE.w - 42, top: MAP.dot[1] * PLATE.h - 42, width: 84, height: 84, borderRadius: 999, background: "rgba(43,99,232,0.18)" }} />
      <div style={{ position: "absolute", left: MAP.dot[0] * PLATE.w - 42, top: MAP.dot[1] * PLATE.h - 42, width: 84, height: 84, borderRadius: 999, border: "2px solid rgba(43,99,232,0.45)", transform: `scale(${0.5 + pulse})`, opacity: 1 - pulse }} />
      <div style={{ position: "absolute", left: MAP.dot[0] * PLATE.w - 15, top: MAP.dot[1] * PLATE.h - 15, width: 30, height: 30, borderRadius: 999, background: "#2B63E8", border: "3px solid #fff", boxShadow: "0 2px 8px rgba(0,0,0,0.35)" }} />
     </div>
    </div>
  );
};

/** the boxers who live round you and are not on the map: [x, y] in plate fractions. The first four are yours. */
const HIDDEN: [number, number][] = [
  [0.7, 0.36],
  [0.24, 0.47],
  [0.76, 0.6],
  [0.3, 0.7],
  [0.55, 0.3],
  [0.82, 0.45],
  [0.2, 0.33],
  [0.62, 0.72],
];

/** «فاضية بمنطقتك» → «إنك أول واحد» → «ابعت… ونزّلوه سوا» */
const EmptyStory: React.FC<{ t: number }> = ({ t }) => {
  const P: Proj = (fx, fy) => [PLATE.left + fx * PLATE.w, PLATE.top + EOFF + fy * PLATE.h];
  const [dx, dy] = P(MAP.dot[0], MAP.dot[1]);
  const you = ease(t, UI.you, UI.you + 0.28, 0, 1, back);
  const drop = ease(t, UI.you, UI.you + 0.22, -90, 0, Easing.in(Easing.quad));
  const n = 1 + UI.land.filter((x) => t >= x).length;
  const cnt = ease(t, UI.you + 0.25, UI.you + 0.5);
  const cpop = [UI.you + 0.25, ...UI.land].reduce((m, x) => Math.max(m, ease(t, x, x + 0.22, 1.3, 1, back) * (t >= x ? 1 : 0)), 1);
  const all = ease(t, UI.together, UI.together + 0.2);
  return (
    <>
      {/* the ones who are there */}
      {HIDDEN.map((h, i) => {
        const at = UI.hidden[0] + (i / HIDDEN.length) * (UI.hidden[1] - UI.hidden[0]);
        const [x, y] = P(h[0], h[1]);
        const mine = i < 4;
        const landed = mine && t >= UI.land[i];
        const a = ease(t, at, at + 0.25) * (mine ? 1 : 1 - 0.45 * ease(t, UI.planes, UI.planes + 0.4));
        if (a <= 0.01) return null;
        const pop = landed ? ease(t, UI.land[i], UI.land[i] + 0.3, 1.5, 1, back) : ease(t, at, at + 0.3, 0.6, 1, back);
        return (
          <React.Fragment key={i}>
            {landed ? (
              <div style={{ position: "absolute", left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 999, background: C.ink, border: "5px solid #fff", boxShadow: "0 6px 18px rgba(0,0,0,0.4)", transform: `scale(${pop})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 16, height: 16, borderRadius: 99, background: C.red }} />
              </div>
            ) : (
              <div style={{ position: "absolute", left: x - 27, top: y - 27, width: 54, height: 54, borderRadius: 999, border: `4px dashed ${C.ia(0.42)}`, opacity: a, transform: `scale(${pop})` }} />
            )}
            {mine ? <Ping p={[x, y]} t={t} at={UI.land[i]} r={54} /> : null}
            {mine ? <Ping p={[x, y]} t={t} at={UI.together} r={62} /> : null}
          </React.Fragment>
        );
      })}
      {/* the reel, on its way to the four */}
      {HIDDEN.slice(0, 4).map((h, i) => {
        const at = UI.land[i] - 0.5;
        const k = ease(t, at, UI.land[i], 0, 1, inOut);
        const a = ease(t, at, at + 0.08) * (1 - ease(t, UI.land[i] - 0.04, UI.land[i] + 0.04));
        if (a <= 0.01) return null;
        const [tx, ty] = P(h[0], h[1]);
        const x = dx + (tx - dx) * k;
        const y = dy - 30 + (ty - dy + 30) * k - Math.sin(k * Math.PI) * 60;
        const ang = (Math.atan2(ty - dy + Math.cos(k * Math.PI) * -60, tx - dx) * 180) / Math.PI;
        return (
          <React.Fragment key={`pl${i}`}>
            <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920}>
              <line x1={dx} y1={dy - 30} x2={x} y2={y} stroke={C.red} strokeWidth={4} strokeDasharray="10 9" opacity={0.55 * a} strokeLinecap="round" />
            </svg>
            <svg width={52} height={52} viewBox="0 0 24 24" style={{ position: "absolute", left: x - 26, top: y - 26, opacity: a, transform: `rotate(${ang + 45}deg)` }}>
              <path d="M22 2 L2 10.5 L10 13 L13 21 Z" fill={C.red} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
            </svg>
          </React.Fragment>
        );
      })}
      {/* you: the first pin on this map */}
      {you > 0.01 ? (
        <>
          <Ping p={[dx, dy]} t={t} at={UI.you + 0.2} r={80} />
          <Ping p={[dx, dy]} t={t} at={UI.together} r={80} />
          <div style={{ position: "absolute", left: dx, top: dy + drop, transform: `translate(-50%, -100%) scale(${Math.min(1, you)})`, transformOrigin: "50% 100%", opacity: Math.min(1, you * 1.6) }}>
            <svg width={84} height={108} viewBox="0 0 84 108">
              <path d="M42 106 C20 74 4 60 4 40 a38 38 0 0 1 76 0 c0 20 -16 34 -38 66 Z" fill={C.red} stroke="#fff" strokeWidth={5} />
              <circle cx={42} cy={40} r={15} fill="#fff" />
            </svg>
          </div>
          <div style={{ position: "absolute", left: dx, top: dy - 150 + drop, transform: `translate(-50%, -50%) scale(${Math.min(1, you)})`, opacity: Math.min(1, you * 1.6) * (1 - ease(t, UI.planes - 0.3, UI.planes - 0.1)), fontFamily: ALEX, fontWeight: 900, fontSize: 40, lineHeight: 1.3, color: "#fff", background: C.red, borderRadius: 999, padding: "2px 24px", whiteSpace: "nowrap", direction: "rtl", boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
            إنت
          </div>
        </>
      ) : null}
      {/* how many are on the map now */}
      {cnt > 0.01 ? (
        <div style={{ position: "absolute", left: 540, top: PLATE.top + 84, transform: `translate(-50%, -50%) scale(${cpop * (1 + 0.08 * all)})`, opacity: cnt, direction: "rtl", display: "flex", alignItems: "center", gap: 16, background: all > 0.5 ? C.red : C.ink, borderRadius: 999, padding: "8px 34px", boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 60, lineHeight: 1.1, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{ar(n)}</span>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 38, color: "#fff", whiteSpace: "nowrap" }}>على الخريطة</span>
        </div>
      ) : null}
    </>
  );
};

/* ------------------------------------------------------- the host sheet -- */

const DAYS = ["اليوم", "غداً"];
/**
 * The real host sheet. Two values are redrawn in the sheet's own face so this story's session is
 * the one on it: the name, and the day of «متى», which turns from اليوم to غداً on «لبكرا».
 */
const hostPatch = (day: number, named: boolean) => (k: number) => {
  const i0 = Math.min(1, Math.floor(day));
  const f = day - Math.floor(day);
  const word = (i: number, off: number, op: number) => (
    <span key={i} style={{ position: "absolute", right: 0, top: 0, transform: `translateY(${off}px)`, opacity: op, whiteSpace: "nowrap", color: i > 0 ? C.red : "#0D0D0E" }}>{DAYS[Math.min(1, i)]}</span>
  );
  return (
    <>
      {named ? (
        <>
          <div style={{ position: "absolute", left: 200 * k, top: 598 * k, width: 880 * k, height: 96 * k, background: SHEET }} />
          <div style={{ position: "absolute", right: (1170 - 1063) * k, top: 604 * k, height: 84 * k, lineHeight: `${84 * k}px`, direction: "rtl", fontFamily: ALEX, fontWeight: 400, fontSize: 47 * k, color: "#14120E", whiteSpace: "nowrap" }}>إحنا أربعة، وناقصنا خامس</div>
        </>
      ) : null}
      <div style={{ position: "absolute", left: 300 * k, top: 1040 * k, width: 615 * k, height: 78 * k, background: SHEET }} />
      <div style={{ position: "absolute", right: (1170 - 908) * k, top: 1046 * k, height: 66 * k, width: 600 * k, direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 47 * k, lineHeight: `${66 * k}px`, color: "#0D0D0E", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 0, top: 0, width: 150 * k, height: "100%" }}>
          {word(i0, -f * 68 * k, 1 - f)}
          {f > 0.001 ? word(i0 + 1, (1 - f) * 68 * k, f) : null}
        </div>
        <span style={{ position: "absolute", right: (day > 0.5 ? 118 : 142) * k, top: 0, fontFamily: ALEX, fontWeight: 700, ...ltr, whiteSpace: "nowrap" }}>19:30 – 21:00</span>
      </div>
      {/* the conflict line names another hour; it is not this story's */}
      {named ? <div style={{ position: "absolute", left: 300 * k, top: 1935 * k, width: 830 * k, height: 86 * k, background: SHEET }} /> : null}
    </>
  );
};

/* -------------------------------------------------------------- the app -- */

const up = (t: number, at: number) => ease(t, at, at + 0.4, 1, 0, Easing.bezier(0.7, 0, 0.2, 1));

/** every page of the walk, cut on the voice */
export const AppWalk: React.FC<{ t: number }> = ({ t }) => {
  if (!inUI(t)) return null;
  const { id, t0 } = pageAt(t);
  const mapSrc = UIP + "ar_08-map.jpg";
  const full = { cx: 0.5, cy: 0.5, z: 1 };
  let body: React.ReactNode = null;

  if (id === "map") {
    // «أول خطوة: بتفتحه»: the icon, a tap, and the map opens out of it
    const openAt = K.open;
    const grow = ease(t, openAt + 0.04, openAt + 0.44, 0, 1, Easing.bezier(0.3, 0.9, 0.3, 1));
    const iconA = 1 - ease(t, openAt + 0.06, openAt + 0.26);
    const v = viewAt(
      [
        { t: t0, ...full },
        { t: K.onIt - 0.1, cx: 0.5, cy: 0.52, z: 1.22, dur: 0.6, e: inOut },
        { t: K.around - 0.1, cx: MAP.dot[0], cy: MAP.dot[1], z: 1.5, dur: 0.6, e: inOut },
      ],
      t,
    );
    body = (
      <>
        {grow > 0.001 ? (
          <Page src={mapSrc} view={v} grow={0.16 + 0.84 * grow} opacity={Math.min(1, grow * 3)}>
            {(P, z) => (
              <>
                {MAP.people.map((h, i) => (
                  <Ping key={`h${i}`} p={P(h[0], h[1])} t={t} at={UI.pingPlayers + i * 0.1} r={52 * z} />
                ))}
                {MAP.chips.map((c, i) => (
                  <Ping key={`c${i}`} p={P(c[0], c[1])} t={t} at={UI.pingSessions + i * 0.07} r={62 * z} color={C.ink} />
                ))}
                <Radius p={P(MAP.dot[0], MAP.dot[1])} t={t} at={UI.radius} r={300 * z} />
              </>
            )}
          </Page>
        ) : null}
        {iconA > 0.01 ? (
          <div style={{ position: "absolute", left: 540, top: PLATE.top + PLATE.vh * 0.42, transform: `translate(-50%, -50%) scale(${ease(t, t0, t0 + 0.3, 0.6, 1, back) * (1 + 0.5 * (1 - iconA)) * (1 - 0.06 * press(t, openAt))})`, opacity: iconA * ease(t, t0, t0 + 0.15) }}>
            <AppIcon size={250} />
          </div>
        ) : null}
        <Tap p={[540, PLATE.top + PLATE.vh * 0.42]} t={t} at={openAt} />
      </>
    );
  } else if (id === "profile") {
    // «وكل لاعب: رياضته، وزنه، ومستواه»: the three chips on a real profile
    const v = viewAt(
      [
        { t: t0, cx: 0.5, cy: 0.2, z: 1.25 },
        { t: UI.chips[0] - 0.2, cx: 0.74, cy: 0.285, z: 1.9, dur: 0.3 },
        { t: UI.chips[1] - 0.2, cx: 0.47, cy: 0.285, z: 1.9, dur: 0.3 },
        { t: UI.chips[2] - 0.2, cx: 0.74, cy: 0.3, z: 1.9, dur: 0.3 },
      ],
      t,
    );
    const s = up(t, t0);
    body = (
      <>
        <Page src={mapSrc} view={{ cx: MAP.dot[0], cy: MAP.dot[1], z: 1.5 }} sat={0.6} />
        <Page src="reel-press/ui/ar_28-profile-other.jpg" view={v} slide={s}>
          {(P, z) => (
            <>
              <Box p={P(0.872, 0.2725)} w={0.168 * PLATE.w * z} h={0.036 * PLATE.h * z} t={t} at={UI.chips[0]} hold={0.6} />
              <Box p={P(0.432, 0.2725)} w={0.322 * PLATE.w * z} h={0.036 * PLATE.h * z} t={t} at={UI.chips[1]} hold={0.5} />
              <Box p={P(0.792, 0.308)} w={0.33 * PLATE.w * z} h={0.036 * PLATE.h * z} t={t} at={UI.chips[2]} hold={0.7} />
            </>
          )}
        </Page>
      </>
    );
  } else if (id === "session") {
    // «لقيت جلسة سبارينغ؟ بتنضم.»
    const v = viewAt(
      [
        { t: t0, cx: 0.5, cy: 0.3, z: 1.3 },
        { t: K.join - 0.42, cx: 0.5, cy: 0.84, z: 1.3, dur: 0.38, e: inOut },
      ],
      t,
    );
    body = (
      <Page src={UIP + "ar_11-session.jpg"} view={v} slide={up(t, t0)} press={press(t, UI.joinTap)}>
        {(P, z) => (
          <>
            <Box p={P(0.42, 0.2155)} w={0.165 * PLATE.w * z} h={0.034 * PLATE.h * z} t={t} at={K.sparring3 - 0.05} hold={0.5} />
            <Tap p={P(0.5, 0.88)} t={t} at={UI.joinTap} />
            <Ping p={P(0.5, 0.88)} t={t} at={UI.joinTap + 0.05} r={150} />
          </>
        )}
      </Page>
    );
  } else if (id === "map2" || id === "host") {
    // «ما لقيت؟ نزّل جلستك: الوقت، المكان»
    const mv = viewAt(
      [
        { t: K.notFound - 0.06, cx: 0.5, cy: 0.6, z: 1.15 },
        { t: K.notFound, cx: 0.32, cy: 0.76, z: 1.55, dur: 0.5, e: inOut },
      ],
      t,
    );
    const hostIn = K.post + 0.1;
    const hv = viewAt(
      [
        { t: hostIn, ...full },
        { t: UI.rows[0] - 0.22, cx: 0.63, cy: 0.415, z: 1.55, dur: 0.3 },
        { t: UI.rows[1] - 0.2, cx: 0.63, cy: 0.505, z: 1.55, dur: 0.3 },
      ],
      t,
    );
    body = (
      <>
        <Page src={mapSrc} view={mv} press={press(t, UI.hostTap)}>
          {(P, z) => (
            <>
              <Glow p={P(MAP.host[0], MAP.host[1])} w={0.31 * PLATE.w * z} h={0.058 * PLATE.h * z} t={t} from={UI.hostGlow + 0.2} to={UI.hostTap + 0.1} />
              <Tap p={P(MAP.host[0], MAP.host[1])} t={t} at={UI.hostTap} />
            </>
          )}
        </Page>
        {t >= hostIn ? (
          <Page src={UIP + "ar_13-host.png"} view={hv} slide={up(t, hostIn)} patch={hostPatch(0, false)}>
            {(P, z) => (
              <>
                <Box p={[540, P(0.5, 0.416)[1]]} w={Math.min(PLATE.w - 28, 0.9 * PLATE.w * z)} h={0.076 * PLATE.h * z} t={t} at={UI.rows[0]} hold={0.5} r={10} />
                <Box p={[540, P(0.5, 0.508)[1]]} w={Math.min(PLATE.w - 28, 0.9 * PLATE.w * z)} h={0.094 * PLATE.h * z} t={t} at={UI.rows[1]} hold={0.6} r={10} />
              </>
            )}
          </Page>
        ) : null}
      </>
    );
  } else if (id === "what") {
    // «وشدّة السبارينغ. خفيف، قوي، أو حرب.»: the app's own sheet, one level at a time
    const lvl = UI.levels.filter((x) => t >= x).length;
    const v = viewAt(
      [
        { t: t0, ...full },
        { t: K.sparring4 - 0.1, cx: 0.62, cy: 0.71, z: 1.3, dur: 0.5, e: inOut },
      ],
      t,
    );
    const rows = [0.604, 0.694, 0.794];
    body = (
      <>
        <Page src={UIP + "ar_13-host.png"} view={{ cx: 0.63, cy: 0.505, z: 1.55 }} patch={hostPatch(0, false)} />
        <Page src={`reel-light/ui/ar_14-what_l${lvl}.png`} view={v} slide={up(t, t0)}>
          {(P, z) => (
            <>
              {UI.levels.map((at, i) => (
                <Ping key={i} p={P(0.882, rows[i])} t={t} at={at} r={58 * z} color={i === 2 ? C.red : C.ink} />
              ))}
            </>
          )}
        </Page>
      </>
    );
  } else if (id === "invite") {
    // «واعزم أقرب خمس لاعبين عليك.»
    const ys = [0.342, 0.418, 0.494, 0.57, 0.646];
    const v = viewAt(
      [
        { t: t0, cx: 0.5, cy: 0.4, z: 1.12 },
        { t: K.onYou - 0.25, cx: 0.5, cy: 0.62, z: 1.12, dur: 0.4, e: inOut },
      ],
      t,
    );
    body = (
      <Page src={UIP + "ar_17-host-invite.jpg"} view={v} slide={up(t, t0)} press={press(t, UI.sendTap)}>
        {(P, z) => (
          <>
            {ys.map((y, i) => (
              <Ping key={i} p={P(0.128, y)} t={t} at={UI.checks[i]} r={50 * z} color={C.ink} />
            ))}
            <Box p={[540, P(0.5, 0.228)[1]]} w={Math.min(PLATE.w - 28, 0.9 * PLATE.w * z)} h={0.044 * PLATE.h * z} t={t} at={K.nearest - 0.05} hold={0.9} r={10} />
            <Tap p={P(0.5, 0.888)} t={t} at={UI.sendTap} />
          </>
        )}
      </Page>
    );
  } else if (id === "map3" || id === "empty") {
    // «والثالثة… ممكن تفتح الخريطة وتلاقيها فاضية بمنطقتك.»
    const gone = ease(t, UI.vanish[0], UI.vanish[1] - 0.2, 0, 1, inOut);
    const sat = 1 - 0.5 * gone + 0.5 * ease(t, UI.you, UI.you + 0.4);
    const sc = ease(t, K.third2, K.soDont, 1, 1.05, Easing.linear) + ease(t, K.soDont, K.andPost, 0, 0.03, Easing.linear);
    body = (
      <div style={{ position: "absolute", inset: 0, transform: `scale(${sc})`, transformOrigin: `${PLATE.left + MAP.dot[0] * PLATE.w}px ${PLATE.top + EOFF + MAP.dot[1] * PLATE.h}px` }}>
        <EmptyPlate t={t} sat={sat} />
        {gone < 0.999 ? <Page src={mapSrc} view={{ cx: 0.5, cy: 0.56, z: 1 }} opacity={1 - gone} slide={id === "map3" ? up(t, t0) : 0} /> : null}
        {id === "map3" && up(t, t0) > 0.01 ? null : <EmptyStory t={t} />}
      </div>
    );
  } else if (id === "host2") {
    // «ونزّلوا جلسة وحدة، من الليلة لبكرا»
    const day = ease(t, UI.dayRoll, UI.dayRoll + 0.26, 0, 1, inOut);
    const v = viewAt(
      [
        { t: t0, cx: 0.58, cy: 0.3, z: 1.16 },
        { t: K.from - 0.2, cx: 0.64, cy: 0.4, z: 1.5, dur: 0.4, e: inOut },
      ],
      t,
    );
    body = (
      <>
        <EmptyPlate t={t} sat={1} />
        <Page src={UIP + "ar_13-host.png"} view={v} slide={up(t, t0)} patch={hostPatch(day, true)}>
          {(P, z) => (
            <>
              <Box p={[540, P(0.5, 0.254)[1]]} w={Math.min(PLATE.w - 28, 0.9 * PLATE.w * z)} h={0.076 * PLATE.h * z} t={t} at={K.session2 - 0.05} hold={0.7} r={14} />
              <Box p={[540, P(0.5, 0.416)[1]]} w={Math.min(PLATE.w - 28, 0.9 * PLATE.w * z)} h={0.076 * PLATE.h * z} t={t} at={K.tonight - 0.05} hold={1.2} r={10} />
            </>
          )}
        </Page>
      </>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: C.bone }}>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(115deg, ${C.ia(0.022)} 0px, ${C.ia(0.022)} 1px, transparent 1px, transparent 14px)` }} />
      {body}
      {/* the same wordmark, small, over every page of the app */}
      <Img src={staticFile("reel-ar/mark_red.png")} style={{ position: "absolute", left: 60, top: 118, width: 58, opacity: 0.95 }} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- the end -- */

/**
 * «Sparr. ببلاش، على آبل ستور وجوجل بلاي.» The name, then the thing a viewer actually does: the
 * store's search field with the name typed into it and the icon under it. Each badge lands on its
 * own word. The last line is the send.
 */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, END.in, END.in + 0.16);
  if (a <= 0.01) return null;
  const s = ease(t, END.word, END.word + 0.45, 1.16, 1, Easing.out(Easing.exp));
  const rule = ease(t, END.word + 0.12, END.word + 0.5, 0, 240);
  const flash = ease(t, END.word, END.word + 0.08, 0.45, 0);
  const field = ease(t, END.search, END.search + 0.3, 0, 1, back);
  const typed = "Sparr".slice(0, Math.round(ease(t, END.search + 0.2, END.free - 0.12, 0, 5, Easing.linear)));
  const row = ease(t, END.free - 0.1, END.free + 0.2);
  const free = ease(t, END.free, END.free + 0.26, 0, 1, back);
  const b1 = ease(t, END.apple, END.apple + 0.28, 0, 1, back);
  const b2 = ease(t, END.google, END.google + 0.28, 0, 1, back);
  const send = ease(t, END.send, END.send + 0.4);
  const caret = Math.floor(t * 2.4) % 2 === 0 && typed.length < 5;
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, opacity: a }}>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(0.035)} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 330 }}>
        <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 520, transform: `scale(${s})` }} />
        <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
        {/* the store's search field */}
        <div style={{ marginTop: 96, width: 820, height: 118, borderRadius: 30, background: C.bone, display: "flex", alignItems: "center", gap: 22, padding: "0 34px", boxSizing: "border-box", opacity: Math.min(1, field * 1.4), transform: `scale(${0.9 + 0.1 * field})`, direction: "ltr" }}>
          <svg width={54} height={54} viewBox="0 0 24 24">
            <circle cx={10.5} cy={10.5} r={6.5} fill="none" stroke={C.ink} strokeWidth={2.4} />
            <path d="M15.5 15.5 L21 21" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" />
          </svg>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 64, lineHeight: 1, color: C.ink }}>{typed}</span>
          <span style={{ width: 4, height: 64, background: C.red, opacity: caret ? 1 : 0, marginLeft: -12 }} />
        </div>
        {/* the result */}
        <div style={{ marginTop: 26, width: 820, height: 220, borderRadius: 30, background: C.slate, border: `2px solid ${C.ba(0.14)}`, display: "flex", alignItems: "center", gap: 34, padding: "0 34px", boxSizing: "border-box", opacity: row, transform: `translateY(${(1 - row) * 24}px)`, direction: "ltr" }}>
          <AppIcon size={150} />
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 76, lineHeight: 1, color: C.bone, flex: 1 }}>Sparr</span>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 58, lineHeight: 1.35, color: C.bone, background: C.red, borderRadius: 999, padding: "4px 38px", direction: "rtl", whiteSpace: "nowrap", transform: `scale(${Math.max(0.001, free)})`, opacity: Math.min(1, free * 1.5) }}>ببلاش</div>
        </div>
        <div style={{ display: "flex", gap: 26, marginTop: 70, alignItems: "center", height: 100 }}>
          <Img src={staticFile("app-store-badge.svg")} style={{ height: 96, opacity: Math.min(1, b1 * 1.5), transform: `scale(${Math.max(0.001, b1)})` }} />
          <Img src={staticFile("google-play-badge.svg")} style={{ height: 96, opacity: Math.min(1, b2 * 1.5), transform: `scale(${Math.max(0.001, b2)})` }} />
        </div>
        <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 46, color: C.bone, marginTop: 84, direction: "rtl", opacity: send, transform: `translateY(${(1 - send) * 14}px)`, textAlign: "center", lineHeight: 1.5 }}>
          ابعتها لنفس الأربع شباب،
          <br />
          <span style={{ color: C.red, fontWeight: 900 }}>ونزّلوه سوا.</span>
        </div>
      </AbsoluteFill>
      {flash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

/** the cover's wordmark, low, inside the grid crop */
export const CoverExtras: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.6)} 16%, transparent 30%)` }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 300 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 240, opacity: 0.92 }} />
    </AbsoluteFill>
  </>
);
