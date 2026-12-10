/**
 * SparrSolutionReel — a fighter to camera (IMG_7881, 2026-09-25), cut and dressed.
 * Source seconds come from the faster-whisper large-v3 word timings; two cuts only,
 * both on measured silences: the breath before "فغاب" and the filler "بس خلصت".
 */
export const FPS = 30;

/** [srcStart, srcEnd] kept, in order. Output time = src - offset of its segment. */
export const SEGS: [number, number][] = [
  [0.0, 19.42],
  [19.82, 41.22],
  [42.05, 47.58],
];

export const segOut = SEGS.reduce<number[]>((acc, [a, b], i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + (SEGS[i - 1][1] - SEGS[i - 1][0]));
  return acc;
}, []);
export const TALK_END = segOut[2] + (SEGS[2][1] - SEGS[2][0]); // 46.35s
export const END_LEN = 3.6;
export const DURATION = Math.round((TALK_END + END_LEN) * FPS);

/** source second -> output second (only valid for kept time) */
export const o = (src: number) => {
  for (let i = SEGS.length - 1; i >= 0; i--) if (src >= SEGS[i][0] - 0.05) return src - SEGS[i][0] + segOut[i];
  return src;
};
export const f = (src: number) => Math.round(o(src) * FPS);

export const HOOK_END = f(3.92);

/** Caption groups, source seconds. Words spelled the way he says them, corrected
 *  from ASR by ear-context (Whisper wrote "حفظ ليبي" for "حافظ لعبي"). `k` = red. */
type W = { t: string; s: number; k?: boolean };
const g = (...w: W[]) => w;
export const CAPS: W[][] = [
  g({ t: "إحنا", s: 4.26 }, { t: "كلنا", s: 4.46 }, { t: "كمقاتلين", s: 4.72 }),
  g({ t: "متأكدين", s: 5.2 }, { t: "إنه", s: 5.76 }, { t: "أهم", s: 5.94 }, { t: "تمرين", s: 6.12 }),
  g({ t: "هو", s: 6.76 }, { t: "السبارينغ", s: 6.9, k: true }),
  g({ t: "بمختلف", s: 7.38 }, { t: "الرياضات", s: 7.8 }, { t: "القتالية", s: 8.2 }),
  g({ t: "بس", s: 8.58 }, { t: "بتواجهنا", s: 8.78 }, { t: "مشكلة", s: 9.28, k: true }),
  g({ t: "وأنا", s: 9.66 }, { t: "شخصيًا", s: 9.86 }, { t: "بتواجهني", s: 10.32 }),
  g({ t: "هاي", s: 11.1 }, { t: "المشكلة", s: 11.24 }),
  g({ t: "إني", s: 11.7 }, { t: "دايمًا", s: 12.08 }, { t: "بنزل", s: 12.36 }),
  g({ t: "لنفس", s: 12.82, k: true }, { t: "الشخص", s: 13.12, k: true }),
  g({ t: "مش", s: 13.58 }, { t: "موجود", s: 13.74 }, { t: "غيره", s: 14.14 }),
  g({ t: "معي", s: 14.42 }, { t: "في", s: 14.64 }, { t: "النادي", s: 14.72 }),
  g({ t: "طب", s: 15.1 }, { t: "أنا", s: 15.62 }, { t: "حافظ", s: 15.94 }, { t: "لعبه", s: 16.02 }),
  g({ t: "وهو", s: 16.48 }, { t: "حافظ", s: 16.62 }, { t: "لعبي", s: 16.9 }),
  g({ t: "طب", s: 17.24 }, { t: "إيش", s: 17.44 }, { t: "الفكرة؟", s: 17.64 }),
  g({ t: "إيش", s: 18.06 }, { t: "الفايدة", s: 18.3 }, { t: "من", s: 18.66 }, { t: "الموضوع؟", s: 18.8 }),
  g({ t: "فغاب", s: 19.86 }, { t: "عنصر", s: 20.56 }, { t: "المفاجأة", s: 20.94, k: true }),
  g({ t: "اللي", s: 21.7 }, { t: "أصلًا", s: 22.04 }, { t: "رح", s: 22.42 }, { t: "يواجهني", s: 22.72 }),
  g({ t: "في", s: 23.16 }, { t: "البطولة", s: 23.28 }),
  g({ t: "بطولة", s: 23.76 }, { t: "المملكة", s: 24.26 }, { t: "صح؟", s: 25.22 }),
  g({ t: "إيش", s: 25.54 }, { t: "الحل؟", s: 25.84, k: true }),
  g({ t: "تطبيق", s: 26.2 }, { t: "SPARR", s: 26.88, k: true }),
  g({ t: "لقالك", s: 27.18 }, { t: "الحل", s: 27.84 }),
  g({ t: "فكرته", s: 29.1 }, { t: "خريطة", s: 29.72, k: true }),
  g({ t: "من", s: 31.02 }, { t: "خلال", s: 31.24 }, { t: "هاي", s: 31.72 }, { t: "الخريطة", s: 31.82 }),
  g({ t: "بتكبس", s: 32.52, k: true }, { t: "على", s: 33.02 }, { t: "النادي", s: 33.12 }),
  g({ t: "والله", s: 34.74 }, { t: "في", s: 35.26 }, { t: "سبارينغ", s: 35.34, k: true }),
  g({ t: "عندهم", s: 35.78 }, { t: "بكرة", s: 36.2, k: true }),
  g({ t: "أنا", s: 36.72 }, { t: "بكرة", s: 37.18 }, { t: "بروح", s: 37.48 }),
  g({ t: "بلعب", s: 38.3 }, { t: "معهم", s: 38.66 }),
  g({ t: "بتطوّر", s: 39.02, k: true }, { t: "بتطوّروا", s: 39.84, k: true }),
  g({ t: "وخلص", s: 40.64 }),
  g({ t: "فلازم", s: 42.05 }, { t: "كل", s: 42.56 }, { t: "لاعب", s: 42.68 }),
  g({ t: "كل", s: 43.04 }, { t: "نادي", s: 43.18 }, { t: "ينزّلوا", s: 43.54, k: true }),
  g({ t: "عشان", s: 43.9 }, { t: "كلنا", s: 44.12 }, { t: "نتطوّر", s: 44.38, k: true }),
  g({ t: "هاي", s: 44.78 }, { t: "صفحتهم", s: 45.18 }),
  g({ t: "ما", s: 45.68 }, { t: "رح", s: 45.94 }, { t: "أقولك", s: 46.1 }, { t: "تابعهم", s: 46.38 }),
  g({ t: "إنت", s: 46.8 }, { t: "المستفيد", s: 47.06, k: true }),
];

