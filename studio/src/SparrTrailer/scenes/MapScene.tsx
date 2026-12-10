import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, poppins } from "../tokens";
import { PhoneMockup } from "../PhoneMockup";
import { MapScreen } from "../MapScreen";

export const MapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phone entrance
  const phoneScale = spring({ frame, fps, config: { damping: 22, stiffness: 120, mass: 0.6 }, from: 0.85, to: 1 });
  const phoneOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Subtle pan offset inside phone
  const panOffset = interpolate(frame, [120, 280], [0, -20], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });

  // Left text
  const textOpacity = interpolate(frame, [100, 125], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(frame, [100, 125], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Session count badge
  const badgeScale = spring({ frame: frame - 90, fps, config: { damping: 14, stiffness: 200, mass: 0.4 } });

  // Sheet slides up after frame 280
  const showSheet = frame > 280;

  // Red line accent
  const lineWidth = interpolate(frame, [10, 50], [0, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, flexDirection: "row", alignItems: "center" }}>
      {/* Left — text panel */}
      <div
        style={{
          flex: 1,
          paddingLeft: 120,
          paddingRight: 60,
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
        }}
      >
        {/* Red accent line */}
        <div style={{ width: lineWidth, height: 3, backgroundColor: C.red, marginBottom: 28, borderRadius: 2 }} />

        <div
          style={{
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 62,
            color: C.white,
            lineHeight: 1.1,
            letterSpacing: -2,
            marginBottom: 20,
          }}
        >
          Sessions<br />
          near you.<br />
          <span style={{ color: C.red }}>Right now.</span>
        </div>

        <div
          style={{
            fontFamily: poppins,
            fontWeight: 400,
            fontSize: 20,
            color: C.gray,
            lineHeight: 1.6,
            maxWidth: 320,
          }}
        >
          The live fighter map. Tap any pin to see who's training and join instantly.
        </div>

        {/* Badge */}
        <div
          style={{
            transform: `scale(${badgeScale})`,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            marginTop: 36,
            backgroundColor: C.s1A,
            border: `1px solid ${C.s22}`,
            borderRadius: 40,
            padding: "10px 20px",
          }}
        >
          <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.red }} />
          <span style={{ fontFamily: poppins, fontWeight: 700, fontSize: 15, color: C.white }}>
            5 active sessions tonight
          </span>
        </div>
      </div>

      {/* Right — phone */}
      <div
        style={{
          paddingRight: 120,
          opacity: phoneOpacity,
          transform: `scale(${phoneScale})`,
        }}
      >
        <PhoneMockup>
          <MapScreen showPins panOffset={panOffset} showSheet={showSheet} />
        </PhoneMockup>
      </div>
    </AbsoluteFill>
  );
};
