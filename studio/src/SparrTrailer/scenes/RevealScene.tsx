import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { C, poppins } from "../tokens";

type PinType = "sparring" | "grappling" | "running" | "conditioning";

const PIN_COLOR: Record<PinType, string> = {
  sparring: C.red,
  grappling: "#1565C0",
  running: "#2E7D32",
  conditioning: "#E65100",
};

const CITY_PINS: Array<{ x: number; y: number; type: PinType; delay: number }> = [
  { x: 280,  y: 210,  type: "sparring",     delay: 0  },
  { x: 640,  y: 370,  type: "grappling",    delay: 4  },
  { x: 980,  y: 170,  type: "sparring",     delay: 8  },
  { x: 1310, y: 330,  type: "conditioning", delay: 12 },
  { x: 1620, y: 195,  type: "sparring",     delay: 16 },
  { x: 430,  y: 620,  type: "running",      delay: 20 },
  { x: 1090, y: 690,  type: "grappling",    delay: 24 },
  { x: 1760, y: 540,  type: "sparring",     delay: 28 },
  { x: 770,  y: 840,  type: "conditioning", delay: 32 },
  { x: 1420, y: 800,  type: "running",      delay: 36 },
];

const FullMapPin: React.FC<{
  pin: (typeof CITY_PINS)[number];
}> = ({ pin }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = PIN_COLOR[pin.type];

  const scale = spring({
    frame: frame - pin.delay,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.4 },
  });

  const pulseOpacity = interpolate(
    (frame - pin.delay) % 70,
    [0, 35, 70],
    [0.5, 0, 0.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  if (scale < 0.02) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: pin.x - 24,
        top: pin.y - 62,
        transform: `scale(${scale})`,
        transformOrigin: "center bottom",
      }}
    >
      {/* Pulse ring */}
      <div
        style={{
          position: "absolute",
          top: -10,
          left: -10,
          width: 68,
          height: 68,
          borderRadius: 34,
          border: `2px solid ${color}`,
          opacity: pulseOpacity,
        }}
      />
      {/* Pin circle */}
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: C.s11,
          border: `2.5px solid ${color}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 18px ${color}55, 0 4px 16px rgba(0,0,0,0.8)`,
        }}
      >
        <svg width={20} height={20} viewBox="0 0 20 20" fill="none">
          {pin.type === "sparring" || pin.type === "grappling" ? (
            <path
              d="M10 2 L12 7 L17 8 L13.5 11.5 L14.5 17 L10 14.5 L5.5 17 L6.5 11.5 L3 8 L8 7 Z"
              fill={color}
            />
          ) : pin.type === "running" ? (
            <path
              d="M5 15 L10 5 L15 15"
              stroke={color}
              strokeWidth={2.5}
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <circle cx={10} cy={10} r={5} fill={color} />
          )}
        </svg>
      </div>
      {/* Tail */}
      <div
        style={{
          width: 12,
          height: 10,
          margin: "0 auto",
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          backgroundColor: color,
        }}
      />
    </div>
  );
};

const CityMap: React.FC = () => (
  <svg
    style={{ position: "absolute", inset: 0 }}
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
  >
    <rect width={1920} height={1080} fill="#020202" />

    {/* Fine grid */}
    {Array.from({ length: 26 }, (_, i) => (i + 1) * 40).map((y) => (
      <line key={`h${y}`} x1={0} y1={y} x2={1920} y2={y} stroke="#0C0C0C" strokeWidth={0.5} />
    ))}
    {Array.from({ length: 47 }, (_, i) => (i + 1) * 40).map((x) => (
      <line key={`v${x}`} x1={x} y1={0} x2={x} y2={1080} stroke="#0C0C0C" strokeWidth={0.5} />
    ))}

    {/* Major horizontal roads */}
    <line x1={0} y1={270} x2={1920} y2={270} stroke="#1D1D1D" strokeWidth={6} />
    <line x1={0} y1={540} x2={1920} y2={540} stroke="#1B1B1B" strokeWidth={5} />
    <line x1={0} y1={810} x2={1920} y2={810} stroke="#1D1D1D" strokeWidth={6} />

    {/* Major vertical roads */}
    <line x1={480}  y1={0} x2={480}  y2={1080} stroke="#1D1D1D" strokeWidth={6} />
    <line x1={960}  y1={0} x2={960}  y2={1080} stroke="#1B1B1B" strokeWidth={5} />
    <line x1={1440} y1={0} x2={1440} y2={1080} stroke="#1D1D1D" strokeWidth={6} />

    {/* Secondary roads */}
    <line x1={0} y1={135} x2={1920} y2={135} stroke="#171717" strokeWidth={3} />
    <line x1={0} y1={405} x2={1920} y2={405} stroke="#171717" strokeWidth={3} />
    <line x1={0} y1={675} x2={1920} y2={675} stroke="#171717" strokeWidth={3} />
    <line x1={0} y1={945} x2={1920} y2={945} stroke="#171717" strokeWidth={3} />
    <line x1={240}  y1={0} x2={240}  y2={1080} stroke="#171717" strokeWidth={3} />
    <line x1={720}  y1={0} x2={720}  y2={1080} stroke="#171717" strokeWidth={3} />
    <line x1={1200} y1={0} x2={1200} y2={1080} stroke="#171717" strokeWidth={3} />
    <line x1={1680} y1={0} x2={1680} y2={1080} stroke="#171717" strokeWidth={3} />

    {/* Diagonal boulevard */}
    <path
      d="M 0 640 Q 480 560 960 650 T 1920 590"
      stroke="#191919"
      strokeWidth={4}
      fill="none"
    />

    {/* City blocks / parks */}
    <rect x={510} y={285} width={180} height={100} fill="#080808" rx={4} />
    <rect x={990} y={555} width={160} height={88}  fill="#060606" rx={4} />
    <rect x={265} y={420} width={140} height={72}  fill="#080808" rx={4} />
    <rect x={1490} y={290} width={130} height={80} fill="#060606" rx={4} />
    <rect x={730}  y={430} width={100} height={60} fill="#070707" rx={4} />
  </svg>
);

