import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, poppins } from "../tokens";
import { ActivityCard, CARD_DATA } from "../ActivityCard";

export const DiscoverScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textOpacity = interpolate(frame, [170, 195], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(frame, [170, 195], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const bgOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Subtle card float
  const float = Math.sin(frame / 28) * 4;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.black,
        opacity: bgOpacity,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 0,
      }}
    >
      {/* Cards row */}
      <div
        style={{
          display: "flex",
          gap: 28,
          alignItems: "flex-start",
          marginTop: -40,
        }}
      >
        {CARD_DATA.map((card, i) => {
          const delay = 18 + i * 18;
          const cardSpring = spring({
            frame: frame - delay,
            fps,
            config: { damping: 18, stiffness: 120, mass: 0.6 },
          });
          const cardX = interpolate(cardSpring, [0, 1], [120, 0]);
          const cardOpacity = interpolate(frame, [delay, delay + 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const cardRotate = i === 0 ? -4 : i === 2 ? 4 : 0;
          const cardFloatOffset = i === 1 ? float : i === 0 ? float * 0.6 : float * 0.8;
          const cardY = i === 1 ? 0 : 30;

          return (
            <div
              key={i}
              style={{
                opacity: cardOpacity,
                transform: `translateX(${cardX}px) translateY(${cardY + cardFloatOffset}px) rotate(${cardRotate}deg)`,
              }}
            >
              <ActivityCard
                {...card}
                style={{
                  boxShadow:
                    i === 1
                      ? `0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px ${C.s22}`
                      : `0 20px 50px rgba(0,0,0,0.6)`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Tagline */}
      <div
        style={{
          marginTop: 60,
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 900,
            fontSize: 58,
            color: C.white,
            letterSpacing: -2,
            lineHeight: 1.1,
          }}
        >
          Every style.{" "}
          <span style={{ color: C.red }}>Every level.</span>
        </div>
        <div
          style={{
            fontFamily: poppins,
            fontWeight: 400,
            fontSize: 20,
            color: C.gray,
            marginTop: 12,
            letterSpacing: 1,
          }}
        >
          Sparring · Grappling · Conditioning · Running · Open Mat
        </div>
      </div>
    </AbsoluteFill>
  );
};
