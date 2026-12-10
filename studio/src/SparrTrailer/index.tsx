import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { HookScene } from "./scenes/HookScene";
import { PainScene } from "./scenes/PainScene";
import { RevealScene } from "./scenes/RevealScene";
import { JoinScene } from "./scenes/JoinScene";
import { HostScene } from "./scenes/HostScene";
import { CTAScene } from "./scenes/CTAScene";

// Scene durations (frames @ 30fps)
// HookScene:   90f  (3.0s)
// PainScene:  150f  (5.0s)
// RevealScene: 180f  (6.0s)
// JoinScene:  150f  (5.0s)
// HostScene:  150f  (5.0s)
// CTAScene:   420f  (14.0s)
// ─────────────────────────
// Sum:        1140f
// Transitions: 5 × (fade=15, slide=20) = 15+15+20+20+15 = 85f overlap
// TOTAL:      1055f  (~35.2s)

export const TRAILER_DURATION = 1055;

const fadeT = linearTiming({ durationInFrames: 15 });
const slideT = linearTiming({ durationInFrames: 20 });

export const SparrTrailer: React.FC = () => (
  <AbsoluteFill>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={90}>
        <HookScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={fade()} timing={fadeT} />

      <TransitionSeries.Sequence durationInFrames={150}>
        <PainScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={fade()} timing={fadeT} />

      <TransitionSeries.Sequence durationInFrames={180}>
        <RevealScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={slideT}
      />

      <TransitionSeries.Sequence durationInFrames={150}>
        <JoinScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={slideT}
      />

      <TransitionSeries.Sequence durationInFrames={150}>
        <HostScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={fade()} timing={fadeT} />

      <TransitionSeries.Sequence durationInFrames={420}>
        <CTAScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
