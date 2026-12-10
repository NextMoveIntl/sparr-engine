import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { Vignette } from "../SparrHowReel/Grain";

const STEPS = ["FIND A SESSION", "HOST YOUR OWN", "SCAN IN", "FIND FIGHTERS"];

/**
 * The steps card — #13's one device, in English. Planted at 0:12.7 with four steps and a
 * FIFTH row that is a pulsing red rule; it returns at 1:26.7 with the four spent and the
 * fifth filled in. The withheld row is the last step, and the last step is the share.
 */
export const StepsCard: React.FC<{ len: number; reveal: boolean }> = ({ len, reveal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 0.5 + 0.5 * Math.sin((frame / 30) * Math.PI * 1.2);
  const fill = spring({ frame: frame - 10, fps, config: { damping: 13, stiffness: 180 } });
  const creep = interpolate(frame, [0, len], [1, 1.035]);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(0.035)} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)`,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center", alignItems: "flex-start", padding: "0 88px 200px 110px",
          transform: `scale(${creep})`, filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined,
        }}
      >
        {STEPS.map((label, i) => {
          const at = reveal ? 0 : 3 + i * 7;
          const a = interpolate(frame, [at, at + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
          return (
            <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 30, marginBottom: 30, opacity: a * (reveal ? 0.34 : 1), transform: `translateX(${(1 - a) * -40}px)` }}>
              <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 38, color: C.steel, width: 60 }}>0{i + 1}</div>
              <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 78, letterSpacing: -1.5, color: C.bone, whiteSpace: "nowrap" }}>{label}</div>
            </div>
          );
        })}
        <div style={{ display: "flex", alignItems: "baseline", gap: 30, marginTop: 26, opacity: reveal ? 1 : interpolate(frame, [36, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 38, color: C.red, width: 60 }}>05</div>
          {reveal ? (
            <div
              style={{
                fontFamily: ALEX, fontWeight: 900, fontSize: 120, letterSpacing: -3, color: C.red, whiteSpace: "nowrap",
                opacity: frame >= 10 ? Math.min(1, fill * 1.5) : 0, transform: `scale(${1.3 - 0.3 * fill})`, transformOrigin: "left center",
              }}
            >
              SEND IT
            </div>
          ) : (
            <div style={{ width: 320, height: 6, backgroundColor: C.red, opacity: pulse, alignSelf: "center" }} />
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** End card. `cta` = the install; `close` carries the share line under the badges in
 *  steel, deliberately not a second red CTA. */
export const EndCard: React.FC<{ len: number; variant: "cta" | "close" }> = ({ len, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const markIn = spring({ frame: frame - 2, fps, config: { damping: 15, stiffness: 160 } });
  const rule = interpolate(frame, [10, 26], [0, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const lineIn = interpolate(frame, [14, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const badgesIn = interpolate(frame, [18, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shareIn = interpolate(frame, [10, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cta = variant === "cta";
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(0.035)} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 42%, ${C.ba(0.06)} 0%, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          justifyContent: "center", alignItems: "center", paddingBottom: 240,
          filter: shutter > 0.01 && cta ? `blur(${shutter}px)` : undefined,
        }}
      >
        <Img
          src={staticFile("reel-ar/wordmark_white.png")}
          style={{ width: 460, opacity: cta ? Math.min(1, markIn * 1.4) : 1, transform: `translateY(${cta ? (1 - markIn) * 30 : 0}px) scale(${cta ? 1.08 - 0.08 * markIn : 1})` }}
        />
        <div style={{ width: cta ? rule : 220, height: 4, backgroundColor: C.red, margin: "44px 0 40px" }} />
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 88, letterSpacing: -2, color: C.bone, opacity: cta ? lineIn : 1 }}>
          FREE. <span style={{ color: C.red }}>NEAR YOU.</span>
        </div>
        <div style={{ display: "flex", gap: 26, marginTop: 50, opacity: cta ? badgesIn : 1, alignItems: "center" }}>
          <Img src={staticFile("app-store-badge.svg")} style={{ height: 78 }} />
          <Img src={staticFile("google-play-badge.svg")} style={{ height: 78 }} />
        </div>
        {!cta ? (
          <div
            style={{
              marginTop: 46, fontFamily: mono, fontWeight: 500, fontSize: 34, letterSpacing: 3, color: C.steel,
              opacity: shareIn, transform: `translateY(${(1 - shareIn) * 14}px)`,
            }}
          >
            SEND IT TO THE ONE YOU SPAR WITH
          </div>
        ) : null}
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};
