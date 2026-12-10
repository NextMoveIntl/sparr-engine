import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";

/**
 * The arts card — the ONE new device in reel #14 (§11: a reel may invent one
 * thing, never two).
 *
 * It is the argument as a graphic act rather than as a sentence. The card opens
 * on **ملاكمة alone**, large and centred, on the line "سبار مش تطبيق ملاكمة" —
 * the account's entire published history in one word. Then the other nine styles
 * the app has always carried arrive under it, one every six frames, and
 * boxing shrinks into its place as **one row of ten**. Nothing is said; the
 * frame says it.
 *
 * The ten are the real list from the product — the combat styles a Sparr profile
 * can carry, in the app's own Arabic (SparrApp, 2026-08-15). Not a marketing
 * set, which is why a viewer can open the app and check it in ten seconds.
 *
 * ⚠️ `مصارعة` covers both Wrestling and Grappling in the app's dictionary. It
 * appears ONCE here — a list that names the same word twice reads as a bug on
 * screen even though it is faithful to the product.
 */
const ARTS = [
  "ملاكمة",
  "جوجيتسو برازيلي",
  "مواي تاي",
  "جودو",
  "كيك بوكسينغ",
  "مصارعة",
  "كاراتيه",
  "إم إم إيه",
  "تايكواندو",
  "سامبو",
];

const ROW = 88; // row pitch in px
const SIZE = 62;
const TOP = 512; // block top — the ten rows sit centred, clear of the caption strip

export const ArtsCard: React.FC = () => {
  const frame = useCurrentFrame();

  // Boxing starts big and centred, then takes its seat. The move is one
  // interpolation driving scale and position together, so it reads as a single
  // event rather than as two effects that happen to overlap.
  // Boxing holds the frame ALONE until the voice actually says the word — the
  // read puts "ملاكمة" at ~45.4s, frame 1368, and the card starts at 1322. It
  // seats itself on the word and the other nine arrive on the line after.
  const seat = interpolate(frame, [52, 70], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const rule = interpolate(frame, [126, 144], [0, 904], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {/* The end card's own texture, one reel early — the two frames are meant
          to read as one surface arriving in two stages. */}
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(
            0.03,
          )} 0px, ${C.ba(0.03)} 1px, transparent 1px, transparent 13px)`,
        }}
      />

      <AbsoluteFill style={{ direction: "rtl" }}>
        {ARTS.map((art, i) => {
          const isBoxing = i === 0;

          // Every other row slides in from the right, one every 7 frames.
          const t = interpolate(frame, [64 + i * 6, 78 + i * 6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });

          const opacity = isBoxing ? 1 : t;
          const slide = isBoxing ? 0 : (1 - t) * 54;

          // Boxing's journey: centre of frame at 118px, down to its row at 62px.
          const scale = isBoxing ? 1 + seat * 0.9 : 1;
          const lift = isBoxing ? seat * 348 : 0;
          const shift = isBoxing ? seat * -236 : 0;

          return (
            <div
              key={art}
              style={{
                position: "absolute",
                top: TOP + i * ROW,
                right: 88,
                fontFamily: ALEX,
                fontWeight: 900,
                fontSize: SIZE,
                lineHeight: 1.22,
                letterSpacing: 0,
                whiteSpace: "nowrap",
                color: C.bone,
                opacity,
                transformOrigin: "right center",
                transform: `translate(${slide + shift}px, ${lift}px) scale(${scale})`,
              }}
            >
              {/* One red tick per row, drawn only once the row has landed, and
                  placed BEFORE the word so that in RTL it sits on the right —
                  the eye hits the mark first, as it does on the Visual System's
                  statement tiles. */}
              <span
                style={{
                  display: "inline-block",
                  width: 26,
                  height: 3,
                  marginLeft: 20,
                  verticalAlign: "middle",
                  backgroundColor: C.red,
                  opacity: isBoxing ? 1 - seat : t,
                }}
              />
              {art}
            </div>
          );
        })}

        <div
          style={{
            position: "absolute",
            top: TOP + ARTS.length * ROW + 16,
            right: 88,
            width: rule,
            height: 3,
            backgroundColor: C.red,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
