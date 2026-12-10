/**
 * SparrRememberReel — «بتتذكروا تطبيق السبارينغ؟», the brand-awareness sequel to #13.
 * Built 2026-11-04 on Musab's engineered script, read by the ElevenLabs Jeddawi take
 * (57.0 s, raw). Every number here is a REAL SECOND on the VO; the onsets come from
 * build/aligned.json (faster-whisper large-v3 → build/align.py), never from ear.
 *
 * Same grammar as #13: footage on ink, UI on bone, hard cuts, nothing drawn except what
 * the script names (pins on a map, a chip, a line between two men). The UI is Sparr 3
 * Arabic (public/reel-remember/ui/ar_*), the footage is #13's own pair plus two licensed
 * bag masters that no reel has used.
 */

export const FPS = 30;
export const END_SECONDS = 59.4;
export const DURATION = Math.round(END_SECONDS * FPS);

/* ------------------------------------------------------------ the words -- */
export const K = {
  remember: 0.0, // «بتتذكروا»
  toldYou: 1.58, // «حكيتلكم»
  sparr1: 2.85, // «Sparr.» — the first brand frame
  since: 4.02, // «من وقتها»
  more: 5.82, // «أكثر من»
  thousand: 6.5, // «ألف»
  players: 7.18, // «لاعب»
  six: 8.44, // «وست»
  clubs: 8.64, // «أندية»
  world: 9.18, // «حول العالم»
  but: 10.48, // «بس» — the music ducks
  today: 11.82, // «اليوم»
  moreThan: 12.88, // «أهم» — the sweep
  numbers: 13.24, // «الأرقام»
  what: 14.34, // «شو صار» — cut to the real map, on the dot
  sparr2: 15.52, // «Sparr؟»
  open: 16.5, // «أول ما تفتح»
  see: 17.64, // «بتشوف»
  players2: 18.28, // «اللاعبين»
  activities: 18.88, // «والأنشطة»
  around: 20.08, // «حواليك»
  want: 20.99, // «بدك تلعب»
  sparring: 21.36, // «سبارينغ؟»
  find: 22.25, // «بتلاقي»
  session: 22.54, // «جلسة»
  join: 22.96, // «وبتنضم»
  joined: 23.6, // «إلها»
  noOne: 24.4, // «ما لقيت» — music out
  who: 24.74, // «حدا؟»
  here: 25.5, // «هون»
  idea: 25.74, // «الفكرة»
  make: 26.73, // «اعمل» — music back
  yourSession: 27.12, // «جلستك»
  yourself: 27.62, // «بنفسك»
  choose: 28.67, // «اختار»
  sport: 28.94, // «رياضتك»
  set: 29.48, // «حدّد»
  time: 30.04, // «الوقت»
  place: 30.48, // «والمكان»
  intensity: 30.96, // «وشدّة»
  training: 31.38, // «التمرين»
  publish: 31.98, // «وانشرها»
  rest: 33.09, // «وباقي»
  players3: 33.34, // «اللاعبين»
  around2: 33.8, // «حواليك»
  can: 34.4, // «بقدروا»
  findYou: 34.94, // «يلاقوك»
  joinYou: 35.42, // «وينضمّوا»
  so: 36.26, // «يعني»
  wait: 37.24, // «تستنى»
  same: 37.66, // «نفس»
  guys: 37.88, // «الشباب»
  four: 38.34, // «الأربعة»
  toPlay: 39.12, // «تلعب»
  because: 39.93, // «لأنه» — the share frame
  fighter: 40.9, // «لاعب»
  trains: 41.36, // «بتمرّن»
  yourSport: 42.26, // «رياضتك»
  away: 43.44, // «بُعد»
  minutes: 43.68, // «دقائق»
  fromYou: 44.36, // «منك»
  but2: 44.66, // «بس»
  you: 45.4, // «إنتوا»
  dontKnow: 46.04, // «بتعرفوا»
  eachOther: 46.48, // «بعض»
  thats: 47.27, // «وهذا»
  why: 48.28, // «ليش»
  weMade: 48.68, // «عملنا» — the line connects
  sparr3: 48.98, // «Sparr.» — music back full
  if: 49.8, // «إذا»
  looking: 50.18, // «بتدور»
  people: 50.7, // «ناس»
  youKnow: 52.82, // «بتعرف»
  where: 53.02, // «وين»
  findThem: 53.24, // «تلاقيهم»
  sparr4: 54.16, // «Sparr.»
  from: 54.46, // «From»
  fighters: 55.12, // «fighters,»
  to: 56.16, // «to fighters.»
  voEnd: 57.0,
} as const;

