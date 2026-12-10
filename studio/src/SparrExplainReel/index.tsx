import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import { ExplainLine } from "./Line";
import { Grain } from "../SparrHowReel/Grain";
import {
  BRAND_FROM,
  BRAND_LEN,
  CARDS,
  END_CARD,
  EXPLAIN_REEL_DURATION,
  FLASHES,
  LINES,
  PAGES,
  SHOTS,
  STATEMENTS,
} from "./edl";
import { Shot } from "./Shot";
import { ProductPage } from "./ProductPage";
import { StatementPage } from "./StatementPage";
import { StepsCard } from "./StepsCard";
import { BrandPlate } from "./BrandPlate";
import { EndCard } from "./EndCard";

export { EXPLAIN_REEL_DURATION };

/**
 * SparrExplainReel — reel #13. 80.0s, Arabic VO, and the first Sparr film whose
 * whole job is that a stranger finishes it understanding what the app does.
 *
 * THE BRIEF, VERBATIM: "actually explain the damn app not just wierd hints, we
 * are dealing with local poor people who need details or actually explaining it,
 * not overley tho." It follows #12 under-performing, and it deliberately stops
 * running the argument formula a third time — #11 was an argument and reached
 * 1,063, #12 was the same machine again. An argument earns SAVES and explains
 * nothing. This one is filed as CONVERSION content (§1): judged on link taps,
 * saves and sends, never on follows, and its numbers do not go next to
 * SparrPartnerReel's.
 *
 * WHY IT IS ALLOWED TO BE EIGHTY SECONDS. #11 has the worst watch-through of any
 * Sparr reel (37%) and by far the most watch time (3h39m), which retired the
 * 9–16s figures: seconds delivered is the distribution metric and percentage is
 * a craft metric. Length is not a cost if the thing holds. What holds it here is
 * structure, not stamina —
 *
 *   1. FRAME 0 IS THE VIEWER'S OWN LIFE. Two fighters who train together, and
 *      "نفس الأربع شباب". He finishes the sentence in his head before line two.
 *   2. AN OPEN LOOP AT 0:10, and it is also the table of contents. The steps
 *      card lists three steps and a fourth empty row under "آخر خطوة هي أهم إشي
 *      فيه". It comes back at 0:44 to fill that row in.
 *   3. THE OBJECTION IS RAISED BEFORE THE VIEWER CAN RAISE IT. "فتحت الخريطة
 *      ولقيتها فاضية بمنطقتك؟" — unsaid, that is the first comment; said first,
 *      it becomes يعني إنت أول واحد.
 *
 * NO SCREEN RECORDING EXISTS, so the product is told in focus pushes across real
 * captures — the pin, the field, the button, the code, the number. Every pixel
 * of UI in this reel is the shipped app. Nothing is drawn, mocked or approximated,
 * which is the one rule the brand does not bend on.
 *
 * ⚠️ NOTHING INDICTS THE AUDIENCE. The blame is on a missing network the whole
 * way through, never on the viewer, his gym or his country.
 *
 * WHAT IT REPEATS FROM §10, because consistency is the enterprise tell and
 * novelty is not: the palette, the identical scrim, one linear push per shot
 * with an 8-frame settle, hard cuts with a two-frame shutter, exactly two bone
 * flashes, Alexandria Black at zero tracking, product UI on light grounds.
 *
 * ✅ AUDIO. `reel-explain/audio/final_mix.wav` — two ElevenLabs takes assembled
 * (the script ran past the 1,000-character limit with harakat on it), pauses
 * tightened inside measured silence, ببلاش cut because the engine could not say
 * it, seventeen per-line rides, a carved and sidechained bed, two-pass loudnorm.
 */
export const SparrExplainReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {SHOTS.map((shot) => (
      <Sequence
        key={`s-${shot.from}`}
        from={shot.from}
        durationInFrames={shot.len}
        layout="none"
      >
        <Shot shot={shot} />
      </Sequence>
    ))}

    <Sequence from={BRAND_FROM} durationInFrames={BRAND_LEN} layout="none">
      <BrandPlate len={BRAND_LEN} />
    </Sequence>

    {CARDS.map((card) => (
      <Sequence
        key={`c-${card.from}`}
        from={card.from}
        durationInFrames={card.len}
        layout="none"
      >
        <StepsCard len={card.len} reveal={card.reveal} />
      </Sequence>
    ))}

    {PAGES.map((page) => (
      <Sequence
        key={`p-${page.from}`}
        from={page.from}
        durationInFrames={page.len}
        layout="none"
      >
        <ProductPage page={page} />
      </Sequence>
    ))}

    {STATEMENTS.map((s) => (
      <Sequence
        key={`t-${s.from}`}
        from={s.from}
        durationInFrames={s.len}
        layout="none"
      >
        <StatementPage s={s} len={s.len} />
      </Sequence>
    ))}

    {END_CARD.map((e) => (
      <Sequence
        key={`e-${e.from}`}
        from={e.from}
        durationInFrames={e.len}
        layout="none"
      >
        <EndCard len={e.len} variant={e.variant} />
      </Sequence>
    ))}

    {LINES.map((line) => (
      <Sequence
        key={`l-${line.from}`}
        from={line.from}
        durationInFrames={line.len}
        layout="none"
      >
        <ExplainLine line={line} />
      </Sequence>
    ))}

    <Audio src={staticFile("reel-explain/audio/final_mix.wav")} />

    <Grain />
    {/* ABOVE the grain — a flash is a cut in the light, not an element in the
        scene. Under the grain it renders as a soft white oval. */}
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
      style={{ backgroundColor: C.bone, opacity, mixBlendMode: "screen" }}
    />
  );
};
