import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { DC, DD, DF, MINI, POINTS, RING, TOLL, T_, U, roundAt } from "./timeline";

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

export const Stamp: React.FC<{ x: number; y: number; t: number; at: number; text: string; red?: boolean; hold?: number; size?: number; rot?: number; latin?: boolean }> = ({ x, y, t, at, text, red = false, hold = 0.8, size = 54, rot = -4, latin = false }) => {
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
        letterSpacing: latin ? 2 : 0,
        color: C.bone,
        border: `3px solid ${red ? C.red : C.bone}`,
        padding: "2px 18px",
        direction: latin ? "ltr" : "rtl",
        background: red ? C.ra(0.82) : C.ia(0.5),
        whiteSpace: "nowrap",
        textShadow: shadow,
      }}
    >
      {text}
    </div>
  );
};

/** a wrong thing: a struck label with a red cross through it */
export const Wrong: React.FC<{ t: number; at: number; hold: number; text: string; y?: number; dim?: boolean }> = ({ t, at, hold, text, y = 400, dim = false }) => {
  const a = ease(t, at, at + 0.1) * (1 - ease(t, at + hold, at + hold + 0.25));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.24, 1.35, 1, back);
  const strike = ease(t, at + 0.08, at + 0.3);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a * (dim ? 0.8 : 1) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "rtl", transform: `scale(${s})` }}>
        <div style={{ position: "relative", fontFamily: ALEX, fontWeight: 900, fontSize: 58, color: C.bone, background: C.ia(0.7), border: `3px solid ${C.red}`, padding: "2px 22px", whiteSpace: "nowrap", textShadow: shadow }}>
          {text}
          <div style={{ position: "absolute", right: -6, top: "50%", height: 8, marginTop: -4, width: `calc(${strike * 100}% + ${strike * 12}px)`, background: C.red }} />
        </div>
        <svg width={76} height={76} viewBox="0 0 84 84">
          <rect x={0} y={0} width={84} height={84} fill={C.red} />
          <path d="M22 22 L62 62 M62 22 L22 62" stroke={C.bone} strokeWidth={11} strokeLinecap="square" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- the hook -- */

/**
 * Frame 0 carries the short hook Musab was given, whole and lit: the VO's first sentence is long,
 * so the question has to be READ before it is heard. «داخل عليك» takes one pulse when it is said.
 */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const H = U.hook;
  const a = 1 - ease(t, H.out, H.out + 0.3);
  if (a <= 0.01) return null;
  const bump = 1 + 0.06 * clamp01(1 - Math.abs(t - H.pulse - 0.12) / 0.2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 78, color: C.bone, direction: "rtl", textShadow: shadow, background: C.ia(0.5), padding: "2px 26px", whiteSpace: "nowrap" }}>خصمك بضلّ</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 148, lineHeight: 1.12, color: C.red, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap", marginTop: 4, transform: `scale(${bump})` }}>داخل عليك؟</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the tracker -- */

