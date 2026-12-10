import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { C } from "../SparrTrailer/tokens";
import { FlipHookScene, HOOK_DUR } from "./scenes/FlipHookScene";
import { FlipScene } from "./scenes/FlipScene";
import { StatementScene, STATEMENT_DUR } from "./scenes/StatementScene";
import { FlipCTAScene, FLIP_CTA_DUR } from "./scenes/FlipCTAScene";

//
// SparrFlipReel — reel #4. The app now speaks Arabic, and the reel makes that
// an event instead of an announcement.
//
// Deliberate departure, flagged per the playbook: reels #2 and #3 showed no app
// UI at all, because the launch reel proved UI-first content gets watched and
// forgotten. This one shows the product on purpose — it is a CONVERSION asset,
// not an audience one. The justification is that the Arabic UI is genuinely
// news to a fighter in Amman, and the flip turns a feature into a moment. Judge
// it on saves and profile taps, not on reach.
//
// Scene plan (frames @ 30fps) — plain Series, hard cuts only:
// Hook       46f (1.53s) — "YOUR COACH DOESN'T SHOUT IN ENGLISH."
// Flip 01    82f (2.73s) — the map, turns to Arabic at f30
// Flip 02    62f (2.07s) — Host a Session, turns faster (trick is known)
// Statement  38f (1.27s) — الآن بالعربي / NOW IN ARABIC
// End card   72f (2.40s) — mark, DOWNLOAD SPARR, link in bio
// ─────────────────────────────
// TOTAL: 300f = 10.0s — inside the playbook's 9–10s loop window.

const FLIP_1_DUR = 82;
const FLIP_2_DUR = 62;

export const FLIP_REEL_DURATION = HOOK_DUR + FLIP_1_DUR + FLIP_2_DUR + STATEMENT_DUR + FLIP_CTA_DUR;

export const SparrFlipReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.black }}>
    <Series>
      <Series.Sequence durationInFrames={HOOK_DUR}>
        <FlipHookScene />
      </Series.Sequence>

      {/* The map. Held in English long enough for the viewer to read it as a
          normal product shot, so the turn genuinely surprises. */}
      <Series.Sequence durationInFrames={FLIP_1_DUR}>
        <FlipScene
          index="02"
          front="screens/map.jpg"
          back="screens/map-ar.jpg"
          kickerEn="The fighter map"
          kickerAr="خريطة المقاتلين"
          flipStart={30}
          flipDur={16}
        />
      </Series.Sequence>

      {/* Second turn is quicker and starts sooner — repeating the same beat at
          the same speed is what would make it feel like a gimmick. */}
      <Series.Sequence durationInFrames={FLIP_2_DUR}>
        <FlipScene
          index="03"
          front="screens/host-session-2.jpg"
          back="screens/host-session-ar.jpg"
          kickerEn="Host a session"
          // deliberately NOT "تنظيم نشاط" — that's the sheet's own title and
          // repeating it puts the same two words twice in one frame
          kickerAr="استضف جلسة"
          flipStart={16}
          flipDur={13}
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={STATEMENT_DUR}>
        <StatementScene />
      </Series.Sequence>

      <Series.Sequence durationInFrames={FLIP_CTA_DUR}>
        <FlipCTAScene />
      </Series.Sequence>
    </Series>

    {/* Beat reference only — Mixkit "Trap Electro Vibes", already licensed.
        If Musab posts with IG trending audio, set original audio to 0 in-app. */}
    <Audio src={staticFile("launch-reel-score.mp3")} volume={0.75} />
  </AbsoluteFill>
);
