import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { K as K0, U } from "./timeline";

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

const ChunkView: React.FC<{ c: Chunk; t: number; low?: boolean | number; high?: boolean }> = ({ c, t, low = false, high = false }) => {
  const drop = low === true ? 140 : low === false ? 0 : low; // px the line drops below a dial
  const t0 = c.words[0].t;
  // the send line is set as its own card (SendCard); the caption steps aside for it
  if ((t0 >= U.sendIn - 0.1 && t0 < U.sendOut) || t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 112 : c.words.length > 3 ? 82 : 92;
  const pad = high ? { justifyContent: "flex-start" as const, padding: "350px 70px 0" } : c.top ? { justifyContent: "flex-start" as const, padding: "250px 70px 0" } : { justifyContent: "flex-end" as const, padding: `0 70px ${(c.big ? 540 : 520) - drop}px` };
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
export const Captions: React.FC<{ t: number; low?: boolean | number; high?: boolean }> = ({ t, low = false, high = false }) => (
  <>
    {CHUNKS.map((c, i) => (
      <ChunkView key={i} c={c} t={t} low={low} high={high} />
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

/* ------------------------------------------------------------- the hook -- */

/** frame 0 carries the hook whole, under his chest: «راس» in bone, «ولا جسم؟» in red; each word swells as it is said */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = 1 - ease(t, U.hook.out - 0.02, U.hook.out);
  if (a <= 0.01) return null;
  const bump = (at: number) => 1 + 0.06 * clamp01(1 - Math.abs(t - at - 0.06) / 0.2);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, height: 560, background: `linear-gradient(to bottom, transparent 0%, ${C.ia(0.66)} 34%, ${C.ia(0.7)} 70%, transparent 100%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 170, lineHeight: "200px", color: C.bone, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", transform: `scale(${bump(K0.ras)})` }}>راس</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1352, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 132, lineHeight: "170px", color: C.red, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", transform: `scale(${bump(K0.jism)})` }}>ولا جسم؟</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- the level rail -- */

/**
 * The tracker: a rail at the left edge with the two targets on it, «راس» at the top and «جسم» lower,
 * and a red puck at the height the lens is looking at on the man. It moves with every lift.
 * `y` is the lens's target height in metres.
 */
export const LevelRail: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const a = win(t, U.railIn - 0.05, U.railIn + 0.3, U.railOut, U.railOut + 0.2);
  if (a <= 0.01) return null;
  const top = 640;
  const bot = 1260;
  const yOf = (m: number) => bot - ((m - 0.2) / (1.62 - 0.2)) * (bot - top);
  const py = Math.min(bot, Math.max(top, yOf(y)));
  const head = yOf(1.5);
  const body = yOf(1.1);
  const near = (m: number) => clamp01(1 - Math.abs(y - m) / 0.16);
  const label = (txt: string, yy: number, k: number) => (
    <div style={{ position: "absolute", left: 74, top: yy - 30, fontFamily: ALEX, fontWeight: 900, fontSize: 44, lineHeight: "60px", color: k > 0.5 ? C.bone : C.steel, direction: "rtl", whiteSpace: "nowrap", textShadow: shadow, transform: `scale(${1 + 0.12 * k})`, transformOrigin: "0% 50%" }}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left: 44, top, width: 6, height: bot - top, background: C.ba(0.28), borderRadius: 3 }} />
      {[head, body].map((yy, i) => (
        <div key={i} style={{ position: "absolute", left: 34, top: yy - 2, width: 26, height: 4, background: C.ba(0.7) }} />
      ))}
      {label("راس", head, near(1.5))}
      {label("جسم", body, near(1.1))}
      <div style={{ position: "absolute", left: 47 - 17, top: py - 17, width: 34, height: 34, borderRadius: 20, background: C.red, boxShadow: `0 0 22px ${C.ra(0.85)}`, border: `3px solid ${C.bone}` }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- the round chip -- */

/** «الجولة ١» in world two; it turns over to «٢» on «الجولة الجاية»; «٩» in the proof */
export const RoundChip: React.FC<{ t: number; tIn: number; tOut: number; n: number; flipAt?: number; to?: number }> = ({ t, tIn, tOut, n, flipAt, to }) => {
  const a = win(t, tIn, tIn + 0.2, tOut, tOut + 0.2);
  if (a <= 0.01) return null;
  const f = flipAt !== undefined ? ease(t, flipAt, flipAt + 0.35, 0, 1, Easing.inOut(Easing.cubic)) : 0;
  const shown = f > 0.5 && to !== undefined ? to : n;
  const sy = Math.abs(Math.cos(Math.PI * f));
  const pop = flipAt !== undefined ? 1 + 0.18 * clamp01(1 - Math.abs(t - flipAt - 0.35) / 0.3) : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 232, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 18, background: C.ia(0.78), border: `3px solid ${C.ba(0.6)}`, padding: "2px 26px 6px", transform: `scale(${pop})` }}>
        <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 48, color: C.bone, lineHeight: "84px" }}>الجولة</div>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 70, color: C.red, lineHeight: "84px", minWidth: 50, textAlign: "center", transform: `scaleY(${Math.max(0.02, sy)})` }}>{ar(shown)}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- the send, the proof -- */

/** «ابعثها للي بتلعب معه سبارينغ»: the send line as its own card, by second 20 */
export const SendCard: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.sendIn, U.sendIn + 0.16, U.sendOut, U.sendOut + 0.2);
  if (a <= 0.01) return null;
  const s = ease(t, U.sendIn, U.sendIn + 0.3, 1.2, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 470, opacity: a }}>
      <div style={{ direction: "rtl", textAlign: "center", transform: `scale(${s})`, background: C.ra(0.9), border: `4px solid ${C.red}`, padding: "10px 34px 14px", boxShadow: `0 14px 50px ${C.ia(0.6)}` }}>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 92, lineHeight: 1.12, color: C.bone, whiteSpace: "nowrap", textShadow: shadow }}>ابعثها للي بتلعب معه</div>
        <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 76, lineHeight: 1.2, color: C.bone, whiteSpace: "nowrap", opacity: ease(t, K0.sparring2 - 0.05, K0.sparring2 + 0.12) }}>سبارينغ</div>
      </div>
    </AbsoluteFill>
  );
};

/** what the voice says about the man, as a chip: a number and its words */
export const Chip: React.FC<{ t: number; tIn: number; tOut: number; text: string; big?: string; red?: boolean; top?: number }> = ({ t, tIn, tOut, text, big, red = false, top = 236 }) => {
  const a = win(t, tIn, tIn + 0.15, tOut, tOut + 0.2);
  if (a <= 0.01) return null;
  const s = ease(t, tIn, tIn + 0.3, 1.25, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: top, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 22, transform: `scale(${s})`, background: red ? C.ra(0.9) : C.ia(0.8), border: `4px solid ${red ? C.red : C.bone}`, padding: "4px 28px 8px", boxShadow: `0 12px 44px ${C.ia(0.6)}` }}>
        {big ? <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 120, lineHeight: 1.1, color: red ? C.bone : C.red, textShadow: shadow, textAlign: "center" }}>{big}</div> : null}
        <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: big ? 52 : 60, lineHeight: 1.3, color: C.bone, whiteSpace: "nowrap", textShadow: shadow }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * The proof: two duotone portraits from Commons, named as they are said (Hopkins on the right, read
 * first), «٢٠٠٤» between them, «بَطل عالم · ٦ أوزان» under De La Hoya, and on «والنزال كان قريب» the
 * two cards close in until they touch.
 */
export const ProofCards: React.FC<{ t: number }> = ({ t }) => {
  const P = U.proof;
  const a = 1 - ease(t, P.out - 0.05, P.out);
  if (t < P.hop - 0.1 || a <= 0.01) return null;
  const inR = ease(t, P.hop - 0.05, P.hop + 0.35, 0, 1, Easing.out(Easing.cubic));
  const inL = ease(t, P.odlh - 0.05, P.odlh + 0.35, 0, 1, Easing.out(Easing.cubic));
  const close = ease(t, P.close, P.close + 0.9, 0, 1, Easing.inOut(Easing.cubic));
  const W = 420;
  const H = 520;
  const gap = 160 - 150 * close;
  const card = (src: string, name: string, k: number, side: 1 | -1, sub?: React.ReactNode) => {
    const x = 540 + side * (gap / 2 + W / 2) - W / 2;
    return (
      <div style={{ position: "absolute", left: x, top: 560, width: W, opacity: k, transform: `translateX(${(1 - k) * side * 260}px) rotate(${side * (1 - close) * 2}deg)` }}>
        <div style={{ width: W, height: H, border: `5px solid ${C.bone}`, boxShadow: `0 30px 90px ${C.ia(0.8)}`, overflow: "hidden", background: C.ink }}>
          <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ marginTop: 18, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 50, lineHeight: 1.2, color: C.bone, direction: "rtl", whiteSpace: "nowrap", textShadow: shadow }}>{name}</div>
        {sub}
      </div>
    );
  };
  const champ = ease(t, P.champ, P.champ + 0.3);
  const yr = ease(t, P.year, P.year + 0.3, 0, 1, back);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      {card("reel-level/hopkins.jpg", "برنارد هوبكنز", inR, 1)}
      {card(
        "reel-level/delahoya.jpg",
        "أوسكار دي لا هويا",
        inL,
        -1,
        champ > 0.01 ? (
          <div style={{ margin: "14px auto 0", width: "fit-content", direction: "rtl", background: C.ra(0.92), padding: "4px 22px 8px", fontFamily: ALEX, fontWeight: 800, fontSize: 44, color: C.bone, whiteSpace: "nowrap", opacity: champ, transform: `scale(${0.85 + 0.15 * champ})` }}>بَطل عالم بستّ أوزان</div>
        ) : null,
      )}
      {yr > 0.01 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.red, textShadow: shadow, opacity: Math.min(1, yr), transform: `scale(${yr})` }}>{ar(2004)}</div>
      ) : null}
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
const PH_H = 980;
const SC = PH_W / SRC_W;
/** three session pins on the map capture, source px */
const PINS: [number, number][] = [
  [783, 1005],
  [352, 1146],
  [896, 1352],
];
/** the intensity section on the «ماذا» sheet («الشدة: ما يتّفق عليه الجميع» and its three rows), source px */
const SHEET_BOX = { x: 40, y: 1355, w: 1090, h: 760 };
/** how far the sheet capture is scrolled up inside the phone so the intensity rows are in view, source px */
const SHEET_SCROLL = 650;
/**
 * Real screens (shipped Arabic strings), in the order the voice names them: the map on «بتلاقي لاعبين
 * قريبين منك» with its pins pulsing; then the «ماذا» sheet with its intensity section boxed on «قوّة
 * السبارينغ».
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.3) * (1 - ease(t, P.out, P.out + 0.1));
  if (a <= 0.01) return null;
  const sl = Easing.bezier(0.7, 0, 0.2, 1);
  const rise = ease(t, P.in, P.in + 0.5, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.3, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const sheetUp = ease(t, P.sheet, P.sheet + 0.45, 0, 1, sl);
  const scroll = ease(t, P.sheet + 0.35, P.box - 0.05, 0, SHEET_SCROLL, Easing.inOut(Easing.cubic));
  const box = ease(t, P.box, P.box + 0.22, 0, 1, back);
  const left = (1080 - PH_W) / 2;
  const top = 226;
  const full = { position: "absolute" as const, left: 0, top: 0, width: PH_W, height: SRC_H * SC };
  const img = { position: "absolute" as const, inset: 0, width: "100%", height: "100%" };
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left, top, width: PH_W, height: PH_H, transform: `translateY(${rise * 1200 + leave * 1500}px) rotate(${rise * 5 - leave * 4}deg)`, transformOrigin: "50% 0%", borderRadius: 66, border: "11px solid #111214", boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`, overflow: "hidden", background: "#FAF9F6" }}>
        <div style={{ ...full, top: -60 }}>
          <Img src={staticFile("reel-press/ui/ar_08-map.jpg")} style={img} />
          {PINS.map((p, i) =>
            [0, 0.45].map((d) => {
              const k = ease(t, P.pins[i] + d, P.pins[i] + d + 0.7);
              if (k <= 0 || k >= 1) return null;
              return <div key={`${i}${d}`} style={{ position: "absolute", left: p[0] * SC - 55, top: p[1] * SC - 55, width: 110, height: 110, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.4 + k * 1.3})`, opacity: 1 - k }} />;
            }),
          )}
        </div>
        <div style={{ ...full, transform: `translateY(${(1 - sheetUp) * PH_H * 1.05 - scroll * SC}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-light/ui/ar_14-what_l2.png")} style={img} />
          {box > 0.01 ? <div style={{ position: "absolute", left: SHEET_BOX.x * SC, top: SHEET_BOX.y * SC, width: SHEET_BOX.w * SC, height: SHEET_BOX.h * SC, border: `6px solid ${C.red}`, borderRadius: 22, transform: `scale(${0.94 + 0.06 * box})`, opacity: Math.min(1, box * 1.4), boxShadow: `0 0 0 2000px rgba(13,13,14,${0.3 * Math.min(1, box)})` }} /> : null}
        </div>
      </div>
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

/** the Reels-tab cover: frame 0's hook on the ribs, the question under his chest (never on a face) */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 360 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.95)} 0%, ${C.ia(0.85)} 26%, ${C.ia(0.3)} 44%, ${C.ia(0.0)} 58%, ${C.ia(0.4)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 40px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 170, color: C.bone, textShadow: shadow, lineHeight: 1.1 }}>راس</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 132, lineHeight: 1.25, color: C.red, textShadow: shadow, whiteSpace: "nowrap" }}>ولا جسم؟</div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "36px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 46, color: C.bone, marginTop: 28, opacity: 0.95 }}>الجسم بفتحلك الراس</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", top: 232, width: 230, opacity: 0.9 }} />
  </AbsoluteFill>
);
