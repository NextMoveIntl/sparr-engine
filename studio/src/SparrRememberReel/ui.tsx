import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { K, MAP, SOUND } from "./timeline";
import { MAPDATA } from "./mapdata";

export const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);
const inkShadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const boneGlow = `0 2px 22px rgba(241,240,236,0.95), 0 0 2px rgba(241,240,236,1)`;

/* ------------------------------------------------------------- captions -- */

/**
 * Word by word on the voice, as in the last three reels. On ink the line sits low in bone;
 * on bone (the app pages) every line goes to the top band in ink, right-aligned, clear of
 * the corner map. Red words are the one idea of the line.
 */
const ChunkView: React.FC<{ c: Chunk; t: number; bone: boolean; corner: boolean }> = ({ c, t, bone, corner }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const top = bone || c.top;
  const size = top ? (c.big ? 104 : 74) : c.big ? 118 : c.words.length > 3 ? 84 : 94;
  const pad = top
    ? { justifyContent: "flex-start" as const, alignItems: "flex-end" as const, padding: `96px 70px 0 ${corner ? 300 : 70}px` }
    : { justifyContent: "flex-end" as const, alignItems: "center" as const, padding: `0 70px ${c.big ? 480 : 470}px` };
  return (
    <AbsoluteFill style={{ ...pad }}>
      <div
        style={{
          direction: "rtl",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: top ? "flex-start" : "center",
          columnGap: Math.round(size * 0.28),
          maxWidth: top ? 760 : 940,
          opacity: out,
          transform: `translateY(${(1 - out) * -12}px)`,
        }}
      >
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = c.big ? ease(t, w.t - 0.03, w.t + 0.16, 1.22, 1, Easing.out(Easing.back(2))) : 1;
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
                transform: `translateY(${(1 - p) * 16}px) scale(${(live && !c.big ? 1.04 : 1) * pop})`,
                filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                textShadow: bone ? boneGlow : inkShadow,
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

export const Captions: React.FC<{ t: number; bone: boolean; corner: boolean }> = ({ t, bone, corner }) => (
  <>
    {CHUNKS.map((c, i) => (
      <ChunkView key={i} c={c} t={t} bone={bone} corner={corner} />
    ))}
  </>
);

/* --------------------------------------------------------- the inset -- */

export const INSET = { w: 540, h: 960, left: 270, top: 250, rot: -4 };

/**
 * Frame 0: #13 itself, playing inside a phone-shaped inset on ink, slightly tilted — the
 * «remember this?» device. The footage inside is #13's own first seconds with its own
 * burned «نفس الأربع شباب», untouched.
 */
export const Inset: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, 0, 0.35);
  const settle = ease(t, 0, 0.7, 1, 0, Easing.out(Easing.cubic));
  const drift = t * 0.012;
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <div
        style={{
          position: "absolute",
          left: INSET.left,
          top: INSET.top,
          width: INSET.w,
          height: INSET.h,
          borderRadius: 54,
          border: "8px solid #141517",
          boxShadow: `0 50px 140px rgba(0,0,0,0.8), 0 0 0 2px #2A2B2E`,
          overflow: "hidden",
          background: "#000",
          opacity: a,
          transform: `translateY(${settle * 40}px) rotate(${INSET.rot - settle * 3}deg) scale(${1 + settle * 0.05 + drift})`,
          transformOrigin: "50% 60%",
        }}
      >
        <OffthreadVideo src={staticFile("reel-remember/clips/explain_open.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.9)} 0%, ${C.ia(0.55)} 24%, transparent 44%)` }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- brand on bone -- */

/** the mark on bone — identical to #13's own brand frame, the sibling has to match */
export const BrandPlate: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const u = t - t0;
  const markIn = ease(u, 0, 0.45);
  const creep = interpolate(u, [0, t1 - t0], [1, 1.045], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bone, justifyContent: "center", alignItems: "center" }}>
      <Img src={staticFile("reel-ar/mark_red.png")} style={{ width: 300, opacity: markIn, transform: `scale(${creep})` }} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the world -- */

type MapJson = { W: number; H: number; paths: Record<string, string>; pins: Record<string, [number, number][]>; hubs: [number, number][]; amman: [number, number]; order: string[] };
const M = MAPDATA as unknown as MapJson;
const BIG = 16;
/** when country i starts to fill, and how long it takes */
const countryStart = (i: number) => (i < BIG ? SOUND.pinsFrom + i * 0.15 : SOUND.pinsFrom + BIG * 0.15 + (i - BIG) * 0.03);
const countryDur = (n: number) => Math.min(1.0, 0.25 + n * 0.004);

export const WORLD_TOP = 300;
export const CORNER = { x: 40, y: 100, s: 0.2 };

/**
 * The dark map of the region, no labels. Pins populate country by country in the real
 * proportions (one pin per account with a known country, 2026-11-04 census), a counter runs
 * to «١٤٠٠+» on «لاعب», six hub pins drop on «ست أندية». On «أهم من الأرقام» the whole thing
 * is swept to the top-left corner and dimmed, and it stays there, planted, until «بتعرف وين
 * تلاقيهم» brings it back to full.
 */
export const World: React.FC<{ t: number; corner: boolean }> = ({ t, corner }) => {
  const sweep = ease(t, SOUND.sweep, SOUND.sweep + 0.5, 0, 1, Easing.inOut(Easing.cubic));
  const up = ease(t, SOUND.cornerUp, SOUND.cornerUp + 0.4);
  const dim = corner ? 0.3 + 0.7 * up : 1 - 0.7 * sweep;
  const s = 1 - (1 - CORNER.s) * sweep;
  const tx = CORNER.x * sweep;
  const ty = WORLD_TOP + (CORNER.y - WORLD_TOP) * sweep;
  const counter = ease(t, K.more, SOUND.counterLand, 0, 1400, Easing.out(Easing.cubic));
  const landed = t >= SOUND.counterLand;
  const plus = ease(t, SOUND.counterLand, SOUND.counterLand + 0.2);
  const cPop = ease(t, SOUND.counterLand, SOUND.counterLand + 0.25, 1.18, 1, Easing.out(Easing.back(2)));
  const cIn = ease(t, K.more - 0.1, K.more + 0.2);
  const labelIn = ease(t, K.players, K.players + 0.3);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: dim, pointerEvents: "none" }}>
      {/* a card behind the corner thumbnail so it reads on bone */}
      {sweep > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: tx - 10,
            top: ty - 10 - 60 * s,
            width: 1080 * s + 20,
            height: (M.H + 60) * s + 20,
            borderRadius: 18,
            background: C.ink,
            opacity: sweep,
            boxShadow: `0 10px 40px ${C.ia(0.35)}`,
          }}
        />
      ) : null}
      <div style={{ position: "absolute", left: tx, top: ty, width: 1080, height: M.H, transform: `scale(${s})`, transformOrigin: "0 0" }}>
        <svg width={1080} height={M.H} viewBox={`0 0 1080 ${M.H}`} style={{ position: "absolute", inset: 0 }}>
          {Object.entries(M.paths).map(([n, d]) => (
            <path key={n} d={d} fill="#161719" stroke={C.ba(0.16)} strokeWidth={1.2} strokeLinejoin="round" />
          ))}
          {M.order.map((n, ci) => {
            const pts = M.pins[n] ?? [];
            const st = countryStart(ci);
            const du = countryDur(pts.length);
            return pts.map((p, j) => {
              const at = st + (j / Math.max(1, pts.length)) * du;
              const k = ease(t, at, at + 0.22);
              if (k <= 0) return null;
              const pop = ease(t, at, at + 0.22, 2.2, 1, Easing.out(Easing.cubic));
              return <circle key={`${n}${j}`} cx={p[0]} cy={p[1]} r={3.1 * pop} fill={C.bone} opacity={0.72 * k} />;
            });
          })}
          {M.hubs.map((h, i) => {
            const at = SOUND.hubsAt[i];
            const k = ease(t, at, at + 0.3, 0, 1, Easing.out(Easing.back(1.8)));
            if (k <= 0) return null;
            const y = h[1] - (1 - k) * 60;
            const R = 15;
            return (
              <g key={i} transform={`translate(${h[0] + (i % 2 ? 1 : -1) * 6 * (i >> 1)},${y})`} opacity={Math.min(1, k * 1.5)}>
                <circle r={R * 1.9} fill={C.ra(0.28 * (1 - ease(t, at + 0.3, at + 0.9)))} />
                <rect x={-R} y={-R} width={R * 2} height={R * 2} rx={5} fill="#0D0D0E" stroke={C.bone} strokeWidth={2.2} />
                <polygon points={`${R},${R} ${R - 9},${R} ${R},${R - 9}`} fill={C.red} />
              </g>
            );
          })}
        </svg>
        {/* the counter, over the top of the map */}
        <div style={{ position: "absolute", left: 0, right: 0, top: -170, display: "flex", flexDirection: "column", alignItems: "center", opacity: cIn }}>
          <div style={{ direction: "rtl", display: "flex", alignItems: "baseline", gap: 10, transform: `scale(${cPop})` }}>
            <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1, color: landed ? C.red : C.bone, textShadow: inkShadow, fontVariantNumeric: "tabular-nums" }}>{ar(Math.round(counter))}</span>
            <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 110, lineHeight: 1, color: C.red, opacity: plus }}>+</span>
          </div>
          <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.steel, marginTop: 8, opacity: labelIn, direction: "rtl" }}>لاعب</div>
        </div>
      </div>
    </div>
  );
};

