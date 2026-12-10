import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import { Field } from "./Network";
import { HookLines, L1_TOP, LoneDot } from "./Hook";

/**
 * Reels-tab cover. The hook, completed, on the field — spoken in the reel, so the
 * cover and the voice match. Everything inside the centre square (y 480–1560).
 */
export const SparrAloneCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Field opacity={0.2} />
    <LoneDot frame={4} />
    <Img
      src={staticFile("reel-ar/wordmark_white.png")}
      style={{ position: "absolute", top: L1_TOP - 150, left: (1080 - 260) / 2, width: 260, opacity: 0.92 }}
    />
    <HookLines frame={200} aloneAt={0} />
  </AbsoluteFill>
);
