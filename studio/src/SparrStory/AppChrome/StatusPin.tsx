import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { C } from "../tokens";

// Matches the real app's activity pin exactly: SparrGunmetal (#0A0A0A) circle,
// 1.5px CrimsonStrike border, white icon glyph — no per-type color coding, only the glyph changes.
export type PinIconType = "sparring" | "grappling" | "running" | "conditioning";

const PinGlyph: React.FC<{ type: PinIconType; size: number }> = ({ type, size }) => {
  switch (type) {
    case "sparring":
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <path
            d="M10 2 L12 7 L17 8 L13.5 11.5 L14.5 17 L10 14.5 L5.5 17 L6.5 11.5 L3 8 L8 7 Z"
            fill={C.white}
          />
        </svg>
      );
    case "grappling":
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <circle cx={10} cy={7} r={3} fill={C.white} />
          <path d="M4 18c0-3.5 2.7-6 6-6s6 2.5 6 6" stroke={C.white} strokeWidth={1.8} strokeLinecap="round" fill="none" />
        </svg>
      );
    case "running":
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <path d="M5 16 L10 5 L15 16" stroke={C.white} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case "conditioning":
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <circle cx={10} cy={10} r={4.5} stroke={C.white} strokeWidth={1.8} fill="none" />
          <circle cx={10} cy={10} r={1.6} fill={C.white} />
        </svg>
      );
  }
};

export const StatusPin: React.FC<{
  x: number;
  y: number;
  type: PinIconType;
  delay?: number;
  size?: number;
  selectedAtFrame?: number;
}> = ({ x, y, type, delay = 0, size = 40, selectedAtFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.4 },
  });

  const pulseOpacity = interpolate((frame - delay) % 70, [0, 35, 70], [0.55, 0, 0.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (scale < 0.02) return null;

  const selected = selectedAtFrame !== undefined && frame >= selectedAtFrame;
  const selectedScale =
    selectedAtFrame !== undefined
      ? interpolate(frame, [selectedAtFrame, selectedAtFrame + 8], [1, 1.18], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size - 8,
        transform: `scale(${scale * selectedScale})`,
        transformOrigin: "center bottom",
      }}
    >
      {/* Pulse ring */}
      <div
        style={{
          position: "absolute",
          top: -8,
          left: -8,
          width: size + 16,
          height: size + 16,
          borderRadius: (size + 16) / 2,
          border: `1.5px solid ${C.red}`,
          opacity: pulseOpacity,
        }}
      />

      {/* Selection glow */}
      {selected && (
        <div
          style={{
            position: "absolute",
            top: -6,
            left: -6,
            width: size + 12,
            height: size + 12,
            borderRadius: (size + 12) / 2,
            boxShadow: `0 0 22px ${C.ra(0.65)}`,
          }}
        />
      )}

      {/* Pin body — SparrGunmetal fill, CrimsonStrike border */}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: C.surface,
          border: `1.5px solid ${C.red}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 14px rgba(0,0,0,0.7)",
        }}
      >
        <PinGlyph type={type} size={size * 0.46} />
      </div>

      {/* Tail */}
      <div
        style={{
          width: size * 0.28,
          height: size * 0.22,
          margin: "0 auto",
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          backgroundColor: C.red,
        }}
      />
    </div>
  );
};
