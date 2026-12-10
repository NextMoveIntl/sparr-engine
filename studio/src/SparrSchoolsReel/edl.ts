/**
 * SparrSchoolsReel — reel #11. The cut list, in one file, so the whole edit can
 * be retimed against the delivered voice-over without touching layout code.
 *
 * ✅ CUT TO THE READ, 2026-09-09. The delivered take is 31.79s; every frame number
 * below sits in a measured pause of it, found with `silencedetect` at -38dB/0.15s
 * rather than by ear. The reel is 1014f / 33.8s — the read decides the length, and
 * the end card holds 2s past the last word. House rule held: the picture was cut
 * to the read, the read was never chopped into the picture.
 *
 * ⚠️ MUSAB REWROTE THE SCRIPT IN THE TAKE, so the burned lines and the ؟ beat were
 * retyped to what is actually spoken (§14). Two things changed that the picture had
 * to answer: the reel now ASKS "طيب، وين الأردن؟" out loud, which is what the empty
 * row had been waiting for since frame one, and the closing line is
 * "إحنا لسه ما تواجهنا" — not the "بنتفرج" of the first take, which accused the
 * audience and was cut (§15c).
 *
 * ⚠️ TWO FRAME SPACES IN THIS FILE, AND MIXING THEM IS A SILENT BUG.
 * `SHOTS`, `LINES`, `FLASHES` and the *_FROM marks are GLOBAL frames. `CARDS`,
 * `QUESTION_AT` and the board's own push are LOCAL to the board Sequence, which
 * restarts at zero on BOARD_FROM. The first cut of this file wrote the cards in
 * global frames; they were silently 108 frames late and the last two schools
 * never appeared at all. The still looked plausible, which is the dangerous part.
 *
 * WHY THIS IS NOT A LIST. The playbook's standing warning is that if a beat can
 * be reordered without anyone noticing, it is a list and it will fail the way the
 * feature-led launch reel failed. A tier list is a list by construction, so the
 * ranking had to be given a spine: the four schools descend from TOTAL SYSTEM to
 * ONE MAN, and each card takes away something the card before it had.
 *
 *   كوبا      a state that finds you at eight and spars you for twenty years
 *   المكسيك    no state — but a gym on every street and whoever walks in
 *   أمريكا     no gyms left — one star and a promoter
 *   الفلبين    not even that — one man got out
 *
 * Reorder them and the argument breaks, which is the test.
 *
 * THE LOOP. Frame 0 is a fact that sounds irrelevant — Cuba has Jordan's
 * population — and the last spoken line is what it was for. A reel whose opening
 * is only explained by its ending is a reel people watch twice, and rewatches are
 * the metric that actually feeds distribution.
 *
 * Japan was cut, deliberately, having been asked for. It is a system school, so it
 * lands in Cuba's slot and flattens the curve. It gets its own reel.
 */
import type { Shot } from "../SparrPartnerReel/edl";

export type { Shot };

// ---------------------------------------------------------------------------
// GLOBAL frames
// ---------------------------------------------------------------------------

/** FIVE FRESH CLIPS, graded for this reel — nothing reused from #7 or #10.
 *  Reusing #7's graded intermediates was the first cut's shortcut and Musab
 *  rejected it on sight: "i dont like when we use the same shots, it feels cheap".
 *  He is right, and the house look survives the change because it was matched by
 *  MEASUREMENT rather than by eye (§13b) — every clip below was driven to reel #7's
 *  numbers before a frame was cut. Reference band from #7's ten graded clips:
 *  p1 18–40, chroma 1.3–6.0, R−G −9.1..−1.1, B−G −3.7..+3.4. All five land in it.
 *
 *  Intermediates are 1188x2112 = 110% of canvas (§14a: the size follows the SOURCE,
 *  and every master here is natively 1080x1920, so 125% would be a pure upscale).
 *  NOTHING MAY EXCEED 1.10 or the frame goes soft. */
export const SHOTS: Shot[] = [
  // ---- ACT 1 — the fact that sounds irrelevant ---------------------------
  // Cut on the sentence break inside the first breath group (2.60s), not on a
  // pause — there isn't one; the read runs both hook sentences together.
  { src: "01_ring", from: 0, len: 78, drift: [1.0, 1.055] },
  { src: "02_floor", from: 78, len: 75, drift: [1.055, 1.0], pan: -20 },

  // ---- ACT 3 — "the talent is ours. that is not the question." -----------
  // Lands on the first flash. The board drops away and the reel becomes real
  // people again at exactly the moment the argument stops being about tiers.
  { src: "04_talent", from: 708, len: 81, drift: [1.0, 1.06], trim: 0.2 },
];

