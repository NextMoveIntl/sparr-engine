import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { C } from "../SparrTrailer/tokens";
import { StoryHook } from "./scenes/StoryHook";
import { StoryExplain } from "./scenes/StoryExplain";
import { StoryDownload } from "./scenes/StoryDownload";
import { StoryShare } from "./scenes/StoryShare";

// Scene durations (frames @ 30fps)
// StoryHook:     75f  (2.5s)
// StoryExplain: 165f  (5.5s)
// StoryDownload:195f  (6.5s)
// StoryShare:   105f  (3.5s)
// ──────────────────────────
// Sum:          540f
// Transitions: 3 × fade(15f) = 45f overlap
// TOTAL:        495f  (~16.5s)

export const STORY_DURATION = 495;

const fadeT = linearTiming({ durationInFrames: 15 });

export const SparrStory: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.black }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={75}>
        <StoryHook />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={fade()} timing={fadeT} />

      <TransitionSeries.Sequence durationInFrames={165}>
        <StoryExplain />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={fade()} timing={fadeT} />

      <TransitionSeries.Sequence durationInFrames={195}>
        <StoryDownload />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={fade()} timing={fadeT} />

      <TransitionSeries.Sequence durationInFrames={105}>
        <StoryShare />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
