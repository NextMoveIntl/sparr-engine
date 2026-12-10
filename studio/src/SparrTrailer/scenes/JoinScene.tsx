import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from "remotion";
import { C, poppins } from "../tokens";
import { PhoneMockup } from "../PhoneMockup";
import { MapScreen } from "../MapScreen";

export const SessionSheet: React.FC<{ progress: number }> = ({ progress }) => {
  const y = interpolate(progress, [0, 1], [820, 820 * 0.48], {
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
        borderTopLeftRadius: 26,
        borderTopRightRadius: 26,
        padding: "14px 20px 0",
        boxShadow: "0 -16px 60px rgba(0,0,0,0.95)",
      }}
    >
      {/* Handle */}
      <div
        style={{
          width: 36,
          height: 4,
          backgroundColor: C.s2A,
          borderRadius: 2,
          margin: "0 auto 18px",
        }}
      />

      {/* Type + distance */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: C.red,
            letterSpacing: 1.5,
            fontFamily: poppins,
          }}
        >
          SPARRING
        </span>
        <span style={{ fontSize: 11, color: C.steel, fontFamily: "sans-serif" }}>
          2.1 km away
        </span>
      </div>

      {/* Title */}
      <div
        style={{
          fontSize: 20,
          fontWeight: 900,
          color: C.white,
          fontFamily: poppins,
          marginBottom: 4,
        }}
      >
        BJJ Open Mat
      </div>

      {/* Host + time */}
      <div
        style={{
          fontSize: 12,
          color: C.steel,
          fontFamily: "sans-serif",
          marginBottom: 16,
        }}
      >
        @khalid_fighter · Tonight 8:00 PM · 2h
      </div>

      {/* Spots row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: "#2E7D32",
          }}
        />
        <span style={{ fontSize: 12, color: C.offWhite, fontFamily: "sans-serif" }}>
          3 spots left
        </span>
      </div>

      {/* Join button */}
      <div
        style={{
          backgroundColor: C.red,
          borderRadius: 14,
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
            fontWeight: 900,
            fontSize: 15,
            fontFamily: poppins,
            letterSpacing: 0.5,
          }}
        >
          JOIN SESSION
        </span>
      </div>
    </div>
  );
};

export const TapIndicator: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: frame - 55,
    fps,
    config: { damping: 8, stiffness: 200, mass: 0.3 },
    from: 0,
    to: 1,
  });
  const opacity = interpolate(frame, [55, 62, 70, 80], [0, 0.8, 0.6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x - 22,
        top: y - 22,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: C.ra(0.3),
        border: `2px solid ${C.ra(0.8)}`,
        transform: `scale(${scale})`,
        opacity,
      }}
    />
  );
};

export const JoinScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phone entrance
  const phoneScale = spring({
    frame,
    fps,
    config: { damping: 22, stiffness: 120, mass: 0.6 },
    from: 0.88,
    to: 1,
  });
  const phoneOpacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Left text — three lines stagger in
  const line1Y = interpolate(frame, [15, 26], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const line2Y = interpolate(frame, [28, 39], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const line3Y = interpolate(frame, [41, 52], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const line1Op = interpolate(frame, [15, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line2Op = interpolate(frame, [28, 37], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line3Op = interpolate(frame, [41, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const subOp = interpolate(frame, [55, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Red accent line
  const lineWidth = interpolate(frame, [12, 38], [0, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Session sheet — slides up from frame 75
  const sheetProgress = interpolate(frame, [75, 105], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Selected pin highlight — pin 0 is at (90, 240) in phone space (y includes 60px top offset)
  const pinSelectScale = interpolate(frame, [63, 70], [1, 1.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, flexDirection: "row", alignItems: "center" }}>
      {/* Left — copy */}
      <div
        style={{
          flex: 1,
          paddingLeft: 120,
          paddingRight: 60,
        }}
      >
        <div style={{ width: lineWidth, height: 3, backgroundColor: C.red, marginBottom: 30, borderRadius: 2 }} />

        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          <div
            style={{
              opacity: line1Op,
              transform: `translateY(${line1Y}px)`,
              fontFamily: poppins,
              fontWeight: 900,
              fontSize: 88,
              color: C.white,
              letterSpacing: -3,
              lineHeight: 1,
            }}
          >
            Tap a pin.
          </div>
          <div
            style={{
              opacity: line2Op,
              transform: `translateY(${line2Y}px)`,
              fontFamily: poppins,
              fontWeight: 900,
              fontSize: 72,
              color: C.white,
              letterSpacing: -2,
              lineHeight: 1.1,
            }}
          >
            Join a session.
          </div>
          <div
            style={{
              opacity: line3Op,
              transform: `translateY(${line3Y}px)`,
              fontFamily: poppins,
              fontWeight: 900,
              fontSize: 88,
              color: C.red,
              letterSpacing: -3,
              lineHeight: 1,
            }}
          >
            Tonight.
          </div>
        </div>

        <div
          style={{
            opacity: subOp,
            fontFamily: poppins,
            fontWeight: 400,
            fontSize: 20,
            color: C.steel,
            lineHeight: 1.6,
            maxWidth: 340,
            marginTop: 24,
          }}
        >
          See who's training near you. Join in seconds.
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
          <MapScreen showPins />

          {/* Tap indicator on pin 0 (sparring at x=90, y=240 in phone space) */}
          <TapIndicator x={90} y={240} />

          {/* Selected pin glow */}
          {frame >= 63 && (
            <div
              style={{
                position: "absolute",
                left: 90 - 24,
                top: 240 - 60,
                width: 48,
                height: 48,
                borderRadius: 24,
                boxShadow: `0 0 20px ${C.ra(0.6)}`,
                transform: `scale(${pinSelectScale})`,
                transformOrigin: "center center",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Session bottom sheet */}
          <SessionSheet progress={sheetProgress} />
        </PhoneMockup>
      </div>
    </AbsoluteFill>
  );
};
