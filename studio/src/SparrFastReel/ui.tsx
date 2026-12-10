import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { POINTS, U } from "./timeline";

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

const ChunkView: React.FC<{ c: Chunk; t: number; low?: boolean | number }> = ({ c, t, low = false }) => {
  const drop = low === true ? 140 : low === false ? 0 : low; // px the line drops below a dial
  const t0 = c.words[0].t;
  if (c.hide || t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 112 : c.words.length > 3 ? 82 : 92;
  const pad = c.top ? { justifyContent: "flex-start" as const, padding: "250px 70px 0" } : { justifyContent: "flex-end" as const, padding: `0 70px ${(c.big ? 540 : 520) - drop}px` };
  return (
    <AbsoluteFill style={{ alignItems: "center", ...pad }}>
      <div style={{ direction: "rtl", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: Math.round(size * 0.28), maxWidth: 940, opacity: out, transform: `translateY(${(1 - out) * -12}px)` }}>
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = c.big ? ease(t, w.t - 0.03, w.t + 0.16, 1.25, 1, back) : 1;
          const latin = /^[A-Za-z0-9،.]+$/.test(w.w);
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
                direction: latin ? "ltr" : "rtl",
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

/** word-synced captions, from the first word (frame 0's type is the written hook, not the spoken line) */
export const Captions: React.FC<{ t: number; low?: boolean | number }> = ({ t, low = false }) => (
  <>
    {CHUNKS.map((c, i) => (
      <ChunkView key={i} c={c} t={t} low={low} />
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

/* ------------------------------------------------------------- the hook -- */

/** frame 0 carries the hook whole: the question, the punch word red */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = 1 - ease(t, U.hook.out, U.hook.out + 0.22);
  if (a <= 0.01) return null;
  const bump = 1 + 0.05 * clamp01(1 - Math.abs(t - 0.08) / 0.2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, color: C.bone, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", lineHeight: 1.1 }}>خصمك</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.14, color: C.red, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", transform: `scale(${bump})` }}>أسرع منك؟</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the tracker -- */

/**
 * The three mistakes. Three empty boxes on «ثلاث أخطاء»; each opens with its name when it is
 * reached and keeps its number when it is done. On screen from the first to the last.
 */
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.boxes - 0.05, U.boxes + 0.2, U.trackerOut, U.trackerOut + 0.22);
  if (a <= 0.01) return null;
  const cur = POINTS.filter((p) => t >= p.at).length - 1;
  const arrive = ease(t, U.boxes, U.boxes + 0.5);
  const big = 1 + 0.75 * (1 - ease(t, U.boxes + 0.9, U.boxes + 1.4, 0, 1, Easing.inOut(Easing.cubic)));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 12, transform: `translateY(${(big - 1) * 150}px) scale(${big})`, transformOrigin: "50% 0%" }}>
        {POINTS.map((p, i) => {
          const k = ease(t, U.boxes + i * 0.12, U.boxes + i * 0.12 + 0.28, 0, 1, back) * arrive;
          const on = i === cur;
          const done = i < cur;
          const open = on ? ease(t, p.at, p.at + 0.35) : 0;
          const pop = on ? ease(t, p.at, p.at + 0.3, 1.3, 1, back) : 1;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 74, background: on ? C.bone : C.ia(0.72), border: `3px solid ${on ? C.bone : done ? C.ba(0.55) : C.ba(0.3)}`, transform: `scale(${Math.max(0.001, k) * pop})`, opacity: Math.min(1, k * 1.5), overflow: "hidden" }}>
              <div style={{ width: 68, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 46, lineHeight: 1, color: on ? C.red : done ? C.bone : C.steel }}>{ar(i + 1)}</div>
              {open > 0.01 ? (
                <div style={{ maxWidth: open * 620, overflow: "hidden" }}>
                  <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: C.ink, whiteSpace: "nowrap", paddingLeft: 22, opacity: open, direction: "rtl", display: "flex", columnGap: 11, lineHeight: "70px" }}>
                    {/* fix round 1: one span per word, as the captions set them; set as one run the face drew the final ي of «تخلي» without its dots */}
                    {p.title.split(" ").map((wd, j) => (<span key={j}>{wd}</span>))}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- drawn on the body -- */

type P2 = [number, number];

/** a sight on an open face: a ring with four ticks, never a word over the face */
export const Reticle: React.FC<{ p: P2; a: number; r?: number; t: number }> = ({ p, a, r = 88, t }) => {
  if (a <= 0.01) return null;
  const s = 1 + 0.5 * (1 - a) + 0.04 * Math.sin(t * 14);
  const R = r * s;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: a }}>
      <circle cx={p[0]} cy={p[1]} r={R} fill="none" stroke={C.red} strokeWidth={7} />
      {[0, 1, 2, 3].map((i) => {
        const an = (i * Math.PI) / 2;
        return <line key={i} x1={p[0] + Math.cos(an) * (R - 20)} y1={p[1] + Math.sin(an) * (R - 20)} x2={p[0] + Math.cos(an) * (R + 26)} y2={p[1] + Math.sin(an) * (R + 26)} stroke={C.red} strokeWidth={7} />;
      })}
    </svg>
  );
};

/** the year of the fight, a chip at the top while he says it */
export const YearChip: React.FC<{ t: number; tIn: number; tOut: number; text: string }> = ({ t, tIn, tOut, text }) => {
  const a = win(t, tIn, tIn + 0.15, tOut, tOut + 0.25);
  if (a <= 0.01) return null;
  const s = ease(t, tIn, tIn + 0.3, 1.3, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 236, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 96, lineHeight: 1.1, color: C.bone, background: C.ra(0.9), border: `4px solid ${C.red}`, padding: "0 30px", transform: `scale(${s}) rotate(-2deg)`, textShadow: shadow }}>{text}</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the places -- */

export const Place: React.FC<{ t: number; tIn: number; tOut: number; title: string; red?: boolean }> = ({ t, tIn, tOut, title, red = false }) => {
  const a = win(t, tIn, tIn + 0.18, tOut, tOut + 0.25);
  if (a <= 0.01) return null;
  const s = ease(t, tIn, tIn + 0.3, 1.25, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.08, color: C.bone, direction: "rtl", transform: `scale(${s})`, textShadow: shadow, background: red ? C.ra(0.82) : C.ia(0.6), border: `4px solid ${red ? C.red : C.bone}`, padding: "4px 28px", whiteSpace: "nowrap" }}>{title}</div>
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
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.72) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 620, transform: `scale(${s})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the app -- */

const SRC_W = 1170;
const SRC_H = 2532;
const PH_W = 760;
const PH_H = 960;
const SC = PH_W / SRC_W;
/** scroll distances below were set on a 660 px plate */
const Z = PH_W / 660;
/** the «قوي» card in the «ماذا» capture, source px (centre y) */
const HARD_Y = 1757;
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
      <div style={{ position: "absolute", left: x, top: y, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${1 + pulse * 1.6})`, opacity: (1 - pulse) * a }} />
    </>
  );
};

