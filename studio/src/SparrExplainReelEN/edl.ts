/**
 * SparrExplainReelEN — the English explainer. 110.5s / 3315f @ 30fps.
 *
 * Brief (Musab, 2026-09-22): explain the app's whole idea like the Arabic explainer
 * (#13), show real UI, and get the viewer to share it — the new parts are Find Fighters
 * and the five-nearest invite. VO is one ElevenLabs v3 take ("Adam"), 107.47s,
 * transcribed with faster-whisper; every frame number below sits on a measured word.
 *
 * Structure is #13's, because it held an 80s reel: frame 0 is the viewer's own week,
 * an open loop at 0:13 ("stay for the last step") that is also the table of contents,
 * paid off at 1:27 — and the payoff is the share, so the ask IS the last step.
 *
 * ⚠️ ONE FRAME SPACE. Every number is a GLOBAL frame (seconds × 30).
 * ⚠️ Every screen of another fighter is redacted (prep.py): avatars blurred, handles
 *    covered, never replaced. Musab's own profile is the only face shown.
 */
export const FPS = 30;
export const EN_REEL_DURATION = 3315; // 110.5s
const f = (s: number) => Math.round(s * FPS);

export type Rect = [number, number, number, number]; // x, y, w, h in source fractions

export type Shot = { src: string; from: number; len: number; drift: [number, number]; pan?: number; trim?: number };

export type CamKey = { at: number; r: Rect; dur?: number };
export type Tap = { at: number; x: number; y: number };
export type Cam = {
  src: string;
  from: number;
  len: number;
  keys: CamKey[]; // `at` is LOCAL to the page
  num?: string;
  headline?: string;
  accent?: string;
  taps?: Tap[];
  sweep?: { at: number; len: number; y0: number; y1: number };
  ground?: "bone" | "paper";
};

export type Line = { text: string; from: number; len: number; accent?: string };
export type Statement = {
  from: number;
  len: number;
  words: { t: string; at: number; red?: boolean }[]; // at = local frame the word lands
  kicker?: string;
  kickerAt?: number;
  ground: "ink" | "bone";
  size?: number;
  stack?: boolean;
  /** a word already said steps back to steel — for a list, not a sentence */
  dim?: boolean;
};

export const SRC: Record<string, [number, number]> = {
  "01_map": [1170, 2412],
  "02_host": [720, 1534],
  "03_when": [720, 1534],
  "04_place": [720, 1534],
  "05_qr": [720, 1534],
  "06_profile": [1170, 2412],
  "06_profile_top": [1170, 1640],
  "10_live": [1170, 2532],
  "11_invite": [1170, 2532],
  "12_find": [1170, 2532],
  "13_filter": [1170, 2532],
};

const FULL: Rect = [0, 0, 1, 1];

// ---------------------------------------------------------------------------
// FOOTAGE — thirteen graded masters, none in any earlier Sparr reel
// ---------------------------------------------------------------------------
export const SHOTS: Shot[] = [
  { src: "01_hook", from: 0, len: f(5.0), drift: [1.0, 1.07] },
  { src: "02_crowd", from: f(5.0), len: f(7.05) - f(5.0), drift: [1.07, 1.0], pan: -24 },
  { src: "03_alone", from: f(7.05), len: f(9.7) - f(7.05), drift: [1.0, 1.06] },
  // "get directions"
  { src: "04_go", from: f(29.8), len: f(31.2) - f(29.8), drift: [1.0, 1.06], pan: 18 },
  // step 3 — you show up
  { src: "05_arrive", from: f(51.7), len: f(53.7) - f(51.7), drift: [1.06, 1.0] },
  { src: "06_face", from: f(65.6), len: f(68.3) - f(65.6), drift: [1.0, 1.06] },
  { src: "07_comes", from: f(68.3), len: f(70.6) - f(68.3), drift: [1.06, 1.0] },
  { src: "08_gone", from: f(70.6), len: f(73.1) - f(70.6), drift: [1.0, 1.08] },
  // the last step
  { src: "09_phone", from: f(94.4), len: f(96.0) - f(94.4), drift: [1.0, 1.06] },
  { src: "10_lit", from: f(96.0), len: f(97.1) - f(96.0), drift: [1.04, 1.09] },
  { src: "11_pair", from: f(97.1), len: f(99.5) - f(97.1), drift: [1.06, 1.0], pan: -16 },
  { src: "12_chat", from: f(99.5), len: f(100.9) - f(99.5), drift: [1.0, 1.06] },
  { src: "13_night", from: f(100.9), len: f(104.2) - f(100.9), drift: [1.0, 1.08] },
];

