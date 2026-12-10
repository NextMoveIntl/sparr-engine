import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrHowReel/Grain";
import {
  ANCHOR_Y, CAPTION_END, CAPTIONS, clipToFrame, END, GETS, HOOK, LOOP_FADE, PAYOFF, PHONE_TOP,
  PIN_DROP, PIN_REEL_DURATION, RATE, SHOTS, Shot, shotLen, TURN,
} from "./edl";
import { BAR_H, Cam, camAt, ClipScreen, GYM_AT, GYMS_BUTTON, MapScreen, Phone, toCanvas } from "./Phone";
import { EVENTS } from "./events";

export { PIN_REEL_DURATION };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out3 = Easing.out(Easing.cubic);

/**
 * SparrPinReel — "put your gym on the map", Arabic (MSA), silent, ~45s, loops.
 *
 * CONVERSION content (Playbook §1): it shows the product on purpose. Two readers: the gym owner who
 * applies, and the fighter whose gym is not on the map yet, who forwards it to the coach — the end
 * card asks for exactly that forward.
 *
 * Hook on frame 0 (a trainee near you is looking for a gym — will they find yours?), the turn (add
 * it yourself, from your phone, three minutes, free), the four real /apply steps with a step count
 * on every one, the hand review and its 24 hours, the pin landing on the real map, what a live gym
 * gets, then the URL and the forward line. The last 14 frames fade back into frame 0.
 */

// ── Map camera: the hook, the payoff and the end all share it, so the loop meets itself ──
const MAP_CAM0: Cam = { s: 1.62, fy: (ANCHOR_Y - 606) / 1.62 };
function mapCam(frame: number): Cam {
  if (frame < TURN.from) {
    const p = out3(frame / HOOK.len);
    return { s: MAP_CAM0.s + 0.1 * p, fy: MAP_CAM0.fy + 40 * p };
  }
  if (frame < END.from) {
    const p = Easing.inOut(Easing.cubic)(interpolate(frame, [PIN_DROP + 20, END.from], [0, 1], clamp));
    return { s: 1.62 + 0.14 * p, fy: MAP_CAM0.fy + 10 * p };
  }
  const p = Easing.inOut(Easing.cubic)(interpolate(frame, [END.from, PIN_REEL_DURATION], [0, 1], clamp));
  return { s: 1.76 - 0.14 * p, fy: MAP_CAM0.fy + 10 - 10 * p };
}

const TURN_CAM: Cam = { s: 1.34, fy: (ANCHOR_Y - 590) / 1.34 };

function shotAt(frame: number): Shot | null {
  for (const s of SHOTS) if (frame >= s.from && frame < s.from + shotLen(s)) return s;
  return null;
}

const PhoneLayer: React.FC = () => {
  const frame = useCurrentFrame();
  let body: React.ReactNode;
  const shot = shotAt(frame);
  if (shot) {
    const t = shot.a + ((frame - shot.from) / 30) * RATE[shot.clip];
    const cam = camAt(shot.keys, t);
    body = (
      <>
        <Phone cam={cam}>
          <Sequence from={shot.from} layout="none">
            <ClipScreen clip={shot.clip} a={shot.a} rate={RATE[shot.clip]} s={cam.s} />
          </Sequence>
        </Phone>
        <Taps shot={shot} cam={cam} frame={frame} />
      </>
    );
  } else if (frame >= TURN.from && frame < TURN.from + TURN.len) {
    const p = out3(interpolate(frame, [TURN.from, TURN.from + 24], [0, 1], clamp));
    const cam = { s: TURN_CAM.s + 0.05 * (1 - p), fy: TURN_CAM.fy };
    body = (
      <Phone cam={cam}>
        <Sequence from={TURN.from} layout="none">
          <ClipScreen clip="gym" a={0.2} rate={0.5} s={cam.s} />
        </Sequence>
      </Phone>
    );
  } else {
    const cam = mapCam(frame);
    const inPayoff = frame >= PAYOFF.from;
    const drop = interpolate(frame, [PIN_DROP, PIN_DROP + 14], [0, 1], { ...clamp, easing: out3 });
    const loopOut = interpolate(frame, [PIN_REEL_DURATION - LOOP_FADE, PIN_REEL_DURATION], [1, 0], clamp);
    const dim = frame >= END.from
      ? interpolate(frame, [END.from, END.from + 14, PIN_REEL_DURATION - LOOP_FADE, PIN_REEL_DURATION], [0, 0.86, 0.86, 0], clamp)
      : 0;
    body = (
      <>
        <Phone cam={cam} dim={dim}>
          <MapScreen s={cam.s} pin={inPayoff ? { drop, alpha: loopOut } : undefined} />
        </Phone>
        {!inPayoff ? <MapTap cam={cam} frame={frame} /> : <PinRing cam={cam} frame={frame} />}
      </>
    );
  }
  return (
    <AbsoluteFill
      style={{
        top: PHONE_TOP,
        height: 1920 - PHONE_TOP,
        overflow: "hidden",
        WebkitMaskImage: "linear-gradient(to bottom, transparent 0px, black 46px)",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: -PHONE_TOP, width: 1080, height: 1920 }}>{body}</div>
    </AbsoluteFill>
  );
};

