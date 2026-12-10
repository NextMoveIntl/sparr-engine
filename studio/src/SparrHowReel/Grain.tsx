import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/**
 * Grain ONLY — no vignette.
 *
 * SparrStory/Grain bundles the two together, and that is correct for a reel
 * whose every frame is dark. This one has four bone pages in the middle, and a
 * black 55% vignette over bone does not read as cinematic: it turns the page
 * grey at the edges and the product frame stops looking like paper. Caught on
 * the first still pass.
 *
 * So the two layers were separated by role rather than by scene: the noise is
 * global, because it is what makes flat colour read as material, and the
 * vignette now lives inside the dark scenes that actually want it (Shot's scrim
 * stack, and the end card).
 */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.045 }) => {
  const frame = useCurrentFrame();
  // Re-seed a few times a second so the grain crawls instead of reading as a
  // static filter laid over the top.
  const seed = Math.floor(frame / 2) % 8;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <filter id="sparr-how-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves={2}
            seed={seed}
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.4 0"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#sparr-how-grain)" opacity={opacity} />
      </svg>
    </AbsoluteFill>
  );
};

/** The vignette half, for the scenes that are dark enough to take it. */
export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse 75% 60% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)",
    }}
  />
);
