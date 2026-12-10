import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import * as T from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const BACK = Easing.out(Easing.back(2.2));
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const ltr: React.CSSProperties = { direction: "ltr", unicodeBidi: "isolate", display: "inline-block" };

/* ------------------------------------------------------------- captions -- */

const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 124 : c.words.length > 3 ? 84 : 94;
  const pad = c.top ? { justifyContent: "flex-start" as const, padding: "236px 70px 0" } : { justifyContent: "flex-end" as const, padding: `0 70px ${c.big ? 540 : 520}px` };
  return (
    <AbsoluteFill style={{ alignItems: "center", ...pad }}>
      <div style={{ direction: "rtl", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: Math.round(size * 0.28), maxWidth: 940, opacity: out, transform: `translateY(${(1 - out) * -12}px)` }}>
        {c.words.map((w, i) => {
          const p = w.t < 0.1 ? 1 : ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = c.big && w.t >= 0.1 ? ease(t, w.t - 0.03, w.t + 0.16, 1.25, 1, Easing.out(Easing.back(2))) : 1;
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

/**
 * Frame 0 is the hook, whole: both lines are on the frame before a word is said, and each word
 * lights as the voice reaches it.
 */
const HOOK_END = 2.6;
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const out = 1 - ease(t, HOOK_END - 0.18, HOOK_END - 0.04, 0, 1, Easing.in(Easing.quad));
  if (out <= 0.01) return null;
  const lines = CHUNKS.filter((c) => c.words[0].t < HOOK_END);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", padding: "0 60px 500px", opacity: out }}>
      {lines.map((c, li) => (
        <div key={li} style={{ direction: "rtl", display: "flex", justifyContent: "center", columnGap: 34, whiteSpace: "nowrap" }}>
          {c.words.map((w, i) => {
            const on = ease(t, w.t - 0.03, w.t + 0.1);
            const pop = w.t < 0.1 ? 1 : 1 + 0.12 * Math.exp(-Math.pow((t - w.t - 0.06) / 0.07, 2));
            return (
              <span key={i} style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 128, lineHeight: 1.2, color: w.hot ? C.red : C.bone, opacity: w.t < 0.1 ? 1 : 0.5 + 0.5 * on, display: "inline-block", transform: `scale(${pop})`, textShadow: shadow }}>
                {w.w}
              </span>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ t: number }> = ({ t }) => (
  <>
    {CHUNKS.filter((c) => c.words[0].t >= HOOK_END).map((c, i) => (
      <ChunkView key={i} c={c} t={t} />
    ))}
  </>
);

/* ------------------------------------------------------------ the clock -- */

const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
/** hours since today 00:00 → 24h time; the minutes run in fives while it turns */
export const hhmm = (h: number, still: boolean) => {
  const d = ((h % 24) + 24) % 24;
  const hh = still ? Math.round(d) % 24 : Math.floor(d);
  const mm = still ? 0 : Math.floor(((d % 1) * 60) / 5) * 5;
  return `${two(hh)}:${two(mm)}`;
};
const dayLabel = (h: number) => (h >= 24 ? "بكرا" : h >= 20 ? "الليلة" : "اليوم");

const H0 = 6;
const H1 = 44.5;
const TRACK_W = 800;
/** time runs right to left, the way the line is read */
const xOf = (h: number) => TRACK_W - ((h - H0) / (H1 - H0)) * TRACK_W;

const Moon: React.FC<{ k: number }> = ({ k }) => (
  <svg width={46} height={46} viewBox="0 0 46 46" style={{ display: "block" }}>
    {/* sun */}
    <g opacity={k} transform="translate(23 23)">
      <circle r={9} fill={C.bone} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line key={i} x1={0} y1={-14} x2={0} y2={-19} stroke={C.bone} strokeWidth={3} strokeLinecap="round" transform={`rotate(${i * 45})`} />
      ))}
    </g>
    {/* moon */}
    <path d="M30 6a17 17 0 1 0 10 28A14 14 0 0 1 30 6z" fill={C.bone} opacity={1 - k} />
  </svg>
);

/**
 * The reel's one device: what time it is. `track` opens the two-day line under it, with the
 * session on it, the moment it was posted, and the gap between the two.
 */
export const ClockHUD: React.FC<{ t: number; a: number; track: number }> = ({ t, a, track }) => {
  if (a <= 0.01) return null;
  const h = T.clockAt(t);
  const sp = T.clockSpeed(t);
  const still = Math.abs(sp) < 0.4;
  const back = sp < -1;
  const day = T.dayAt(h);
  // the gap: posted → session
  const lateA = T.win(t, T.PIN.late - 0.05, T.PIN.late + 0.2, T.PIN.lateOff - 0.05, T.PIN.lateOff + 0.2);
  const nightA = T.ss(T.PIN.night - 0.05, T.PIN.night + 0.2, t);
  const lateLbl = T.win(t, T.U.bar.lateIn, T.U.bar.lateIn + 0.25, T.U.bar.lateOut, T.U.bar.lateOut + 0.2);
  const nightLbl = T.win(t, T.U.bar.nightIn, T.U.bar.nightIn + 0.3, T.U.bar.nightOut, T.U.bar.nightOut + 0.3);
  const nightFill = ease(t, T.PIN.night + 0.1, T.PIN.night + 0.9, 0, 1, Easing.inOut(Easing.cubic));
  const pulse = 1 + 0.25 * Math.exp(-Math.pow((t - T.K.time - 0.1) / 0.18, 2));
  const xs = xOf(T.SESSION_H);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 176, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            direction: "rtl",
            padding: "10px 30px 10px 34px",
            background: back ? C.red : C.ia(0.78),
            border: `2px solid ${back ? C.red : C.ba(0.22)}`,
            boxShadow: back ? `0 0 44px ${C.ra(0.6)}` : `0 8px 40px ${C.ia(0.6)}`,
          }}
        >
          <Moon k={day} />
          <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 50, color: C.bone, lineHeight: 1.2 }}>{dayLabel(h)}</span>
          <span style={{ fontFamily: mono, fontWeight: 500, fontSize: 70, color: C.bone, ...ltr, letterSpacing: "0.01em", lineHeight: 1, minWidth: 218, textAlign: "center", filter: !still ? "blur(0.8px)" : undefined }}>
            {hhmm(h, still)}
          </span>
          {back ? (
            <svg width={50} height={40} viewBox="0 0 50 40">
              <path d="M24 4L4 20l20 16zM46 4L26 20l20 16z" fill={C.bone} />
            </svg>
          ) : null}
        </div>
      </div>

      {track > 0.01 ? (
        <div style={{ position: "absolute", left: (1080 - TRACK_W) / 2, top: 318, width: TRACK_W, height: 150, opacity: track }}>
          {/* the two days */}
          <div style={{ position: "absolute", left: 0, top: 20, width: TRACK_W, height: 6, background: C.ba(0.22) }} />
          <div style={{ position: "absolute", left: xOf(24) - 1, top: 8, width: 3, height: 30, background: C.ba(0.5) }} />
          <div style={{ position: "absolute", left: xOf(24) + 14, top: 40, fontFamily: ALEX, fontWeight: 700, fontSize: 26, color: C.steel, direction: "rtl" }}>اليوم</div>
          <div style={{ position: "absolute", right: TRACK_W - xOf(24) + 14, top: 40, fontFamily: ALEX, fontWeight: 700, fontSize: 26, color: C.steel, direction: "rtl" }}>بكرا</div>
          {/* the gap that was given */}
          {lateA > 0.01 ? <div style={{ position: "absolute", left: xs, top: 14, width: (xOf(T.LATE_H) - xs) * lateA, height: 18, background: C.red, transform: `scaleY(${pulse})` }} /> : null}
          {nightA > 0.01 ? <div style={{ position: "absolute", left: xOf(T.NIGHT_H) - (xOf(T.NIGHT_H) - xs) * nightFill, top: 14, width: (xOf(T.NIGHT_H) - xs) * nightFill, height: 18, background: C.red, opacity: nightA }} /> : null}
          {/* the session: tomorrow 19:00 */}
          <div style={{ position: "absolute", left: xs - 4, top: 0, width: 8, height: 46, background: C.red }} />
          <div style={{ position: "absolute", left: xs - 8, top: 52, fontFamily: ALEX, fontWeight: 800, fontSize: 28, color: C.bone, whiteSpace: "nowrap", direction: "rtl" }}>
            السيشن <span style={{ fontFamily: mono, fontWeight: 500, ...ltr }}>19:00</span>
          </div>
          {/* when it was posted */}
          {lateA > 0.01 ? <div style={{ position: "absolute", left: xOf(T.LATE_H) - 3, top: 4, width: 6, height: 38, background: C.bone, opacity: lateA }} /> : null}
          {nightA > 0.01 ? <div style={{ position: "absolute", left: xOf(T.NIGHT_H) - 3, top: 4, width: 6, height: 38, background: C.bone, opacity: nightA }} /> : null}
          {/* now */}
          <div style={{ position: "absolute", left: xOf(Math.min(H1 - 0.4, Math.max(H0 + 0.4, h))) - 13, top: 10, width: 26, height: 26, borderRadius: 99, background: C.bone, boxShadow: `0 0 22px ${C.ba(0.8)}` }} />
          {/* what the gap is */}
          {lateLbl > 0.01 ? (
            <div style={{ position: "absolute", left: xOf(T.LATE_H) + 26, top: 100, opacity: lateLbl, transform: `scale(${(0.85 + 0.15 * lateLbl) * pulse})`, transformOrigin: "0% 50%", fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: C.bone, background: C.red, padding: "4px 18px", direction: "rtl", whiteSpace: "nowrap" }}>
              قبلها بساعتين
            </div>
          ) : null}
          {nightLbl > 0.01 ? (
            <div style={{ position: "absolute", left: xOf(T.NIGHT_H) - 170, top: 100, opacity: nightLbl, transform: `translateX(-50%) scale(${0.85 + 0.15 * nightLbl})`, fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: C.ink, background: C.bone, padding: "4px 18px", direction: "rtl", whiteSpace: "nowrap" }}>
              <span style={{ fontFamily: mono, fontWeight: 500, ...ltr }}>22</span> ساعة قبلها
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- small marks -- */

export const Tag: React.FC<{ x: number; y: number; text: string; a: number; red?: boolean; size?: number; solid?: boolean }> = ({ x, y, text, a, red = false, size = 40, solid = false }) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * a})`,
        opacity: Math.min(1, a),
        fontFamily: ALEX,
        fontWeight: 700,
        fontSize: size,
        color: solid ? C.ink : C.bone,
        direction: "rtl",
        whiteSpace: "nowrap",
        padding: "6px 16px",
        background: red ? C.red : solid ? C.bone : C.ia(0.74),
        borderRight: red || solid ? "none" : `4px solid ${C.red}`,
      }}
    >
      {text}
    </div>
  );

/** a small bubble over a light, with a tail */
export const Bubble: React.FC<{ x: number; y: number; a: number; children: React.ReactNode; red?: boolean }> = ({ x, y, a, children, red = false }) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x, top: y - 26, transform: `translate(-50%, -100%) scale(${ease(a, 0, 1, 0.5, 1, BACK)})`, transformOrigin: "50% 100%", opacity: Math.min(1, a * 1.5) }}>
      <div style={{ position: "relative", background: red ? C.red : C.bone, color: red ? C.bone : C.ink, padding: "4px 14px 6px", fontFamily: ALEX, fontWeight: 800, fontSize: 32, direction: "rtl", whiteSpace: "nowrap", boxShadow: `0 6px 24px ${C.ia(0.6)}` }}>
        {children}
        <div style={{ position: "absolute", left: "50%", bottom: -11, marginLeft: -9, width: 0, height: 0, borderLeft: "9px solid transparent", borderRight: "9px solid transparent", borderTop: `12px solid ${red ? C.red : C.bone}` }} />
      </div>
    </div>
  );

/**
 * The session and how many are in. Zero is red and hollow; five is solid bone.
 * It sits over the man's head in the gym and over the pin in the city: the same thing.
 */
export const SessionChip: React.FC<{ x: number; y: number; a: number; n: number; popAt?: number; t: number; label?: string }> = ({ x, y, a, n, popAt = -9, t, label = "انضمّوا" }) => {
  if (a <= 0.01) return null;
  const full = n >= 5;
  const pop = 1 + 0.35 * Math.exp(-Math.pow((t - popAt - 0.08) / 0.12, 2));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) translateY(${(1 - a) * 12}px) scale(${(0.9 + 0.1 * a) * pop})`, transformOrigin: "50% 100%", opacity: a }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          direction: "rtl",
          padding: "8px 20px 8px 22px",
          background: full ? C.bone : C.ia(0.8),
          border: `3px solid ${full ? C.bone : n === 0 ? C.red : C.ba(0.5)}`,
          boxShadow: full ? `0 0 50px ${C.ba(0.5)}` : n === 0 ? `0 0 30px ${C.ra(0.45)}` : "none",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: full ? C.ink : C.bone }}>{label}</span>
        <span style={{ fontFamily: mono, fontWeight: 500, fontSize: 56, lineHeight: 1, color: full ? C.ink : n === 0 ? "#FF4D63" : C.bone, ...ltr }}>
          {n}/5
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------- the question -- */

/**
 * «إنت لو بدك تتمرن بكرا، بتقرر قبلها بساعتين؟ ولا بتكون مرتّب من قبل؟» as the two answers.
 * The viewer answers in his head; «بالضبط» picks the one he picked.
 */
export const Poll: React.FC<{ t: number }> = ({ t }) => {
  const P = T.U.poll;
  const a = ease(t, P.in, P.in + 0.3) * (1 - ease(t, P.out - 0.15, P.out));
  if (a <= 0.01) return null;
  const pick = ease(t, P.pick, P.pick + 0.12);
  const pickPop = 1 + 0.07 * Math.exp(-Math.pow((t - P.pick - 0.1) / 0.14, 2));
  const opt = (text: string, at: number, chosen: boolean) => {
    const p = ease(t, at - 0.05, at + 0.3, 0, 1, BACK);
    const on = chosen ? pick : 0;
    return (
      <div
        style={{
          height: 150,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 44px",
          direction: "rtl",
          border: `4px solid ${on > 0.5 ? C.red : C.ba(0.42)}`,
          background: on > 0.5 ? C.red : C.ia(0.55),
          opacity: Math.min(1, p * 1.4) * (chosen ? 1 : 1 - 0.68 * pick),
          transform: `translateY(${(1 - p) * 40}px) scale(${chosen ? pickPop : 1 - 0.03 * pick})`,
          boxShadow: on > 0.5 ? `0 0 70px ${C.ra(0.55)}` : "none",
        }}
      >
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 68, color: C.bone, whiteSpace: "nowrap" }}>{text}</span>
        <div style={{ width: 62, height: 62, borderRadius: 99, border: `4px solid ${on > 0.5 ? C.bone : C.ba(0.5)}`, background: on > 0.5 ? C.bone : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {on > 0.5 ? (
            <svg width={38} height={38} viewBox="0 0 24 24">
              <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={C.red} strokeWidth={3.6} />
            </svg>
          ) : null}
        </div>
      </div>
    );
  };
  const tw = (w: string, at: number, red = false) => {
    const p = ease(t, at - 0.03, at + 0.12);
    return (
      <span style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 14}px)`, color: red ? C.red : C.bone, marginLeft: 22 }}>{w}</span>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.5) }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 400, transform: `translateY(${(1 - ease(t, P.in, P.in + 0.45)) * 50}px)` }}>
        <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.steel, direction: "rtl", marginBottom: 6, opacity: ease(t, P.in + 0.05, P.in + 0.3) }}>سؤال</div>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 92, lineHeight: 1.2, direction: "rtl", textShadow: shadow, marginBottom: 46 }}>
          {tw("إنت", 4.56)}
          {tw("لو", 4.92)}
          {tw("بدك", 5.04)}
          <br />
          {tw("تتمرن", 5.28)}
          {tw("بكرا،", 5.74, true)}
          <br />
          {tw("بتقرّر", 6.4)}
          {tw("متى؟", 6.55)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {opt("قبلها بساعتين", 6.78, false)}
          {opt("مرتّب من قبل", 8.5, true)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ the phone -- */

const PH_W = 600;
const PH_H = PH_W * (2532 / 1170);
const SHEET = "#FBFAF7";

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

/** which day the «متى» row says: 0 اليوم, 1 غداً, 2 بعد غد. Fractions are mid-roll. */
const DAYS = ["اليوم", "غداً", "بعد غد"];

/**
 * The real host sheet (design source render, Sparr 3 Arabic). Only the «متى» value is redrawn,
 * so the day can change in front of the viewer.
 */
const HostSheet: React.FC<{ day: number; hot: number }> = ({ day, hot }) => {
  const k = PH_W / 1170;
  const i0 = Math.floor(day);
  const f = day - i0;
  const word = (i: number, off: number, op: number) => (
    <span key={i} style={{ position: "absolute", right: 0, top: 0, transform: `translateY(${off}px)`, opacity: op, whiteSpace: "nowrap", color: i > 0 ? C.red : "#0D0D0E" }}>{DAYS[Math.min(2, i)]}</span>
  );
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Img src={staticFile("reel-remember/ui/ar_13-host.png")} style={{ width: "100%", height: "100%" }} />
      {/* the «متى» value */}
      <div style={{ position: "absolute", left: 300 * k, top: 1040 * k, width: 615 * k, height: 78 * k, background: SHEET }} />
      <div style={{ position: "absolute", right: (1170 - 908) * k, top: 1046 * k, height: 66 * k, width: 600 * k, direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 47 * k, lineHeight: `${66 * k}px`, color: "#0D0D0E", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 0, top: 0, width: 150 * k, height: "100%" }}>
          {word(i0, -f * 34 * k * 2, 1 - f)}
          {f > 0.001 ? word(i0 + 1, (1 - f) * 34 * k * 2, f) : null}
        </div>
        <span style={{ position: "absolute", right: (day > 1.5 ? 196 : day > 0.5 ? 118 : 142) * k, top: 0, fontFamily: ALEX, fontWeight: 700, ...ltr, whiteSpace: "nowrap" }}>19:00 – 20:30</span>
      </div>
      {/* the conflict line names another hour; it is not this story's */}
      <div style={{ position: "absolute", left: 300 * k, top: 1935 * k, width: 830 * k, height: 86 * k, background: SHEET }} />
      {/* the row, lit */}
      {hot > 0.01 ? <div style={{ position: "absolute", left: 62 * k, top: 958 * k, width: 1046 * k, height: 200 * k, border: `${5 * k * 2}px solid ${C.red}`, opacity: hot, boxShadow: `0 0 ${40 * k}px ${C.ra(0.5)}` }} /> : null}
    </div>
  );
};

const Frame: React.FC<{ y: number; rot: number; children: React.ReactNode; top?: number; scale?: number }> = ({ y, rot, children, top = 470, scale = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: (1080 - PH_W) / 2,
      top,
      width: PH_W,
      height: PH_H,
      transform: `translateY(${y}px) rotate(${rot}deg) scale(${scale})`,
      transformOrigin: "50% 0%",
      borderRadius: 66,
      border: "10px solid #111214",
      boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 0 2px #2A2B2E`,
      overflow: "hidden",
      background: "#000",
    }}
  >
    {children}
  </div>
);

