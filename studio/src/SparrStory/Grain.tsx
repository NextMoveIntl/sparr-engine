import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

// Subtle animated film grain + edge vignette — cinematic polish layer, sits on top of every scene.
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  // Re-seed the turbulence a few times a second so the grain crawls instead of looking like a static filter
  const seed = Math.floor(frame / 2) % 8;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <filter id="sparr-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.4 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#sparr-grain)" opacity={0.045} />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 75% 60% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
