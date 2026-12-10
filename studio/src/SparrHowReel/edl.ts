/**
 * SparrHowReel — the cut list. One file, so the edit can be retimed without
 * touching layout code (same contract as SparrPartnerReel/edl.ts).
 *
 * 17.7s / 530f @30fps. Structure:
 *   0–86      the problem, live   — geared up, nobody opposite
 *   86–340    the loop, on bone   — four product steps
 *   340       THE TURN — bone flash, the app hands back to the room
 *   340–437   the answer, live    — the greeting, then the work
 *   437       flash into the card
 *   437–530   brand
 *
 * EVERY NUMBER BELOW WAS CUT TO THE VOICE, not chosen first — and re-cut to it
 * when the real ElevenLabs take replaced the scratch on 2026-08-28. The take is
 * ONE continuous performance: it was analysed with a 30ms RMS envelope, its eight
 * lines located, and every cut placed in the pause between two of them. The
 * performance was never chopped into eight files and re-placed, because the
 * pauses ARE the read — including the 0.85s beat the reader left before في حضور,
 * which is the joke.
 *
 * Four pauses were LENGTHENED (0.30s / 0.45s / 0.20s / 0.65s) so no product step
 * lands under 1.75s and the closing rounds beat is not squeezed. That grows the
 * gaps between sentences and never touches a sentence, so the phrasing survives.
 * The steps are 59 / 53 / 62 / 80 frames because the lines sitting on them are
 * that long: the attendance line is the longest thing said, so the attendance
 * frame is the longest thing shown.
 *
 * WHY THIS ONE SHOWS THE APP AND THE LAST THREE REELS DID NOT:
 * §1 of the playbook splits audience content (no UI, chases follows) from
 * conversion content (UI, chases installs). Reels #5–#7 were all audience. This
 * is the conversion piece, so its metric is link taps and saves, NOT follows —
 * do not put its numbers next to SparrPartnerReel's.
 *
 * The named risk is SparrLaunchReel: feature-led, 520 reach, ~1 follow. The
 * difference here is structural rather than cosmetic — that reel was a LIST,
 * this one is a SEQUENCE. Every beat is caused by the one before it and the last
 * beat is a punch line, not a recap. If a beat could be reordered without anyone
 * noticing, it has become a list again and it will fail the same way.
 */

export type Shot = {
  src: string;
  from: number;
  len: number;
  /** start scale -> end scale, applied linearly across the shot */
  drift: [number, number];
  /** slow horizontal pan in px across the shot */
  pan?: number;
  /** seconds to skip into the graded clip (all clips carry handles) */
  trim?: number;
};

/** Live-action. Only two rooms in the whole reel: the empty one and the full one. */
export const SHOTS: Shot[] = [
  // Alone in a ring, geared up, nobody opposite. The hook is an absence and the
  // burned line names it. No phone on frame 0 on purpose — the app arrives in
  // the very next cut and does not need to be foreshadowed.
  { src: "01_alone", from: 0, len: 86, drift: [1.06, 1.14], trim: 0.2 },

  // The answer, in two halves: the greeting, then the work. The cut between
  // them lands exactly on the words في حضور — see LINES below.
  { src: "02_touch", from: 340, len: 55, drift: [1.06, 1.0], trim: 0.25 },
  {
    src: "03_rounds",
    from: 395,
    len: 42,
    drift: [1.0, 1.07],
    pan: -18,
    trim: 0.3,
  },
];

/**
 * Product steps, on a light ground.
 *
 * DELIBERATE EXCEPTION to playbook §10b ("bone is a beat, not a ground — two
 * flashes, never three"). That rule was written for an argument reel where the
 * only light in the piece is the turn. Here the app IS the middle act, product
 * UI lives on bone in the Visual System, and a screenshot floated on ink is the
 * black-void problem that got the grid archived. So the reel alternates: ink
 * live-action, four bone pages, ink payoff — which is the grid's row rule
 * carried into time. The flash count does NOT move: still two, below.
 *
 * `ground` alternates bone/paper for the same reason a carousel does — two light
 * values read as a system, one reads as a background.
 */
export type Step = {
  src: string;
  from: number;
  len: number;
  /** Arabic-Indic step marker — these really are a sequence, so they are numbered */
  num: string;
  headline: string;
  /** the one red word, or none */
  accent?: string;
  ground: "bone" | "paper";
};

/**
 * Four steps, and the count is a constraint rather than a preference: every
 * usable capture is a 720x1534 full-screen grab, so mounting them all at one
 * size is what makes the middle act read as one system instead of four cards.
 * The session-card crop that would have carried a fifth "people register" beat
 * only exists at 268x335 — blown up 2.4x next to pin-sharp neighbours it would
 * have been the one soft frame in the reel, so that beat moved into the voice.
 */
export const STEPS: Step[] = [
  {
    src: "screen_host",
    from: 86,
    len: 59,
    num: "٠١",
    headline: "اعمل جلسة",
    accent: "جلسة",
    ground: "bone",
  },
  {
    src: "screen_when",
    from: 145,
    len: 53,
    num: "٠٢",
    headline: "حدد الوقت",
    ground: "paper",
  },
  {
    src: "screen_map",
    from: 198,
    len: 62,
    num: "٠٣",
    headline: "نزّل الدبوس",
    ground: "bone",
  },
  {
    src: "screen_qr",
    from: 260,
    len: 80,
    num: "٠٤",
    headline: "امسح الكود",
    accent: "الكود",
    ground: "paper",
  },
];

export const END_CARD_FROM = 437;
export const END_CARD_LEN = 93;

/**
 * Two bone flashes, and neither of them is the cut into the app.
 *
 * The 86 cut goes from a near-black ring to a bone page — that tonal jump is
 * already the largest in the reel and a flash on top of it would be gilding.
 * The flashes are spent where they buy something: 340, where the app hands back
 * to the room, and 437 into the card. Both land inside a pause, so the light
 * arrives on silence rather than over a word.
 */
export const FLASHES = [
  { at: 340, hold: 2, fall: 7 }, // THE TURN — screen back to room
  { at: 437, hold: 1, fall: 5 }, // into the end card
];

/**
 * Burned Arabic over the LIVE shots only. The product steps carry their own type
 * on the light ground, so these three lines are the reel's spine:
 * "nobody answered" … "there is no inshallah" … "there is attendance".
 *
 * The screen text is the short form and the VO speaks the longer one —
 * deliberately not identical, because matching them word for word reads flat.
 *
 * Frame 395 does two jobs at once: it is the cut from the greeting to the work
 * AND the first frame of في حضور, and the take says that phrase at 13.160s,
 * which is frame 394.8. The word, the cut and the line are the same moment —
 * and the 0.85s of silence the reader left in front of it is untouched.
 */
export type Line = { text: string; from: number; len: number; accent?: string };

export const LINES: Line[] = [
  { text: "ما حدا ردّ", from: 22, len: 62, accent: "ردّ" },
  { text: "ما في إن شاء الله", from: 349, len: 46, accent: "ما" },
  { text: "في حضور", from: 395, len: 42, accent: "حضور" },
];

export const FPS = 30;
export const HOW_REEL_DURATION = 530; // 17.7s
