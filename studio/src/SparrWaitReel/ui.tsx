import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { PHONE } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;

/* ------------------------------------------------------------- captions -- */

/** Word by word, on the voice (the Reach reel's captions). Red words are the one idea of the line. */
const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 124 : c.words.length > 3 ? 84 : 94;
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

/* ------------------------------------------------------------- the clock -- */

const two = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
/**
 * «مستني» and a running mm:ss over a waiting man's head. `secs` is how long he has been
 * waiting (it keeps running across cuts: he has been waiting the whole time). `stopped`
 * freezes the digits and turns the box red for the beat the question lands on.
 */
export const Clock: React.FC<{ x: number; y: number; a: number; secs: number; stopped?: number; small?: boolean; t: number }> = ({
  x,
  y,
  a,
  secs,
  stopped = 0,
  small = false,
  t,
}) => {
  if (a <= 0.01) return null;
  const m = two(secs / 60);
  const s = two(secs % 60);
  const blink = stopped > 0.5 ? 1 : 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
  const fs = small ? 34 : 44;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) translateY(${(1 - a) * 10}px) scale(${0.9 + 0.1 * a})`,
        opacity: a,
        display: "flex",
        alignItems: "center",
        gap: small ? 10 : 14,
        padding: small ? "5px 12px" : "7px 16px",
        background: stopped > 0.5 ? C.red : C.ia(0.72),
        border: `2px solid ${stopped > 0.5 ? C.red : C.ba(0.22)}`,
        direction: "rtl",
        whiteSpace: "nowrap",
        boxShadow: stopped > 0.5 ? `0 0 ${24 * stopped}px ${C.ra(0.6)}` : "none",
      }}
    >
      <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: fs * 0.72, color: C.bone }}>مستني</span>
      <span style={{ fontFamily: mono, fontWeight: 500, fontSize: fs, color: C.bone, direction: "ltr", letterSpacing: "0.02em" }}>
        {m}
        <span style={{ opacity: blink }}>:</span>
        {s}
      </span>
    </div>
  );
};

/* ---------------------------------------------------------- floor tags -- */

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
        left: x,
        top: y,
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

/** «يلا نلعب راونز؟»: the sentence he could say, over his head, and never says */
export const Speech: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const a = ease(t, 9.8, 9.95) * (1 - ease(t, 11.1, 11.35));
  if (a <= 0.01) return null;
  const s = ease(t, 9.8, 10.1, 0.6, 1, Easing.out(Easing.back(2.2)));
  // it fades to dots: said to nobody
  const dots = ease(t, 10.75, 11.0);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: "50% 100%", opacity: a }}>
      <div style={{ position: "relative", background: C.bone, padding: "10px 26px 12px", direction: "rtl", whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 46, color: C.ink, opacity: 1 - dots }}>يلا نلعب راونز؟</span>
        <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 46, color: C.steel, opacity: dots }}>
          . . .
        </span>
        <div style={{ position: "absolute", left: "50%", bottom: -16, width: 0, height: 0, marginLeft: -14, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `18px solid ${C.bone}` }} />
      </div>
    </div>
  );
};

/* ------------------------------------------------- «مين رح يبدأ؟» -- */

/** the open question, huge and outlined, behind the room */
export const BigQ: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 24.62, 24.8) * (1 - ease(t, 25.7, 25.9));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200 }}>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 980,
          lineHeight: 1,
          color: C.ra(0.16),
          WebkitTextStroke: `4px ${C.ra(0.8)}`,
          opacity: a,
          transform: `scale(${ease(t, 24.62, 25.0, 1.25, 1)})`,
        }}
      >
        ؟
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

/** «افتح سبار»: the name lands on the word */
export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 32.9, 33.04) * (1 - ease(t, 33.55, 33.78));
  if (a <= 0.01) return null;
  const s = ease(t, 32.9, 33.32, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, 33.0, 33.37, 0, 300);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.72) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 620, transform: `scale(${s})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- W9 · the app -- */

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

