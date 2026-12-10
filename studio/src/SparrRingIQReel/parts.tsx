import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import type { Cap, Pop, Shot } from "./edl";
import { CHIPS, METER } from "./edl";

const DIR = "reel-ringiq";

export const ease = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

const lin = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const Hairlines: React.FC<{ opacity?: number }> = ({ opacity = 0.035 }) => (
  <AbsoluteFill
    style={{
      backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(opacity)} 0px, ${C.ba(
        opacity,
      )} 1px, transparent 1px, transparent 13px)`,
    }}
  />
);

const words = (text: string, accent: string[] = []) =>
  text.split(" ").map((w, i, a) => (
    <span key={i} style={{ color: accent.includes(w) ? C.red : undefined }}>
      {w}
      {i < a.length - 1 ? " " : ""}
    </span>
  ));

/* ------------------------------------------------------------------ shot -- */

/**
 * One graded clip. Same motion contract as SparrPartnerReel/Shot (linear push,
 * 8-frame settle, two-frame shutter, identical scrim on every shot) plus two
 * things this reel needs: a playback rate, and a freeze.
 */
export const RShot: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { len, drift, pan = 0, trim = 0, rate = 1, freezeAt } = shot;
  const base = lin(frame, 0, len, drift[0], drift[1]);
  const punch = ease(frame, 0, 8, 1.035, 1);
  const x = lin(frame, 0, len, 0, pan);
  const shutter = lin(frame, len - 2, len, 0, 3.5);
  const frozen = freezeAt !== undefined && frame >= freezeAt;
  // On the freeze the frame drains of colour and pushes in a touch — time stopped.
  const fz = freezeAt !== undefined ? ease(frame, freezeAt, freezeAt + 6, 0, 1) : 0;

  const video = (
    <OffthreadVideo
      src={staticFile(`${DIR}/clips/${shot.src}.mp4`)}
      startFrom={Math.round(trim * 30)}
      playbackRate={rate}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
      muted
    />
  );

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${base * punch * (1 + 0.025 * fz)}) translateX(${x}px)`,
          filter:
            [shutter > 0.01 ? `blur(${shutter}px)` : "", fz > 0 ? `grayscale(${0.85 * fz}) contrast(${1 + 0.12 * fz})` : ""]
              .join(" ")
              .trim() || undefined,
        }}
      >
        {frozen ? <Freeze frame={freezeAt!}>{video}</Freeze> : video}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(to top, ${C.ia(0.9)} 0%, ${C.ia(0.68)} 22%, ${C.ia(
            0.12,
          )} 52%, transparent 72%)`,
        }}
      />
      <AbsoluteFill
        style={{ background: `linear-gradient(to bottom, ${C.ia(0.55)} 0%, transparent 24%)` }}
      />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- caption -- */

const SAFE_W = 888;

/** House line: bottom-right, wipe in from the right, red hairline under it. */
export const Caption: React.FC<{ cap: Cap }> = ({ cap }) => {
  const frame = useCurrentFrame();
  const { len, text, accent, kicker } = cap;
  const lines = text.split("\n");
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.max(64, Math.min(100, Math.floor(SAFE_W / (longest * 0.6))));
  const p = ease(frame, 0, 14, 0, 1);
  const rise = ease(frame, 0, 16, 26, 0);
  const out = lin(frame, len - 6, len, 1, 0);
  const rule = ease(frame, 6, 22, 0, 148);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "flex-end",
        padding: "0 96px 520px 96px",
        opacity: out,
      }}
    >
      <div style={{ direction: "rtl", textAlign: "right" }}>
        {kicker ? (
          <div
            style={{
              fontFamily: mono,
              fontSize: 24,
              letterSpacing: "0.26em",
              color: C.steel,
              direction: "ltr",
              textAlign: "right",
              marginBottom: 14,
              opacity: p,
            }}
          >
            {kicker}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1.22,
            letterSpacing: 0,
            whiteSpace: "nowrap",
            color: C.bone,
            transform: `translateY(${rise}px)`,
            clipPath: `inset(-14% 0% -22% ${(1 - p) * 100}%)`,
            textShadow: `0 4px 42px ${C.ia(0.8)}`,
          }}
        >
          {lines.map((l, i) => (
            <div key={i}>{words(l, accent)}</div>
          ))}
        </div>
        <div style={{ marginTop: 24, width: rule, height: 3, backgroundColor: C.red, marginLeft: "auto" }} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------- pop -- */

/**
 * A centre word on the beat the voice hits. Lands with a short overshoot and
 * no bounce. Optional steel kicker above it, and an optional red strike — the
 * correction device from reel #16, for "not his speed, not his power".
 */
export const PopWord: React.FC<{ pop: Pop & { wordAt?: number } }> = ({ pop }) => {
  const frame = useCurrentFrame();
  const { len, text, accent, kicker, y = 860, strikeAt, wordAt = 0 } = pop;
  const kIn = ease(frame, 0, 6, 0, 1);
  const wIn = ease(frame, wordAt, wordAt + 5, 0, 1);
  const scale = ease(frame, wordAt, wordAt + 7, 1.18, 1);
  const out = lin(frame, len - 5, len, 1, 0);
  const strike = strikeAt !== undefined ? ease(frame, strikeAt, strikeAt + 7, 0, 1) : 0;
  const dim = strikeAt !== undefined ? lin(frame, strikeAt + 4, strikeAt + 10, 1, 0.5) : 1;

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: y - 160,
          height: 320,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {kicker ? (
          <div
            style={{
              fontFamily: ALEX,
              fontWeight: 700,
              fontSize: 54,
              color: C.steel,
              direction: "rtl",
              opacity: kIn,
              marginBottom: 6,
              textShadow: `0 4px 30px ${C.ia(0.85)}`,
            }}
          >
            {kicker}
          </div>
        ) : null}
        <div style={{ position: "relative" }}>
          <div
            style={{
              fontFamily: ALEX,
              fontWeight: 900,
              // fit the frame: Alexandria Black runs ~0.75em/char on long Arabic words
              fontSize: Math.min(150, Math.floor(1340 / text.length)),
              lineHeight: 1.2,
              letterSpacing: 0,
              whiteSpace: "nowrap",
              color: C.bone,
              direction: "rtl",
              opacity: wIn * dim,
              transform: `scale(${scale})`,
              textShadow: `0 8px 70px ${C.ia(0.9)}`,
            }}
          >
            {words(text, accent)}
          </div>
          {strikeAt !== undefined ? (
            <div
              style={{
                position: "absolute",
                top: "54%",
                right: -12,
                width: `calc(${strike * 100}% + ${strike * 24}px)`,
                height: 9,
                backgroundColor: C.red,
              }}
            />
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ chips -- */

export const Chips: React.FC = () => {
  const frame = useCurrentFrame();
  const out = lin(frame, CHIPS.len - 6, CHIPS.len, 1, 0);
  const shown = CHIPS.items.filter((c) => frame >= c.at);
  return (
    <AbsoluteFill
      style={{ justifyContent: "flex-end", alignItems: "flex-end", padding: "0 96px 500px 96px", opacity: out }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 16 }}>
        {shown.map((c, i) => {
          const newest = i === shown.length - 1;
          const a = ease(frame, c.at, c.at + 6, 0, 1);
          const s = ease(frame, c.at, c.at + 7, 1.12, 1);
          return (
            <div
              key={c.text}
              style={{
                fontFamily: ALEX,
                fontWeight: 900,
                fontSize: 60,
                lineHeight: 1,
                letterSpacing: 0,
                padding: "20px 30px 26px",
                direction: "rtl",
                color: C.bone,
                backgroundColor: newest ? C.red : C.ia(0.74),
                border: `2px solid ${newest ? C.red : C.ba(0.2)}`,
                opacity: a,
                transform: `scale(${s})`,
                transformOrigin: "right center",
              }}
            >
              {c.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ meter -- */

const SEG = 12;

export const Meter: React.FC = () => {
  const frame = useCurrentFrame(); // reel frame — mounted at 0
  if (frame < METER.from || frame >= METER.to) return null;
  for (const [a, b] of METER.hide) if (frame >= a && frame < b) return null;

  let lit = 0;
  let litAt = 0;
  for (const [f, n] of METER.steps) if (frame >= f) { lit = n; litAt = f; }
  const appear = ease(frame, METER.from, METER.from + 10, 0, 1);
  const fresh = 1 - lin(frame, litAt, litAt + 8, 0, 1);
  const stall =
    frame >= METER.stall.at && frame < METER.stall.at + METER.stall.len && Math.floor((frame - METER.stall.at) / 3) % 2 === 0;
  const doubled = frame >= METER.double;
  const dIn = ease(frame, METER.double, METER.double + 8, 0, 1);

  let week: string | null = null;
  let weekAt = 0;
  for (const [f, w] of METER.weeks) if (frame >= f && frame < METER.weeksTo) { week = w; weekAt = f; }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 168,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: appear,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "ltr" }}>
          <div style={{ fontFamily: mono, fontSize: 26, letterSpacing: "0.24em", color: C.bone }}>
            RING IQ
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {Array.from({ length: SEG }).map((_, i) => {
              const on = i < lit;
              const newest = i === lit - 1;
              let bg = on ? C.bone : C.ba(0.14);
              if (on && newest && fresh > 0) bg = C.red;
              if (stall && on) bg = C.red;
              if (doubled && on) bg = C.red;
              return (
                <div
                  key={i}
                  style={{
                    width: 30,
                    height: 26,
                    backgroundColor: bg,
                    transform: newest && fresh > 0 ? `scaleY(${1 + 0.35 * fresh})` : undefined,
                    boxShadow: `0 2px 18px ${C.ia(0.6)}`,
                  }}
                />
              );
            })}
          </div>
          <div
            style={{
              fontFamily: mono,
              fontSize: 30,
              fontWeight: 500,
              color: C.red,
              width: 60,
              opacity: doubled ? dIn : 0,
              transform: `scale(${doubled ? 1 + 0.4 * (1 - dIn) : 1})`,
            }}
          >
            ×2
          </div>
        </div>
        {week ? (
          <div
            style={{
              marginTop: 22,
              fontFamily: mono,
              fontSize: 26,
              letterSpacing: "0.3em",
              color: C.steel,
              opacity: ease(frame, weekAt, weekAt + 5, 0, 1),
            }}
          >
            {week}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- read HUD -- */

/**
 * Over the `read` shot (slowed to half speed): brackets find the opponent,
 * close on him and lock — then time stops and a red line draws where his lead
 * hand is about to go. "He knows what his opponent will do before he does it,"
 * drawn as film study, not as an effect.
 *
 * Coordinates are canvas px, read off the graded clip (1188×2112 shown at 0.909,
 * no crop, no drift on this shot). The opponent is the fighter on the LEFT.
 */
export const ReadHUD: React.FC = () => {
  const frame = useCurrentFrame(); // local to the shot, 0–90
  const FZ = 64;
  // head drifts left as he circles: canvas x ~364 -> ~273 over the slowed run
  const cx = lin(frame, 0, FZ, 360, 280);
  const cy = lin(frame, 0, FZ, 760, 790);
  const lock = ease(frame, 8, 44, 0, 1);
  const w = 520 - 180 * lock;
  const h = 760 - 200 * lock;
  const vis = ease(frame, 2, 8, 0, 1);
  const locked = frame >= 44;
  const col = locked ? C.red : C.bone;
  const arm = 46;
  const arc = ease(frame, FZ + 2, FZ + 16, 0, 1);

  const box = { left: cx - w / 2, top: cy - h / 2 };
  const corner = (dx: 0 | 1, dy: 0 | 1): React.CSSProperties => ({
    position: "absolute",
    left: box.left + dx * w - (dx ? arm : 0),
    top: box.top + dy * h - (dy ? arm : 0),
    width: arm,
    height: arm,
    borderColor: col,
    borderStyle: "solid",
    borderWidth: 0,
    [dy ? "borderBottomWidth" : "borderTopWidth"]: 4,
    [dx ? "borderRightWidth" : "borderLeftWidth"]: 4,
  });

  // the predicted path: from his lead hand to where our fighter's head is
  const x0 = 400, y0 = 905, x1 = 640, y1 = 690;
  const path = `M ${x0} ${y0} Q ${(x0 + x1) / 2 + 30} ${y0 - 40} ${x1} ${y1}`;

  return (
    <AbsoluteFill style={{ opacity: vis, pointerEvents: "none" }}>
      <div style={corner(0, 0)} />
      <div style={corner(1, 0)} />
      <div style={corner(0, 1)} />
      <div style={corner(1, 1)} />
      <div
        style={{
          position: "absolute",
          left: box.left,
          top: box.top - 44,
          fontFamily: mono,
          fontSize: 22,
          letterSpacing: "0.24em",
          color: col,
          textShadow: `0 2px 12px ${C.ia(0.9)}`,
        }}
      >
        {locked ? "LOCKED" : "READING" + ".".repeat(1 + (Math.floor(frame / 6) % 3))}
      </div>
      {frame >= FZ ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path
            d={path}
            fill="none"
            stroke={C.red}
            strokeWidth={6}
            strokeDasharray="18 12"
            pathLength={1}
            style={{ strokeDasharray: `${arc} 1` }}
          />
          <circle cx={x1} cy={y1} r={14 * arc} fill="none" stroke={C.red} strokeWidth={4} />
          <text
            x={x1 + 26}
            y={y1 - 18}
            fill={C.bone}
            fontFamily={mono}
            fontSize={24}
            letterSpacing="0.2em"
            opacity={arc}
          >
            NEXT: JAB
          </text>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ type cards -- */

export const TitleCard: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const s = ease(frame, 0, 10, 1.14, 1);
  const rule = ease(frame, 6, 22, 0, 300);
  const kick = ease(frame, 14, 26, 0, 1);
  const out = lin(frame, len - 4, len, 1, 0);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, opacity: out }}>
      <AbsoluteFill style={{ transform: `translateX(${lin(frame, 0, len, 0, -20)}px)` }}>
        <Hairlines opacity={0.05} />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 160 }}>
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 250,
            letterSpacing: "-0.02em",
            lineHeight: 1,
            color: C.bone,
            direction: "ltr",
            transform: `scale(${s})`,
          }}
        >
          RING <span style={{ color: C.red }}>IQ</span>
        </div>
        <div style={{ width: rule, height: 4, backgroundColor: C.red, margin: "44px 0 34px" }} />
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 700,
            fontSize: 50,
            color: C.steel,
            direction: "rtl",
            opacity: kick,
          }}
        >
          شغلة وحدة
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MostCard: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const s = ease(frame, 0, 7, 1.12, 1);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, justifyContent: "center", alignItems: "center", paddingBottom: 160 }}>
      <Hairlines opacity={0.05} />
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 170,
          color: C.bone,
          direction: "rtl",
          transform: `scale(${s})`,
          opacity: lin(frame, len - 3, len, 1, 0.6),
        }}
      >
        والأهم<span style={{ color: C.red }}>؟</span>
      </div>
    </AbsoluteFill>
  );
};

export const SparrCard: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const MARK = 30; // "عملنا Sparr" lands here
  const t1 = ease(frame, 0, 10, 0, 1) * lin(frame, MARK - 5, MARK, 1, 0);
  const mIn = ease(frame, MARK, MARK + 12, 0, 1);
  const mRise = ease(frame, MARK, MARK + 14, 24, 0);
  const rule = ease(frame, MARK + 6, MARK + 20, 0, 210);
  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
      <Hairlines />
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse 70% 45% at 50% 40%, ${C.ba(0.05)} 0%, transparent 70%)` }}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 230 }}>
        {frame < MARK ? (
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 120, color: C.bone, direction: "rtl", opacity: t1 }}>
            وعشان هيك
          </div>
        ) : (
          <>
            <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 460, opacity: mIn, transform: `translateY(${mRise}px)` }} />
            <div style={{ width: rule, height: 4, backgroundColor: C.red, margin: "44px 0 0" }} />
          </>
        )}
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: lin(frame, len - 3, len, 1, 1) }} />
    </AbsoluteFill>
  );
};

