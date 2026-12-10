import { STANCE } from "../SparrFiveReel/actor";
import { SouthpawActor } from "../SparrSouthpawReel/actor";

/**
 * SparrProAmReel — «الفرق بين ملاكمة الهواة والمحترفين». Built 2026-11-07 on Musab's
 * ElevenLabs Mansour take of 13:49 (121.1 s, raw) and his script word for word. Transcribed
 * with faster-whisper, aligned by build/align.py; every onset below is from build/aligned.json.
 *
 * World: ring centred on the origin. The AMATEUR corner is -x (facing +x), the PRO corner is
 * +x (facing -x). Camera az 0 = on +z: profile, the pro screen-right, the amateur screen-left,
 * the bone line between them on x = 0. Every actor is authored in REAL seconds against the VO.
 */

export const FPS = 30;
export const END_SECONDS = 124.6;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const PF = -PI / 2; // the pro (+x) faces -x
export const AF = PI / 2; // the amateur (-x) faces +x

/* ------------------------------------------------------------ the words -- */
export const K = {
  big: 0.44, // «كبير»
  pro: 1.76, // «الاحترافية»
  am: 3.28, // «الهواة»
  notOnly: 4.23, // «والفرق مش بس»
  rounds: 5.66, // «الجولات»
  gloves: 6.74, // «القفازات»
  truth: 7.38, // «بالحقيقة»
  worlds: 9.6, // «عالمين»
  different: 10.16, // «مختلفين»
  letMe: 11.93, // «خليني أوضحلك»
  first: 13.2, // «أول إشي»
  amateur: 13.68, // «ملاكمة الهواة»
  olympic: 15.78, // «الأولمبية»
  youSee: 16.72, // «بتشوف فيها»
  red: 17.94, // «أحمر»
  blue: 18.94, // «أزرق»
  padded: 19.67, // «وقفازات مبطنة»
  headgear: 20.78, // «وواقي رأس»
  ages: 21.64, // «للفئات العمرية الصغيرة»
  bout: 23.43, // «النزال»
  three: 24.12, // «ثلاث جولات»
  perRound: 27.44, // «وكل جولة»
  twoMin: 28.08, // «دقيقتين»
  threeMin: 28.94, // «ثلاث»
  faster: 29.79, // «الإيقاع أسرع»
  more: 30.78, // «الحركة أكثر»
  punches: 31.88, // «وعدد اللكمات»
  higher: 32.96, // «أعلى»
  most: 33.8, // «والأهم؟»
  record: 34.63, // «سجلّك»
  notDefine: 35.6, // «مش هو اللي بحدد»
  future: 36.74, // «مستقبلك»
  lose: 37.3, // «بتخسر نزال»
  learn: 38.8, // «بتتعلم»
  comeBack: 39.52, // «وبترجع تلعب»
  noMoney: 41.24, // «وما في مقابل مادي»
  but: 43.82, // «أما»
  proWord: 44.5, // «الاحترافية»
  here: 45.92, // «فهون»
  differs: 46.94, // «مختلف»
  itIs: 47.96, // «هي الملاكمة»
  watch: 48.86, // «بتشوفها»
  proFights: 49.82, // «المحترفين»
  smaller: 50.77, // «والقفازات الأصغر»
  noHeadgear: 51.94, // «وبدون واقي رأس»
  roundsCan: 53.55, // «الجولات ممكن توصل»
  twelve: 55.06, // «12»
  longer: 56.34, // «والقتال أطول»
  heavier: 57.32, // «والضربات أثقل»
  ko: 59.12, // «K.O»
  tko: 59.74, // «T.K.O»
  part: 60.08, // «جزء أساسي»
  training: 63.4, // «التدريب»
  prep: 64.3, // «التحضير»
  style: 65.48, // «أسلوب اللعب»
  important: 66.63, // «وهون في فرق مهم جداً»
  win: 68.9, // «كل فوز»
  loss: 69.84, // «وكل خسارة»
  added: 70.4, // «بتنضاف لسجلك»
  proRecord: 71.44, // «الاحترافي»
  career: 72.43, // «وبتأثر على مسيرتك»
  name: 75.05, // «ممكن تبني اسمك»
  millions: 77.06, // «بملايين الدولارات»
  loseChances: 78.75, // «وممكن تخسر فرص كبيرة»
  turnedPro: 80.74, // «انتقلت للاحتراف»
  before: 82.15, // «قبل ما تكون جاهز»
  thatsWhy: 83.66, // «وعشان هيك»
  manyPros: 84.62, // «كثير من المحترفين»
  longRecord: 86.08, // «سجل طويل»
  wins: 88.28, // «انتصارات»
  losses: 88.98, // «وخسارات»
  because: 90.1, // «لأنه كل نزال»
  experience: 91.28, // «خبرة»
  readyPro: 92.36, // «للاحتراف»
  neither: 93.54, // «والموضوع مش إنه»
  better: 95.0, // «أحسن»
  opposite: 96.24, // «العكس»
  each: 97.04, // «كل واحد»
  path: 97.74, // «طريقه»
  rules: 98.24, // «وقوانينه»
  goals: 99.14, // «وأهدافه»
  finally: 100.34, // «وبالنهاية»
  hobby: 102.14, // «هاوي»
  proTag: 102.8, // «محترف»
  mostImportant: 103.75, // «أهم إشي»
  people: 104.8, // «ناس»
  train: 105.08, // «تتمرن»
  play: 105.66, // «وتلعب معهم»
  improve: 106.38, // «وتطور مستواك»
  thisIs: 108.09, // «وهذا بالضبط»
  sparr: 109.7, // «Sparr»
  place: 110.48, // «مكان»
  boxers: 111.46, // «ملاكمين ومقاتلين»
  connect: 113.6, // «تتواصل»
  organise: 114.42, // «وتنظم نزالات»
  level: 116.02, // «وتلاقي ناس على مستواك»
  becauseNot: 117.99, // «لأنه مش لازم»
  same: 119.58, // «نفس»
  four: 119.8, // «الأربعة»
  every: 120.28, // «كل مرة»
  voEnd: 120.8,
};

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "W0" | "W1" | "W3" | "W4" | "W5" | "W6" | "W7";
export const CUTS: [number, WorldId][] = [
  [0, "W0"],
  [K.first, "W1"],
  [K.itIs, "W3"],
  [K.thatsWhy, "W4"],
  [K.neither, "W5"],
  [K.thisIs - 0.1, "W6"],
  [K.becauseNot - 0.1, "W7"],
];
/** boundaries that are not whip-pans */
export const SOFT_CUTS: number[] = [K.itIs, K.thisIs - 0.1];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "W0";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

