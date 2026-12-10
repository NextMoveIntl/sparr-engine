import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../Backdrop";
import { KineticLine } from "../KineticLine";
import { usePunchDrift, useShake } from "../motion";

const DUR = 48;

/**
 * Frame 0 is the hook — no logo intro, no build-up. "EVERY GYM HAS ONE."
 * is a line every fighter finishes in their own head before the second cut,
 * which is what buys the next three seconds.
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = usePunchDrift(1.35, 12, 0.06, DUR);
  const shake = useShake(16, 16, "hook");

  // letterbox bars slam shut on the first beat
  const bar = interpolate(frame, [0, 7], [0, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // red block wipes across behind the second line
  const wipe = interpolate(frame, [14, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translate(${shake.x}px, ${shake.y}px) rotate(${shake.rotate}deg)`,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
        }}
      >
        <Backdrop drift={1} />

        <div style={{ position: "relative", width: 900 }}>
          <KineticLine text="Every gym" size={150} align="center" delay={0} step={4} />
          <div style={{ position: "relative", marginTop: 6 }}>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "12%",
                height: "76%",
                width: `${wipe * 100}%`,
                transform: "translateX(-50%)",
                backgroundColor: C.red,
              }}
            />
            <div style={{ position: "relative" }}>
              <KineticLine text="has one." size={150} align="center" delay={12} step={4} split={false} />
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* letterbox */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: bar, backgroundColor: C.black }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: bar, backgroundColor: C.black }} />

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};

export const HOOK_DUR = DUR;
