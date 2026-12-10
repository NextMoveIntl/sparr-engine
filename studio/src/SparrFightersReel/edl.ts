/**
 * SparrFightersReel — the cut list. Reel #14, "سبار مش تطبيق ملاكمة".
 *
 * ✅ CUT TO THE DELIVERED READ. The take (48.85s, ElevenLabs v3, Jordanian, one
 * generation) was analysed two ways before a frame was placed: a 30ms RMS
 * envelope, which found 26 spoken segments and the 25 pauses between them, and a
 * faster-whisper pass for the words. Every cut below sits inside a pause or on
 * the word it illustrates. The picture was cut to the read; the read was not
 * touched.
 *
 * The three-art montage at 140–236 is the one place that cuts ON words rather
 * than in pauses — each cut lands on the name of the art it shows
 * (كاراتيه · تايكواندو · مصارعة), which is tighter than any pause would be.
 *
 * Structure — an argument in four acts, and the order is load-bearing:
 *   1  0.0–16.3s   1993: the question, and the answer nobody expected
 *   2  16.3–31.8s  what happened AFTER, which is the actual content
 *   -  36.0s       THE TURN — bone flash on the face, "إنت مقاتل"
 *   3  32.5–40.7s  the viewer, named
 *   4  40.7–44.1s  the rooms, separate
 *   -  44.1s       second flash — into the arts card
 *   5  44.1–48.9s  the ten arts arrive around the one the account has only ever shown
 *
 * `drift` is the slow linear push; direction alternates so no two consecutive
 * cuts move the same way. Graded intermediates are 1188x2112 — 110% of canvas,
 * not 125%, because six of the masters are natively 1080x1920 (§14a). NOTHING
 * HERE MAY EXCEED 1.10.
 */
import type { Shot } from "../SparrPartnerReel/edl";

export type { Shot };

export const SHOTS: Shot[] = [
  // ---- ACT 1 — 1993 ------------------------------------------------------
  // Frame 0 is one glove and nothing else. The hook is an object the viewer
  // cannot place until the sentence finishes, which is the whole reason the
  // shot is allowed to run 4.7s with nobody in it.
  { src: "01_glove", from: 0, len: 140, drift: [1.0, 1.085], trim: 0.1 },

  // Three arts, three cuts, each landing on its own word in the read.
  { src: "02_karate", from: 140, len: 37, drift: [1.07, 1.0] },
  { src: "03_kick", from: 177, len: 27, drift: [1.0, 1.06] },
  { src: "04_wrest", from: 204, len: 32, drift: [1.06, 1.0], pan: -18 },

  // "أي رياضة أقوى؟" — two men in a ring, the question as a picture.
  { src: "05_quest", from: 236, len: 84, drift: [1.0, 1.07], trim: 0.15 },

  // The answer: a throw, cropped into the 4K master so the body in the air is
  // legible at 200px. The wide master fails that test; the crop passes it.
  { src: "06_throw", from: 320, len: 84, drift: [1.08, 1.005] },
  { src: "07_gi", from: 404, len: 96, drift: [1.0, 1.075], pan: 20 },

  // ---- ACT 2 — what happened after --------------------------------------
  // The gloves again, falling this time. A repeat is an argument, not a
  // shortage (§14b): the reel says "after" in pictures before the voice does.
  { src: "08_fall", from: 500, len: 100, drift: [1.07, 1.0] },

  // A karate uniform wearing boxing gloves. The mixing, visible in one frame,
  // which is why this clip was chosen over any MMA cage footage.
  { src: "09_mixed", from: 600, len: 90, drift: [1.0, 1.07], trim: 0.2 },
  { src: "10_ground", from: 690, len: 48, drift: [1.06, 1.0] },
  { src: "11_punch", from: 738, len: 62, drift: [1.0, 1.065], pan: -16 },

  // The question dies. Near-black, one figure resolving out of it.
  // trim 0.7 — the master holds black for 2.1s before the figure resolves and
  // the shot is only 2.7s long. Starting 0.7 in puts the reveal on the line's
  // last word instead of after the cut.
  { src: "12_dark", from: 800, len: 80, drift: [1.05, 1.0], trim: 0.7 },
  { src: "13_facing", from: 880, len: 100, drift: [1.0, 1.07], trim: 0.25 },

  // ---- ACT 3 — you ------------------------------------------------------
  // "مش ملاكم، ولا جودوكا، ولا مواي تاي" — one art per clause, fast.
  { src: "14_judo2", from: 980, len: 34, drift: [1.06, 1.0] },
  { src: "15_mt", from: 1014, len: 34, drift: [1.0, 1.06] },
  { src: "16_box", from: 1048, len: 32, drift: [1.07, 1.01] },

  // THE LONGEST SHOT IN THE REEL, 3.8s, and the only held face. It carries
  // "إنت مقاتل" and the whole of the line after it, because the sentence is
  // about the viewer and the face is the closest the frame gets to him.
  { src: "17_face", from: 1080, len: 113, drift: [1.045, 1.0] },
  { src: "18_learn", from: 1193, len: 39, drift: [1.0, 1.06] },

  // ---- ACT 4 — the rooms ------------------------------------------------
  // Three rooms, three arts, nobody in any of them aware of the others. Same
  // length each on purpose: they are interchangeable, and that IS the line.
  { src: "19_roomA", from: 1232, len: 34, drift: [1.05, 1.0] },
  { src: "20_roomB", from: 1266, len: 34, drift: [1.0, 1.05] },
  { src: "21_roomC", from: 1300, len: 22, drift: [1.05, 1.0] },
];

/** The arts card — the one new device in this reel (§11: one, never two). */
export const ARTS_FROM = 1322;
export const ARTS_LEN = 144;

export const END_CARD_FROM = 1466;
export const END_CARD_LEN = 82;

export const FIGHTERS_REEL_DURATION = 1548; // 51.6s — the read plus the card

/** Two in the whole reel — the Visual System's limit, deliberately not three. */
export const FLASHES = [
  { at: 1080, hold: 2, fall: 7 }, // the turn: onto the face, on "إنت مقاتل"
  { at: 1322, hold: 2, fall: 6 }, // into the arts card
];

/**
 * Burned-in Arabic.
 *
 * Seven lines in 51.6s — sparser than #10's nine in 19.9s, because this read is
 * long and a line on every sentence turns the reel into subtitles. The screen
 * carries a shorter form than the voice speaks; matching them word for word
 * reads flat.
 *
 * Register is Jordanian, matching the take (§14g). Musab generated the voice
 * from the script as written, so no retype was needed — the transcript was
 * checked against the burned lines rather than assumed.
 *
 * Keep every line ≤18 characters: ArabicLine clamps at 80px, so a longer line
 * does not shrink, it overflows.
 */
export type Line = {
  text: string;
  from: number;
  len: number;
  accent?: string;
};

export const LINES: Line[] = [
  { text: "سنة ١٩٩٣", from: 10, len: 120, accent: "١٩٩٣" },
  { text: "أي رياضة أقوى؟", from: 240, len: 78 },
  { text: "٧٩ كيلو", from: 412, len: 84, accent: "٧٩" },
  { text: "اللي صار بعدها", from: 512, len: 86 },
  { text: "مع مين بتتدرّب؟", from: 890, len: 88, accent: "مين" },
  // The share lever. Held 104 frames — longer than any other line in the reel,
  // because it is the one sentence a viewer can repost about himself (§16d).
  { text: "إنت مقاتل", from: 1086, len: 104, accent: "مقاتل" },
  { text: "كل واحد بغرفة", from: 1240, len: 78 },
];