/** the footage insert: the real dark ring on «اللي بتشوفها بنزالات المحترفين» (clip, reel in, reel out) */
export const FOOTAGE: { clip: string; a: number; b: number }[] = [{ clip: "pro_ring.mp4", a: K.watch, b: K.smaller - 0.08 }];

const pair = (px: number, ax: number, z = 0) => {
  const p = new SouthpawActor(px, z, PF, STANCE.neutral);
  const a = new SouthpawActor(ax, z, AF, STANCE.neutral);
  a.phase = 1.4;
  return { p, a };
};
const live = (x: SouthpawActor, t0: number, t1: number, bounce = 0.014, heels = 0.6) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.guardUp.go(t0, t1, 0);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, 1);
};
const still = (x: SouthpawActor, t0: number, t1: number, al = 0.35) => {
  x.alive.go(t0, t1, al);
  x.bounce.go(t0, t1, 0.003);
  x.heels.go(t0, t1, 0.2);
  x.sway.go(t0, t1, 0.3);
};
/** a straight that lands on the other man */
const lands = (from: SouthpawActor, to: SouthpawActor, t: number, kind: "jab" | "cross", dir: number, slow = 1, mag = 0.1, power = 1.1) => {
  from.punch(t, kind, power, slow);
  to.push(t + 0.18 * slow, dir, 0, mag, 0.55);
};

/* ----------------------------------------- W0 · the hook: the face-off (0–first) -- */
// two men squared up across the line, each in his own light: the pro bare and dark, the amateur in red with headgear
export const W0 = pair(0.78, -0.78);
export const D0 = {
  proTag: K.pro,
  proTagOut: K.notOnly + 0.6,
  amTag: K.am,
  amTagOut: K.notOnly + 0.6,
  rowRounds: K.rounds - 0.05,
  rowGloves: K.gloves - 0.05,
  rowsStrike: K.truth + 0.2, // «بالحقيقة»: not these
  rowsOut: K.worlds - 0.15,
  split: K.worlds - 0.05, // the line becomes a wall, the worlds separate
  splitOut: K.letMe + 0.9,
};
{
  const { p, a } = W0;
  live(p, -1, -0.9, 0.012, 0.5);
  live(a, -1, -0.9, 0.016, 0.7);
  // feeling each other out across the line; the amateur busier
  a.punch(K.am + 0.3, "jab", 1.0);
  p.parry(K.am + 0.37, "R", 1);
  p.punch(K.notOnly + 0.5, "jab", 1.05);
  a.slip(K.notOnly + 0.53, 1, 0.08);
  a.punch(K.rounds + 0.4, "jab", 1.0);
  a.punch(K.rounds + 0.62, "cross", 1.0);
  p.pull(K.rounds + 0.45, 0.8);
  p.punch(K.gloves + 0.5, "cross", 1.1, 1.3);
  a.slip(K.gloves + 0.55, -1, 0.1);
  // «عالمين مختلفين»: both settle, hands up, looking across the wall
  still(p, K.worlds, K.worlds + 0.4, 0.5);
  still(a, K.worlds, K.worlds + 0.4, 0.5);
}

