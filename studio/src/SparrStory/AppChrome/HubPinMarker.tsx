import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { C } from "../tokens";

// Matches SparrHubPinMarker.kt: 52dp rounded square (12dp corners), red bg + darker red border
// when active, with a downward map-pin tail. Distinct from the circular activity pins.
export const HubPinMarker: React.FC<{ x: number; y: number; delay?: number; label?: string }> = ({
  x,
  y,
  delay = 0,
  label = "Meters FC",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 190, mass: 0.5 } });
  const pulseOpacity = interpolate((frame - delay) % 80, [0, 40, 80], [0.6, 0, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const labelOpacity = interpolate(frame, [delay + 16, delay + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (scale < 0.02) return null;

  const size = 52;

  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size - 10, transform: `scale(${scale})`, transformOrigin: "center bottom" }}>
      {/* Pulse ring */}
      <div
        style={{
          position: "absolute",
          top: -10,
          left: -10,
          width: size + 20,
          height: size + 20,
          borderRadius: 16,
          border: `1.5px solid ${C.red}`,
          opacity: pulseOpacity,
        }}
      />

      <div
        style={{
          width: size,
          height: size,
          borderRadius: 12,
          backgroundColor: C.red,
          border: `2px solid #B01010`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 6px 20px rgba(0,0,0,0.7), 0 0 24px ${C.ra(0.35)}`,
        }}
      >
        <svg width={26} height={26} viewBox="0 0 24 24" fill="none">
          <path d="M4 21V9l8-5 8 5v12" stroke={C.white} strokeWidth={1.8} strokeLinejoin="round" fill="none" />
          <rect x={10} y={13} width={4} height={8} fill={C.white} />
        </svg>
      </div>
      <div
        style={{
          width: 14,
          height: 12,
          margin: "0 auto",
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          backgroundColor: "#B01010",
        }}
      />

      {/* Gym name label */}
      <div
        style={{
          position: "absolute",
          top: size + 16,
          left: "50%",
          transform: "translateX(-50%)",
          opacity: labelOpacity,
          whiteSpace: "nowrap",
          backgroundColor: "rgba(0,0,0,0.75)",
          border: `1px solid ${C.ra(0.4)}`,
          borderRadius: 8,
          padding: "4px 10px",
        }}
      >
        <span style={{ fontFamily: "sans-serif", fontWeight: 700, fontSize: 11, color: C.white }}>{label}</span>
      </div>
    </div>
  );
};
