import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import { ArabicLine } from "../SparrPartnerReel/ArabicLine";
import { Grain } from "./Grain";
import {
  END_CARD_FROM,
  END_CARD_LEN,
  FLASHES,
  HOW_REEL_DURATION,
  LINES,
  SHOTS,
  STEPS,
} from "./edl";
import { Shot } from "./Shot";
import { ProductFrame } from "./ProductFrame";
import { EndCard } from "./EndCard";

export { HOW_REEL_DURATION };

/**
 * SparrHowReel — 17.7s, 1080x1920, Arabic VO. The product loop as a sketch.
 *
 * Host a session, set the time, drop the pin, scan the code, get the rounds.
 * Told as one person's evening rather than as a feature list, and it lands on a
 * joke rather than a recap: ما في إن شاء الله. في حضور — there is no "God
 * willing", there is attendance. The QR check-in is the answer to the thing the
 * first frame is suffering from, which is what makes the last beat a punch line
 * instead of a summary.
 *
 * WHAT THIS ONE BREAKS, AND WHY:
 *
 * 1. It shows the app. Reels #5–#7 deliberately did not, because §1 says
 *    feature-led video reads as an ad and nobody follows an ad. That still
 *    holds — which is why this is filed as CONVERSION content and judged on
 *    link taps and saves, not on follows. The two jobs do not share a
 *    scoreboard.
 *
 * 2. Bone is a GROUND here, not a beat. §10b's "two flashes, never three" was
 *    written for an argument reel where the only light is the turn. The app is
 *    the middle act of this one, product UI lives on bone in the Visual System,
 *    and a screenshot floated on ink is the black-void problem that archived the
 *    grid. The reel alternates ink / four bone pages / ink — the grid's row rule
 *    carried into time. The flash COUNT does not move: still exactly two.
 *
 * Everything else is §10 unchanged: one linear push per shot with the direction
 * alternating, an 8-frame settle on every entry, a two-frame shutter on every
 * outgoing edge, no shake, no chromatic split, no word-slam.
 */
export const SparrHowReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/*
      The real ElevenLabs take, in from 2026-08-28 — the edge-tts scratch it
      replaced is gone. The picture was re-cut TO this read rather than the read
      being trimmed to fit: every cut sits in a pause the reader actually left,
      including the 0.85s beat in front of في حضور, which is the joke.
    */}
    <Audio src={staticFile("reel-how/mix.wav")} />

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

    {STEPS.map((step) => (
      <Sequence
        key={step.src}
        from={step.from}
        durationInFrames={step.len}
        layout="none"
      >
        <ProductFrame step={step} />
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

    {/* Noise only. The vignette that ships with SparrStory/Grain lives inside
        the dark scenes instead — over a bone product page it turned the paper
        grey at the edges, which is the black-void problem inverted. */}
    <Grain />
    {/* Above everything, deliberately: a flash is a cut in the light, not an
        element in the scene. Under the grain it renders as a soft oval. */}
    <BoneFlash />
  </AbsoluteFill>
);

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
