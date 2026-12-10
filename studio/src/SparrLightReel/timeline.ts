import { STANCE } from "../SparrFiveReel/actor";
import { SouthpawActor } from "../SparrSouthpawReel/actor";

/**
 * SparrLightReel — «السبارينغ لازم يكون خفيف ولا قوي؟». Built 2026-11-21 on Musab's ElevenLabs
 * Fahad take of 14:38 (101.4 s, raw) and his script word for word. Transcribed with
 * faster-whisper, aligned by build/align.py (242/242); every onset below is from
 * build/aligned.json. NO MUSIC, on his word.
 *
 * World: ring centred on the origin. In a two-man world the HERO («إنت», bone body, red
 * gloves) stands on +x facing -x and his partner on -x facing +x. Camera az 0 = on +z: profile,
 * the hero screen-right. Every actor is authored in REAL seconds against the VO, and every
 * Track is written in chronological order (Track.go clamps anything earlier than its last key).
 */

export const FPS = 30;
export const END_SECONDS = 104.4;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const PF = -PI / 2; // the man on +x faces -x
export const AF = PI / 2; // the man on -x faces +x

/** which portraits are on disk (public/reel-light/p_*.jpg); a missing one just leaves the name */
export const PORTRAITS = { floyd: true, spence: true, max: true };

/* ------------------------------------------------------------ the words -- */
export const K = {
  question: 0.0, // «سؤال بسيط...»
  sparring: 1.32, // «السبارينغ»
  must: 2.15, // «لازم يكون»
  light: 2.58, // «خفيف...»
  or: 3.02, // «ولا»
  hard: 3.64, // «قوي؟»
  imagine: 4.8, // «تخيل معي...»
  you: 5.88, // «إنت وصاحبك»
  before: 6.52, // «قبل السبارينغ»
  touched: 7.3, // «لمستوا»
  gloves: 7.84, // «القفازات»
  agreed: 8.79, // «واتفقتم»
  today: 9.52, // «اليوم»
  todayLight: 9.82, // «خفيف.»
  butFirst: 10.84, // «بس أول»
  shot: 11.34, // «ضربة...»
  was: 12.22, // «كانت كأنكم»
  entering: 12.98, // «داخلين»
  war: 13.42, // «حرب!»
  letMe: 13.8, // «خليني»
  tell: 14.66, // «أحكيلك»
  worlds: 15.26, // «عالمين»
  different: 15.7, // «مختلفين»
  totally: 16.42, // «تماماً.»
  america: 17.56, // «في أمريكا»
  famous: 18.42, // «مكان مشهور»
  named: 19.24, // «اسمه»
  dog: 19.54, // «Dog House»
  belongs: 20.24, // «تابع»
  floyd: 20.72, // «لفلويد مايويذر»
  accounts: 22.04, // «وبحسب روايات»
  there: 23.52, // «السبارينغ هناك»
  goesOn: 24.78, // «يستمر»
  noBell: 25.24, // «بدون»
  bell: 25.64, // «جرس»
  until: 25.96, // «لحد ما واحد»
  stops: 27.58, // «يوقف.»
  inOne: 28.49, // «وفي إحدى الروايات»
  round: 29.48, // «جولة»
  one: 30.0, // «وحدة»
  errol: 30.5, // «إيرول سبينس»
  opponent: 31.22, // «وخصمه»
  lasted: 31.66, // «استمرت»
  more: 32.4, // «أكثر من»
  seven: 33.06, // «سبع»
  minutes: 33.38, // «دقايق!»
  butOther: 34.41, // «بس على الطرف»
  otherSide: 34.94, // «الثاني من العالم...»
  thailand: 36.43, // «في تايلاند»
  style: 37.42, // «أسلوب مختلف.»
  thereThai: 38.64, // «السبارينغ هناك»
  controlled: 39.9, // «متحكّم فيه»
  play: 41.2, // «لعب»
  technique: 41.56, // «وتكنيك»
  moreThan: 42.12, // «أكثر من محاولة»
  destroy: 43.2, // «تدمير بعض.»
  why: 44.24, // «ليش؟»
  because: 44.91, // «لأنهم بتدربوا»
  fight: 45.76, // «وبتقاتلوا»
  often: 46.7, // «متكرر»
  notEvery: 47.62, // «ومش كل حصة»
  thaiWar: 48.74, // «حرب.»
  even: 49.46, // «وحتى»
  max: 49.76, // «ماكس هولواي»
  said: 50.38, // «حكى عن كيف»
  training: 51.32, // «تدريبه»
  harder: 51.8, // «أصعب»
  fights: 52.38, // «نزالاته»
  beforeHe: 52.96, // «قبل ما يقرر»
  lighten: 53.8, // «يخفف»
  gymWars: 54.18, // «حروب الجيم.»
  butThing: 55.28, // «بس في شغلة»
  know: 56.02, // «تعرفها...»
  study: 56.96, // «دراسة»
  stirling: 57.74, // «ستيرلينغ»
  tested: 58.3, // «اختبرت»
  twenty: 58.82, // «عشرين»
  after: 60.9, // «بعد ثلاث»
  rounds: 61.32, // «جولات»
  each: 62.5, // «كل جولة»
  threeMin: 62.96, // «ثلاث دقايق.»
  result: 64.03, // «والنتيجة؟»
  drop: 64.89, // «انخفاض»
  temporary: 65.26, // «مؤقت»
  memory: 65.8, // «الذاكرة»
  speed: 66.24, // «وسرعة التواصل»
  brain: 67.44, // «الدماغ»
  muscles: 67.86, // «والعضلات»
  lastedFx: 68.42, // «واستمرت»
  upTo: 70.02, // «لحد»
  day: 70.28, // «أربع وعشرين ساعة.»
  meaning: 72.01, // «يعني مش كل»
  everyShot: 72.5, // «ضربة»
  prove: 73.1, // «تثبت فيها»
  strong: 74.02, // «قوي.»
  listen: 74.82, // «بس اسمع...»
  isHard: 75.68, // «هل السبارينغ»
  hardWord: 76.22, // «القوي»
  wrong: 76.54, // «غلط؟»
  no1: 77.33, // «لا.»
  andIs: 77.92, // «وهل السبارينغ»
  lightWord: 78.48, // «الخفيف»
  right: 79.08, // «الصح دائماً؟»
  also: 80.28, // «برضه»
  no2: 80.58, // «لا.»
  problem1: 81.15, // «المشكلة مش»
  byHard: 81.66, // «بالقوي»
  byLight: 82.38, // «بالخفيف...»
  problem2: 83.37, // «المشكلة»
  whenYou: 84.0, // «إنت»
  friend: 84.28, // «وصاحبك»
  enter: 84.8, // «تدخلوا نفس الجولة»
  andEach: 85.94, // «وكل واحد»
  ofYou: 86.7, // «فيكم»
  expects: 86.98, // «متوقع»
  differentEnd: 87.76, // «مختلف!»
  thatsWhy: 88.76, // «وعشان هيك»
  sparr: 89.34, // «Sparr»
  beforeStart: 89.82, // «قبل ما تبدأ»
  session: 90.82, // «سيشن»
  youCan: 91.16, // «بتقدر تحدد»
  level: 92.08, // «مستوى السبارينغ:»
  pLight: 93.25, // «خفيف،»
  pHard: 93.95, // «قوي،»
  pWar: 94.6, // «حرب.»
  soThat: 94.9, // «عشان تكونوا»
  both: 95.84, // «الاثنين»
  samePage: 96.74, // «نفس الصفحة.»
  send: 97.84, // «وابعتها»
  tellHim: 98.8, // «تحكيله»
  sayLight: 99.24, // «خفيف...»
  thinks: 100.12, // «بفكّرها»
  thinksWar: 100.62, // «حرب!»
  voEnd: 101.25,
};

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "W0" | "W2" | "W3" | "W5" | "W6" | "W7" | "W8" | "W9";
const T2 = 14.55; // the two worlds
const T3 = K.america - 0.06;
const T5 = K.butOther - 0.06;
const T6 = K.butThing - 0.08;
const T7 = K.listen - 0.07;
const T8 = K.thatsWhy - 0.1;
const T9 = 95.4;
export const CUTS: [number, WorldId][] = [
  [0, "W0"],
  [T2, "W2"],
  [T3, "W3"],
  [T5, "W5"],
  [T6, "W6"],
  [T7, "W7"],
  [T8, "W8"],
  [T9, "W9"],
];
/** boundaries that are not whip-pans */
export const SOFT_CUTS: number[] = [T8, T9];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "W0";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

