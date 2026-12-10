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

const HostSheet: React.FC<{
  progress: number;
  titleProgress: number;
  buttonReady: boolean;
}> = ({ progress, titleProgress, buttonReady }) => {
  const title = "BJJ Open Mat";
  const visibleTitle = title.slice(0, Math.ceil(titleProgress * title.length));

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: `${(1 - progress) * 100}%`,
        bottom: "-10%",
        backgroundColor: C.s11,
        borderTopLeftRadius: 26,
        borderTopRightRadius: 26,
        padding: "14px 20px",
        boxShadow: "0 -16px 60px rgba(0,0,0,0.95)",
      }}
    >
      <div
        style={{
          width: 36,
          height: 4,
          backgroundColor: C.s2A,
          borderRadius: 2,
          margin: "0 auto 16px",
        }}
      />

      <div
        style={{
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 20,
          color: C.white,
          marginBottom: 18,
        }}
      >
        Host a Session
      </div>

      {[
        { label: "Activity", value: visibleTitle, cursor: true },
        { label: "Style", value: "Grappling" },
        { label: "Intensity", value: "Light" },
      ].map((field, i) => (
        <div key={i} style={{ marginBottom: 12 }}>
          <div
            style={{
              fontSize: 9,
              color: C.steel,
              letterSpacing: 1.5,
              fontFamily: "sans-serif",
              marginBottom: 5,
              textTransform: "uppercase",
            }}
          >
            {field.label}
          </div>
          <div
            style={{
              backgroundColor: C.s1A,
              borderRadius: 12,
              border: `1px solid ${i === 0 ? C.red : C.s22}`,
              padding: "11px 14px",
              fontSize: 14,
              color: C.white,
              fontFamily: "sans-serif",
            }}
          >
            {field.value}
            {field.cursor && <span style={{ color: C.red, marginLeft: 1 }}>|</span>}
          </div>
        </div>
      ))}

      {/* Go Live button */}
      <div
        style={{
          backgroundColor: buttonReady ? C.red : C.s22,
          borderRadius: 14,
          height: 50,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 16,
          boxShadow: buttonReady ? `0 6px 28px ${C.ra(0.5)}` : "none",
          transition: "none",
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
          {buttonReady ? "✓ Session Live" : "Go Live on Map"}
        </span>
      </div>
    </div>
  );
};

export const HostScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Pin drops onto map
  const pinY = spring({
    frame: frame - 8,
    fps,
    config: { damping: 9, stiffness: 150, mass: 0.5 },
    from: -80,
    to: 0,
  });
  const pinOpacity = interpolate(frame, [8, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Confirm button pulse then disappears
  const confirmOp = interpolate(frame, [35, 50, 62, 72], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Red burst on confirm
  const burstScale = spring({
    frame: frame - 70,
    fps,
    config: { damping: 6, stiffness: 220, mass: 0.3 },
    from: 0,
    to: 1,
  });
  const burstOpacity = interpolate(frame, [70, 82, 95], [0, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Host sheet slides up
  const sheetProgress = interpolate(frame, [80, 112], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Typewriter on form
  const titleProgress = interpolate(frame, [118, 135], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const buttonReady = frame > 140;

  // Left text
  const line1Op = interpolate(frame, [85, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line1Y = interpolate(frame, [85, 100], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const line2Op = interpolate(frame, [100, 115], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line2Y = interpolate(frame, [100, 115], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const subOp = interpolate(frame, [115, 130], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const lineWidth = interpolate(frame, [87, 110], [0, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, flexDirection: "row", alignItems: "center" }}>
      {/* Left copy */}
      <div style={{ flex: 1, paddingLeft: 120, paddingRight: 60 }}>
        <div
          style={{
            width: lineWidth,
            height: 3,
            backgroundColor: C.red,
            marginBottom: 28,
            borderRadius: 2,
          }}
        />
        <div
          style={{
            opacity: line1Op,
            transform: `translateY(${line1Y}px)`,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 80,
            color: C.white,
            letterSpacing: -3,
            lineHeight: 1.05,
          }}
        >
          Or drop
          <br />
          your pin.
        </div>
        <div
          style={{
            opacity: line2Op,
            transform: `translateY(${line2Y}px)`,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 72,
            color: C.red,
            letterSpacing: -2,
            lineHeight: 1.05,
            marginTop: 8,
          }}
        >
          Fighters come
          <br />
          to you.
        </div>
        <div
          style={{
            opacity: subOp,
            fontFamily: poppins,
            fontWeight: 400,
            fontSize: 18,
            color: C.steel,
            lineHeight: 1.6,
            maxWidth: 300,
            marginTop: 20,
          }}
        >
          Fill the details. Go live on the map instantly.
        </div>
      </div>

      {/* Right — phone */}
      <div style={{ paddingRight: 120, position: "relative" }}>
        <PhoneMockup>
          <MapScreen showPins={false} />

          {/* Dropped pin */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "42%",
              transform: `translateX(-50%) translateY(${pinY}px)`,
              opacity: pinOpacity,
            }}
          >
            <svg width={42} height={58} viewBox="0 0 42 58" fill="none">
              <circle cx={21} cy={21} r={19} fill={C.s11} stroke={C.red} strokeWidth={2.5} />
              <circle cx={21} cy={21} r={7} fill={C.red} />
              <path d="M14 34 Q21 50 21 54 Q21 50 28 34 Z" fill={C.red} />
            </svg>
          </div>

          {/* Confirm button */}
          <div
            style={{
              position: "absolute",
              bottom: 90,
              left: 20,
              right: 20,
              opacity: confirmOp,
              backgroundColor: C.red,
              borderRadius: 14,
              height: 50,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 6px 24px ${C.ra(0.4)}`,
            }}
          >
            <span style={{ color: C.white, fontWeight: 900, fontSize: 14, fontFamily: poppins }}>
              Confirm Location
            </span>
          </div>

          {/* Burst on confirm */}
          {burstOpacity > 0 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "42%",
                transform: `translate(-50%, -50%) scale(${burstScale})`,
                width: 110,
                height: 110,
                borderRadius: 55,
                backgroundColor: C.ra(0.22),
                opacity: burstOpacity,
              }}
            />
          )}

          {/* Host sheet */}
          {sheetProgress > 0 && (
            <HostSheet
              progress={sheetProgress}
              titleProgress={titleProgress}
              buttonReady={buttonReady}
            />
          )}
        </PhoneMockup>
      </div>
    </AbsoluteFill>
  );
};