/** Punch-in zoom per stretch of the talk (jump-cut energy on a single take).
 *  [srcAt, scale]. Eased over 5 frames. */
export const ZOOMS: [number, number][] = [
  [0, 1.0],
  [4.26, 1.08],
  [8.58, 1.18], // "بس بتواجهنا مشكلة"
  [11.7, 1.06],
  [15.1, 1.14], // "حافظ لعبه"
  [17.24, 1.04],
  [19.82, 1.2], // "فغاب عنصر المفاجأة"
  [21.7, 1.06],
  [23.76, 1.12],
  [25.54, 1.26], // "إيش الحل؟"
  [26.2, 1.02],
  [36.72, 1.1],
  [39.02, 1.12],
  [42.05, 1.04],
  [43.9, 1.06],
  [44.78, 1.02],
  [46.8, 1.1], // "إنت المستفيد"
];

/** App screens: full-frame bone pages while he describes the map. Source seconds. */
export type Rect = [number, number, number, number];
export type Screen = {
  src: string; w: number; h: number; from: number; to: number; title: string;
  keys: { at: number; r: Rect; dur?: number }[]; taps: { at: number; x: number; y: number }[];
};
export const SCREENS: Screen[] = [
  {
    src: "01_map", w: 1170, h: 2412, from: 28.24, to: 34.74, title: "الخريطة",
    keys: [
      { at: 28.24, r: [0, 0, 1, 1] },
      { at: 31.0, r: [0.08, 0.12, 0.84, 0.62], dur: 30 },
      { at: 33.4, r: [0.3, 0.28, 0.5, 0.3], dur: 22 },
    ],
    taps: [{ at: 32.62, x: 0.593, y: 0.412 }],
  },
  {
    src: "02_host", w: 720, h: 1534, from: 34.74, to: 35.9, title: "سبارينغ",
    keys: [{ at: 34.74, r: [0, 0.03, 1, 0.5] }],
    taps: [{ at: 35.34, x: 0.24, y: 0.228 }],
  },
  {
    src: "03_when", w: 720, h: 1534, from: 35.9, to: 36.72, title: "بكرة",
    keys: [{ at: 35.9, r: [0, 0.03, 1, 0.42] }],
    taps: [{ at: 36.2, x: 0.333, y: 0.248 }],
  },
];

/** "تطبيق SPARR" — the app icon lands beside the name. */
export const BRAND_AT = 26.84;
export const BRAND_TO = 28.24;

/** He points up at his right (frame upper-left) on these. Source seconds. */
export const CHAMP_AT = 23.1;
export const CHAMP_TO = 25.5;
export const PAGE_AT = 44.78;
export const PAGE_TO = 46.75;