const pair = (px: number, ax: number, z = 0) => {
  const p = new SouthpawActor(px, z, PF, STANCE.neutral);
  const a = new SouthpawActor(ax, z, AF, STANCE.neutral);
  a.phase = 1.4;
  return { p, a };
};
const live = (x: SouthpawActor, t0: number, t1: number, bounce = 0.014, heels = 0.6, sway = 1) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, sway);
};
const still = (x: SouthpawActor, t0: number, t1: number, al = 0.35) => {
  x.alive.go(t0, t1, al);
  x.bounce.go(t0, t1, 0.003);
  x.heels.go(t0, t1, 0.2);
  x.sway.go(t0, t1, 0.3);
};
/** the moment a punch thrown at `t` arrives */
export const landOf = (t: number, slow = 1) => t + 0.19 * slow;
/** a punch that lands on the other man: `dir` is the way he is driven (world x, z) */
const hit = (from: SouthpawActor, to: SouthpawActor, t: number, kind: "jab" | "cross" | "hook" | "upper", dir: [number, number], mag: number, slow = 1, power = 1.1) => {
  from.punch(t, kind, power, slow);
  to.push(landOf(t, slow), dir[0], dir[1], mag, 0.5 + mag * 2.2);
};

/* ----------------------------- W0 · the hook, then «تخيل معي» (0–T2) -- */
// you and your friend. Frame 0 is already an exchange: a touch on «خفيف», a real one on «قوي؟».
// Then the story: gloves touch, «اليوم خفيف» is agreed — and the first shot is a war.
export const W0 = pair(0.76, -0.76);
export const D0 = {
  lightLand: K.light + 0.1, // the touch
  hardLand: K.hard + 0.08, // the real one
  stepIn: K.before + 0.05,
  touch: K.gloves - 0.02, // gloves meet
  stepOut: K.gloves + 0.5,
  chipHero: K.today, // «خفيف» over each man
  chipFriend: K.today + 0.14,
  load: K.shot, // the friend loads up
  warLand: K.war + 0.04, // «حرب!»
  chipsOut: T2 - 0.25,
  slow: 1.9,
};
{
  const { p: hero, a: friend } = W0;
  live(hero, -1, -0.9, 0.012, 0.55);
  live(friend, -1, -0.9, 0.014, 0.6);
  // frame 0: already working
  hero.punch(0.12, "jab", 0.95);
  friend.parry(0.19, "R", 1);
  friend.punch(0.95, "jab", 0.9);
  hero.slip(0.98, 1, 0.08);
  hero.punch(1.55, "jab", 0.85);
  friend.parry(1.62, "R", 0.9);
  // «خفيف»: a jab that only touches
  hit(friend, hero, D0.lightLand - 0.19, "jab", [1, 0], 0.03, 1, 0.8);
  // «قوي؟»: the same man, the same hand's partner — and it lands
  hit(friend, hero, D0.hardLand - 0.19 * 1.15, "cross", [1, 0.2], 0.17, 1.15, 1.3);
  hero.alive.go(D0.hardLand, D0.hardLand + 0.2, 0.3);
  // «تخيل معي»: reset, easy
  still(friend, K.imagine - 0.3, K.imagine + 0.2, 0.5);
  hero.alive.go(K.imagine - 0.2, K.imagine + 0.3, 0.5);
  hero.bounce.go(K.imagine - 0.2, K.imagine + 0.3, 0.004);
  // «قبل السبارينغ، لمستوا القفازات»: both step in, the lead gloves meet, both step out
  hero.stepToward(D0.stepIn, friend.pos(), 0.27, 0.5);
  friend.stepToward(D0.stepIn + 0.1, hero.pos(), 0.27, 0.5);
  hero.punch(D0.touch - 0.19 * 1.3, "jab", 0.55, 1.3);
  friend.punch(D0.touch - 0.19 * 1.3, "jab", 0.55, 1.3);
  hero.stepAway(D0.stepOut, friend.pos(), 0.27, 0.5);
  friend.stepAway(D0.stepOut + 0.08, hero.pos(), 0.27, 0.5);
  // «واتفقتم إنه اليوم خفيف»: loose, bouncing, nothing in it
  live(hero, K.agreed, K.agreed + 0.4, 0.014, 0.6);
  live(friend, K.agreed, K.agreed + 0.4, 0.016, 0.65);
  // «بس أول ضربة»: your jab is a touch, as agreed
  hit(hero, friend, K.butFirst + 0.05, "jab", [-1, 0], 0.025, 1.1, 0.75);
  // …and he loads the right hand
  friend.charge.go(D0.load, D0.load + 0.7, 1);
  friend.crouch.go(D0.load, D0.load + 0.7, STANCE.neutral.crouch + 0.05);
  friend.bounce.go(D0.load, D0.load + 0.5, 0.002);
  // «داخلين حرب!»: everything he has
  friend.charge.go(D0.warLand - 0.19 * D0.slow, D0.warLand - 0.1, 0);
  hit(friend, hero, D0.warLand - 0.19 * D0.slow, "cross", [1, 0.25], 0.26, D0.slow, 1.4);
  hero.alive.go(D0.warLand, D0.warLand + 0.15, 0);
  hero.bounce.go(D0.warLand, D0.warLand + 0.15, 0);
  hero.sag.go(D0.warLand + 0.1, D0.warLand + 0.6, 0.75);
  hero.crouch.go(D0.warLand + 0.05, D0.warLand + 0.6, STANCE.neutral.crouch + 0.1);
  friend.crouch.go(D0.warLand + 0.2, D0.warLand + 0.7, STANCE.neutral.crouch);
}

