import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { CARDS, QUESTION_AT, type Card } from "./edl";

/**
 * The tier board — the one new device this reel gets, and the only graphic act in
 * any Sparr reel so far.
 *
 * Three things make it Sparr's rather than a template:
 *
 *  1. **The tier blocks sit on the RIGHT and cards fill leftward.** Every tier
 *     list on the internet runs the other way, because every tier list on the
 *     internet is in English. This is an Arabic reel and the reader's eye enters
 *     from the right — the same rule §10d applies to type reveals. It is a small
 *     thing that is invisible when it is right and wrong-looking when it is not.
 *  2. **The empty row exists from the first frame.** Unlabelled, no letter. The
 *     viewer spends the whole middle of the reel waiting to see what goes in it,
 *     which is the only honest answer to why anyone would not scroll past a chart.
 *  3. **It sits over moving footage, not flat ink.** Fourteen seconds of static
 *     graphic is where a viewer leaves. The bed is scrimmed almost to black — it
 *     is texture, not content, which is also the only thing the footage library
 *     permits licensed stock to be.
 *
 * Restraint per §10b: cards enter on a linear slide with an 8-frame settle. No
 * shake, no chromatic split, no bounce. Those belong to the retired look.
 */

const ROW_H = 152;
const ROW_GAP = 20;
const TIER_W = 128;
const CARD_W = 368;
const GAP = 20;

const TIERS = ["S", "A", "B", "?"] as const;
type Tier = (typeof TIERS)[number];

/** The card that lands in the empty row on the turn. Deliberately not in CARDS,
 *  because it is not a ranking — it is the reel's question, and it carries no
 *  technique keywords for the same reason. */
const JORDAN: Card = { name: "الأردن", keys: "", tier: "?", at: QUESTION_AT + 18 };

const tierSkin = (t: Tier, live: boolean) => {
  if (t === "S") return { background: C.red, color: C.bone, border: "none" };
  if (t === "A")
    return { background: C.slate, color: C.bone, border: `1px solid ${C.ba(0.14)}` };
  if (t === "B")
    return { background: C.graphite, color: C.steel, border: `1px solid ${C.ba(0.12)}` };
  // The empty tier. Dashed and unlettered until the turn, then bone — the flash
  // colour, which is what ties the row to the cut that follows it.
  return live
    ? { background: C.bone, color: C.ink, border: "none" }
    : {
        background: "transparent",
        color: "transparent",
        border: `2px dashed ${C.ba(0.22)}`,
      };
};

const CardBlock: React.FC<{ card: Card; frame: number; dim: number }> = ({
  card,
  frame,
  dim,
}) => {
  const t = frame - card.at;
  if (t < 0) return null;

  // Enters from the right — the direction an Arabic reader's eye enters a line.
  const x = interpolate(t, [0, 10], [78, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(t, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const jordan = card.tier === "?";

  return (
    <div
      style={{
        width: CARD_W,
        height: ROW_H,
        background: jordan ? C.ba(0.1) : C.slate,
        border: `1px solid ${C.ba(jordan ? 0.3 : 0.1)}`,
        borderRadius: 4,
        padding: "0 26px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 10,
        opacity: fade * dim,
        transform: `translateX(${x}px)`,
      }}
    >
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 46,
          lineHeight: 1.22,
          letterSpacing: 0,
          color: C.bone,
          whiteSpace: "nowrap",
        }}
      >
        {card.name}
      </div>
      {card.keys ? (
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 400,
            fontSize: 24,
            lineHeight: 1.22,
            letterSpacing: 0,
            color: C.steel,
            whiteSpace: "nowrap",
          }}
        >
          {card.keys}
        </div>
      ) : null}
    </div>
  );
};

export const TierBoard: React.FC<{
  /** "fill" is the ranking act. "payoff" lights Cuba and the empty row and drops
   *  everything between them back, so the arithmetic of the last spoken line is
   *  on screen while the voice says it. */
  mode?: "fill" | "payoff";
  /** Frames elapsed since the board's own first frame. Passed in rather than read
   *  from context so the payoff can re-show a fully built board without replaying
   *  every card animation. */
  at?: number;
}> = ({ mode = "fill", at }) => {
  const local = useCurrentFrame();
  const frame = at ?? local;

  // One slow linear push across the act, same contract as a Shot. Linear, never
  // eased — an eased drift decelerates visibly and reads as an effect.
  const push = interpolate(frame, [0, 380], [1, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const all = [...CARDS, JORDAN];
  const qLive = frame >= QUESTION_AT;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 130, // clear of the caption strip and the action rail
      }}
    >
      <div style={{ transform: `scale(${push})` }}>
        {/* Kicker. Fixed across the whole act so the eye stops re-reading it, and
            so a viewer who lands mid-scroll knows what they are looking at. */}
        <div
          style={{
            direction: "rtl",
            textAlign: "right",
            fontFamily: ALEX,
            fontWeight: 900,
            fontSize: 54,
            letterSpacing: 0,
            color: C.bone,
            marginBottom: 30,
            paddingRight: 4,
            opacity: interpolate(frame, [0, 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          مدارس الملاكمة
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: ROW_GAP }}>
          {TIERS.map((tier) => {
            const rowCards = all.filter((c) => c.tier === tier);
            // In the payoff the argument is Cuba's row against the empty one, so
            // everything between them steps back rather than disappearing.
            const dim =
              mode === "payoff" && tier !== "S" && tier !== "?" ? 0.26 : 1;
            const skin = tierSkin(tier, qLive);

            return (
              <div
                key={tier}
                style={{
                  display: "flex",
                  direction: "rtl", // tier block lands on the right, cards fill left
                  gap: GAP,
                  alignItems: "stretch",
                }}
              >
                <div
                  style={{
                    width: TIER_W,
                    height: ROW_H,
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: ALEX,
                    fontWeight: 900,
                    fontSize: 66,
                    letterSpacing: 0,
                    opacity: dim,
                    ...skin,
                  }}
                >
                  {/* Latin S / A / B, deliberately. The tier letter is the format's
                      universal language; الفئة س would read as a translated meme
                      rather than as the thing itself. */}
                  {tier === "?" && !qLive ? "" : tier}
                </div>

                {/* The row exists whether or not anything is in it — that is what
                    makes the empty one legible as a row rather than as a gap. */}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    gap: GAP,
                    background: C.ba(0.035),
                    borderRadius: 4,
                    minHeight: ROW_H,
                  }}
                >
                  {rowCards.map((c) => (
                    <CardBlock key={c.name} card={c} frame={frame} dim={dim} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
