import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { C } from "../SparrTrailer/tokens";
import { HookScene, HOOK_DUR } from "./scenes/HookScene";
import { CalloutScene, CALLOUT_DUR } from "./scenes/CalloutScene";
import { TagScene, TAG_DUR } from "./scenes/TagScene";
import { TagCTAScene, CTA_DUR } from "./scenes/TagCTAScene";
//
// SparrTagReel — post #3, the audience-building reel.
//
// Strategy note (worth keeping, because it deliberately departs from the
// Content Law in brand_guidelines.md): the launch reel showed the product and
// reached 520 on-target people for 1 save and ~1 follow. UI-first content gets
// watched and forgotten. This one shows no app at all — it's an identity
// statement every fighter recognises, engineered for tags/comments, with the
// product carried by the end card and the profile. Reels build the audience;
// UI content converts it once they're on the profile.
//
// Scene plan (frames @ 30fps) — plain Series, hard cuts only:
// Hook      48f (1.6s) — "EVERY GYM HAS ONE."
// Callout 1 42f (1.4s) — goes 100% on light days
// Callout 2 42f (1.4s) — taps and calls it a slip
// Callout 3 42f (1.4s) — only spars beginners
// Tag       36f (1.2s) — "TAG THEM."
// CTA       78f (2.6s) — line, mark, FOLLOW, app in bio
// ─────────────────────────────
// TOTAL: 288f = 9.6s — short enough to loop twice before the viewer decides.

export const TAG_REEL_DURATION = HOOK_DUR + CALLOUT_DUR * 3 + TAG_DUR + CTA_DUR;

export const SparrTagReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.black }}>
    <Series>
      <Series.Sequence durationInFrames={HOOK_DUR}>
        <HookScene />
      </Series.Sequence>

      <Series.Sequence durationInFrames={CALLOUT_DUR}>
        <CalloutScene index="01" dir={1} kicker="The one who" lines={["Goes 100%", "on light days"]} />
      </Series.Sequence>

      <Series.Sequence durationInFrames={CALLOUT_DUR}>
        <CalloutScene index="02" dir={-1} kicker="The one who" lines={["Taps, then", "calls it a slip"]} />
      </Series.Sequence>

      <Series.Sequence durationInFrames={CALLOUT_DUR}>
        <CalloutScene index="03" dir={1} kicker="The one who" lines={["Only spars", "beginners"]} />
      </Series.Sequence>

      <Series.Sequence durationInFrames={TAG_DUR}>
        <TagScene />
      </Series.Sequence>

      <Series.Sequence durationInFrames={CTA_DUR}>
        <TagCTAScene />
      </Series.Sequence>
    </Series>

    {/* Preview/beat reference only — Mixkit "Trap Electro Vibes", already
        licensed for the launch reel. If Musab posts with IG trending audio,
        set the original audio to 0 in the app. */}
    <Audio src={staticFile("launch-reel-score.mp3")} volume={0.75} />
  </AbsoluteFill>
);