/** A thumb tap: a soft ink disc that swells and lets go, at the logged point. */
const TapMark: React.FC<{ x: number; y: number; age: number }> = ({ x, y, age }) => {
  if (age < 0 || age > 18) return null;
  const r = interpolate(age, [0, 18], [26, 62], { ...clamp, easing: out3 });
  const a = interpolate(age, [0, 4, 18], [0, 0.34, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: `rgba(13,13,14,${a * 0.55})`,
        boxShadow: `0 0 0 3px rgba(13,13,14,${a})`,
      }}
    />
  );
};

const Taps: React.FC<{ shot: Shot; cam: Cam; frame: number }> = ({ shot, cam, frame }) => (
  <>
    {EVENTS[shot.clip]
      .filter((e) => e.type === "tap" && e.t >= shot.a && e.t <= shot.b)
      .map((e, i) => {
        const at = clipToFrame(shot, e.t);
        const p = toCanvas(cam, e.x!, e.y! + BAR_H);
        return <TapMark key={i} x={p.x} y={p.y} age={frame - at} />;
      })}
  </>
);

const MAP_TAP_AT = 104;
const MapTap: React.FC<{ cam: Cam; frame: number }> = ({ cam, frame }) => {
  const p = toCanvas(cam, GYMS_BUTTON.x + 16, GYMS_BUTTON.y);
  return <TapMark x={p.x} y={p.y} age={frame - MAP_TAP_AT} />;
};

/** One red ring off the pin as it lands — the only red surface in the payoff. */
const PinRing: React.FC<{ cam: Cam; frame: number }> = ({ cam, frame }) => {
  const age = frame - (PIN_DROP + 12);
  if (age < 0 || age > 30) return null;
  const p = toCanvas(cam, GYM_AT.x, GYM_AT.y);
  const r = interpolate(age, [0, 30], [10, 120], { ...clamp, easing: out3 });
  const a = interpolate(age, [0, 30], [0.9, 0], clamp);
  return (
    <div
      style={{
        position: "absolute", left: p.x - r, top: p.y - r * 0.42, width: r * 2, height: r * 0.84,
        borderRadius: "50%", border: `4px solid rgba(230,32,32,${a})`,
      }}
    />
  );
};

// ── Captions ─────────────────────────────────────────────────────────────────
const isLatin = (s: string) => /^[\x20-\x7E]+$/.test(s);

