/**
 * SparrFootReel — reel #12. The cut list in one file, so the whole edit can be
 * retimed against the delivered voice-over without touching layout code.
 *
 * ✅ CUT TO THE READ, 2026-09-10. The delivered take is 36.13s; every frame number
 * below sits in a measured pause of it, found with `silencedetect` at -38dB/0.15s
 * rather than by ear. The reel is 1140f / 38.0s — the read decides the length, and
 * the end card holds 2.2s past the last word.
 *
 * THE ARGUMENT. Every skill in boxing has a machine: power has a bag, combinations
 * have mitts, form has a mirror, speed has a ladder. Nothing you can buy moves away
 * from you. The only machine for footwork is another person — which is the product,
 * named once at the end and never demonstrated.
 *
 * WHY THIS IS NOT A LIST. The four machines DESCEND by how close each one comes to
 * a real opponent, and each fails the same test:
 *
 *   الكيس     an object                      it never moves
 *   البادات    a person                       he goes where YOU want
 *   المراية    an opponent                    the opponent is you
 *   السلّم     movement                       on a pattern fixed before you start
 *
 * Reorder them and the argument breaks, which is the test. The ladder is last on
 * purpose: it is the objection a fighter would raise, so the reel raises it first.
 *
 * THE LOOP. Frame 0 is the feet. Frame 942 is the feet again, under "the missing
 * machine is not in the gym". A reel whose opening is only explained by its ending
 * gets watched twice, and rewatches are what feed distribution — #11 proved it.
 *
 * ONE FRAME SPACE IN THIS FILE. Every number below is a GLOBAL frame. Reel #11's
 * silent bug was two frame spaces in one EDL; there is no board here, so there is
 * nothing to get wrong — keep it that way.
 */
import type { Shot } from "../SparrPartnerReel/edl";
import type { Line } from "../SparrPartnerReel/edl";

export type { Shot, Line };

/** ELEVEN LICENSED MASTERS, all graded for this reel — nothing reused from #7,
 *  #10 or #11's intermediates ("it feels cheap"). Reference band from #7's ten
 *  graded clips: p1 18–40, chroma 1.3–6.0, R−G −9.1..−1.1, B−G −3.7..+3.4.
 *  Every clip lands on p1, R−G and B−G. Chroma runs 3.8–8.8: four inside, eight
 *  between 7.0 and 8.8, and that is recorded rather than hidden — see
 *  `grade-foot.sh`. What matters most is that they are consistent WITH EACH
 *  OTHER, which they are.
 *
 *  Intermediates are 1188x2112 = 110% of canvas (§14a). Nothing below exceeds 1.055. */
export const SHOTS: Shot[] = [
  // ---- ACT 1 — the hook, and the subject is on screen at frame 0 -----------
  // No establishing wide (§2). The reel opens on the one thing it is about, and
  // the second pull of the same clip lands "إلا وحدة" — the withheld answer.
  { src: "01_feet", from: 0, len: 63, drift: [1.0, 1.05] },
  { src: "01_feet", from: 63, len: 51, drift: [1.05, 1.0], trim: 2.6 },

  // ---- ACT 2 — the four machines ------------------------------------------
  { src: "02_bag", from: 114, len: 63, drift: [1.0, 1.055] },
  { src: "03_mitts", from: 177, len: 96, drift: [1.045, 1.0], pan: -18 },
  { src: "04_mirror", from: 273, len: 106, drift: [1.0, 1.05] },
  { src: "05_ladder", from: 379, len: 85, drift: [1.05, 1.0] },

  // ---- ACT 3 — the concession, then the turn -------------------------------
  // 06_gym holds a bag, a ring and the room in one frame while the voice concedes
  // all four. 07_still is the SAME bag hanging dead still under "ما في آلة
  // بتتراجع" — the repeat is the argument, said in pictures before it is in words.
  { src: "06_gym", from: 464, len: 53, drift: [1.0, 1.04] },
  { src: "07_still", from: 517, len: 84, drift: [1.03, 1.0] },

  // ---- ACT 4 — distance is between two people ------------------------------
  { src: "08_two", from: 601, len: 67, drift: [1.0, 1.045] },
  { src: "11_meet", from: 668, len: 78, drift: [1.045, 1.0] },

  // ---- ACT 5 — your gym, then everyone who is not in it --------------------
  // THE SAME PARTNER FROM "البادات", nineteen seconds later, under "your feet only
  // know the guys at your gym". The repeat is the line: a familiar partner seen
  // twice IS familiarity, and a new face here would have argued the opposite.
  // 6455087 was graded for this slot and cut — a coach-and-student pair in a
  // brighter, warmer room with pink mitts. It measured inside the band and still
  // read as a different film, which is the §14f lesson in reverse: judge by
  // number, then judge by eye.
  //
  // 09_dark is one lit figure at distance in a big dark hall, and it is the
  // longest shot in the reel because the line under it is the longest sentence.
  { src: "03_mitts", from: 746, len: 60, drift: [1.03, 1.0], trim: 3.4 },
  { src: "09_dark", from: 806, len: 136, drift: [1.055, 1.0] },

  // ---- ACT 6 — the payoff, and the loop closing ----------------------------
  { src: "01_feet", from: 942, len: 54, drift: [1.0, 1.05], trim: 4.4 },
  { src: "08b_two", from: 996, len: 79, drift: [1.04, 1.0] },
];

/** Burned type. The four machine names are one-word labels arriving on a rhythm —
 *  that is #11's tier board done without a graphic act, and it makes the list
 *  structure visible without spending a second on animation. Then two statements:
 *  the turn (which is also the cover line, so cover and reel are one register)
 *  and the payoff. */
export const LINES: Line[] = [
  { text: "الكيس", from: 120, len: 52 },
  { text: "البادات", from: 183, len: 85 },
  { text: "المراية", from: 279, len: 95 },
  { text: "السلّم", from: 385, len: 74 },
  { text: "ما في آلة بتتراجع", from: 523, len: 73, accent: "بتتراجع" },
  { text: "إنسان ما واجهته", from: 1002, len: 68, accent: "إنسان" },
];

/** Exactly two, as in every reel since #7. One on the turn, one into the payoff. */
export const FLASHES = [
  { at: 517, hold: 2, fall: 7 }, // the bag stops — "ما في آلة بتتراجع"
  { at: 942, hold: 1, fall: 5 }, // back to the feet — the loop closing
];

export const END_CARD_FROM = 1075;
export const END_CARD_LEN = 65;

/** 1140f = 38.0s. The read is 36.13s and the end card holds 2.2s past the last
 *  word — #11's proportion exactly. */
export const FOOT_REEL_DURATION = 1140;
