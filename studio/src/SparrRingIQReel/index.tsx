import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import {
  CAPS,
  CHIPS,
  FLASHES,
  MOST,
  PHONE,
  POPS,
  RING_IQ_DURATION,
  SHOTS,
  SIL_A,
  SIL_B,
  SPARR,
  TITLE,
} from "./edl";
import {
  Caption,
  Chips,
  Meter,
  MostCard,
  PhoneScene,
  PopWord,
  ReadHUD,
  RShot,
  SilA,
  SilB,
  SparrCard,
  TitleCard,
} from "./parts";

export { RING_IQ_DURATION };

/**
 * SparrRingIQReel — 60.0s, 1080×1920, Musab's Jordanian script, no music.
 *
 * "The best boxer in the world had one thing" — and the reel never says who.
 * The fighter is a solid silhouette with a red ؟ on his head, on frame 0 and on
 * the last frame, so the loop closes on the question and the answer lives in
 * the comments. That is the engineering: an open loop the viewer can close in
 * one word, a second ask (send it to someone who thinks he understands boxing)
 * that names a person the viewer already has in mind, and a teaching spine a
 * fighter can repeat tomorrow — Ring IQ is built, one different partner at a
 * time, and stalls when the partners stop changing.
 *
 * Sound is the second voice. No music; every effect is synthesised to its
 * frame (sfx.py): the bell on frame 0, the scan and lock, time stopping on
 * "before he does it", three hits for attack / counter / move — and then
 * NOTHING under "and when to stay calm" but one heartbeat. The rewind before
 * each repeat of the same shot. The triple bell on "more rounds".
 *
 * House system kept on purpose so it sits in the row with the other reels:
 * the Visual System palette, Alexandria Black, bottom-right lines with the red
 * hairline, the identical scrim, linear push per shot, two bone flashes, grain
 * on top, graphite end-card ground and the wordmark.
 *
 * App UI appears once, for three seconds, where the voice names Sparr — the
 * map and Find Fighters, privacy-masked captures. Content first, product as
 * the consequence.
 */
export const SparrRingIQReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {/* VO (tightened) + synthesised SFX, mixed and loudness-normalised in sfx.py */}
    <Audio src={staticFile("reel-ringiq/mix.wav")} />

    <Sequence from={SIL_A.from} durationInFrames={SIL_A.len} layout="none">
      <SilA len={SIL_A.len} />
    </Sequence>
    <Sequence from={TITLE.from} durationInFrames={TITLE.len} layout="none">
      <TitleCard len={TITLE.len} />
    </Sequence>

    {SHOTS.map((shot, i) => (
      <Sequence key={`${shot.src}-${shot.from}-${i}`} from={shot.from} durationInFrames={shot.len} layout="none">
        <RShot shot={shot} />
        {shot.src === "read" ? <ReadHUD /> : null}
      </Sequence>
    ))}

    <Sequence from={MOST.from} durationInFrames={MOST.len} layout="none">
      <MostCard len={MOST.len} />
    </Sequence>
    <Sequence from={SPARR.from} durationInFrames={SPARR.len} layout="none">
      <SparrCard len={SPARR.len} />
    </Sequence>
    <Sequence from={PHONE.from} durationInFrames={PHONE.len} layout="none">
      <PhoneScene len={PHONE.len} swap={PHONE.swap} />
    </Sequence>
    <Sequence from={SIL_B.from} durationInFrames={SIL_B.len} layout="none">
      <SilB len={SIL_B.len} />
    </Sequence>

    <Meter />

    <Sequence from={CHIPS.from} durationInFrames={CHIPS.len} layout="none">
      <Chips />
    </Sequence>
    {POPS.map((p) => (
      <Sequence key={p.from} from={p.from} durationInFrames={p.len} layout="none">
        <PopWord pop={p} />
      </Sequence>
    ))}
    {CAPS.map((c) => (
      <Sequence key={c.from} from={c.from} durationInFrames={c.len} layout="none">
        <Caption cap={c} />
      </Sequence>
    ))}

    <Grain />
    <BoneFlash />
  </AbsoluteFill>
);

const BoneFlash: React.FC = () => {
  const frame = useCurrentFrame();
  let opacity = 0;
  for (const f of FLASHES) {
    if (frame >= f.at && frame < f.at + f.hold) opacity = 1;
    else if (frame >= f.at + f.hold && frame < f.at + f.hold + f.fall) {
      const t = (frame - (f.at + f.hold)) / f.fall;
      opacity = Math.max(opacity, 0.55 * (1 - t) ** 2);
    }
  }
  if (opacity <= 0.001) return null;
  return <AbsoluteFill style={{ backgroundColor: C.bone, opacity, pointerEvents: "none" }} />;
};
