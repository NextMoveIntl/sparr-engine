import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { C } from "../../SparrTrailer/tokens";

// Hard-cut punch: a quick flash + snap zoom-out on the incoming frame instead
// of a soft fade/slide. Reads as a hit landing, not a dissolve.
export const ImpactFlash: React.FC<{ color?: string }> = ({ color = C.white }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 1, 5], [0.55, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (frame > 6) return null;
  return <AbsoluteFill style={{ backgroundColor: color, opacity, pointerEvents: "none" }} />;
};

export const usePunchScale = (overshoot = 1.1, settleFrames = 9) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, settleFrames], [overshoot, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
};
