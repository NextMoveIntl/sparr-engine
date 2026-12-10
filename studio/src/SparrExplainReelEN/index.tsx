import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { Grain, Vignette } from "../SparrHowReel/Grain";
import { BrandPlate } from "../SparrExplainReel/BrandPlate";
import { BRAND, CAMS, CARDS, END_CARD, EN_REEL_DURATION, FLASHES, LINES, SHOTS, STATEMENTS } from "./edl";
import { Shot } from "./Shot";
import { CamPage } from "./CamPage";
import { BurnLine, Captions, StatementPage } from "./Type";
import { EndCard, StepsCard } from "./Cards";

export { EN_REEL_DURATION };

/**
 * SparrExplainReelEN — the English explainer, 110.5s. The whole app in four steps and a
 * fifth that isn't in the app: map → host → the five nearest invited → scan in → your
 * record → Find Fighters → send it. #13's structure (open loop that is also the table of
 * contents), with two things #13 never had: a moving camera over the real UI (eased
 * zooms between crops, a tap on the frame the voice says the verb, a scan line across
 * the QR) and word-synced captions for the sound-off majority.
 *
 * Product on bone, footage on ink, hard cuts with a two-frame shutter, exactly two bone
 * flashes. No line indicts the viewer — the blame is on the missing introduction.
 */
export const SparrExplainReelEN: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {SHOTS.map((s) => (
      <Sequence key={`s${s.from}`} from={s.from} durationInFrames={s.len} layout="none">
        <Shot shot={s} />
      </Sequence>
    ))}
    <Sequence from={BRAND.from} durationInFrames={BRAND.len} layout="none">
      <BrandPlate len={BRAND.len} />
    </Sequence>
    {CARDS.map((c) => (
      <Sequence key={`c${c.from}`} from={c.from} durationInFrames={c.len} layout="none">
        <StepsCard len={c.len} reveal={c.reveal} />
      </Sequence>
    ))}
    {CAMS.map((c) => (
      <Sequence key={`p${c.from}`} from={c.from} durationInFrames={c.len} layout="none">
        <CamPage cam={c} />
      </Sequence>
    ))}
    {STATEMENTS.map((s) => (
      <Sequence key={`t${s.from}`} from={s.from} durationInFrames={s.len} layout="none">
        <StatementPage s={s} />
      </Sequence>
    ))}
    {END_CARD.map((e) => (
      <Sequence key={`e${e.from}`} from={e.from} durationInFrames={e.len} layout="none">
        <EndCard len={e.len} variant={e.variant} />
      </Sequence>
    ))}
    {LINES.map((l) => (
      <Sequence key={`l${l.from}`} from={l.from} durationInFrames={l.len} layout="none">
        <BurnLine line={l} />
      </Sequence>
    ))}
    <Captions />
    <Audio src={staticFile("reel-en/audio/final_mix.wav")} />
    <Grain />
    <BoneFlash />
  </AbsoluteFill>
);

const BoneFlash: React.FC = () => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const f of FLASHES) {
    if (frame >= f.at && frame < f.at + f.hold) o = 1;
    else if (frame >= f.at + f.hold && frame < f.at + f.hold + f.fall) o = Math.max(o, 0.55 * (1 - (frame - f.at - f.hold) / f.fall) ** 2);
  }
  if (o <= 0.001) return null;
  return <AbsoluteFill style={{ backgroundColor: C.bone, opacity: o, mixBlendMode: "screen" }} />;
};

/** Reels-tab cover: the hook frame, the hook line, composed for the centre-square crop. */
export const SparrExplainENCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <OffthreadVideo src={staticFile("reel-en/clips/01_hook.mp4")} startFrom={60} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.04)" }} />
    <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.45)} 45%, ${C.ia(0.15)} 70%, transparent 100%)` }} />
    <Vignette />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: 120 }}>
      <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 34, letterSpacing: 6, color: C.steel, marginBottom: 20 }}>HOW SPARR WORKS</div>
      <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 132, lineHeight: 1.0, letterSpacing: -4, color: C.bone, textAlign: "center", textShadow: `0 6px 40px ${C.ia(0.8)}` }}>
        THE SAME<br />
        <span style={{ color: C.red }}>FOUR</span> GUYS?
      </div>
      <div style={{ width: 200, height: 5, backgroundColor: C.red, marginTop: 34 }} />
    </AbsoluteFill>
    <Grain />
  </AbsoluteFill>
);
