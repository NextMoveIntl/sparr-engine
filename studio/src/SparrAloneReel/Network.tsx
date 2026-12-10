import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";

/**
 * THE DEVICE — reel #15's one new thing (§11: one, never two).
 *
 * A thousand dots on ink. Abstract on purpose: a drawn map picks a country and a
 * pan-Arab audience argues with the one it didn't pick. The same field is used in
 * four modes so the viewer reads it as ONE idea developing, not four graphics:
 *
 *   empty  — you, a sonar ping, and nothing inside its range     "تلاقيها فاضية"
 *   math   — 1000 scattered → 0 sessions; 10 pulled close → a gym "الحسبة"
 *   map    — the empty frame again, on "يعني الخريطة", before the turn
 *   chain  — one send lights one neighbour, then his, then theirs "منطقتك"
 *
 * Dot sizes are divided by the camera scale, so a push reads as a camera moving
 * over a field rather than the dots swelling.
 */

const ip = (f: number, i: number[], o: number[], easing?: (t: number) => number) =>
  interpolate(f, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

export const toAr = (n: number | string) =>
  String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

const COLS = 25;
const ROWS = 40;
const X0 = 60;
const Y0 = 560;
const CW = 960 / COLS;
const RH = 1100 / ROWS;
export const CX = 540;
export const CY = 1110;

type P = { x: number; y: number };
type Dot = P & { d: number };

// Jittered grid, not uniform random: every dot keeps its own space, which is
// the whole point of act 1 — a thousand people, nobody near anybody.
export const DOTS: Dot[] = Array.from({ length: COLS * ROWS }, (_, i) => {
  const c = i % COLS;
  const r = Math.floor(i / COLS);
  return {
    x: X0 + (c + 0.5) * CW + (random(`nx${i}`) - 0.5) * CW * 0.8,
    y: Y0 + (r + 0.5) * RH + (random(`ny${i}`) - 0.5) * RH * 0.8,
    d: random(`nd${i}`),
  };
});

const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

const nearest = (x: number, y: number, skip: Set<number>) => {
  let best = -1;
  let bd = Infinity;
  DOTS.forEach((p, i) => {
    if (skip.has(i)) return;
    const dd = Math.hypot(p.x - x, p.y - y);
    if (dd < bd) {
      bd = dd;
      best = i;
    }
  });
  return best;
};

// ---- the ten: taken from all over the field, so they visibly TRAVEL ----------
const TEN: number[] = (() => {
  const used = new Set<number>();
  return Array.from({ length: 10 }, (_, k) => {
    const a = (k * Math.PI * 2) / 10 + 0.3;
    const i = nearest(CX + Math.cos(a) * 390, CY + Math.sin(a) * 470, used);
    used.add(i);
    return i;
  });
})();
const TEN_SET = new Set(TEN);
// Golden-angle spiral: tight, organic, never a perfect ring.
const TEN_TARGET: P[] = TEN.map((_, k) => {
  const r = 40 * Math.sqrt(k + 0.5);
  const a = k * 2.39996;
  return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r };
});
const TEN_PAIRS: [number, number][] = [];
for (let a = 0; a < 10; a++) for (let b = a + 1; b < 10; b++) TEN_PAIRS.push([a, b]);

// ---- the chain: one send each for three generations, then two each ----------
// Generation start frames are cut to the read: gen 1 on "هو مقاتل جديد", gen 2 on
// "وهو يبعت لغيره", gen 3 on "وغيره", and from there it accelerates.
const GEN_AT = [0, 4, 50, 88, 108, 120, 129, 136, 142, 147, 151, 155, 158];
const drawLen = (g: number) => (g <= 3 ? 10 : 6);
const REGION = 360;

