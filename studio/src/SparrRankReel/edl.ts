/**
 * SparrRankReel — the cut list. Reel #16, "٣ خبرات، ٥٠ مرة".
 *
 * ✅ CUT TO THE DELIVERED READ. Musab's ElevenLabs v3 take (one generation,
 * Jordanian) came back at **87.9s** against a ~55s estimate — the words and the
 * order are right, the voice simply leaves 0.4–1.3s of air between almost every
 * phrase. A 91s reel is double this account's house length.
 *
 * So the read was TIGHTENED, not cut: `tighten.py` shortens every inter-phrase
 * silence to 0.26s (0.55–0.60s for the three story pauses the picture lands on)
 * and **removes no speech whatsoever** — 88.0s → 68.6s, 19.2s of air. That obeys
 * the playbook rule exactly: you may shorten a pause, never a sentence.
 *
 * Every `from` below is then arithmetic, not judgement. `map_cut.py` takes the
 * faster-whisper word times on the original take, subtracts the silence removed
 * before each one, and prints the frame. The boundaries come from the
 * transcript rather than from an RMS envelope because this take breaks into 53
 * segments, not 15, and guessing which map onto which is how every cut in a reel
 * ends up on the wrong word.
 *
 * Structure — a ranking with a spine that is not the ranking, in five moves:
 *   1  0.0–8.8s    the question, and the measure the answer is ranked on
 *   2  8.8–19.0s   ٣ then ٢ — the two you can fix without anybody
 *   -  19.0s       FLASH — into ١
 *   3  19.0–32.8s  ١, why it is first, and the three things only it does
 *   -  32.8s       FLASH — the turn, onto the repeat
 *   4  32.8–45.6s  the same shot, four more times, and the arithmetic over it
 *   5  45.6–71.3s  the test, the gym let off the hook, the fix, the product,
 *                  the send
 *
 * `drift` is the slow linear push; direction alternates so no two consecutive
 * cuts move the same way. Graded intermediates are 1188x2112 — 110% of canvas.
 * NOTHING HERE MAY EXCEED 1.10.
 */
import type { Shot } from "../SparrPartnerReel/edl";

export type { Shot };

/**
 * THE SPINE SHOT, and the one deliberate repeat in the film.
 *
 * `01_hook` is cut in six times — once as the hook, once as the turn, four
 * times as the stutter under the arithmetic — and every cut starts at the same
 * frame of the same graded file, so all of them are pixel-identical.
 *
 * Musab spotted it on the silent cut without being told: *"one of the scenes
 * keeps replaying idk if that was on purpose."* That is the device working. The
 * reel's whole claim is that you do the same session with the same person every
 * week, and the picture says it before the voice does. Every OTHER shot here is
 * a master that has never been in a Sparr film.
 *
 * ⚠️ If it still reads as a fault once the voice explains it, drop the stutter
 * from four to two — do NOT change the in-point, because a *different* frame of
 * the same shot is worse than a repeat: it reads as a continuity error instead
 * of as a device.
 */
const HOOK = "01_hook";

export const SHOTS: Shot[] = [
  // ---- 1. the question ---------------------------------------------------
  // Two fighters mid-exchange, close, smoke-lit. Motion on frame 0, no logo.
  // Two figures still read as two figures at 200px; a macro glove does not.
  { src: HOOK, from: 0, len: 160, drift: [1.0, 1.08] },

  // 160–263 is the measure card — type on ink, no clip. See MeasureCard.

  // ---- 2. ٣ and ٢ --------------------------------------------------------
  // A floodlit track at night, one silhouette, nobody else in frame. The shot
  // IS the line ("ما بتحتاج ولا إنسان"), and it is the darkest clip in the film
  // on purpose — the emptiness is the content, not a grading miss. The push
  // goes IN so the figure grows as the line lands; he is too small otherwise.
  { src: "02_night", from: 263, len: 148, drift: [1.015, 1.095], pan: -22, trim: 0.15 },

  // The coach's hands. One other person — and he is working for you.
  { src: "03_mitts", from: 411, len: 160, drift: [1.0, 1.07] },

  // ---- 3. ١, and why ------------------------------------------------------
  // ONE CONTINUOUS SHOT, 7.0s, across the rank card AND the reason. The cut
  // lands on "الأول", the card sits on it, and then nothing cuts while the
  // argument is being made — a cut under a reason is a cut under the only
  // sentence the viewer has to follow.
  { src: "04_spar", from: 571, len: 211, drift: [1.09, 1.005] },

  // ---- the three things only sparring does, one cut per clause -----------
  // "الكيس ما بيضربك" — a bag taking punches and doing nothing back.
  { src: "05_bag", from: 782, len: 32, drift: [1.0, 1.06] },
  // "وبالباد إنت عارف شو جاي" — the mitts again, and the repeat is the point:
  // pads are a thing you have already seen, which is exactly the claim.
  { src: "03_mitts", from: 814, len: 55, drift: [1.06, 1.0], trim: 5.45 },
  // "بالسبارينغ بس، في حدا عم بيدوّر على غلطك" — a DIFFERENT pair from the
  // hook, so the eye reads "sparring" the category and not "that shot again".
  // The longest of the three: the list accelerates into the one that matters.
  { src: "08_newA", from: 869, len: 116, drift: [1.0, 1.075] },

  // ---- 4. the turn, and the arithmetic ------------------------------------
  // The hook, returned, from frame 0 of the same graded file.
  { src: HOOK, from: 985, len: 145, drift: [1.0, 1.06] },

  // Four stutters: week / week / week / week. Same in-point, same length, same
  // direction of drift — the sameness is the joke and any variation kills it.
  { src: HOOK, from: 1130, len: 60, drift: [1.0, 1.04] },
  { src: HOOK, from: 1190, len: 60, drift: [1.0, 1.04] },
  { src: HOOK, from: 1250, len: 60, drift: [1.0, 1.04] },
  { src: HOOK, from: 1310, len: 59, drift: [1.0, 1.04] },

  // ---- 5. the test, the gym, the fix, the product, the send --------------
  // The held face. Spent, eyes closed, on the ropes. No cut under this line.
  { src: "06_face", from: 1369, len: 89, drift: [1.05, 1.0], trim: 0.3 },

  // The whole hall at once — walls, ceiling, the size of the place. Under
  // "ناديك فيه ١٥ واحد، مش ١٥٠", the line that keeps the reel from reading as
  // an attack on his gym.
  { src: "07_hall", from: 1458, len: 151, drift: [1.0, 1.07], pan: 18 },

  // Three new faces, one per clause — ساوث بو / أطول منك / واحد بيصارع. Three
  // different rooms, and the lengths follow the read rather than being equal.
  { src: "13_newD", from: 1609, len: 47, drift: [1.05, 1.0] },
  { src: "09_newB", from: 1656, len: 25, drift: [1.0, 1.05] },
  { src: "10_newC", from: 1681, len: 47, drift: [1.05, 1.0] },

  // Sparr. A room with several people in it, none of them seen before.
  { src: "11_room", from: 1728, len: 212, drift: [1.0, 1.08], trim: 0.2 },

  // The recipient, on screen: two training partners on a bench, talking. The
  // only warm frame in the film, and the one being sent.
  { src: "12_two", from: 1940, len: 97, drift: [1.07, 1.0] },
];

