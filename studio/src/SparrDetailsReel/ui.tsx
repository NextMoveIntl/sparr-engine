import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { U } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number) => String(n).replace(/\d/g, (d) => AR[+d]);
const shadow = `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`;
const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));

/* ------------------------------------------------------------- captions -- */

/**
 * Word by word, on the voice (the Reach reel's captions). The whole chunk is laid out
 * from the start so nothing reflows; a word rises and un-blurs in 4 frames; the live
 * word sits a hair larger; red words are the one idea of the line.
 */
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

/* ----------------------------------------------------------- floor tags -- */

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

/** a stamp where a punch ended: «فاتت» (missed) or a hit */
export const Stamp: React.FC<{ x: number; y: number; t: number; at: number; text: string; red?: boolean; hold?: number }> = ({ x, y, t, at, text, red = false, hold = 0.8 }) => {
  const a = ease(t, at, at + 0.1) * (1 - ease(t, at + hold, at + hold + 0.25));
  if (a <= 0.01) return null;
  const s = ease(t, at, at + 0.22, 1.5, 1, Easing.out(Easing.back(2.2)));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s}) rotate(-4deg)`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 900,
        fontSize: 54,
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

/* -------------------------------------------------------------- tracker -- */

/**
 * Five boxes at the top from «خمس تفاصيل». Box 5 is held as «؟» (the open loop) until
 * the fifth is said. The live one is red; a done one turns bone with a tick. In the
 * fifth detail the boxes become the pick: one box chosen, and a 0/3 counter under it.
 */
export const DETAILS = [
  { n: "١", label: "باري ← جاب" },
  { n: "٢", label: "كروس ← رول" },
  { n: "٣", label: "رجلك برا رجله" },
  { n: "٤", label: "كاونتر بالشادو" },
  { n: "٥", label: "حركة وحدة × ٣" },
];
export const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a1 = ease(t, U.five, U.five + 0.35) * (1 - ease(t, U.trackerOut, U.trackerOut + 0.3));
  const a2 = ease(t, U.pickIn, U.pickIn + 0.3) * (1 - ease(t, U.pickOut, U.pickOut + 0.3));
  const show = Math.max(a1, a2);
  if (show <= 0.01) return null;
  const second = a2 > a1;
  let active = -1;
  if (!second) U.starts.forEach((s, i) => (t >= s - 0.02 ? (active = i) : null));
  const revealed5 = t >= U.starts[4] - 0.02;
  // the pick: the chosen box pulses, the others dim
  const chosen = second ? ease(t, U.pickOne, U.pickOne + 0.3) : 0;
  const count = second ? U.reps.filter((r) => t >= r).length : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: show }}>
      <div style={{ direction: "rtl", display: "flex", gap: 14, position: "relative" }}>
        {DETAILS.map((m, i) => {
          const on = !second && i === active;
          const done = !second && i < active;
          const t0 = second ? U.pickIn : U.five;
          const pop = ease(t, t0 + i * 0.08, t0 + 0.3 + i * 0.08);
          const hit = on ? 1 - ease(t, U.starts[i], U.starts[i] + 0.3) : 0;
          const isPick = second && i === U.pickIdx;
          const pulse = isPick ? 1 + 0.06 * Math.sin((t - U.pickOne) * 7) * chosen : 1;
          const dim = second && !isPick ? 1 - 0.65 * chosen : 1;
          const q = i === 4 && !revealed5 && !second;
          const bg = done ? C.bone : on || isPick ? C.red : C.ia(0.6);
          return (
            <div
              key={i}
              style={{
                width: 92,
                height: 92,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: isPick ? (chosen > 0.5 ? C.red : C.ia(0.6)) : bg,
                border: `2px solid ${done ? C.bone : on || (isPick && chosen > 0.5) ? C.red : q ? C.ra(0.8) : C.ba(0.25)}`,
                transform: `translateY(${(1 - pop) * -20}px) scale(${(1 + hit * 0.18) * pulse})`,
                opacity: pop * dim,
                boxShadow: on || (isPick && chosen > 0.5) ? `0 0 ${30 + 30 * hit}px ${C.ra(0.55)}` : q ? `0 0 ${14 + 10 * Math.sin(t * 6)}px ${C.ra(0.4)}` : "none",
              }}
            >
              {done ? (
                <svg width={50} height={50} viewBox="0 0 24 24">
                  <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={C.ink} strokeWidth={3.2} strokeLinecap="square" />
                </svg>
              ) : (
                <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 54, color: on || (isPick && chosen > 0.5) ? C.bone : q ? C.red : C.steel, lineHeight: 1 }}>{q ? "؟" : m.n}</span>
              )}
            </div>
          );
        })}
      </div>
      {second ? <PickLabel t={t} count={count} chosen={chosen} /> : <TrackerLabel t={t} active={active} />}
    </AbsoluteFill>
  );
};

const TrackerLabel: React.FC<{ t: number; active: number }> = ({ t, active }) => {
  if (active < 0) return null;
  const m = DETAILS[active];
  const a = ease(t, U.starts[active] + 0.05, U.starts[active] + 0.35);
  return <Label a={a} text={m.label} red />;
};

/** «ثلاث مرات»: a 0/3 counter under the chosen box, filling as he lands it */
const PickLabel: React.FC<{ t: number; count: number; chosen: number }> = ({ t, count, chosen }) => {
  const a = ease(t, U.threeTimes, U.threeTimes + 0.3);
  if (chosen <= 0.01) return null;
  const lastRep = count > 0 ? U.reps[count - 1] : -1;
  const pop = lastRep > 0 ? 1 - ease(t, lastRep, lastRep + 0.3) : 0;
  return (
    <div style={{ marginTop: 22, display: "flex", gap: 14, alignItems: "center", direction: "rtl", opacity: a * chosen }}>
      <Label a={1} text={DETAILS[U.pickIdx].label} />
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 44,
          color: count >= 3 ? C.ink : C.bone,
          background: count >= 3 ? C.bone : C.ia(0.7),
          border: `2px solid ${count >= 3 ? C.bone : C.red}`,
          padding: "4px 18px",
          direction: "rtl",
          transform: `scale(${1 + pop * 0.2})`,
          opacity: ease(t, U.threeTimes, U.threeTimes + 0.3),
        }}
      >
        {ar(count)}/{ar(3)}
      </div>
    </div>
  );
};

const Label: React.FC<{ a: number; text: string; red?: boolean }> = ({ a, text, red }) => (
  <div
    style={{
      marginTop: red ? 22 : 0,
      direction: "rtl",
      fontFamily: ALEX,
      fontWeight: 700,
      fontSize: 40,
      color: red ? C.bone : C.ink,
      background: red ? C.ia(0.7) : C.bone,
      borderRight: red ? `5px solid ${C.red}` : "none",
      padding: "6px 18px",
      opacity: a,
      transform: `translateY(${(1 - a) * 10}px)`,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

/* --------------------------------------------------------- hook: years -- */

/** «تتدرّب سنين»: a year counter running up over the man on the bag */
export const Years: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const a = ease(t, U.years, U.years + 0.15) * (1 - ease(t, U.yearsOut, U.yearsOut + 0.25));
  if (a <= 0.01) return null;
  const n = Math.min(7, 1 + Math.floor(ease(t, U.years, U.yearsOut - 0.3, 0, 6.99, Easing.in(Easing.quad))));
  const tick = 1 - ease(t, U.years + (n - 1) * 0.001, U.years + 0.3);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", opacity: a, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.red, textShadow: shadow, transform: `scale(${1 + tick * 0.05})` }}>{ar(n)}</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.bone, marginTop: 6, textShadow: shadow }}>سنين</div>
    </div>
  );
};

/* ------------------------------------------------------ detail 1: button -- */

/** «كأنه في زر انضغط»: a red button over his rear glove that gets pressed */
export const Button: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const a = win(t, U.button - 0.25, U.button - 0.05, U.button + 1.0, U.button + 1.25);
  if (a <= 0.01) return null;
  const press = ease(t, U.button, U.button + 0.07) * (1 - ease(t, U.button + 0.12, U.button + 0.3));
  const ring = ease(t, U.button, U.button + 0.5);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", opacity: a }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 160, height: 160, marginLeft: -80, marginTop: -80, borderRadius: 99, border: `5px solid ${C.red}`, transform: `scale(${1 + ring * 1.8})`, opacity: 1 - ring }} />
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: 99,
          background: C.red,
          border: `6px solid ${C.bone}`,
          boxShadow: `0 ${14 - press * 12}px 0 ${C.ra(0.5)}, 0 0 40px ${C.ra(0.6)}`,
          transform: `translateY(${press * 10}px) scale(${1 - press * 0.08})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 44, color: C.bone, direction: "rtl" }}>جاب</span>
      </div>
    </div>
  );
};

