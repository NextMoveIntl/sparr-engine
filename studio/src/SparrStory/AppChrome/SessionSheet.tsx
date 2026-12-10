import React from "react";
import { interpolate } from "remotion";
import { C, zain } from "../tokens";

const PillTag: React.FC<{ label: string; tone: "red" | "gray" | "green" }> = ({ label, tone }) => {
  const bg = tone === "red" ? C.ra(0.15) : tone === "green" ? "rgba(76,175,80,0.15)" : C.s22;
  const fg = tone === "red" ? C.red : tone === "green" ? "#4CAF50" : C.offWhite;
  return (
    <div
      style={{
        backgroundColor: bg,
        borderRadius: 8,
        padding: "6px 10px",
        display: "inline-flex",
        alignItems: "center",
      }}
    >
      <span
        style={{
          fontFamily: zain,
          fontWeight: 700,
          fontSize: 10.5,
          letterSpacing: 0.5,
          textTransform: "uppercase",
          color: fg,
        }}
      >
        {label}
      </span>
    </div>
  );
};

const AVATAR_COLORS = [C.red, "#1565C0", "#2E7D32", "#E65100", "#7B1FA2"];

export const SessionSheet: React.FC<{ progress: number }> = ({ progress }) => {
  const y = interpolate(progress, [0, 1], [820, 820 * 0.44], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        bottom: "-10%",
        backgroundColor: C.s11,
        borderTopLeftRadius: 18,
        borderTopRightRadius: 18,
        border: `1px solid #1E1E1E`,
        padding: "12px 20px 0",
        boxShadow: "0 -16px 60px rgba(0,0,0,0.95)",
      }}
    >
      {/* Drag handle */}
      <div style={{ width: 36, height: 4, backgroundColor: "#2A2A2A", borderRadius: 2, margin: "0 auto 16px" }} />

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <div
          style={{
            fontFamily: zain,
            fontWeight: 800,
            fontSize: 19,
            color: C.white,
            letterSpacing: -0.3,
            textTransform: "uppercase",
            maxWidth: 260,
          }}
        >
          BJJ Open Mat
        </div>
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" style={{ marginTop: 4 }}>
          <circle cx={18} cy={5} r={2.6} stroke={C.steel} strokeWidth={1.6} />
          <circle cx={6} cy={12} r={2.6} stroke={C.steel} strokeWidth={1.6} />
          <circle cx={18} cy={19} r={2.6} stroke={C.steel} strokeWidth={1.6} />
          <line x1={8.3} y1={10.6} x2={15.7} y2={6.6} stroke={C.steel} strokeWidth={1.6} />
          <line x1={8.3} y1={13.4} x2={15.7} y2={17.4} stroke={C.steel} strokeWidth={1.6} />
        </svg>
      </div>

      <div style={{ fontFamily: zain, fontWeight: 700, fontSize: 12.5, color: C.steel, marginBottom: 12 }}>
        Hosted by <span style={{ color: C.white }}>@khalid_fighter</span>
      </div>

      {/* Pill tags */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <PillTag label="Sparring" tone="red" />
        <PillTag label="Technique" tone="gray" />
      </div>

      {/* Logistics */}
      <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12Z" stroke={C.steel} strokeWidth={1.8} fill="none" />
            <circle cx={12} cy={9} r={2.4} stroke={C.steel} strokeWidth={1.8} />
          </svg>
          <span style={{ fontFamily: zain, fontWeight: 400, fontSize: 13, color: C.offWhite, flex: 1 }}>
            Amman, Jordan
          </span>
          <div style={{ backgroundColor: C.ra(0.15), borderRadius: 8, padding: "3px 9px" }}>
            <span style={{ fontFamily: zain, fontWeight: 700, fontSize: 10.5, color: C.red, letterSpacing: 0.5 }}>GO</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <rect x={3} y={5} width={18} height={16} rx={2} stroke={C.steel} strokeWidth={1.8} />
            <line x1={3} y1={10} x2={21} y2={10} stroke={C.steel} strokeWidth={1.8} />
            <line x1={8} y1={3} x2={8} y2={7} stroke={C.steel} strokeWidth={1.8} strokeLinecap="round" />
            <line x1={16} y1={3} x2={16} y2={7} stroke={C.steel} strokeWidth={1.8} strokeLinecap="round" />
          </svg>
          <span style={{ fontFamily: zain, fontWeight: 400, fontSize: 13, color: C.offWhite }}>
            Tonight &middot; 8:00 PM &middot; 2h
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <circle cx={12} cy={12} r={9} stroke="#4CAF50" strokeWidth={1.8} />
            <path d="M12 7v5l3.5 2" stroke="#4CAF50" strokeWidth={1.8} strokeLinecap="round" fill="none" />
          </svg>
          <div style={{ backgroundColor: "rgba(76,175,80,0.15)", borderRadius: 8, padding: "3px 9px" }}>
            <span style={{ fontFamily: zain, fontWeight: 700, fontSize: 10.5, color: "#4CAF50", letterSpacing: 0.5 }}>
              STARTING SOON
            </span>
          </div>
        </div>
      </div>

      {/* Attendee stack */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div style={{ display: "flex" }}>
          {AVATAR_COLORS.map((c, i) => (
            <div
              key={i}
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: c,
                border: `2px solid ${C.s11}`,
                marginLeft: i === 0 ? 0 : -8,
              }}
            />
          ))}
        </div>
        <span style={{ fontFamily: zain, fontWeight: 700, fontSize: 12, color: C.steel }}>Attending 8/12</span>
      </div>

      {/* Join button */}
      <div
        style={{
          backgroundColor: C.red,
          borderRadius: 12,
          height: 50,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 6px 24px ${C.ra(0.45)}`,
        }}
      >
        <span
          style={{
            color: C.white,
            fontWeight: 800,
            fontSize: 15,
            fontFamily: zain,
            letterSpacing: 0.3,
          }}
        >
          Join Session
        </span>
      </div>
    </div>
  );
};
