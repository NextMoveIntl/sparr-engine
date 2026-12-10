import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { DE, POINTS, U, countAt } from "./timeline";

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
  if (c.hide || t < t0 - 0.05 || t > c.end + 0.01) return null;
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

/** word-synced captions. The first chunk is the hook, which frame 0 carries as its own type. */
export const Captions: React.FC<{ t: number }> = ({ t }) => (
  <>
    {CHUNKS.slice(1).map((c, i) => (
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
  const bump = 1 + 0.05 * clamp01(1 - Math.abs(t - 0.66) / 0.2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, color: C.bone, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", lineHeight: 1.1 }}>جابك</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.14, color: C.red, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", transform: `scale(${bump})` }}>ما بيوصل؟</div>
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

/* ------------------------------------------------- drawn on the body -- */

type P2 = [number, number];

/**
 * The line across the shoulders, drawn over the man from projected joints: a bar with a dot on
 * each joint, and a short arrow out of the middle of it showing where the chest points.
 */
export const ShoulderBar: React.FC<{ l: P2; r: P2; a: number; red: boolean; lead?: number }> = ({ l, r, a, red, lead = 0 }) => {
  if (a <= 0.01) return null;
  const col = red ? C.red : C.bone;
  const mx = (l[0] + r[0]) / 2;
  const my = (l[1] + r[1]) / 2;
  const dx = r[0] - l[0];
  const dy = r[1] - l[1];
  const n = Math.hypot(dx, dy) || 1;
  // the chest's normal on screen, toward the other man (screen-left)
  let nx = -dy / n;
  let ny = dx / n;
  if (nx > 0) {
    nx = -nx;
    ny = -ny;
  }
  const L = 92;
  const ex = mx + nx * L;
  const ey = my + ny * L;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: a }}>
      <line x1={l[0]} y1={l[1]} x2={r[0]} y2={r[1]} stroke={C.ink} strokeWidth={22} strokeLinecap="round" opacity={0.55} />
      <line x1={l[0]} y1={l[1]} x2={r[0]} y2={r[1]} stroke={col} strokeWidth={12} strokeLinecap="round" />
      <line x1={mx} y1={my} x2={ex} y2={ey} stroke={col} strokeWidth={8} />
      <path d={`M ${ex + nx * 26} ${ey + ny * 26} L ${ex - ny * 17} ${ey + nx * 17} L ${ex + ny * 17} ${ey - nx * 17} Z`} fill={col} />
      <circle cx={r[0]} cy={r[1]} r={13} fill={C.ink} stroke={col} strokeWidth={6} />
      <circle cx={l[0]} cy={l[1]} r={17 + 6 * lead} fill={lead > 0.5 ? C.bone : col} stroke={C.ink} strokeWidth={5} />
    </svg>
  );
};

/** a ring fixed where the shoulder was: the joint either stays inside it, or leaves it */
export const ShoulderPin: React.FC<{ home: P2; now: P2; a: number }> = ({ home, now, a }) => {
  if (a <= 0.01) return null;
  const d = Math.hypot(now[0] - home[0], now[1] - home[1]);
  const left = d > 30;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: a }}>
      <circle cx={home[0]} cy={home[1]} r={38} fill="none" stroke={left ? C.bone : C.red} strokeWidth={7} strokeDasharray={left ? "10 9" : undefined} />
      {left ? <line x1={home[0]} y1={home[1]} x2={now[0]} y2={now[1]} stroke={C.bone} strokeWidth={7} strokeDasharray="4 10" strokeLinecap="round" /> : null}
    </svg>
  );
};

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

/** a dimension bracket between two points on screen, with a word under it */
export const Bracket: React.FC<{ a: P2; b: P2; alpha: number; text?: string; t: number; at: number; dy?: number }> = ({ a, b, alpha, text, t, at, dy = 78 }) => {
  if (alpha <= 0.01) return null;
  const y = Math.max(a[1], b[1]) + dy;
  const pop = ease(t, at, at + 0.26, 1.4, 1, back);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: alpha }}>
        <path d={`M ${a[0]} ${y - 26} L ${a[0]} ${y} L ${b[0]} ${y} L ${b[0]} ${y - 26}`} fill="none" stroke={C.bone} strokeWidth={7} strokeLinejoin="miter" />
      </svg>
      {text ? (
        <div style={{ position: "absolute", left: (a[0] + b[0]) / 2, top: y + 54, transform: `translate(-50%, -50%) scale(${pop})`, opacity: alpha, fontFamily: ALEX, fontWeight: 900, fontSize: 64, color: C.bone, background: C.ra(0.9), border: `3px solid ${C.red}`, padding: "0 20px", direction: "rtl", whiteSpace: "nowrap", textShadow: shadow }}>{text}</div>
      ) : null}
    </>
  );
};

