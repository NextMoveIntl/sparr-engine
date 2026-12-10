/**
 * SparrRingIQReel — the cut list. 60.0s, 1800 frames @ 30.
 *
 * Musab's script, his ElevenLabs take (Hijazi v3), read word for word. The take
 * came back at 70.4s with up to 1.3s of air between phrases; `tighten.py` brought
 * it to 58.3s by shortening SILENCE only — no speech sample removed or sped up.
 * The voice starts at 0.30s so the bell on frame 0 rings alone first.
 *
 * Every number here is a reel frame = round((tight VO second + 0.30) × 30), read
 * off faster-whisper on the tightened take and snapped to the envelope's speech
 * onsets. The SFX cue sheet in sfx.py uses the same seconds. Change both.
 *
 * Structure:
 *   0–168     the silhouette — "the best boxer in the world had one thing"
 *   168–224   RING IQ
 *   224–389   not speed, not power — reading him, then time stops
 *   389–547   when: attack · counter · move · and when to stay calm (SFX drop out)
 *   547–898   it is built, not born — every partner adds a different thing
 *   898–1127  the same two or three people: the same shot, three times
 *   1127–1322 more: experience · people · styles · rounds
 *   1322–1523 Sparr, the app (real UI), double it
 *   1523–1800 the question — who is he? the comment and the send
 */
export const RING_IQ_DURATION = 1800;

export type Shot = {
  src: string;
  from: number;
  len: number;
  drift: [number, number];
  pan?: number;
  trim?: number; // seconds into the graded clip
  rate?: number; // playback rate
  freezeAt?: number; // local frame at which the picture holds
};

export const SHOTS: Shot[] = [
  { src: "speed", from: 224, len: 42, drift: [1.0, 1.06] },
  { src: "power", from: 266, len: 33, drift: [1.07, 1.0], trim: 0.1 },
  // No drift: the HUD is drawn in canvas coordinates over this shot.
  { src: "read", from: 299, len: 90, drift: [1.0, 1.0], rate: 0.5, freezeAt: 64 },
  { src: "attack", from: 389, len: 32, drift: [1.06, 1.0] },
  { src: "counter", from: 421, len: 32, drift: [1.0, 1.06] },
  { src: "move", from: 453, len: 26, drift: [1.06, 1.0] },
  { src: "calm", from: 479, len: 68, drift: [1.0, 1.08], rate: 0.6 },
  { src: "born", from: 571, len: 76, drift: [1.0, 1.07], pan: -16 },
  { src: "build", from: 647, len: 33, drift: [1.07, 1.0] },
  { src: "each", from: 680, len: 79, drift: [1.0, 1.06] },
  { src: "timing", from: 759, len: 33, drift: [1.06, 1.0] },
  { src: "movem", from: 792, len: 33, drift: [1.0, 1.06] },
  { src: "react", from: 825, len: 38, drift: [1.06, 1.0] },
  { src: "style", from: 863, len: 35, drift: [1.0, 1.06] },
  // THE REPEAT. Same file, same in-point, three times — pixel-identical on
  // purpose. The line is "you see the same problems every time"; the picture
  // says it before the voice does (the device from reel #16).
  { src: "same", from: 898, len: 76, drift: [1.0, 1.05] },
  { src: "same", from: 974, len: 54, drift: [1.0, 1.05] },
  { src: "same", from: 1028, len: 99, drift: [1.0, 1.05] },
  { src: "raise", from: 1127, len: 59, drift: [1.0, 1.07] },
  { src: "exp", from: 1186, len: 32, drift: [1.06, 1.0] },
  { src: "people", from: 1218, len: 26, drift: [1.0, 1.06] },
  { src: "styles", from: 1244, len: 34, drift: [1.06, 1.0] },
  { src: "rounds", from: 1278, len: 44, drift: [1.0, 1.07] },
  { src: "double", from: 1475, len: 48, drift: [1.0, 1.07] },
];

/** Type-only scenes (no footage). */
export const SIL_A = { from: 0, len: 168 };
export const TITLE = { from: 168, len: 56 };
export const MOST = { from: 547, len: 24 };
export const SPARR = { from: 1322, len: 60 };
export const PHONE = { from: 1382, len: 93, swap: 50 };
export const SIL_B = { from: 1523, len: 277 };