/** after the sweep: the frame is empty ink with one blue dot in the middle — you */
export const YouDot: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, SOUND.dotAt, SOUND.dotAt + 0.3);
  if (a <= 0.01) return null;
  const ring = ((t - SOUND.dotAt) % 1.1) / 1.1;
  return (
    <div style={{ position: "absolute", left: 540, top: 960, width: 0, height: 0, opacity: a }}>
      <div style={{ position: "absolute", left: -100, top: -100, width: 200, height: 200, borderRadius: 999, background: "rgba(43,99,232,0.22)" }} />
      <div style={{ position: "absolute", left: -100, top: -100, width: 200, height: 200, borderRadius: 999, border: "3px solid rgba(43,99,232,0.5)", transform: `scale(${0.4 + ring * 1.2})`, opacity: 1 - ring }} />
      <div style={{ position: "absolute", left: -34, top: -34, width: 68, height: 68, borderRadius: 999, background: "#2B63E8", border: "5px solid #fff", boxShadow: "0 6px 24px rgba(0,0,0,0.5)" }} />
    </div>
  );
};

/* -------------------------------------------------------------- pages -- */

export const PLATE = { w: 640, h: Math.round((640 * 2532) / 1170), left: 220, top: 330 };
export type View = { t: number; cx: number; cy: number; z: number; dur?: number; e?: (x: number) => number };

