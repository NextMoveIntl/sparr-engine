/**
 * The cut list. One place, so the edit can be retimed without touching layout code.
 *
 * Three acts:
 *   1  0.0–3.0s   the things that do not answer back   (bag, gloves, silhouette)
 *   2  3.0–9.0s   the loop that goes nowhere           (rope, alone, sitting)
 *   -  9.0s       THE TURN — bone flash
 *   3  9.0–13.8s  the answer                           (wraps, pads, coach, exchange)
 *   4 13.8–16.0s  brand
 *
 * `drift` is the slow continuous push over the whole shot — direction alternates so
 * no two consecutive cuts move the same way. There is no camera shake anywhere in
 * this reel: shake was the old palette's energy device and it reads as a solo build.
 * Restraint is the new bar.
 */
export type Shot = {
  src: string;
  from: number;
  len: number;
  /** start scale -> end scale, applied linearly across the shot */
  drift: [number, number];
  /** slow horizontal pan in px, applied across the shot */
  pan?: number;
  /** seconds to skip into the graded clip (all clips carry handles) */
  trim?: number;
};

export const SHOTS: Shot[] = [
  // ---- ACT 1 -------------------------------------------------------------
  // Opens on a bag nobody is hitting, in a ring nobody is in. No person on
  // frame 0 on purpose — the hook is an absence, and the VO names it.
  { src: "01_bag", from: 0, len: 60, drift: [1.0, 1.075] },
  { src: "02_gloves", from: 60, len: 30, drift: [1.07, 1.0] },
  // The one high-key frame in act 1. This is the Visual System's bone ceiling,
  // found in footage instead of drawn — a light ground earned, not painted.
  { src: "03_silhouette", from: 90, len: 54, drift: [1.0, 1.06], pan: -26 },

  // ---- ACT 2 -------------------------------------------------------------
  { src: "04_rope", from: 144, len: 33, drift: [1.06, 1.0] },
  { src: "05_alone", from: 177, len: 45, drift: [1.0, 1.07], trim: 0.15 },
  { src: "06_sitting", from: 222, len: 48, drift: [1.08, 1.01], pan: 20 },

  // ---- ACT 3 -------------------------------------------------------------
  // The reel's one saturated surface. Visual System allows one red per piece;
  // here it is carried by the footage rather than by a red card, which is the
  // quieter read and the reason there is no red CTA frame in this cut.
  { src: "07_wraps", from: 270, len: 42, drift: [1.02, 1.09], trim: 0.2 },
  { src: "08_pads", from: 312, len: 42, drift: [1.05, 1.0] },
  { src: "09_coach", from: 354, len: 36, drift: [1.0, 1.06], pan: -18 },
  { src: "10_exchange", from: 390, len: 24, drift: [1.08, 1.0] },
];

export const END_CARD_FROM = 414;
export const END_CARD_LEN = 66;

/** Bone flashes. Two in the whole reel — the Visual System's limit, deliberately not three. */
export const FLASHES = [
  { at: 268, hold: 2, fall: 7 }, // the turn: alone -> the answer
  { at: 414, hold: 1, fall: 5 }, // into the end card
];

/**
 * Burned-in Arabic. Jordanian white dialect — understood everywhere in Amman,
 * not fus'ha (reads like a government ad) and not heavy street slang.
 * `accent` is the one word painted red; one idea per frame, never two.
 * The six lines are one continuous sentence across the whole reel.
 */
export type Line = {
  text: string;
  from: number;
  len: number;
  accent?: string;
};

export const LINES: Line[] = [
  { text: "الكيس ما بيرد", from: 8, len: 52, accent: "بيرد" },
  { text: "ولا المراية بتصحّح", from: 96, len: 48 },
  { text: "تتمرّن لحالك", from: 184, len: 38, accent: "لحالك" },
  { text: "وبتوقف عند حدّ", from: 228, len: 42 },
  { text: "اللي بيطوّرك", from: 318, len: 36 },
  { text: "واحد قدامك", from: 358, len: 56, accent: "واحد" },
];
