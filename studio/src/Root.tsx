import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { SparrTrailer, TRAILER_DURATION } from "./SparrTrailer";
import { SparrStory, STORY_DURATION } from "./SparrStory";
import { SparrLaunchReel, LAUNCH_REEL_DURATION } from "./SparrLaunchReel";
import { SparrTagReel, TAG_REEL_DURATION } from "./SparrTagReel";
import { SparrPickReel, PICK_REEL_DURATION } from "./SparrPickReel";
import { SparrFlipReel, FLIP_REEL_DURATION } from "./SparrFlipReel";
import { SparrPartnerReel, PARTNER_REEL_DURATION } from "./SparrPartnerReel";
import { SparrBraveReel, BRAVE_REEL_DURATION } from "./SparrBraveReel";
import { SparrBraveCover } from "./SparrBraveReel/Cover";
import { BraveHighlightCover } from "./SparrBraveReel/HighlightCover";
import { BraveStory, BRAVE_STORY_DURATION } from "./SparrBraveReel/Story";
import { SparrPartnerCover } from "./SparrPartnerReel/Cover";
import { SparrHowReel, HOW_REEL_DURATION } from "./SparrHowReel";
import { SparrCityReel, CITY_REEL_DURATION } from "./SparrCityReel";
import { SparrCityCover } from "./SparrCityReel/Cover";
import { SparrSchoolsReel, SCHOOLS_REEL_DURATION } from "./SparrSchoolsReel";
import { SparrSchoolsCover } from "./SparrSchoolsReel/Cover";
import { SparrFootReel, FOOT_REEL_DURATION } from "./SparrFootReel";
import { SparrExplainReel, EXPLAIN_REEL_DURATION } from "./SparrExplainReel";
import { SparrPinReel, PIN_REEL_DURATION } from "./SparrPinReel";
import { SparrPinCover } from "./SparrPinReel/Cover";
import { SparrRingIQReel, RING_IQ_DURATION } from "./SparrRingIQReel";
import { SparrFighter3DReel, DURATION as FIGHTER3D_DURATION } from "./SparrFighter3DReel";
import { SparrStancesReel, SparrStancesCover, DURATION as STANCES_DURATION } from "./SparrStancesReel";
import { SparrGlovesReel, SparrGlovesCover, DURATION as GLOVES_DURATION } from "./SparrGlovesReel";
import { SparrNearReel, SparrNearCover, DURATION as NEAR_DURATION } from "./SparrNearReel";
import { SparrReachReel, DURATION as REACH_DURATION } from "./SparrReachReel";
import { SparrWaitReel, SparrWaitCover, DURATION as WAIT_DURATION } from "./SparrWaitReel";
import { SparrFiveReel, SparrFiveCover, DURATION as FIVE_DURATION } from "./SparrFiveReel";
import { SparrDetailsReel, SparrDetailsCover, DURATION as DETAILS_DURATION } from "./SparrDetailsReel";
import { SparrSouthpawReel, SparrSouthpawCover, DURATION as SOUTHPAW_DURATION } from "./SparrSouthpawReel";
import { SparrRememberReel, SparrRememberCover, DURATION as REMEMBER_DURATION } from "./SparrRememberReel";
import { SparrProAmReel, SparrProAmCover, DURATION as PROAM_DURATION } from "./SparrProAmReel";
import { SparrFootworkReel, SparrFootworkCover, DURATION as FOOTWORK_DURATION } from "./SparrFootworkReel";
import { SparrLightReel, SparrLightCover, DURATION as LIGHT_DURATION } from "./SparrLightReel";
import { SparrPressReel, SparrPressCover, DURATION as PRESS_DURATION } from "./SparrPressReel";
import { SparrCounterReel, SparrCounterCover, DURATION as COUNTER_DURATION } from "./SparrCounterReel";
import { SparrBagReel, SparrBagCover, DURATION as BAG_DURATION } from "./SparrBagReel";
import { SparrRangeReel, SparrRangeCover, DURATION as RANGE_DURATION } from "./SparrRangeReel";
import { SparrReadReel, SparrReadCover, DURATION as READ_DURATION } from "./SparrReadReel";
import { SparrBestReel, SparrBestCover, DURATION as BEST_DURATION } from "./SparrBestReel";
import { SparrJabReel, SparrJabCover, DURATION as JAB_DURATION } from "./SparrJabReel";
import { SparrFastReel, SparrFastCover, DURATION as FAST_DURATION } from "./SparrFastReel";
import { SparrKickReel, SparrKickCover, DURATION as KICK_DURATION } from "./SparrKickReel";
import { SparrLevelReel, SparrLevelCover, DURATION as LEVEL_DURATION } from "./SparrLevelReel";
import { SparrHeavyReel, SparrHeavyCover, DURATION as HEAVY_DURATION } from "./SparrHeavyReel";
import { SparrFeintReel, SparrFeintCover, DURATION as FEINT_DURATION } from "./SparrFeintReel";
import { SparrRopeReel, SparrRopeCover, DURATION as ROPE_DURATION } from "./SparrRopeReel";
import { SparrNightReel, SparrNightCover, DURATION as NIGHT_DURATION } from "./SparrNightReel";
import { SparrRingIQCover } from "./SparrRingIQReel/Cover";
import {
  SparrFightersReel,
  FIGHTERS_REEL_DURATION,
} from "./SparrFightersReel";
import { SparrFightersCover } from "./SparrFightersReel/Cover";
import { SparrExplainCover } from "./SparrExplainReel/Cover";
import { SparrSolutionReel, SOLUTION_REEL_DURATION, SparrSolutionOverlay, OVERLAY_LENS } from "./SparrSolutionReel";
import { SparrExplainReelEN, SparrExplainENCover, EN_REEL_DURATION } from "./SparrExplainReelEN";
import { SparrAloneReel, ALONE_REEL_DURATION } from "./SparrAloneReel";
import { SparrRankReel, RANK_REEL_DURATION } from "./SparrRankReel";
import { SparrRankCover } from "./SparrRankReel/EndCard";
import { SparrAloneCover } from "./SparrAloneReel/Cover";
import { SparrFootCover } from "./SparrFootReel/Cover";
import { SparrHowCover } from "./SparrHowReel/Cover";
import { SparrV3Reel, SparrV3Cover, V3_REEL_DURATION } from "./SparrV3Reel";
import { SparrPost, defaultPostProps, POST_W, POST_H } from "./SparrPost";
import { SparrTheme, defaultThemeProps, THEME_W, FEED_H, STORY_H } from "./SparrTheme";
import { SparrGuardReel, SparrGuardCover, DURATION as GUARD_DURATION } from "./SparrGuardReel";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Reel #16, 2026-09-17 — "٣ خبرات، ٥٠ مرة". The top-3 ranking reel:
        sparring is first because it is the only training that hands you
        information you did not already have, and that stops the moment the
        people stop changing. Thirteen fresh masters; the one repeated shot is
        the argument, not a shortage. Its first script was killed for inventing
        a word ("الغرفة") no fighter says — see the note in index.tsx.
        ⚠️ SILENT until Musab's ElevenLabs take lands; every `from` in edl.ts is
        an estimate of the read and gets re-derived from its RMS envelope. */}
    <Composition
      id="SparrRankReel"
      component={SparrRankReel}
      durationInFrames={RANK_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrRankCover"
      component={SparrRankCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Reel #9, 2026-09-02 — the Brave Boxing Academy collab. AUDIENCE content
        posted as an Instagram Collab, so every frame lands on the gym's grid
        too; judge it on follows-per-post, and on whether a second gym asks.
        Its three companions ship with it: the Reels-tab cover, the Story that
        goes into the GYMS highlight, and that highlight's own circular cover. */}
    <Composition
      id="SparrBraveReel"
      component={SparrBraveReel}
      durationInFrames={BRAVE_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrBraveCover"
      component={SparrBraveCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BraveStory"
      component={BraveStory}
      durationInFrames={BRAVE_STORY_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Highlight covers render square and get cropped to a circle by Instagram
        — everything that matters lives inside the inscribed circle. */}
    <Composition
      id="BraveHighlightCover"
      component={BraveHighlightCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1080}
    />
    {/* Reel #11 — the schools of boxing, ranked. The first GRAPHIC act in a Sparr
        reel: a tier board that runs right-to-left because the reel is in Arabic,
        with the empty row on screen from the first frame so the viewer stays for
        what goes in it. AUDIENCE content, no app UI. The spine is that Cuba has
        Jordan's population; the four schools between the hook and the payoff
        descend from total system to one man, so the order is load-bearing.
        Timing in edl.ts is an ESTIMATE until the voice-over lands. */}
    <Composition
      id="SparrSchoolsReel"
      component={SparrSchoolsReel}
      durationInFrames={SCHOOLS_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Retrofit cover, 2026-09-10 — reel #11 shipped without one. */}
    <Composition
      id="SparrSchoolsCover"
      component={SparrSchoolsCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Reel #13, 2026-09-12 — THE EXPLAINER. 80.0s, the longest Sparr film by
        more than double, and the length is the brief: "actually explain the damn
        app not just wierd hints". CONVERSION content — link taps, saves and
        sends, never follows. The product is told in focus pushes across real
        captures because no screen recording exists; every UI pixel is the
        shipped app. One new device, the steps card, which plants a fourth empty
        row at 0:10 and fills it in at 0:44. Cut to a 77.30s read assembled from
        two ElevenLabs takes. */}
    {/* Reel #14, 2026-09-13. "سبار مش تطبيق ملاكمة" — the question that died
        in 1993, and the person it left behind. Fourteen fresh licensed masters,
        the first gi, throw, guard and head kick this account has ever shown.
        One new device: the arts card. */}
    {/* Reel #15, 2026-09-15. "لا تنزّل سبار لحالك" — the send reel. The ask is
        in the hook; one new device, a thousand dots used four times. */}
    <Composition
      id="SparrAloneReel"
      component={SparrAloneReel}
      durationInFrames={ALONE_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrAloneCover"
      component={SparrAloneCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrFightersReel"
      component={SparrFightersReel}
      durationInFrames={FIGHTERS_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrFightersCover"
      component={SparrFightersCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrExplainReel"
      component={SparrExplainReel}
      durationInFrames={EXPLAIN_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Pin your gym on the map — the self-serve /apply reel, 2026-09-27. */}
    <Composition
      id="SparrPinReel"
      component={SparrPinReel}
      durationInFrames={PIN_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Ring IQ reel — the unnamed fighter, 2026-10-02. */}
    <Composition id="SparrRingIQReel" component={SparrRingIQReel} durationInFrames={RING_IQ_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrStancesCover" component={SparrStancesCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrStancesReel" component={SparrStancesReel} durationInFrames={STANCES_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrGlovesReel" component={SparrGlovesReel} durationInFrames={GLOVES_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrGlovesCover" component={SparrGlovesCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrNearReel" component={SparrNearReel} durationInFrames={NEAR_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrNearCover" component={SparrNearCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrFiveCover" component={SparrFiveCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrReachReel" component={SparrReachReel} durationInFrames={REACH_DURATION} fps={30} width={1080} height={1920} />
    {/* «مين رح يبدأ؟» — the waiting-room reel, 2026-10-29. */}
    <Composition id="SparrWaitReel" component={SparrWaitReel} durationInFrames={WAIT_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrWaitCover" component={SparrWaitCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrFiveReel" component={SparrFiveReel} durationInFrames={FIVE_DURATION} fps={30} width={1080} height={1920} />
    {/* «خمس تفاصيل» — five details nobody taught you, 2026-11-02. */}
    <Composition id="SparrDetailsReel" component={SparrDetailsReel} durationInFrames={DETAILS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrDetailsCover" component={SparrDetailsCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrSouthpawReel" component={SparrSouthpawReel} durationInFrames={SOUTHPAW_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrSouthpawCover" component={SparrSouthpawCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrRememberReel" component={SparrRememberReel} durationInFrames={REMEMBER_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrRememberCover" component={SparrRememberCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrProAmReel" component={SparrProAmReel} durationInFrames={PROAM_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrProAmCover" component={SparrProAmCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrFootworkReel" component={SparrFootworkReel} durationInFrames={FOOTWORK_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrFootworkCover" component={SparrFootworkCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrLightReel" component={SparrLightReel} durationInFrames={LIGHT_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrLightCover" component={SparrLightCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrPressReel" component={SparrPressReel} durationInFrames={PRESS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrPressCover" component={SparrPressCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrCounterReel" component={SparrCounterReel} durationInFrames={COUNTER_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrCounterCover" component={SparrCounterCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrBagReel" component={SparrBagReel} durationInFrames={BAG_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrBagCover" component={SparrBagCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrRangeReel" component={SparrRangeReel} durationInFrames={RANGE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrRangeCover" component={SparrRangeCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrReadReel" component={SparrReadReel} durationInFrames={READ_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrReadCover" component={SparrReadCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrBestReel" component={SparrBestReel} durationInFrames={BEST_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrBestCover" component={SparrBestCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrJabReel" component={SparrJabReel} durationInFrames={JAB_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrJabCover" component={SparrJabCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrFastReel" component={SparrFastReel} durationInFrames={FAST_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrFastCover" component={SparrFastCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrKickReel" component={SparrKickReel} durationInFrames={KICK_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrKickCover" component={SparrKickCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrLevelReel" component={SparrLevelReel} durationInFrames={LEVEL_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrLevelCover" component={SparrLevelCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrHeavyReel" component={SparrHeavyReel} durationInFrames={HEAVY_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrHeavyCover" component={SparrHeavyCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrFeintReel" component={SparrFeintReel} durationInFrames={FEINT_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrFeintCover" component={SparrFeintCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrRopeReel" component={SparrRopeReel} durationInFrames={ROPE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrRopeCover" component={SparrRopeCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrNightReel" component={SparrNightReel} durationInFrames={NIGHT_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrNightCover" component={SparrNightCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrFighter3DReel" component={SparrFighter3DReel} durationInFrames={FIGHTER3D_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrRingIQCover" component={SparrRingIQCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrPinCover" component={SparrPinCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    {/* Fighter-to-camera reel, 2026-09-25 — "لقيت حل لمشكلتك". */}
    <Composition
      id="SparrSolutionReel"
      component={SparrSolutionReel}
      durationInFrames={SOLUTION_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrSolutionOverlay1"
      component={SparrSolutionOverlay}
      durationInFrames={OVERLAY_LENS[0]}
      defaultProps={{ shot: 0, green: false }}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrSolutionOverlay1Green"
      component={SparrSolutionOverlay}
      durationInFrames={OVERLAY_LENS[0]}
      defaultProps={{ shot: 0, green: true }}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrSolutionOverlay2"
      component={SparrSolutionOverlay}
      durationInFrames={OVERLAY_LENS[1]}
      defaultProps={{ shot: 1, green: false }}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrSolutionOverlay2Green"
      component={SparrSolutionOverlay}
      durationInFrames={OVERLAY_LENS[1]}
      defaultProps={{ shot: 1, green: true }}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrSolutionOverlay3"
      component={SparrSolutionOverlay}
      durationInFrames={OVERLAY_LENS[2]}
      defaultProps={{ shot: 2, green: false }}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrSolutionOverlay3Green"
      component={SparrSolutionOverlay}
      durationInFrames={OVERLAY_LENS[2]}
      defaultProps={{ shot: 2, green: true }}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* English explainer, 2026-09-22 — Find Fighters + the five-nearest invite. */}
    <Composition
      id="SparrExplainReelEN"
      component={SparrExplainReelEN}
      durationInFrames={EN_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrExplainENCover"
      component={SparrExplainENCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrExplainCover"
      component={SparrExplainCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Reel #12 cover, 2026-09-10 — the footwork reel. Cover exists before the
        picture does, deliberately: the reel is blocked on a voice-over and the
        cover is the one deliverable that does not depend on the read. */}
    {/* Reel #12, 2026-09-10 — footwork. The first reel built to the content-first
        test on purpose: the hook is a fact from outside the product (every skill
        has a machine except one) and Sparr arrives as the conclusion. AUDIENCE
        content, no app UI. Cut to a 36.13s delivered read. */}
    <Composition
      id="SparrFootReel"
      component={SparrFootReel}
      durationInFrames={FOOT_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrFootCover"
      component={SparrFootCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Reel #10, 2026-09-08 — "you have been memorising, not improving".
        AUDIENCE content: no app UI anywhere, MSA burned type, and the first
        frame of Amman ever put in a Sparr film. Timing in edl.ts is an ESTIMATE
        until the voice-over lands; cut the picture to the read, not the
        reverse. */}
    <Composition
      id="SparrCityReel"
      component={SparrCityReel}
      durationInFrames={CITY_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrCityCover"
      component={SparrCityCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Arabic VO reel, 2026-08-28. Cover is a separate still — reels are off the
        main grid for good, but the Reels tab is itself a grid and crops to square. */}
    <Composition
      id="SparrPartnerReel"
      component={SparrPartnerReel}
      durationInFrames={PARTNER_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrPartnerCover"
      component={SparrPartnerCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Reel #8, 2026-08-28 — the product loop as a sketch. CONVERSION content:
        it shows the app on purpose, so judge it on link taps and saves, not on
        follows. See SparrHowReel/edl.ts for why that is not the launch reel's
        mistake repeated. */}
    {/* Reel, 2026-10-04 — "we rebuilt Sparr". CONVERSION: gets people to update
        and open 3.0. Before/after reveal, five numbered changes, SFX only. */}
    <Composition
      id="SparrV3Reel"
      component={SparrV3Reel}
      durationInFrames={V3_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrV3Cover"
      component={SparrV3Cover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrHowReel"
      component={SparrHowReel}
      durationInFrames={HOW_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrHowCover"
      component={SparrHowCover}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrFlipReel"
      component={SparrFlipReel}
      durationInFrames={FLIP_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrPickReel"
      component={SparrPickReel}
      durationInFrames={PICK_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrTagReel"
      component={SparrTagReel}
      durationInFrames={TAG_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrLaunchReel"
      component={SparrLaunchReel}
      durationInFrames={LAUNCH_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SparrTrailer"
      component={SparrTrailer}
      durationInFrames={TRAILER_DURATION}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="SparrStory"
      component={SparrStory}
      durationInFrames={STORY_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition id="SparrGuardReel" component={SparrGuardReel} defaultProps={{ frames: undefined }} durationInFrames={GUARD_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SparrGuardCover" component={SparrGuardCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SparrPost" component={SparrPost} durationInFrames={1} fps={30} width={POST_W} height={POST_H} defaultProps={defaultPostProps} />
    {/* «the city is the map», the social theme from 2026-12-07: every feed tile and every Story. */}
    <Composition id="SparrThemeFeed" component={SparrTheme} durationInFrames={1} fps={30} width={THEME_W} height={FEED_H} defaultProps={defaultThemeProps} />
    <Composition id="SparrThemeStory" component={SparrTheme} durationInFrames={1} fps={30} width={THEME_W} height={STORY_H} defaultProps={{ ...defaultThemeProps, format: "story" as const }} />
  </>
);