/** Bone flashes — two in the whole reel, the house limit. */
export const FLASHES = [
  { at: 168, hold: 1, fall: 6 }, // into the title
  { at: 1523, hold: 1, fall: 6 }, // into the question
];

export type Cap = {
  from: number;
  len: number;
  text: string; // "\n" = second line
  accent?: string[];
  kicker?: string;
};

/** House line, bottom-right. Never two on screen at once. */
export const CAPS: Cap[] = [
  { from: 299, len: 64, text: "يعرف شو خصمه رح يعمل" },
  { from: 575, len: 72, text: "مش إشي بتنولد فيه", kicker: "RING IQ" },
  { from: 680, len: 48, text: "كل شخص بتتدرب معه" },
  { from: 728, len: 31, text: "بعلمك إشي جديد", accent: ["جديد"] },
  { from: 898, len: 76, text: "سبار مرة بالأسبوع" },
  { from: 974, len: 54, text: "نفس الشخصين\nأو التلاتة" },
  { from: 1028, len: 99, text: "نفس المشاكل\nكل مرة", accent: ["كل", "مرة"] },
  { from: 1127, len: 59, text: "بدك ترفع\nالـ RING IQ تبعك؟", accent: ["RING", "IQ"] },
  { from: 1382, len: 50, text: "تلاقي ناس أكثر تتمرّن" },
  { from: 1432, len: 43, text: "وتلعب معهم سبار", accent: ["سبار"] },
];

export type Pop = {
  from: number;
  len: number;
  text: string;
  accent?: string[];
  kicker?: string;
  y?: number; // centre line of the word, canvas px
  strikeAt?: number; // local frame the red strike crosses it
  wordAt?: number; // local frame the word lands (kicker shows from 0)
};

/** Centre words — the beats the voice hits. */
export const POPS: Pop[] = [
  { from: 224, len: 42, text: "سرعة إيده", kicker: "مش", strikeAt: 15 },
  { from: 266, len: 33, text: "قوة ضربته", kicker: "ولا", strikeAt: 13 },
  { from: 363, len: 26, text: "قبل ما يعمله", accent: ["قبل"], y: 420 },
  { from: 389, len: 32, text: "يهاجم", kicker: "متى" },
  { from: 421, len: 32, text: "كاونتر", kicker: "متى" },
  { from: 453, len: 26, text: "يتحرك", kicker: "متى" },
  { from: 479, len: 68, text: "يضل هادي", kicker: "ومتى", accent: ["هادي"], wordAt: 22 },
  { from: 647, len: 33, text: "إنت بتبنيه", accent: ["بتبنيه"] },
  { from: 1186, len: 32, text: "خبرة أكثر", accent: ["أكثر"] },
  { from: 1218, len: 26, text: "ناس أكثر", accent: ["أكثر"] },
  { from: 1244, len: 34, text: "ستايلات أكثر", accent: ["أكثر"] },
  { from: 1278, len: 44, text: "راوندات أكثر", accent: ["أكثر"] },
  { from: 1475, len: 48, text: "وتضاعف خبرتك", accent: ["وتضاعف"] },
];

/** What each different partner leaves you with — stacked as they arrive. */
export const CHIPS = { from: 759, len: 139, items: [
  { at: 0, text: "توقيت مختلف" },
  { at: 33, text: "حركة مختلفة" },
  { at: 66, text: "ردة فعل مختلفة" },
  { at: 104, text: "ستايل مختلف" },
] };

/**
 * The RING IQ meter — 12 segments, top of frame. It is the reel's one new
 * device: it fills as different people arrive, STALLS on the same ones, and
 * fills again when the variety comes back.
 * [reel frame, segments lit]
 */
export const METER = {
  from: 647,
  to: 1523,
  hide: [[1322, 1475]] as [number, number][],
  steps: [
    [647, 1], [728, 2], [759, 4], [792, 5], [825, 7], [863, 8],
    [1186, 9], [1218, 10], [1244, 11], [1278, 12],
  ] as [number, number][],
  // the stall: red flicker on the third repeat, under the buzz
  stall: { at: 1068, len: 15 },
  weeks: [[898, "WEEK 01"], [974, "WEEK 02"], [1028, "WEEK 03"]] as [number, string][],
  weeksTo: 1127,
  double: 1475,
};
