import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { C } from "./tokens";

interface Pin {
  x: number;
  y: number;
  type: "sparring" | "grappling" | "running" | "conditioning";
  delay: number;
}

const PIN_COLOR: Record<Pin["type"], string> = {
  sparring: C.red,
  grappling: "#1565C0",
  running: "#2E7D32",
  conditioning: "#E65100",
};

const PINS: Pin[] = [
  { x: 90,  y: 180, type: "sparring",     delay: 10 },
  { x: 220, y: 280, type: "grappling",    delay: 22 },
  { x: 310, y: 150, type: "sparring",     delay: 34 },
  { x: 60,  y: 360, type: "running",      delay: 46 },
  { x: 270, y: 400, type: "conditioning", delay: 58 },
];

const MapPin: React.FC<{ pin: Pin }> = ({ pin }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = PIN_COLOR[pin.type];

  const scale = spring({
    frame: frame - pin.delay,
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.4 },
  });

  const pulseOpacity = interpolate(
    (frame - pin.delay) % 60,
    [0, 30, 60],
    [0.6, 0, 0.6],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        left: pin.x - 18,
        top: pin.y - 44,
        transform: `scale(${scale})`,
        transformOrigin: "center bottom",
      }}
    >
      {/* Pulse ring */}
      <div
        style={{
          position: "absolute",
          top: -8,
          left: -8,
          width: 52,
          height: 52,
          borderRadius: 26,
          border: `2px solid ${color}`,
          opacity: scale > 0.5 ? pulseOpacity : 0,
        }}
      />

      {/* Pin body */}
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: C.s11,
          border: `2px solid ${color}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 12px ${color}55`,
        }}
      >
        <svg width={16} height={16} viewBox="0 0 16 16" fill="none">
          {pin.type === "sparring" || pin.type === "grappling" ? (
            <path d="M8 2 L10 6 L14 7 L11 10 L12 14 L8 12 L4 14 L5 10 L2 7 L6 6 Z" fill={color} />
          ) : pin.type === "running" ? (
            <path d="M4 12 L8 4 L12 12" stroke={color} strokeWidth={2} strokeLinecap="round" fill="none" />
          ) : (
            <rect x={3} y={6} width={4} height={8} rx={1} fill={color} />
          )}
        </svg>
      </div>

      {/* Pin tail */}
      <div
        style={{
          width: 10,
          height: 8,
          margin: "0 auto",
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          backgroundColor: color,
        }}
      />
    </div>
  );
};

export const MapScreen: React.FC<{
  showPins?: boolean;
  showSheet?: boolean;
  panOffset?: number;
}> = ({ showPins = true, showSheet = false, panOffset = 0 }) => {
  const frame = useCurrentFrame();

  const sheetY = showSheet
    ? interpolate(frame, [0, 20], [500, 310], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    : 500;

  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: C.black, overflow: "hidden", position: "relative" }}>
      {/* Map SVG */}
      <div style={{ transform: `translateY(${panOffset}px)`, position: "absolute", inset: 0 }}>
        <svg width={380} height={820} viewBox="0 0 380 820">
          <rect width={380} height={820} fill="#0A0A0A" />

          {/* Fine grid */}
          {[40,80,120,160,200,240,280,320,360,400,440,480,520,560,600,640,680,720,760,800].map((y) => (
            <line key={`h${y}`} x1={0} y1={y} x2={380} y2={y} stroke="#131313" strokeWidth={0.5} />
          ))}
          {[38,76,114,152,190,228,266,304,342].map((x) => (
            <line key={`v${x}`} x1={x} y1={0} x2={x} y2={820} stroke="#131313" strokeWidth={0.5} />
          ))}

          {/* Main roads */}
          <line x1={0}   y1={220} x2={380} y2={220} stroke="#1D1D1D" strokeWidth={4} />
          <line x1={0}   y1={380} x2={380} y2={380} stroke="#181818" strokeWidth={3} />
          <line x1={0}   y1={540} x2={380} y2={540} stroke="#1D1D1D" strokeWidth={4} />
          <line x1={110} y1={0}   x2={110} y2={820} stroke="#1D1D1D" strokeWidth={4} />
          <line x1={260} y1={0}   x2={260} y2={820} stroke="#1D1D1D" strokeWidth={3} />

          {/* Secondary roads */}
          <line x1={0}   y1={300} x2={380} y2={300} stroke="#161616" strokeWidth={2} />
          <line x1={0}   y1={460} x2={380} y2={460} stroke="#161616" strokeWidth={2} />
          <line x1={185} y1={0}   x2={185} y2={820} stroke="#161616" strokeWidth={2} />

          {/* Curved boulevard */}
          <path d="M 0 480 Q 100 440 185 500 T 380 460" stroke="#1A1A1A" strokeWidth={3} fill="none" />

          {/* Park / water block */}
          <rect x={130} y={310} width={110} height={60} fill="#0C0C0C" rx={4} />
          <rect x={280} y={410} width={90} height={55} fill="#080808" rx={2} />
        </svg>
      </div>

      {/* Pins layer */}
      {showPins && (
        <div style={{ position: "absolute", inset: 0, top: 60 }}>
          {PINS.map((pin, i) => (
            <MapPin key={i} pin={pin} />
          ))}
        </div>
      )}

      {/* Activity bottom sheet */}
      {showSheet && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: sheetY,
            bottom: 0,
            backgroundColor: C.s11,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: "20px 20px 0",
            boxShadow: "0 -8px 40px rgba(0,0,0,0.8)",
          }}
        >
          {/* Handle */}
          <div style={{ width: 40, height: 4, backgroundColor: C.s2A, borderRadius: 2, margin: "0 auto 16px" }} />

          {/* Type badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.red, letterSpacing: 1, fontFamily: "sans-serif" }}>SPARRING</span>
            <span style={{ fontSize: 11, color: "#E65100", fontFamily: "sans-serif" }}>• LIGHT</span>
          </div>

          <div style={{ fontSize: 20, fontWeight: 900, color: C.white, fontFamily: "sans-serif", marginBottom: 6 }}>
            BJJ Open Session
          </div>
          <div style={{ fontSize: 13, color: C.gray, fontFamily: "sans-serif", marginBottom: 14 }}>
            Hosted by @khalid_fighter • Tonight 8:00 PM • 2h
          </div>

          {/* Join button */}
          <div
            style={{
              backgroundColor: C.red,
              borderRadius: 14,
              height: 48,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ color: C.white, fontWeight: 900, fontSize: 15, fontFamily: "sans-serif", letterSpacing: 0.5 }}>
              JOIN SESSION
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
