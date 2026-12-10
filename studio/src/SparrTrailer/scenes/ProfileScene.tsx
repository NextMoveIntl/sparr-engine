import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, poppins } from "../tokens";
import { PhoneMockup } from "../PhoneMockup";
import { ProfileScreen } from "../ProfileScreen";

export const ProfileScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneX = spring({ frame, fps, config: { damping: 20, stiffness: 110, mass: 0.7 }, from: 80, to: 0 });
  const phoneOpacity = interpolate(frame, [0, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const textOpacity = interpolate(frame, [80, 105], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(frame, [80, 105], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const lineWidth = interpolate(frame, [82, 108], [0, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, flexDirection: "row", alignItems: "center" }}>
      {/* Left text */}
      <div
        style={{
          flex: 1,
          paddingLeft: 120,
          paddingRight: 60,
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
        }}
      >
        <div style={{ width: lineWidth, height: 3, backgroundColor: C.red, marginBottom: 28, borderRadius: 2 }} />
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 60,
            color: C.white,
            lineHeight: 1.1,
            letterSpacing: -2,
            marginBottom: 16,
          }}
        >
          Build your<br />
          fight<br />
          <span style={{ color: C.red }}>record.</span>
        </div>
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 400,
            fontSize: 18,
            color: C.gray,
            lineHeight: 1.6,
            maxWidth: 300,
          }}
        >
          Every session you join or host is logged. Your profile is your fight history.
        </div>

        {/* Trust badges */}
        <div style={{ marginTop: 36, display: "flex", gap: 12, opacity: textOpacity }}>
          {[
            { label: "Sessions Joined", icon: "⚡" },
            { label: "Attended", icon: "✓" },
          ].map((b, i) => (
            <div
              key={i}
              style={{
                backgroundColor: C.s1A,
                border: `1px solid ${C.s22}`,
                borderRadius: 12,
                padding: "10px 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ fontSize: 14 }}>{b.icon}</span>
              <span style={{ fontSize: 12, color: C.offWhite, fontFamily: "sans-serif" }}>{b.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right — phone */}
      <div
        style={{
          paddingRight: 120,
          opacity: phoneOpacity,
          transform: `translateX(${phoneX}px)`,
        }}
      >
        <PhoneMockup>
          <ProfileScreen />
        </PhoneMockup>
      </div>
    </AbsoluteFill>
  );
};