/* ---------------------------------- W1 · amateur, then the turn (first–itIs) -- */
// red corner on +x, blue corner on -x: headgear, padded gloves, flat white arena light.
// From «أما» the gear comes off and the room drops to one spot: the same two men, now pros.
export const W1 = pair(0.76, -0.76);
export const D1 = {
  medal: K.olympic - 0.05,
  medalOut: K.youSee + 0.9,
  redTag: K.red,
  blueTag: K.blue,
  tagsOut: K.padded + 0.5,
  glovesGlow: K.padded,
  glovesGlowOut: K.headgear + 0.9,
  headTag: K.headgear,
  headTagOut: K.ages + 0.9,
  roundsIn: K.bout - 0.05,
  roundsThree: K.three,
  timerIn: K.perRound,
  timerTwo: K.twoMin,
  timerThree: K.threeMin,
  roundsOut: K.faster - 0.2,
  pace: K.faster, // the flurry
  counterIn: K.punches - 0.05,
  counterOut: K.most - 0.1,
  freeze: K.most, // «والأهم؟» everything stops
  recordIn: K.record - 0.05,
  recordOut: K.but - 0.3,
  lossChip: K.lose + 0.3,
  learnFlip: K.learn + 0.05,
  newChip: K.comeBack + 0.3,
  moneyIn: K.noMoney + 0.2,
  moneyOut: K.but - 0.3,
  dim: K.but, // the house dies
  gearOff: K.proWord, // headgear lifts, colours turn
  kick: 45.2, // the music's second drop lands in his pause: the spot snaps on
  rim: K.here, // the red rim rises
  stamp: K.differs, // «مختلف»
};
{
  const { p: red, a: blue } = W1;
  live(red, -1, -0.9, 0.016, 0.7);
  live(blue, -1, -0.9, 0.015, 0.65);
  // the introduction: busy, light, amateur rhythm
  red.punch(K.first + 0.6, "jab", 1.0);
  blue.parry(K.first + 0.67, "R", 1);
  blue.punch(K.olympic + 0.3, "jab", 1.0);
  red.slip(K.olympic + 0.33, 1, 0.08);
  // «أحمر» the red one jabs, «أزرق» the blue answers
  red.punch(K.red + 0.1, "jab", 1.05);
  blue.parry(K.red + 0.17, "R", 1);
  blue.punch(K.blue + 0.1, "jab", 1.05);
  red.parry(K.blue + 0.17, "R", 1);
  // «مبطنة»: both touch gloves high — a double jab that meets
  red.punch(K.padded + 0.2, "jab", 0.6);
  blue.punch(K.padded + 0.2, "jab", 0.6);
  // «واقي رأس»: a head shot that bounces off the headgear
  lands(blue, red, K.headgear + 0.35, "jab", 1, 1, 0.05, 1.0);
  red.punch(K.ages + 0.4, "jab", 1.0);
  // rounds: circling
  red.shuffle(K.bout + 0.2, [0, 1], 0.3, 0.5);
  blue.shuffle(K.bout + 0.5, [0, 1], 0.3, 0.5);
  red.turnToward(K.bout + 0.8, 0.3, blue.pos());
  blue.turnToward(K.bout + 1.1, 0.3, red.pos());
  red.punch(K.three + 0.5, "jab", 1.0);
  blue.punch(K.three + 0.9, "jab", 1.0);
  red.parry(K.three + 0.97, "R", 1);
  blue.punch(K.perRound + 0.4, "cross", 1.0);
  red.pull(K.perRound + 0.45, 0.8);
  red.punch(K.twoMin + 0.4, "jab", 1.0);
  // «الإيقاع أسرع»: a fast 1-2-1 each
  for (const [who, other, t] of [
    [red, blue, K.faster + 0.05],
    [blue, red, K.faster + 0.55],
  ] as const) {
    who.punch(t, "jab", 1.0, 0.85);
    who.punch(t + 0.18, "cross", 1.05, 0.85);
    who.punch(t + 0.36, "jab", 1.0, 0.85);
    other.parry(t + 0.06, "R", 1);
    other.slip(t + 0.2, 1, 0.08);
    other.parry(t + 0.42, "L", 1);
  }
  // «الحركة أكثر»: both move — a lateral shuffle, then back
  red.shuffle(K.more + 0.05, [0, -1], 0.5, 0.45);
  blue.shuffle(K.more + 0.2, [0, -1], 0.45, 0.45);
  red.turnToward(K.more + 0.55, 0.25, blue.pos());
  blue.turnToward(K.more + 0.7, 0.25, red.pos());
  // «وعدد اللكمات أعلى»: the flurry — both, alternating, the counter runs on it
  flurry(red, blue, K.punches + 0.1, K.most - 0.25);
  // «والأهم؟» everything stops
  still(red, K.most, K.most + 0.3, 0.3);
  still(blue, K.most, K.most + 0.3, 0.3);
  // «بتخسر نزال»: the blue lands, the red sags; «بتتعلم» he resets; «وبترجع» he comes back and jabs
  live(blue, K.record + 0.6, K.record + 0.9, 0.012, 0.6);
  live(red, K.record + 0.8, K.record + 1.1, 0.012, 0.6);
  blue.punch(K.lose - 0.1, "jab", 1.0);
  lands(blue, red, K.lose + 0.15, "cross", 1, 1.2, 0.14);
  red.sag.go(K.lose + 0.45, K.lose + 0.9, 0.8);
  red.alive.go(K.lose + 0.45, K.lose + 0.9, 0.2);
  red.sag.go(K.learn + 0.05, K.learn + 0.5, 0);
  live(red, K.learn + 0.1, K.learn + 0.5, 0.016, 0.7);
  red.stepToward(K.comeBack + 0.1, blue.pos(), 0.2, 0.4);
  red.punch(K.comeBack + 0.55, "jab", 1.05);
  blue.parry(K.comeBack + 0.62, "R", 1);
  red.punch(K.comeBack + 0.8, "cross", 1.0);
  blue.slip(K.comeBack + 0.83, -1, 0.09);
  // «ما في مقابل مادي»: easy
  blue.punch(K.noMoney + 0.6, "jab", 1.0);
  red.parry(K.noMoney + 0.67, "R", 1);
  // the turn: both go still as the house dies; on the kick they come alive as pros, lower, heavier
  still(red, K.but, K.but + 0.5, 0.25);
  still(blue, K.but, K.but + 0.5, 0.25);
  red.bounce.go(K.but, K.but + 0.5, 0);
  blue.bounce.go(K.but, K.but + 0.5, 0);
  live(red, D1.kick, D1.kick + 0.5, 0.009, 0.45);
  live(blue, D1.kick, D1.kick + 0.5, 0.008, 0.4);
  red.crouch.go(D1.kick, D1.kick + 0.6, STANCE.neutral.crouch + 0.045);
  blue.crouch.go(D1.kick, D1.kick + 0.6, STANCE.neutral.crouch + 0.04);
  red.punch(K.differs + 0.25, "jab", 1.1, 1.15);
  blue.pull(K.differs + 0.3, 0.9);
}
/** a two-man flurry: alternating jabs and crosses every 0.2 s, parried and slipped */
function flurry(x: SouthpawActor, y: SouthpawActor, t0: number, t1: number) {
  let t = t0;
  let i = 0;
  while (t < t1) {
    const who = i % 2 ? y : x;
    const other = i % 2 ? x : y;
    const kind = i % 3 === 2 ? "cross" : "jab";
    who.punch(t, kind, 0.95, 0.8);
    if (i % 2) other.parry(t + 0.05, i % 4 === 1 ? "R" : "L", 0.9);
    else other.slip(t + 0.04, i % 4 === 0 ? 1 : -1, 0.06);
    t += 0.21;
    i++;
  }
}
export const FLURRY = { t0: K.punches + 0.1, t1: K.most - 0.25, step: 0.21 };