/** two chips that become one colour on the same frame: the hand and the foot, together */
export const SyncChips: React.FC<{ t: number; at: [number, number]; together: number; tOut: number }> = ({ t, at, together, tOut }) => {
  const a = win(t, at[0] - 0.05, at[0] + 0.15, tOut, tOut + 0.2);
  if (a <= 0.01) return null;
  const both = t >= together;
  const pop = both ? ease(t, together, together + 0.28, 1.28, 1, back) : 1;
  const chip = (label: string, k: number) => (
    <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 58, color: C.bone, background: both ? C.red : C.ia(0.72), border: `3px solid ${both ? C.red : C.bone}`, padding: "4px 28px", whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 30}px)`, textShadow: shadow }}>{label}</div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 250, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: both ? 0 : 20, transform: `scale(${pop})` }}>
        {chip("الإيد", ease(t, at[0], at[0] + 0.28, 0, 1, back))}
        <div style={{ width: both ? 44 : 0, height: 8, background: C.red }} />
        {chip("الرجل", ease(t, at[1], at[1] + 0.28, 0, 1, back))}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- Golovkin v Lemieux -- */

/** the man, named: a duotone portrait card with his name on its foot */
export const ProofCard: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DE.card, DE.card + 0.18, DE.cardOut, DE.cardOut + 0.25);
  if (a <= 0.01) return null;
  const s = ease(t, DE.card, DE.card + 0.34, 1.12, 1, Easing.out(Easing.exp));
  const name = ease(t, DE.name - 0.03, DE.name + 0.3, 0, 1, back);
  const W = 430;
  const H = 532;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ position: "relative", width: W, height: H, transform: `scale(${s}) rotate(-2deg)`, border: `5px solid ${C.bone}`, boxShadow: `0 24px 80px ${C.ia(0.8)}`, background: C.slate, overflow: "hidden" }}>
        <Img src={staticFile("reel-jab/p_golovkin.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.96)} 0%, ${C.ia(0.7)} 20%, transparent 42%)` }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 14, height: "100%", background: C.red }} />
      </div>
      <div style={{ marginTop: -74, fontFamily: ALEX, fontWeight: 900, fontSize: 72, color: C.bone, direction: "rtl", whiteSpace: "nowrap", textShadow: shadow, opacity: Math.min(1, name * 1.5), transform: `scale(${0.8 + 0.2 * name})`, position: "relative" }}>غينادي غولوفكين</div>
    </AbsoluteFill>
  );
};

/**
 * The tape as a counter: a blade that runs under a red index while the number climbs to ١٧٠,
 * then eight round boxes with the eighth left part-filled, then the bar of everything he landed.
 */