/**
 * The three things. They arrive as three empty boxes on «ثلاث شغلات»; each one opens with its
 * name when it is reached and keeps its number when it is done.
 */
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DC.three - 0.05, DC.three + 0.2, T_.TF - 0.35, T_.TF - 0.1);
  if (a <= 0.01) return null;
  const cur = POINTS.filter((p) => t >= p.at).length - 1;
  const arrive = ease(t, DC.three, DC.three + 0.5, 0, 1, Easing.out(Easing.cubic));
  const big = 1 + 0.75 * (1 - ease(t, DC.three + 0.7, DC.three + 1.2, 0, 1, Easing.inOut(Easing.cubic)));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 12, transform: `translateY(${(big - 1) * 150}px) scale(${big})`, transformOrigin: "50% 0%" }}>
        {POINTS.map((p, i) => {
          const k = ease(t, DC.three + i * 0.12, DC.three + i * 0.12 + 0.28, 0, 1, back) * arrive;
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

/* -------------------------------------------------------- chips in a row -- */

export const Chips: React.FC<{ t: number; at: number[]; items: string[]; tOut: number; y?: number; red?: boolean; lead?: string }> = ({ t, at, items, tOut, y = 240, red = false, lead }) => {
  const a = win(t, at[0] - 0.05, at[0] + 0.2, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: y, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 14, alignItems: "center" }}>
        {lead ? <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 44, color: C.bone, background: C.ia(0.6), padding: "4px 16px", whiteSpace: "nowrap", textShadow: shadow }}>{lead}</div> : null}
        {items.map((s, i) => {
          const k = ease(t, at[i], at[i] + 0.3, 0, 1, back);
          const live = i === at.filter((x) => t >= x).length - 1;
          return (
            <div key={s} style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 54, color: live ? (red ? C.bone : C.ink) : C.bone, background: live ? (red ? C.red : C.bone) : C.ia(0.72), border: `3px solid ${live ? (red ? C.red : C.bone) : C.ba(0.25)}`, padding: "6px 26px", whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 30}px) scale(${0.8 + 0.2 * k})` }}>
              {s}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the little ring -- */

type V2 = [number, number];
/** how far a ray from p along d runs before it meets the ropes */
const toRopes = (p: V2, d: V2) => {
  let s = 1e9;
  for (const [pp, dd] of [
    [p[0], d[0]],
    [p[1], d[1]],
  ]) {
    if (Math.abs(dd) < 1e-6) continue;
    const k = ((dd > 0 ? RING : -RING) - pp) / dd;
    if (k > 0) s = Math.min(s, k);
  }
  return s;
};

/**
 * The ring from above, live from the two men's feet: where he is, where you are, the line he is
 * walking (red while you are standing on it), your last steps as a trail, and how much canvas is
 * left behind your back.
 */
export const MiniRing: React.FC<{ t: number; hero: V2; rival: V2; rivalFacing: number; trail: V2[]; showBack?: boolean }> = ({ t, hero, rival, rivalFacing, trail, showBack = true }) => {
  let a = 0;
  for (const [i, o] of MINI) a = Math.max(a, win(t, i, i + 0.3, o, o + 0.25));
  if (a <= 0.01) return null;
  const S = 212;
  const P = 16;
  const mx = (x: number) => P + ((x + RING) / (RING * 2)) * (S - P * 2);
  const mz = (z: number) => P + ((z + RING) / (RING * 2)) * (S - P * 2);
  const dir: V2 = [Math.sin(rivalFacing), Math.cos(rivalFacing)];
  const run = toRopes(rival, dir);
  const end: V2 = [rival[0] + dir[0] * run, rival[1] + dir[1] * run];
  // are you standing on his line?
  const rx = hero[0] - rival[0];
  const rz = hero[1] - rival[1];
  const along = rx * dir[0] + rz * dir[1];
  const cross = Math.abs(rx * dir[1] - rz * dir[0]);
  const on = along > 0 && cross < 0.38;
  const dn = Math.hypot(rx, rz) || 1;
  const behind = Math.max(0, toRopes(hero, [rx / dn, rz / dn]) - 0.22);
  const danger = showBack && on && behind < 0.55;
  const pulse = danger ? 0.65 + 0.35 * Math.sin(t * 22) : 1;
  return (
    <div style={{ position: "absolute", left: 44, top: 262, width: S, opacity: a, transform: `translateX(${(1 - a) * -30}px)` }}>
      <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
        <rect x={1} y={1} width={S - 2} height={S - 2} fill="rgba(13,13,14,0.72)" stroke={danger ? C.red : "rgba(228,227,222,0.28)"} strokeWidth={2} />
        <rect x={P} y={P} width={S - P * 2} height={S - P * 2} fill="rgba(228,227,222,0.05)" stroke="rgba(228,227,222,0.75)" strokeWidth={2.5} />
        <line x1={mx(rival[0])} y1={mz(rival[1])} x2={mx(end[0])} y2={mz(end[1])} stroke={C.red} strokeWidth={20} strokeOpacity={on ? 0.5 * pulse : 0.2} />
        <line x1={mx(rival[0])} y1={mz(rival[1])} x2={mx(end[0])} y2={mz(end[1])} stroke={C.red} strokeWidth={3} strokeOpacity={on ? 1 : 0.5} strokeDasharray={on ? undefined : "7 6"} />
        {trail.map((p, i) => (
          <circle key={i} cx={mx(p[0])} cy={mz(p[1])} r={2.6} fill={C.bone} opacity={0.6 * (1 - i / trail.length)} />
        ))}
        <circle cx={mx(rival[0])} cy={mz(rival[1])} r={10} fill="#2F3236" stroke={C.bone} strokeWidth={2.5} />
        <circle cx={mx(hero[0])} cy={mz(hero[1])} r={10} fill={C.bone} stroke={C.red} strokeWidth={on ? 4.5 : 0} />
        {!on ? <circle cx={mx(hero[0])} cy={mz(hero[1])} r={16} fill="none" stroke={C.bone} strokeWidth={2} opacity={0.7} /> : null}
      </svg>
      {showBack ? (
        <div style={{ marginTop: 8, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, direction: "rtl", whiteSpace: "nowrap", background: danger ? C.red : C.ia(0.72), padding: "4px 0 6px", border: `2px solid ${danger ? C.red : "rgba(228,227,222,0.28)"}` }}>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 22, color: danger ? C.bone : C.steel, whiteSpace: "nowrap" }}>ورا ظهرك</span>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 38, lineHeight: 1, color: C.bone, fontVariantNumeric: "tabular-nums" }}>{ar(behind.toFixed(1)).replace(".", "٫")}</span>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 24, color: danger ? C.bone : C.steel }}>م</span>
        </div>
      ) : null}
    </div>
  );
};

/* -------------------------------------------------------------- the toll -- */

/** every step he takes, and what it cost him: the two numbers move together */
export const Toll: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DD.hudIn, DD.hudIn + 0.25, DD.hudOut, DD.hudOut + 0.3);
  if (a <= 0.01) return null;
  const steps = TOLL.filter((x) => t >= x.step).length;
  const paid = TOLL.filter((x) => t >= x.land).length;
  const lastS = Math.max(-9, ...TOLL.filter((x) => t >= x.step).map((x) => x.step));
  const lastP = Math.max(-9, ...TOLL.filter((x) => t >= x.land).map((x) => x.land));
  const cell = (label: string, n: number, since: number, red: boolean) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, direction: "rtl", background: red ? C.ra(0.88) : C.ia(0.72), border: `3px solid ${red ? C.red : C.ba(0.3)}`, padding: "6px 22px" }}>
      <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 38, color: C.bone, whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 76, lineHeight: 1, color: C.bone, minWidth: 56, textAlign: "center", transform: `scale(${ease(since, 0, 0.26, 1.5, 1, back)})`, textShadow: shadow, fontVariantNumeric: "tabular-nums" }}>{ar(n)}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 240, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl" }}>
        {cell("خطواته", steps, t - lastS, false)}
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 60, color: C.bone, textShadow: shadow }}>=</span>
        {cell("دفع", paid, t - lastP, true)}
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------- Mayweather v Hatton -- */

const Portrait: React.FC<{ file: string; size?: number; ring?: string }> = ({ file, size = 170, ring = C.red }) => (
  <div style={{ width: size, height: size, borderRadius: size, overflow: "hidden", border: `5px solid ${ring}`, boxShadow: `0 10px 40px ${C.ia(0.7)}`, flex: "none", background: C.slate }}>
    <Img src={staticFile(`reel-press/${file}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);

/** the fight, named: the two faces, the two names, the year */
export const FightCard: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DF.card, DF.card + 0.2, DF.cardOut, DF.cardOut + 0.3);
  if (a <= 0.01) return null;
  const A = ease(t, DF.nameA - 0.05, DF.nameA + 0.3, 0, 1, back);
  const B = ease(t, DF.nameB - 0.05, DF.nameB + 0.3, 0, 1, back);
  const Y = ease(t, DF.year, DF.year + 0.3, 0, 1, back);
  const side = (file: string, name: string, k: number, ring: string) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: Math.min(1, k * 1.5), transform: `scale(${0.7 + 0.3 * k})`, width: 330 }}>
      <Portrait file={file} size={190} ring={ring} />
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 52, color: C.bone, background: C.ia(0.7), padding: "2px 20px", whiteSpace: "nowrap", textShadow: shadow, direction: "rtl" }}>{name}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", direction: "ltr", gap: 6 }}>
        {side("p_hatton.jpg", "ريكي هاتون", B, C.steel)}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 170 }}>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 60, color: C.red, opacity: Math.min(A, 1), textShadow: shadow }}>ضد</div>
          <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 50, color: C.ink, background: C.bone, padding: "0 14px", transform: `scale(${Y})`, opacity: Math.min(1, Y * 1.5) }}>2007</div>
        </div>
        {side("p_floyd.jpg", "فلويد مايويذر", A, C.red)}
      </div>
    </AbsoluteFill>
  );
};

