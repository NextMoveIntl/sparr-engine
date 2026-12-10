import React from "react";
import { C } from "../tokens";
import { StatusPin, PinIconType } from "./StatusPin";
import { SearchBar } from "./SearchBar";
import { BottomNavBar } from "./BottomNavBar";
import { HubPinMarker } from "./HubPinMarker";

interface Pin {
  x: number;
  y: number;
  type: PinIconType;
  delay: number;
}

const PINS: Pin[] = [
  { x: 90, y: 180, type: "sparring", delay: 10 },
  { x: 220, y: 280, type: "grappling", delay: 22 },
  { x: 310, y: 150, type: "sparring", delay: 34 },
  { x: 60, y: 360, type: "running", delay: 46 },
  { x: 270, y: 400, type: "conditioning", delay: 58 },
];

// The real dark map style (ActivitiesUtils.kt): base #0A0A0A geometry, road fill #141414,
// road stroke #212121, water #000000 — near-monochrome, no colored land-use polygons.
const AppMap: React.FC = () => (
  <svg width={380} height={820} viewBox="0 0 380 820">
    <rect width={380} height={820} fill="#0A0A0A" />

    {[40, 80, 120, 160, 200, 240, 280, 320, 360, 400, 440, 480, 520, 560, 600, 640, 680, 720, 760, 800].map((y) => (
      <line key={`h${y}`} x1={0} y1={y} x2={380} y2={y} stroke="#111111" strokeWidth={0.5} />
    ))}
    {[38, 76, 114, 152, 190, 228, 266, 304, 342].map((x) => (
      <line key={`v${x}`} x1={x} y1={0} x2={x} y2={820} stroke="#111111" strokeWidth={0.5} />
    ))}

    {/* Roads — fill #141414, stroke #212121 */}
    <line x1={0} y1={220} x2={380} y2={220} stroke="#212121" strokeWidth={4} />
    <line x1={0} y1={380} x2={380} y2={380} stroke="#1A1A1A" strokeWidth={3} />
    <line x1={0} y1={540} x2={380} y2={540} stroke="#212121" strokeWidth={4} />
    <line x1={110} y1={0} x2={110} y2={820} stroke="#212121" strokeWidth={4} />
    <line x1={260} y1={0} x2={260} y2={820} stroke="#1A1A1A" strokeWidth={3} />
    <line x1={0} y1={300} x2={380} y2={300} stroke="#161616" strokeWidth={2} />
    <line x1={0} y1={460} x2={380} y2={460} stroke="#161616" strokeWidth={2} />
    <line x1={185} y1={0} x2={185} y2={820} stroke="#161616" strokeWidth={2} />
    <path d="M 0 480 Q 100 440 185 500 T 380 460" stroke="#1A1A1A" strokeWidth={3} fill="none" />

    {/* Water / park blocks — pure black */}
    <rect x={130} y={310} width={110} height={60} fill="#000000" rx={4} />
    <rect x={280} y={410} width={90} height={55} fill="#000000" rx={2} />
  </svg>
);

export const AppMapScreen: React.FC<{
  showPins?: boolean;
  selectedPinIndex?: number;
  selectedAtFrame?: number;
  chrome?: boolean;
  chromeDelay?: number;
  hubPin?: { x: number; y: number; delay?: number; label?: string };
}> = ({ showPins = true, selectedPinIndex, selectedAtFrame, chrome = true, chromeDelay = 0, hubPin }) => {
  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: C.black, overflow: "hidden", position: "relative" }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <AppMap />
      </div>

      {showPins && (
        <div style={{ position: "absolute", inset: 0, top: 60 }}>
          {PINS.map((pin, i) => (
            <StatusPin
              key={i}
              x={pin.x}
              y={pin.y}
              type={pin.type}
              delay={pin.delay}
              selectedAtFrame={selectedPinIndex === i ? selectedAtFrame : undefined}
            />
          ))}
          {hubPin && <HubPinMarker x={hubPin.x} y={hubPin.y} delay={hubPin.delay} label={hubPin.label} />}
        </div>
      )}

      {chrome && (
        <>
          <SearchBar delay={chromeDelay} />
          <BottomNavBar delay={chromeDelay} />
        </>
      )}
    </div>
  );
};
