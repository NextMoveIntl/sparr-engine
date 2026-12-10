import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/* ---------------------------------------------------------------- chips -- */

/** What the bag never does: three small statements, each crossed out as it is said. */
export const NeverChips: React.FC<{ t: number }> = ({ t }) => {
  const items: [string, number][] = [
    ["يدفعك", 85.0],
    ["يدور عليك", 86.38],
    ["يغيّر وقفته", 87.72],
  ];
  const fade = ease(t, 83.9, 84.4) * (1 - ease(t, 89.5, 89.95));
  if (fade <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "flex-end", justifyContent: "flex-start", padding: "210px 90px 0 90px", opacity: fade }}>
      <div style={{ direction: "rtl", display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-end" }}>
        <div style={{ fontFamily: mono, fontSize: 24, letterSpacing: "0.3em", color: C.steel }}>الكيس</div>
        {items.map(([txt, at], i) => {
          const a = ease(t, at - 0.15, at + 0.25);
          const x = ease(t, at + 0.55, at + 0.95);
          return (
            <div
              key={i}
              style={{
                fontFamily: ALEX,
                fontWeight: 700,
                fontSize: 54,
                color: C.bone,
                opacity: a,
                transform: `translateX(${(1 - a) * 30}px)`,
                position: "relative",
                padding: "4px 20px 4px 20px",
                background: C.ia(0.5),
                borderRight: `4px solid ${C.red}`,
              }}
            >
              <span style={{ opacity: 1 - 0.55 * x }}>{txt}</span>
              <span
                style={{
                  position: "absolute",
                  right: 12,
                  left: 12,
                  top: "52%",
                  height: 4,
                  background: C.red,
                  transformOrigin: "right center",
                  transform: `scaleX(${x})`,
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- matrix -- */

type Cell = { at: number; ok: boolean };
// rows: wide, narrow, even — columns: tall, short, mid. One break per row, on the diagonal.
const CELLS: Cell[][] = [
  [{ at: 95.7, ok: false }, { at: 98.35, ok: true }, { at: 98.65, ok: true }],
  [{ at: 98.95, ok: true }, { at: 97.6, ok: false }, { at: 99.2, ok: true }],
  [{ at: 99.45, ok: true }, { at: 99.7, ok: true }, { at: 99.35, ok: false }],
];

const Feet: React.FC<{ w: number; col: string }> = ({ w, col }) => (
  <svg width="72" height="80" viewBox="0 0 54 62">
    <rect x={27 - w / 2 - 8} y="28" width="12" height="28" rx="4" fill={col} />
    <rect x={27 + w / 2 - 4} y="6" width="12" height="28" rx="4" fill={col} />
  </svg>
);
const Person: React.FC<{ h: number; col: string }> = ({ h, col }) => (
  <svg width="64" height="86" viewBox="0 0 46 62">
    <circle cx="23" cy={58 - h + 5} r="5.2" fill={col} />
    <rect x="16" y={58 - h + 12} width="14" height={h - 12} rx="6" fill={col} />
  </svg>
);

/** The save-this frame: three stances against three partners, one place each of them breaks. */
export const Matrix: React.FC<{ t: number }> = ({ t }) => {
  const fade = ease(t, 93.9, 94.5) * (1 - ease(t, 100.2, 100.45));
  if (fade <= 0.01) return null;
  const rowW = [30, 11, 18];
  const colH = [60, 40, 50];
  const sz = 92;
  return (
    <AbsoluteFill style={{ alignItems: "flex-end", justifyContent: "flex-start", padding: "190px 80px 0 80px", opacity: fade }}>
      <div
        style={{
          direction: "rtl",
          background: C.ia(0.62),
          padding: "20px 22px 22px",
          border: `1px solid ${C.ba(0.14)}`,
          borderTop: `3px solid ${C.red}`,
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: `74px repeat(3, ${sz}px)`, gridTemplateRows: `78px repeat(3, ${sz}px)`, gap: 8 }}>
          <div />
          {colH.map((h, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
              <Person h={h} col={C.steel} />
            </div>
          ))}
          {CELLS.map((row, ri) => (
            <React.Fragment key={ri}>
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                <Feet w={rowW[ri]} col={C.bone} />
              </div>
              {row.map((c, ci) => {
                const a = ease(t, c.at, c.at + 0.28);
                const pulse = a > 0 && a < 1 ? 1 + 0.18 * Math.sin(a * Math.PI) : 1;
                return (
                  <div
                    key={ci}
                    style={{
                      background: c.ok ? C.ba(0.06) : C.ra(0.18 * a),
                      border: `1px solid ${c.ok ? C.ba(0.1) : C.ra(0.5 * a)}`,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <svg width="48" height="48" viewBox="0 0 48 48" style={{ transform: `scale(${pulse})`, opacity: a }}>
                      {c.ok ? (
                        <path d="M10 25 L20 35 L38 14" fill="none" stroke={C.bone} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                      ) : (
                        <g stroke={C.red} strokeWidth="6" strokeLinecap="round">
                          <path d="M12 12 L36 36" />
                          <path d="M36 12 L12 36" />
                        </g>
                      )}
                    </svg>
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- legend -- */

/** The three stances as one line, lit as the voice names them (74–83.6 s). */
export const SwitchLegend: React.FC<{ t: number }> = ({ t }) => {
  const fade = ease(t, 76.0, 76.6) * (1 - ease(t, 83.4, 83.75));
  if (fade <= 0.01) return null;
  const act = t < 80.0 ? 0 : t < 81.6 ? 1 : 2;
  const items = [
    { n: "واسعة", sub: "تضغط", w: 34 },
    { n: "ضيّقة", sub: "تتحرك", w: 12 },
    { n: "خمسين خمسين", sub: "تقرر", w: 20 },
  ];
  const lit = t < 78.7 ? -1 : act;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", padding: "190px 60px 0 60px", opacity: fade }}>
      <div style={{ direction: "rtl", display: "flex", gap: 14 }}>
        {items.map((it, i) => {
          const on = lit === i;
          return (
            <div
              key={i}
              style={{
                width: 296,
                padding: "16px 12px 14px",
                textAlign: "center",
                background: on ? C.ra(0.2) : C.ia(0.55),
                border: `1px solid ${on ? C.ra(0.9) : C.ba(0.14)}`,
                borderTop: `3px solid ${on ? C.red : C.ba(0.2)}`,
                transform: `translateY(${on ? -6 : 0}px)`,
              }}
            >
              <svg width="120" height="44" viewBox="0 0 120 44" style={{ display: "block", margin: "0 auto 8px" }}>
                <rect x={60 - it.w - 14} y="12" width="14" height="30" rx="4" fill={on ? C.bone : C.steel} />
                <rect x={60 + it.w} y="2" width="14" height="30" rx="4" fill={on ? C.bone : C.steel} />
              </svg>
              <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 38, color: C.bone, whiteSpace: "nowrap" }}>{it.n}</div>
              <div style={{ fontFamily: ALEX, fontWeight: 500, fontSize: 28, color: on ? C.red : C.steel, marginTop: 4 }}>{it.sub}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ end card -- */

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const k = ease(t, 102.75, 103.55, 0, 1, Easing.inOut(Easing.cubic));
  if (k <= 0.001) return null;
  const a = (s: number, e: number) => ease(t, s, e);
  const rule = ease(t, 103.7, 104.2, 0, 210);
  return (
    <AbsoluteFill>
      {/* Paper rises from the floor, soft edge: the page the app lives on */}
      <AbsoluteFill
        style={{
          backgroundColor: C.paper,
          clipPath: `inset(${(1 - k) * 100}% 0 0 0)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 150, opacity: a(103.2, 103.7) }}>
        <Img
          src={staticFile("reel-ar/mark_red.png")}
          style={{ width: 250, transform: `translateY(${(1 - a(103.2, 103.9)) * 24}px)`, opacity: a(103.2, 103.7) }}
        />
        <div style={{ width: rule, height: 4, backgroundColor: C.red, margin: "44px 0 40px" }} />
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 84,
            lineHeight: 1.26,
            color: C.ink,
            direction: "rtl",
            textAlign: "center",
            opacity: a(103.7, 104.2),
            transform: `translateY(${(1 - a(103.7, 104.3)) * 18}px)`,
          }}
        >
          لاقي شريك قريب منك
          <br />
          على <span style={{ color: C.red }}>سبار</span>
        </div>
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 500,
            fontSize: 38,
            color: "#6B6C70",
            direction: "rtl",
            marginTop: 40,
            opacity: a(104.4, 104.9),
          }}
        >
          احفظه قبل جلستك الجاية
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** dip to ink at a scene change: quick enough to read as a cut, soft enough not to be one */
export const Dip: React.FC<{ t: number; at: number[] }> = ({ t, at }) => {
  let a = 0;
  for (const b of at) a = Math.max(a, 1 - Math.min(1, Math.abs(t - b) / 0.2));
  if (a <= 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: C.ink, opacity: a }} />;
};