/** the camera over a capture: eased between crop rects, 8 frames by default */
export const viewAt = (keys: View[], t: number): { cx: number; cy: number; z: number } => {
  let cur = keys[0];
  let prev = keys[0];
  for (const k of keys) {
    if (t >= k.t) {
      prev = cur;
      cur = k;
    }
  }
  if (cur === keys[0] || t >= cur.t + (cur.dur ?? 0.27)) return { cx: cur.cx, cy: cur.cy, z: cur.z };
  const u = ease(t, cur.t, cur.t + (cur.dur ?? 0.27), 0, 1, cur.e ?? Easing.out(Easing.cubic));
  return { cx: prev.cx + (cur.cx - prev.cx) * u, cy: prev.cy + (cur.cy - prev.cy) * u, z: prev.z + (cur.z - prev.z) * u };
};

export type Proj = (fx: number, fy: number) => [number, number];

/**
 * One product page: the app's own capture on bone, in a plain rounded plate (no drawn phone
 * body — the chrome would have to match a real device). `view` is a camera over the capture:
 * centre in source fractions and a zoom over the full fit, clamped so the plate never shows
 * paper. Overlays are placed through `P`, so a ring lands on the real pixel it names.
 */
export const Page: React.FC<{
  src: string;
  view: { cx: number; cy: number; z: number };
  press?: number;
  sat?: number;
  slide?: number;
  children?: (P: Proj, scale: number) => React.ReactNode;
  behind?: React.ReactNode;
  bg?: string;
}> = ({ src, view, press = 0, sat = 1, slide = 0, children, behind, bg = C.bone }) => {
  const imgW = PLATE.w * view.z;
  const imgH = PLATE.h * view.z;
  let left = PLATE.w / 2 - view.cx * imgW;
  let top = PLATE.h / 2 - view.cy * imgH;
  left = Math.min(0, Math.max(PLATE.w - imgW, left));
  top = Math.min(0, Math.max(PLATE.h - imgH, top));
  const P: Proj = (fx, fy) => [PLATE.left + left + fx * imgW, PLATE.top + top + fy * imgH];
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      {behind}
      <div
        style={{
          position: "absolute",
          left: PLATE.left,
          top: PLATE.top,
          width: PLATE.w,
          height: PLATE.h,
          borderRadius: 38,
          overflow: "hidden",
          boxShadow: `0 34px 74px ${C.ia(0.3)}, 0 4px 14px ${C.ia(0.18)}`,
          border: `1px solid ${C.ia(0.1)}`,
          transform: `translateY(${slide * PLATE.h * 1.05}px) scale(${1 - press * 0.012})`,
          background: "#F1F0EC",
        }}
      >
        <Img
          src={staticFile(`reel-remember/ui/${src}`)}
          style={{ position: "absolute", left, top, width: imgW, height: imgH, maxWidth: "none", display: "block", filter: sat < 1 ? `saturate(${sat})` : undefined }}
        />
      </div>
      {children ? children(P, view.z) : null}
    </AbsoluteFill>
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
      <div style={{ position: "absolute", left: p[0], top: p[1], width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, background: "rgba(255,255,255,0.55)", border: "3px solid #fff", transform: `scale(${close * (1 - 0.15 * (1 - pulse))})`, opacity: a, boxShadow: "0 4px 20px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: p[0], top: p[1], width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${1 + pulse * 1.6})`, opacity: (1 - pulse) * a }} />
    </>
  );
};

/** a ping: a red ring that grows and fades on a pin */
export const Ping: React.FC<{ p: [number, number]; t: number; at: number; r?: number; color?: string }> = ({ p, t, at, r = 60, color = C.red }) => {
  const k = ease(t, at, at + 0.7, 0, 1, Easing.out(Easing.quad));
  if (k <= 0 || k >= 1) return null;
  return <div style={{ position: "absolute", left: p[0] - r, top: p[1] - r, width: r * 2, height: r * 2, borderRadius: 999, border: `4px solid ${color}`, transform: `scale(${0.3 + k * 1.5})`, opacity: 1 - k }} />;
};

/** a soft ring from the dot: «حواليك» */
export const Radius: React.FC<{ p: [number, number]; t: number; at: number; r: number }> = ({ p, t, at, r }) => {
  const k = ease(t, at, at + 0.6, 0, 1, Easing.out(Easing.cubic));
  const a = ease(t, at, at + 0.2) * (1 - ease(t, at + 1.6, at + 2.0));
  if (a <= 0.01) return null;
  const R = r * k;
  return <div style={{ position: "absolute", left: p[0] - R, top: p[1] - R, width: R * 2, height: R * 2, borderRadius: 999, border: `3px solid rgba(43,99,232,0.7)`, background: "rgba(43,99,232,0.08)", opacity: a }} />;
};

/** a box highlight on a row: the thing the word names */
export const Box: React.FC<{ p: [number, number]; w: number; h: number; t: number; at: number; hold?: number }> = ({ p, w, h, t, at, hold = 0.9 }) => {
  const a = ease(t, at, at + 0.12) * (1 - ease(t, at + hold, at + hold + 0.2));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.25, 1.12, 1, Easing.out(Easing.back(2)));
  return <div style={{ position: "absolute", left: p[0] - w / 2, top: p[1] - h / 2, width: w, height: h, borderRadius: 16, border: `4px solid ${C.red}`, opacity: a, transform: `scale(${s})` }} />;
};