export const RevealScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mapOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Center vignette dims map for text readability — ramps up before SPARR hits
  const vignetteOpacity = interpolate(frame, [28, 45], [0, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // SPARR slams down from top
  const sparrY = spring({
    frame: frame - 35,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.6 },
    from: -200,
    to: 0,
  });
  const sparrOpacity = interpolate(frame, [35, 43], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Red underline draws left to right
  const lineWidth = interpolate(frame, [52, 78], [0, 480], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Subtitle slides up
  const subOpacity = interpolate(frame, [85, 103], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subY = interpolate(frame, [85, 103], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Badge springs in
  const badgeScale = spring({
    frame: frame - 115,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.5 },
  });
  const badgeOpacity = interpolate(frame, [115, 128], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      {/* Map background */}
      <div style={{ opacity: mapOpacity, position: "absolute", inset: 0 }}>
        <CityMap />

        {/* Pins layer */}
        <div style={{ position: "absolute", inset: 0 }}>
          {CITY_PINS.map((pin, i) => (
            <FullMapPin key={i} pin={pin} />
          ))}
        </div>
      </div>

      {/* Center vignette for text contrast */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 800px 600px at 50% 50%, rgba(0,0,0,${vignetteOpacity}) 0%, transparent 100%)`,
        }}
      />

      {/* Text content — centered */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 0,
        }}
      >
        {/* SPARR logo */}
        <div
          style={{
            opacity: sparrOpacity,
            transform: `translateY(${sparrY}px)`,
            filter: `drop-shadow(0 0 40px ${C.ra(0.5)}) drop-shadow(0 8px 32px rgba(0,0,0,0.9))`,
          }}
        >
          <Img
            src={staticFile("sparr-logo.png")}
            style={{ width: 740, display: "block" }}
          />
        </div>

        {/* Underline */}
        <div
          style={{
            width: lineWidth,
            height: 5,
            backgroundColor: C.red,
            borderRadius: 3,
            marginTop: -8,
            marginBottom: 28,
            boxShadow: `0 0 24px ${C.ra(0.7)}`,
            alignSelf: "center",
          }}
        />

        {/* Subtitle */}
        <div
          style={{
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
            fontFamily: poppins,
            fontWeight: 400,
            fontSize: 26,
            color: C.steel,
            letterSpacing: 5,
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          The live map of fighters near you.
        </div>

        {/* Badge */}
        <div
          style={{
            opacity: badgeOpacity,
            transform: `scale(${badgeScale})`,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            backgroundColor: C.s1A,
            border: `1px solid ${C.s22}`,
            borderRadius: 40,
            padding: "10px 22px",
            boxShadow: `0 0 0 1px ${C.ra(0.3)}`,
          }}
        >
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: 5,
              backgroundColor: C.red,
              boxShadow: `0 0 8px ${C.red}`,
            }}
          />
          <span
            style={{
              fontFamily: poppins,
              fontWeight: 700,
              fontSize: 16,
              color: C.white,
              letterSpacing: 0.5,
            }}
          >
            7 fighters active near you
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
