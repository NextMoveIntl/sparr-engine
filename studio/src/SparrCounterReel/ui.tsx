import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { U } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const back = Easing.out(Easing.back(2.2));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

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
              {w.w === "سبار" ? "Sparr" : w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** the first chunk is the hook itself, already on screen as the title: the captions start after it */
export const Captions: React.FC<{ t: number }> = ({ t }) =>
  t >= U.endIn ? null : (
  <>
    {CHUNKS.slice(1).map((c, i) => (
      <ChunkView key={i} c={c} t={t} />
    ))}
  </>
);

/* ------------------------------------------------------------- the hook -- */

/** Frame 0 carries the hook whole and lit. «بستناك» takes one pulse when it is said. */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const H = U.hook;
  const a = 1 - ease(t, H.out, H.out + 0.3);
  if (a <= 0.01) return null;
  const bump = 1 + 0.06 * clamp01(1 - Math.abs(t - H.pulse - 0.12) / 0.2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 230, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 78, color: C.bone, direction: "rtl", textShadow: shadow, background: C.ia(0.5), padding: "2px 26px", whiteSpace: "nowrap" }}>خصمك</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 132, lineHeight: 1.14, color: C.red, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", marginTop: 4, transform: `scale(${bump})` }}>بستناك تغلط؟</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.sparr, U.sparr + 0.14) * (1 - ease(t, U.sparr + 0.48, U.sparr + 0.7));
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
/** three session pins on the map capture, source px */
const PINS: [number, number][] = [
  [783, 1005],
  [352, 1146],
  [896, 1352],
];

/** Real screens (design source, shipped Arabic strings): the map, then a fighter near you. */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.3) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const sl = Easing.bezier(0.7, 0, 0.2, 1);
  const rise = ease(t, P.in, P.in + 0.5, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.35, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const prof = ease(t, P.profile, P.profile + 0.4, 0, 1, sl);
  const left = (1080 - PH_W) / 2;
  const top = 250;
  const full = { position: "absolute" as const, left: 0, top: 0, width: PH_W, height: SRC_H * SC };
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left, top, width: PH_W, height: PH_H, transform: `translateY(${rise * 1200 + leave * 1500}px) rotate(${rise * 5 - leave * 4}deg)`, transformOrigin: "50% 0%", borderRadius: 60, border: "10px solid #111214", boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`, overflow: "hidden", background: "#FAF9F6" }}>
        <div style={full}>
          <Img src={staticFile("reel-press/ui/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          {PINS.map((p, i) => {
            const k = ease(t, P.pins[i], P.pins[i] + 0.7);
            if (k <= 0 || k >= 1) return null;
            return <div key={i} style={{ position: "absolute", left: p[0] * SC - 55, top: p[1] * SC - 55, width: 110, height: 110, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.4 + k * 1.3})`, opacity: 1 - k }} />;
          })}
        </div>
        <div style={{ ...full, transform: `translateY(${(1 - prof) * PH_H * 1.05}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-press/ui/ar_28-profile-other.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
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

/* ---------------------------------------------------------------- cover -- */

export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 290 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.96)} 0%, ${C.ia(0.86)} 30%, ${C.ia(0.3)} 50%, ${C.ia(0.05)} 68%, ${C.ia(0.5)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 50px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 84, color: C.bone, textShadow: shadow, marginBottom: 2 }}>خصمك</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 140, lineHeight: 1.14, color: C.red, textShadow: shadow, whiteSpace: "nowrap" }}>بستناك تغلط؟</div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "30px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 46, color: C.bone, marginTop: 30, opacity: 0.94 }}>مش أسرع منك. هو حافظ الضربة.</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 130, width: 240, opacity: 0.9 }} />
  </AbsoluteFill>
);