/** «+ استضف» glowing: a red halo that breathes, and a tiny arrow from the dot */
export const HostGlow: React.FC<{ P: Proj; z: number; t: number }> = ({ P, z, t }) => {
  const a = ease(t, SOUND.glow, SOUND.glow + 0.3) * (1 - ease(t, K.make, K.make + 0.15));
  if (a <= 0.01) return null;
  const [bx, by] = P(MAP.host[0], MAP.host[1]);
  const [dx, dy] = P(MAP.dot[0], MAP.dot[1]);
  const br = 0.85 + 0.15 * Math.sin((t - SOUND.glow) * 9);
  const w = 165 * z;
  const h = 62 * z;
  const draw = ease(t, SOUND.glow + 0.25, SOUND.glow + 0.7);
  const ex = dx + (bx + w * 0.45 - dx) * draw;
  const ey = dy + (by - h * 0.55 - dy) * draw;
  return (
    <>
      <div style={{ position: "absolute", left: bx - w / 2, top: by - h / 2, width: w, height: h, borderRadius: 999, boxShadow: `0 0 ${36 * br}px ${12 * br}px ${C.ra(0.55)}`, opacity: a }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920}>
        <line x1={dx} y1={dy} x2={ex} y2={ey} stroke={C.red} strokeWidth={4} strokeDasharray="10 9" opacity={a * draw} strokeLinecap="round" />
        {draw > 0.95 ? <polygon points={`${ex},${ey} ${ex + 16},${ey - 6} ${ex + 8},${ey + 12}`} fill={C.red} opacity={a} /> : null}
      </svg>
    </>
  );
};

