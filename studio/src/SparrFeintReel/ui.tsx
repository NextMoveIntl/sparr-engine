import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { ar } from "../SparrPressReel/ui";
import { AppIcon } from "../SparrReadReel/ui";
import { CHUNKS, type Chunk } from "./captions";
import { BEATS, DA, DD, DF, LANDED, POINTS, T_, U } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const back = Easing.out(Easing.back(2.2));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/* ------------------------------------------------------------- captions -- */

/** lines the frame already carries as its own type (the stamps «مش أسرع منك» and «بالنقاط»): the caption steps aside */
const ASIDE = new Set([17.56, 78.24]);
/** «كالزاغي كمّل يرمي» waits for the cut out of the canvas shot: the man standing in that shot is Hopkins */
const HOLD: Record<number, number> = { 72.68: DF.povOut + 0.02 };

const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  if (ASIDE.has(t0)) return null;
  const hold = HOLD[t0] ?? 0;
  if (t < hold - 0.03) return null;
  const turn = t0 >= T_.TT && t0 < T_.TB; // the turn: the men stand lower in frame, the line sits lower too
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const chars = c.words.reduce((n, w) => n + w.w.length, 0);
  const size = c.big ? 112 : chars > 17 ? 74 : c.words.length > 3 || chars > 15 ? 82 : 92; // one line, always
  const pad = c.top ? { justifyContent: "flex-start" as const, padding: "250px 70px 0" } : { justifyContent: "flex-end" as const, padding: `0 70px ${(c.big ? 540 : 520) - (turn ? 76 : 0)}px` };
  return (
    <AbsoluteFill style={{ alignItems: "center", ...pad }}>
      <div style={{ direction: "rtl", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: Math.round(size * 0.28), maxWidth: 940, opacity: out, transform: `translateY(${(1 - out) * -12}px)` }}>
        {c.words.map((w, i) => {
          const wt = Math.max(w.t, hold);
          const p = w.t < 0.1 ? 1 : ease(t, wt - 0.03, wt + 0.11); // frame 0 is never mid-fade
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = c.big ? ease(t, w.t - 0.03, w.t + 0.16, 1.25, 1, back) : 1;
          const latin = /[A-Za-z]/.test(w.w);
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
                unicodeBidi: "isolate",
                transform: `translateY(${(1 - p) * 16}px) scale(${(live && !c.big ? 1.04 : 1) * pop})`,
                filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                textShadow: shadow,
              }}
            >
              {latin ? w.w.replace(/[،.]/g, "") : w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** word-synced the whole way; they stop when the end card arrives */
export const Captions: React.FC<{ t: number }> = ({ t }) =>
  t >= U.endIn ? null : (
    <>
      {CHUNKS.map((c, i) => (
        <ChunkView key={i} c={c} t={t} />
      ))}
    </>
  );

/* ------------------------------------------------------------- the hook -- */

/** Frame 0 carries the hook whole and lit. «بستنّاك تغلط؟» takes one pulse when the first answer lands. */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const H = U.hook;
  const a = 1 - ease(t, H.out, H.out + 0.25);
  if (a <= 0.01) return null;
  const bump = 1 + 0.06 * clamp01(1 - Math.abs(t - DA.first - 0.06) / 0.2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 80, color: C.bone, direction: "rtl", textShadow: shadow, background: C.ia(0.5), padding: "2px 26px", whiteSpace: "nowrap" }}>خصمك</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 128, lineHeight: 1.16, color: C.red, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", marginTop: 4, transform: `scale(${bump})` }}>بستنّاك تغلط؟</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the tracker -- */

/** three empty boxes on «ثلاث شغلات»; each opens with its name when reached and keeps its number */
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.three - 0.05, U.three + 0.2, U.trackerOut, U.trackerOut + 0.22);
  if (a <= 0.01) return null;
  const cur = POINTS.filter((p) => t >= p.at).length - 1;
  const arrive = ease(t, U.three, U.three + 0.5, 0, 1, Easing.out(Easing.cubic));
  const big = 1 + 0.75 * (1 - ease(t, U.three + 0.75, U.three + 1.25, 0, 1, Easing.inOut(Easing.cubic)));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 12, transform: `translateY(${(big - 1) * 150}px) scale(${big})`, transformOrigin: "50% 0%" }}>
        {POINTS.map((p, i) => {
          const k = ease(t, U.three + i * 0.12, U.three + i * 0.12 + 0.28, 0, 1, back) * arrive;
          const on = i === cur;
          const done = i < cur;
          const open = on ? ease(t, p.at, p.at + 0.35, 0, 1, Easing.out(Easing.cubic)) : 0;
          const pop = on ? ease(t, p.at, p.at + 0.3, 1.3, 1, back) : 1;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 74, background: on ? C.bone : C.ia(0.72), border: `3px solid ${on ? C.bone : done ? C.ba(0.55) : C.ba(0.3)}`, transform: `scale(${Math.max(0.001, k) * pop})`, opacity: Math.min(1, k * 1.5), overflow: "hidden" }}>
              <div style={{ width: 68, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 46, lineHeight: 1, color: on ? C.red : done ? C.bone : C.steel }}>{ar(i + 1)}</div>
              {open > 0.01 ? (
                <div style={{ maxWidth: open * 620, overflow: "hidden" }}>
                  <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: C.ink, whiteSpace: "nowrap", paddingLeft: 22, opacity: open }}>{p.title}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- a round chip -- */

/** «الجولة ٣» (after two rounds) in world A; «الراوند ١» in the proof */
export const RoundChip: React.FC<{ t: number; tIn: number; tOut: number; label: string; n: number; from?: number; red?: boolean; y?: number }> = ({ t, tIn, tOut, label, n, from, red = false, y = 150 }) => {
  const a = win(t, tIn, tIn + 0.2, tOut, tOut + 0.22);
  if (a <= 0.01) return null;
  // counts up to n from `from`, a quarter second a step
  const start = from ?? n;
  const shown = Math.min(n, start + Math.floor(Math.max(0, t - tIn) / 0.26));
  const last = tIn + (shown - start) * 0.26;
  const pop = ease(t, last, last + 0.24, 1.35, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl", background: red ? C.ra(0.9) : C.ia(0.72), border: `3px solid ${red ? C.red : C.ba(0.3)}`, padding: "4px 28px", transform: `scale(${0.9 + 0.1 * a})` }}>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 48, color: C.bone }}>{label}</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 92, lineHeight: 1.08, color: C.bone, minWidth: 64, textAlign: "center", fontVariantNumeric: "tabular-nums", textShadow: shadow, transform: `scale(${pop})` }}>{ar(shown)}</span>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------- the strip -- */

/**
 * Point two. A strip of paper that runs under a needle: every time you come in it stamps a bone
 * tick, every answer of his a red one (hollow when it found nobody). The gaps between your ticks
 * are your timing: three equal gaps and his red tick sits on the third; unequal gaps and it never does.
 */
export const BeatStrip: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DD.stripIn, DD.stripIn + 0.25, DD.stripOut, DD.stripOut + 0.22);
  if (a <= 0.01) return null;
  const W = 860;
  const H = 96;
  const PX = 170;
  const needle = W - 64;
  const edge = 178;
  const X = (te: number) => needle - (t - te) * PX;
  const seen = BEATS.filter((e) => t >= e.t);
  const yours = seen.filter((e) => e.who === "you");
  const wrong = t >= DD.same[2] && t < DD.fast;
  const lastYou = yours.length ? yours[yours.length - 1].t : -9;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 236, opacity: a }}>
      <div style={{ position: "relative", width: W, height: H, background: C.ia(0.74), border: `3px solid ${wrong ? C.red : C.ba(0.3)}`, overflow: "hidden", transform: `translateY(${(1 - a) * -20}px)` }}>
        {/* the paper's own ruling, running with it */}
        {Array.from({ length: 14 }, (_, i) => {
          const x = ((((needle - t * PX + i * 68) % (68 * 14)) + 68 * 14) % (68 * 14)) - 40;
          return x > edge && x < needle ? <div key={i} style={{ position: "absolute", left: x, top: H - 16, width: 2, height: 16, background: C.ba(0.18) }} /> : null;
        })}
        {/* the gaps between your entries */}
        {yours.slice(1).map((e, i) => {
          const x0 = Math.max(edge, X(yours[i].t));
          const x1 = X(e.t);
          if (x1 <= edge + 4) return null;
          const same = wrong && e.t <= DD.same[2] + 0.01;
          return (
            <React.Fragment key={`g${i}`}>
              <div style={{ position: "absolute", left: x0 + 7, top: 20, width: Math.max(0, x1 - x0 - 14), height: 6, background: same ? C.red : C.ba(0.5) }} />
            </React.Fragment>
          );
        })}
        {seen.map((e, i) => {
          const x = X(e.t);
          if (x < edge) return null;
          const pop = ease(t, e.t, e.t + 0.2, 1.7, 1, back);
          if (e.who === "you")
            return <div key={i} style={{ position: "absolute", left: x - 6, top: 14, width: 12, height: H - 34, background: C.bone, transform: `scaleY(${pop})`, transformOrigin: "50% 100%" }} />;
          return (
            <div key={i} style={{ position: "absolute", left: x - 17, top: H / 2 - 13, width: 34, height: 34, transform: `rotate(45deg) scale(${pop})`, background: e.hit ? C.red : "transparent", border: `5px solid ${C.red}`, boxSizing: "border-box" }} />
          );
        })}
        {/* the needle */}
        <div style={{ position: "absolute", left: needle - 2, top: 0, width: 4, height: H, background: C.bone, opacity: 0.9 }} />
        <div style={{ position: "absolute", left: needle - 12, top: -2, width: 0, height: 0, borderLeft: "12px solid transparent", borderRight: "12px solid transparent", borderTop: `16px solid ${C.bone}` }} />
        <div style={{ position: "absolute", left: needle - 30, top: 14, width: 60, height: H - 34, background: C.bone, opacity: 0.35 * clamp01(1 - (t - lastYou) / 0.18) }} />
        {/* what the strip is */}
        <div style={{ position: "absolute", left: 0, top: 0, width: edge - 10, height: H, background: wrong ? C.red : C.bone, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 40, color: wrong ? C.bone : C.ink, direction: "rtl" }}>توقيتك</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ Calzaghe v Hopkins -- */

