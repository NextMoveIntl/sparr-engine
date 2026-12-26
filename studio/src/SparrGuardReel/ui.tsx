import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CHUNKS, type Chunk } from "./captions";
import { BLOWS, DM, DN, DU, DW, K, POINTS, TRACK, type Id, headSwing } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) => interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const win = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
const back = Easing.out(Easing.back(2));
const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);
const shadow = `0 0 3px ${C.ia(0.95)}, 0 3px 22px ${C.ia(0.9)}, 0 0 60px ${C.ia(0.55)}`;
const outline = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${C.ia(0.92)}`, paintOrder: "stroke fill" });

/** the split: two halves and the band the words sit in */
export const HALF = 830;
export const SEAM_H = 190;

/* ------------------------------------------------------------- captions -- */
/** the middle of the caption block, per world: never on a face, never on trunks */
const CAP_Y: Record<Id, number> = {
  A: 0, B: 1330, C: 1390, C2: 1235, D: 1440, E: 1300, F: 1330, F2: 1170, G: 1235, S: 1440, H: 1235, H2: 1330, I: HALF + SEAM_H / 2,
  J: 1330, J2: 1235, KL: 1235, L1: 1235, L2: 1330, M: 1440, M2: 1440, M3: 1440, M4: 1440, N: 1330, N2: 1235, O: 1290, Q: 1235, R: 1165, U: 1440, W: 1235,
};
/** seen from inside the padding: the words keep between the cheek pads */
const POV: Id[] = ["C2", "G", "H", "J2", "KL", "L1", "N2", "Q", "W"];
const ChunkView: React.FC<{ c: Chunk; t: number; id: Id }> = ({ c, t, id }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.1, c.end, 0, 1, Easing.in(Easing.quad));
  const chars = c.words.reduce((n, w) => n + w.w.length + 1, 0);
  const inside = POV.includes(id);
  // the loose pad lies over the right half from here on: the words keep to the open side
  const open = id === "KL" && t0 >= K.slides - 0.02;
  const fit = open ? 530 : inside ? 740 : 900;
  const size = c.big ? (chars > 16 ? 96 : 116) : inside ? Math.min(88, Math.max(66, (open ? 640 : 740) / (chars * 0.47))) : chars > 22 ? 70 : chars > 17 ? 78 : 90;
  return (
    <div style={{ position: "absolute", left: open ? 64 : (1080 - fit) / 2, width: fit, top: CAP_Y[id] - 120, height: 240, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ direction: "rtl", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.27, opacity: out }}>
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.1);
          const s = c.big ? ease(t, w.t - 0.03, w.t + 0.16, 1.22, 1, back) : 1;
          return (
            <span key={i} style={{ fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: 1.25, color: w.hot ? "#E3263C" : C.bone, opacity: p, display: "inline-block", whiteSpace: "nowrap", transform: `translateY(${(1 - p) * 14}px) scale(${s})`, textShadow: shadow, ...outline(10) }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ----------------------------------------------------------------- hook -- */
/** frame 0 carries the whole question; each half comes up as it is said */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = 1 - ease(t, K.one - 0.14, K.one - 0.05);
  if (a <= 0.01) return null;
  const lit = (at: number) => 0.9 + 0.1 * ease(t, at - 0.04, at + 0.1);
  const pop = (at: number) => 1 + 0.1 * Math.exp(-Math.pow((t - at - 0.08) / 0.09, 2));
  const st = (red: boolean, size: number, at: number): React.CSSProperties => ({ fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: 1.12, color: red ? "#E3263C" : C.bone, opacity: lit(at), transform: `scale(${pop(at)})`, whiteSpace: "nowrap", textShadow: shadow, ...outline(14) });
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 1010, display: "flex", flexDirection: "column", alignItems: "center", direction: "rtl", opacity: a }}>
      <span style={st(false, 146, K.with0)}>بالخوذة...</span>
      <div style={{ display: "flex", gap: 26, alignItems: "baseline" }}>
        <span style={st(false, 104, K.or0)}>ولا</span>
        <span style={st(true, 158, K.without0)}>بدون؟</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------- tracker -- */
const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, TRACK.from, TRACK.from + 0.15, TRACK.to, TRACK.to + 0.1);
  if (a <= 0.01) return null;
  const cur = POINTS.filter((p) => t >= p.at - 0.05).length - 1;
  const big = 1 + 0.35 * (1 - ease(t, TRACK.from + 0.65, TRACK.from + 0.95));
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 226, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ direction: "rtl", display: "flex", gap: 12, transform: `scale(${big})`, transformOrigin: "50% 0%" }}>
        {POINTS.map((p, i) => {
          const k = ease(t, TRACK.from + i * 0.14, TRACK.from + i * 0.14 + 0.24, 0, 1, back);
          const on = i === cur;
          const open = on ? ease(t, p.at, p.at + 0.3) : 0;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 78, background: on ? C.bone : C.ia(0.86), border: `3px solid ${on ? C.bone : C.ba(i < cur ? 0.6 : 0.35)}`, transform: `scale(${Math.max(0.001, k)})`, overflow: "hidden" }}>
              <div style={{ width: 70, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 48, lineHeight: 1, color: on ? C.ink : C.bone }}>{ar(i + 1)}</div>
              {open > 0.01 ? (
                <div style={{ maxWidth: open * 560, overflow: "hidden" }}>
                  <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 44, color: C.ink, whiteSpace: "nowrap", paddingLeft: 24, opacity: open }}>{p.title}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ the split -- */
/** the three bars of the app's own intensity sheet, filled to `n` */
const Bars: React.FC<{ n: number; c: string; off: string }> = ({ n, c, off }) => (
  <div style={{ display: "flex", gap: 6, alignItems: "flex-end", direction: "ltr" }}>
    {[16, 28, 40].map((h, i) => (
      <div key={h} style={{ width: 13, height: h, background: i < n ? c : off }} />
    ))}
  </div>
);
const Halves: React.FC<{ t: number }> = ({ t }) => {
  const hard = t < K.level - 0.04;
  const chip = (text: string, top: number) => (
    <div style={{ position: "absolute", left: 70, top, direction: "rtl", display: "flex", alignItems: "center", gap: 20, background: C.bone, padding: "4px 22px 6px" }}>
      <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 44, color: C.ink }}>{text}</span>
      <Bars n={hard ? 2 : 1} c={C.ink} off="rgba(13,13,14,0.22)" />
    </div>
  );
  // the same needle under both halves: how far the picture went round
  const y = headSwing("I", t).yaw;
  const needle = (top: number) => (
    <div style={{ position: "absolute", left: 540 - 300, top, width: 600, height: 8, background: C.ba(0.3) }}>
      <div style={{ position: "absolute", left: 300 - 3, top: -12, width: 6, height: 32, background: C.ba(0.8) }} />
      <div style={{ position: "absolute", left: 300 + Math.min(0, -y * 420), top: 0, width: Math.abs(y * 420), height: 8, background: C.red }} />
      <div style={{ position: "absolute", left: 300 - y * 420 - 8, top: -18, width: 16, height: 44, background: C.red }} />
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: HALF, width: 1080, height: SEAM_H, background: C.ink }} />
      {needle(HALF + 6)}
      {needle(HALF + SEAM_H - 14)}
      {chip("بالخوذة", 336)}
      {chip("بدون", HALF + SEAM_H + 40)}
    </>
  );
};

/* ------------------------------------------------------------ the proof -- */
const Big: React.FC<{ text: string; a: number; s: number; sub?: string; y?: number }> = ({ text, a, s, sub, y = 235 }) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y, display: "flex", flexDirection: "column", alignItems: "center", opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 210, lineHeight: 1.05, color: C.bone, transform: `scale(${s})`, textShadow: shadow }}>{text}</div>
      {sub ? <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 64, lineHeight: 1.1, color: C.bone, textShadow: shadow }}>{sub}</div> : null}
    </div>
  );
const Proof: React.FC<{ t: number; id: Id }> = ({ t, id }) => {
  if (id === "M2") return <Big text="٢٠١٣" a={ease(t, K.y2000 - 0.05, K.y2000 + 0.1)} s={ease(t, K.y2000 - 0.05, K.y2000 + 0.2, 1.25, 1, back)} />;
  if (id === "M3") return <Big text="٢٠٢٦" a={ease(t, K.y26, K.y26 + 0.12)} s={ease(t, K.y26, K.y26 + 0.22, 1.25, 1, back)} />;
  if (id === "M4") {
    const n = Math.round(ease(t, DM.from39, DM.to39, 1, 39, Easing.inOut(Easing.quad)));
    const a = ease(t, DM.from39 - 0.1, DM.from39 + 0.05);
    return (
      <>
        <Big text={ar(n)} sub="دراسة" a={a} s={n === 39 ? ease(t, DM.to39, DM.to39 + 0.2, 1.14, 1, back) : 1} />
      </>
    );
  }
  if (id === "N") {
    const a = ease(t, DN.tick, DN.tick + 0.08);
    if (a <= 0.01) return null;
    return (
      <svg width={170} height={170} viewBox="0 0 150 150" style={{ position: "absolute", left: 130, top: 270, opacity: a, transform: `scale(${ease(t, DN.tick, DN.tick + 0.22, 1.4, 1, back)})` }}>
        <rect x={4} y={4} width={142} height={142} fill={C.bone} />
        <path d="M34 78 L64 108 L118 44" fill="none" stroke={C.ink} strokeWidth={18} strokeDasharray={140} strokeDashoffset={140 * (1 - ease(t, DN.tick + 0.03, DN.tick + 0.22))} />
      </svg>
    );
  }
  if (id === "N2") {
    const a = ease(t, DN.q, DN.q + 0.08);
    return a <= 0.01 ? null : <div style={{ position: "absolute", left: 590, width: 330, top: 300, textAlign: "center", fontFamily: ALEX, fontWeight: 900, fontSize: 380, lineHeight: 1, color: C.bone, opacity: a, transform: `scale(${ease(t, DN.q, DN.q + 0.25, 1.35, 1, back)})`, textShadow: shadow }}>؟</div>;
  }
  return null;
};

/* ----------------------------------------------------------------- send -- */
const Send: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, K.send, K.send + 0.12, K.argues + 0.6, K.argues + 0.75);
  if (a <= 0.01) return null;
  const go = ease(t, K.partner - 0.1, K.partner + 0.35, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 340, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ width: 150, height: 150, borderRadius: 150, background: C.bone, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ease(t, K.send, K.send + 0.24, 0.6, 1, back) + 0.08 * Math.sin(Math.PI * go)})` }}>
        <svg width={86} height={86} viewBox="0 0 24 24" style={{ transform: `translate(${Math.sin(Math.PI * go) * 16}px, ${-Math.sin(Math.PI * go) * 16}px)` }}>
          <path d="M21.5 2.5 L2.8 9.2 L10.4 13.6 L14.8 21.2 Z M21.5 2.5 L10.4 13.6" fill="none" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ app -- */
