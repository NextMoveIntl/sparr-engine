import React from "react";
import { C, PHONE } from "./tokens";

export const PhoneMockup: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  scale?: number;
}> = ({ children, style, scale = 1 }) => (
  <div
    style={{
      width: PHONE.w * scale,
      height: PHONE.h * scale,
      borderRadius: PHONE.r * scale,
      border: `${3 * scale}px solid ${PHONE.borderColor}`,
      backgroundColor: C.black,
      overflow: "hidden",
      position: "relative",
      boxShadow: `0 40px 120px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.04), inset 0 0 0 1px rgba(255,255,255,0.03)`,
      ...style,
    }}
  >
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {children}
    </div>

    {/* Dynamic Island */}
    <div
      style={{
        position: "absolute",
        top: 13 * scale,
        left: "50%",
        transform: "translateX(-50%)",
        width: PHONE.islandW * scale,
        height: PHONE.islandH * scale,
        backgroundColor: "#000000",
        borderRadius: 20 * scale,
        zIndex: 20,
      }}
    />

    {/* Top glare */}
    <div
      style={{
        position: "absolute",
        top: 0,
        left: "10%",
        right: "10%",
        height: 1,
        backgroundColor: "rgba(255,255,255,0.08)",
        zIndex: 21,
      }}
    />
  </div>
);
