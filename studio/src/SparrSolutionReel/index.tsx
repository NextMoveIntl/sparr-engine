import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { Grain, Vignette } from "../SparrHowReel/Grain";
import {
  BRAND_AT, BRAND_TO, CAPS, CHAMP_AT, CHAMP_TO, PAGE_AT, PAGE_TO, DURATION, END_LEN, FPS, HOOK_END, SCREENS, SEGS, TALK_END, ZOOMS,
  f, o, segOut, type Rect, type Screen,
} from "./edl";

export const SOLUTION_REEL_DURATION = DURATION;

/**
 * SparrSolutionReel — a fighter to camera, 2026-09-25. One take, cut on two silences,
 * dressed with: the hook "لقيت حل لمشكلتك" on frame 0, word-synced Arabic captions,
 * punch-in zooms on the beats, the real app screens while he explains the map, and
 * the install card. Footage on ink, product on bone, red as accent only.
 */
export const SparrSolutionReel: React.FC = () => {
  const endFrom = Math.round(TALK_END * FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Talk />
      {SCREENS.map((s) => (
        <Sequence key={s.src} from={f(s.from)} durationInFrames={f(s.to) - f(s.from)} layout="none">
          <ScreenPage s={s} />
        </Sequence>
      ))}
      <Sequence from={f(BRAND_AT)} durationInFrames={f(BRAND_TO) - f(BRAND_AT)} layout="none">
        <BrandPop />
      </Sequence>
      <Sequence from={f(CHAMP_AT)} durationInFrames={f(CHAMP_TO) - f(CHAMP_AT)} layout="none">
        <PointCard len={f(CHAMP_TO) - f(CHAMP_AT)} label="بطولة المملكة">
          <OffthreadVideo src={staticFile("reel-solution/ring.mp4")} playbackRate={0.8} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </PointCard>
      </Sequence>
      <Sequence from={f(PAGE_AT)} durationInFrames={f(PAGE_TO) - f(PAGE_AT)} layout="none">
        <PointCard len={f(PAGE_TO) - f(PAGE_AT)} label="صفحة SPARR" square>
          <PageFace />
        </PointCard>
      </Sequence>
      <Sequence from={0} durationInFrames={HOOK_END} layout="none">
        <Hook len={HOOK_END} />
      </Sequence>
      <Captions />
      <Sequence from={endFrom} layout="none">
        <EndCard len={DURATION - endFrom} />
      </Sequence>
      {SEGS.map(([a, b], i) => (
        <Sequence key={`a${i}`} from={Math.round(segOut[i] * FPS)} durationInFrames={Math.round((b - a) * FPS)} layout="none">
          <Audio
            src={staticFile("reel-solution/voice.wav")}
            startFrom={Math.round(a * FPS)}
            endAt={Math.round(b * FPS)}
            volume={(fr) => {
              const n = Math.round((b - a) * FPS);
              return Math.min(1, fr / 1, (n - fr) / 1);
            }}
          />
        </Sequence>
      ))}
      <Grain opacity={0.035} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ footage */

const zoomAt = (t: number) => {
  // t is output seconds; ZOOMS are source seconds
  let prev = ZOOMS[0][1];
  let cur = ZOOMS[0][1];
  let at = 0;
  for (const [s, z] of ZOOMS) {
    if (o(s) <= t) { prev = cur; cur = z; at = o(s); }
  }
  const k = Easing.out(Easing.cubic)(Math.min(1, (t - at) * FPS / 5));
  return prev + (cur - prev) * k;
};

const Talk: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const z = zoomAt(t) * interpolate(frame % 600, [0, 600], [1, 1.015]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 38%" }}>
        {SEGS.map(([a, b], i) => (
          <Sequence key={i} from={Math.round(segOut[i] * FPS)} durationInFrames={Math.round((b - a) * FPS)} layout="none">
            <OffthreadVideo
              src={staticFile("reel-solution/talk.mp4")}
              startFrom={Math.round(a * FPS)}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Sequence>
        ))}
      </AbsoluteFill>
      {/* top and bottom scrims so type always has a ground */}
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.55)} 0%, transparent 26%, transparent 55%, ${C.ia(0.6)} 100%)` }} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------------- hook */

const Hook: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = [
    { t: "لقيت حل", at: 0, red: false },
    { t: "لمشكلتك", at: 5, red: true },
  ];
  const out = interpolate(frame, [len - 6, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rule = interpolate(frame, [8, 24], [0, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  let shake = 0;
  for (const l of lines) {
    const d = frame - l.at;
    if (d >= 0 && d < 9) shake += (1 - d / 9) * (d % 2 ? 1 : -1) * 8;
  }
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, opacity: out, direction: "rtl", transform: `translate(${shake}px, ${-shake * 0.4}px)` }}>
      {lines.map((l, i) => {
        const sp = spring({ frame: frame - l.at, fps, config: { damping: 12, stiffness: 220, mass: 0.7 } });
        return (
          <div
            key={i}
            style={{
              fontFamily: ALEX, fontWeight: 900, fontSize: 168, lineHeight: 1.12,
              color: l.red ? C.red : C.bone, opacity: frame >= l.at ? Math.min(1, sp * 1.5) : 0,
              transform: `scale(${1.4 - 0.4 * sp})`,
              textShadow: l.red ? `0 6px 40px ${C.ia(0.6)}` : `0 6px 44px ${C.ia(0.85)}`,
              WebkitTextStroke: l.red ? `2px ${C.ia(0.25)}` : undefined,
            }}
          >
            {l.t}
          </div>
        );
      })}
      <div style={{ width: rule, height: 6, backgroundColor: C.red, marginTop: 22 }} />
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------------- captions */

const screenRanges = SCREENS.map((s) => [o(s.from), o(s.to)] as [number, number]);

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (frame < HOOK_END || t >= TALK_END) return null;
  const gi = CAPS.findIndex((g, i) => {
    const next = CAPS[i + 1];
    const s = o(g[0].s);
    const end = next ? o(next[0].s) : TALK_END;
    return t >= s - 0.04 && t < Math.min(end, s + 2.6);
  });
  if (gi < 0) return null;
  const g = CAPS[gi];
  const light = screenRanges.some(([a, b]) => t >= a && t < b);
  const gf = frame - Math.round(o(g[0].s) * FPS);
  const rise = interpolate(gf, [-1, 5], [22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const op = interpolate(gf, [-1, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const len = g.reduce((n, w) => n + w.t.length, 0) + g.length - 1;
  const size = Math.max(64, Math.min(104, Math.floor(900 / (len * 0.55))));
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute", top: light ? 1470 : 1230, width: 1080, textAlign: "center", direction: "rtl",
          fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: 1.2, whiteSpace: "nowrap",
          opacity: op, transform: `translateY(${rise}px)`,
          textShadow: light ? "none" : `0 4px 26px ${C.ia(0.9)}, 0 2px 6px ${C.ia(0.8)}`,
        }}
      >
        {g.map((w, i) => {
          const ws = o(w.s);
          const wf = frame - Math.round(ws * FPS);
          const said = wf >= -1;
          const pop = interpolate(wf, [0, 3, 7], [1, 1.14, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const base = light ? C.ink : C.bone;
          return (
            <span
              key={i}
              style={{
                display: "inline-block", margin: `0 ${size * 0.13}px`,
                direction: w.t === "SPARR" ? "ltr" : undefined, unicodeBidi: w.t === "SPARR" ? "isolate" : undefined,
                color: w.k && said ? C.red : base,
                opacity: said ? 1 : 0.5,
                transform: `scale(${said ? pop : 1})`,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- app screens */

/** One app shot on its own, for a creator to lay over his own footage: the phone plate
 *  only, on transparency (or chroma green), 1080x1920 so every shot shares one canvas. */
export const OVERLAY_LENS = [f(SCREENS[0].to) - f(SCREENS[0].from), 75, 75];
export const SparrSolutionOverlay: React.FC<{ shot: number; green?: boolean }> = ({ shot, green }) => (
  <AbsoluteFill style={{ backgroundColor: green ? "#00FF00" : "transparent" }}>
    <ScreenPage s={SCREENS[shot]} overlay />
  </AbsoluteFill>
);

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rectAt = (s: Screen, t: number): Rect => {
  let r = s.keys[0].r;
  for (let i = 1; i < s.keys.length; i++) {
    const k = s.keys[i];
    const at = o(k.at);
    if (t < at) break;
    const e = Easing.inOut(Easing.cubic)(Math.min(1, ((t - at) * FPS) / (k.dur ?? 16)));
    r = [0, 1, 2, 3].map((j) => lerp(r[j], k.r[j], e)) as unknown as Rect;
  }
  return r;
};

const BOX_W = 900;
const BOX_H = 1060;
const BOX_TOP = 330;

const ScreenPage: React.FC<{ s: Screen; bare?: boolean; overlay?: boolean }> = ({ s, bare: bare0, overlay }) => {
  const bare = bare0 || overlay;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = o(s.from) + frame / FPS;
  const [x, y, w, h] = rectAt(s, t);
  const aspect = (w * s.w) / (h * s.h);
  const plateW = aspect > BOX_W / BOX_H ? BOX_W : BOX_H * aspect;
  const plateH = plateW / aspect;
  const sc = plateW / (w * s.w);
  const first = s === SCREENS[0] || !!overlay;
  const inK = first ? spring({ frame, fps, config: { damping: 16, stiffness: 170 } }) : 1;
  const punch = overlay ? 1 : interpolate(frame, [0, 8], [1.03, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const titleIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const flash = first && !overlay ? interpolate(frame, [0, 2, 8], [0.9, 0.9, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: overlay ? "transparent" : C.bone, overflow: "hidden" }}>
      {overlay ? null : <AbsoluteFill
        style={{ backgroundImage: `repeating-linear-gradient(115deg, ${C.ia(0.035)} 0px, ${C.ia(0.035)} 1px, transparent 1px, transparent 13px)` }}
      />}
      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        {bare ? null : <div
          style={{
            position: "absolute", top: 150, width: 1080, textAlign: "center", direction: "rtl",
            fontFamily: ALEX, fontWeight: 900, fontSize: 104, color: C.ink, opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 24}px)`,
          }}
        >
          {s.title}
          <div style={{ margin: "14px auto 0", width: 140 * titleIn, height: 5, backgroundColor: C.red }} />
        </div>}
        <div
          style={{
            position: "absolute", left: (1080 - plateW) / 2, top: BOX_TOP + 20 + (BOX_H - plateH) / 2 + (1 - inK) * 90,
            width: plateW, height: plateH, overflow: "hidden", borderRadius: 32, opacity: Math.min(1, inK * 1.5),
            boxShadow: `0 40px 90px ${C.ia(0.34)}, 0 6px 18px ${C.ia(0.2)}`, backgroundColor: C.ink,
          }}
        >
          <Img
            src={staticFile(`reel-en/ui/${s.src}.png`)}
            style={{ position: "absolute", left: -x * s.w * sc, top: -y * s.h * sc, width: s.w * sc, height: s.h * sc, maxWidth: "none" }}
          />
          {s.taps.map((tp, i) => (
            <Tap key={i} frame={frame - Math.round((o(tp.at) - o(s.from)) * FPS)} px={(tp.x - x) * s.w * sc} py={(tp.y - y) * s.h * sc} />
          ))}
        </div>
      </AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ backgroundColor: C.paper, opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