/* --------------------------------- W2 · two worlds, one wall (T2–T3) -- */
// the ring cut in two on x = 0, a pair in each half fighting along z: the Dog House in the dark
// on +x, a Thai camp in the light on -x.
// each pair stands on a diagonal (outer man nearer the lens), so neither hides the other
const DG: [number, number] = [0.9 / Math.hypot(0.9, 1), 1 / Math.hypot(0.9, 1)]; // unit, inner → outer
const zPair = (s: number) => {
  const front = new SouthpawActor(s * 1.5, 0.5, Math.atan2(-s * 0.9, -1), STANCE.neutral); // outer, nearer the lens
  const backM = new SouthpawActor(s * 0.6, -0.5, Math.atan2(s * 0.9, 1), STANCE.neutral); // inner, by the wall
  backM.phase = 1.1;
  return { front, back: backM };
};
export const W2 = { usa: zPair(1), thai: zPair(-1) };
export const D2 = {
  wall: K.worlds - 0.1,
  usaTag: K.worlds,
  thaiTag: K.different,
};
{
  const { front: uf, back: ub } = W2.usa;
  live(uf, -1, -0.9, 0.008, 0.4);
  live(ub, -1, -0.9, 0.008, 0.4);
  hit(uf, ub, T2 + 0.3, "cross", [-DG[0], -DG[1]], 0.14, 1.1, 1.25);
  hit(ub, uf, T2 + 0.95, "hook", [DG[0], DG[1]], 0.15, 1.1, 1.25);
  hit(uf, ub, T2 + 1.6, "jab", [-DG[0], -DG[1]], 0.08);
  hit(uf, ub, T2 + 1.85, "cross", [-DG[0], -DG[1]], 0.16, 1.1, 1.3);
  hit(ub, uf, T2 + 2.5, "cross", [DG[0], DG[1]], 0.15, 1.1, 1.25);
  const { front: tf, back: tb } = W2.thai;
  tb.phase = 2.3;
  live(tf, -1, -0.9, 0.02, 0.75);
  live(tb, -1, -0.9, 0.02, 0.75);
  tf.punch(T2 + 0.2, "jab", 0.8);
  tb.parry(T2 + 0.27, "R", 0.9);
  tb.punch(T2 + 0.9, "jab", 0.8);
  tf.slip(T2 + 0.93, 1, 0.08);
  tf.feint(T2 + 1.5);
  tb.pull(T2 + 1.55, 0.7);
  tb.punch(T2 + 2.1, "jab", 0.75);
  tf.parry(T2 + 2.17, "R", 0.9);
  tf.punch(T2 + 2.6, "jab", 0.8);
  tb.slip(T2 + 2.63, -1, 0.08);
}