/* ------------------------------------------------- your chip, the joins -- */

export const JOINERS = ["ليث حداد", "كريم ناصر", "رامي صالح"];

/** your session on the map, in the app's own chip style, red: «سبارينغ مسائي · 19:30» */
export const YourChip: React.FC<{ P: Proj; z: number; t: number }> = ({ P, z, t }) => {
  const a = ease(t, K.rest, K.rest + 0.25, 0, 1, Easing.out(Easing.back(2)));
  if (a <= 0.01) return null;
  const [x, y] = P(MAP.dot[0], MAP.dot[1]);
  const n = SOUND.joins.filter((j) => t >= j).length;
  const bump = SOUND.joins.reduce((m, j) => Math.max(m, ease(t, j, j + 0.2, 1.25, 1, Easing.out(Easing.back(2)))), 1);
  const fs = 24 * z;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y - 70 * z,
        transform: `translate(-50%, -50%) scale(${a})`,
        direction: "rtl",
        display: "flex",
        alignItems: "center",
        gap: 8 * z,
        padding: `${7 * z}px ${16 * z}px`,
        borderRadius: 999,
        background: C.red,
        color: "#fff",
        fontFamily: ALEX,
        fontWeight: 800,
        fontSize: fs,
        whiteSpace: "nowrap",
        boxShadow: `0 ${6 * z}px ${18 * z}px rgba(0,0,0,0.35)`,
      }}
    >
      <span>سبارينغ مسائي · <bdi>19:30</bdi></span>
      {n > 0 ? (
        <span style={{ background: "#fff", color: C.red, borderRadius: 999, minWidth: fs * 1.5, height: fs * 1.5, display: "flex", alignItems: "center", justifyContent: "center", fontSize: fs * 0.9, transform: `scale(${bump})` }}>{ar(n)}</span>
      ) : null}
      <div style={{ position: "absolute", left: "50%", bottom: -9 * z, width: 0, height: 0, borderLeft: `${9 * z}px solid transparent`, borderRight: `${9 * z}px solid transparent`, borderTop: `${10 * z}px solid ${C.red}`, transform: "translateX(-50%)" }} />
    </div>
  );
};

