import React from "react";
import { C, poppins } from "./tokens";

interface CardProps {
  type: string;
  typeColor: string;
  title: string;
  host: string;
  time: string;
  duration: string;
  intensity: string;
  intensityColor: string;
}

export const CARD_DATA: CardProps[] = [
  {
    type: "SPARRING",
    typeColor: C.red,
    title: "Friday Night Sparring",
    host: "@abu_tariq",
    time: "Fri 9:00 PM",
    duration: "2h",
    intensity: "LIGHT",
    intensityColor: "#2E7D32",
  },
  {
    type: "GRAPPLING",
    typeColor: "#1565C0",
    title: "BJJ Open Mat",
    host: "@musab_sbs",
    time: "Sat 10:00 AM",
    duration: "3h",
    intensity: "HARD",
    intensityColor: "#E65100",
  },
  {
    type: "CONDITIONING",
    typeColor: "#6A1B9A",
    title: "S&C Session",
    host: "@zaid_fitness",
    time: "Sun 7:00 AM",
    duration: "1h",
    intensity: "S&C",
    intensityColor: "#555",
  },
];

export const ActivityCard: React.FC<CardProps & { style?: React.CSSProperties }> = ({
  type,
  typeColor,
  title,
  host,
  time,
  duration,
  intensity,
  intensityColor,
  style,
}) => (
  <div
    style={{
      width: 260,
      backgroundColor: C.s1A,
      borderRadius: 16,
      border: `1px solid ${C.s22}`,
      padding: 20,
      boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
      ...style,
    }}
  >
    {/* Header row */}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          backgroundColor: C.s22,
          border: `1px solid ${C.s2A}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width={20} height={20} viewBox="0 0 20 20" fill="none">
          <path
            d="M10 3 L12 7 L16 8 L13 11 L14 15 L10 13 L6 15 L7 11 L4 8 L8 7 Z"
            fill={typeColor}
          />
        </svg>
      </div>
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: intensityColor,
          letterSpacing: 1.5,
          fontFamily: "sans-serif",
        }}
      >
        {intensity}
      </span>
    </div>

    {/* Title */}
    <div
      style={{
        fontSize: 18,
        fontWeight: 900,
        color: C.white,
        fontFamily: poppins,
        marginBottom: 6,
        lineHeight: 1.2,
      }}
    >
      {title}
    </div>

    {/* Host */}
    <div style={{ fontSize: 12, color: C.gray, fontFamily: "sans-serif", marginBottom: 14 }}>
      {host}
    </div>

    {/* Footer row */}
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderTop: `1px solid ${C.s22}`,
        paddingTop: 12,
      }}
    >
      <span style={{ fontSize: 12, color: C.offWhite, fontFamily: "sans-serif" }}>{time}</span>
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: typeColor,
          letterSpacing: 1,
          fontFamily: "sans-serif",
        }}
      >
        {type} · {duration}
      </span>
    </div>
  </div>
);
