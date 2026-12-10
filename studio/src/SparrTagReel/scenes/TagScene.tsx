import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { useShake } from "../motion";

const DUR = 36;

const Marquee: React.FC<{ y: number; dir: -1 | 1; speed: number; opacity: number }> = ({ y, dir, speed, opacity }) => {
  const frame = useCurrentFrame();
  const x = ((frame * speed * dir) % 900) - 450;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 0,
        right: 0,
        transform: `translateX(${x}px)`,
        whiteSpace: "nowrap",
        fontFamily: poppins,
        fontWeight: 900,
        fontSize: 96,
        letterSpacing: -2,
        color: "transparent",
        WebkitTextStroke: `2px ${C.wa(opacity)}`,
        textTransform: "uppercase",
      }}
    >
      TAG THEM · TAG THEM · TAG THEM · TAG THEM · TAG THEM · TAG THEM
    </div>
  );
};

/**
 * The ask. This is the frame that has to convert a nod into a comment, so it
 * gets the loudest treatment in the reel — strobing red field, counter-scrolling
 * marquees, and the line itself springing past 1.0 before it settles.
 */
export const TagScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shake = useShake(22, 20, "tag");

  // hard strobe on the first beats, then settle to black
  const strobe = frame < 12 ? (frame % 3 === 0 ? 0.5 : 0.06) : 0;

  const pop = spring({ frame, fps, config: { damping: 9, stiffness: 220, mass: 0.55 }, from: 0.35, to: 1 });
  const settle = interpolate(frame, [10, DUR], [0, 0.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const barW = interpolate(frame, [8, 20], [0, 560], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundColor: C.red, opacity: strobe }} />

      <AbsoluteFill style={{ opacity: 0.5 }}>
        <Marquee y={430} dir={-1} speed={9} opacity={0.16} />
        <Marquee y={1350} dir={1} speed={7} opacity={0.16} />
      </AbsoluteFill>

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
            fontSize: 190,
            lineHeight: 0.95,
            letterSpacing: -9,
            color: C.white,
            textTransform: "uppercase",
            textAlign: "center",
            textShadow: `0 0 70px ${C.ra(0.55)}`,
          }}
        >
          Tag
          <br />
          <span style={{ color: C.red }}>them.</span>
        </div>
        <div style={{ height: 10, width: barW, backgroundColor: C.white, marginTop: 34 }} />
      </AbsoluteFill>

      <ImpactFlash color={C.red} />
      <Grain />
    </AbsoluteFill>
  );
};

export const TAG_DUR = DUR;