const Portrait: React.FC<{ file: string; size?: number; ring?: string }> = ({ file, size = 170, ring = C.red }) => (
  <div style={{ width: size, height: size, borderRadius: size, overflow: "hidden", border: `5px solid ${ring}`, boxShadow: `0 10px 40px ${C.ia(0.7)}`, flex: "none", background: C.slate }}>
    <Img src={staticFile(`reel-feint/${file}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);

/** the fight, named: the two faces, the two names, the year */
export const FightCard: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DF.card, DF.card + 0.2, DF.cardOut, DF.cardOut + 0.25);
  if (a <= 0.01) return null;
  const A = ease(t, DF.nameA - 0.05, DF.nameA + 0.3, 0, 1, back);
  const B = ease(t, DF.nameB - 0.05, DF.nameB + 0.3, 0, 1, back);
  const Yr = ease(t, DF.year, DF.year + 0.3, 0, 1, back);
  const side = (file: string, name: string, k: number, ring: string) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: Math.min(1, k * 1.5), transform: `scale(${0.7 + 0.3 * k})`, width: 350 }}>
      <Portrait file={file} size={190} ring={ring} />
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 46, color: C.bone, background: C.ia(0.7), padding: "2px 18px", whiteSpace: "nowrap", textShadow: shadow, direction: "rtl" }}>{name}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", direction: "ltr", gap: 0 }}>
        {side("p_hopkins.jpg", "برنارد هوبكنز", B, C.steel)}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 170 }}>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 60, color: C.red, opacity: Math.min(ease(t, DF.nameA + 0.5, DF.nameA + 0.7), 1), textShadow: shadow }}>ضد</div>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 52, lineHeight: 1.15, color: C.ink, background: C.bone, padding: "0 16px", transform: `scale(${Yr})`, opacity: Math.min(1, Yr * 1.5) }}>{ar(2008)}</div>
        </div>
        {side("p_calzaghe.jpg", "جو كالزاغي", A, C.red)}
      </div>
    </AbsoluteFill>
  );
};

/** landed punches as two bars: his grows to about twice Hopkins's. No digits: the voice gives none. */
export const Bars: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DF.bars, DF.bars + 0.25, DF.barsOut, DF.barsOut + 0.25);
  if (a <= 0.01) return null;
  const UNIT = 30;
  const row = (name: string, hits: number[], red: boolean) => {
    const n = hits.filter((x) => t >= x).length;
    const last = Math.max(-9, ...hits.filter((x) => t >= x));
    const grow = n - 1 + ease(t, last, last + 0.14);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 16, direction: "rtl" }}>
        <div style={{ width: 232, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 42, color: red ? C.bone : C.bone, background: red ? C.red : C.ia(0.74), border: `3px solid ${red ? C.red : C.ba(0.3)}`, padding: "2px 0 4px", whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ position: "relative", width: 14 * UNIT + 8, height: 46, background: C.ia(0.6), border: `2px solid ${C.ba(0.22)}` }}>
          <div style={{ position: "absolute", right: 2, top: 2, bottom: 2, width: Math.max(0, grow) * UNIT, background: red ? C.red : C.bone, boxShadow: t - last < 0.16 ? `0 0 24px ${red ? C.red : C.bone}` : "none" }} />
          {Array.from({ length: 13 }, (_, i) => (
            <div key={i} style={{ position: "absolute", right: 2 + (i + 1) * UNIT - 1, top: 2, bottom: 2, width: 2, background: C.ia(0.55) }} />
          ))}
        </div>
      </div>
    );
  };
  const dbl = ease(t, DF.double, DF.double + 0.3, 0, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 146, opacity: a }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, transform: `translateY(${(1 - a) * -16}px)` }}>
        {row("كالزاغي", LANDED.calzaghe, true)}
        {row("هوبكنز", LANDED.hopkins, false)}
      </div>
      {dbl > 0.01 ? (
        <div style={{ marginTop: 16, fontFamily: ALEX, fontWeight: 900, fontSize: 52, color: C.ink, background: C.bone, padding: "2px 24px 6px", direction: "rtl", whiteSpace: "nowrap", transform: `scale(${dbl}) rotate(-2deg)`, opacity: Math.min(1, dbl * 1.5) }}>تقريباً الضِّعف</div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.sparr, U.sparr + 0.12) * (1 - ease(t, U.sparr + 0.46, U.sparr + 0.6));
  if (a <= 0.01) return null;
  const s = ease(t, U.sparr, U.sparr + 0.42, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, U.sparr + 0.1, U.sparr + 0.45, 0, 300);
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
/** the «خفيف» card in the «ماذا» capture, source px (centre y) */
const LIGHT_Y = 1530;
/** the «الشدة: ما يتّفق عليه الجميع» block, source px */
const BLOCK: [number, number] = [1352, 2150];
/** the pins on the map capture, source px: three sessions, a live one, a fighter's club pin */
const PINS: [number, number][] = [
  [783, 1005],
  [352, 1146],
  [896, 1352],
  [281, 1615],
  [613, 1233],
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
 * Real screens (design source, shipped Arabic strings): the map with its sessions and pins on
 * «خريطة باللاعبين والجلسات», then the «ماذا» sheet scrolled to «الشدة: ما يتّفق عليه الجميع» on
 * «شدّة السبارينغ», and «خفيف» tapped on the word.
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.3) * (1 - ease(t, P.out, P.out + 0.1));
  if (a <= 0.01) return null;
  const sl = Easing.bezier(0.7, 0, 0.2, 1);
  const rise = ease(t, P.in, P.in + 0.5, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.3, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const what = ease(t, P.what, P.what + 0.4, 0, 1, sl);
  const scroll = ease(t, P.scroll, P.scroll + 0.5, 60, 470, sl);
  const picked = t >= P.tap;
  const left = (1080 - PH_W) / 2;
  const top = 262;
  const full = { position: "absolute" as const, left: 0, top: 0, width: PH_W, height: SRC_H * SC };
  const box = win(t, P.box, P.box + 0.2, P.boxOut, P.boxOut + 0.2);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left, top, width: PH_W, height: PH_H, transform: `translateY(${rise * 1200 + leave * 1500}px) rotate(${rise * 5 - leave * 4}deg)`, transformOrigin: "50% 0%", borderRadius: 60, border: "10px solid #111214", boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`, overflow: "hidden", background: "#FAF9F6" }}>
        <div style={full}>
          <Img src={staticFile("reel-press/ui/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          {PINS.map((p, i) => {
            const k = ease(t, P.pins[i], P.pins[i] + 0.7);
            if (k <= 0 || k >= 1) return null;
            return <div key={i} style={{ position: "absolute", left: p[0] * SC - 55, top: p[1] * SC - 55, width: 110, height: 110, borderRadius: 99, border: `5px solid ${C.red}`, transform: `scale(${0.4 + k * 1.3})`, opacity: 1 - k }} />;
          })}
        </div>
        <div style={{ ...full, top: -scroll, transform: `translateY(${(1 - what) * (PH_H * 1.05 + scroll)}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-light/ui/ar_14-what_l0.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: picked ? 0 : 1 }} />
          <Img src={staticFile("reel-light/ui/ar_14-what_l1.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: picked ? 1 : 0 }} />
          {box > 0.01 ? <div style={{ position: "absolute", left: 12, top: BLOCK[0] * SC, width: PH_W - 24, height: (BLOCK[1] - BLOCK[0]) * SC, border: `5px solid ${C.red}`, borderRadius: 26, opacity: box, transform: `scale(${1.04 - 0.04 * ease(t, P.box, P.box + 0.25)})`, boxSizing: "border-box" }} /> : null}
          <Tap x={(SRC_W - 138) * SC} y={LIGHT_Y * SC} t={t} at={P.tap} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** above the phone: the wordmark; on «نزّل Sparr» it becomes the icon and the plain action */
export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in + 0.2, P.in + 0.5) * (1 - ease(t, P.out, P.out + 0.1));
  if (a <= 0.01) return null;
  const get = ease(t, P.get - 0.04, P.get + 0.22, 0, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 138, opacity: a }}>
      {get < 0.5 ? (
        <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 210, marginTop: 30, opacity: 0.92 * (1 - get * 2) }} />
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "rtl", background: C.bone, padding: "8px 26px 8px 14px", transform: `scale(${0.6 + 0.4 * get})`, boxShadow: `0 14px 50px ${C.ia(0.6)}` }}>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 58, color: C.ink, whiteSpace: "nowrap" }}>
            نزّل <span style={{ direction: "ltr", unicodeBidi: "isolate", color: C.red }}>Sparr</span>
          </span>
          <AppIcon size={84} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the end -- */

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.endIn, U.endIn + 0.12);
  if (a <= 0.01) return null;
  const rule = ease(t, U.endIn + 0.1, U.endIn + 0.5, 0, 240);
  const line = ease(t, U.tagline, U.tagline + 0.3);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.86) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow }}>من فايترز إلى فايترز</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 38, color: C.bone, marginTop: 26, direction: "rtl", opacity: 0.92 * ease(t, U.tagline + 0.3, U.tagline + 0.6) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the frozen exchange with both lines, the question over it */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 290 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.96)} 0%, ${C.ia(0.86)} 30%, ${C.ia(0.3)} 50%, ${C.ia(0.05)} 68%, ${C.ia(0.5)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 50px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 84, color: C.bone, textShadow: shadow, marginBottom: 2 }}>خصمك</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 138, lineHeight: 1.16, color: C.red, textShadow: shadow, whiteSpace: "nowrap" }}>بستنّاك تغلط؟</div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "30px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 46, color: C.bone, marginTop: 30, opacity: 0.94 }}>هو مش أسرع منك. هو بيستنّاها.</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 130, width: 240, opacity: 0.9 }} />
  </AbsoluteFill>
);

export { T_ };
