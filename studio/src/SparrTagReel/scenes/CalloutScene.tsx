import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../Backdrop";
import { KineticLine } from "../KineticLine";
import { usePunchDrift, useShake, useWhipIn } from "../motion";

const DUR = 42;

type Props = {
  index: string;
  /**
   * Fixed kicker above the statement. Keeping "THE ONE WHO" small and constant
   * across all three beats makes the big line the only thing that changes —
   * the eye stops re-reading the setup and the cuts can run shorter.
   */
  kicker: string;
  /** the statement, two lines, second one carries the red */
  lines: [string, string];
  dir: -1 | 1;
};

/**
 * One archetype per cut. Whip-pans in from alternating sides so three
 * back-to-back beats never feel like the same shot repeated.
 */
export const CalloutScene: React.FC<Props> = ({ index, kicker, lines, dir }) => {
  const frame = useCurrentFrame();
  const whip = useWhipIn(dir);
  const scale = usePunchDrift(1.14, 10, 0.05, DUR);
  const shake = useShake(13, 14, `c${index}`);

  const railW = interpolate(frame, [4, 18], [0, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const idxOpacity = interpolate(frame, [2, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <Backdrop index={index} drift={dir} />

      <AbsoluteFill
        style={{
          transform: `translateX(${whip.x}px) scale(${scale}) translate(${shake.x}px, ${shake.y}px) rotate(${shake.rotate}deg)`,
          filter: whip.blur > 0.5 ? `blur(${whip.blur}px)` : undefined,
          justifyContent: "center",
          padding: "0 80px",
        }}
      >
        <div
          style={{
            opacity: idxOpacity,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 34,
            color: C.red,
            letterSpacing: 6,
            marginBottom: 18,
          }}
        >
          {index}
        </div>

        <div style={{ height: 8, width: railW, backgroundColor: C.red, marginBottom: 30 }} />

        <div
          style={{
            opacity: idxOpacity,
            fontFamily: poppins,
            fontWeight: 700,
            fontSize: 40,
            color: C.steel,
            letterSpacing: 8,
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          {kicker}
        </div>

        {lines.map((l, i) => (
          <KineticLine
            key={l}
            text={l}
            size={86}
            delay={6 + i * 4}
            step={2}
            color={i === 1 ? C.red : C.white}
            split={i === 0}
          />
        ))}
      </AbsoluteFill>

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};

export const CALLOUT_DUR = DUR;