/* --------------------------------------------- W3 · pro (itIs–thatsWhy) -- */
// bare, dark, one spot. Heavy single shots, a K.O, the training alone, the record, the belt, the fall.
export const W3 = pair(0.76, -0.76);
export const D3 = {
  smallTag: K.smaller + 0.1,
  smallTagOut: K.noHeadgear + 0.85,
  bareTag: K.noHeadgear + 0.1,
  bareTagOut: K.roundsCan - 0.1,
  roundsIn: K.roundsCan - 0.05,
  roundsClimb: K.roundsCan + 0.55, // ١ → ١٢, landing on «12»
  roundsLand: K.twelve + 0.1,
  roundsOut: K.heavier - 0.3,
  heavy: K.heavier + 0.08, // the slow cross
  heavyLand: K.heavier + 0.08 + 0.19 * 2.2,
  finisher: K.ko - 0.42, // the hook that ends it
  finisherLand: K.ko - 0.42 + 0.19 * 1.3,
  blackout: K.ko, // lights out
  koStamp: K.ko + 0.1,
  tkoStamp: K.tko,
  stampsOut: K.part + 1.3,
  cardsIn: K.training - 0.5,
  cards: [K.training, K.prep, K.style],
  cardsOut: K.important - 0.2,
  recordIn: K.important + 0.15,
  winHit: K.win + 0.25,
  lossHit: K.loss + 0.35,
  recordLabel: K.added,
  recordOut: K.name - 0.2,
  nameIn: K.name,
  purseIn: K.millions - 0.1,
  purseRun: K.millions,
  belt: K.millions + 0.05,
  purseLock: K.loseChances + 0.1, // the counter dies
  beltOut: K.turnedPro + 0.3,
  fall: K.before - 0.2, // the shot that shows he was not ready
  fallLand: K.before - 0.2 + 0.19 * 1.4,
  readyStamp: K.before + 0.15,
  readyOut: K.thatsWhy - 0.2,
};
{
  const { p: hero, a: rival } = W3;
  live(hero, -1, -0.9, 0.009, 0.45);
  live(rival, -1, -0.9, 0.008, 0.4);
  hero.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.04);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.035);
  // pawing, heavy singles
  rival.punch(K.smaller + 0.5, "jab", 1.05, 1.1);
  hero.parry(K.smaller + 0.57, "R", 1);
  hero.punch(K.noHeadgear + 0.55, "jab", 1.05, 1.1);
  rival.pull(K.noHeadgear + 0.6, 0.8);
  // the rounds climb: they circle, the long fight
  hero.shuffle(K.roundsCan + 0.3, [0, 1], 0.35, 0.6);
  rival.shuffle(K.roundsCan + 0.7, [0, 1], 0.3, 0.6);
  hero.turnToward(K.roundsCan + 1.0, 0.35, rival.pos());
  rival.turnToward(K.roundsCan + 1.3, 0.35, hero.pos());
  rival.punch(K.twelve + 0.4, "cross", 1.1, 1.2);
  hero.roll(K.twelve + 0.45, 1, 0.9);
  hero.punch(K.longer + 0.3, "jab", 1.0, 1.1);
  rival.parry(K.longer + 0.37, "R", 1);
  // «والضربات أثقل»: the slow cross lands, the whole man moves
  hero.punch(D3.heavy, "cross", 1.3, 2.2);
  rival.push(D3.heavyLand, -1, -0.3, 0.2, 0.9);
  rival.alive.go(D3.heavyLand, D3.heavyLand + 0.3, 0.4);
  // «K.O»: the lead hook that finishes it; he folds and stays down
  hero.punch(D3.finisher, "hook", 1.3, 1.3);
  rival.push(D3.finisherLand, -0.9, 0.4, 0.22, 1.0);
  rival.fold.go(D3.finisherLand + 0.05, D3.finisherLand + 0.5, 1);
  rival.sag.go(D3.finisherLand + 0.3, D3.finisherLand + 0.9, 1);
  rival.alive.go(D3.finisherLand, D3.finisherLand + 0.2, 0);
  rival.bounce.go(D3.finisherLand, D3.finisherLand + 0.2, 0);
  rival.crouch.go(D3.finisherLand + 0.1, D3.finisherLand + 0.8, STANCE.neutral.crouch + 0.2);
  hero.alive.go(K.ko + 0.5, K.ko + 0.9, 0.5);
  // «التدريب، التحضير، أسلوب اللعب»: the hero works alone — jab, jab-cross, slip-hook; the rival gets up slowly
  live(hero, K.part + 1.2, K.part + 1.6, 0.011, 0.5);
  hero.punch(K.training + 0.15, "jab", 1.05, 1.0);
  hero.punch(K.training + 0.42, "jab", 1.05, 1.0);
  hero.punch(K.prep + 0.1, "jab", 1.0, 1.0);
  hero.punch(K.prep + 0.32, "cross", 1.15, 1.0);
  hero.slip(K.style + 0.05, 1, 0.1);
  hero.punch(K.style + 0.35, "hook", 1.15, 1.1);
  rival.fold.go(K.prep, K.prep + 1.2, 0);
  rival.sag.go(K.prep, K.prep + 1.2, 0.3);
  rival.crouch.go(K.prep, K.prep + 1.2, STANCE.neutral.crouch + 0.035);
  live(rival, K.style + 0.6, K.style + 1.0, 0.008, 0.4);
  rival.sag.go(K.style + 0.6, K.style + 1.0, 0);
  // «كل فوز»: his cross lands; «وكل خسارة»: the rival's lands on him
  lands(hero, rival, D3.winHit - 0.19, "cross", -1, 1.0, 0.13, 1.2);
  rival.punch(D3.lossHit - 0.6, "jab", 1.0, 1.0);
  hero.parry(D3.lossHit - 0.53, "R", 1);
  lands(rival, hero, D3.lossHit - 0.19, "cross", 1, 1.0, 0.13, 1.2);
  hero.alive.go(D3.lossHit + 0.3, D3.lossHit + 0.6, 0.5);
  live(hero, K.career, K.career + 0.4, 0.009, 0.45);
  // «ممكن تبني اسمك»: both hands up — the win
  hero.guardUp.go(K.name + 0.2, K.name + 0.6, 0.32);
  hero.alive.go(K.name + 0.2, K.name + 0.6, 0.2);
  hero.bounce.go(K.name + 0.2, K.name + 0.6, 0.004);
  rival.alive.go(K.name, K.name + 0.4, 0.2);
  rival.sag.go(K.name, K.name + 0.5, 0.5);
  // «وممكن تخسر فرص كبيرة»: the hands come down; «قبل ما تكون جاهز»: he eats the one he was not ready for
  hero.guardUp.go(K.loseChances, K.loseChances + 0.5, -0.1);
  hero.alive.go(K.loseChances, K.loseChances + 0.5, 0.4);
  rival.sag.go(K.loseChances + 0.3, K.loseChances + 0.8, 0);
  live(rival, K.loseChances + 0.4, K.loseChances + 0.8, 0.01, 0.45);
  rival.punch(K.turnedPro + 0.2, "jab", 1.05, 1.0);
  hero.guardUp.go(K.turnedPro, K.turnedPro + 0.3, 0);
  rival.punch(D3.fall, "cross", 1.3, 1.4);
  hero.push(D3.fallLand, 1, 0.3, 0.2, 0.9);
  hero.sag.go(D3.fallLand + 0.1, D3.fallLand + 0.7, 1);
  hero.alive.go(D3.fallLand, D3.fallLand + 0.3, 0);
  hero.bounce.go(D3.fallLand, D3.fallLand + 0.3, 0);
  hero.crouch.go(D3.fallLand + 0.1, D3.fallLand + 0.8, STANCE.neutral.crouch + 0.12);
}