/** the real «ماذا» sheet, cut to the intensity heading and its first two rows (source 1170 × 2532) */
const CROP = { x: 40, y: 1338, w: 1090, h: 534 };
const Plate: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, DU.plate, DU.plate + 0.14) * (1 - ease(t, DU.out - 0.08, DU.out));
  if (a <= 0.01) return null;
  const w = 960;
  const k = w / CROP.w;
  const y = ease(t, DU.plate, DU.plate + 0.4, 90, 0);
  const hard = t >= DU.hard;
  const img = (n: 1 | 2): React.CSSProperties => ({ position: "absolute", left: -CROP.x * k, top: -CROP.y * k, width: 1170 * k, maxWidth: "none", opacity: (n === 2) === hard ? 1 : 0 });
  const tap = (at: number, cy: number) => {
    const q = win(t, at - 0.26, at - 0.12, at + 0.3, at + 0.5);
    const p = ease(t, at, at + 0.4);
    return q <= 0.01 ? null : <div key={at} style={{ position: "absolute", left: 890 - 44, top: cy - 44, width: 88, height: 88, borderRadius: 88, border: `6px solid ${C.red}`, opacity: q, transform: `scale(${1.5 - 0.5 * ease(t, at - 0.26, at) + 0.25 * p})` }} />;
  };
  return (
    <div style={{ position: "absolute", left: 60, top: 640 + y, width: w, height: CROP.h * k, borderRadius: 34, overflow: "hidden", opacity: a, background: "#FBFAF7", boxShadow: `0 40px 110px ${C.ia(0.9)}, 0 0 0 3px ${C.ba(0.5)}` }}>
      <Img src={staticFile("reel-light/ui/ar_14-what_l1.png")} style={img(1)} />
      <Img src={staticFile("reel-light/ui/ar_14-what_l2.png")} style={img(2)} />
      {tap(DU.light, (1528 - CROP.y) * k)}
      {tap(DU.hard, (1756 - CROP.y) * k)}
    </div>
  );
};
const Mark: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, DU.mark, DU.mark + 0.1, DU.plate + 0.02, DU.plate + 0.14);
  const b = ease(t, DU.out, DU.out + 0.1) * (t < DU.last ? 1 : 0);
  const dim = Math.max(a * 0.62, ease(t, DU.plate, DU.plate + 0.2) * (t < DU.last ? 0.62 : 0));
  return (
    <>
      {dim > 0.01 ? <AbsoluteFill style={{ background: C.ink, opacity: dim }} /> : null}
      {a > 0.01 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260, opacity: a }}>
          <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 640, transform: `scale(${ease(t, DU.mark, DU.mark + 0.3, 1.16, 1, Easing.out(Easing.exp))})` }} />
        </AbsoluteFill>
      ) : null}
      {b > 0.01 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260, opacity: b }}>
          <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560 }} />
          <div style={{ display: "flex", gap: 24, marginTop: 60 }}>
            <Img src={staticFile("app-store-badge.svg")} style={{ height: 100 }} />
            <Img src={staticFile("google-play-badge.svg")} style={{ height: 100 }} />
          </div>
        </AbsoluteFill>
      ) : null}
    </>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, DW.end, DW.end + 0.12);
  if (a <= 0.01) return null;
  const l = ease(t, DW.end + 0.2, DW.end + 0.45);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 160, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: C.ia(0.86) }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 580, zIndex: 1 }} />
      <div style={{ width: ease(t, DW.end + 0.1, DW.end + 0.5, 0, 240), height: 6, background: C.red, marginTop: 32, zIndex: 1 }} />
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 58, color: C.bone, marginTop: 30, direction: "rtl", opacity: l, zIndex: 1 }}>من فايترز إلى فايترز</div>
      <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 40, color: C.bone, marginTop: 22, direction: "rtl", opacity: l, zIndex: 1 }}>الرابط بالبايو</div>
    </AbsoluteFill>
  );
};

export const Overlay: React.FC<{ t: number; id: Id }> = ({ t, id }) => (
  <>
    {id === "I" ? null : <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.9)} 0%, ${C.ia(0.62)} 14%, transparent 36%), linear-gradient(to bottom, ${C.ia(0.5)} 0%, transparent 16%)` }} />}
    {id === "I" ? <Halves t={t} /> : null}
    <Mark t={t} />
    <HookTitle t={t} />
    <Tracker t={t} />
    <Proof t={t} id={id} />
    {id === "S" ? <Send t={t} /> : null}
    <Plate t={t} />
    {t < K.one - 0.05 ? null : CHUNKS.map((c, i) => <ChunkView key={i} c={c} t={t} id={id} />)}
    <EndCard t={t} />
  </>
);
export const CoverExtras: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.92)} 0%, transparent 26%)` }} />
    <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", left: 440, top: 1475, width: 190 }} />
  </>
);
void BLOWS;
