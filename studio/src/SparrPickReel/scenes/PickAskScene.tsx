import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { useShake } from "../../SparrTagReel/motion";

const DUR = 36;

/**
 * The ask — the loudest frame in the reel.
 *
 * Two things happen here on purpose. "WHICH ONE ARE YOU?" is the emotional ask:
 * it's what turns a watch into a self-identification, and self-ID is what gets
 * a reel reshared to a story rather than just tagged in the comments. Story
 * reshares are the only mechanism that escapes a 25-follower account's reach
 * ceiling, which is the actual bottleneck right now.
 *
 * The cycling 01/02/03 selector under it is the mechanical ask: it shows the
 * viewer exactly what to type, and a two-character comment is the cheapest
 * possible action to take. The selector never settles on a number — the reel
 * refuses to pick for you.
 */
export const PickAskScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shake = useShake(22, 20, "ask");

  const strobe = frame < 12 ? (frame % 3 === 0 ? 0.5 : 0.06) : 0;

  const pop = spring({ frame, fps, config: { damping: 9, stiffness: 220, mass: 0.55 }, from: 0.35, to: 1 });
  const settle = interpolate(frame, [10, DUR], [0, 0.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // selector jumps every 4 frames and never lands
  const selected = Math.floor(frame / 4) % 3;
  const slotsOpacity = interpolate(frame, [12, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hintOpacity = interpolate(frame, [22, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundColor: C.red, opacity: strobe }} />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          transform: `scale(${pop + settle}) translate(${shake.x}px, ${shake.y}px) rotate(${shake.rotate}deg)`,
        }}
      >
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 140,
            lineHeight: 0.95,
            letterSpacing: -7,
            color: C.white,
            textTransform: "uppercase",
            textAlign: "center",
            textShadow: `0 0 70px ${C.ra(0.55)}`,
          }}
        >
          Which one
          <br />
          <span style={{ color: C.red }}>are you?</span>
        </div>

        <div style={{ display: "flex", gap: 26, marginTop: 54, opacity: slotsOpacity }}>
          {["01", "02", "03"].map((n, i) => {
            const on = i === selected;
            return (
              <div
                key={n}
                style={{
                  width: 190,
                  height: 112,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: `4px solid ${on ? C.red : C.wa(0.18)}`,
                  backgroundColor: on ? C.ra(0.16) : "transparent",
                  transform: `scale(${on ? 1.08 : 1})`,
                  fontFamily: poppins,
                  fontWeight: 900,
                  fontSize: 62,
                  letterSpacing: -2,
                  color: on ? C.white : C.gray,
                }}
              >
                {n}
              </div>
            );
          })}
        </div>

        <div
          style={{
            opacity: hintOpacity,
            marginTop: 32,
            fontFamily: poppins,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: 7,
            color: C.steel,
            textTransform: "uppercase",
          }}
        >
          Comment your number
        </div>
      </AbsoluteFill>

      <ImpactFlash color={C.red} />
      <Grain />
    </AbsoluteFill>
  );
};

export const ASK_DUR = DUR;