/** «لبكرا، أو حتى لبعد بكرا»: the «متى» row of the real host sheet, and the day turning on it */
export const PhoneRow: React.FC<{ t: number }> = ({ t }) => {
  const P = T.U.phone1;
  const a = ease(t, P.in, P.in + 0.25) * (1 - ease(t, P.out, P.out + 0.15));
  if (a <= 0.01) return null;
  const rise = ease(t, P.in, P.in + 0.34, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.22, P.out + 0.12, 0, 1, Easing.in(Easing.cubic));
  const roll = (at: number) => ease(t, at - 0.02, at + 0.22, 0, 1, Easing.inOut(Easing.cubic));
  const day = roll(P.row) + roll(P.row2) - roll(P.back);
  const hot = ease(t, P.row - 0.2, P.row - 0.05);
  // the lens closes on the row
  const z = ease(t, P.in + 0.05, P.in + 0.4, 1.2, 1.5, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <Frame y={rise * 1200 + leave * 1500} rot={rise * 6 - leave * 4} top={420} scale={1.2}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: "100% 41.8%" }}>
          <HostSheet day={day} hot={hot} />
        </div>
      </Frame>
    </AbsoluteFill>
  );
};

/** «بتقدر تنزّل سيشن وتوصل لمقاتلين»: map → استضف → the sheet → انشر → the nearest five → sent */
export const PhoneApp: React.FC<{ t: number }> = ({ t }) => {
  const P = T.U.phone2;
  const a = ease(t, P.in, P.in + 0.35) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const rise = ease(t, P.in, P.in + 0.55, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.35, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const slide = (at: number) => ease(t, at, at + 0.38, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const host = slide(P.host + 0.06);
  const inv = slide(P.invites);
  const sent = ease(t, P.send + 0.03, P.send + 0.2);
  const sentPop = ease(t, P.send + 0.03, P.send + 0.35, 0.7, 1, BACK);
  const k = PH_W / 1170;
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <Frame y={rise * 1200 + leave * 1300} rot={rise * 6 - leave * 4} top={500}>
        <Img src={staticFile("reel-v3/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${1 + 0.04 * ease(t, P.in + 0.3, P.host)})` }} />
        <Tap x={0.205 * (PH_W - 20)} y={0.793 * (PH_H - 20)} t={t} at={P.host} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - host) * 105}%)` }}>
          <HostSheet day={1} hot={0} />
          <Tap x={0.5 * (PH_W - 20)} y={0.895 * (PH_H - 20)} t={t} at={P.publish} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - inv) * 105}%)` }}>
          <Img src={staticFile("reel-v3/ar_17-host-invite.jpg")} style={{ width: "100%", height: "100%" }} />
          {/* the published line, on this story's day */}
          <div style={{ position: "absolute", left: 250 * k, top: 405 * k, width: 700 * k, height: 62 * k, background: "#F1F0EC" }} />
          <div style={{ position: "absolute", right: (1170 - 1050) * k, top: 405 * k, height: 62 * k, lineHeight: `${62 * k}px`, direction: "rtl", fontFamily: ALEX, fontWeight: 400, fontSize: 37 * k, color: "#5E5F63", whiteSpace: "nowrap" }}>
            سبارينغ مسائي · غداً <span style={ltr}>19:00</span> · أطلس
          </div>
          <div style={{ position: "absolute", left: "5%", right: "5%", top: "85.8%", height: "6.2%", borderRadius: 20, background: "#0D0D0E", opacity: sent, transform: `scale(${sentPop})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, direction: "rtl" }}>
            <svg width={34} height={34} viewBox="0 0 24 24">
              <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#fff" strokeWidth={3} />
            </svg>
            <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 32, color: "#fff" }}>أُرسلت لأقرب ٥</span>
          </div>
          <Tap x={0.5 * (PH_W - 20)} y={0.888 * (PH_H - 20)} t={t} at={P.send} />
        </div>
      </Frame>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const W = T.U.wordmark;
  const a = ease(t, W.in, W.in + 0.12) * (1 - ease(t, W.out - 0.2, W.out));
  if (a <= 0.01) return null;
  const s = ease(t, W.in, W.in + 0.4, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, W.in + 0.1, W.in + 0.45, 0, 300);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.72) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 620, transform: `scale(${s})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
    </AbsoluteFill>
  );
};

