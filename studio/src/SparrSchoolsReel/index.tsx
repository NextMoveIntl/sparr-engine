import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import {
  BOARD_BEDS,
  BOARD_FROM,
  BOARD_LEN,
  END_CARD_FROM,
  END_CARD_LEN,
  FLASHES,
  LINES,
  PAYOFF_BED,
  PAYOFF_FROM,
  PAYOFF_LEN,
  SCHOOLS_REEL_DURATION,
  SHOTS,
} from "./edl";
import { Shot } from "../SparrPartnerReel/Shot";
import { ArabicLine } from "../SparrPartnerReel/ArabicLine";
import { TierBoard } from "./TierBoard";
import { EndCard } from "./EndCard";
import { Grain } from "../SparrStory/Grain";

export { SCHOOLS_REEL_DURATION };

/**
 * SparrSchoolsReel — reel #11. Ranking the schools of boxing, in Arabic, with no
 * app UI.
 *
 * THE ARGUMENT. Cuba has Jordan's population — about ten million each — and is the
 * best boxing nation on earth. That fact opens the reel sounding like a non
 * sequitur and is the last thing the voice explains, so the reel closes a loop
 * rather than ending. The four schools in between descend from total system to one
 * man, and the ranking is therefore an argument with an order, not a list with a
 * score.
 *
 * ⚠️ THE REEL NEVER CLAIMS JORDAN HAS NO MEDALS, and an earlier draft of the
 * caption did. Musab corrected it — Jordan has medals — and the claim was cut
 * rather than checked, because the argument never needed it. The ending was also
 * moved off PEOPLE and onto the missing NETWORK for the same reason: "إحنا عشر
 * ملايين بنتفرج" accused the audience of being spectators, which invites a
 * comment section to defend the country against Sparr. It now says we have not met
 * each other yet, which is a fact about a network and is what the app is for.
 *
 * WHAT IT DELIBERATELY REPEATS from §10, because consistency is the enterprise
 * tell and novelty is not: the palette, the identical scrim, one linear push per
 * shot with an 8-frame settle, hard cuts with a two-frame shutter, exactly two
 * bone flashes, Alexandria Black at zero tracking, and the end card.
 *
 * WHAT IS NEW, and there is one thing on purpose: **the board**. The first graphic
 * act in any Sparr reel. It earns its place because the format is the reason the
 * reel gets watched at all, and it is kept honest by sitting over moving footage
 * and by running right-to-left like the language it is in.
 *
 * PRODUCT: named, never demonstrated. Measured on 2026-09-07 — the reel that showed
 * the app reached 223, the one that showed none of it reached 393.
 *
 * ✅ AUDIO IS WIRED. `reel-schools/audio/final_mix.wav` — the delivered take ridden,
 * Mixkit "Vastness" carved and sidechained under it, two-pass loudnorm. It measures
 * −14.6 LUFS, peak −1.00 dBFS, voice 13–21 dB over the bed with the bed sitting at
 * −22..−27 in the gaps. Stems and the scripts that made them are in
 * `SPARR/Assets/instagram/2026-09-09/reel-schools/audio-stems/`.
 *
 * The ride was the work, not the mix: the raw read had an 11.6 dB spread and every
 * punchline was at the bottom of it — "بس الصالات فاضية" 6.8 dB under the mean,
 * "واحد مش مدرسة" 7.2 dB under. ElevenLabs drops level on a trailing clause, which
 * is exactly where this reel's argument lands. No bed fader fixes that.
 */
export const SparrSchoolsReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {SHOTS.map((shot) => (
      <Sequence
        key={`${shot.src}-${shot.from}`}
        from={shot.from}
        durationInFrames={shot.len}
        layout="none"
      >
        <Shot shot={shot} dir="reel-schools" />
      </Sequence>
    ))}

    {/* The board act. The bed underneath is scrimmed almost to black by Shot's own
        gradient stack and then again below — it is texture so the graphic is never
        static, and per the footage library that is the only thing licensed stock
        is allowed to be. */}
    <Sequence from={BOARD_FROM} durationInFrames={BOARD_LEN} layout="none">
      <AbsoluteFill>
        {/* Two beds, cut inside the board act — see BOARD_BEDS. The cut is behind a
            0.62 scrim and behind the graphic, so it registers as the texture
            changing rather than as an edit, which is the point: the alternative
            was a still frame held for eleven seconds. */}
        {BOARD_BEDS.reduce<{ at: number; nodes: React.ReactNode[] }>(
          (acc, bed, i) => {
            acc.nodes.push(
              <Sequence
                key={`bed-${i}`}
                from={acc.at}
                durationInFrames={bed.len}
                layout="none"
              >
                <Shot
                  shot={{
                    src: bed.src,
                    from: 0,
                    len: bed.len,
                    drift: bed.drift,
                    trim: bed.trim,
                  }}
                  dir="reel-schools"
                />
              </Sequence>,
            );
            acc.at += bed.len;
            return acc;
          },
          { at: 0, nodes: [] },
        ).nodes}
        <AbsoluteFill style={{ backgroundColor: C.ia(0.62) }} />
        <TierBoard mode="fill" />
      </AbsoluteFill>
    </Sequence>

    {/* The board returns, built, with Cuba's row and the empty row lit and
        everything between them stepped back — the last line's arithmetic on screen
        while the voice says it. `at` is pinned past the last card so nothing
        re-animates. */}
    <Sequence from={PAYOFF_FROM} durationInFrames={PAYOFF_LEN} layout="none">
      <AbsoluteFill>
        <Shot
          shot={{ src: PAYOFF_BED, from: 0, len: PAYOFF_LEN, drift: [1.06, 1.0] }}
          dir="reel-schools"
        />
        <AbsoluteFill style={{ backgroundColor: C.ia(0.72) }} />
        <TierBoard mode="payoff" at={BOARD_LEN} />
      </AbsoluteFill>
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

    <Audio src={staticFile("reel-schools/audio/final_mix.wav")} />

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
