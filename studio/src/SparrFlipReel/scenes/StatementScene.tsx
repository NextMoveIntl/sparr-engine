import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { zain } from "../../SparrStory/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../../SparrTagReel/Backdrop";
import { usePunchDrift, useShake, useSplit } from "../../SparrTagReel/motion";

const DUR = 38;

/**
 * The single loudest frame in the reel. Arabic leads and is set in Zain — the
 * same face the real app uses for its own Arabic UI, so this is localized
 * product copy rather than brand voice slipping out of English.
 */
export const StatementScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = usePunchDrift(1.2, 10, 0.05, DUR);
  const shake = useShake(20, 12, "stmt");
  const split = useSplit(8, 20);

  const arSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.6 },
    from: 0.72,
    to: 1,
  });

  const enOpacity = interpolate(frame, [10, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ruleWidth = interpolate(frame, [8, 24], [0, 560], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const arabic = (ghost: boolean) => (
    <div
      style={{
        fontFamily: zain,
        fontWeight: 800,
        fontSize: 172,
        lineHeight: 1.1,
        direction: "rtl",
        color: ghost ? C.red : C.white,
        opacity: ghost ? 0.55 : 1,
      }}
    >
      الآن <span style={{ color: ghost ? C.red : C.red }}>بالعربي</span>
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <Backdrop drift={-1} side={-1} />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          transform: `scale(${scale}) translate(${shake.x}px, ${shake.y}px) rotate(${shake.rotate}deg)`,
        }}
      >
        <div style={{ position: "relative", transform: `scale(${arSpring})` }}>
          {split > 0.4 ? (
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${-split}px)`, mixBlendMode: "screen" }}>
              {arabic(true)}
            </div>
          ) : null}
          {arabic(false)}
        </div>

        {/* generous top margin: Zain's ي descender drops well below the baseline
            and a tighter rule cuts straight through it */}
        <div style={{ height: 5, width: ruleWidth, backgroundColor: C.ra(0.9), margin: "52px 0 24px" }} />

        <div
          style={{
            opacity: enOpacity,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 62,
            color: C.white,
            letterSpacing: -1.5,
            textTransform: "uppercase",
          }}
        >
          Now in Arabic.
        </div>
      </AbsoluteFill>

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};

export const STATEMENT_DUR = DUR;