// ---------------------------------------------------------------------------
// PRODUCT — a camera moving over the shipped app. Zooms are eased moves between
// crop rects, taps are placed on the frame the voice says the verb.
// ---------------------------------------------------------------------------
const L = (from: number, s: number) => f(s) - from; // local frame of an absolute second

const MAP1 = f(16.3);
const MAP2 = f(24.9);
const HOST = f(31.2);
const LIVE = f(42.5);
const INV = f(48.3);
const QR = f(53.7);
const PRO = f(60.7);
const FIND = f(73.1);
const FILT = f(78.3);
const FIND2 = f(79.6);
const INV2 = f(83.8);

export const CAMS: Cam[] = [
  // ---- STEP 1 — THE MAP --------------------------------------------------
  {
    src: "01_map", from: MAP1, len: f(21.9) - MAP1, num: "01", headline: "THE MAP", accent: "MAP",
    keys: [
      { at: 0, r: FULL },
      // "every pin is a real session near you" — push onto the pins
      { at: L(MAP1, 19.3), r: [0.05, 0.14, 0.9, 0.36], dur: 18 },
    ],
    taps: [{ at: L(MAP1, 20.4), x: 0.29, y: 0.222 }],
  },
  {
    // "sparring, open mat, pad work, conditioning" — each chip tapped on its word
    src: "02_host", from: f(21.9), len: MAP2 - f(21.9),
    keys: [{ at: 0, r: [0, 0.17, 1, 0.26] }],
    taps: [
      { at: L(f(21.9), 22.0), x: 0.24, y: 0.228 },
      { at: L(f(21.9), 22.74), x: 0.567, y: 0.291 },
      { at: L(f(21.9), 23.48), x: 0.53, y: 0.228 },
      { at: L(f(21.9), 24.18), x: 0.26, y: 0.354 },
    ],
  },
  {
    // "who's running it, where, what time" — pull back out, then "tap. join."
    src: "01_map", from: MAP2, len: f(29.8) - MAP2,
    keys: [
      { at: 0, r: [0, 0.05, 1, 0.8] },
      { at: L(MAP2, 27.2), r: [0.3, 0.3, 0.6, 0.25], dur: 18 },
    ],
    taps: [{ at: L(MAP2, 28.56), x: 0.59, y: 0.41 }, { at: L(MAP2, 29.08), x: 0.59, y: 0.41 }],
  },

  // ---- STEP 2 — HOST YOUR OWN --------------------------------------------
  {
    src: "02_host", from: HOST, len: f(33.1) - HOST, num: "02", headline: "HOST YOUR OWN", accent: "HOST",
    keys: [{ at: 0, r: FULL }],
  },
  // "name it" / "pick the time" / "drop the pin" — the montage IS the sentence
  { src: "02_host", from: f(33.1), len: f(33.8) - f(33.1), keys: [{ at: 0, r: [0, 0.6, 1, 0.1] }] },
  { src: "03_when", from: f(33.8), len: f(34.5) - f(33.8), keys: [{ at: 0, r: [0, 0.295, 1, 0.15] }] },
  {
    src: "04_place", from: f(34.5), len: f(35.5) - f(34.5), keys: [{ at: 0, r: [0, 0.26, 1, 0.36] }],
    taps: [{ at: L(f(34.5), 34.96), x: 0.5, y: 0.425 }],
  },
  {
    // "choose how hard it goes" — the three intensity chips
    src: "02_host", from: f(35.5), len: f(37.1) - f(35.5),
    keys: [{ at: 0, r: [0, 0.46, 1, 0.13] }, { at: 20, r: [0, 0.495, 0.62, 0.09], dur: 16 }],
    taps: [{ at: L(f(35.5), 36.2), x: 0.143, y: 0.54 }],
  },

  // ---- THE INVITE ----------------------------------------------------------
  {
    src: "10_live", from: LIVE, len: INV - LIVE,
    keys: [
      { at: 0, r: [0, 0.03, 1, 0.26] },
      // "Sparr finds the five fighters closest to your spot"
      { at: L(LIVE, 44.3), r: [0, 0.25, 1, 0.52], dur: 20 },
      // "and tells them directly" — the app's own sentence
      { at: L(LIVE, 47.6), r: [0, 0.255, 1, 0.1], dur: 14 },
    ],
  },
  {
    src: "11_invite", from: INV, len: f(51.7) - INV,
    keys: [
      { at: 0, r: [0, 0.34, 1, 0.45] },
      // "one tap. invite five."
      { at: L(INV, 49.2), r: [0, 0.8, 1, 0.13], dur: 14 },
    ],
    taps: [{ at: L(INV, 50.2), x: 0.5, y: 0.867 }],
  },

  // ---- STEP 3 — SCAN IN -----------------------------------------------------
  {
    src: "05_qr", from: QR, len: PRO - QR, num: "03", headline: "SCAN IN", accent: "SCAN",
    keys: [
      { at: 0, r: FULL },
      { at: L(QR, 55.3), r: [0.1, 0.33, 0.8, 0.4], dur: 18 },
      // "now it's proof you came"
      { at: L(QR, 57.6), r: [0, 0.755, 1, 0.07], dur: 16 },
    ],
    sweep: { at: L(QR, 56.1), len: 26, y0: 0.39, y1: 0.68 },
  },
  {
    src: "06_profile", from: PRO, len: f(65.6) - PRO, num: "", headline: "YOUR RECORD", accent: "RECORD",
    keys: [
      { at: 0, r: [0, 0, 1, 0.72] },
      // "with how often you actually show up"
      { at: L(PRO, 63.5), r: [0.02, 0.675, 0.6, 0.1], dur: 20 },
    ],
  },

  // ---- STEP 4 — FIND FIGHTERS -------------------------------------------------
  {
    src: "12_find", from: FIND, len: FILT - FIND, num: "04", headline: "FIND FIGHTERS", accent: "FIGHTERS",
    keys: [
      { at: 0, r: FULL },
      // "everyone training near you, nearest first"
      { at: L(FIND, 75.4), r: [0, 0.56, 1, 0.4], dur: 20 },
    ],
  },
  {
    src: "13_filter", from: FILT, len: FIND2 - FILT,
    keys: [{ at: 0, r: [0, 0.15, 1, 0.22] }],
    taps: [{ at: L(FILT, 78.5), x: 0.347, y: 0.22 }],
  },
  {
    // "the people you've trained with are right there. follow them."
    src: "12_find", from: FIND2, len: INV2 - FIND2,
    keys: [
      { at: 0, r: [0, 0.27, 1, 0.14] },
      { at: L(FIND2, 81.7), r: [0, 0.6, 1, 0.14], dur: 14 },
    ],
    taps: [{ at: L(FIND2, 82.05), x: 0.767, y: 0.658 }],
  },
  {
    // "next session, they're the ones you invite"
    src: "11_invite", from: INV2, len: f(86.7) - INV2,
    keys: [{ at: 0, r: [0, 0.14, 1, 0.8] }, { at: L(INV2, 85.0), r: [0, 0.34, 1, 0.45], dur: 20 }],
  },
];