export const JabCount: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DE.countIn, DE.countIn + 0.2, DE.countOut, DE.countOut + 0.2);
  if (a <= 0.01) return null;
  const n = countAt(t);
  const done = n >= 170;
  const pop = done ? ease(t, DE.countTo, DE.countTo + 0.3, 1.35, 1, back) : 1;
  const PX = 16; // px per jab on the blade
  const off = n * PX;
  const ticks: React.ReactNode[] = [];
  for (let i = Math.max(0, n - 34); i <= Math.min(170, n + 34); i++) {
    const x = 540 + i * PX - off;
    const major = i % 10 === 0;
    ticks.push(<rect key={i} x={x - (major ? 2.5 : 1.5)} y={0} width={major ? 5 : 3} height={major ? 44 : i % 5 === 0 ? 30 : 18} fill={C.ink} />);
  }
  const rounds = ease(t, DE.roundsIn, DE.roundsIn + 0.2);
  const fill = ease(t, DE.roundsIn + 0.1, DE.roundsTo, 0, 7.5, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "rtl", background: done ? C.ra(0.92) : C.ia(0.74), border: `3px solid ${done ? C.red : C.ba(0.3)}`, padding: "2px 30px", transform: `scale(${pop})` }}>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 118, lineHeight: 1.08, color: C.bone, minWidth: 250, textAlign: "center", fontVariantNumeric: "tabular-nums", textShadow: shadow }}>{ar(n)}</span>
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 60, color: C.bone }}>جاب</span>
      </div>
      {/* the blade */}
      <div style={{ position: "relative", width: 1080, height: 92, marginTop: 14 }}>
        <svg width={1080} height={92} style={{ position: "absolute", inset: 0 }}>
          <rect x={90} y={0} width={900} height={88} fill="#ECE9DF" />
          <rect x={90} y={80} width={900} height={8} fill={C.red} />
          <clipPath id="blade">
            <rect x={90} y={0} width={900} height={88} />
          </clipPath>
          <g clipPath="url(#blade)">{ticks}</g>
          <rect x={90} y={0} width={900} height={88} fill="none" stroke={C.ink} strokeWidth={3} />
          <path d="M 540 96 L 524 60 L 556 60 Z" fill={C.red} />
          <rect x={537} y={-4} width={6} height={66} fill={C.red} />
        </svg>
      </div>
      {/* «بأقل من ثمان جولات»: seven rounds whole, the eighth not finished */}
      <div style={{ display: "flex", gap: 10, direction: "rtl", marginTop: 20, opacity: rounds }}>
        {Array.from({ length: 8 }, (_, i) => {
          const f = clamp01(fill - i);
          return (
            <div key={i} style={{ position: "relative", width: 86, height: 58, background: C.ia(0.74), border: `3px solid ${i === 7 ? C.red : C.ba(0.45)}`, overflow: "hidden" }}>
              <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${f * 100}%`, background: i === 7 ? C.red : C.bone }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 36, color: f > 0.5 ? C.ink : C.bone }}>{ar(i + 1)}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** everything he landed as one bar, a mark at the half, and the jab's share running past it */
export const HalfBar: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DE.barIn, DE.barIn + 0.2, DE.out, DE.out + 0.12);
  if (a <= 0.01) return null;
  const W = 860;
  const f = ease(t, DE.barFill, DE.barTag + 0.1, 0, 170 / 280, Easing.inOut(Easing.cubic));
  const over = f > 0.5;
  const tag = ease(t, DE.barTag, DE.barTag + 0.26, 0, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 50, color: C.bone, direction: "rtl", background: C.ia(0.7), padding: "2px 22px", whiteSpace: "nowrap", textShadow: shadow }}>ضرباته اللي وصلت</div>
      <div style={{ position: "relative", width: W, height: 84, marginTop: 104, background: C.ia(0.76), border: `3px solid ${C.bone}` }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${f * 100}%`, background: C.red }} />
        {/* the half */}
        <div style={{ position: "absolute", left: "50%", top: -26, bottom: -26, width: 6, marginLeft: -3, background: C.bone }} />
        <div style={{ position: "absolute", left: "50%", top: -78, transform: "translateX(-50%)", fontFamily: ALEX, fontWeight: 900, fontSize: 40, color: over ? C.ink : C.bone, background: over ? C.bone : C.ia(0.7), padding: "0 14px", direction: "rtl", whiteSpace: "nowrap" }}>النص</div>
        <div style={{ position: "absolute", right: 22, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 60, color: C.bone, direction: "rtl", opacity: Math.min(1, tag * 1.5), transform: `scale(${Math.max(0.001, tag)})`, transformOrigin: "100% 50%", textShadow: shadow }}>جاب</div>
      </div>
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
/** the join button on the session capture, source px (centre) */
const JOIN: [number, number] = [250, 2226];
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
 * Real screens (design source, shipped Arabic strings), in the order the voice names them: the
 * map and its sessions; one session and the tap on «انضم إلى الجلسة»; the «استضف جلسة» sheet;
 * the «ماذا» sheet scrolled to «الشدة: ما يتّفق عليه الجميع» and one level chosen.
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.35) * (1 - ease(t, P.out, P.out + 0.1));
  if (a <= 0.01) return null;
  const sl = Easing.bezier(0.7, 0, 0.2, 1);
  const rise = ease(t, P.in, P.in + 0.55, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.3, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const sess = ease(t, P.session, P.session + 0.4, 0, 1, sl);
  const sessScroll = ease(t, P.session + 0.15, P.joinTap - 0.12, 0, 470 * Z, sl);
  const host = ease(t, P.host, P.host + 0.4, 0, 1, sl);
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
          {PINS.map((p, i) => {
            const k = ease(t, P.pins[i], P.pins[i] + 0.7);
            if (k <= 0 || k >= 1) return null;
            return <div key={i} style={{ position: "absolute", left: p[0] * SC - 55, top: p[1] * SC - 55, width: 110, height: 110, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.4 + k * 1.3})`, opacity: 1 - k }} />;
          })}
        </div>
        <div style={{ ...full, top: -sessScroll, transform: `translateY(${(1 - sess) * (PH_H * 1.05 + sessScroll)}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-v3/ar_11-session.jpg")} style={img} />
          <Tap x={JOIN[0] * SC} y={JOIN[1] * SC} t={t} at={P.joinTap} />
        </div>
        <div style={{ ...full, top: -40 * Z, transform: `translateY(${(1 - host) * (PH_H * 1.05 + 40 * Z)}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-remember/ui/ar_13-host.png")} style={img} />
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

/** the Reels-tab cover: the measured jab above, the question under it (never on the two heads) */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 330 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.96)} 0%, ${C.ia(0.88)} 30%, ${C.ia(0.35)} 48%, ${C.ia(0.02)} 62%, ${C.ia(0.45)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 50px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 112, color: C.bone, textShadow: shadow, lineHeight: 1.1 }}>جابك</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 164, lineHeight: 1.14, color: C.red, textShadow: shadow, whiteSpace: "nowrap" }}>ما بيوصل؟</div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "22px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 48, color: C.bone, marginTop: 24, opacity: 0.95 }}>ثلاث أخطاء بالجاب</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", top: 150, width: 230, opacity: 0.9 }} />
  </AbsoluteFill>
);