type Link = { from: number; to: number; gen: number; at: number };
const CHAIN = (() => {
  const start = nearest(CX, CY, new Set());
  const lit = new Set([start]);
  const litAt = new Map<number, number>([[start, 0]]);
  const links: Link[] = [];
  let frontier = [start];
  for (let g = 1; g < GEN_AT.length; g++) {
    const next: number[] = [];
    const fan = g <= 3 ? 1 : 2;
    for (const u of frontier) {
      const cands = DOTS.map((p, i) => ({ i, dd: dist(p, DOTS[u]) }))
        .filter(({ i, dd }) => !lit.has(i) && dd < 95 && dist(DOTS[i], { x: CX, y: CY }) < REGION)
        .map(({ i, dd }) => ({ i, s: dd * (0.75 + random(`c${g}-${u}-${i}`) * 0.6) }))
        .sort((a, b) => a.s - b.s)
        .slice(0, fan);
      for (const { i } of cands) {
        lit.add(i);
        next.push(i);
        const at = GEN_AT[g] + drawLen(g);
        litAt.set(i, at);
        links.push({ from: u, to: i, gen: g, at });
      }
    }
    if (next.length) frontier = next;
  }
  return { start, links, litAt };
})();

// ---------------------------------------------------------------------------

const GridBg: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ overflow: "hidden", opacity }}>
    <AbsoluteFill
      style={{
        transform: "rotate(-9deg) scale(1.35)",
        backgroundImage: `repeating-linear-gradient(0deg, ${C.ba(0.028)} 0px, ${C.ba(
          0.028,
        )} 1px, transparent 1px, transparent 104px), repeating-linear-gradient(90deg, ${C.ba(
          0.028,
        )} 0px, ${C.ba(0.028)} 1px, transparent 1px, transparent 104px)`,
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 65% 42% at 50% 58%, ${C.ba(0.045)} 0%, transparent 70%)`,
      }}
    />
  </AbsoluteFill>
);

const cam = (s: number) => `translate(${CX} ${CY}) scale(${s}) translate(${-CX} ${-CY})`;

/** The field on its own — the hook, the end card and the cover sit on it. */
export const Field: React.FC<{ opacity: number; scale?: number }> = ({ opacity, scale = 1 }) => (
  <AbsoluteFill>
    <GridBg />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
      <g transform={cam(scale)}>
        {DOTS.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={2.5 / scale} fill={C.bone} opacity={0.35 + p.d * 0.5} />
        ))}
      </g>
    </svg>
  </AbsoluteFill>
);

const Counter: React.FC<{
  L: number;
  start: number;
  big: string;
  label: string;
  bigRed?: boolean;
  labelRed?: boolean;
}> = ({ L, start, big, label, bigRed, labelRed }) => {
  const k = L - start;
  if (k < 0) return null;
  const rise = ip(k, [0, 9], [26, 0], Easing.out(Easing.cubic));
  const op = ip(k, [0, 6], [0, 1]);
  return (
    <div
      style={{
        position: "absolute",
        top: 210,
        left: 0,
        width: 1080,
        textAlign: "center",
        direction: "rtl",
        opacity: op,
        transform: `translateY(${rise}px)`,
      }}
    >
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 172,
          lineHeight: 1.3,
          letterSpacing: 0,
          whiteSpace: "nowrap",
          color: bigRed ? C.red : C.bone,
          textShadow: `0 6px 50px ${C.ia(0.8)}`,
        }}
      >
        {big}
      </div>
      <div
        style={{
          marginTop: 34,
          fontFamily: ALEX,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.3,
          letterSpacing: 0,
          whiteSpace: "nowrap",
          color: labelRed ? C.red : C.steel,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// ---- modes ----------------------------------------------------------------

const Empty: React.FC<{ L: number; len: number }> = ({ L, len }) => {
  const s = ip(L, [0, len], [1.0, 1.07]);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <GridBg />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={cam(s)}>
          <line x1={CX} y1={CY - 900} x2={CX} y2={CY + 900} stroke={C.ba(0.07)} strokeWidth={1} />
          <line x1={CX - 600} y1={CY} x2={CX + 600} y2={CY} stroke={C.ba(0.07)} strokeWidth={1} />
          {DOTS.map((p, i) =>
            dist(p, { x: CX, y: CY }) > 470 ? (
              <circle key={i} cx={p.x} cy={p.y} r={2.6 / s} fill={C.bone} opacity={0.14 + p.d * 0.12} />
            ) : null,
          )}
          {[0, 1, 2].map((k) => {
            const ph = ((L + k * 10 + 24) % 30) / 30;
            return (
              <circle
                key={k}
                cx={CX}
                cy={CY}
                r={18 + ph * 450}
                fill="none"
                stroke={C.red}
                strokeWidth={2.4 / s}
                opacity={(1 - ph) * 0.6}
              />
            );
          })}
          <circle cx={CX} cy={CY} r={34 / s} fill={C.ra(0.18)} />
          <circle cx={CX} cy={CY} r={12 / s} fill={C.red} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Math_: React.FC<{ L: number }> = ({ L }) => {
  const s =
    L < 123
      ? ip(L, [0, 123], [1.0, 1.05])
      : ip(L, [123, 211], [1.05, 1.95], Easing.inOut(Easing.cubic));
  const fly = ip(L, [123, 150], [0, 1], Easing.bezier(0.7, 0, 0.2, 1));
  const othersDim = ip(L, [123, 140], [1, 0.13]);
  const noneDim = ip(L, [98, 104], [1, 0.55]);
  const ringsIn = ip(L, [31, 44], [0, 1]);
  const ringsOut = ip(L, [98, 110], [1, 0]);
  const glow = ip(L, [169, 186], [0, 1]);
  const count = Math.round(ip(L, [31, 56], [0, 1000], Easing.out(Easing.cubic)));

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <GridBg />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="clubGlow">
            <stop offset="0%" stopColor={C.red} stopOpacity={0.42} />
            <stop offset="100%" stopColor={C.red} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={cam(s)}>
          {glow > 0 && <circle cx={CX} cy={CY} r={260} fill="url(#clubGlow)" opacity={glow} />}
          {DOTS.map((p, i) => {
            if (TEN_SET.has(i) && L >= 123) return null;
            const pop = ip(L, [p.d * 26, p.d * 26 + 6], [0, 1]);
            if (pop <= 0) return null;
            const flicker = L >= 98 && L < 123 ? 0.7 + random(`fl${i}-${Math.floor(L / 3)}`) * 0.3 : 1;
            const ring = i % 7 === 0 ? ringsIn * ringsOut : 0;
            return (
              <g key={i}>
                {ring > 0 && (
                  <circle cx={p.x} cy={p.y} r={15 / s} fill="none" stroke={C.bone} strokeWidth={1.1 / s} opacity={0.2 * ring} />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={(2.9 / s) * (0.6 + pop * 0.4)}
                  fill={C.bone}
                  opacity={(0.45 + p.d * 0.45) * pop * noneDim * flicker * othersDim}
                />
              </g>
            );
          })}
          {TEN_PAIRS.map(([a, b], k) => {
            const at = 169 + k * 0.27;
            const pr = ip(L, [at, at + 5], [0, 1], Easing.out(Easing.cubic));
            if (pr <= 0) return null;
            const A = TEN_TARGET[a];
            const B = TEN_TARGET[b];
            return (
              <line
                key={k}
                x1={A.x}
                y1={A.y}
                x2={A.x + (B.x - A.x) * pr}
                y2={A.y + (B.y - A.y) * pr}
                stroke={C.red}
                strokeWidth={2.2 / s}
                opacity={0.85}
              />
            );
          })}
          {L >= 123 &&
            TEN.map((idx, k) => {
              const from = DOTS[idx];
              const to = TEN_TARGET[k];
              const x = from.x + (to.x - from.x) * fly;
              const y = from.y + (to.y - from.y) * fly;
              return <circle key={k} cx={x} cy={y} r={(3 + fly * 4.5) / s} fill={C.bone} />;
            })}
        </g>
      </svg>

      {L < 98 && <Counter L={L} start={31} big={toAr(count)} label="مقاتل، كل واحد بمدينة" />}
      {/* Not "٠": the Arabic-Indic zero is a dot, and at feed size it reads as one. */}
      {L >= 98 && L < 123 && <Counter L={L} start={98} big="صفر" label="جلسات" bigRed />}
      {L >= 123 && L < 169 && <Counter L={L} start={123} big={toAr(10)} label="بنفس الحي" />}
      {L >= 169 && <Counter L={L} start={169} big="نادي" label="١٠ بنفس الحي" bigRed />}
    </AbsoluteFill>
  );
};

const Chain: React.FC<{ L: number }> = ({ L }) => {
  const s = ip(L, [0, 34, 178], [3.4, 3.1, 1.12], Easing.inOut(Easing.cubic));
  const { start, links, litAt } = CHAIN;
  const lit = links.filter((l) => l.at <= L).length;
  const region = ip(L, [140, 160], [0, 1]);
  const youPulse = ((L % 24) / 24);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <GridBg />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={cam(s)}>
          {region > 0 && (
            <circle
              cx={CX}
              cy={CY}
              r={REGION + 22}
              fill={C.ra(0.05 * region)}
              stroke={C.ba(0.3)}
              strokeWidth={1.4 / s}
              strokeDasharray={`${8 / s} ${8 / s}`}
              opacity={region}
            />
          )}
          {DOTS.map((p, i) => {
            const at = litAt.get(i);
            if (at !== undefined && at <= L) return null;
            return <circle key={i} cx={p.x} cy={p.y} r={2.6 / s} fill={C.bone} opacity={0.16 + p.d * 0.14} />;
          })}
          {links.map((l, k) => {
            const t0 = GEN_AT[l.gen];
            if (L < t0) return null;
            const pr = ip(L, [t0, t0 + drawLen(l.gen)], [0, 1], Easing.out(Easing.cubic));
            const A = DOTS[l.from];
            const B = DOTS[l.to];
            const fade = ip(L, [l.at, l.at + 22], [1, 0.5]);
            return (
              <line
                key={k}
                x1={A.x}
                y1={A.y}
                x2={A.x + (B.x - A.x) * pr}
                y2={A.y + (B.y - A.y) * pr}
                stroke={C.red}
                strokeWidth={2.6 / s}
                opacity={0.95 * fade}
              />
            );
          })}
          {links.map((l, k) => {
            if (L < l.at) return null;
            const B = DOTS[l.to];
            const t = (L - l.at) / 14;
            return (
              <g key={k}>
                {t < 1 && (
                  <circle cx={B.x} cy={B.y} r={(7 + t * 20) / s} fill="none" stroke={C.red} strokeWidth={2 / s} opacity={1 - t} />
                )}
                <circle cx={B.x} cy={B.y} r={(l.gen <= 3 ? 8 : 5.5) / s} fill={C.bone} />
              </g>
            );
          })}
          <circle cx={DOTS[start].x} cy={DOTS[start].y} r={(14 + youPulse * 26) / s} fill="none" stroke={C.red} strokeWidth={2 / s} opacity={(1 - youPulse) * 0.7} />
          <circle cx={DOTS[start].x} cy={DOTS[start].y} r={11 / s} fill={C.red} />
        </g>
      </svg>

      {L < 137 && <Counter L={L} start={13} big={`+${toAr(lit)}`} label="مقاتل قريب منك" />}
      {L >= 137 && <Counter L={L} start={137} big={`+${toAr(lit)}`} label="منطقتك" labelRed />}
    </AbsoluteFill>
  );
};

export const Network: React.FC<{ mode: "empty" | "map" | "math" | "chain"; len: number }> = ({ mode, len }) => {
  const L = useCurrentFrame();
  if (mode === "math") return <Math_ L={L} />;
  if (mode === "chain") return <Chain L={L} />;
  return <Empty L={L} len={len} />;
};