/** the rounds going by under Hatton's feet; the tenth stays, and turns red */
export const RoundCounter: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DF.roundsIn, DF.roundsIn + 0.25, T_.TG - 0.25, T_.TG - 0.05);
  if (a <= 0.01) return null;
  const r = roundAt(t);
  const ten = r >= 10;
  const pop = ten ? ease(t, DF.ten, DF.ten + 0.32, 1.6, 1, back) : 1;
  const tko = ease(t, DF.tko, DF.tko + 0.28, 0, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, direction: "rtl", background: ten ? C.ra(0.9) : C.ia(0.7), border: `3px solid ${ten ? C.red : C.ba(0.3)}`, padding: "4px 28px", transform: `scale(${pop})` }}>
          <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 50, color: C.bone }}>الجولة</span>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.05, color: C.bone, minWidth: 120, textAlign: "center", fontVariantNumeric: "tabular-nums", textShadow: shadow }}>{ar(r)}</span>
        </div>
        {tko > 0.01 ? <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 84, letterSpacing: 3, color: C.ink, background: C.bone, padding: "6px 24px", transform: `scale(${tko}) rotate(-3deg)`, direction: "ltr" }}>TKO</div> : null}
      </div>
      {/* ten pips: the fight as he fought it */}
      <div style={{ display: "flex", gap: 8, direction: "rtl", marginTop: 14 }}>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} style={{ width: 44, height: 10, background: i < r ? (i === 9 ? C.red : C.bone) : C.ia(0.7), border: `1px solid ${C.ba(0.3)}` }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- the places -- */

export const Place: React.FC<{ t: number; tIn: number; tOut: number; title: string; red?: boolean }> = ({ t, tIn, tOut, title, red = false }) => {
  const a = win(t, tIn, tIn + 0.18, tOut, tOut + 0.3);
  if (a <= 0.01) return null;
  const s = ease(t, tIn, tIn + 0.3, 1.25, 1, back);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 120, lineHeight: 1.05, color: C.bone, direction: "rtl", transform: `scale(${s})`, textShadow: shadow, background: red ? C.ra(0.82) : C.ia(0.6), border: `4px solid ${red ? C.red : C.bone}`, padding: "4px 28px", whiteSpace: "nowrap" }}>{title}</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.sparr, U.sparr + 0.14) * (1 - ease(t, U.sparr + 0.5, U.sparr + 0.72));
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
 * Real screens (design source, shipped Arabic strings): the map with its sessions, a fighter 0.6 km
 * away on «لاعب قريب منك», then the «ماذا» sheet scrolled to «الشدة: ما يتّفق عليه الجميع» and one
 * level chosen on «مستوى السبارينغ».
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.35) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const sl = Easing.bezier(0.7, 0, 0.2, 1);
  const rise = ease(t, P.in, P.in + 0.55, 1, 0, Easing.out(Easing.cubic));
  const leave = ease(t, P.out - 0.4, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const prof = ease(t, P.profile, P.profile + 0.4, 0, 1, sl);
  const what = ease(t, P.what, P.what + 0.4, 0, 1, sl);
  const scroll = ease(t, P.scroll + 0.25, P.scroll + 0.75, 60, 470, sl);
  const picked = t >= P.tap;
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
        <div style={{ ...full, top: -scroll, transform: `translateY(${(1 - what) * (PH_H * 1.05 + scroll)}px)`, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("reel-press/ui/ar_14-what_l0.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: picked ? 0 : 1 }} />
          <Img src={staticFile("reel-press/ui/ar_14-what_l2.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: picked ? 1 : 0 }} />
          <Tap x={(SRC_W - 138) * SC} y={HARD_Y * SC} t={t} at={P.tap} />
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

/** the Reels-tab cover: your back on the ropes, the question over it */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 290 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.96)} 0%, ${C.ia(0.86)} 30%, ${C.ia(0.3)} 50%, ${C.ia(0.05)} 68%, ${C.ia(0.5)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 50px", position: "relative" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 84, color: C.bone, textShadow: shadow, marginBottom: 2 }}>خصمك بضلّ</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 160, lineHeight: 1.12, color: C.red, textShadow: shadow, whiteSpace: "nowrap" }}>داخل عليك؟</div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "30px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 46, color: C.bone, marginTop: 30, opacity: 0.94 }}>مش أقوى منك. إنت عم تلعب لعبته.</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 130, width: 240, opacity: 0.9 }} />
  </AbsoluteFill>
);