const Caption: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const c = CAPTIONS[i];
  const nextAt = i + 1 < CAPTIONS.length ? CAPTIONS[i + 1].at : CAPTION_END;
  const age = frame - c.at;
  if (age < 0 || frame >= nextAt) return null;
  // Frame 0 is the hook: it is already on screen, never animating in (and it is what the loop lands on).
  const instant = c.at === 0;
  const prev = CAPTIONS[i - 1];
  const sameKicker = prev && prev.kicker === c.kicker && frame - c.at >= 0;
  const outA = interpolate(frame, [nextAt - 6, nextAt], [1, 0], clamp);
  const inP = (d: number) => (instant ? 1 : out3(interpolate(age - d, [0, 14], [0, 1], clamp)));
  const lines = c.head.split("\n");
  const longest = Math.max(...lines.map((l) => l.length));
  const headSize = Math.min(c.big ? 104 : 72, Math.floor(920 / (longest * 0.62)));
  const row = (d: number): React.CSSProperties => ({
    clipPath: `inset(-25% 0% -30% ${(1 - inP(d)) * 100}%)`,
    transform: `translateY(${(1 - inP(d)) * 18}px)`,
  });
  return (
    <div
      style={{
        position: "absolute",
        right: 80,
        left: 80,
        top: 170,
        direction: "rtl",
        textAlign: "right",
        opacity: outA,
      }}
    >
      {c.kicker ? (
        <div
          style={{
            fontFamily: isLatin(c.kicker) ? mono : ALEX,
            fontWeight: isLatin(c.kicker) ? 500 : 700,
            fontSize: isLatin(c.kicker) ? 34 : 32,
            color: "#E62020", // Sparr red on a dark ground (Sparr Brand §3.3)
            direction: isLatin(c.kicker) ? "ltr" : "rtl",
            textAlign: "right",
            marginBottom: 22,
            whiteSpace: "nowrap",
            ...(sameKicker ? {} : row(0)),
          }}
        >
          {c.kicker}
        </div>
      ) : null}
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: headSize,
          lineHeight: lines.length > 1 ? 1.3 : 1.2,
          color: C.bone,
          whiteSpace: "nowrap",
          ...row(3),
        }}
      >
        {lines.map((l, j) => <div key={j}>{l}</div>)}
      </div>
      {c.sub ? (
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 400,
            fontSize: 40,
            lineHeight: 1.45,
            color: "rgba(228,227,222,0.78)",
            marginTop: 18,
            maxWidth: 920,
            textWrap: "balance",
            ...(prev && prev.sub === c.sub ? {} : row(7)),
          }}
        >
          {c.sub}
        </div>
      ) : null}
    </div>
  );
};

const Gets: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < PAYOFF.from || frame >= END.from) return null;
  const outA = interpolate(frame, [END.from - 6, END.from], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", right: 80, left: 60, top: 292, direction: "rtl", opacity: outA }}>
      {GETS.map((g, i) => {
        const p = out3(interpolate(frame - g.at, [0, 14], [0, 1], clamp));
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              height: 60,
              opacity: p,
              transform: `translateX(${(1 - p) * -24}px)`,
            }}
          >
            <span style={{ width: 12, height: 12, background: C.bone, flex: "none", opacity: 0.9 }} />
            <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 38, color: C.bone, whiteSpace: "nowrap" }}>{g.text}</span>
          </div>
        );
      })}
    </div>
  );
};

// ── End card ─────────────────────────────────────────────────────────────────
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const age = frame - END.from;
  if (age < 0) return null;
  const loopOut = interpolate(frame, [PIN_REEL_DURATION - LOOP_FADE - 10, PIN_REEL_DURATION - LOOP_FADE], [1, 0], clamp);
  const up = (d: number) => {
    const p = out3(interpolate(age - d, [0, 16], [0, 1], clamp));
    return { opacity: p * loopOut, transform: `translateY(${(1 - p) * 22}px)` };
  };
  const rule = interpolate(age - 10, [0, 20], [0, 1], { ...clamp, easing: out3 });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 330, ...up(0) }}>
        <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 300, maxWidth: "none" }} />
      </div>
      <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", ...up(6) }}>
        <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 66, color: C.bone, direction: "ltr", letterSpacing: -1 }}>
          sparr.world/apply
        </div>
        <div style={{ margin: "22px auto 0", width: 520 * rule, height: 5, background: "#E62020" }} />
        <div style={{ fontFamily: ALEX, fontWeight: 400, fontSize: 40, color: "rgba(228,227,222,0.78)", marginTop: 30, direction: "rtl" }}>
          مجاني · يُنشر خلال 24 ساعة
        </div>
      </div>
      <div style={{ position: "absolute", top: 1010, width: "100%", textAlign: "center", direction: "rtl", ...up(62) }}>
        <div style={{ fontFamily: ALEX, fontWeight: 400, fontSize: 40, color: "rgba(228,227,222,0.78)" }}>
          تتدرب في نادٍ غير موجود على الخريطة؟
        </div>
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 64, color: C.bone, marginTop: 20 }}>
          أرسل هذا الفيديو لمدربك.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** The hook's caption fading back in over the last frames, so frame N-1 → frame 0 is invisible. */
