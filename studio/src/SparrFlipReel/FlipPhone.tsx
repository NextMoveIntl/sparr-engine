import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, PHONE } from "../SparrTrailer/tokens";
import { useFlip } from "./useFlip";

type Props = {
  /** English screenshot — the face the reel opens on */
  front: string;
  /** Arabic screenshot — the payoff */
  back: string;
  flipStart: number;
  flipDur: number;
  scale?: number;
};

/**
 * A real 3D card flip, not a crossfade between two clips.
 *
 * Two things are load-bearing here and both are easy to get wrong:
 *  1. `filter: blur()` must live on a wrapper OUTSIDE the `preserve-3d` node.
 *     Putting it on the rotating element itself creates a containing block and
 *     silently flattens the 3D — the flip still "works" but goes 2D and the
 *     back face renders mirrored.
 *  2. Both faces need `backfaceVisibility: hidden`, otherwise you see the
 *     Arabic screen reversed through the back of the English one.
 */
export const FlipPhone: React.FC<Props> = ({ front, back, flipStart, flipDur, scale = 1.56 }) => {
  const frame = useCurrentFrame();
  const { angle, speed } = useFlip(flipStart, flipDur);

  const w = PHONE.w * scale;
  const h = PHONE.h * scale;

  // Motion blur peaks edge-on. Horizontal only would be truer to a real camera,
  // but a plain blur reads cleaner at phone size and doesn't smear the chrome.
  const blur = speed * 18;

  // The phone lunges very slightly toward camera as it turns, so it feels like
  // an object with weight rather than a flat plane pivoting in place.
  const lunge = speed * 46;

  // Specular band that sweeps the glass while it turns — the cheapest possible
  // cue that this is a physical surface catching light.
  const sheen = interpolate(angle, [30, 90, 150], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slow drift under the static capture so the held frames never sit still.
  const drift = interpolate(frame, [0, 240], [1, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const face = (isBack: boolean): React.CSSProperties => ({
    position: "absolute",
    inset: 0,
    width: w,
    height: h,
    borderRadius: PHONE.r * scale,
    border: `${3 * scale}px solid ${PHONE.borderColor}`,
    backgroundColor: C.black,
    overflow: "hidden",
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    transform: isBack ? "rotateY(180deg)" : undefined,
    // Slightly hotter rim than the static PhoneMockup: against a pure-black
    // backdrop the device otherwise dissolves and the flip loses its subject.
    boxShadow: `0 40px 120px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.11)`,
  });

  const screen = (src: string) => (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${drift})`, transformOrigin: "top center" }}>
        <Img
          src={staticFile(src)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
        />
      </div>
      {/* No dynamic island here, unlike PhoneMockup: these are Android captures
          with the status bar already cropped off, so an iPhone island would both
          be wrong hardware and sit directly on top of the app's search bar. */}
      {sheen > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 22,
            opacity: sheen * 0.5,
            background:
              "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.55) 50%, transparent 70%)",
          }}
        />
      ) : null}
    </>
  );

  return (
    <div style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <div style={{ perspective: 2400, width: w, height: h }}>
        <div
          style={{
            position: "relative",
            width: w,
            height: h,
            transformStyle: "preserve-3d",
            transform: `translateZ(${lunge}px) rotateY(${angle}deg)`,
          }}
        >
          <div style={face(false)}>{screen(front)}</div>
          <div style={face(true)}>{screen(back)}</div>
        </div>
      </div>

      {/* red bloom that fires only at the crossing, tying the flip to the palette */}
      {speed > 0.15 ? (
        <div
          style={{
            position: "absolute",
            inset: -80,
            borderRadius: "50%",
            backgroundColor: C.red,
            opacity: speed * 0.16,
            filter: "blur(90px)",
            zIndex: -1,
            pointerEvents: "none",
          }}
        />
      ) : null}
    </div>
  );
};