/** The real app, briefly: the map, then Find Fighters. Privacy-masked captures. */
export const PhoneScene: React.FC<{ len: number; swap: number }> = ({ len, swap }) => {
  const frame = useCurrentFrame();
  const W = 520;
  const H = Math.round((W * 2532) / 1170);
  const rise = ease(frame, 0, 14, 90, 0);
  const a = ease(frame, 0, 10, 0, 1);
  const s = lin(frame, 0, len, 1, 1.04);
  const swapP = ease(frame, swap, swap + 8, 0, 1);
  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
      <Hairlines />
      <div
        style={{
          position: "absolute",
          left: 540 - W / 2 - 16,
          top: 150 + rise,
          width: W + 32,
          height: H + 32,
          borderRadius: 74,
          background: "#1A1B1D",
          boxShadow: `0 0 0 2px #2B2C2F, 0 40px 90px ${C.ia(0.7)}`,
          opacity: a,
          transform: `scale(${s})`,
          transformOrigin: "50% 0%",
        }}
      >
        <div style={{ position: "absolute", left: 16, top: 16, width: W, height: H, borderRadius: 58, overflow: "hidden", background: "#000" }}>
          <Img src={staticFile(`${DIR}/ui_map.png`)} style={{ position: "absolute", width: W, top: 0 }} />
          <Img
            src={staticFile(`${DIR}/ui_find.png`)}
            style={{ position: "absolute", width: W, top: 0, transform: `translateX(${(1 - swapP) * W}px)` }}
          />
        </div>
      </div>
      <AbsoluteFill
        style={{ background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.6)} 26%, transparent 46%)` }}
      />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- silhouette -- */

const PANEL = { left: 110, top: 640, w: 860, h: 920 };
const SIL_W = 820;
const SIL_H = Math.round((SIL_W * 1041) / 1194);
// the head, measured off the cut-out's alpha: centre at 0.515 / 0.163
const HEAD_X = PANEL.left + 20 + 0.515 * SIL_W;
const HEAD_Y = PANEL.top + PANEL.h - SIL_H + 0.163 * SIL_H;

/**
 * The fighter nobody names. CC BY 2.0 photograph (ian mcwilliams, via Wikimedia
 * Commons), cut out and filled solid: the shoulder roll, the glove at the chin,
 * the lead shoulder up. A boxing fan reads the stance; nobody else gets a face.
 * On the closing card a ghost of the photograph comes through at ~20% — almost,
 * never. The reveal belongs to the comments.
 */
export const Silhouette: React.FC<{ ghost: number; qPulse: number; push: number }> = ({ ghost, qPulse, push }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: PANEL.left,
        top: PANEL.top,
        width: PANEL.w,
        height: PANEL.h,
        backgroundColor: C.bone,
        overflow: "hidden",
        transform: `scale(${push})`,
        transformOrigin: "50% 100%",
        boxShadow: `0 40px 120px ${C.ia(0.7)}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `repeating-linear-gradient(115deg, ${C.ia(0.05)} 0px, ${C.ia(0.05)} 1px, transparent 1px, transparent 13px)`,
        }}
      />
      <Img
        src={staticFile(`${DIR}/floyd_cut.png`)}
        style={{ position: "absolute", left: 20, bottom: 0, width: SIL_W, height: SIL_H, filter: "brightness(0)", opacity: 0.94 }}
      />
      {ghost > 0 ? (
        <Img
          src={staticFile(`${DIR}/floyd_cut.png`)}
          style={{
            position: "absolute",
            left: 20,
            bottom: 0,
            width: SIL_W,
            height: SIL_H,
            filter: "grayscale(1) brightness(0.55) contrast(1.3)",
            opacity: ghost,
          }}
        />
      ) : null}
      {/* inner red frame */}
      <div style={{ position: "absolute", inset: 18, border: `3px solid ${C.red}` }} />
      <Img
        src={staticFile("reel-ar/wordmark_white.png")}
        style={{ position: "absolute", top: 50, left: 50, width: 170, filter: "invert(1)", opacity: 0.85 }}
      />
      <div
        style={{
          position: "absolute",
          top: 58,
          right: 52,
          fontFamily: mono,
          fontSize: 20,
          letterSpacing: "0.24em",
          color: C.ia(0.55),
        }}
      >
        RING IQ · ???
      </div>
      <div
        style={{
          position: "absolute",
          left: HEAD_X - PANEL.left - 200,
          top: HEAD_Y - PANEL.top - 210,
          width: 400,
          height: 400,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 300,
          lineHeight: 1,
          color: C.red,
          transform: `scale(${qPulse})`,
        }}
      >
        ؟
      </div>
    </div>
  </>
);