/* ------------------------------------- W3 · the Dog House (T3–T5) -- */
// dark, one spot, headgear. No bell: the clock goes through 3:00 and nobody stops until one man
// does. Then the Spence story: the same clock, run forward past seven minutes.
export const W3 = pair(0.76, -0.76);
export const D3 = {
  usaIn: K.america,
  usaOut: K.named + 0.05,
  dogIn: K.dog,
  floyd: K.floyd,
  dogOut: K.accounts + 0.25,
  clockIn: K.there - 0.25,
  clockZero: K.noBell, // the clock reads 3:00 here
  strike: K.bell,
  heavy: K.until + 0.85, // the one that hurts
  stop: K.stops, // he stops
  stopOut: K.inOne + 0.6,
  track: K.round - 0.15,
  name: K.errol,
  run: K.round + 0.1, // the clock is let go
  seven: K.seven, // it passes 7:00
  clockOut: T5 - 0.3,
  warFrom: K.round + 0.3,
  warTo: K.minutes + 0.45,
};
/** every blow of the long round, generated: [time thrown, who (0 = hero), kind] */
const WAR: [number, number, "jab" | "cross" | "hook" | "upper"][] = [];
{
  const { p: hero, a: rival } = W3;
  live(hero, -1, -0.9, 0.008, 0.42);
  live(rival, -1, -0.9, 0.008, 0.4);
  hero.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.04);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.035);
  const H: [number, number] = [-1, 0.15]; // the rival is driven toward -x
  const R: [number, number] = [1, -0.15];
  // heavy singles and pairs, both ways, all of them meant
  hero.punch(T3 + 0.55, "jab", 1.1);
  rival.parry(T3 + 0.62, "R", 1);
  hit(rival, hero, T3 + 1.25, "cross", R, 0.13, 1.05, 1.25);
  hit(hero, rival, T3 + 2.0, "cross", H, 0.15, 1.05, 1.3);
  rival.punch(T3 + 2.8, "hook", 1.2, 1.05);
  hero.roll(T3 + 2.82, 1, 0.9);
  hero.bodyHook(T3 + 3.45, 1.1, 1.05);
  rival.push(landOf(T3 + 3.45, 1.05), -0.8, 0.5, 0.1, 0.7);
  rival.punch(T3 + 4.2, "jab", 1.05);
  hero.parry(T3 + 4.27, "R", 1);
  hit(rival, hero, T3 + 4.45, "cross", R, 0.14, 1.05, 1.3);
  hit(hero, rival, T3 + 5.15, "jab", H, 0.08);
  hit(hero, rival, T3 + 5.4, "cross", H, 0.15, 1.05, 1.3);
  hit(rival, hero, T3 + 6.15, "cross", R, 0.14, 1.05, 1.25);
  hit(hero, rival, T3 + 6.95, "hook", [-0.8, -0.5], 0.15, 1.1, 1.25);
  hit(rival, hero, T3 + 7.6, "cross", R, 0.13, 1.05, 1.25);
  // 3:00 — and nobody hears a bell
  hit(hero, rival, K.noBell + 0.35, "cross", H, 0.14, 1.05, 1.3);
  hit(rival, hero, K.bell + 0.3, "jab", R, 0.07);
  hit(rival, hero, K.bell + 0.52, "cross", R, 0.13, 1.05, 1.25);
  // «لحد ما واحد من اللاعبين يوقف»: the heavy one, then the hook — and he stops
  hit(hero, rival, D3.heavy - 0.19 * 1.35, "cross", H, 0.22, 1.35, 1.4);
  hit(hero, rival, D3.stop - 0.42, "hook", [-0.8, -0.5], 0.17, 1.1, 1.3);
  rival.alive.go(D3.stop - 0.15, D3.stop + 0.1, 0);
  rival.bounce.go(D3.stop - 0.15, D3.stop + 0.1, 0);
  rival.sag.go(D3.stop - 0.05, D3.stop + 0.45, 1);
  rival.stepAway(D3.stop + 0.05, hero.pos(), 0.3, 0.6);
  hero.alive.go(D3.stop + 0.1, D3.stop + 0.5, 0.45);
  // «وفي إحدى الروايات»: he comes back — and the long round starts
  rival.sag.go(K.inOne + 0.1, K.inOne + 0.8, 0.1);
  rival.stepToward(K.inOne + 0.25, hero.pos(), 0.3, 0.6);
  live(rival, K.inOne + 0.6, K.inOne + 1.0, 0.007, 0.4);
  live(hero, K.inOne + 0.6, K.inOne + 1.0, 0.007, 0.4);
  let t = D3.warFrom;
  let i = 0;
  const kinds: ("jab" | "cross" | "hook" | "upper")[] = ["cross", "hook", "jab", "cross", "upper", "cross", "hook", "cross"];
  while (t < D3.warTo) {
    const who = i % 2;
    const kind = kinds[i % kinds.length];
    const [a, b] = who ? [rival, hero] : [hero, rival];
    const dir: [number, number] = who ? [1, kind === "hook" ? 0.5 : -0.15] : [-1, kind === "hook" ? -0.5 : 0.15];
    const tired = (t - D3.warFrom) / (D3.warTo - D3.warFrom);
    const slow = 1.05 + 0.25 * tired;
    if (i % 5 === 3) {
      a.punch(t, kind, 1.2, slow);
      b.roll(t + 0.02, who ? 1 : -1, 0.8);
    } else {
      hit(a, b, t, kind, dir, kind === "jab" ? 0.08 : 0.13 + 0.03 * (i % 3 === 0 ? 1 : 0), slow, 1.25);
    }
    WAR.push([t, who, kind]);
    t += 0.4 + 0.1 * tired + (i % 3 === 1 ? 0.08 : 0);
    i++;
  }
  // seven minutes in: arms heavy, feet flat
  for (const x of [hero, rival]) {
    x.sag.go(K.errol, D3.warTo, 0.32);
    x.bounce.go(K.errol, D3.warTo, 0.002);
    x.heels.go(K.errol, D3.warTo, 0.1);
  }
}

