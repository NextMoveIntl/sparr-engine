import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, poppins } from "../../SparrTrailer/tokens";
import { zain } from "../../SparrStory/tokens";
import { Grain } from "../../SparrStory/Grain";
import { ImpactFlash } from "../../SparrLaunchReel/scenes/Impact";
import { Backdrop } from "../../SparrTagReel/Backdrop";
import { useShake } from "../../SparrTagReel/motion";
import { FlipPhone } from "../FlipPhone";
import { useFlip } from "../useFlip";

type Props = {
  index: string;
  /** English screenshot in public/screens */
  front: string;
  /** Arabic screenshot in public/screens */
  back: string;
  /** label shown while the English face is toward camera */
  kickerEn: string;
  /** label shown once the Arabic face has landed */
  kickerAr: string;
  flipStart: number;
  flipDur: number;
};

/**
 * The reel's whole trick. The phone turns, and on the exact frame it crosses
 * edge-on the rest of the composition mirrors with it: the kicker jumps sides,
 * the ghosted numeral moves to the opposite edge, the backdrop reverses drift.
 *
 * The layout swap is a hard snap, not a tween — it's invisible because it
 * happens under peak motion blur and a flash. Tweening it instead makes the
 * elements visibly slide past each other and the illusion dies.
 */
export const FlipScene: React.FC<Props> = ({
  index,
  front,
  back,
  kickerEn,
  kickerAr,
  flipStart,
  flipDur,
}) => {
  const frame = useCurrentFrame();
  const { side, flipped, speed } = useFlip(flipStart, flipDur);
  const shake = useShake(13, 12, `flip${index}`);

  // A second, smaller shake fired by the flip itself so the landing hits.
  const landShake = useShake(18, 10, `land${index}`);
  const landing = frame >= flipStart + flipDur - 2 && frame < flipStart + flipDur + 10;

  const kickerOpacity = interpolate(frame, [4, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // The frame itself recoils a touch as the phone snaps through.
  const recoil = 1 + speed * 0.035;

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <Backdrop index={index} drift={side} side={side} />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${recoil}) translate(${shake.x + (landing ? landShake.x : 0)}px, ${
            shake.y + (landing ? landShake.y : 0)
          }px)`,
        }}
      >
        {/* kicker — snaps to the other side of the frame at the crossing */}
        <div
          style={{
            position: "absolute",
            top: 150,
            left: 80,
            right: 80,
            display: "flex",
            justifyContent: flipped ? "flex-end" : "flex-start",
            opacity: kickerOpacity,
          }}
        >
          <div
            style={{
              fontFamily: flipped ? zain : poppins,
              fontWeight: flipped ? 800 : 700,
              fontSize: flipped ? 54 : 34,
              color: C.steel,
              letterSpacing: flipped ? 0 : 5,
              textTransform: flipped ? "none" : "uppercase",
              direction: flipped ? "rtl" : "ltr",
              borderBottom: `4px solid ${C.ra(0.85)}`,
              paddingBottom: 10,
            }}
          >
            {flipped ? kickerAr : kickerEn}
          </div>
        </div>

        {/* lifted off centre so the taller device clears Instagram's bottom
            caption band (~350px) without shrinking it */}
        <div style={{ transform: "translateY(-46px)" }}>
          <FlipPhone front={front} back={back} flipStart={flipStart} flipDur={flipDur} />
        </div>
      </AbsoluteFill>

      {/* flash on the scene cut, and a second one on the flip landing */}
      <ImpactFlash />
      {landing ? <FlipLandFlash start={flipStart + flipDur - 2} /> : null}
      <Grain />
    </AbsoluteFill>
  );
};

/** Short white pop keyed to the flip's landing rather than the scene start. */
const FlipLandFlash: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [start, start + 1, start + 6], [0.45, 0.45, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (opacity <= 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: C.white, opacity, pointerEvents: "none" }} />;
};