// ---------------------------------------------------------------------------
// TYPE
// ---------------------------------------------------------------------------
export const STATEMENTS: Statement[] = [
  // "light. hard. or war." — the app's own three words, each on its syllable
  {
    from: f(37.1), len: f(39.6) - f(37.1), ground: "ink", size: 250, stack: true, dim: true,
    words: [
      { t: "LIGHT", at: 0 },
      { t: "HARD", at: L(f(37.1), 37.84) },
      { t: "WAR", at: L(f(37.1), 38.84), red: true },
    ],
  },
  {
    from: f(39.6), len: f(42.5) - f(39.6), ground: "bone", size: 300,
    words: [{ t: "FREE", at: 2, red: true }],
    kicker: "NO SUBSCRIPTION. NOBODY'S PERMISSION.", kickerAt: L(f(39.6), 40.4),
  },
  {
    from: f(89.7), len: f(94.4) - f(89.7), ground: "bone", size: 165, stack: true,
    words: [
      { t: "YOUR", at: 0 },
      { t: "5", at: 4, red: true },
      { t: "CLOSEST", at: 9 },
    ],
    kicker: "ARE ONLY AS GOOD AS WHO'S ON SPARR", kickerAt: L(f(89.7), 91.2),
  },
];

export const LINES: Line[] = [
  { text: "THE SAME FOUR GUYS", from: f(3.2), len: f(5.0) - f(3.2), accent: "FOUR" },
  { text: "NOBODY INTRODUCED YOU", from: f(7.3), len: f(9.7) - f(7.3), accent: "INTRODUCED" },
  { text: "THE TYPE WHO COMES", from: f(69.3), len: f(70.6) - f(69.3), accent: "COMES" },
  { text: "OR DISAPPEARS", from: f(71.0), len: f(73.1) - f(71.0), accent: "DISAPPEARS" },
  { text: "THEY'RE IN YOUR PHONE", from: f(96.0), len: f(97.1) - f(96.0), accent: "PHONE" },
  { text: "SEND THIS", from: f(97.3), len: f(99.5) - f(97.3), accent: "SEND" },
  { text: "NEIGHBORHOOD FIRST", from: f(101.1), len: f(104.2) - f(101.1), accent: "FIRST" },
];

