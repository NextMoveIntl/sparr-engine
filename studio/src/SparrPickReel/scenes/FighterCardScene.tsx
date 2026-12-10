import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../../SparrTagReel/Backdrop";
import { KineticLine } from "../../SparrTagReel/KineticLine";
import { usePunchDrift, useShake, useWhipIn } from "../../SparrTagReel/motion";
import { SelectFrame } from "../SelectFrame";
import { StatBar } from "../StatBar";

const DUR = 48;

export type Stat = { label: string; value: number; display: number };

type Props = {
  index: string;
  /** the archetype name — this is the thing people claim in the comments */
  name: string;
  /** one-line verdict under the name */
  verdict: string;
  /** the flex — maxed bar */
  hot: Stat;
  /** the flaw — near-empty bar */
  cold: Stat;
  dir: -1 | 1;
};

/**
 * One character-select card per cut. Whip-pans in from alternating sides so the
 * three back-to-back cards never read as the same shot repeated.
 *
 * Slightly longer than the tag reel's 42f beats (48f) because these carry four
 * elements instead of two — the stat bars need ~13f to fill before the frame
 * makes sense, and a card the viewer can't finish reading can't be claimed.
 */
export const FighterCardScene: React.FC<Props> = ({ index, name, verdict, hot, cold, dir }) => {
  const frame = useCurrentFrame();
  const whip = useWhipIn(dir);
  const scale = usePunchDrift(1.12, 10, 0.05, DUR);
  const shake = useShake(13, 14, `pick${index}`);

  const railW = interpolate(frame, [4, 18], [0, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const idxOpacity = interpolate(frame, [2, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const verdictOpacity = interpolate(frame, [16, 24], [0, 1], {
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

        <KineticLine text={name} size={104} delay={5} step={2} />

        <div
          style={{
            opacity: verdictOpacity,
            marginTop: 20,
            fontFamily: poppins,
            fontWeight: 700,
            fontSize: 40,
            color: C.steel,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          {verdict}
        </div>

        <div style={{ marginTop: 44 }}>
          <StatBar label={hot.label} value={hot.value} display={hot.display} tone="hot" delay={22} />
          <StatBar label={cold.label} value={cold.value} display={cold.display} tone="cold" delay={28} />
        </div>
      </AbsoluteFill>

      <SelectFrame label={`Select ${index}`} delay={2} inset={54} arm={78} />

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};

export const CARD_DUR = DUR;
