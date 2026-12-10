import React from "react";
import { Easing, Img, interpolate, OffthreadVideo, staticFile } from "remotion";
import { ANCHOR_Y, Key } from "./edl";

/** The phone's screen in CSS px: a 56px browser bar over the 390×844 viewport the flow was recorded in. */
export const SCREEN_W = 390;
export const BAR_H = 56;
export const SCREEN_H = BAR_H + 844;

export type Cam = { s: number; fy: number };

const ease = Easing.bezier(0.45, 0, 0.2, 1);

/** Interpolate camera keys (clip seconds) — eased between each pair, held outside them. */
export function camAt(keys: Key[], t: number, yOffset = BAR_H): Cam {
  if (t <= keys[0].t) return { s: keys[0].s, fy: keys[0].fy + yOffset };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) {
      const p = ease((t - a.t) / Math.max(1e-6, b.t - a.t));
      return { s: a.s + (b.s - a.s) * p, fy: a.fy + (b.fy - a.fy) * p + yOffset };
    }
  }
  const z = keys[keys.length - 1];
  return { s: z.s, fy: z.fy + yOffset };
}

/** Canvas position of a point on the screen (CSS px, screen coords) under a camera. */
export const toCanvas = (cam: Cam, x: number, y: number) => ({
  x: 540 + (x - SCREEN_W / 2) * cam.s,
  y: ANCHOR_Y + (y - cam.fy) * cam.s,
});

export const Phone: React.FC<{ cam: Cam; children: React.ReactNode; dim?: number }> = ({ cam, children, dim = 0 }) => {
  const w = SCREEN_W * cam.s;
  const h = SCREEN_H * cam.s;
  const left = 540 - w / 2;
  const top = ANCHOR_Y - cam.fy * cam.s;
  const bez = Math.round(w * 0.034);
  const r = 44 * cam.s;
  return (
    <div
      style={{
        position: "absolute",
        left: left - bez,
        top: top - bez,
        width: w + bez * 2,
        height: h + bez * 2,
        borderRadius: r + bez,
        background: "#1A1B1D",
        boxShadow: "0 0 0 2px #2B2C2F, 0 40px 90px rgba(0,0,0,0.55)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: bez,
          top: bez,
          width: w,
          height: h,
          borderRadius: r,
          overflow: "hidden",
          background: "#E4E3DE",
        }}
      >
        {children}
        {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(13,13,14,${dim})` }} /> : null}
      </div>
    </div>
  );
};

/** Chrome-style mobile address bar, so the viewer sees exactly where the flow lives. */
export const BrowserBar: React.FC<{ s: number }> = ({ s }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: SCREEN_W * s,
      height: BAR_H * s,
      background: "#F7F7F5",
      borderBottom: `${Math.max(1, s * 0.6)}px solid #DCDBD6`,
      display: "flex",
      alignItems: "center",
      padding: `0 ${12 * s}px`,
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        flex: 1,
        height: 36 * s,
        borderRadius: 18 * s,
        background: "#E9E8E4",
        display: "flex",
        alignItems: "center",
        gap: 8 * s,
        padding: `0 ${14 * s}px`,
        direction: "ltr",
        fontFamily: "Roboto, Arial, sans-serif",
        fontSize: 15 * s,
        color: "#1F1F1F",
      }}
    >
      <svg width={13 * s} height={13 * s} viewBox="0 0 24 24" fill="none" stroke="#5F6368" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
      <span>
        sparr.world<span style={{ color: "#5F6368" }}>/apply</span>
      </span>
    </div>
  </div>
);

/** A recorded clip inside the screen. */
export const ClipScreen: React.FC<{ clip: string; a: number; rate: number; s: number }> = ({ clip, a, rate, s }) => (
  <>
    <BrowserBar s={s} />
    <OffthreadVideo
      src={staticFile(`reel-pin/clips/${clip}.mp4`)}
      startFrom={Math.round(a * 30)}
      playbackRate={rate}
      muted
      style={{ position: "absolute", left: 0, top: BAR_H * s, width: SCREEN_W * s, height: 844 * s, maxWidth: "none" }}
    />
  </>
);

// ── The Sparr app map (a real Arabic capture, Irbid) ─────────────────────────
// map-ar.jpg is 739×1500; cover-fitted into the 390×900 screen it scales by 0.6 and loses 26.7px a side.
const MAP_K = 900 / 1500;
const MAP_X0 = (739 * MAP_K - SCREEN_W) / 2;
export const mapPt = (px: number, py: number) => ({ x: px * MAP_K - MAP_X0, y: py * MAP_K });
export const GYMS_BUTTON = mapPt(73, 178);
export const GYM_AT = mapPt(548, 468);

export const MapScreen: React.FC<{ s: number; pin?: { drop: number; alpha: number } }> = ({ s, pin }) => (
  <>
    <Img
      src={staticFile("reel-pin/map-ar.jpg")}
      style={{ position: "absolute", left: -MAP_X0 * s, top: 0, width: 739 * MAP_K * s, height: 900 * s, maxWidth: "none" }}
    />
    {pin ? <HubPin s={s} drop={pin.drop} alpha={pin.alpha} /> : null}
  </>
);

/**
 * The gym's pin as the app draws it (SparrHubPinMarker.kt): a 52dp rounded square, the gym's logo
 * filling it, a 2dp darker-red border, a 16×8dp red pointer under it. The capture runs at ~2.05px/dp,
 * so in screen CSS px the square is 52 × 2.05 × 0.6 ≈ 64.
 */
const HubPin: React.FC<{ s: number; drop: number; alpha: number }> = ({ s, drop, alpha }) => {
  const dp = 2.05 * MAP_K; // CSS px per dp on this screen
  const size = 52 * dp;
  const land = interpolate(drop, [0, 1], [-70, 0]);
  const sc = interpolate(drop, [0, 0.75, 0.9, 1], [0.7, 1.06, 0.98, 1]);
  const tipX = GYM_AT.x, tipY = GYM_AT.y;
  const boxTop = tipY - (size + 8 * dp);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN_W * s, height: SCREEN_H * s, opacity: alpha }}>
      <div
        style={{
          position: "absolute",
          left: (tipX - size / 2) * s,
          top: (boxTop + land) * s,
          width: size * s,
          height: (size + 8 * dp) * s,
          transform: `scale(${sc})`,
          transformOrigin: "50% 100%",
          filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.55))",
        }}
      >
        <div
          style={{
            width: size * s,
            height: size * s,
            borderRadius: 12 * dp * s,
            border: `${2 * dp * s}px solid #9E0F1D`,
            boxSizing: "border-box",
            overflow: "hidden",
            background: "#E62020",
          }}
        >
          <Img src={staticFile("reel-pin/gym-logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover", maxWidth: "none" }} />
        </div>
        <svg width={16 * dp * s} height={8 * dp * s} viewBox="0 0 16 8" style={{ display: "block", margin: "0 auto" }}>
          <path d="M0 0 H16 L8 8 Z" fill="#E62020" />
        </svg>
      </div>
    </div>
  );
};
