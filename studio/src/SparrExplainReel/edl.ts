/**
 * SparrExplainReel — reel #13. The cut list, in one file, so the edit can be
 * retimed against the read without touching layout code.
 *
 * 2400f / 80.0s. The longest Sparr reel by more than double, and the length is
 * the brief: "actually explain the damn app not just wierd hints, we are dealing
 * with local poor people who need details."
 *
 * ✅ CUT TO THE READ. The delivered voice is 77.30s assembled from two
 * ElevenLabs takes (the script ran past the 1,000-character limit with harakat
 * on it). Every frame number below sits inside a measured pause — a 30ms RMS
 * envelope located all 33 spoken blocks, and faster-whisper labelled each one,
 * so nothing here was placed by ear. The end card holds 3.0s past the last word.
 *
 * WHY IT IS A SEQUENCE AND NOT A LIST — the test the launch reel failed with
 * 520 reach and one follow. Map → join → host → scan → record → "your profile
 * is your CV". Every beat is caused by the one before it and the last beat is a
 * payoff, not a recap. Reorder any two and the reel stops making sense.
 *
 * THE ONE NEW DEVICE IS THE STEPS CARD, and it is what makes 80 seconds
 * survivable. It appears at 307 listing three numbered steps and a FOURTH row
 * that is blank — planted under "وآخر خطوة هي أهم إشي فيه" — and it returns at
 * 1337, on the turn line, to fill that row in with السجل. A viewer who has seen
 * the card knows where he is and knows something is still owed him. Two new
 * devices would be decoration; there is exactly one.
 *
 * ⚠️ ONE FRAME SPACE IN THIS FILE. Every number is a GLOBAL frame. Reel #11's
 * silent bug was two frame spaces in one EDL.
 *
 * PRODUCT UI ON BONE, FOOTAGE ON INK, ALTERNATING. Bone is a GROUND here, not a
 * beat (§11) — a screenshot floated on ink is the black-void problem that
 * archived the grid. The flash count does not move: still exactly two, at the
 * two structural turns (231, the product arrives; 1419, the record arrives).
 *
 * ⚠️ NO LINE INDICTS THE VIEWER. The hook is `نفس الأربع شباب` and the second
 * line moves the blame onto the missing network — ما في إشي بعرّفك عليهم — never
 * onto him, his gym or his country. Standing rule since #11.
 *
 * THE SHARE LEVER is the last spoken line, `ناقصكم واحد ثالث`, burned over the
 * same pair the reel opened on. A repeat the copy motivates is an argument, not
 * a shortage — and a new face there would have contradicted the line.
 */

export type Shot = {
  src: string;
  from: number;
  len: number;
  /** start scale -> end scale, applied linearly across the shot */
  drift: [number, number];
  /** slow horizontal pan in px across the shot */
  pan?: number;
  /** seconds to skip into the graded clip */
  trim?: number;
};

/**
 * A product page: the app's own capture on a light ground.
 *
 * `focus` is what replaces the screen recording this reel never got. It is a
 * literal CROP RECTANGLE in source fractions — x, y, w, h — and the plate takes
 * that rectangle's shape, so a still behaves like a camera moving over a phone
 * and every part of the screen is reachable. Nothing is drawn, added or faked:
 * every pixel on screen is the shipped app.
 *
 * Android captures are 720px wide, so their crops are FULL WIDTH (w: 1), which
 * holds the on-screen upscale at 1.25x. See ProductPage's PLATE_W.
 */
export type Page = {
  src: string;
  from: number;
  len: number;
  num?: string;
  headline?: string;
  accent?: string;
  ground?: "bone" | "paper";
  focus?: { x: number; y: number; w: number; h: number; plateW?: number };
  /** hide the header block entirely — used when a page is a pure push */
  bare?: boolean;
};

export type Statement = {
  text: string;
  from: number;
  len: number;
  accent?: string;
  kicker?: string;
  ground?: "bone" | "paper";
};

export type Line = { text: string; from: number; len: number; accent?: string };

