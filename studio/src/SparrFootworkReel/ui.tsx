import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { U } from "./timeline";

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

/** a big X over a point: the crossing */
export const Cross: React.FC<{ x: number; y: number; a: number; size?: number }> = ({ x, y, a, size = 110 }) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, opacity: a, transform: `scale(${0.6 + 0.4 * a})` }}>
      {[45, -45].map((r) => (
        <div key={r} style={{ position: "absolute", left: 0, top: "50%", width: "100%", height: 12, marginTop: -6, background: C.red, transform: `rotate(${r}deg)`, boxShadow: `0 0 18px ${C.ra(0.7)}` }} />
      ))}
    </div>
  );

/* ------------------------------------------------------------ tracker -- */

/** three boxes: «؟» until each mistake is named, the live one red, the mistake's words under it */
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const T = U.tracker;
  const show = win(t, T.in, T.in + 0.4, T.out, T.out + 0.3);
  if (show <= 0.01) return null;
  let active = -1;
  T.named.forEach((m, i) => {
    if (t >= m - 0.02) active = i;
  });
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
  const label = active >= 0 ? T.labels[active] : null;
  const labIn = label ? ease(t, T.named[active] + 0.05, T.named[active] + 0.35) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: show }}>
      <div style={{ direction: "rtl", display: "flex", gap: 16 }}>
        {T.named.map((m, i) => {
          const isOn = i === active;
          const done = i < active;
          const pop = ease(t, T.in + i * 0.08, T.in + 0.3 + i * 0.08, 0, 1, back);
          const hit = isOn ? 1 - ease(t, m, m + 0.3) : 0;
          const q = i > active;
          return (
            <div
              key={i}
              style={{
                width: 96,
                height: 96,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: isOn ? C.red : done ? C.ba(0.1) : C.ia(0.55),
                border: `2px solid ${isOn ? C.red : q ? C.ra(0.35 + 0.45 * pulse) : C.ba(0.22)}`,
                transform: `translateY(${(1 - pop) * -20}px) scale(${pop * (1 + hit * 0.18)})`,
                opacity: Math.min(1, pop * 1.3),
                boxShadow: isOn ? `0 0 ${30 + 30 * hit}px ${C.ra(0.55)}` : "none",
              }}
            >
              <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 56, color: isOn ? C.bone : done ? C.ba(0.55) : C.red, lineHeight: 1 }}>{q ? "؟" : ar(i + 1)}</span>
            </div>
          );
        })}
      </div>
      {label ? (
        <div style={{ marginTop: 18, direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.bone, background: C.ia(0.6), padding: "4px 22px", opacity: labIn, transform: `translateY(${(1 - labIn) * 10}px)`, whiteSpace: "nowrap" }}>{label}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ the hook -- */

/** «رجليك… مش إيديك»: two words on the frame, the second struck through */
export const HookWords: React.FC<{ t: number }> = ({ t }) => {
  const H = U.hook;
  const a = win(t, H.legs, H.legs + 0.2, H.out, H.out + 0.3);
  if (a <= 0.01) return null;
  const h = ease(t, H.hands, H.hands + 0.25, 0, 1, back);
  const st = ease(t, H.hands + 0.3, H.hands + 0.6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 28, alignItems: "center" }}>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 64, color: C.bone, background: C.red, padding: "4px 26px", transform: `scale(${ease(t, H.legs, H.legs + 0.3, 1.3, 1, back)})` }}>رجليك</div>
        {h > 0 ? (
          <div style={{ position: "relative", fontFamily: ALEX, fontWeight: 900, fontSize: 64, color: C.steel, background: C.ia(0.7), padding: "4px 26px", transform: `scale(${h})`, opacity: Math.min(1, h * 1.3) }}>
            إيديك
            {st > 0.01 ? <div style={{ position: "absolute", left: "6%", top: "50%", height: 8, width: `${88 * st}%`, background: C.red, transform: "translateY(-50%) rotate(-4deg)" }} /> : null}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- lomachenko -- */

/** the real man: a duotone portrait card that slides in, his name under it */
export const LomaCard: React.FC<{ t: number }> = ({ t }) => {
  const L = U.loma;
  const a = win(t, L.in, L.in + 0.35, L.out, L.out + 0.35);
  if (a <= 0.01) return null;
  const k = ease(t, L.in, L.in + 0.6, 0, 1, Easing.out(Easing.exp));
  const leave = ease(t, L.out, L.out + 0.35, 0, 1, Easing.in(Easing.cubic));
  const name = ease(t, L.in + 0.35, L.in + 0.65, 0, 1, back);
  const W = 700;
  const H = Math.round(W * (696 / 900));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 300, opacity: a }}>
      <div style={{ position: "relative", width: W, height: H, overflow: "hidden", transform: `translateY(${(1 - k) * 80 + leave * -60}px) scale(${0.92 + 0.08 * k})`, boxShadow: `0 30px 90px ${C.ia(0.8)}`, border: `2px solid ${C.ba(0.18)}` }}>
        <Img src={staticFile("reel-footwork/loma.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + 0.04 * ease(t, L.in, L.out)})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: C.red }} />
      </div>
      <div style={{ marginTop: 22, direction: "rtl", fontFamily: ALEX, fontWeight: 900, fontSize: 64, color: C.bone, textShadow: shadow, opacity: Math.min(1, name * 1.3), transform: `scale(${name})` }}>لوماتشينكو</div>
      <div style={{ marginTop: 6, direction: "ltr", fontFamily: mono, fontWeight: 400, fontSize: 24, color: C.steel, opacity: 0.8 * ease(t, L.in + 0.6, L.in + 0.9) }}>396 – 1 · 2× Olympic gold</div>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the readout -- */

/** «أطول منك، أقوى منك»: two tags on the frame, both red, the second landing after */
export const TallStrong: React.FC<{ t: number }> = ({ t }) => {
  const S = U.tall;
  const a = win(t, S.tall, S.tall + 0.25, S.out, S.out + 0.3);
  if (a <= 0.01) return null;
  const k1 = ease(t, S.tall, S.tall + 0.3, 0, 1, back);
  const k2 = ease(t, S.strong, S.strong + 0.3, 0, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 20 }}>
        {[
          ["أطول", k1],
          ["أقوى", k2],
        ].map(([s, k]) => (
          <div key={s as string} style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 60, color: C.bone, background: C.red, padding: "4px 28px", opacity: Math.min(1, (k as number) * 1.4), transform: `scale(${k as number})` }}>
            {s as string}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const a = ease(t, at, at + 0.14) * (1 - ease(t, at + 0.6, at + 0.85));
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

const PH_W = 600;
const PH_H = PH_W * (2532 / 1170);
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
 * The real screens: the map («ملاكمين قريبين منك», the pins ping), a session on «تنضم لجلسات»
 * with the join tap, the host sheet on «تستضيف», the five nearest on «بمستواك».
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.4) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const rise = ease(t, P.in, P.in + 0.6, 1, 0, Easing.out(Easing.cubic));
  const slide = (at: number, until?: number) => ease(t, at, at + 0.4, 0, 1, Easing.bezier(0.7, 0, 0.2, 1)) * (until === undefined ? 1 : 1 - ease(t, until - 0.45, until - 0.1, 0, 1, Easing.bezier(0.7, 0, 0.2, 1)));
  const sess = slide(P.session, P.host);
  const host = slide(P.host);
  const inv = slide(P.invites);
  const leave = ease(t, P.out - 0.4, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const left = (1080 - PH_W) / 2;
  const top = 560;
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left, top, width: PH_W, height: PH_H, transform: `translateY(${rise * 1200 + leave * 1300}px) rotate(${rise * 6 - leave * 4}deg)`, transformOrigin: "50% 0%", borderRadius: 66, border: "10px solid #111214", boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`, overflow: "hidden", background: "#000" }}>
        <Img src={staticFile("reel-v3/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${1 + 0.04 * ease(t, P.in + 0.4, P.session)})` }} />
        {PINS.map((p, i) => {
          const at = P.pins[i];
          const k = ease(t, at, at + 0.7);
          if (k <= 0 || k >= 1 || sess > 0.5) return null;
          return <div key={i} style={{ position: "absolute", left: p[0] * PH_W - 50, top: p[1] * PH_H - 50, width: 100, height: 100, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.5 + k * 1.4})`, opacity: 1 - k }} />;
        })}
        <Tap x={0.67 * PH_W} y={0.398 * PH_H} t={t} at={P.session} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - sess) * 105}%)` }}>
          <Img src={staticFile("reel-v3/ar_11-session.jpg")} style={{ width: "100%", height: "100%" }} />
          <Tap x={0.5 * PH_W} y={0.88 * PH_H} t={t} at={P.join} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - host) * 105}%)` }}>
          <Img src={staticFile("reel-remember/ui/ar_13-host.png")} style={{ width: "100%", height: "100%" }} />
          <Tap x={0.5 * PH_W} y={0.895 * PH_H} t={t} at={P.publish} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - inv) * 105}%)` }}>
          <Img src={staticFile("reel-v3/ar_17-host-invite.jpg")} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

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

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.endIn, U.endIn + 0.35) * (1 - ease(t, U.end - 0.3, U.end - 0.05));
  if (a <= 0.01) return null;
  const rule = ease(t, U.endIn + 0.15, U.endIn + 0.6, 0, 240);
  const line = ease(t, U.tagline, U.tagline + 0.35);
  const badges = ease(t, U.tagline + 0.35, U.tagline + 0.75);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.8) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow, whiteSpace: "nowrap" }}>من النادي للعالم الحقيقي</div>
      <div style={{ display: "flex", gap: 26, marginTop: 40, opacity: badges, transform: `translateY(${(1 - badges) * 16}px)` }}>
        <Img src={staticFile("app-store-badge.svg")} style={{ height: 76 }} />
        <Img src={staticFile("google-play-badge.svg")} style={{ height: 76 }} />
      </div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, marginTop: 28, direction: "rtl", opacity: ease(t, U.tagline + 0.7, U.tagline + 1.1) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the feet lit, the question over them */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 210 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${C.ia(0.94)} 0%, ${C.ia(0.8)} 34%, ${C.ia(0.3)} 55%, ${C.ia(0.05)} 72%, ${C.ia(0.6)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 60px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 136, lineHeight: 1.12, color: C.bone, textShadow: shadow }}>
        بتخسر
        <br />
        بسبب
        <br />
        <span style={{ color: C.red }}>رجليك</span>
      </div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "40px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.bone, marginTop: 36, opacity: 0.9 }}>ثلاث أخطاء بتشوفها عند المبتدئين</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 130, width: 240, opacity: 0.9 }} />
  </AbsoluteFill>
);

export { mono, clamp01 };