/* ----------------------------------------------------------- the scenes -- */
export type SceneId =
  | "inset" // #13 in a phone inset on ink
  | "brand1" // the mark on bone
  | "world" // the dark map of the region, pins by country, the counter, the sweep
  | "dotPush" // bone: the real map, pushed out from the user dot
  | "map1" // the real map: players, activities, the radius
  | "chipPush" // «مباشر · بقي 2»
  | "session" // ar_11, header then the join button
  | "checked" // ar_20
  | "empty" // the map with no pins, silent; the host button glows
  | "host" // the host sheet slides up; four pushes
  | "published" // ar_17 «نُشرت على الخريطة»
  | "map2" // your red chip on the map; three joins
  | "pair" // #13's pair, full bleed
  | "split" // two men, two bags, two rooms; the strip between
  | "collapse" // the line connects, the two halves open on the pair in one ring
  | "map3" // the real map, slow push onto the dot; the corner map lights up
  | "end"; // wordmark, «من فايترز إلى فايترز», the inset outline rhymes with frame 0

export const CUTS: [number, SceneId][] = [
  [0, "inset"],
  [K.sparr1, "brand1"],
  [K.since, "world"],
  [K.what, "dotPush"],
  [K.open, "map1"],
  [K.want, "chipPush"],
  [K.find, "session"],
  [K.joined, "checked"],
  [K.noOne, "empty"],
  [K.make, "host"],
  [K.publish, "published"],
  [K.rest, "map2"],
  [K.so, "pair"],
  [K.because, "split"],
  [K.weMade, "collapse"],
  [K.if, "map3"],
  [K.sparr4, "end"],
];

export const sceneAt = (t: number): { id: SceneId; t0: number; t1: number } => {
  let i = 0;
  for (let k = 0; k < CUTS.length; k++) if (t >= CUTS[k][0]) i = k;
  return { id: CUTS[i][1], t0: CUTS[i][0], t1: CUTS[i + 1]?.[0] ?? END_SECONDS };
};

/** scenes on a light ground: captions go ink and sit at the top */
export const BONE: SceneId[] = ["brand1", "dotPush", "map1", "chipPush", "session", "checked", "empty", "host", "published", "map2", "map3"];
export const isBone = (id: SceneId) => BONE.includes(id);

/** hard cuts that get a glove impact (footage) or a UI tick */
export const IMPACT_CUTS = [K.sparr1, K.since, K.so, K.because, K.weMade, K.sparr4];
export const UI_CUTS = [K.what, K.find, K.joined, K.noOne, K.publish, K.rest, K.if];

/* ------------------------------------------------- the real map, in fractions -- */
/** points on ar_08-map.jpg (1170×2532), as fractions of the capture */
export const MAP = {
  dot: [0.461, 0.595] as [number, number],
  live: [0.298, 0.454] as [number, number], // «مباشر · بقي 2»
  host: [0.206, 0.795] as [number, number], // «+ استضف»
  chips: [
    [0.67, 0.272],
    [0.67, 0.398],
    [0.59, 0.465],
    [0.77, 0.533],
    [0.24, 0.64],
    [0.585, 0.735],
    [0.845, 0.71],
  ] as [number, number][],
  hubs: [
    [0.185, 0.345],
    [0.525, 0.49],
  ] as [number, number][],
};
/** ar_11-session.jpg */
export const SESSION = { header: [0.5, 0.26] as [number, number], card: [0.5, 0.4] as [number, number], join: [0.5, 0.886] as [number, number] };
/** ar_13-host.png */
export const HOST = {
  what: [0.5, 0.335] as [number, number],
  bars: [0.39, 0.345] as [number, number],
  when: [0.5, 0.415] as [number, number],
  where: [0.5, 0.505] as [number, number],
  publish: [0.5, 0.897] as [number, number],
};

/* ------------------------------------------------------------- the sound -- */
export const SOUND = {
  duckAt: K.but,
  outAt: K.noOne,
  backAt: K.make,
  lowAt: K.because,
  fullAt: K.sparr3,
  riser: [K.but2, K.eachOther] as [number, number],
  pings: [K.players2, K.activities, K.around],
  taps: [K.join, K.make, K.publish],
  chime: K.publish + 0.3,
  joins: [K.joinYou, K.joinYou + 0.2, K.joinYou + 0.4],
  seeks: [K.findYou, K.findYou + 0.14, K.findYou + 0.28],
  hubsAt: [0, 1, 2, 3, 4, 5].map((i) => K.six + 0.1 + i * 0.14),
  pinsFrom: K.since + 0.5,
  pinsTo: K.players,
  counterLand: K.players,
  sweep: K.moreThan,
  dotAt: K.moreThan + 0.5,
  glow: K.here,
  minutes: K.minutes,
  gap: K.dontKnow,
  connect: K.weMade,
  cornerUp: K.youKnow,
};