/** three dots travel from three chips to your chip: «يلاقوك» */
export const Seekers: React.FC<{ P: Proj; t: number }> = ({ P, t }) => {
  const from = [MAP.chips[1], MAP.chips[3], MAP.chips[4]];
  const [tx, ty] = P(MAP.dot[0], MAP.dot[1]);
  return (
    <>
      {from.map((f, i) => {
        const at = SOUND.seeks[i];
        const k = ease(t, at, at + 0.5, 0, 1, Easing.inOut(Easing.cubic));
        const a = ease(t, at, at + 0.1) * (1 - ease(t, at + 0.5, at + 0.6));
        if (a <= 0.01) return null;
        const [fx, fy] = P(f[0], f[1]);
        const x = fx + (tx - fx) * k;
        const y = fy + (ty - fy) * k - Math.sin(k * Math.PI) * 40;
        return <div key={i} style={{ position: "absolute", left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: 999, background: C.ink, border: "3px solid #fff", boxShadow: "0 3px 10px rgba(0,0,0,0.4)", opacity: a }} />;
      })}
    </>
  );
};

/** three joins stacked as notifications at the top of the plate: «وينضمّوا» */
export const JoinStack: React.FC<{ t: number }> = ({ t }) => (
  <>
    {JOINERS.map((name, i) => {
      const at = SOUND.joins[i];
      const a = ease(t, at, at + 0.25) * (1 - ease(t, K.so - 0.25, K.so - 0.05));
      if (a <= 0.01) return null;
      const y = PLATE.top + 150 + i * 96;
      const rise = ease(t, at, at + 0.3, 30, 0, Easing.out(Easing.cubic));
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: PLATE.left + 24,
            top: y + rise,
            width: PLATE.w - 48,
            height: 84,
            borderRadius: 22,
            background: "rgba(255,255,255,0.97)",
            boxShadow: `0 10px 30px ${C.ia(0.25)}`,
            display: "flex",
            alignItems: "center",
            direction: "rtl",
            gap: 16,
            padding: "0 18px",
            opacity: a,
          }}
        >
          <div style={{ width: 52, height: 52, borderRadius: 999, background: C.ink, color: C.bone, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 26 }}>{name[0]}</div>
          <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 30, color: C.ink }}>
            {name} <span style={{ fontWeight: 400, color: C.steel }}>انضم إلى جلستك</span>
          </div>
        </div>
      );
    })}
  </>
);

/* ------------------------------------------------------------ footage -- */

/** one graded live clip, full bleed, #13's own scrim on every shot */
export const Footage: React.FC<{ src: string; t0: number; t: number; drift?: [number, number]; len?: number; startFrom?: number }> = ({ src, t0, t, drift = [1, 1.06], len = 4, startFrom = 0 }) => {
  const u = t - t0;
  const base = interpolate(u, [0, len], drift, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const punch = ease(u, 0, 0.27, 1.035, 1);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${base * punch})` }}>
        <Sequence from={Math.round(t0 * 30)} layout="none">
          <OffthreadVideo src={staticFile(`reel-remember/clips/${src}.mp4`)} startFrom={startFrom} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.9)} 0%, ${C.ia(0.68)} 22%, ${C.ia(0.12)} 52%, transparent 72%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.45)} 0%, transparent 24%)` }} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the share frame -- */

export const SPLIT = { top: 880, strip: 160 };
const PIN_A = 330;
const PIN_B = 750;

/**
 * Two men, two bags, two rooms, slow. A thin map strip between them with two pins: on
 * «دقائق» it reads «٤ دقائق»; on «ما بتعرفوا بعض» the dashed line between them is drawn and
 * stops short, a «؟» in the gap; on «عملنا» it connects, both pins go red, and the halves
 * open on the pair in one ring.
 */
