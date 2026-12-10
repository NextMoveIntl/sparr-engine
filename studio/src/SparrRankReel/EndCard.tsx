import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

const ease = (frame: number, a: number, b: number, from: number, to: number) =>
  interpolate(frame, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

/**
 * End card. Same graphite ground, same wordmark, same red rule as #7, #10, #11
 * and #14 — deliberately not a new design. One typographic system used without
 * exception is what reads as a design department.
 *
 * The line is a VERB, not a slogan: جرّب حدا جديد — "try someone new". Three
 * words a fighter can act on this week, and the last script's failure was that
 * its end card (`وسّع الغرفة`) was an instruction in a language nobody speaks.
 *
 * NO STORE BADGES, and that is a change from the script. This is an audience
 * reel: its primary CTA is the SEND, and that has already been made on its own
 * frame eight seconds earlier with a picture behind it. Putting two store
 * badges on the last frame would set a second CTA equal to the first, and two
 * equal CTAs means neither gets done — the playbook's own rule. It also drops
 * two Latin logos into the one frame that should be a single typographic
 * system. sparr.world stays, as a footer, exactly as on #10, #11 and #14.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();

  const markIn = ease(frame, 2, 20, 0, 1);
  const markRise = ease(frame, 2, 22, 22, 0);
  const rule = ease(frame, 14, 30, 0, 210);
  const lineIn = ease(frame, 18, 34, 0, 1);
  const lineRise = ease(frame, 18, 36, 20, 0);
  const askIn = ease(frame, 40, 56, 0, 1);
  const badgeIn = ease(frame, 52, 70, 0, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: C.graphite }}>
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(
            0.035,
          )} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at 50% 40%, ${C.ba(
            0.05,
          )} 0%, transparent 70%)`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 230, // clear of the caption strip
        }}
      >
        <Img
          src={staticFile("reel-ar/wordmark_white.png")}
          style={{
            width: 440,
            opacity: markIn,
            transform: `translateY(${markRise}px)`,
          }}
        />

        <div
          style={{
            width: rule,
            height: 4,
            backgroundColor: C.red,
            margin: "44px 0 42px",
          }}
        />

        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 104,
            lineHeight: 1.26,
            letterSpacing: 0,
            color: C.bone,
            direction: "rtl",
            textAlign: "center",
            whiteSpace: "nowrap",
            opacity: lineIn,
            transform: `translateY(${lineRise}px)`,
          }}
        >
          جرّب حدا جديد
        </div>

        <div
          style={{
            marginTop: 46,
            fontFamily: ALEX,
            fontWeight: 700,
            fontSize: 36,
            letterSpacing: 0,
            lineHeight: 1.4,
            color: C.steel,
            direction: "rtl",
            textAlign: "center",
            opacity: askIn,
          }}
        >
          سبارينغ جنبك، مع ناس مش من ناديك
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 128,
            fontFamily: mono,
            fontSize: 22,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: C.ba(0.34),
            opacity: badgeIn,
          }}
        >
          sparr.world
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Reels-tab cover.
 *
 * 🔴 REBUILT. The first two versions both missed, and the second miss is the one
 * worth remembering. v1 was `١` at 620px in red — a lone Arabic-Indic one at
 * display size is a bare vertical stroke, and at 200px it read as a red
 * rectangle rather than a number (the same defect as #15's `٠` reading as a full
 * stop). v2 fixed the legibility and still failed, because it was **type on a
 * flat ground** — Musab: *"the cover you sent doesnt look like the usual
 * covers."* He is right: every Sparr cover in the grid is a photograph with the
 * line burned over it, and one flat card in that row reads as a different
 * account.
 *
 * So this is the house card: a frame from the reel's own footage, the scrim,
 * the line bottom-right in Alexandria Black with one red word, the red rule
 * under it, and the wordmark top-left because the subject and the RTL type both
 * live right. Identical construction to SparrFightersCover and SparrCityCover.
 *
 * The frame is `04_spar` — a real exchange, two figures. A COVER IS NOT AN
 * OPENING FRAME: the opening shot is the smoke-lit pair that the reel then
 * repeats six times, and using it here would spend the repeat before the reel
 * does. Two bodies mid-exchange read as two bodies at 200px, which is the only
 * test that decides a cover.
 *
 * The Reels tab crops to the CENTRE SQUARE, y 480–1560 of this 1080x1920 frame.
 * Everything that matters lives inside it.
 */
const SQ_TOP = 480;

export const SparrRankCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <AbsoluteFill style={{ transform: "scale(1.05)" }}>
      <OffthreadVideo
        src={staticFile("reel-tuesday/clips/04_spar.mp4")}
        startFrom={62}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        muted
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(to top, ${C.ia(0.95)} 10%, ${C.ia(
          0.62,
        )} 36%, ${C.ia(0.18)} 64%, transparent 82%)`,
      }}
    />

    <div
      style={{
        position: "absolute",
        top: SQ_TOP,
        left: 0,
        width: 1080,
        height: 1080,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "flex-end",
        padding: "0 76px 70px 76px",
      }}
    >
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 100,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: C.bone,
          direction: "rtl",
          textAlign: "right",
          whiteSpace: "nowrap",
          textShadow: `0 4px 46px ${C.ia(0.85)}`,
        }}
      >
        أهم <span style={{ color: C.red }}>٣</span> تمارين
      </div>
      <div
        style={{
          marginTop: 22,
          fontFamily: ALEX,
          fontWeight: 700,
          fontSize: 52,
          letterSpacing: 0,
          color: C.ba(0.72),
          direction: "rtl",
        }}
      >
        والأول مش اللي بتتوقعه
      </div>
      <div style={{ marginTop: 26, width: 190, height: 4, backgroundColor: C.red }} />
    </div>

    <Img
      src={staticFile("reel-ar/wordmark_white.png")}
      style={{
        position: "absolute",
        top: SQ_TOP + 58,
        left: 76,
        width: 238,
        opacity: 0.92,
      }}
    />

    <div
      style={{
        position: "absolute",
        top: SQ_TOP + 126,
        left: 78,
        fontFamily: mono,
        fontSize: 19,
        letterSpacing: "0.24em",
        textTransform: "uppercase",
        color: C.ba(0.42),
      }}
    >
      SPARRING
    </div>
  </AbsoluteFill>
);
