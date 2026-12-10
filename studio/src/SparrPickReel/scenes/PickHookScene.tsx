import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../../SparrTagReel/Backdrop";
import { KineticLine } from "../../SparrTagReel/KineticLine";
import { usePunchDrift, useShake } from "../../SparrTagReel/motion";
import { SelectFrame } from "../SelectFrame";

const DUR = 42;

/**
 * Frame 0 is the hook. "PICK YOUR FIGHTER." is doing two jobs at once: it's a
 * fight-game line every 20-something recognises instantly, and it's an
 * instruction — the viewer starts choosing before they know what the options
 * are, which is exactly what buys the next three cuts.
 */
export const PickHookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = usePunchDrift(1.32, 12, 0.06, DUR);
  const shake = useShake(16, 16, "pickhook");

  const bar = interpolate(frame, [0, 7], [0, 110], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // red block wipes behind the second line
  const wipe = interpolate(frame, [13, 23], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // the index cycles 01/02/03 under the hook — the reel's whole premise in one
  // small moving element, before a single archetype has been named
  const cycle = ["01", "02", "03"][Math.floor(frame / 3) % 3];
  const cycleOpacity = interpolate(frame, [20, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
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
          <KineticLine text="Pick your" size={150} align="center" delay={0} step={4} />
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
              <KineticLine text="Fighter." size={150} align="center" delay={11} step={4} split={false} />
            </div>
          </div>
        </div>

        <div
          style={{
            opacity: cycleOpacity,
            marginTop: 46,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 44,
            letterSpacing: 5,
            color: C.steel,
          }}
        >
          {cycle}
        </div>
      </AbsoluteFill>

      {/* letterbox */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: bar, backgroundColor: C.black }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: bar, backgroundColor: C.black }} />

      {/* Sits above the letterbox and clear of it — at inset 64 the horizontal
          arms rendered underneath the 110px bars and only the vertical stubs
          survived, which read as stray marks rather than a frame. */}
      <SelectFrame delay={4} inset={148} arm={96} />

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};

export const PICK_HOOK_DUR = DUR;