/** «دفاعك لازم يتحوّل لهجوم بنفس اللحظة»: two words that become one instant */
export const SameInstant: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.defend, U.defend + 0.25, U.instantOut, U.instantOut + 0.3);
  if (a <= 0.01) return null;
  const merge = ease(t, U.instant, U.instant + 0.45, 0, 1, Easing.inOut(Easing.cubic));
  const atk = ease(t, U.attack, U.attack + 0.25);
  const flash = 1 - ease(t, U.instant, U.instant + 0.4);
  const gap = 200 * (1 - merge);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 330, opacity: a }}>
      <div style={{ position: "relative", width: 900, height: 120 }}>
        {[
          ["دفاع", -1, 1, false],
          ["هجوم", 1, atk, true],
        ].map(([txt, dir, al, red]) => (
          <div
            key={String(txt)}
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              transform: `translateX(-50%) translateX(${Number(dir) * gap}px)`,
              fontFamily: ALEX,
              fontWeight: 900,
              fontSize: 76,
              color: red ? C.bone : C.ink,
              background: red ? C.red : C.bone,
              padding: "4px 30px",
              opacity: Number(al),
              direction: "rtl",
              whiteSpace: "nowrap",
              boxShadow: merge > 0.9 ? `0 0 ${40 * flash}px ${C.ra(0.8)}` : "none",
            }}
          >
            {String(txt)}
          </div>
        ))}
        <div style={{ position: "absolute", left: "50%", top: 130, transform: "translateX(-50%)", fontFamily: ALEX, fontWeight: 700, fontSize: 38, color: C.bone, opacity: merge, direction: "rtl", textShadow: shadow, whiteSpace: "nowrap" }}>
          بنفس اللحظة
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ detail 2: the crosshair -- */