/* --------------------------- W4 · the pros' amateur records (thatsWhy–neither) -- */
// one man alone in the dark, working: the ledger of real amateur records over him
export const W4 = { h: new SouthpawActor(0.1, 0.1, PF + 0.35, STANCE.neutral), o: null as SouthpawActor | null };
export const D4 = {
  ledgerIn: K.manyPros + 0.1,
  rows: [K.longRecord + 0.1, K.longRecord + 0.55, K.longRecord + 1.0],
  winsGlow: K.wins,
  lossesGlow: K.losses,
  ledgerOut: K.neither - 0.3,
  expStamp: K.experience,
  expOut: K.neither - 0.3,
};
{
  const h = W4.h;
  live(h, -1, -0.9, 0.012, 0.55);
  // shadow boxing: a working pattern, never the same twice
  const seq: [number, "jab" | "cross" | "hook" | "upper"][] = [
    [K.thatsWhy + 0.4, "jab"],
    [K.thatsWhy + 0.62, "cross"],
    [K.manyPros + 0.5, "jab"],
    [K.manyPros + 0.72, "jab"],
    [K.manyPros + 1.0, "hook"],
    [K.longRecord + 0.4, "cross"],
    [K.longRecord + 1.2, "jab"],
    [K.longRecord + 1.42, "cross"],
    [K.longRecord + 1.7, "upper"],
    [K.wins + 0.2, "jab"],
    [K.losses + 0.3, "cross"],
    [K.because + 0.3, "jab"],
    [K.because + 0.52, "cross"],
    [K.experience + 0.3, "hook"],
    [K.readyPro + 0.2, "jab"],
    [K.readyPro + 0.42, "cross"],
  ];
  seq.forEach(([t, k]) => h.punch(t, k, 1.1, 1.0));
  h.slip(K.manyPros + 0.3, 1, 0.1);
  h.slip(K.longRecord + 0.9, -1, 0.1);
  h.roll(K.wins - 0.3, 1, 0.9);
  h.slip(K.because, 1, 0.09);
  h.shuffle(K.longRecord + 2.0, [1, 0.4], 0.35, 0.5);
  h.shuffle(K.because + 0.9, [-1, -0.4], 0.35, 0.5);
}