/** The spine declared out loud — type on ink, the one card with no picture. */
export const MEASURE_FROM = 160;
export const MEASURE_LEN = 103;

/** ٣ / ٢ / ١ — type, not a device. Sits over the shot, never replaces it. */
export type Rank = { n: string; label: string; from: number; len: number; red?: boolean };
export const RANKS: Rank[] = [
  { n: "٣", label: "اللياقة", from: 268, len: 120 },
  { n: "٢", label: "التكنيك", from: 416, len: 130 },
  // The loudest frame in the reel. The only red numeral. Held long enough to
  // cover both "الأول" and the word "السبارينغ" that lands 0.6s behind it.
  { n: "١", label: "السبارينغ", from: 575, len: 110, red: true },
];

/** The payoff. ٥٠ سبارينغ, then ٣ خبرات over ٥٠ مرة — never as a ratio. */
export const NUMBER_FROM = 1130;
export const NUMBER_LEN = 239;

/** The one new device: the app's own intensity words, typed, never screenshotted. */
export const INTENSITY_FROM = 1854;
export const INTENSITY_LEN = 86;

export const END_CARD_FROM = 2037;
export const END_CARD_LEN = 102;

export const RANK_REEL_DURATION = 2139; // 71.3s — the tightened read plus the card

/** Two in the whole reel — the Visual System's limit, deliberately not three. */
export const FLASHES = [
  { at: 571, hold: 2, fall: 7 }, // into ١ — the loudest cut in the film
  { at: 985, hold: 2, fall: 6 }, // the turn: onto the repeat
];

/**
 * Burned-in Arabic.
 *
 * Six lines in 71.3s, far sparser than the voice. The screen carries a SHORTER
 * form than the read speaks — matching them word for word turns a reel into
 * subtitles and reads flat.
 *
 * ⚠️ Every line here is ≤15 characters, and that is a hard constraint, not a
 * style: ArabicLine clamps its size at 80px, so a line that does not fit does
 * not shrink — it overflows the 904px safe width silently. `معلومة ما كنت
 * تعرفها` (20ch) and `ابعت له هذا الفيديو` (19ch) were both cut down for this
 * reason, not for rhythm.
 */
export type Line = {
  text: string;
  from: number;
  len: number;
  accent?: string;
};

export const LINES: Line[] = [
  // from: 2 — "frame 0 is the hook, and it is text" is a playbook rule, and
  // half a second of picture before the line is half a second in which the
  // viewer has been given nothing to finish in his head.
  { text: "أهم ٣ تمارين", from: 2, len: 140, accent: "٣" },
  // The reason ١ is ١. Sits over the second half of the long sparring shot.
  { text: "معلومة جديدة", from: 690, len: 92, accent: "معلومة" },
  // The turn. Short on purpose — the voice is doing the work here.
  { text: "نفس الشخص", from: 995, len: 125, accent: "نفس" },
  // The test. A question the viewer answers in his head before it finishes.
  { text: "إمتى آخر مرة؟", from: 1412, len: 92, accent: "إمتى" },
  // The gym let off the hook, as arithmetic rather than as an opinion.
  { text: "١٥ مش ١٥٠", from: 1512, len: 92, accent: "١٥٠" },
  // The share lever, and the longest-held line in the reel — the one sentence
  // that asks the viewer to do something with another person.
  { text: "ابعت له الفيديو", from: 1948, len: 89, accent: "ابعت" },
];
