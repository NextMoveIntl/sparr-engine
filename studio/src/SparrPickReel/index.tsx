import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { C } from "../SparrTrailer/tokens";
import { PickHookScene, PICK_HOOK_DUR } from "./scenes/PickHookScene";
import { FighterCardScene, CARD_DUR } from "./scenes/FighterCardScene";
import { PickAskScene, ASK_DUR } from "./scenes/PickAskScene";
import { TagCTAScene, CTA_DUR } from "../SparrTagReel/scenes/TagCTAScene";

//
// SparrPickReel — reel #3, "PICK YOUR FIGHTER".
//
// Shows no app UI at all. That is a deliberate departure from the Content Law
// in brand_guidelines.md, not an oversight — see Sparr Reel Playbook §1. Reels
// build the audience, UI content converts it once they're on the profile.
//
// Why this reel exists, specifically (numbers as of 2026-08-13):
// Reel #2 (SparrTagReel) was a clean unboosted post and maxed out the comment
// lever — 8.2% of reach commented, 58% watch-through. It still only reached
// 159 people, because the account has 25 followers and comments mostly recycle
// the same audience. The one mechanism that escapes a follower ceiling is the
// share, specifically a story reshare, which puts the reel in front of somebody
// else's followers. Tag-bait points at a third party; this one points at the
// viewer. People reshare what says something about them.
//
// The design rule that makes that work: every archetype gets a maxed stat and
// an empty one — a flex and a flaw. Reel #2 could be pure callout because you
// were tagging someone else. Nobody reshares a video that only insults them,
// so each card has to be claimable.
//
// Scene plan (frames @ 30fps) — plain Series, hard cuts only:
// Hook    42f (1.4s) — "PICK YOUR FIGHTER."
// Card 01 48f (1.6s) — THE PRESSURE
// Card 02 48f (1.6s) — THE GHOST
// Card 03 48f (1.6s) — THE ANIMAL
// Ask     36f (1.2s) — "WHICH ONE ARE YOU?" + cycling 01/02/03 selector
// CTA     78f (2.6s) — shared end card, FOLLOW primary
// ─────────────────────────────
// TOTAL: 300f = 10.0s
//
// The end card is SparrTagReel's TagCTAScene, imported unchanged. Consistent
// end cards across reels are a brand signature, and the playbook says not to
// rewrite the shared layer.

export const PICK_REEL_DURATION = PICK_HOOK_DUR + CARD_DUR * 3 + ASK_DUR + CTA_DUR;

export const SparrPickReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.black }}>
    <Series>
      <Series.Sequence durationInFrames={PICK_HOOK_DUR}>
        <PickHookScene />
      </Series.Sequence>

      <Series.Sequence durationInFrames={CARD_DUR}>
        <FighterCardScene
          index="01"
          dir={1}
          name="The pressure"
          verdict="Never takes a step back"
          hot={{ label: "Forward", value: 0.96, display: 96 }}
          cold={{ label: "Defense", value: 0.12, display: 12 }}
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={CARD_DUR}>
        <FighterCardScene
          index="02"
          dir={-1}
          name="The ghost"
          verdict="Impossible to hit. Never hits."
          hot={{ label: "Evasion", value: 0.94, display: 94 }}
          cold={{ label: "Output", value: 0.15, display: 15 }}
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={CARD_DUR}>
        <FighterCardScene
          index="03"
          dir={1}
          name="The animal"
          verdict="No such thing as light"
          hot={{ label: "Pace", value: 0.99, display: 99 }}
          cold={{ label: "Control", value: 0.08, display: 8 }}
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={ASK_DUR}>
        <PickAskScene />
      </Series.Sequence>

      <Series.Sequence durationInFrames={CTA_DUR}>
        <TagCTAScene />
      </Series.Sequence>
    </Series>

    {/* Preview/beat reference only — Mixkit "Trap Electro Vibes", already
        licensed. If Musab posts with IG trending audio, set the original
        audio to 0 in the app. */}
    <Audio src={staticFile("launch-reel-score.mp3")} volume={0.75} />
  </AbsoluteFill>
);
