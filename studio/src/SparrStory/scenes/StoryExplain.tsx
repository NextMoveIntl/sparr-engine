import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, poppins } from "../tokens";
import { PhoneMockup } from "../../SparrTrailer/PhoneMockup";
import { AppMapScreen } from "../AppChrome/AppMapScreen";
import { SessionSheet } from "../AppChrome/SessionSheet";
import { TapIndicator } from "../../SparrTrailer/scenes/JoinScene";
import { Grain } from "../Grain";

export const StoryExplain: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headOpacity = interpolate(frame, [0, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const headY = interpolate(frame, [0, 16], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const lineWidth = interpolate(frame, [8, 30], [0, 90], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const phoneScale = spring({
    frame: frame - 14,
    fps,
    config: { damping: 20, stiffness: 130, mass: 0.6 },
    from: 0.85,
    to: 1,
  });
  const phoneOpacity = interpolate(frame, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Session sheet slides up from frame 75
  const sheetProgress = interpolate(frame, [75, 105], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const captionOpacity = interpolate(frame, [114, 130], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const captionY = interpolate(frame, [114, 130], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "center",
        paddingTop: 150,
      }}
    >
      {/* Headline */}
      <div
        style={{
          opacity: headOpacity,
          transform: `translateY(${headY}px)`,
          textAlign: "center",
          marginBottom: 22,
        }}
      >
        <div style={{ width: lineWidth, height: 4, backgroundColor: C.red, borderRadius: 2, margin: "0 auto 26px" }} />
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 62,
            color: C.white,
            letterSpacing: -2,
            lineHeight: 1.05,
          }}
        >
          Find fighters
        </div>
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 62,
            color: C.red,
            letterSpacing: -2,
            lineHeight: 1.05,
          }}
        >
          near you.
        </div>
      </div>

      {/* Phone — the real map screen: search bar, glass FABs, activity pins, floating nav bar */}
      <div
        style={{
          opacity: phoneOpacity,
          transform: `scale(${phoneScale})`,
          marginTop: 30,
        }}
      >
        <PhoneMockup>
          <AppMapScreen selectedPinIndex={0} selectedAtFrame={63} chromeDelay={20} />

          <TapIndicator x={90} y={240} />

          <SessionSheet progress={sheetProgress} />
        </PhoneMockup>
      </div>

      {/* Caption */}
      <div
        style={{
          opacity: captionOpacity,
          transform: `translateY(${captionY}px)`,
          fontFamily: poppins,
          fontWeight: 400,
          fontSize: 24,
          color: C.steel,
          marginTop: 24,
          textAlign: "center",
        }}
      >
        Tap a pin. Join a session.
      </div>

      <Grain />
    </AbsoluteFill>
  );
};
