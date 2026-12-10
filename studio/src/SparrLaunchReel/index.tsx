import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { C } from "../SparrTrailer/tokens";
import { LaunchHookScene } from "./scenes/LaunchHookScene";
import { PainScene } from "./scenes/PainScene";
import { ScreenScene } from "./scenes/ScreenScene";
import { LaunchCTAScene } from "./scenes/LaunchCTAScene";

// v2 — rebuilt per Musab's 5/10 review: new licensed track (Mixkit "Trap
// Electro Vibes", free commercial license, see public/launch-reel-score.mp3),
// hard cuts + punch-zoom/flash instead of soft fade/slide transitions, and a
// full copy pass in the brand's actual brutalist all-caps voice.
//
// Scene durations (frames @ 30fps), plain Series — no transition overlap:
// Hook:            60f (2.0s) — "FIND SOMEONE WHO HITS BACK."
// Pain:            75f (2.5s) — the group-chat problem, named specifically
// Map reveal:      75f (2.5s) — real P2P map (pin genericized, no personal photo)
// Rules/Intensity: 60f (2.0s) — real rule-set + intensity picker screenshot
// Focus:           60f (2.0s) — real focus/discipline picker screenshot
// Schedule:        60f (2.0s) — real duration/schedule/cap-attendance screenshot
// LaunchCTA:      135f (4.5s) — hard line, logo, badges, LINK IN BIO
// ───────────────────────────
// TOTAL: 525f (17.5s @ 30fps)

export const LAUNCH_REEL_DURATION = 525;

export const SparrLaunchReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.black }}>
    <Series>
      <Series.Sequence durationInFrames={60}>
        <LaunchHookScene />
      </Series.Sequence>

      <Series.Sequence durationInFrames={75}>
        <PainScene />
      </Series.Sequence>

      <Series.Sequence durationInFrames={75}>
        <ScreenScene
          screenshot="screens/map.jpg"
          headlineWhite="Every fighter"
          headlineRed="on the map."
          caption="Live. Real-time. Near you."
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={60}>
        <ScreenScene
          screenshot="screens/host-session-3.jpg"
          headlineWhite="Light. Hard."
          headlineRed="Or war."
          caption="You pick the intensity."
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={60}>
        <ScreenScene
          screenshot="screens/host-session-2.jpg"
          headlineWhite="Striking."
          headlineRed="Takedowns."
          caption="Every discipline. Every focus."
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={60}>
        <ScreenScene
          screenshot="screens/host-session-4.jpg"
          headlineWhite="Set it."
          headlineRed="Show up."
          caption="Time. Date. Headcount. Locked."
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={135}>
        <LaunchCTAScene />
      </Series.Sequence>
    </Series>

    <Audio src={staticFile("launch-reel-score.mp3")} volume={0.8} />
  </AbsoluteFill>
);
