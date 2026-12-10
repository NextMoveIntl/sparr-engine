import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import {
  END_CARD_FROM,
  END_CARD_LEN,
  FLASHES,
  INTENSITY_FROM,
  INTENSITY_LEN,
  LINES,
  MEASURE_FROM,
  MEASURE_LEN,
  NUMBER_FROM,
  NUMBER_LEN,
  RANKS,
  RANK_REEL_DURATION,
  SHOTS,
} from "./edl";
import { Shot } from "../SparrPartnerReel/Shot";
import { ArabicLine } from "../SparrPartnerReel/ArabicLine";
import { Intensity, MeasureCard, NumberCard, RankCard } from "./Cards";
import { EndCard } from "./EndCard";
import { Grain } from "../SparrStory/Grain";

export { RANK_REEL_DURATION };

/**
 * SparrRankReel — reel #16, 1080x1920, Jordanian VO, no app UI.
 *
 * "٣ خبرات، ٥٠ مرة". The three most important trainings in fighting, ranked by
 * how much you need somebody other than you — and the reason #1 is #1 is that
 * it is the only one that hands you information you did not already have. Which
 * stops happening the moment the people stop changing: 50 sparrings a year with
 * 3 partners is 3 experiences, 50 times.
 *
 * Musab's brief, 2026-09-17: *"the most important training in martial arts...
 * the top 3... and the last one is the most important, and it's sparring and
 * connections between fighters, but you're sparring with the same people every
 * Tuesday."*
 *
 * 🔴 THE FIRST SCRIPT FOR THIS REEL WAS KILLED AND THE REASON IS LOAD-BEARING.
 * It was built on a metaphor — training partners called "a room", an end card
 * reading `وسّع الغرفة`. Musab: *"wtf do you mean its called a room bro."* No
 * fighter says that, and an invented noun is the clearest tell that a script was
 * generated rather than written. It also turned coaching into an ad. Every noun
 * in this cut is a word said in a gym: الكيس، الباد، الحديد، الحبل، ساوث بو،
 * النادي، غلطة. If a line cannot be said out loud in a gym, it is not in here.
 *
 * WHAT IT REPEATS FROM THE REFERENCE BUILD (§10), because consistency across
 * reels is the enterprise tell: the palette, the identical scrim on every shot,
 * one linear push per shot with an 8-frame settle, hard cuts with a two-frame
 * shutter, exactly two bone flashes, Alexandria Black at zero tracking, grain on
 * top of everything, and the end card.
 *
 * WHAT IS NEW, and there is exactly one thing:
 *   • **The intensity words** — خفيف · قوي · حرب. The app's own required values
 *     on Sparring and Grappling, typed rather than screenshotted, and never yet
 *     on screen. Evidence instead of a mockup.
 *   The numerals and the number card are TYPE, not a second device.
 *
 * WHY THERE IS NO APP UI: the measured position stands — the reel that showed
 * the app reached 223, the one that showed none 393, and #11 with no UI at all
 * reached 1,063. More to the point, a screenshot is what makes this an ad, and
 * the brief was the opposite.
 *
 * FOOTAGE: thirteen fresh licensed masters, pulled and graded for this reel, not
 * one of which has been in a Sparr film — *"i dont like when we use the same
 * shots or videos man, it feels cheap."* Two rooms this account has never shown:
 * a floodlit running track at night, and a bench with two people sitting on it
 * after training. The single repeated shot (`01_hook`, cut in five times) is the
 * argument itself; see the note in edl.ts.
 */
export const SparrRankReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/*
      The delivered read, tightened. 87.9s of ElevenLabs v3 (one generation,
      Jordanian) with 19.2s of inter-phrase silence removed and NO speech
      touched — see tighten.py. There is no music bed yet: the read is carrying
      the reel on its own and a bed goes on only after the punchlines have been
      ridden, which is the order every previous Sparr reel used.
    */}
    <Audio src={staticFile("reel-tuesday/vo.wav")} />

    {SHOTS.map((shot, i) => (
      <Sequence
        key={`${shot.src}-${shot.from}-${i}`}
        from={shot.from}
        durationInFrames={shot.len}
        layout="none"
      >
        <Shot shot={shot} dir="reel-tuesday" />
      </Sequence>
    ))}

    <Sequence from={MEASURE_FROM} durationInFrames={MEASURE_LEN} layout="none">
      <MeasureCard />
    </Sequence>

    {RANKS.map((rank) => (
      <Sequence key={rank.n} from={rank.from} durationInFrames={rank.len} layout="none">
        <RankCard rank={rank} />
      </Sequence>
    ))}

    <Sequence from={NUMBER_FROM} durationInFrames={NUMBER_LEN} layout="none">
      <NumberCard />
    </Sequence>

    <Sequence from={INTENSITY_FROM} durationInFrames={INTENSITY_LEN} layout="none">
      <Intensity />
    </Sequence>

    <Sequence from={END_CARD_FROM} durationInFrames={END_CARD_LEN} layout="none">
      <EndCard />
    </Sequence>

    {LINES.map((line) => (
      <Sequence key={line.from} from={line.from} durationInFrames={line.len} layout="none">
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