// ---------------------------------------------------------------------------
// LIVE SHOTS — six graded masters, none of them used in #7, #9, #10, #11 or #12
// ---------------------------------------------------------------------------
export const SHOTS: Shot[] = [
  // THE HOOK. Two fighters who obviously train together — the picture is not a
  // complaint, it is the thing the viewer likes about his week.
  { src: "01_pair", from: 0, len: 118, drift: [1.0, 1.06] },
  // A floor full of people who do not know each other. The missing network.
  { src: "02_room", from: 118, len: 113, drift: [1.06, 1.0], pan: -20 },

  // "مش بس حكيت إنك جاي" — arrival, which is the claim the QR settles.
  { src: "03_arrive", from: 1270, len: 67, drift: [1.0, 1.055] },

  // What a stranger is deciding when he reads your record.
  { src: "04_face", from: 1560, len: 100, drift: [1.05, 1.0], trim: 0.3 },
  { src: "05_pair2", from: 1660, len: 60, drift: [1.0, 1.06] },
  // The emptiest frame in the reel, under "ولا بيختفي", and the shortest.
  { src: "06_quiet", from: 1720, len: 48, drift: [1.06, 1.0], pan: 16 },

  // The same pair as frame 0, now with a third man missing. The loop closing.
  { src: "01b_pair", from: 2237, len: 93, drift: [1.0, 1.05] },
];

// ---------------------------------------------------------------------------
// PRODUCT PAGES — every pixel is the shipped app, nothing drawn
// ---------------------------------------------------------------------------
export const PAGES: Page[] = [
  // ---- STEP 1 — THE MAP ---------------------------------------------------
  { src: "01_map", from: 385, len: 54, num: "١", headline: "الخريطة", ground: "bone" },
  // Three pushes across three real pins while the voice names the session
  // types. The pins ARE the types — that is why there are no drawn chips here.
  { src: "01_map", from: 439, len: 48, bare: true, ground: "bone", focus: { x: 0.05, y: 0.100, w: 0.90, h: 0.300 } },
  { src: "01_map", from: 487, len: 48, bare: true, ground: "bone", focus: { x: 0.05, y: 0.220, w: 0.90, h: 0.300 } },
  { src: "01_map", from: 535, len: 55, bare: true, ground: "bone", focus: { x: 0.05, y: 0.340, w: 0.90, h: 0.300 } },
  // Pull back out: who, where, what time — the whole board again.
  { src: "01_map", from: 590, len: 79, bare: true, ground: "bone", focus: { x: 0.00, y: 0.020, w: 1.00, h: 0.720 } },

  // ---- STEP 2 — JOIN, OR HOST YOUR OWN ------------------------------------
  { src: "01_map", from: 669, len: 131, num: "٢", headline: "انضم", ground: "paper", focus: { x: 0.08, y: 0.300, w: 0.84, h: 0.300 } },
  { src: "02_host", from: 800, len: 67, num: "٢", headline: "أو اعملها إنت", ground: "bone" },
  // The four fields, cut to the four nouns. 23 frames each, because the voice
  // gives them 0.76s each — the montage is the sentence, not decoration.
  { src: "02_host", from: 867, len: 23, bare: true, ground: "bone", focus: { x: 0.00, y: 0.575, w: 1.00, h: 0.145 } },
  { src: "03_when", from: 890, len: 23, bare: true, ground: "bone", focus: { x: 0.00, y: 0.295, w: 1.00, h: 0.150 } },
  { src: "04_place", from: 913, len: 23, bare: true, ground: "bone", focus: { x: 0.00, y: 0.330, w: 1.00, h: 0.220 } },
  { src: "02_host", from: 936, len: 22, bare: true, ground: "bone", focus: { x: 0.00, y: 0.185, w: 1.00, h: 0.280 } },
  // Publish. The app's own red button, held long enough to be read.
  { src: "02_host", from: 958, len: 62, bare: true, ground: "bone", focus: { x: 0.00, y: 0.880, w: 1.00, h: 0.120 } },

  // ---- STEP 3 — THE CODE --------------------------------------------------
  { src: "05_qr", from: 1084, len: 66, num: "٣", headline: "امسح الكود", ground: "bone" },
  { src: "05_qr", from: 1150, len: 60, bare: true, ground: "bone", focus: { x: 0.00, y: 0.355, w: 1.00, h: 0.370 } },
  // The green line. This is the only green in the reel and it is the app's own.
  { src: "05_qr", from: 1210, len: 60, bare: true, ground: "bone", focus: { x: 0.00, y: 0.762, w: 1.00, h: 0.076 } },

  // ---- THE RECORD ---------------------------------------------------------
  // Cropped above the reliability card ON PURPOSE. The page shows who you are;
  // the number is the next shot'''s reveal, not this one'''s furniture. It also takes
  // "1 JOINED" and three repeats of the same face out of the reel entirely.
  { src: "06_profile_top", from: 1419, len: 71, num: "٤", headline: "السجل", accent: "السجل", ground: "bone" },
  // 100% RELIABILITY, framed so the ring fills the frame. The payoff of the
  // loop planted at 307, and the one number the whole reel exists to show.
  { src: "06_profile", from: 1490, len: 70, bare: true, ground: "bone", focus: { x: 0.03, y: 0.684, w: 0.50, h: 0.084, plateW: 720 } },
  // Weight, level, years, city — the bio row, under the enumeration.
  { src: "06_profile", from: 1768, len: 70, bare: true, ground: "bone", focus: { x: 0.02, y: 0.440, w: 0.96, h: 0.200 } },

  // ---- THE OBJECTION — an empty map, in Arabic ----------------------------
  // The app's own Arabic build, and a real map with nothing on it. The reel
  // says the awkward thing out loud before the first commenter can.
  { src: "07_empty", from: 1922, len: 73, num: "", headline: "وإذا كانت فاضية؟", ground: "paper" },
  { src: "07_empty", from: 1995, len: 70, bare: true, ground: "paper", focus: { x: 0.00, y: 0.780, w: 1.00, h: 0.125 } },
  { src: "04_place", from: 2065, len: 66, bare: true, ground: "bone", focus: { x: 0.00, y: 0.300, w: 1.00, h: 0.300 } },
];

