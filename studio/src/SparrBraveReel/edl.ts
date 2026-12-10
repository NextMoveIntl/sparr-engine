/**
 * SparrBraveReel — the cut list. Reel #9, 2026-09-02.
 *
 * The first Sparr reel about a PARTNER rather than about Sparr. It goes out as
 * an Instagram Collab, so every frame lands on Brave Boxing Academy's grid too.
 * That changes one thing structurally and it governs every decision below:
 * **the gym has to look better than the product does.** A collab where the
 * software is the hero is an ad the partner is hosting for free.
 *
 * Four acts:
 *   1  0.0– 6.0s  THEIR ROOM        five graded clips off their own Instagram
 *   -  6.0s       THE TURN          bone flash, dark -> light
 *   2  6.0–12.0s  THE PRODUCT       two light product pages, the news
 *   -  12.0s      the light holds across the cut and falls away
 *   3 12.0–15.0s  THE LOCKUP        Sparr x Brave, one CTA
 *
 * EVERY CUT IS ON A BEAT, and that drove the timings rather than the other way
 * round. The bed is Mixkit "Dark Shadows" at 120.2 BPM — 0.499s a beat, which
 * is 15 frames at 30fps almost exactly, so the whole reel lays out on a 15-frame
 * grid with no drift to fight. Started at 10.58s into the track, the two
 * strongest onsets in the window land on 6.00s and 12.00s: both bone flashes
 * sit on a musical hit. The earlier 51/42/33/36/36 cut was retimed to
 * 45/45/30/30/30 purely to get onto that grid.
 *
 * Act 1 is 198 frames and carries TWO lines, with four seconds of pure picture
 * between them. That silence is the whole point: the words are about the
 * viewer's old problem, the pictures are the gym, and putting a line on every
 * shot would have read as captioning the gym rather than praising it.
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

/**
 * Direction alternates so no two consecutive cuts move the same way, and no
 * value exceeds 1.06 — the graded intermediates are 1188x2112 (110% of canvas),
 * so 1.09 is the hard ceiling and the cut stays inside it with room to spare.
 * No shake, no chromatic split, no word-slam: those belong to the retired
 * palette and they read as a solo build however well they are animated.
 */
export const SHOTS: Shot[] = [
  // The establishing shot, and the only one that had to be right. A long hall,
  // ceiling lights running to a vanishing point, the full bag row, one fighter
  // mid-stride. Chosen on the 200px test, not on the 1080px one — perspective
  // and silhouette survive the downscale and detail does not.
  { src: "01_hall", from: 0, len: 45, drift: [1.0, 1.05], trim: 0.2 },
  { src: "02_spar", from: 45, len: 45, drift: [1.06, 1.0], pan: 18, trim: 0.35 },
  // Battle ropes. Retimed after the first render: at the earlier in-point the
  // frame at feed size was an empty beige wall with a body half out of shot.
  // This one is a standing figure with two rope arcs — a shape, not a scene,
  // which is the only kind of frame that survives 200px.
  { src: "03_ropes", from: 90, len: 30, drift: [1.0, 1.05], pan: -14, trim: 0.3 },
  { src: "04_bag", from: 120, len: 30, drift: [1.05, 1.0], trim: 0.3 },
  // The energy peak, and the last frame before the turn.
  { src: "05_pads", from: 150, len: 30, drift: [1.0, 1.06], pan: 14, trim: 0.4 },
];

/**
 * The product act. Light grounds, because that is where product UI lives in the
 * Visual System and a dark capture floated on a dark field is the black-void
 * problem the grid was archived for.
 *
 * Both captures are CROPS, never splices. The iOS page really did read
 * "0 Followers / 0 Classes" when it was shot, because the gym had existed for
 * about an hour; the frame stops above that line rather than editing it out.
 */
export type Page = {
  src: string;
  from: number;
  len: number;
  ground: "bone" | "paper";
  headline: string;
  accent?: string;
  /** the capture's mount height in px; both pages share a vertical centre */
  h: number;
};

export const PAGES: Page[] = [
  {
    src: "map_plate",
    from: 180,
    len: 90,
    ground: "bone",
    headline: "الآن افتح الخريطة",
    h: 1150,
  },
  {
    src: "hub_card",
    from: 270,
    len: 90,
    ground: "paper",
    headline: "أول نادٍ على Sparr",
    accent: "Sparr",
    h: 790,
  },
];

export const END_CARD_FROM = 360;
export const END_CARD_LEN = 90;
export const REEL_DURATION = 450; // 15.0s — exactly 30 bars of the bed

/**
 * Two bone beats, the Visual System's limit, and each is doing a different job.
 *
 *   180  THE TURN. Dark gym -> light product page. The page arrives ON the
 *        flash rather than after it, so the light is the event.
 *   360  Not a flash into a dark frame but a light HELD ACROSS a cut: the
 *        outgoing frame is paper, the incoming one is graphite, and the bone
 *        hold plus a long fall makes the end card materialise out of the light
 *        instead of snapping to it. A 2-frame beat here would have read as a
 *        dip, since bone is darker than the paper page it follows.
 */
export const FLASHES = [
  { at: 180, hold: 2, fall: 8 },
  { at: 360, hold: 3, fall: 11 },
];

/**
 * Burned-in Arabic. **Modern Standard Arabic, by Musab's call on 2026-09-02** —
 * and that call OVERRIDES the Reel Playbook, which says dialect and calls fus'ha
 * "a government ad". Two reasons it is right here and the playbook is not:
 *
 *  1. The first draft was written as Jordanian white dialect and came out
 *     LEBANESE. `هلأ` is Beiruti (Amman says هسه), and `بتنطر` is Levantine
 *     coastal rather than Jordanian. Dialect only works if it is the RIGHT
 *     dialect, and a near-miss is worse than not trying — it tells a local you
 *     are not from here.
 *  2. This reel is a **partner announcement**, not a fighter's inner monologue.
 *     Reels #7 and #8 are Sparr talking to one person; this is Sparr putting a
 *     business on record beside its own name. MSA is the register for that, and
 *     it is also the only register that reads correctly to every Arabic speaker
 *     rather than to one city.
 *
 * The five pieces are one sentence across the reel:
 *   "You were looking for a gym and waiting on a reply. Now open the map.
 *    The first gym on Sparr. Find them on it."
 */
export type Line = { text: string; from: number; len: number; accent?: string };

export const LINES: Line[] = [
  { text: "كنت تبحث عن نادٍ", from: 6, len: 40 },
  { text: "وتنتظر رداً", from: 126, len: 52, accent: "رداً" },
];
