import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import {
  CITY_REEL_DURATION,
  END_CARD_FROM,
  END_CARD_LEN,
  FLASHES,
  LINES,
  SHOTS,
} from "./edl";
import { Shot } from "../SparrPartnerReel/Shot";
import { ArabicLine } from "../SparrPartnerReel/ArabicLine";
import { EndCard } from "./EndCard";
import { Grain } from "../SparrStory/Grain";

export { CITY_REEL_DURATION };

/**
 * SparrCityReel — 16.7s, 1080x1920, Arabic VO, no app UI.
 *
 * Reel #10. The argument: you have not been improving, you have been
 * memorising. Six months against the same four training partners teaches you
 * their habits, and knowing what a man will throw is not the same as being able
 * to handle what you have never seen. The answer is not a better drill, it is a
 * stranger — and there are a few hundred of them in this one city.
 *
 * WHAT IT DELIBERATELY REPEATS FROM `SparrPartnerReel` (§10, the reference
 * build), because consistency is the enterprise tell and novelty is not:
 * the palette, the identical scrim, one linear push per shot with an 8-frame
 * settle, hard cuts with a two-frame shutter, exactly two bone flashes, the
 * Alexandria Black type at zero tracking, and the end card.
 *
 * WHAT IS NEW, and there is only one thing, on purpose:
 *   • **Amman is on screen.** No Sparr video has ever shown the city it is
 *     about. It arrives on the flash, as the answer, and it is the only shot in
 *     the cut whose job is scale rather than action.
 *
 * Register: the script went out in MSA and came back as a voice in **Jordanian
 * dialect** — Musab rewrote it before generating, which is exactly what §13a asks
 * for (dialect is opt-in and must be checked by a Jordanian ear; he is the ear).
 * The burned type was rewritten to the words the voice actually says.
 *
 * Product: named, never demonstrated. Measured, 2026-09-07: the reel that showed
 * the app reached 223, the one that showed none of it reached 393.
 */
export const SparrCityReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/*
      Pre-mixed, 19.9s: Musab's ElevenLabs read over Mixkit "Vastness" — the same
      bed as reel #7, re-measured and still the pick (its speech band sits 11.9dB
      under its own low end, the widest gap of the four candidates).

      The mix is three moves, not a fader: the bed is carved -5.5dB at 1.2kHz and
      -4dB at 2.6kHz, sidechained to the voice at ratio 4, and the read itself was
      RIDDEN first — "هذا حفظ" came in 7.7dB under the mean of the take, and a 12dB
      spread inside one voice cannot be fixed with music. After riding, the spread
      is 5.3dB and voice-minus-music measures 11–22dB on every line with the bed at
      -17 to -24dB in the gaps. Final mix -14.4 LUFS, TP -0.8.
    */}
    <Audio src={staticFile("reel-city/mix.wav")} />

    {SHOTS.map((shot) => (
      <Sequence
        key={shot.src}
        from={shot.from}
        durationInFrames={shot.len}
        layout="none"
      >
        <Shot shot={shot} dir="reel-city" />
      </Sequence>
    ))}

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