/* ---------------------------------------- W5 · Thailand (T5–T6) -- */
// light, warm, the red and the blue corner. Touches, feints, a shot shown and taken back.
export const W5 = pair(0.76, -0.76);
export const D5 = {
  thaiIn: K.thailand,
  thaiOut: K.thereThai - 0.1,
  chips: [K.controlled, K.play, K.technique],
  chipsOut: K.why - 0.15,
  show: K.destroy - 0.25, // the big one is loaded…
  takeBack: K.destroy + 0.2, // …and not thrown
  pause: K.why,
  monthIn: K.because - 0.05,
  fights: K.fight,
  calm: K.notEvery + 0.25,
  monthOut: K.even - 0.15,
  maxIn: K.max - 0.05,
  maxHarder: K.harder,
  maxFights: K.fights,
  maxEase: K.lighten,
  maxOut: T6 - 0.25,
};
/** light work: touches that are parried, slipped or allowed to land as a touch */
const playful = (x: SouthpawActor, y: SouthpawActor, t0: number, t1: number, seed = 0) => {
  let t = t0;
  let i = seed;
  while (t < t1) {
    const [a, b] = i % 2 ? [y, x] : [x, y];
    const dir: [number, number] = a === x ? [-1, 0] : [1, 0];
    const m = i % 5;
    if (m === 0) {
      a.punch(t, "jab", 0.8);
      b.parry(t + 0.07, "R", 0.9);
    } else if (m === 1) {
      a.feint(t);
      b.pull(t + 0.05, 0.6);
    } else if (m === 2) {
      hit(a, b, t, "jab", dir, 0.025, 1.05, 0.75);
    } else if (m === 3) {
      a.punch(t, "jab", 0.8);
      a.punch(t + 0.24, "cross", 0.7, 1.15);
      b.parry(t + 0.07, "R", 0.9);
      b.slip(t + 0.27, a === x ? -1 : 1, 0.09);
    } else {
      a.punch(t, "hook", 0.7, 1.15);
      b.roll(t + 0.02, a === x ? 1 : -1, 0.7);
    }
    t += 0.72 + (m === 3 ? 0.2 : 0) + (i % 3) * 0.06;
    i++;
  }
};
{
  const { p: red, a: blue } = W5;
  live(red, -1, -0.9, 0.02, 0.75);
  live(blue, -1, -0.9, 0.02, 0.75);
  playful(red, blue, T5 + 0.35, K.controlled - 0.5, 0);
  // «متحكّم فيه»: a cross thrown slow enough to be a touch
  hit(red, blue, K.controlled - 0.1, "cross", [-1, 0], 0.03, 1.5, 0.65);
  // «لعب وتكنيك»
  blue.feint(K.play - 0.05);
  red.pull(K.play, 0.6);
  red.feint(K.play + 0.3);
  blue.roll(K.play + 0.34, -1, 0.7);
  blue.punch(K.technique + 0.35, "jab", 0.8);
  red.parry(K.technique + 0.42, "R", 0.9);
  red.punch(K.technique + 0.6, "jab", 0.8);
  blue.slip(K.technique + 0.63, 1, 0.08);
  // «أكثر من محاولة تدمير بعض»: he shows the big one, and takes it back
  red.charge.go(D5.show, D5.show + 0.4, 1);
  blue.guardUp.go(D5.show + 0.1, D5.show + 0.4, 0.06);
  red.charge.go(D5.takeBack, D5.takeBack + 0.45, 0);
  blue.guardUp.go(D5.takeBack + 0.1, D5.takeBack + 0.5, 0);
  // «ليش؟»
  still(red, D5.pause - 0.1, D5.pause + 0.2, 0.5);
  still(blue, D5.pause - 0.1, D5.pause + 0.2, 0.5);
  live(red, K.because, K.because + 0.4, 0.02, 0.75);
  live(blue, K.because, K.because + 0.4, 0.02, 0.75);
  playful(red, blue, K.because + 0.3, T6 - 0.2, 2);
}