export const Crosshair: React.FC<{ x: number; y: number; lock: number; a: number; red: boolean }> = ({ x, y, lock, a, red }) => {
  if (a <= 0.01) return null;
  const r = 120 - 55 * lock;
  const col = red ? C.red : C.bone;
  return (
    <svg style={{ position: "absolute", left: x - 200, top: y - 200, opacity: a }} width={400} height={400} viewBox="-200 -200 400 400">
      <circle r={r} fill="none" stroke={col} strokeWidth={4} />
      {[0, 90, 180, 270].map((d) => (
        <line key={d} x1={0} y1={-r - 26} x2={0} y2={-r + 18} stroke={col} strokeWidth={4} transform={`rotate(${d})`} />
      ))}
      <circle r={5} fill={col} />
    </svg>
  );
};

/* ---------------------------------------------- detail 4: half the drill -- */

/** «بتضيّع نص التمرين»: a bar labelled التمرين, half of it struck red */
export const HalfBar: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.half - 0.1, U.half + 0.15, U.halfOut, U.halfOut + 0.3);
  if (a <= 0.01) return null;
  const k = ease(t, U.half, U.half + 0.5, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 330, opacity: a }}>
      <div style={{ direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.steel, marginBottom: 14 }}>التمرين</div>
      <div style={{ width: 760, height: 44, background: C.ba(0.14), position: "relative", display: "flex", direction: "rtl" }}>
        <div style={{ width: "50%", height: "100%", background: C.bone, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 30, color: C.ink }}>هجوم</span>
        </div>
        <div style={{ width: "50%", height: "100%", background: C.ra(0.25 + 0.5 * k), display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
          <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 30, color: C.bone }}>كاونتر</span>
          <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, background: C.red, transformOrigin: "right center", transform: `scaleX(${k}) rotate(-8deg)` }} />
        </div>
      </div>
      <div style={{ direction: "rtl", fontFamily: ALEX, fontWeight: 900, fontSize: 48, color: C.red, marginTop: 16, opacity: k, textShadow: shadow }}>نص التمرين ضايع</div>
    </AbsoluteFill>
  );
};