/**
 * Real screens (design source, shipped Arabic strings), in the order the voice names them: the map
 * («بتفتح الخريطة») and pins pulsing on «لاعبين وجلسات حواليك»; then the «ماذا» sheet scrolled to
 * «الشدة: ما يتّفق عليه الجميع» and one level chosen on «شدّة السبارينغ».
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.35) * (1 - ease(t, P.out, P.out + 0.1));
  if (a <= 0.01) return null;
  const sl = Easing.bezier(0.7, 0, 0.2, 1);
  const rise = ease(t, P.in, P.in + 0.55, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.3, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const what = ease(t, P.what, P.what + 0.4, 0, 1, sl);
  const scroll = ease(t, P.scroll + 0.2, P.scroll + 0.6, 60 * Z, 440 * Z, sl);
  const picked = t >= P.tap;
  const left = (1080 - PH_W) / 2;
  const top = 216;
  const full = { position: "absolute" as const, left: 0, top: 0, width: PH_W, height: SRC_H * SC };
  const img = { position: "absolute" as const, inset: 0, width: "100%", height: "100%" };
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left, top, width: PH_W, height: PH_H, transform: `translateY(${rise * 1200 + leave * 1500}px) rotate(${rise * 5 - leave * 4}deg)`, transformOrigin: "50% 0%", borderRadius: 66, border: "11px solid #111214", boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`, overflow: "hidden", background: "#FAF9F6" }}>
        <div style={full}>
          <Img src={staticFile("reel-press/ui/ar_08-map.jpg")} style={img} />
          {PINS.map((p, i) =>
            [0, 0.5].map((d) => {
              const k = ease(t, P.pins[i] + d, P.pins[i] + d + 0.7);
              if (k <= 0 || k >= 1) return null;
              return <div key={`${i}${d}`} style={{ position: "absolute", left: p[0] * SC - 55, top: p[1] * SC - 55, width: 110, height: 110, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.4 + k * 1.3})`, opacity: 1 - k }} />;
            }),
          )}
        </div>
        <div style={{ ...full, top: -scroll, transform: `translateY(${(1 - what) * (PH_H * 1.05 + scroll)}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-light/ui/ar_14-what_l0.png")} style={{ ...img, opacity: picked ? 0 : 1 }} />
          <Img src={staticFile("reel-light/ui/ar_14-what_l2.png")} style={{ ...img, opacity: picked ? 1 : 0 }} />
          <Tap x={(SRC_W - 138) * SC} y={HARD_Y * SC} t={t} at={P.tap} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.phone.in + 0.2, U.phone.in + 0.6) * (1 - ease(t, U.phone.out, U.phone.out + 0.2));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 128, opacity: a * 0.9 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 170 }} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the end -- */

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.endIn, U.endIn + 0.3);
  if (a <= 0.01) return null;
  const rule = ease(t, U.endIn + 0.12, U.endIn + 0.5, 0, 240);
  const line = ease(t, U.tagline, U.tagline + 0.3);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.86) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow }}>من فايترز إلى فايترز</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.bone, marginTop: 26, direction: "rtl", opacity: 0.9 * ease(t, U.tagline + 0.3, U.tagline + 0.6) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the race on the clock above, the question under it (never on the two heads) */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 330 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.96)} 0%, ${C.ia(0.88)} 30%, ${C.ia(0.35)} 48%, ${C.ia(0.02)} 62%, ${C.ia(0.45)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 50px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 112, color: C.bone, textShadow: shadow, lineHeight: 1.1 }}>خصمك</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 164, lineHeight: 1.14, color: C.red, textShadow: shadow, whiteSpace: "nowrap" }}>أسرع منك؟</div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "58px auto 0" }} />{/* fix round 1: 36 px lower, clear of the tail of the ع */}
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 48, color: C.bone, marginTop: 30, opacity: 0.95 }}>ثلاث شغلات بتوقّف هالسرعة</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", top: 150, width: 230, opacity: 0.9 }} />
  </AbsoluteFill>
);