/* ----------------------------------------- W6 · the study (T6–T7) -- */
// cold and dark. Three rounds of ordinary sparring — then the picture stops on the man's head.
export const W6 = pair(0.76, -0.76);
export const D6 = {
  studyIn: K.study - 0.05,
  n: K.twenty,
  rounds: K.after + 0.05,
  mins: K.threeMin,
  studyOut: K.result - 0.2,
  freeze: K.result,
  resultIn: K.drop - 0.15,
  temp: K.temporary,
  memory: K.memory,
  slowSignal: K.speed + 0.2, // the signal slows here
  signal: K.speed + 0.5,
  day: K.day,
  resultOut: K.meaning - 0.2,
  wake: K.meaning - 0.1,
  hardLand: K.everyShot + 0.2,
  softLand: K.strong + 0.05,
  meterDrop: K.prove + 0.3,
};
{
  const { p: hero, a: mate } = W6;
  live(hero, -1, -0.9, 0.012, 0.55);
  live(mate, -1, -0.9, 0.012, 0.55);
  const R: [number, number] = [1, 0];
  mate.punch(T6 + 0.35, "jab", 1.0);
  hero.parry(T6 + 0.42, "R", 1);
  hero.punch(T6 + 1.1, "jab", 1.0);
  mate.slip(T6 + 1.13, 1, 0.08);
  hit(mate, hero, K.study + 0.4, "jab", R, 0.07);
  hero.punch(K.stirling + 0.5, "cross", 1.0);
  mate.pull(K.stirling + 0.55, 0.8);
  hit(mate, hero, K.twenty + 0.3, "cross", R, 0.1);
  hit(hero, mate, K.twenty + 1.2, "jab", [-1, 0], 0.06);
  // three rounds: three that get through
  hit(mate, hero, K.after - 0.12, "jab", R, 0.08);
  hit(mate, hero, K.rounds + 0.25, "cross", R, 0.1);
  hero.punch(K.each - 0.3, "jab", 1.0);
  mate.parry(K.each - 0.23, "R", 1);
  hit(mate, hero, K.threeMin - 0.1, "hook", [0.8, 0.5], 0.11, 1.05, 1.1);
  // «والنتيجة؟»: everything stops. He is a little slow coming up.
  still(mate, D6.freeze - 0.25, D6.freeze + 0.1, 0.2);
  hero.alive.go(D6.freeze - 0.25, D6.freeze + 0.1, 0.25);
  hero.bounce.go(D6.freeze - 0.25, D6.freeze + 0.1, 0.002);
  hero.heels.go(D6.freeze - 0.25, D6.freeze + 0.1, 0.15);
  hero.sag.go(D6.freeze, D6.freeze + 0.6, 0.22);
  // «يعني مش كل ضربة…»: back to work — one that is meant, then one that is only shown
  hero.sag.go(D6.wake, D6.wake + 0.4, 0);
  live(hero, D6.wake, D6.wake + 0.4, 0.012, 0.55);
  live(mate, D6.wake, D6.wake + 0.4, 0.012, 0.55);
  hit(hero, mate, D6.hardLand - 0.19 * 1.1, "cross", [-1, 0.15], 0.14, 1.1, 1.25);
  hit(hero, mate, D6.softLand - 0.19 * 1.3, "jab", [-1, 0], 0.025, 1.3, 0.7);
}