const LoopReturn: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < PIN_REEL_DURATION - LOOP_FADE) return null;
  const a = interpolate(frame, [PIN_REEL_DURATION - LOOP_FADE, PIN_REEL_DURATION], [0, 1], clamp);
  const c = CAPTIONS[0];
  return (
    <div style={{ position: "absolute", right: 80, left: 80, top: 170, direction: "rtl", textAlign: "right", opacity: a }}>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.3, color: C.bone, whiteSpace: "nowrap" }}>
        {c.head.split("\n").map((l, j) => <div key={j}>{l}</div>)}
      </div>
      <div style={{ fontFamily: ALEX, fontWeight: 400, fontSize: 40, lineHeight: 1.45, color: "rgba(228,227,222,0.78)", marginTop: 18 }}>{c.sub}</div>
    </div>
  );
};

// ── Sound ────────────────────────────────────────────────────────────────────
type Hit = { at: number; file: string; vol: number };
const HITS: Hit[] = (() => {
  const hits: Hit[] = [];
  const add = (at: number, file: string, vol: number) => {
    if (at >= 0 && at < PIN_REEL_DURATION - 8) hits.push({ at: Math.round(at), file, vol });
  };
  let k = 0;
  for (const s of SHOTS) {
    for (const e of EVENTS[s.clip]) {
      if (e.t < s.a || e.t > s.b) continue;
      if (e.type === "tap") add(clipToFrame(s, e.t), "click.wav", 0.5);
      if (e.type === "type" && e.text) {
        const n = e.text.length;
        const step = (e.dur ?? n * 0.08) / n;
        for (let i = 0; i < n; i++) if (e.text[i] !== " ") add(clipToFrame(s, e.t + i * step), `key${(k++ % 3) + 1}.wav`, 0.14);
      }
    }
  }
  add(MAP_TAP_AT, "click.wav", 0.5);
  add(TURN.from - 6, "whoosh.wav", 0.22);
  const pending = SHOTS.find((s) => s.clip === "pending")!;
  const approved = SHOTS.find((s) => s.clip === "approved")!;
  add(pending.from, "success.wav", 0.32);
  add(approved.from, "success.wav", 0.4);
  add(PAYOFF.from - 6, "whoosh.wav", 0.22);
  add(PIN_DROP + 10, "pop.wav", 0.55);
  GETS.forEach((g) => add(g.at, "tick.wav", 0.22));
  add(END.from - 4, "whoosh.wav", 0.2);
  return hits;
})();

const SoundLayer: React.FC = () => (
  <>
    <Audio
      src={staticFile("reel-pin/audio/bed.mp3")}
      volume={(f) => 0.5 * interpolate(f, [0, 4, PIN_REEL_DURATION - 20, PIN_REEL_DURATION], [0, 1, 1, 0], clamp)}
    />
    {HITS.map((h, i) => (
      <Sequence key={i} from={h.at} durationInFrames={40} layout="none">
        <Audio src={staticFile(`hub-promo/sfx/${h.file}`)} volume={h.vol} />
      </Sequence>
    ))}
  </>
);

export const SparrPinReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Img src={staticFile("hub-promo/kit/A01_ink-hairline_1080x1920_static.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity: 0.9 }} />
    <PhoneLayer />
    {CAPTIONS.map((_, i) => <Caption key={i} i={i} />)}
    <Gets />
    <EndCard />
    <LoopReturn />
    <SoundLayer />
    <Grain opacity={0.03} />
  </AbsoluteFill>
);
