import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { SRC, type Cam, type Rect } from "./edl";

/** The box the plate lives in. Captions own the band beneath it. */
const BOX_W = 940;
const BOX_H = 990;
const BOX_TOP_HEADED = 318;
const BOX_TOP_BARE = 240;

const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The camera rect at a local frame: each key is an eased move from wherever the
 *  previous one left it. A zoom is a move between two crops of the same capture —
 *  every pixel is the shipped app, the camera is the only thing that moves. */
const rectAt = (cam: Cam, frame: number): Rect => {
  let r = cam.keys[0].r;
  for (let i = 1; i < cam.keys.length; i++) {
    const k = cam.keys[i];
    if (frame < k.at) break;
    const t = ease(Math.min(1, (frame - k.at) / (k.dur ?? 16)));
    r = [0, 1, 2, 3].map((j) => lerp(r[j], k.r[j], t)) as unknown as Rect;
  }
  return r;
};

export const CamPage: React.FC<{ cam: Cam }> = ({ cam }) => {
  const frame = useCurrentFrame();
  const { len, headline, accent, num, taps = [], sweep, ground = "bone" } = cam;
  const [sw, sh] = SRC[cam.src];
  const headed = headline !== undefined;

  const [x, y, w, h] = rectAt(cam, frame);
  const aspect = (w * sw) / (h * sh);
  const plateW = aspect > BOX_W / BOX_H ? BOX_W : BOX_H * aspect;
  const plateH = plateW / aspect;
  const s = plateW / (w * sw);
  const top = headed ? BOX_TOP_HEADED : BOX_TOP_BARE;

  // Entry: the page lands with an 8-frame settle, the plate rises in on a headed page.
  const punch = interpolate(frame, [0, 8], [1.03, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const plateIn = interpolate(frame, [0, headed ? 14 : 6], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const plateRise = interpolate(frame, [0, 18], [headed ? 60 : 0, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  // Linear creep under the eased moves, so no frame is ever dead still.
  const creep = interpolate(frame, [0, len], [1, 1.03]);
  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const wipe = interpolate(frame, [2, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const rule = interpolate(frame, [8, 26], [0, 160], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const words = (headline ?? "").split(" ");
  const hSize = Math.min(118, Math.floor(904 / (Math.max(headline?.length ?? 1, 6) * 0.72)));

  return (
    <AbsoluteFill style={{ backgroundColor: ground === "bone" ? C.bone : C.paper, overflow: "hidden" }}>
      {/* the logomark's 115° slash, faint — a light ground reads as paper, not as a void */}
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(115deg, ${C.ia(0.035)} 0px, ${C.ia(0.035)} 1px, transparent 1px, transparent 13px)`,
        }}
      />
      <AbsoluteFill style={{ transform: `scale(${punch})`, filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined }}>
        {headed && (
          <div style={{ position: "absolute", left: 88, top: 130 }}>
            {num ? (
              <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 34, color: C.steel, letterSpacing: 4, opacity: wipe, marginBottom: 6 }}>
                STEP {num}
              </div>
            ) : null}
            <div
              style={{
                fontFamily: ALEX, fontWeight: 900, fontSize: hSize, lineHeight: 1.08, letterSpacing: -hSize * 0.02,
                color: C.ink, whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - wipe) * 100}% -20% 0%)`,
              }}
            >
              {words.map((wd, i) => (
                <span key={i} style={{ color: accent && wd === accent ? C.red : undefined }}>
                  {wd}
                  {i < words.length - 1 ? " " : ""}
                </span>
              ))}
            </div>
            <div style={{ marginTop: 18, width: rule, height: 4, backgroundColor: C.red }} />
          </div>
        )}

        <div
          style={{
            position: "absolute",
            left: (1080 - plateW) / 2,
            top: top + (BOX_H - plateH) / 2 + plateRise,
            width: plateW,
            height: plateH,
            overflow: "hidden",
            borderRadius: 30,
            opacity: plateIn,
            boxShadow: `0 40px 90px ${C.ia(0.34)}, 0 6px 18px ${C.ia(0.2)}`,
            border: `1px solid ${C.ia(0.12)}`,
            backgroundColor: C.ink,
          }}
        >
          <div
            style={{
              position: "absolute", inset: 0,
              transform: `scale(${creep})`, transformOrigin: "50% 50%",
            }}
          >
            <Img
              src={staticFile(`reel-en/ui/${cam.src}.png`)}
              style={{
                position: "absolute", left: -x * sw * s, top: -y * sh * s,
                width: sw * s, height: sh * s, maxWidth: "none", display: "block",
              }}
            />
            {sweep ? <Sweep sweep={sweep} frame={frame} y={y} sh={sh} s={s} plateW={plateW} /> : null}
            {taps.map((t, i) => (
              <TapRing key={i} frame={frame - t.at} px={(t.x - x) * sw * s} py={(t.y - y) * sh * s} />
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A finger's touch: a bone dot that presses in, and a red ring that leaves it. Motion
 *  graphics over the capture, never a change to it. */
const TapRing: React.FC<{ frame: number; px: number; py: number }> = ({ frame, px, py }) => {
  if (frame < -4 || frame > 24) return null;
  const dotIn = interpolate(frame, [-4, 0, 4, 18, 24], [0, 1, 0.82, 0.82, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotS = interpolate(frame, [-4, 0, 5], [1.5, 1, 0.86], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringR = interpolate(frame, [0, 18], [30, 110], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ringO = interpolate(frame, [0, 4, 18], [0, 0.95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <div
        style={{
          position: "absolute", left: px - ringR, top: py - ringR, width: ringR * 2, height: ringR * 2,
          borderRadius: "50%", border: `5px solid ${C.red}`, opacity: ringO,
        }}
      />
      <div
        style={{
          position: "absolute", left: px - 34, top: py - 34, width: 68, height: 68, borderRadius: "50%",
          backgroundColor: C.ba(0.78), opacity: dotIn, transform: `scale(${dotS})`,
          boxShadow: `0 0 0 3px ${C.ra(0.9)}, 0 8px 24px ${C.ia(0.5)}`,
        }}
      />
    </>
  );
};

/** The scan: one red line crossing the code, top to bottom, with its glow. */
const Sweep: React.FC<{ sweep: NonNullable<Cam["sweep"]>; frame: number; y: number; sh: number; s: number; plateW: number }> = ({
  sweep, frame, y, sh, s, plateW,
}) => {
  const t = (frame - sweep.at) / sweep.len;
  if (t < 0 || t > 1.15) return null;
  const yy = (lerp(sweep.y0, sweep.y1, Math.min(1, Easing.inOut(Easing.quad)(Math.min(1, t)))) - y) * sh * s;
  const o = t > 1 ? 1 - (t - 1) / 0.15 : 1;
  return (
    <div
      style={{
        position: "absolute", left: plateW * 0.12, width: plateW * 0.76, top: yy - 3, height: 6,
        backgroundColor: C.red, opacity: o, boxShadow: `0 0 28px 8px ${C.ra(0.55)}`, borderRadius: 3,
      }}
    />
  );
};