/* --------------------------------- W5 · neither is better (neither–thisIs) -- */
// the face-off again: the wall between them, then «تلاقي ناس» — the wall goes, they meet, gloves touch
export const W5 = pair(0.78, -0.78);
export const D5 = {
  wallIn: K.neither - 0.1,
  wallOut: K.mostImportant + 0.2,
  tapeIn: K.each - 0.1,
  rows: [K.path, K.rules, K.goals],
  tapeOut: K.mostImportant - 0.1,
  hobbyTag: K.hobby,
  proTag: K.proTag,
  tagsOut: K.mostImportant + 0.4,
  meet: K.people - 0.1, // both step in
  touch: K.play + 0.3, // gloves meet on the line
  spar: K.improve + 0.3, // and they work
};
{
  const { p, a } = W5;
  live(p, -1, -0.9, 0.01, 0.45);
  live(a, -1, -0.9, 0.015, 0.65);
  a.punch(K.better + 0.3, "jab", 1.0);
  p.parry(K.better + 0.37, "R", 1);
  p.punch(K.opposite + 0.3, "jab", 1.05, 1.1);
  a.slip(K.opposite + 0.33, 1, 0.08);
  a.punch(K.rules + 0.3, "jab", 1.0);
  a.punch(K.rules + 0.5, "cross", 1.0);
  p.pull(K.rules + 0.35, 0.8);
  p.punch(K.finally + 0.5, "cross", 1.1, 1.2);
  a.slip(K.finally + 0.55, -1, 0.1);
  // «أهم إشي تلاقي ناس»: both step to the line
  p.stepToward(D5.meet, a.pos(), 0.3, 0.45);
  a.stepToward(D5.meet + 0.15, p.pos(), 0.3, 0.45);
  // «وتلعب معهم»: the glove touch — a soft jab each, meeting over the line
  p.punch(D5.touch, "jab", 0.55, 1.3);
  a.punch(D5.touch, "jab", 0.55, 1.3);
  // «وتطور مستواك»: they work
  a.punch(D5.spar, "jab", 1.0);
  p.parry(D5.spar + 0.07, "R", 1);
  p.punch(D5.spar + 0.4, "jab", 1.0);
  a.parry(D5.spar + 0.47, "R", 1);
  a.punch(D5.spar + 0.75, "cross", 1.0);
  p.roll(D5.spar + 0.8, 1, 0.8);
}

