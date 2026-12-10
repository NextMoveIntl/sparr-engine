import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C } from "../SparrPartnerReel/tokens";

/**
 * The moment the product is named. Frame 231, on "هاد سبار", straight out of the
 * reel's first bone flash.
 *
 * It is one mark on a bone ground and nothing else — no tagline, no URL, no
 * strapline under it. Everything the brand has to say is said by the forty
 * seconds that follow, and a plate that explains itself would be admitting they
 * do not.
 *
 * The mark is CUT FROM THE REAL LOGO FILE (`reel-ar/mark_red.png`), never
 * redrawn and never the app icon's chamfered S — that one was rejected and is
 * not the Sparr logo.
 */
export const BrandPlate: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();

  const markIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // A single linear creep, same rule as every other surface in the reel.
  const creep = interpolate(frame, [0, len], [1, 1.045], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.bone, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined,
        }}
      >
        <Img
          src={staticFile("reel-ar/mark_red.png")}
          style={{
            width: 300,
            opacity: markIn,
            transform: `scale(${creep})`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
