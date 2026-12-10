import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { C, zain } from "../tokens";

// Matches MapTopBar.kt: floating glass search pill (52dp, 12dp corners, black@65%, hairline border)
// plus two small glass FAB buttons (nearest hub / recenter) below-right.
export const SearchBar: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [delay, delay + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [delay, delay + 14], [-16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div style={{ opacity, transform: `translateY(${y}px)` }}>
      {/* Search pill */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          right: 72,
          height: 46,
          borderRadius: 12,
          backgroundColor: "rgba(0,0,0,0.65)",
          border: `1px solid ${C.wa(0.1)}`,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 14px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.5)",
          backdropFilter: "blur(6px)",
        }}
      >
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <circle cx={11} cy={11} r={7} stroke={C.steel} strokeWidth={2} />
          <line x1={16.5} y1={16.5} x2={21} y2={21} stroke={C.steel} strokeWidth={2} strokeLinecap="round" />
        </svg>
        <span style={{ fontFamily: zain, fontWeight: 400, fontSize: 14, color: C.steel }}>
          Find a session near you
        </span>
      </div>

      {/* Glass FABs */}
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: 16 + i * 50,
            right: 16,
            width: 46,
            height: 46,
            borderRadius: 12,
            backgroundColor: "rgba(0,0,0,0.65)",
            border: `1px solid ${C.wa(0.1)}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 6px 20px rgba(0,0,0,0.5)",
          }}
        >
          {i === 0 ? (
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <rect x={4} y={10} width={16} height={11} rx={2} stroke={C.white} strokeWidth={1.8} />
              <path d="M4 10 L12 4 L20 10" stroke={C.white} strokeWidth={1.8} strokeLinejoin="round" fill="none" />
            </svg>
          ) : (
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <circle cx={12} cy={12} r={3} fill={C.white} />
              <path
                d="M12 3v3M12 18v3M3 12h3M18 12h3"
                stroke={C.white}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
};
