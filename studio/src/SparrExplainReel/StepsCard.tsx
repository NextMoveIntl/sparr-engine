import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";

const STEPS = [
  { n: "١", label: "لاقي الجلسة" },
  { n: "٢", label: "انضم أو اعملها إنت" },
  { n: "٣", label: "امسح الكود" },
];

/**
 * The steps card — the ONE new device in this reel, and the reason eighty
 * seconds is survivable.
 *
 * It appears twice and it is a different object each time, which is the whole
 * point:
 *
 *   At 307, under "وآخر خطوة هي أهم إشي فيه", it lists three numbered steps and
 *   a FOURTH row that is a red rule with nothing on it. The viewer is handed a
 *   map of the next forty seconds and, in the same frame, told that something is
 *   being withheld. An open loop that is also a table of contents.
 *
 *   At 1337, on the turn line, it comes back with the three steps spent — greyed
 *   to steel, struck through by nothing, just quiet — and the fourth row fills
 *   in: السجل. The reveal lands on the same frame as the bone flash and the
 *   first frame of the profile.
 *
 * ⚠️ A LIST IS THE FAILURE MODE THIS REEL IS MOST EXPOSED TO. A card listing
 * steps is the most list-shaped thing a product film can contain. It survives
 * because the steps are not interchangeable — you cannot scan a code for a
 * session you have not joined — and because the card's real subject is the row
 * that is empty.
 */
export const StepsCard: React.FC<{ len: number; reveal: boolean }> = ({
  len,
  reveal,
}) => {
  const frame = useCurrentFrame();

  const shutter = interpolate(frame, [len - 2, len], [0, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // The fourth row fills at the very end of the second card, so the reveal and
  // the cut to the profile are the same event rather than two.
  const fill = interpolate(frame, [len - 30, len - 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // A slow pulse on the empty row the first time it is shown — the only moving
  // thing on an otherwise still frame, so the eye goes where the loop is.
  const pulse = 0.55 + 0.45 * Math.sin((frame / 30) * Math.PI * 1.1);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
      {/* the logomark's own 115° slash, the same 3.5% as the end card */}
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(
            0.035,
          )} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)`,
        }}
      />

      <AbsoluteFill
        style={{ filter: shutter > 0.01 ? `blur(${shutter}px)` : undefined }}
      >
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "flex-end",
            padding: "0 88px 160px 88px",
            direction: "rtl",
          }}
        >
          {STEPS.map((s, i) => {
            const inAt = reveal ? 0 : 6 + i * 9;
            const appear = interpolate(frame, [inAt, inAt + 14], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            const slide = interpolate(frame, [inAt, inAt + 16], [26, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            return (
              <div
                key={s.n}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 26,
                  marginBottom: 34,
                  opacity: appear * (reveal ? 0.42 : 1),
                  transform: `translateX(${-slide}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: ALEX,
                    fontWeight: 700,
                    fontSize: 40,
                    color: C.steel,
                    minWidth: 44,
                    textAlign: "right",
                  }}
                >
                  {s.n}
                </div>
                <div
                  style={{
                    fontFamily: ALEX,
                    fontWeight: 900,
                    fontSize: 72,
                    lineHeight: 1.2,
                    letterSpacing: 0,
                    color: C.bone,
                    whiteSpace: "nowrap",
                  }}
                >
                  {s.label}
                </div>
              </div>
            );
          })}

          {/* The fourth row. Empty the first time, filled the second. */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 26,
              marginTop: 22,
              opacity: reveal
                ? 1
                : interpolate(frame, [34, 50], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
            }}
          >
            <div
              style={{
                fontFamily: ALEX,
                fontWeight: 700,
                fontSize: 40,
                color: C.red,
                minWidth: 44,
                textAlign: "right",
              }}
            >
              ٤
            </div>
            {reveal ? (
              <div
                style={{
                  fontFamily: ALEX,
                  fontWeight: 900,
                  fontSize: 72,
                  lineHeight: 1.2,
                  letterSpacing: 0,
                  color: C.red,
                  whiteSpace: "nowrap",
                  clipPath: `inset(-20% 0% -24% ${(1 - fill) * 100}%)`,
                }}
              >
                السجلّ
              </div>
            ) : (
              <div
                style={{
                  width: 300,
                  height: 5,
                  backgroundColor: C.red,
                  opacity: pulse,
                  alignSelf: "center",
                }}
              />
            )}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