export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, T.U.phone2.in + 0.2, T.U.phone2.in + 0.6) * (1 - ease(t, T.U.phone2.out, T.U.phone2.out + 0.3));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 92, opacity: a * 0.85 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 170 }} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the end card -- */

/** the campaign's line under the full room, the mark, where to go */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const e = T.U.endIn;
  const a = ease(t, e, e + 0.35);
  if (a <= 0.01) return null;
  const rule = ease(t, e + 0.3, e + 0.75, 0, 200);
  const w = (word: string, at: number, red = false) => {
    const p = ease(t, at, at + 0.3, 0, 1, BACK);
    return <span style={{ display: "inline-block", marginLeft: 26, color: red ? C.red : C.bone, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 30}px) scale(${0.8 + 0.2 * p})` }}>{word}</span>;
  };
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${C.ia(0.88)} 0%, ${C.ia(0.72)} 38%, ${C.ia(0.3)} 62%, ${C.ia(0.75)} 100%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", direction: "rtl" }}>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 138, lineHeight: 1.16, textShadow: shadow, whiteSpace: "nowrap", marginRight: -26 }}>
          {w("نزّلها", e + 0.1)}
          {w("من", e + 0.22)}
          <br />
          {w("الليلة.", e + 0.36, true)}
        </div>
        <div style={{ width: rule, height: 7, background: C.red, margin: "34px auto 0" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 410, display: "flex", flexDirection: "column", alignItems: "center", opacity: ease(t, e + 0.55, e + 0.9) }}>
        <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 360 }} />
        <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, marginTop: 20, direction: "rtl" }}>الرابط بالبايو</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/**
 * The grid cover, in the family of «أعدنا بناء سبار من الصفر» and «٣ معلومات عن كفوف الملاكمة»:
 * one object (the city at night, one red pin, five lines walking to it), the line in Alexandria
 * Black with one red word, a short red rule. Everything that matters sits inside the 3:4 crop.
 */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${C.ia(0.94)} 0%, ${C.ia(0.88)} 38%, ${C.ia(0.25)} 57%, ${C.ia(0.08)} 74%, ${C.ia(0.8)} 100%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 372, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 176, lineHeight: 1.12, color: C.bone }}>
        نزّلها من
        <br />
        <span style={{ color: C.red }}>الليلة.</span>
      </div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 52, color: C.bone, opacity: 0.94, marginTop: 26 }}>نزّلت سيشن وما حدا إجا؟</div>
      <div style={{ width: 200, height: 8, background: C.red, margin: "34px auto 0" }} />
    </div>
  </AbsoluteFill>
);
