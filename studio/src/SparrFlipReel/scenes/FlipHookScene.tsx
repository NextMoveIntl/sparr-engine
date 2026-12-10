import React from "react";
import { AbsoluteFill } from "remotion";
import { C } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../../SparrTagReel/Backdrop";
import { KineticLine } from "../../SparrTagReel/KineticLine";
import { usePunchDrift, useShake } from "../../SparrTagReel/motion";

const DUR = 46;

/**
 * Frame 0 is the line — no logo, no build-up. The hook is deliberately about
 * the gym floor rather than the app, so the flip that follows lands as an
 * answer to something the viewer already agreed with.
 */
export const FlipHookScene: React.FC = () => {
  const scale = usePunchDrift(1.14, 11, 0.06, DUR);
  const shake = useShake(16, 13, "hook");

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <Backdrop index="01" drift={1} />

      <AbsoluteFill
        style={{
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "0 80px",
          transform: `scale(${scale}) translate(${shake.x}px, ${shake.y}px) rotate(${shake.rotate}deg)`,
        }}
      >
        <KineticLine text="Your coach" size={104} delay={0} step={2} />
        <KineticLine text="doesn't shout" size={104} delay={5} step={2} />
        <KineticLine text="in English." size={104} delay={10} step={2} accentWords={[1]} />
      </AbsoluteFill>

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};

export const HOOK_DUR = DUR;