type Line = { at: number; to: number; text: string; accent?: string[]; size?: number; color?: string };

const TopLines: React.FC<{ lines: Line[]; frame: number; instant?: boolean }> = ({ lines, frame, instant }) => (
  <>
    {lines.map((l, i) => {
      if (frame < l.at || frame >= l.to) return null;
      const a = instant && l.at === 0 ? 1 : ease(frame, l.at, l.at + 7, 0, 1);
      const r = instant && l.at === 0 ? 0 : ease(frame, l.at, l.at + 9, 18, 0);
      const out = lin(frame, l.to - 5, l.to, 1, 0);
      return (
        <div
          key={i}
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: l.size ?? 92,
            lineHeight: 1.22,
            letterSpacing: 0,
            whiteSpace: "pre",
            textAlign: "center",
            color: l.color ?? C.bone,
            direction: "rtl",
            opacity: a * out,
            transform: `translateY(${r}px)`,
          }}
        >
          {l.text.split("\n").map((t, k) => (
            <div key={k}>{words(t, l.accent)}</div>
          ))}
        </div>
      );
    })}
  </>
);

/** Opening card: the hook is on frame 0, fully set — no build-up. */
export const SilA: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
      <Hairlines />
      <Silhouette ghost={0} qPulse={1 + 0.05 * Math.max(0, Math.sin(frame / 9))} push={lin(frame, 0, len, 1.0, 1.035)} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <TopLines
          frame={frame}
          instant
          lines={[{ at: 0, to: len, text: "أفضل ملاكم بالعالم", accent: ["بالعالم"], size: 86 }]}
        />
        <TopLines
          frame={frame}
          lines={[
            { at: 54, to: 96, text: "كان عنده شغلة واحدة", size: 64, color: C.ba(0.8) },
            { at: 96, to: len, text: "بتخلّيه مختلف عن الكل", size: 64, color: C.ba(0.8) },
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Closing card: the question, the comment, the send. Its last frame meets frame 0. */
export const SilB: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  // reel 1557 = "مين بتتوقع" -> local 34 ; 1613 -> 90 ; 1669 -> 146
  const ghost = lin(frame, 34, 110, 0, 0.2);
  const q = 1 + 0.1 * ease(frame, 82, 88, 0, 1) * (1 - ease(frame, 88, 100, 0, 1)) + 0.04 * Math.max(0, Math.sin(frame / 9));
  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
      <Hairlines />
      <Silhouette ghost={ghost} qPulse={q} push={lin(frame, 0, len, 1.035, 1.0)} />
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <TopLines
          frame={frame}
          lines={[
            { at: 0, to: 34, text: "وبالمناسبة...", size: 92, color: C.ba(0.85) },
            { at: 34, to: 90, text: "مين بتتوقع\nإني بحكي عنه؟", accent: ["عنه؟"], size: 92 },
            { at: 90, to: 146, text: "اكتب تخمينك\nبالكومنت", accent: ["بالكومنت"], size: 92 },
            { at: 146, to: len + 1, text: "أو ابعثه لحدا بفكر حاله\nبفهم بالبوكسنغ", accent: ["بالبوكسنغ"], size: 70 },
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};