/* ------------------------------ W7 · neither, and the real problem (T7–T8) -- */
export const W7 = pair(0.78, -0.78);
export const D7 = {
  hardFrom: K.hardWord - 0.25,
  no1: K.no1,
  lightFrom: K.lightWord - 0.2,
  no2: K.no2,
  meterOut: K.problem1 - 0.05,
  youTag: K.whenYou,
  friendTag: K.friend,
  tagsOut: K.andEach - 0.15,
  stepIn: K.enter,
  chipHero: K.andEach + 0.3,
  chipFriend: K.expects,
  neq: K.differentEnd,
  out: T8 - 0.15,
};
{
  const { p: hero, a: friend } = W7;
  still(hero, -1, -0.9, 0.5);
  still(friend, -1, -0.9, 0.5);
  // «القوي غلط؟»: two that are meant, one each
  live(hero, K.isHard, K.isHard + 0.3, 0.01, 0.45);
  live(friend, K.isHard, K.isHard + 0.3, 0.01, 0.45);
  hit(hero, friend, K.hardWord - 0.1, "cross", [-1, 0.15], 0.15, 1.05, 1.3);
  hit(friend, hero, K.wrong + 0.1, "cross", [1, -0.15], 0.14, 1.05, 1.3);
  // «الخفيف هو الصح دائماً؟»: three touches
  hero.punch(K.andIs + 0.25, "jab", 0.8);
  friend.parry(K.andIs + 0.32, "R", 0.9);
  hit(friend, hero, K.lightWord + 0.1, "jab", [1, 0], 0.025, 1.05, 0.75);
  hit(hero, friend, K.right + 0.05, "jab", [-1, 0], 0.025, 1.05, 0.75);
  friend.feint(K.right + 0.7);
  hero.pull(K.right + 0.75, 0.6);
  // «المشكلة مش بالقوي ولا بالخفيف»: both stand off
  still(hero, K.problem1, K.problem1 + 0.4, 0.45);
  still(friend, K.problem1, K.problem1 + 0.4, 0.45);
  // «تدخلوا نفس الجولة»: both step to the middle
  hero.stepToward(D7.stepIn, friend.pos(), 0.16, 0.5);
  friend.stepToward(D7.stepIn + 0.12, hero.pos(), 0.16, 0.5);
  // «وكل واحد فيكم متوقع إشي مختلف»: one loose, one coiled
  live(hero, K.andEach, K.andEach + 0.4, 0.014, 0.6);
  friend.alive.go(K.expects - 0.2, K.expects + 0.2, 0.8);
  friend.bounce.go(K.expects - 0.2, K.expects + 0.2, 0.004);
  friend.heels.go(K.expects - 0.2, K.expects + 0.2, 0.3);
  friend.crouch.go(K.expects - 0.2, K.expects + 0.3, STANCE.neutral.crouch + 0.05);
  friend.charge.go(K.expects - 0.1, K.expects + 0.4, 0.8);
}

/* ------------------------------------------- W8 · the app (T8–T9) -- */
export const PHONE = {
  in: K.sparr + 0.5,
  scroll: K.youCan - 0.1,
  levels: [K.pLight, K.pHard, K.pWar] as [number, number, number],
  out: T9 + 0.02,
};

/* ------------------------- W9 · the same page, and the one you send it to (T9–END) -- */
export const W9 = pair(0.52, -0.52);
export const D9 = {
  chips: K.both - 0.05, // the same level over both heads
  touch: K.samePage + 0.2, // gloves meet
  chipsOut: K.send - 0.1,
  stepOut: K.samePage + 0.75,
  sendIn: K.send,
  sayLight: K.sayLight, // «خفيف» over you…
  thinksWar: K.thinksWar, // …«حرب» over him
  swing: K.thinksWar + 0.12, // and here it comes
  swingSlow: 1.5,
  endIn: K.voEnd + 0.45,
  tagline: K.voEnd + 0.85,
};
{
  const { p: hero, a: friend } = W9;
  live(hero, -1, -0.9, 0.012, 0.55);
  live(friend, -1, -0.9, 0.013, 0.6);
  // «على نفس الصفحة»: the gloves meet
  hero.punch(D9.touch - 0.19 * 1.3, "jab", 0.55, 1.3);
  friend.punch(D9.touch - 0.19 * 1.3, "jab", 0.55, 1.3);
  hero.stepAway(D9.stepOut, friend.pos(), 0.25, 0.5);
  friend.stepAway(D9.stepOut + 0.08, hero.pos(), 0.25, 0.5);
  // «كل ما تحكيله خفيف»: you paw a jab out
  hero.punch(K.tellHim + 0.1, "jab", 0.75, 1.1);
  friend.parry(K.tellHim + 0.18, "R", 0.9);
  // «بفكّرها حرب!»: he loads and lets it go — and this time you are not there
  friend.charge.go(K.sayLight + 0.2, K.thinks + 0.3, 1);
  friend.crouch.go(K.sayLight + 0.2, K.thinks + 0.3, STANCE.neutral.crouch + 0.05);
  friend.charge.go(D9.swing, D9.swing + 0.2, 0);
  friend.punch(D9.swing, "cross", 1.4, D9.swingSlow);
  hero.pull(D9.swing + 0.12, 1.1);
  hero.stepAway(D9.swing + 0.1, friend.pos(), 0.22, 0.4);
  friend.crouch.go(D9.swing + 0.5, D9.swing + 0.9, STANCE.neutral.crouch);
}

/* ------------------------------------------------------------- casting -- */
export const castOf = (w: WorldId): { p: SouthpawActor | null; a: SouthpawActor | null } => {
  switch (w) {
    case "W0":
      return W0;
    case "W3":
      return W3;
    case "W5":
      return W5;
    case "W6":
      return W6;
    case "W7":
      return W7;
    case "W9":
      return W9;
    default:
      return { p: null, a: null };
  }
};
/** every man in a world, for the blows and the sound */
export const menOf = (w: WorldId): SouthpawActor[] => {
  if (w === "W2") return [W2.usa.front, W2.usa.back, W2.thai.front, W2.thai.back];
  const c = castOf(w);
  return [c.p, c.a].filter(Boolean) as SouthpawActor[];
};