// ---------------------------------------------------------------------------
// STATEMENT PAGES — type on a light ground, no screen
// ---------------------------------------------------------------------------
export const STATEMENTS: Statement[] = [
  // ببلاش returns here as TYPE. The word was cut from the voice because the
  // engine could not say it — the doubled b-b is a cluster no spelling
  // expresses — and a claim the voice cannot hold at quality belongs in the
  // picture. It is louder here than it would have been spoken.
  { text: "ببلاش", from: 1020, len: 64, accent: "ببلاش", kicker: "بدون اشتراك، وبدون ما تستأذن حدا", ground: "paper" },
  // The strongest line in the script, given the only frame with nothing else on it.
  { text: "بروفايلك سيرتك الذاتية", from: 1838, len: 84, accent: "سيرتك", kicker: "كملاكم", ground: "bone" },
];

// ---------------------------------------------------------------------------
// THE STEPS CARD — planted at 307, paid off at 1337
// ---------------------------------------------------------------------------
export const CARDS = [
  { from: 307, len: 78, reveal: false },
  // Covers the turn line AND the 1.1s seam between the two takes. The silence
  // is the card sitting there with one row still blank; that is the only place
  // in the reel where two separately generated takes cannot betray themselves.
  { from: 1337, len: 82, reveal: true },
];

export const BRAND_FROM = 231;
export const BRAND_LEN = 76;

export const END_CARD: { from: number; len: number; variant: "cta" | "close" }[] = [
  { from: 2131, len: 106, variant: "cta" },
  { from: 2330, len: 70, variant: "close" },
];

/** Two. At the two structural turns, and nowhere else. */
export const FLASHES = [
  { at: 231, hold: 2, fall: 7 }, // the product arrives
  { at: 1419, hold: 2, fall: 7 }, // the record arrives
];

/** Burned Arabic — on the live shots only. The product pages carry their own
 *  headline, and two type systems on one frame is clutter. */
/**
 * ⚠️ EVERY LINE HERE IS 16 CHARACTERS OR FEWER, and that is a hard constraint
 * rather than a style. The type component floors its size at 80px, so a longer
 * line does not shrink to fit — it overflows the canvas and loses its last word
 * off the left edge. The house component does that ON PURPOSE ("overflow loudly
 * in QA rather than wrap silently"), which means the copy has to be cut, not the
 * type. Two lines here were written long and were rewritten shorter: the burned
 * line is never a subtitle of the voice, it is the one phrase worth reading with
 * the sound off.
 */
export const LINES: Line[] = [
  { text: "نفس الأربع شباب", from: 16, len: 96, accent: "نفس" },
  { text: "محدا عرّفك عليهم", from: 134, len: 90, accent: "محدا" },
  { text: "بيشوف سجلّك", from: 1582, len: 74, accent: "سجلّك" },
  { text: "ولا بيختفي", from: 1726, len: 38 },
  { text: "ناقصكم واحد ثالث", from: 2256, len: 68, accent: "ثالث" },
];

export const EXPLAIN_REEL_DURATION = 2400; // 80.0s
