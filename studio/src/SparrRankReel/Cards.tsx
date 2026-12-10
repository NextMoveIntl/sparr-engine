import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import type { Rank } from "./edl";

/** The brand's one decorative device — the 115° hairline field. Nothing else. */
const Hairlines: React.FC<{ opacity?: number }> = ({ opacity = 0.035 }) => (
  <AbsoluteFill
    style={{
      backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(
        opacity,
      )} 0px, ${C.ba(opacity)} 1px, transparent 1px, transparent 13px)`,
    }}
  />
);

const ease = (frame: number, a: number, b: number, from: number, to: number) =>
  interpolate(frame, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

/**
 * The measure card — the only frame in the reel with no picture under it.
 *
 * It exists because the ranking needs a stated spine or it is a list, and a
 * list is this account's documented failure mode. Giving the spine its own
 * frame, with nothing competing, is what makes the viewer decide whether he
 * agrees with the measure — which is the 0:04 re-hook.
 *
 * It is ink, not black, and it moves: a drifting hairline field under the type,
 * because 3.5s of a dead frame at second four is where a reel loses people.
 */
export const MeasureCard: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 105], [0, -26]);
  const rule = ease(frame, 8, 26, 0, 260);
  const l1 = ease(frame, 4, 20, 0, 1);
  const l2 = ease(frame, 20, 36, 0, 1);
  const out = interpolate(frame, [96, 105], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, opacity: out }}>
      <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
        <Hairlines opacity={0.05} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 200,
          direction: "rtl",
        }}
      >
        <div
          style={{
            fontFamily: mono,
            fontSize: 26,
            letterSpacing: "0.26em",
            color: C.steel,
            opacity: l1,
            marginBottom: 40,
            direction: "ltr",
          }}
        >
          RANKED ON ONE THING
        </div>
        <div style={{ width: rule, height: 3, backgroundColor: C.red, marginBottom: 46 }} />
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 96,
            lineHeight: 1.3,
            letterSpacing: 0,
            color: C.bone,
            textAlign: "center",
            whiteSpace: "nowrap",
            opacity: l2,
            transform: `translateY(${ease(frame, 20, 38, 22, 0)}px)`,
          }}
        >
          قدّيش بتحتاج
          <br />
          حدا غيرك
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * ٣ / ٢ / ١ — the countdown, as type over the shot rather than as a card that
 * replaces it. The numeral is the retention device: once ٣ is on screen the
 * viewer will stay for ١, and he can see how far away it is.
 *
 * Only ١ is red. One red surface per piece, and it belongs to the thing the
 * whole reel is about.
 */
export const RankCard: React.FC<{ rank: Rank }> = ({ rank }) => {
  const frame = useCurrentFrame();
  const { n, label, len, red } = rank;

  // The numeral lands hard — a short overshoot, no bounce. Restraint is the
  // enterprise tell; a spring here would read as a solo build.
  const scale = interpolate(frame, [0, 9], [1.16, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const nIn = ease(frame, 0, 8, 0, 1);
  const rule = ease(frame, 6, 22, 0, 200);
  const labIn = ease(frame, 12, 26, 0, 1);
  const out = interpolate(frame, [len - 9, len], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 300, // clear of the caption strip and the action rail
        opacity: out,
      }}
    >
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 460,
          lineHeight: 0.9,
          letterSpacing: 0,
          color: red ? C.red : C.bone,
          opacity: nIn,
          transform: `scale(${scale})`,
          textShadow: `0 10px 90px ${C.ia(0.85)}`,
        }}
      >
        {n}
      </div>
      <div
        style={{
          width: rule,
          height: 4,
          backgroundColor: red ? C.bone : C.red,
          margin: "18px 0 26px",
        }}
      />
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 82,
          letterSpacing: 0,
          color: C.bone,
          direction: "rtl",
          opacity: labIn,
          transform: `translateY(${ease(frame, 12, 28, 18, 0)}px)`,
          textShadow: `0 4px 42px ${C.ia(0.8)}`,
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};

/**
 * The payoff card: ٥٠ سبارينغ, then the correction under it.
 *
 * 🔴 NEVER SET AS A RATIO. "50 / 3" renders as "3 / 50" in an RTL run and no
 * test can see it — the strings are correct and the picture is wrong. Three
 * stacked lines, no slash anywhere.
 *
 * The strike-through on ٥٠ خبرة is the only non-house graphic act in the reel:
 * one straight hairline, one weight. It is here because the line is a
 * correction — the viewer's own assumption crossed out — and a correction that
 * is only spoken does not survive a muted watch.
 */
export const NumberCard: React.FC = () => {
  const frame = useCurrentFrame();
  const top = ease(frame, 2, 18, 0, 1);
  const wrongIn = ease(frame, 30, 44, 0, 1);
  const strike = ease(frame, 52, 66, 0, 566);
  const rightIn = ease(frame, 66, 82, 0, 1);
  const out = interpolate(frame, [144, 153], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const big: React.CSSProperties = {
    fontFamily: ALEX,
    fontWeight: 900,
    fontSize: 104,
    lineHeight: 1.26,
    letterSpacing: 0,
    color: C.bone,
    direction: "rtl",
    whiteSpace: "nowrap",
    textShadow: `0 4px 42px ${C.ia(0.85)}`,
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "flex-end",
        padding: "0 96px 470px 96px",
        opacity: out,
      }}
    >
      <div style={{ direction: "rtl", textAlign: "right" }}>
        <div style={{ ...big, opacity: top }}>
          <span style={{ color: C.red }}>٥٠</span> سبارينغ
        </div>

        <div style={{ position: "relative", opacity: wrongIn, marginTop: 6 }}>
          <div style={{ ...big, color: C.steel, fontSize: 88 }}>مش ٥٠ خبرة</div>
          <div
            style={{
              position: "absolute",
              top: "52%",
              right: 0,
              width: strike,
              height: 4,
              backgroundColor: C.red,
            }}
          />
        </div>

        <div style={{ ...big, opacity: rightIn, marginTop: 14, fontSize: 88 }}>
          <span style={{ color: C.red }}>٣</span> خبرات، ٥٠ مرة
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * The one new device in the reel: خفيف · قوي · حرب.
 *
 * These are the app's OWN required intensity values on Sparring and Grappling —
 * Light / Hard / War — and they have never been on screen. Typed, never
 * screenshotted: a screenshot is what turns a piece of coaching into an ad, and
 * the measured position is that the reel showing app UI reached 223 against 393
 * for the one that showed none.
 *
 * They arrive one at a time so the third one lands alone. حرب is the loudest
 * word in the script and it gets the reel's red.
 */
/**
 * ⚠️ The third word follows the VOICE, not the script.
 *
 * The script said `حرب` — Light / Hard / War — because those are the app's own
 * required intensity values on Sparring and Grappling (checked in sparr_android
 * on `1.0`, 2026-09-16), and using the product's own vocabulary is what makes
 * this evidence rather than a mockup.
 *
 * The delivered take says `متقدّم` instead. Confirmed against the audio with
 * faster-whisper twice, small and medium models. Musab edited the line before
 * generating.
 *
 * These chips match the take, because type contradicting the voice on screen is
 * the one thing a viewer notices instantly. But it is a real trade and it is
 * flagged: `متقدّم` is not a value the app has, and it reads as a LEVEL rather
 * than an intensity — which is the claim the script explicitly forbids, since
 * Sparr has no level field and no filter for one. If the third value matters,
 * regenerating that one line with `حرب` puts both back in agreement.
 */
const WORDS = ["خفيف", "قوي", "متقدّم"];

export const Intensity: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [132, 141], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 470,
        opacity: out,
      }}
    >
      <div style={{ display: "flex", flexDirection: "row-reverse", gap: 18 }}>
        {WORDS.map((w, i) => {
          const at = 14 + i * 22;
          const inA = ease(frame, at, at + 11, 0, 1);
          const rise = ease(frame, at, at + 13, 20, 0);
          const isWar = i === WORDS.length - 1;
          return (
            <div
              key={w}
              style={{
                fontFamily: ALEX,
                fontWeight: 900,
                fontSize: 56,
                letterSpacing: 0,
                lineHeight: 1,
                padding: "20px 28px 26px",
                color: isWar ? C.bone : C.bone,
                backgroundColor: isWar ? C.red : C.ia(0.72),
                border: `2px solid ${isWar ? C.red : C.ba(0.22)}`,
                opacity: inA,
                transform: `translateY(${rise}px)`,
                direction: "rtl",
              }}
            >
              {w}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