/* ------------------------------------------- W6 · the app (thisIs–becauseNot) -- */
export const PHONE = {
  in: K.sparr + 0.25,
  pins: [K.boxers + 0.1, K.boxers + 0.3, K.boxers + 0.5, K.boxers + 0.7, K.boxers + 0.9],
  profile: K.connect - 0.05, // «تتواصل»: a fighter's profile
  host: K.organise + 0.15, // «وتنظم نزالات»: the host tap
  published: K.organise + 0.55,
  out: K.becauseNot - 0.25,
};

/* --------------------------------- W7 · the same four, and the end (becauseNot–END) -- */
export const W7 = {
  h: new SouthpawActor(1.0, 0, PF, STANCE.neutral),
  o: null as SouthpawActor | null,
  four: [] as SouthpawActor[],
};
export const D7 = {
  fourTag: K.four,
  fourTagOut: K.voEnd + 0.4,
  endIn: K.voEnd + 0.35,
  tagline: K.voEnd + 0.75,
};
{
  const h = W7.h;
  live(h, -1, -0.9, 0.01, 0.5);
  h.punch(K.same + 0.1, "jab", 1.0);
  [
    [-0.3, 0.05],
    [-0.9, -0.35],
    [-1.5, 0.3],
    [-2.1, -0.15],
  ].forEach(([x, z], i) => {
    const c = new SouthpawActor(x, z, AF, STANCE.neutral);
    c.phase = 0.7 * (i + 1);
    live(c, -1, -0.9, 0.012 - i * 0.001, 0.5);
    c.punch(K.becauseNot + 0.3 + i * 0.45, "jab", 1.0);
    W7.four.push(c);
  });
}

