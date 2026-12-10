import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import {
  ARTS_FROM,
  ARTS_LEN,
  END_CARD_FROM,
  END_CARD_LEN,
  FIGHTERS_REEL_DURATION,
  FLASHES,
  LINES,
  SHOTS,
} from "./edl";
import { Shot } from "../SparrPartnerReel/Shot";
import { ArabicLine } from "../SparrPartnerReel/ArabicLine";
import { ArtsCard } from "./ArtsCard";
import { EndCard } from "./EndCard";
import { Grain } from "../SparrStory/Grain";

export { FIGHTERS_REEL_DURATION };

/**
 * SparrFightersReel — 51.6s, 1080x1920, Jordanian VO, no app UI.
 *
 * Reel #14. The argument: the question "which martial art is strongest" was
 * killed on one night in 1993, and what replaced it is not a sport but a person.
 * A fighter is defined by who he trains with, not by what he is called — and in
 * Amman every art still sits in its own room. Sparr is the room that holds all
 * of them.
 *
 * Musab's brief, 2026-09-13: *"sparr is not for boxers, its for fighters… a
 * fighter is not only a person who does one sport, hes a fully equipped person…
 * many sports one community, one app."*
 *
 * WHAT IT REPEATS FROM THE REFERENCE BUILD (§10), because consistency is the
 * enterprise tell: the palette, the identical scrim, one linear push per shot
 * with an 8-frame settle, hard cuts with a two-frame shutter, exactly two bone
 * flashes, Alexandria Black at zero tracking, and the end card.
 *
 * WHAT IS NEW, and there is exactly one thing (§11):
 *   • **The arts card.** Ten styles arriving around the one word this account
 *     has published for fourteen reels. The argument, made in type instead of
 *     said out loud.
 *
 * WHY THERE IS NO APP UI IN IT: it is an audience reel, and the measured
 * position stands — the reel that showed the app reached 223, the one that
 * showed none of it reached 393, and #11 with no UI at all reached 1,063. The
 * product is named, never demonstrated. The ten styles ARE the product, told as
 * a list a viewer can go and verify.
 *
 * FOOTAGE: fourteen fresh licensed masters, pulled and graded for this reel.
 * Every previous Sparr reel was cut from boxing and MMA — a reel arguing "not
 * just boxing" out of boxing frames loses in its own pictures, so the rule for
 * this build was **an art may only be named if there is a frame behind it**.
 */
export const SparrFightersReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/*
      Pre-mixed, 51.6s: Musab's ElevenLabs v3 read (one generation, Jordanian,
      tagged on the arc rather than the line) over a licensed bed. The read was
      RIDDEN before the bed was placed — §14i, three for three — and the bed is
      sidechained at ratio 4, not 10.
    */}
    <Audio src={staticFile("reel-fighters/mix.wav")} />

    {SHOTS.map((shot) => (
      <Sequence
        key={`${shot.src}-${shot.from}`}
        from={shot.from}
        durationInFrames={shot.len}
        layout="none"
      >
        <Shot shot={shot} dir="reel-fighters" />
      </Sequence>
    ))}

    <Sequence from={ARTS_FROM} durationInFrames={ARTS_LEN} layout="none">
      <ArtsCard />
    </Sequence>

    <Sequence from={END_CARD_FROM} durationInFrames={END_CARD_LEN} layout="none">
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
    {/* ABOVE the grain — a flash is a cut in the light, not an element in the
        scene. Under the grain's vignette it renders as a soft white oval. */}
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
