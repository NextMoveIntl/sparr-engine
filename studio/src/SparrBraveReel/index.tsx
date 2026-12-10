import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import { Shot } from "../SparrPartnerReel/Shot";
import { ArabicLine } from "../SparrPartnerReel/ArabicLine";
import { Grain } from "../SparrHowReel/Grain";
import { END_CARD_FROM, END_CARD_LEN, FLASHES, LINES, PAGES, REEL_DURATION, SHOTS } from "./edl";
import { ProductPage } from "./ProductPage";
import { EndCard } from "./EndCard";

export { REEL_DURATION as BRAVE_REEL_DURATION };

/**
 * SparrBraveReel — 15.0s, 1080x1920. Reel #9, 2026-09-02.
 *
 * The reel announcing Brave Boxing Academy as the first gym live on Sparr,
 * posted as an Instagram Collab so it lands on both grids.
 *
 * WHAT IT REUSES, ON PURPOSE: SparrPartnerReel's Shot (motion contract, scrim
 * stack, shutter), its ArabicLine (type model, right-to-left wipe, red
 * hairline), its tokens, and SparrHowReel's Grain. Almost nothing here is new
 * code, and that is the point — the thing that reads as "a company with a
 * design department" is the fourth reel obeying the same rules as the first,
 * not a new idea per post.
 *
 * WHAT IS NEW: two marks on one end card, and a light second act. Notes on both
 * are in EndCard.tsx and ProductPage.tsx.
 *
 * MUSIC ONLY, NO VOICE-OVER — and that is a decision, not a gap. Reels #7 and
 * #8 both carry an Arabic VO, and both needed Musab to run the tagged script
 * through ElevenLabs by hand because the free Edge voice was rejected on
 * prosody. A partner announcement should not sit in a queue behind a favour, so
 * this one is built to work silently: the burned Arabic carries the sentence and
 * the bed carries the cuts. A tagged VO script ships beside the delivery if he
 * ever wants to add one — it drops in without re-cutting a frame.
 *
 * Grain is SparrHowReel's, not SparrStory's. SparrStory/Grain bundles a
 * 55%-black vignette with the noise, which is right for a reel whose every frame
 * is dark and wrong for the two bone pages in act 2 — over a light ground it
 * turns the paper grey at the edges.
 */
export const SparrBraveReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Audio src={staticFile("reel-brave/mix.wav")} />

    {SHOTS.map((shot) => (
      <Sequence key={shot.src} from={shot.from} durationInFrames={shot.len} layout="none">
        <Shot shot={shot} dir="reel-brave" />
      </Sequence>
    ))}

    {PAGES.map((page) => (
      <Sequence key={page.src} from={page.from} durationInFrames={page.len} layout="none">
        <ProductPage page={page} />
      </Sequence>
    ))}

    <Sequence from={END_CARD_FROM} durationInFrames={END_CARD_LEN} layout="none">
      <EndCard />
    </Sequence>

    {LINES.map((line) => (
      <Sequence key={line.from} from={line.from} durationInFrames={line.len} layout="none">
        <ArabicLine line={line} />
      </Sequence>
    ))}

    <Grain />
    {/*
      ABOVE the grain, deliberately — a flash is a cut in the light, not an
      element in the scene, so nothing sits on top of it.
    */}
    <BoneFlash />
  </AbsoluteFill>
);

/** Bone entering as a beat rather than as a ground. Two, never three. */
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
  return <AbsoluteFill style={{ backgroundColor: C.bone, opacity, pointerEvents: "none" }} />;
};
