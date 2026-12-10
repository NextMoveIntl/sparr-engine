import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { C, zain } from "../tokens";

// Matches SparrNavBar (MainActivity.kt): floating pill, #111111 bg, #1E1E1E border,
// sliding red highlight behind the active tab. Community / Map / Me — Map stays centered.
export const BottomNavBar: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [delay, delay + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [delay, delay + 14], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const tabs: { label: string; active: boolean; icon: React.ReactNode }[] = [
    {
      label: "Community",
      active: false,
      icon: (
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <circle cx={9} cy={9} r={3} stroke={C.gray} strokeWidth={1.8} />
          <circle cx={17} cy={10} r={2.4} stroke={C.gray} strokeWidth={1.8} />
          <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" stroke={C.gray} strokeWidth={1.8} fill="none" />
          <path d="M14.5 14.2c2.6.3 4.5 2 4.5 4.8" stroke={C.gray} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      label: "Map",
      active: true,
      icon: (
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <path
            d="M9 4l6 2 5-2v14l-5 2-6-2-5 2V6l5-2Z"
            stroke={C.red}
            strokeWidth={1.8}
            strokeLinejoin="round"
            fill="none"
          />
          <line x1={9} y1={4} x2={9} y2={18} stroke={C.red} strokeWidth={1.8} />
          <line x1={15} y1={6} x2={15} y2={20} stroke={C.red} strokeWidth={1.8} />
        </svg>
      ),
    },
    {
      label: "Me",
      active: false,
      icon: (
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <circle cx={12} cy={8} r={3.6} stroke={C.gray} strokeWidth={1.8} />
          <path d="M4.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5" stroke={C.gray} strokeWidth={1.8} fill="none" />
        </svg>
      ),
    },
  ];

  return (
    <div
      style={{
        position: "absolute",
        bottom: 14,
        left: 18,
        right: 18,
        height: 60,
        opacity,
        transform: `translateY(${y}px)`,
        borderRadius: 16,
        backgroundColor: C.s11,
        border: `1px solid #1E1E1E`,
        display: "flex",
        alignItems: "center",
        boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
      }}
    >
      {tabs.map((tab, i) => (
        <div
          key={tab.label}
          style={{
            flex: 1,
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 3,
              width: i === 1 ? 84 : "auto",
              height: 44,
              borderRadius: 12,
              backgroundColor: tab.active ? C.ra(0.18) : "transparent",
              border: tab.active ? `1px solid ${C.ra(0.42)}` : "1px solid transparent",
            }}
          >
            {tab.icon}
            <span
              style={{
                fontFamily: zain,
                fontWeight: 700,
                fontSize: 9,
                letterSpacing: 0.5,
                textTransform: "uppercase",
                color: tab.active ? C.red : C.gray,
              }}
            >
              {tab.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
