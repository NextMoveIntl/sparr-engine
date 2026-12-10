import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import { Shot } from "../SparrPartnerReel/Shot";
import { ArabicLine } from "../SparrPartnerReel/ArabicLine";
import { Grain } from "../SparrStory/Grain";
import {
  ALONE_AT,
  ALONE_REEL_DURATION,
  END_CARD_FROM,
  END_CARD_LEN,
  FLASHES,
  GRAPHICS,
  HOOK_LEN,
  LINES,
  SHOTS,
} from "./edl";
import { HookCard } from "./Hook";
import { Network } from "./Network";
import { EndCard } from "./EndCard";

export { ALONE_REEL_DURATION };

/**
 * SparrAloneReel — 54.7s, 1080x1920, Jordanian VO, no app UI.
 *
 * Reel #15, the SEND reel. The argument: Sparr is useless scattered and gets
 * better the closer its users are, so the viewer is how it grows around him —
 * and the ask ("don't download it alone") is in the first two words.
 *
 * WHAT IT REPEATS FROM THE REFERENCE BUILD (§10): the palette, the identical
 * scrim, one linear push per shot with an 8-frame settle, hard cuts with a
 * two-frame shutter, exactly two bone flashes, Alexandria Black at zero tracking.
 *
 * WHAT IS NEW, and there is exactly one thing (§11): the network — a thousand
 * dots used four times as one idea (see Network.tsx).
 */
export const SparrAloneReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/* Pre-mixed: the v2 read, ridden before the bed, bed sidechained, VO 0.2s in. */}
    <Audio src={staticFile("reel-alone/mix.wav")} />

    <Sequence from={0} durationInFrames={HOOK_LEN} layout="none">
      <HookCard aloneAt={ALONE_AT} />
    </Sequence>

    {SHOTS.map((shot) => (
      <Sequence key={`${shot.src}-${shot.from}`} from={shot.from} durationInFrames={shot.len} layout="none">
        <Shot shot={shot} dir="reel-alone" />
      </Sequence>
    ))}

    {GRAPHICS.map((g) => (
      <Sequence key={g.from} from={g.from} durationInFrames={g.len} layout="none">
        <Network mode={g.mode} len={g.len} />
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
    {/* ABOVE the grain — a flash is a cut in the light, not an element in the scene. */}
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
  return <AbsoluteFill style={{ backgroundColor: C.bone, opacity, pointerEvents: "none" }} />;
};
