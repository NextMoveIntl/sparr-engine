import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import type { Page } from "./edl";

const SAFE_W = 904; // 1080 canvas minus the Visual System's 88px side margins
const sizeFor = (text: string) =>
  Math.max(64, Math.min(96, Math.floor(SAFE_W / (text.length * 0.62))));

/** The mount. One height across every headed page in the reel — one mount size
 *  is what makes eleven product frames read as one system instead of eleven
 *  pictures. */
const SCREEN_H = 1180;

/**
 * The detail plate's WIDTH. Its height is arithmetic, from the crop rect.
 *
 * ⚠️ THE FIRST VERSION OF THIS COULD NOT REACH THE BOTTOM OF A SCREENSHOT AND
 * NOTHING SAID SO. It scaled the capture inside a plate of the SAME aspect
 * ratio, which crops equally in both axes: at scale z the reachable band is
 * y in [0.5/z, 1-0.5/z], so at z=1.5 only the middle third of a screen exists.
 * Every push aimed at a control near the bottom - publish, Done, host a session
 * - silently rendered blank paper instead, and it looked composed enough at full
 * resolution that only the contact sheet caught it.
 *
 * A focus page now takes a literal CROP RECT in source fractions and the plate
 * takes that rectangle's shape. Anywhere on the screen is reachable, the aspect
 * is whatever the content is (usually a wide strip), and the resolution budget
 * is one division: on-screen source scale is `PLATE_W / (w * sourceWidth)`. At
 * 900 that is 1.25x for a full-width 720px Android crop and 0.85x for a 1170px
 * iOS one. Brand §9 caps a full-bleed store render at 1.2x; a detail push
 * cannot hit that, so the number is stated rather than pretended - and it is why
 * every Android crop in edl.ts is full-width.
 */
const PLATE_W = 900;

/**
 * Source aspect ratios, because the plate has to be sized EXPLICITLY.
 *
 * The first version let the plate shrink-to-fit around an `height:100%;
 * width:auto` image. It does not: a flex container takes the image's INTRINSIC
 * width (1170 or 720) rather than its laid-out width, so every plate came out
 * the wrong width, sat off-centre and clipped at the canvas edge — and it looked
 * deliberate enough at full resolution that only the contact sheet caught it.
 *
 * With the ratio known, the plate width is arithmetic, and so is the resolution
 * budget: on-screen source scale is `plateWidth * z / sourceWidth`.
 */
const AR: Record<string, { w: number; h: number }> = {
  "01_map": { w: 1170, h: 2412 },
  "02_host": { w: 720, h: 1534 },
  "03_when": { w: 720, h: 1534 },
  "04_place": { w: 720, h: 1534 },
  "05_qr": { w: 720, h: 1534 },
  "06_profile": { w: 1170, h: 2412 },
  "06_profile_top": { w: 1170, h: 1640 },
  "07_empty": { w: 739, h: 1500 },
};

/**
 * One product page: the app's own capture on a light ground.
 *
 * TWO MODES, AND THE SECOND ONE IS THE POINT.
 *
 * A headed page is the Visual System's product tile in motion — numbered
 * marker, Arabic headline, red hairline, the dark capture floated on bone with
 * a real shadow. Marketing type stays on the page, product type stays inside
 * the screenshot, and the two voices never mix on one surface.
 *
 * A `focus` page frames one named region of the SAME capture and pushes into
 * it. That is what replaces the screen recording this reel never got: a still
 * behaves like a camera moving across a phone, so the viewer's eye is taken to
 * the pin, the field, the button, the number — one action per beat, which is
 * how anybody learns an app. Nothing is drawn, added or simulated. Every pixel
 * on screen is the shipped product, which is the only version of this that is
 * allowed to exist.
 *
 * The screen is deliberately NOT wrapped in a drawn phone body. Device chrome
 * has to match the source hardware or it reads as a mistake, and these captures
 * come from two different phones. A plain rounded plate makes no claim about
 * the hardware and so cannot be wrong about it.
 */
