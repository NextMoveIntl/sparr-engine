import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import {
  END_CARD_FROM,
  END_CARD_LEN,
  FLASHES,
  FOOT_REEL_DURATION,
  LINES,
  SHOTS,
} from "./edl";
import { Shot } from "../SparrPartnerReel/Shot";
import { ArabicLine } from "../SparrPartnerReel/ArabicLine";
import { EndCard } from "../SparrSchoolsReel/EndCard";
import { Grain } from "../SparrStory/Grain";

export { FOOT_REEL_DURATION };

/**
 * SparrFootReel — reel #12. Footwork, in Arabic, with no app UI.
 *
 * THE ARGUMENT. Every skill in boxing has a machine and one does not. Power has a
 * bag, combinations have mitts, form has a mirror, speed has a ladder — and nothing
 * you can buy moves away from you. The missing machine is a person you have not
 * faced, which is the product arriving as a conclusion rather than a pitch.
 *
 * It is the first reel built to the 2026-09-10 content test on purpose: the opening
 * carries information the viewer did not have, it is about the world rather than
 * about Sparr, it is arguable, and deleting the product from the script leaves an
 * argument standing.
 *
 * ⚠️ NO LINE INDICTS THE AUDIENCE. `أربعتهم منيحين` — all four are good — is the
 * concession, and it is load-bearing exactly the way `الموهبة عنا` was in #11. The
 * reel names what the equipment structurally cannot do; it never tells a fighter
 * his training was worthless.
 *
 * THE SHARE LEVER, and it is a required element from now on: `رجليك بتعرف شباب
 * ناديك بس`. #11 reached 1,063 and took ZERO shares, because an argument gets saved
 * and an identity statement gets reshared. This is the one sentence in the reel a
 * viewer can claim about himself. Musab set its wording — not "four people" but
 * your usual partners, your gym, your crew.
 *
 * WHAT IT DELIBERATELY REPEATS from §10, because consistency is the enterprise tell
 * and novelty is not: the palette, the identical scrim, one linear push per shot
 * with an 8-frame settle, hard cuts with a two-frame shutter, exactly two bone
 * flashes, Alexandria Black at zero tracking, and the end card — the third reel
 * running to close on `واجه اللي ما تعرفه`, which is what turns a line into a
 * tagline.
 *
 * WHAT IS NEW: nothing structural, and that is the point. #11 spent its novelty
 * budget on the tier board. This one spends it on the writing.
 *
 * PRODUCT: named once, never demonstrated. Measured 2026-09-07 — the reel that
 * showed the app reached 223, the one that showed none of it reached 393.
 *
 * ✅ AUDIO IS WIRED. `reel-foot/audio/final_mix.wav` — the delivered take ridden,
 * Mixkit "Vastness" from 1:25 carved and sidechained under it, two-pass loudnorm.
 * −14.1 dBFS mean, peak −1.0 dBFS, no clipped samples.
 *
 * The read came back with a 6.57 dB spread — HALF of #10's and #11's 11.6 — and
 * the only thing that changed is that the script went out with v3 audio tags on
 * the beats. The defect is unchanged in shape: the quietest blocks are still the
 * concession, the turn and the payoff. Rides in `audio-stems/ride.sh` bring the
 * spread to 3.72 dB.
 */
export const SparrFootReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {SHOTS.map((shot) => (
      <Sequence
        key={`${shot.src}-${shot.from}`}
        from={shot.from}
        durationInFrames={shot.len}
        layout="none"
      >
        <Shot shot={shot} dir="reel-foot" />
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

    <Audio src={staticFile("reel-foot/audio/final_mix.wav")} />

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
    <AbsoluteFill style={{ backgroundColor: C.bone, opacity, mixBlendMode: "screen" }} />
  );
};