export const Split: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const u0 = K.because;
  const from = cover ? 0 : Math.round(u0 * 30);
  const sfA = cover ? 95 : 0;
  const sfB = cover ? 120 : 0;
  const open = cover ? 0 : ease(t, SOUND.connect, SOUND.connect + 0.35, 0, 1, Easing.in(Easing.cubic));
  const mins = cover ? 1 : ease(t, SOUND.minutes, SOUND.minutes + 0.25, 0, 1, Easing.out(Easing.back(2)));
  const line = cover ? 0 : ease(t, SOUND.gap, SOUND.gap + 0.45, 0, 0.6, Easing.out(Easing.cubic)) + ease(t, SOUND.connect, SOUND.connect + 0.25, 0, 0.4, Easing.out(Easing.cubic));
  const q = cover ? 0 : win(t, SOUND.gap + 0.4, SOUND.gap + 0.55, SOUND.connect, SOUND.connect + 0.1);
  const red = cover ? 0 : ease(t, SOUND.connect + 0.1, SOUND.connect + 0.25);
  const y0 = SPLIT.top + SPLIT.strip / 2;
  const inA = ease(t - u0, 0, 0.27, 1.035, 1);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: SPLIT.top, overflow: "hidden", transform: `translateY(${-open * (SPLIT.top + 40)}px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${inA})` }}>
          <Sequence from={from} layout="none">
            <OffthreadVideo src={staticFile("reel-remember/clips/07_bagA.mp4")} startFrom={sfA} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%" }} />
          </Sequence>
        </div>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${C.ia(0.5)} 0%, transparent 30%, transparent 70%, ${C.ia(0.75)} 100%)` }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: SPLIT.top + SPLIT.strip, width: 1080, height: 1920 - SPLIT.top - SPLIT.strip, overflow: "hidden", transform: `translateY(${open * (1920 - SPLIT.top)}px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${inA})` }}>
          <Sequence from={from} layout="none">
            <OffthreadVideo src={staticFile("reel-remember/clips/08_bagB.mp4")} startFrom={sfB} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 12%" }} />
          </Sequence>
        </div>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.6)} 30%, transparent 55%, ${C.ia(0.55)} 100%)` }} />
      </div>
      {/* the strip */}
      <div style={{ position: "absolute", left: 0, top: SPLIT.top, width: 1080, height: SPLIT.strip, background: C.ink, opacity: 1 - open }}>
        <svg width={1080} height={SPLIT.strip} style={{ position: "absolute", inset: 0 }}>
          <line x1={0} y1={SPLIT.strip / 2} x2={1080} y2={SPLIT.strip / 2} stroke={C.ba(0.08)} strokeWidth={1} />
          {line > 0.01 ? <line x1={PIN_A} y1={SPLIT.strip / 2} x2={PIN_A + (PIN_B - PIN_A) * line} y2={SPLIT.strip / 2} stroke={red > 0.5 ? C.red : C.bone} strokeWidth={5} strokeDasharray={red > 0.5 ? undefined : "14 12"} strokeLinecap="round" /> : null}
          {[PIN_A, PIN_B].map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={SPLIT.strip / 2} r={30} fill={red > 0.5 ? C.ra(0.3) : C.ba(0.12)} />
              <circle cx={x} cy={SPLIT.strip / 2} r={14} fill={red > 0.5 ? C.red : C.bone} stroke={C.ink} strokeWidth={3} />
            </g>
          ))}
        </svg>
        <div style={{ position: "absolute", left: (PIN_A + PIN_B) / 2, top: SPLIT.strip / 2 - 40, transform: `translate(-50%, -50%) scale(${mins})`, opacity: mins, fontFamily: ALEX, fontWeight: 900, fontSize: 46, color: red > 0.5 ? C.red : C.bone, direction: "rtl", whiteSpace: "nowrap", background: C.ink, padding: "0 14px" }}>
          ٤ دقائق
        </div>
        {q > 0.01 ? (
          <div style={{ position: "absolute", left: PIN_A + (PIN_B - PIN_A) * 0.78, top: SPLIT.strip / 2, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * q})`, opacity: q, fontFamily: ALEX, fontWeight: 900, fontSize: 64, color: C.red, lineHeight: 1, background: C.ink, padding: "0 10px" }}>
            ؟
          </div>
        ) : null}
      </div>
      <span style={{ display: "none" }}>{y0}</span>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- the wordmark -- */

/** the name lands on the word, over whatever is there */
export const WordmarkHit: React.FC<{ t: number; at: number; out: number; dim?: number }> = ({ t, at, out, dim = 0.72 }) => {
  const a = ease(t, at, at + 0.14) * (1 - ease(t, out, out + 0.25));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.42, 1.18, 1, Easing.out(Easing.exp));
  const rule = ease(t, at + 0.1, at + 0.47, 0, 300);
  const flash = ease(t, at, at + 0.07, 0.5, 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(dim) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 620, transform: `scale(${s})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 34 }} />
      {flash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- the end -- */

/**
 * «من فايترز إلى فايترز»: the wordmark lands on «Sparr», his line on «From fighters», then
 * the one ask (the two store badges) and the share line under it in steel. The card sits
 * inside the same tilted phone shape frame 0 opened on, so the loop closes on the shape.
 */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const at = K.sparr4;
  const a = ease(t, at, at + 0.2);
  const s = ease(t, at, at + 0.45, 1.14, 1, Easing.out(Easing.exp));
  const rule = ease(t, at + 0.15, at + 0.55, 0, 240);
  const line = ease(t, K.from, K.from + 0.35);
  const badges = ease(t, K.fighters + 0.3, K.fighters + 0.7);
  const share = ease(t, K.to + 0.3, K.to + 0.8);
  const frame = ease(t, K.from, K.from + 0.8);
  const flash = ease(t, at, at + 0.07, 0.5, 0);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, opacity: a }}>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(0.035)} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)` }} />
      <div
        style={{
          position: "absolute",
          left: INSET.left,
          top: INSET.top,
          width: INSET.w,
          height: INSET.h,
          borderRadius: 54,
          border: `8px solid #141517`,
          boxShadow: `0 50px 140px rgba(0,0,0,0.8), 0 0 0 2px #2A2B2E`,
          opacity: frame,
          transform: `rotate(${INSET.rot}deg) scale(${0.96 + 0.04 * frame})`,
          transformOrigin: "50% 60%",
          background: C.graphite,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200 }}>
        <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 440, transform: `scale(${s})` }} />
        <div style={{ width: rule, height: 6, background: C.red, marginTop: 32 }} />
        <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 54, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: inkShadow }}>
          من فايترز إلى فايترز
        </div>
        <div style={{ display: "flex", gap: 22, marginTop: 44, opacity: badges, alignItems: "center" }}>
          <Img src={staticFile("app-store-badge.svg")} style={{ height: 66 }} />
          <Img src={staticFile("google-play-badge.svg")} style={{ height: 66 }} />
        </div>
        <div style={{ fontFamily: ALEX, fontWeight: 400, fontSize: 34, color: C.steel, marginTop: 34, direction: "rtl", opacity: share, textAlign: "center", maxWidth: 760, lineHeight: 1.4 }}>
          ابعته لشريك التمرين اللي بتستناه
        </div>
      </AbsoluteFill>
      {flash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the share frame, «على بعد دقائق منك» over it — not the wordmark */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 330 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.94)} 0%, ${C.ia(0.72)} 26%, ${C.ia(0.35)} 42%, transparent 60%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 60px" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 142, lineHeight: 1.12, color: C.bone, textShadow: inkShadow }}>
        على بُعد
        <br />
        <span style={{ color: C.red }}>دقائق منك</span>
      </div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "36px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.bone, marginTop: 34, opacity: 0.92 }}>بس لسه ما بتعرفوا بعض</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 150, width: 250, opacity: 0.9 }} />
  </AbsoluteFill>
);