/* ------------------------------------------------------------- casting -- */
export const castOf = (w: WorldId): { p: SouthpawActor | null; a: SouthpawActor | null } => {
  switch (w) {
    case "W0":
      return W0;
    case "W1":
      return W1;
    case "W3":
      return W3;
    case "W4":
      return { p: W4.h, a: null };
    case "W5":
      return W5;
    case "W6":
      return { p: null, a: null };
    case "W7":
      return { p: W7.h, a: null };
  }
};

/* ------------------------------------------------------- the UI cues -- */
export const U = {
  tape0: { in: D0.rowRounds, rounds: D0.rowRounds, gloves: D0.rowGloves, strike: D0.rowsStrike, out: D0.rowsOut },
  split: D0.split,
  splitOut: D0.splitOut,
  worlds: K.worlds,
  medal: D1.medal,
  medalOut: D1.medalOut,
  rounds1: { in: D1.roundsIn, three: D1.roundsThree, timerIn: D1.timerIn, two: D1.timerTwo, threeMin: D1.timerThree, out: D1.roundsOut },
  counter: { in: D1.counterIn, out: D1.counterOut, flurry: FLURRY },
  freeze: D1.freeze,
  record1: { in: D1.recordIn, loss: D1.lossChip, learn: D1.learnFlip, next: D1.newChip, out: D1.recordOut },
  money: { in: D1.moneyIn, out: D1.moneyOut },
  turn: { dim: D1.dim, gearOff: D1.gearOff, kick: D1.kick, rim: D1.rim, stamp: D1.stamp },
  rounds3: { in: D3.roundsIn, climb: D3.roundsClimb, land: D3.roundsLand, out: D3.roundsOut },
  heavyLand: D3.heavyLand,
  blackout: D3.blackout,
  ko: D3.koStamp,
  tko: D3.tkoStamp,
  stampsOut: D3.stampsOut,
  cards: { in: D3.cardsIn, at: D3.cards, out: D3.cardsOut },
  record3: { in: D3.recordIn, win: D3.winHit, loss: D3.lossHit, label: D3.recordLabel, out: D3.recordOut },
  purse: { in: D3.purseIn, run: D3.purseRun, lock: D3.purseLock, out: D3.beltOut },
  belt: { in: D3.belt, out: D3.beltOut },
  ready: { at: D3.readyStamp, out: D3.readyOut },
  ledger: { in: D4.ledgerIn, rows: D4.rows, wins: D4.winsGlow, losses: D4.lossesGlow, out: D4.ledgerOut },
  exp: { at: D4.expStamp, out: D4.expOut },
  wall: { in: D5.wallIn, out: D5.wallOut },
  tape5: { in: D5.tapeIn, rows: D5.rows, out: D5.tapeOut },
  touch: D5.touch,
  sparr: K.sparr,
  phone: PHONE,
  fourTag: D7.fourTag,
  fourTagOut: D7.fourTagOut,
  endIn: D7.endIn,
  tagline: D7.tagline,
  end: END_SECONDS,
};

/** the cover: the two worlds squared up across the wall */
export const COVER_T = K.worlds + 0.9;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, SouthpawActor, number, number, number][] = [
  ["W0p", W0.p, -1, K.first, 2.35],
  ["W0a", W0.a, -1, K.first, 2.35],
  ["W1p", W1.p, K.first, K.itIs, 2.35],
  ["W1a", W1.a, K.first, K.itIs, 2.35],
  ["W3p", W3.p, K.itIs, K.thatsWhy, 2.35],
  ["W3a", W3.a, K.itIs, K.thatsWhy, 2.35],
  ["W4h", W4.h, K.thatsWhy, K.neither, 2.35],
  ["W5p", W5.p, K.neither, K.thisIs, 2.35],
  ["W5a", W5.a, K.neither, K.thisIs, 2.35],
  ["W7h", W7.h, K.becauseNot - 0.1, END_SECONDS, 2.6],
  ...W7.four.map((c, i) => [`W7x${i}`, c, K.becauseNot - 0.1, END_SECONDS, 2.6] as [string, SouthpawActor, number, number, number]),
];
export const PAIRS: [string, SouthpawActor, SouthpawActor, number, number, number?][] = [
  ["W0", W0.p, W0.a, 0, K.first],
  ["W1", W1.p, W1.a, K.first, K.itIs],
  ["W3", W3.p, W3.a, K.itIs, K.thatsWhy],
  ["W5", W5.p, W5.a, K.neither, K.thisIs, 0.72],
  ...W7.four.map((c, i) => [`W7x${i}`, W7.h, c, K.becauseNot - 0.1, END_SECONDS, 0.55] as [string, SouthpawActor, SouthpawActor, number, number, number]),
];