export const BRAND = { from: f(9.7), len: f(12.7) - f(9.7) };
export const CARDS = [
  { from: f(12.7), len: f(16.3) - f(12.7), reveal: false },
  { from: f(86.7), len: f(89.7) - f(86.7), reveal: true },
];
export const END_CARD: { from: number; len: number; variant: "cta" | "close" }[] = [
  { from: f(104.2), len: f(107.8) - f(104.2), variant: "cta" },
  { from: f(107.8), len: EN_REEL_DURATION - f(107.8), variant: "close" },
];

/** Exactly two, at the two structural turns: the product arrives, the last step arrives. */
export const FLASHES = [
  { at: f(9.7), hold: 2, fall: 7 },
  { at: f(86.7), hold: 2, fall: 7 },
];

/** Captions are suppressed wherever the frame already carries its own type. */
export const NO_CAPTION: [number, number][] = [
  ...LINES.map((l) => [l.from, l.from + l.len] as [number, number]),
  ...STATEMENTS.map((s) => [s.from, s.from + s.len] as [number, number]),
  ...CARDS.map((c) => [c.from, c.from + c.len] as [number, number]),
  [END_CARD[0].from, EN_REEL_DURATION],
];

/** Light grounds — captions switch to ink on these. */
export const LIGHT: [number, number][] = [
  [BRAND.from, BRAND.from + BRAND.len],
  ...CAMS.map((c) => [c.from, c.from + c.len] as [number, number]),
];
