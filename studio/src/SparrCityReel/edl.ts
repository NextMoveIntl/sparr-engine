/**
 * SparrCityReel — the cut list. One place, so the edit can be retimed against the
 * voice-over without touching a line of layout code.
 *
 * ✅ RETIMED TO THE DELIVERED READ, 2026-09-08. The frame numbers below are not
 * design decisions — they are where the reader actually breathed. The take was
 * analysed with a 30ms RMS envelope, which found twelve spoken segments (the
 * reader broke four of the seven script lines at their commas), and every cut in
 * this file sits inside one of the eleven pauses between them. The picture was
 * cut to the read; the read was not touched.
 *
 * The read came back 19.41s against a brief asking for 13.5–15s, so the reel is
 * 19.9s — the longest Sparr reel yet. The house rule is that you may lengthen a
 * pause and never shorten a sentence, and it holds even when the honest answer
 * is a longer film.
 *
 * Three acts, two flashes:
 *   1  0.00–5.37s   the partner you have memorised   (guard, ring, pair)
 *   2  5.37–11.30s  the loop that is not progress    (alone, room, the same guard again)
 *   -  11.30s       THE TURN — bone flash, placed inside the 1.00s pause the
 *                   reader left before "وفي عمّان مئات", so the white cut and
 *                   the city arrive on the same breath
 *   3  11.30–17.00s the city                         (Amman, a room that is not yours, gloves touching)
 *   4  17.00–19.90s brand — "سبار. واجه اللي ما تعرفه" is spoken over it
 *
 * `drift` is the slow linear push across the shot; direction alternates so no two
 * consecutive cuts move the same way. The graded intermediates are 1188x2112 —
 * 110% of canvas, not reel #7's 125%, because five of the nine masters are
 * natively 1080x1920 and 125% would be a pure upscale. NOTHING HERE MAY EXCEED
 * 1.10 or the frame goes soft.
 */
import type { Shot } from "../SparrPartnerReel/edl";

export type { Shot };

export const SHOTS: Shot[] = [
  // ---- ACT 1 — you have him memorised ------------------------------------
  // Frame 0 is a punch already travelling. No establishing wide: the hook is
  // the sentence "you know his punch before he throws it", and the picture has
  // to be inside the exchange for that to land.
  { src: "01_guard", from: 0, len: 66, drift: [1.0, 1.07] }, // L1 0.09–1.60
  { src: "02_ring", from: 66, len: 39, drift: [1.06, 1.0] }, // L2 2.27–3.23
  { src: "03_pair", from: 105, len: 56, drift: [1.0, 1.055], pan: -22 }, // L3 3.61–4.23

  // ---- ACT 2 — this is not progress, it is memory ------------------------
  { src: "04_alone", from: 161, len: 76, drift: [1.07, 1.0], trim: 0.1 }, // L4, L5
  { src: "05_room", from: 237, len: 44, drift: [1.0, 1.06], pan: 18 }, // L6 7.93–9.18
  // The same take as 01_guard, later and pushed the other way. The repeat IS
  // the argument — the reel says "again" in pictures one line before the voice
  // says it in words.
  { src: "06_close", from: 281, len: 58, drift: [1.06, 1.005] }, // L7 9.51–10.55

  // ---- ACT 3 — the city --------------------------------------------------
  // The first exterior in any Sparr reel, and the first frame of Amman. It is
  // held across the whole of "وفي عمّان مئات" because it is the only shot in the
  // cut whose job is scale rather than action.
  { src: "07_amman", from: 339, len: 54, drift: [1.0, 1.075], pan: -30 }, // L8 11.55–12.29
  { src: "08_others", from: 393, len: 59, drift: [1.06, 1.0], trim: 0.15 }, // L9 12.67–14.03
  { src: "09_touch", from: 452, len: 58, drift: [1.0, 1.065], trim: 0.2 }, // L10 15.13–16.50
];

export const END_CARD_FROM = 510;
export const END_CARD_LEN = 87;
export const CITY_REEL_DURATION = 597; // 19.9s — the length of the read plus the card

/** Two in the whole reel — the Visual System's limit, deliberately not three. */
export const FLASHES = [
  { at: 339, hold: 2, fall: 7 }, // 11.30s — inside the pause before "وفي عمّان"
  { at: 510, hold: 1, fall: 5 }, // 17.00s — into the end card, before "سبار"
];

/**
 * Burned-in Arabic.
 *
 * ⚠️ REGISTER CHANGED WITH THE TAKE. The script went out in MSA (§13a's default),
 * and Musab generated the voice from his own rewrite in **Jordanian dialect** —
 * مو / بس / لسّه / شو. That satisfies the rule rather than breaking it: the rule
 * is that dialect is opt-in and has to be checked by a Jordanian ear, and the ear
 * here wrote it. So the burned lines below were rewritten to the words he
 * actually says. A screen reading هذا ليس تطوّراً over a voice saying هذا مو تطوّر
 * is two registers in one frame, and a viewer hears it even if they cannot name it.
 *
 * The voice speaks a longer form than the screen carries — matching them word for
 * word reads flat. `accent` is the one word painted red, one idea per frame.
 * Keep every line ≤18 characters: ArabicLine's width model clamps at 80px, so a
 * longer line does not shrink, it overflows.
 */
export type Line = {
  text: string;
  from: number;
  len: number;
  accent?: string;
};

export const LINES: Line[] = [
  { text: "تعرف ضربته", from: 4, len: 60 },
  { text: "تعرف متى يتعب", from: 66, len: 41 },
  { text: "هذا مو تطوّر", from: 161, len: 36 },
  // Held across the pause and taken off by nothing — the flash is 100 frames
  // later. This is the diagnosis and it is allowed to sit.
  { text: "هذا حفظ", from: 198, len: 41, accent: "حفظ" },
  { text: "كم شهر تمرين", from: 238, len: 43 },
  { text: "وأربع وجوه بس", from: 283, len: 55, accent: "بس" },
  { text: "في عمّان مئات", from: 341, len: 51, accent: "عمّان" },
  { text: "لسّه ما واجهتهم", from: 394, len: 56 },
  // Lands on the payoff picture and stays unfinished — the end card and the
  // voice finish it together.
  { text: "واحد منهم", from: 453, len: 55, accent: "واحد" },
];
