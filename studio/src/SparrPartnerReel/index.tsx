import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, REEL_DURATION } from "./tokens";
import { END_CARD_FROM, END_CARD_LEN, FLASHES, LINES, SHOTS } from "./edl";
import { Shot } from "./Shot";
import { ArabicLine } from "./ArabicLine";
import { EndCard } from "./EndCard";
import { Grain } from "../SparrStory/Grain";

export { REEL_DURATION as PARTNER_REEL_DURATION };

/**
 * SparrPartnerReel — 16.0s, 1080x1920, Arabic VO.
 *
 * WHY THIS BREAKS TWO WRITTEN RULES, ON PURPOSE:
 *
 * 1. `Sparr Reel Playbook` §2 sets 9–10s and "English only in brand voice".
 *    Both are overridden here. The 9–10s figure was written for type-only reels
 *    with no voice; a spoken argument needs room to land. The English rule was
 *    written when every reel was built in-house for a mixed audience — this one
 *    is aimed at fighters in Amman, and the playbook's own Arabic override
 *    (§9) covers it.
 *
 * 2. `brand_guidelines.md` Content Law says every post shows the product in use.
 *    There is no app UI in this reel at all. Feature-led video is what produced
 *    520 reach and ~1 follow on the launch reel; the product is named, not
 *    demonstrated.
 *
 * The palette is `Sparr Visual System` carried into motion — neutral darks, a
 * bone ceiling, #C21026 as an accent only. The retired #000/#E62020 reel look
 * appears nowhere. Bar being aimed at: "performed on an enterprise team", which
 * reads as restraint and consistency, not intensity — hence no shake, no
 * chromatic split, no stacked CTA.
 */
export const SparrPartnerReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/*
      Pre-mixed: ar-JO Jordanian VO over a Mixkit bed that is sidechained to the
      voice, so the music ducks 7-15dB under every line and comes back in the
      gaps. Mixed to -14 LUFS, which is where Instagram normalises to.
      Stems are in the delivery folder if the mix needs rebuilding; swapping in a
      human read means replacing reel-ar/vo.wav and remixing, not re-cutting.
    */}
    <Audio src={staticFile("reel-ar/mix.wav")} />

    {SHOTS.map((shot) => (
      <Sequence
        key={shot.src}
        from={shot.from}
        durationInFrames={shot.len}
        layout="none"
      >
        <Shot shot={shot} />
      </Sequence>
    ))}

    <Sequence
      from={END_CARD_FROM}
      durationInFrames={END_CARD_LEN}
      layout="none"
    >
      <EndCard />
    </Sequence>

    {LINES.map((line) => (
      <Sequence
        key={line.from}
        from={line.from}
        durationInFrames={line.len}
        layout="none"
      >
        <ArabicLine line={line} />
      </Sequence>
    ))}

    <Grain />
    {/*
      ABOVE the grain, deliberately. Grain carries a vignette, and with the flash
      underneath it the two-frame cut rendered as a soft white oval with dark
      corners instead of a clean full-frame beat. A flash is a cut in the light,
      not an element in the scene — nothing sits on top of it.
    */}
    <BoneFlash />
  </AbsoluteFill>
);

/**
 * Bone entering as a beat rather than as a ground — the Visual System's video
 * proposal, and the reason this reel does not need a light tile the way the grid
 * did. Two in sixteen seconds, never three.
 */
const BoneFlash: React.FC = () => {
  const frame = useCurrentFrame();

  let opacity = 0;
  for (const f of FLASHES) {
    if (frame >= f.at && frame < f.at + f.hold) opacity = Math.max(opacity, 1);
    else if (frame >= f.at + f.hold && frame < f.at + f.hold + f.fall) {
      const t = (frame - (f.at + f.hold)) / f.fall;
      opacity = Math.max(opacity, 0.55 * (1 - t) ** 2);
    }
  }

  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill
      style={{ backgroundColor: C.bone, opacity, pointerEvents: "none" }}
    />
  );
};
