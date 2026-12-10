import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, poppins } from "../SparrTrailer/tokens";

/**
 * Fight-game character-select chrome: four bracket corners that snap inward on
 * the cut, plus a small slot label. This is the visual signature that separates
 * this reel from the tag reel's flat type — and it earns its place under the
 * brutalist rule because it's structural HUD, not ornament: it frames the pick.
 */
export const SelectFrame: React.FC<{
  label?: string;
  inset?: number;
  delay?: number;
  /** corner arm length */
  arm?: number;
}> = ({ label, inset = 58, delay = 0, arm = 84 }) => {
  const frame = useCurrentFrame();

  // corners fly in from outside the frame and lock
  const spread = interpolate(frame, [delay, delay + 10], [90, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const opacity = interpolate(frame, [delay, delay + 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // the lock-on blinks twice right after it settles, then holds
  const blink = frame > delay + 10 && frame < delay + 20 ? (Math.floor(frame / 3) % 2 === 0 ? 0.35 : 1) : 1;

  const rule = `6px solid ${C.red}`;
  const corner = (vert: "top" | "bottom", horiz: "left" | "right"): React.CSSProperties => {
    const isTop = vert === "top";
    const isLeft = horiz === "left";
    return {
      position: "absolute",
      top: isTop ? 0 : undefined,
      bottom: isTop ? undefined : 0,
      left: isLeft ? 0 : undefined,
      right: isLeft ? undefined : 0,
      width: arm,
      height: arm,
      borderTop: isTop ? rule : undefined,
      borderBottom: isTop ? undefined : rule,
      borderLeft: isLeft ? rule : undefined,
      borderRight: isLeft ? undefined : rule,
      transform: `translate(${(isLeft ? -1 : 1) * spread}px, ${(isTop ? -1 : 1) * spread}px)`,
    };
  };

  return (
    <div
      style={{
        position: "absolute",
        inset,
        opacity: opacity * blink,
        pointerEvents: "none",
      }}
    >
      <div style={corner("top", "left")} />
      <div style={corner("top", "right")} />
      <div style={corner("bottom", "left")} />
      <div style={corner("bottom", "right")} />

      {label ? (
        <div
          style={{
            position: "absolute",
            top: -14,
            left: arm + 26,
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 26,
            letterSpacing: 8,
            color: C.red,
            textTransform: "uppercase",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