/** «كرر الحركة وغيّر الكاونترات»: the counters he has programmed, listed as they land */
export const CounterList: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.counters[0] - 0.1, U.counters[0] + 0.2, U.countersOut, U.countersOut + 0.3);
  if (a <= 0.01) return null;
  const rows = [
    ["جاب", "اسحب راسك ← كروس"],
    ["جاب", "سليب ← هوك"],
    ["كروس", "باري ← جاب"],
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 350, opacity: a }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, direction: "rtl" }}>
        {rows.map(([inp, out], i) => {
          const k = ease(t, U.counters[i], U.counters[i] + 0.3);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
              <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.bone, background: C.ia(0.7), padding: "4px 16px", borderRight: `4px solid ${C.steel}` }}>خصمك: {inp}</span>
              <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 36, color: C.ink, background: C.bone, padding: "4px 18px" }}>{out}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------------------------- detail 5: the round clock -- */

/** a round clock at the top right while the sparring runs; freezes on «بدون هدف» */
export const RoundClock: React.FC<{ t: number; from: number; to: number; start: number; red?: number }> = ({ t, from, to, start, red = 0 }) => {
  const a = win(t, from, from + 0.3, to, to + 0.3);
  if (a <= 0.01) return null;
  const secs = Math.max(0, 180 - Math.floor(t - start) * 7);
  const m = Math.floor(secs / 60);
  const s = String(secs % 60).padStart(2, "0");
  return (
    <div style={{ position: "absolute", left: 60, top: 150, opacity: a, display: "flex", alignItems: "center", gap: 14, background: red > 0.5 ? C.red : C.ia(0.72), border: `2px solid ${red > 0.5 ? C.red : C.ba(0.22)}`, padding: "7px 16px" }}>
      <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 30, color: C.bone, direction: "rtl" }}>الجولة</span>
      <span style={{ fontFamily: mono, fontWeight: 500, fontSize: 42, color: C.bone, letterSpacing: "0.02em" }}>
        {m}:{s}
      </span>
    </div>
  );
};

/** «تطلع منه تعبان… بدون ما تكون تعلّمت إشي جديد»: a report card with nothing on it */
export const Learned: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.tired, U.tired + 0.3, U.learnedOut, U.learnedOut + 0.3);
  if (a <= 0.01) return null;
  const dash = ease(t, U.learned, U.learned + 0.3);
  return (
    <AbsoluteFill style={{ alignItems: "flex-start", justifyContent: "flex-start", paddingTop: 420, paddingLeft: 70, opacity: a }}>
      <div style={{ direction: "rtl", background: C.ia(0.7), padding: "22px 36px", borderRight: `6px solid ${C.red}`, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.steel }}>تعبان:</span>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 44, color: C.bone }}>✓</span>
        </div>
        <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
          <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.steel }}>تعلّمت:</span>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 44, color: C.red, opacity: dash }}>— ولا إشي</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- the wordmark -- */

