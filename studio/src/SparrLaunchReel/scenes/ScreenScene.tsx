import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Img, staticFile } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { PhoneMockup } from "../../SparrTrailer/PhoneMockup";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash, usePunchScale } from "./Impact";

// Renders one REAL Sparr app screenshot inside the phone chrome — pixel-accurate UI,
// never a recreated/approximated mockup, per brand content law. Hard-cut entrance:
// punch-zoom + flash instead of a slide/fade, matching the brutalist edit style.
export const ScreenScene: React.FC<{
  screenshot: string;
  headlineWhite: string;
  headlineRed: string;
  caption: string;
}> = ({ screenshot, headlineWhite, headlineRed, caption }) => {
  const frame = useCurrentFrame();
  const scale = usePunchScale(1.06, 9);

  const lineWidth = interpolate(frame, [0, 16], [0, 90], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slow Ken Burns drift on the screenshot itself for motion under a static capture
  const zoom = interpolate(frame, [0, 300], [1, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const captionOpacity = interpolate(frame, [22, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        alignItems: "center",
        paddingTop: 150,
        transform: `scale(${scale})`,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 22 }}>
        <div
          style={{
            width: lineWidth,
            height: 4,
            backgroundColor: C.red,
            borderRadius: 2,
            margin: "0 auto 26px",
          }}
        />
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 58,
            color: C.white,
            letterSpacing: -2,
            lineHeight: 1.05,
            textTransform: "uppercase",
          }}
        >
          {headlineWhite}
        </div>
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 58,
            color: C.red,
            letterSpacing: -2,
            lineHeight: 1.05,
            textTransform: "uppercase",
          }}
        >
          {headlineRed}
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <PhoneMockup scale={1.4}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "top center" }}>
            <Img
              src={staticFile(screenshot)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
            />
          </div>
        </PhoneMockup>
      </div>

      <div
        style={{
          opacity: captionOpacity,
          fontFamily: poppins,
          fontWeight: 700,
          fontSize: 21,
          color: C.steel,
          marginTop: 18,
          textAlign: "center",
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        {caption}
      </div>

      <ImpactFlash />
      <Grain />
    </AbsoluteFill>
  );
};