export const ProductPage: React.FC<{ page: Page }> = ({ page }) => {
  const frame = useCurrentFrame();
  const { len, headline, accent, num, ground = "bone", focus, bare } = page;

  const paper = ground === "bone" ? C.bone : C.paper;

  const wipe = interpolate(frame, [2, 17], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rise = interpolate(frame, [2, 20], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rule = interpolate(frame, [8, 26], [0, 148], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const numIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Entry. A focus page arrives already framed and only creeps — cutting to a
  // detail that then slides in would read as two moves for one idea.
  const screenIn = interpolate(frame, [2, bare ? 12 : 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const screenRise = interpolate(frame, [4, 26], [bare ? 0 : 44, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Linear creep, never eased — an eased push decelerates visibly and reads as
  // an effect; a linear one reads as a camera on a slider.
  const z = interpolate(frame, [0, len], focus ? [1, 1.05] : [1, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const words = (headline ?? "").split(" ");

  const src = AR[page.src];

  // Headed page: the whole screen at the house mount height.
  // Focus page: the crop rect, laid out by scaling the image so the rect's width
  // lands on PLATE_W, then offsetting it so the rect's origin sits at 0,0.
  const plate = focus?.plateW ?? PLATE_W;
  const imgW = focus ? plate / focus.w : (SCREEN_H * src.w) / src.h;
  const imgH = (imgW * src.h) / src.w;
  const plateW = focus ? plate : Math.round(imgW);
  const plateH = focus ? Math.round(imgH * focus.h) : SCREEN_H;
  const offX = focus ? -focus.x * imgW : 0;
  const offY = focus ? -focus.y * imgH : 0;
  // Creep about the rect's own centre, so the push stays on its subject.
  const originX = focus ? (focus.x + focus.w / 2) * imgW : imgW / 2;
  const originY = focus ? (focus.y + focus.h / 2) * imgH : imgH / 2;

  return (
    <AbsoluteFill style={{ backgroundColor: paper, overflow: "hidden" }}>
      <AbsoluteFill
        style={{ filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined }}
      >
        {!bare && headline !== undefined && (
          <AbsoluteFill
            style={{
              justifyContent: "flex-start",
              alignItems: "flex-end",
              padding: "150px 88px 0 88px",
            }}
          >
            <div style={{ direction: "rtl", textAlign: "right" }}>
              {num ? (
                <div
                  style={{
                    fontFamily: ALEX,
                    fontWeight: 700,
                    fontSize: 38,
                    // steel, not red — the hairline under the headline already
                    // carries the one red idea this frame is allowed.
                    color: C.steel,
                    opacity: numIn,
                    marginBottom: 12,
                  }}
                >
                  {num}
                </div>
              ) : null}

              <div
                style={{
                  fontFamily: ALEX,
                  fontWeight: 900,
                  fontSize: sizeFor(headline),
                  lineHeight: 1.22,
                  letterSpacing: 0, // never positive on Arabic — it severs the joins
                  whiteSpace: "nowrap",
                  color: C.ink,
                  transform: `translateY(${rise}px)`,
                  clipPath: `inset(-14% 0% -22% ${(1 - wipe) * 100}%)`,
                }}
              >
                {words.map((w, i) => (
                  <span
                    key={i}
                    style={{ color: accent && w === accent ? C.red : undefined }}
                  >
                    {w}
                    {i < words.length - 1 ? " " : ""}
                  </span>
                ))}
              </div>

              <div
                style={{
                  marginTop: 22,
                  marginRight: 2,
                  marginLeft: "auto",
                  width: rule,
                  height: 3,
                  backgroundColor: C.red,
                }}
              />
            </div>
          </AbsoluteFill>
        )}

        {/* The capture. A focus page centres its plate on the canvas; a headed
            page hangs it under the header block. */}
        <AbsoluteFill
          style={{
            // A full screen hangs from the header block. A crop is short, so it
            // is centred in the space the header leaves instead of being pinned
            // under it with half the page empty below.
            justifyContent: bare || focus ? "center" : "flex-start",
            alignItems: "center",
            paddingTop: bare ? 0 : focus ? 360 : 424,
            paddingBottom: bare ? 40 : focus ? 120 : 0,
          }}
        >
          <div
            style={{
              position: "relative",
              width: plateW,
              height: plateH,
              overflow: "hidden",
              borderRadius: bare ? 34 : 26,
              opacity: screenIn,
              transform: `translateY(${screenRise}px)`,
              boxShadow: `0 34px 74px ${C.ia(0.3)}, 0 4px 14px ${C.ia(0.18)}`,
              border: `1px solid ${C.ia(0.1)}`,
            }}
          >
            <Img
              src={staticFile(`reel-explain/ui/${page.src}.png`)}
              style={{
                position: "absolute",
                left: offX,
                top: offY,
                width: imgW,
                height: imgH,
                // ⚠️ index.css carries a global img{max-width:100%}. Without this the
                // capture is capped to the plate width while the explicit height
                // stays, so every detail crop renders horizontally squashed - the
                // reliability ring came out an ellipse and nothing else looked
                // wrong enough to notice.
                maxWidth: "none",
                display: "block",
                transform: `scale(${z})`,
                transformOrigin: `${originX}px ${originY}px`,
              }}
            />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