/* ---------------------------------------------------------- the meter -- */
const METER_WIN: [number, number][] = [
  [K.todayLight + 0.25, T2 - 0.2],
  [K.meaning, T7 - 0.2],
  [D7.hardFrom, D7.meterOut],
];
const METER_KEYS: [number, number][] = [
  [K.todayLight + 0.25, 1],
  [D0.warLand, 3],
  [K.meaning, 2],
  [D6.meterDrop, 1],
  [D7.hardFrom, 2],
  [D7.lightFrom, 1],
];
const sm = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
/** what the meter shows at t: opacity, level 0..3, seconds since it last changed */
export const meterAt = (t: number) => {
  let a = 0;
  let wi = -1;
  METER_WIN.forEach(([i, o], k) => {
    const x = sm(i, i + 0.2, t) * (1 - sm(o, o + 0.25, t));
    if (x > a) {
      a = x;
      wi = k;
    }
  });
  if (wi < 0) return { a: 0, v: 0, since: 9 };
  const [w0, w1] = METER_WIN[wi];
  const keys = METER_KEYS.filter(([kt]) => kt >= w0 - 1e-6 && kt <= w1 + 0.3);
  let v = keys[0][1];
  let since = t - keys[0][0];
  for (let i = 1; i < keys.length; i++) {
    const [kt, kv] = keys[i];
    if (t >= kt) {
      v = keys[i - 1][1] + (kv - keys[i - 1][1]) * sm(kt, kt + 0.14, t);
      since = t - kt;
    }
  }
  return { a, v, since: Math.max(0, since) };
};

/* ------------------------------------------------------ the round clock -- */
// real time through 3:00 (the bell that does not come), then let go for the Spence story
const CLOCK: [number, number][] = [
  [D3.clockZero - 4, 176],
  [D3.clockZero, 180],
  [D3.run, 180 + (D3.run - D3.clockZero)],
  [D3.seven + 0.1, 421],
  [D3.seven + 4.1, 425],
];
export const clockSec = (t: number) => {
  if (t <= CLOCK[0][0]) return CLOCK[0][1];
  for (let i = 0; i < CLOCK.length - 1; i++) {
    const [t0, v0] = CLOCK[i];
    const [t1, v1] = CLOCK[i + 1];
    if (t < t1) {
      const u = (t - t0) / (t1 - t0);
      // the run-up eases in and out; the rest is plain seconds
      const k = i === 2 ? u * u * (3 - 2 * u) : u;
      return v0 + (v1 - v0) * k;
    }
  }
  return CLOCK[CLOCK.length - 1][1];
};

/* ------------------------------------------------------- the UI cues -- */
export const U = {
  hook: { kicker: K.sparring, light: K.light, or: K.or, hard: K.hard, out: K.imagine - 0.2 },
  clock: { in: D3.clockIn, out: D3.clockOut, bell: D3.clockZero, strike: D3.strike, track: D3.track, name: D3.name, seven: D3.seven, run: D3.run },
  month: { in: D5.monthIn, fights: D5.fights, calm: D5.calm, out: D5.monthOut },
  max: { in: D5.maxIn, harder: D5.maxHarder, fights: D5.maxFights, ease: D5.maxEase, out: D5.maxOut },
  study: { in: D6.studyIn, n: D6.n, rounds: D6.rounds, min: D6.mins, out: D6.studyOut },
  result: { in: D6.resultIn, temp: D6.temp, memory: D6.memory, signal: D6.signal, day: D6.day, out: D6.resultOut },
  sparr: K.sparr,
  phone: PHONE,
  endIn: D9.endIn,
  tagline: D9.tagline,
  end: END_SECONDS,
};

/** the cover: the two men in the middle, one chip each, not the same */
export const COVER_T = K.differentEnd + 0.55;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, SouthpawActor, number, number, number][] = [
  ["W0p", W0.p, -1, T2, 2.35],
  ["W0a", W0.a, -1, T2, 2.35],
  ["W2uf", W2.usa.front, T2, T3, 2.35],
  ["W2ub", W2.usa.back, T2, T3, 2.35],
  ["W2tf", W2.thai.front, T2, T3, 2.35],
  ["W2tb", W2.thai.back, T2, T3, 2.35],
  ["W3p", W3.p, T3, T5, 2.35],
  ["W3a", W3.a, T3, T5, 2.35],
  ["W5p", W5.p, T5, T6, 2.35],
  ["W5a", W5.a, T5, T6, 2.35],
  ["W6p", W6.p, T6, T7, 2.35],
  ["W6a", W6.a, T6, T7, 2.35],
  ["W7p", W7.p, T7, T8, 2.35],
  ["W7a", W7.a, T7, T8, 2.35],
  ["W9p", W9.p, T9, END_SECONDS, 2.35],
  ["W9a", W9.a, T9, END_SECONDS, 2.35],
];
export const PAIRS: [string, SouthpawActor, SouthpawActor, number, number, number?][] = [
  ["W0", W0.p, W0.a, 0, T2, 0.9],
  ["W2u", W2.usa.front, W2.usa.back, T2, T3],
  ["W2t", W2.thai.front, W2.thai.back, T2, T3],
  ["W3", W3.p, W3.a, T3, T5],
  ["W5", W5.p, W5.a, T5, T6],
  ["W6", W6.p, W6.a, T6, T7],
  ["W7", W7.p, W7.a, T7, T8],
  ["W9", W9.p, W9.a, T9, END_SECONDS, 0.9],
];
export { WAR };