/** the map pins, as fractions of the map screenshot */
const PINS: [number, number][] = [
  [0.67, 0.272],
  [0.67, 0.398],
  [0.77, 0.533],
  [0.24, 0.64],
  [0.58, 0.735],
];

/**
 * The real screens: the map («شوف مين قريب منك», the pins ping), the host tap on «استضف»
 * («نزل سشن على الخريطة»), the published screen rising with the nearest five already ticked,
 * and the send («وخلي غيرك ينضم إلك»).
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, PHONE.in, PHONE.in + 0.4) * (1 - ease(t, PHONE.out, PHONE.out + 0.12));
  if (a <= 0.01) return null;
  const rise = ease(t, PHONE.in, PHONE.in + 0.6, 1, 0, Easing.out(Easing.cubic));
  const pub = ease(t, PHONE.published, PHONE.published + 0.4, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const leave = ease(t, PHONE.out - 0.4, PHONE.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const left = (1080 - PH_W) / 2;
  const top = 560;
  const sent = ease(t, PHONE.send + 0.03, PHONE.send + 0.2);
  const sentPop = ease(t, PHONE.send + 0.03, PHONE.send + 0.35, 0.7, 1, Easing.out(Easing.back(2.2)));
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
        <Img src={staticFile("reel-near/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${1 + 0.04 * ease(t, PHONE.in + 0.4, PHONE.host)})` }} />
        {PINS.map((p, i) => {
          const at = PHONE.pins[i];
          const k = ease(t, at, at + 0.7);
          if (k <= 0 || k >= 1 || pub > 0.5) return null;
          return (
            <div key={i} style={{ position: "absolute", left: p[0] * PH_W - 50, top: p[1] * PH_H - 50, width: 100, height: 100, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.5 + k * 1.4})`, opacity: 1 - k }} />
          );
        })}
        <Tap x={0.205 * (PH_W - 20)} y={0.793 * (PH_H - 20)} t={t} at={PHONE.host} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - pub) * 105}%)` }}>
          <Img src={staticFile("reel-near/ar_17-host-invite.jpg")} style={{ width: "100%", height: "100%" }} />
          {/* the send press */}
          <div
            style={{
              position: "absolute",
              left: "5%",
              right: "5%",
              top: "85.3%",
              height: "5.6%",
              borderRadius: 18,
              background: "#0D0D0E",
              opacity: sent,
              transform: `scale(${sentPop})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              direction: "rtl",
            }}
          >
            <svg width={34} height={34} viewBox="0 0 24 24">
              <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#fff" strokeWidth={3} />
            </svg>
            <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 32, color: "#fff" }}>أُرسلت لأقرب ٥</span>
          </div>
        </div>
        <Tap x={0.5 * (PH_W - 20)} y={0.88 * (PH_H - 20)} t={t} at={PHONE.send} />
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the end card -- */

/** the wordmark under the last line, and the handle; it holds into the loop */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 46.25, 46.6) * (1 - ease(t, 47.75, 47.98));
  if (a <= 0.01) return null;
  const rule = ease(t, 46.4, 46.85, 0, 240);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250, opacity: a }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 420, transform: `scale(${ease(t, 46.25, 46.7, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 5, background: C.red, marginTop: 26 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, marginTop: 22, direction: "rtl", opacity: ease(t, 46.7, 47.0) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/** the handle, small, under the status bar while the app is on screen and after */
export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 41.3, 41.7) * (1 - ease(t, 46.0, 46.3));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 92, opacity: a * 0.85 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 170 }} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the room from above with its clocks, and the question in the centre square */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.9)} 0%, ${C.ia(0.55)} 35%, ${C.ia(0.35)} 60%, ${C.ia(0.6)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 60px" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.12, color: C.bone, textShadow: shadow }}>
        مين رح
        <br />
        <span style={{ color: C.red }}>يبدأ؟</span>
      </div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "40px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.bone, marginTop: 36, opacity: 0.9 }}>كل واحد مستني الثاني</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 150, width: 260, opacity: 0.9 }} />
  </AbsoluteFill>
);