/** «وهون بيجي دور Sparr»: the name lands on the word */
export const WordmarkHit: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.sparr, U.sparr + 0.14) * (1 - ease(t, U.sparr + 0.7, U.sparr + 0.95));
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

const PINS: [number, number][] = [
  [0.67, 0.272],
  [0.67, 0.398],
  [0.77, 0.533],
  [0.24, 0.64],
  [0.58, 0.735],
];

/**
 * The real screens: the map («شوف مين بتدرّب قريب منك», the pins ping), the host tap on
 * «استضف» («انشر سبارينغ»), the published screen, then the session screen and the join
 * press («أو انضمّ لواحد»).
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const P = U.phone;
  const a = ease(t, P.in, P.in + 0.4) * (1 - ease(t, P.out, P.out + 0.12));
  if (a <= 0.01) return null;
  const rise = ease(t, P.in, P.in + 0.6, 1, 0, Easing.out(Easing.cubic));
  const pub = ease(t, P.published, P.published + 0.4, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const sess = ease(t, P.session, P.session + 0.4, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const leave = ease(t, P.out - 0.4, P.out + 0.05, 0, 1, Easing.in(Easing.cubic));
  const left = (1080 - PH_W) / 2;
  const top = 560;
  const joined = ease(t, P.join + 0.03, P.join + 0.2);
  const joinPop = ease(t, P.join + 0.03, P.join + 0.35, 0.7, 1, Easing.out(Easing.back(2.2)));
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
        <Img src={staticFile("reel-near/ar_08-map.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${1 + 0.04 * ease(t, P.in + 0.4, P.host)})` }} />
        {PINS.map((p, i) => {
          const at = P.pins[i];
          const k = ease(t, at, at + 0.7);
          if (k <= 0 || k >= 1 || pub > 0.5) return null;
          return (
            <div key={i} style={{ position: "absolute", left: p[0] * PH_W - 50, top: p[1] * PH_H - 50, width: 100, height: 100, borderRadius: 99, border: `4px solid ${C.red}`, transform: `scale(${0.5 + k * 1.4})`, opacity: 1 - k }} />
          );
        })}
        <Tap x={0.205 * (PH_W - 20)} y={0.793 * (PH_H - 20)} t={t} at={P.host} />
        {/* the published session */}
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - pub) * 105}%)` }}>
          <Img src={staticFile("reel-near/ar_17-host-invite.jpg")} style={{ width: "100%", height: "100%" }} />
        </div>
        {/* someone else's session, and the join press */}
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - sess) * -105}%)` }}>
          <Img src={staticFile("reel-v3/ar_11-session.jpg")} style={{ width: "100%", height: "100%" }} />
          <div
            style={{
              position: "absolute",
              left: "5%",
              right: "5%",
              top: "84.8%",
              height: "6.1%",
              borderRadius: 18,
              background: "#0D0D0E",
              opacity: joined,
              transform: `scale(${joinPop})`,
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
            <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 32, color: "#fff" }}>انضممت</span>
          </div>
        </div>
        <Tap x={0.5 * (PH_W - 20)} y={0.878 * (PH_H - 20)} t={t} at={P.join} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------- the share, and the end -- */

const SendIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M22 3L9.2 10.1M22 3l-6.8 18-4-8.9L2 8.5 22 3z" fill="none" stroke={color} strokeWidth={1.9} strokeLinejoin="round" />
  </svg>
);