const Tap: React.FC<{ frame: number; px: number; py: number }> = ({ frame, px, py }) => {
  if (frame < -4 || frame > 24) return null;
  const dotIn = interpolate(frame, [-4, 0, 4, 18, 24], [0, 1, 0.82, 0.82, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotS = interpolate(frame, [-4, 0, 5], [1.5, 1, 0.86], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringR = interpolate(frame, [0, 18], [30, 110], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ringO = interpolate(frame, [0, 4, 18], [0, 0.95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: px - ringR, top: py - ringR, width: ringR * 2, height: ringR * 2, borderRadius: "50%", border: `5px solid ${C.red}`, opacity: ringO }} />
      <div
        style={{
          position: "absolute", left: px - 34, top: py - 34, width: 68, height: 68, borderRadius: "50%",
          backgroundColor: C.ba(0.8), opacity: dotIn, transform: `scale(${dotS})`, boxShadow: `0 0 0 3px ${C.ra(0.9)}, 0 8px 24px ${C.ia(0.5)}`,
        }}
      />
    </>
  );
};

/* ------------------------------------------------------ pointed-at cards */

/** A card that lands where he points: upper-left of frame (his right hand). */
const PointCard: React.FC<{ len: number; label: string; square?: boolean; children: React.ReactNode }> = ({ len, label, square, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 13, stiffness: 190, mass: 0.7 } });
  const out = interpolate(frame, [len - 6, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w = 470;
  const h = square ? 430 : 600;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div
        style={{
          position: "absolute", left: 70, top: 250, width: w,
          transform: `translate(${(1 - sp) * -80}px, ${(1 - sp) * -60}px) scale(${0.7 + 0.3 * sp}) rotate(${-4 + (1 - sp) * -8}deg)`,
          transformOrigin: "100% 100%", opacity: Math.min(1, sp * 1.6),
        }}
      >
        <div style={{ width: w, height: h, borderRadius: 30, overflow: "hidden", border: `5px solid ${C.bone}`, boxShadow: `0 30px 80px ${C.ia(0.65)}`, backgroundColor: C.ink }}>
          {children}
        </div>
        <div
          style={{
            marginTop: 18, alignSelf: "flex-start", display: "inline-block", padding: "10px 26px", borderRadius: 14,
            backgroundColor: C.red, color: C.bone, fontFamily: ALEX, fontWeight: 900, fontSize: 50, direction: "rtl",
          }}
        >
          {label}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** "هاي صفحتهم" — Sparr's page, drawn as a profile header: the mark, the name, Follow. */
const PageFace: React.FC = () => {
  const frame = useCurrentFrame();
  const press = interpolate(frame, [26, 30, 36], [1, 0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const followed = frame >= 30;
  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 170, height: 170, borderRadius: "50%", backgroundColor: C.red, display: "flex", alignItems: "center", justifyContent: "center", border: `4px solid ${C.bone}` }}>
        <Img src={staticFile("reel-solution/mark.png")} style={{ width: 110, height: 110, objectFit: "contain" }} />
      </div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 60, color: C.bone, marginTop: 22, letterSpacing: 2 }}>SPARR</div>
      <div
        style={{
          marginTop: 22, padding: "12px 70px", borderRadius: 14, fontFamily: ALEX, fontWeight: 700, fontSize: 40, direction: "rtl",
          backgroundColor: followed ? C.slate : C.red, color: C.bone, transform: `scale(${press})`,
        }}
      >
        {followed ? "متابَع ✓" : "متابعة"}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- brand + end */

const BrandPop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 11, stiffness: 200, mass: 0.7 } });
  const len = f(BRAND_TO) - f(BRAND_AT);
  const out = interpolate(frame, [len - 5, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300, opacity: out }}>
      <Img
        src={staticFile("reel-solution/mark.png")}
        style={{
          width: 260, height: 260, borderRadius: 60, padding: 34, backgroundColor: C.red, boxSizing: "border-box", opacity: Math.min(1, sp * 1.4),
          transform: `scale(${0.5 + 0.5 * sp}) rotate(${(1 - sp) * -12}deg)`,
          boxShadow: `0 30px 80px ${C.ia(0.7)}`,
        }}
      />
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const markIn = spring({ frame: frame - 2, fps, config: { damping: 15, stiffness: 160 } });
  const rule = interpolate(frame, [10, 26], [0, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const lineIn = interpolate(frame, [12, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const badgesIn = interpolate(frame, [20, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cut = interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite, opacity: cut }}>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(0.035)} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 42%, ${C.ba(0.06)} 0%, transparent 70%)` }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 240 }}>
        <Img
          src={staticFile("reel-ar/wordmark_white.png")}
          style={{ width: 460, opacity: Math.min(1, markIn * 1.4), transform: `translateY(${(1 - markIn) * 30}px) scale(${1.08 - 0.08 * markIn})` }}
        />
        <div style={{ width: rule, height: 4, backgroundColor: C.red, margin: "44px 0 40px" }} />
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 92, color: C.bone, opacity: lineIn, direction: "rtl", transform: `translateY(${(1 - lineIn) * 16}px)` }}>
          نزّله <span style={{ color: C.red }}>مجانًا</span>
        </div>
        <div style={{ fontFamily: ALEX, fontWeight: 400, fontSize: 40, color: C.steel, opacity: lineIn, direction: "rtl", marginTop: 14 }}>
          وشوف مين عنده سبارينغ جنبك
        </div>
        <div style={{ display: "flex", gap: 26, marginTop: 54, opacity: badgesIn, alignItems: "center" }}>
          <Img src={staticFile("app-store-badge.svg")} style={{ height: 78 }} />
          <Img src={staticFile("google-play-badge.svg")} style={{ height: 78 }} />
        </div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};

export const END_SECONDS = END_LEN;