/** The board owns the middle. It is the only graphic act in any Sparr reel, and
 *  it sits OVER footage rather than on flat ink — thirteen seconds of static
 *  graphic is where a viewer leaves. */
export const BOARD_FROM = 153; // into the 0.66s pause before "كوبا"
export const BOARD_LEN = 555; // → 708, the first flash

/** ⚠️ TWO BEDS, because `03_bed` is only 7.0s and the board act runs 18.5s.
 *  A single Sequence would freeze on its last frame for eleven and a half seconds
 *  and the board's whole defence — "it sits over MOVING footage" — would be a lie
 *  that no still frame exposes. The second bed is `01_ring` taken from 0:40, which
 *  is a different subject in a different corner of a 74-second clip, not the two
 *  seconds of it act 1 uses. Behind a 0.62 scrim it is texture either way.
 *  If a sixth master is ever graded for this reel, it replaces the second entry. */
export const BOARD_BEDS = [
  { src: "03_bed", len: 210, trim: 0, drift: [1.0, 1.05] as [number, number] },
  { src: "01_ring", len: 345, trim: 40, drift: [1.05, 1.0] as [number, number] },
];

/** The board returns for the payoff, with Cuba's row and the empty row both lit —
 *  the arithmetic said in pictures while the voice says it in words. */
export const PAYOFF_BED = "05_room";
export const PAYOFF_FROM = 789; // "بكوبا كل واحد بواجه كل واحد"
export const PAYOFF_LEN = 141;

export const END_CARD_FROM = 930; // "سبار", 31.14s
export const END_CARD_LEN = 84;
export const SCHOOLS_REEL_DURATION = 1014; // 33.8s — the read is 31.79s

/** Two in the whole reel. The Visual System's limit, deliberately not three. */
export const FLASHES = [
  { at: 708, hold: 2, fall: 7 }, // the board drops away — "الموهبة عنا"
  { at: 930, hold: 1, fall: 5 }, // into the end card
];

// ---------------------------------------------------------------------------
// BOARD-LOCAL frames — zero is BOARD_FROM
// ---------------------------------------------------------------------------

export type Card = {
  /** Arabic country name — the display line on the card. */
  name: string;
  /** Technique keywords. The SCREEN teaches style while the VOICE teaches system;
   *  two layers on purpose, so a sound-off viewer still gets real boxing content
   *  and a listening one gets the argument. */
  keys: string;
  /** Which tier row it lands in. */
  tier: "S" | "A" | "B" | "?";
  /** Frame it slides in on, LOCAL to the board Sequence. */
  at: number;
};

/** Each card lands on its own country's name in the read, converted to board-local
 *  frames (global − BOARD_FROM): كوبا 5.48s · المكسيك 8.27s · أمريكا 12.12s ·
 *  الفلبين 15.89s. */
export const CARDS: Card[] = [
  { name: "كوبا", keys: "زوايا · مسافة · جاب طويل", tier: "S", at: 10 },
  { name: "المكسيك", keys: "غارد عالي · ضغط · هوك جسم", tier: "S", at: 94 },
  { name: "أمريكا", keys: "سرعة إيد · شولدر رول", tier: "A", at: 210 },
  { name: "الفلبين", keys: "سرعة · زوايا غريبة", tier: "B", at: 322 },
];

/** The empty row is on screen from the board's first frame, unlabelled. The whole
 *  middle of the reel the viewer is waiting to see what goes in it — that waiting
 *  is the anti-skip, and it is the one new device this reel is allowed. */
/** Board-local. The ؟ lights on "طيب" (21.08s) and `TierBoard` slides the الأردن
 *  card in 18 frames later, landing it on "وين الأردن؟" (21.97s). In the first
 *  script this beat had no voice behind it and was pure graphic timing; the take
 *  now asks the question out loud, so the row answers a sentence instead of a gap. */
export const QUESTION_AT = 488;

export type Line = {
  text: string;
  from: number;
  len: number;
  accent?: string;
};

/**
 * Burned Arabic, GLOBAL frames. Keep every line ≤18 characters — ArabicLine's
 * width model clamps at 80px, so a longer line does not shrink, it overflows.
 *
 * ⚠️ These are written to the script as sent. If the delivered take comes back in
 * a different register — as reel #10's did — every line here gets retyped to the
 * words actually spoken. A screen in one register over a voice in another is heard
 * by a local ear even when they cannot name it.
 */
export const LINES: Line[] = [
  { text: "كوبا زي الأردن", from: 12, len: 63, accent: "الأردن" },
  { text: "أحسن مدرسة بالعالم", from: 78, len: 64 },
];