/** «ابعت الفيديو لرفيقك»: the send cue flies off */
export const ShareCue: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.send, U.send + 0.25) * (1 - ease(t, U.sendOut, U.sendOut + 0.2));
  if (a <= 0.01) return null;
  const fly = ease(t, U.sendOut - 0.4, U.sendOut, 0, 1, Easing.in(Easing.cubic));
  const pop = ease(t, U.send, U.send + 0.35, 0.6, 1, Easing.out(Easing.back(2.2)));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 330, opacity: a * (1 - fly * 0.9) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: C.ia(0.7), padding: "16px 30px", direction: "rtl", transform: `scale(${pop}) translate(${fly * 300}px, ${fly * -260}px) rotate(${fly * 18}deg)`, border: `2px solid ${C.ba(0.2)}` }}>
        <SendIcon size={60} color={C.bone} />
        <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 48, color: C.bone }}>لرفيقك</span>
      </div>
    </AbsoluteFill>
  );
};

/** «خليه يختار أي حركة»: the five boxes run as a selector and stop on one */
export const Picker: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, U.choose, U.choose + 0.25, U.chooseOut, U.chooseOut + 0.25);
  if (a <= 0.01) return null;
  const run = ease(t, U.choose, U.choose + 1.3, 0, 1, Easing.out(Easing.cubic));
  const idx = Math.min(4, Math.floor(run * 11) % 5);
  const settled = run >= 0.999;
  const sel = settled ? 1 : idx;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 14 }}>
        {DETAILS.map((m, i) => {
          const on = i === sel;
          return (
            <div key={i} style={{ width: 92, height: 92, display: "flex", alignItems: "center", justifyContent: "center", background: on ? C.red : C.ia(0.6), border: `2px solid ${on ? C.red : C.ba(0.25)}`, boxShadow: on ? `0 0 30px ${C.ra(0.55)}` : "none", transform: `scale(${on && settled ? 1.1 : 1})` }}>
              <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 54, color: on ? C.bone : C.steel, lineHeight: 1 }}>{m.n}</span>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 22, direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.bone, background: C.ia(0.7), borderRight: `5px solid ${C.red}`, padding: "6px 18px", opacity: settled ? 1 : 0.0 }}>
        {DETAILS[1].label}؟
      </div>
    </AbsoluteFill>
  );
};

/** «Sparr... من المقاتلين للمقاتلين»: the wordmark and the line; it holds into the loop */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.endIn, U.endIn + 0.35) * (1 - ease(t, U.end - 0.3, U.end - 0.05));
  if (a <= 0.01) return null;
  const rule = ease(t, U.endIn + 0.15, U.endIn + 0.6, 0, 240);
  const line = ease(t, U.tagline, U.tagline + 0.35);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.78) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${ease(t, U.endIn, U.endIn + 0.45, 1.1, 1, Easing.out(Easing.exp))})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 56, color: C.bone, marginTop: 30, direction: "rtl", opacity: line, transform: `translateY(${(1 - line) * 14}px)`, textShadow: shadow }}>
        من المقاتلين للمقاتلين
      </div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel, marginTop: 26, direction: "rtl", opacity: ease(t, U.tagline + 0.4, U.tagline + 0.8) }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

/** the handle, small, under the status bar while the app is on screen */
export const Handle: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, U.phone.in + 0.2, U.phone.in + 0.6) * (1 - ease(t, U.phone.out, U.phone.out + 0.3));
  if (a <= 0.01) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 92, opacity: a * 0.85 }}>
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 170 }} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** the Reels-tab cover: the two men mid-exchange, the hook over them */
export const CoverTitle: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.6)} 35%, ${C.ia(0.3)} 60%, ${C.ia(0.6)} 100%)` }} />
    <div style={{ direction: "rtl", textAlign: "center", padding: "0 60px" }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.12, color: C.bone, textShadow: shadow }}>
        <span style={{ color: C.red }}>٥ تفاصيل</span>
        <br />
        ما حدا علّمك إياها
      </div>
      <div style={{ width: 160, height: 8, background: C.red, margin: "40px auto 0" }} />
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.bone, marginTop: 36, opacity: 0.9 }}>والخامسة بتغيّر تمرينك</div>
    </div>
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", bottom: 150, width: 260, opacity: 0.9 }} />
  </AbsoluteFill>
);
