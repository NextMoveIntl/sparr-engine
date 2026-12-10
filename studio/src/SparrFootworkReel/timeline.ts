import { STANCE } from "../SparrFiveReel/actor";
import { FootActor } from "./actor";

/**
 * SparrFootworkReel — «أغرب إشي بالملاكمة؟ إنك ممكن تخسر النزال بسبب رجليك». Built 2026-11-08 on
 * Musab's ElevenLabs Abdullah take of 15:23 (76.8 s, raw) and his script word for word.
 * Transcribed with faster-whisper, aligned by build/align.py (185/185); every onset below is
 * from build/aligned.json.
 *
 * World: ring centred on the origin. The HERO («إنت») starts on +x facing -x, the RIVAL on -x
 * facing +x. Camera az 0 = on +z: profile, the hero screen-right. Every actor is authored in
 * REAL seconds against the VO. No music: the VO, the feet, the gloves, and the graphics.
 */

export const FPS = 30;
export const END_SECONDS = 80.0;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const HF = -PI / 2; // the hero (+x) faces -x
export const OF = PI / 2; // the rival (-x) faces +x

/* ------------------------------------------------------------ the words -- */
export const K = {
  strangest: 0.0, // «أغرب»
  boxing: 0.5, // «بالملاكمة؟»
  lose: 1.98, // «تخسر»
  bout: 2.38, // «النزال»
  legs: 3.14, // «رجليك»
  notBecause: 4.03, // «مش بسبب»
  hands: 4.54, // «إيديك»
  manyThink: 5.55, // «كثير ناس بتفكر»
  game: 7.12, // «لعبة»
  punches: 7.42, // «لكمات»
  truth: 7.92, // «لكن الحقيقة»
  footwork: 9.16, // «حركة»
  feet: 9.62, // «القدمين»
  decides: 10.54, // «بتحدد»
  attack: 11.68, // «تهاجم»
  defend: 12.26, // «تدافع»
  control: 13.26, // «وتتحكم»
  distance: 13.72, // «بالمسافة»
  opponent: 14.8, // «خصمك»
  letMe: 15.62, // «خليني»
  three: 16.14, // «ثلاث أخطاء»
  beginners: 17.7, // «المبتدئين»
  first: 18.78, // «أولاً»
  cross: 19.48, // «بتقاطع»
  legs2: 19.96, // «رجليك»
  moving: 20.56, // «بتتحرك»
  thisMakes: 21.1, // «وهذا بخلّيك»
  loseBalance: 22.06, // «تفقد»
  balance: 22.34, // «توازنك»
  slower: 23.52, // «أبطأ»
  direction: 24.4, // «اتجاهك»
  second: 25.41, // «ثانياً»
  moveRear: 26.2, // «بتحرك»
  rearFoot: 26.84, // «الخلفية»
  before: 27.36, // «قبل»
  frontFoot: 27.74, // «الأمامية»
  advance: 28.76, // «تتقدم»
  orAway: 29.56, // «بتبعد»
  frontFoot2: 30.5, // «الأمامية»
  retreat: 31.54, // «ترجع»
  result: 32.26, // «النتيجة؟»
  ruin: 33.11, // «بتخرب»
  stance: 33.5, // «وقفتك»
  exposed: 34.02, // «وبتكشف»
  yourself: 34.56, // «حالك»
  third: 35.38, // «ثالثاً»
  moveWithout: 36.19, // «بتتحرك بدون»
  keep: 37.08, // «تحافظ»
  distance3: 37.64, // «المسافة»
  proper: 38.08, // «المناسبة»
  far: 39.46, // «بعيد»
  noReach: 40.06, // «بتوصل»
  strikes: 40.4, // «ضرباتك»
  close: 41.6, // «قريب»
  tooMuch: 41.96, // «زيادة»
  gives: 42.38, // «وبتعطي»
  chance: 43.18, // «فرصة»
  hitYou: 43.46, // «يضربك»
  look: 44.32, // «شوف»
  loma: 45.24, // «لوماتشينكو»
  power: 46.27, // «قوته»
  handSpeed: 47.0, // «سرعة إيديه»
  but2: 47.68, // «بل»
  angles: 48.04, // «زوايا»
  movement: 48.48, // «حركته»
  change: 48.94, // «وتغيير»
  position: 49.52, // «مكانه»
  ability: 50.0, // «وقدرته»
  reach: 50.68, // «يوصل»
  toHim: 51.0, // «لخصمه»
  from: 51.46, // «من مكان»
  unexpected: 52.08, // «بتتوقعه»
  rightMove: 53.1, // «الحركة الصح»
  advantage: 54.48, // «أفضلية»
  even: 54.96, // «حتى لو»
  taller: 55.88, // «أطول»
  stronger: 56.64, // «وأقوى»
  but: 57.83, // «بس لازم»
  train: 58.16, // «تتدرب»
  realPeople: 59.08, // «ناس حقيقيين»
  real: 59.32, // «حقيقيين»
  notOnly: 60.08, // «مش بس»
  mirror: 60.98, // «المراية»
  thisIs: 61.78, // «وهذا بالضبط»
  sparr: 63.04, // «Sparr»
  find: 63.85, // «بتقدر تلاقي»
  boxersNear: 64.3, // «ملاكمين»
  nearYou: 64.84, // «قريبين منك»
  join: 65.68, // «تنضم»
  sessions: 66.18, // «لجلسات»
  sparring: 66.6, // «سبارينغ»
  host: 67.26, // «تستضيف»
  yourSession: 67.8, // «جلستك»
  trainWith: 68.3, // «وتتمرن»
  level: 69.22, // «بمستواك»
  because: 69.76, // «لأنك»
  improve: 70.72, // «تتطور»
  keepTraining: 71.42, // «ضليت تتمرن»
  alone: 72.16, // «لحالك»
  download: 72.62, // «حمّل»
  sparr2: 73.16, // «Sparr»
  let: 73.52, // «وخلّي»
  goesOut: 74.46, // «يطلع»
  gym: 74.92, // «النادي»
  world: 75.36, // «للعالم»
  realWorld: 76.0, // «الحقيقي»
  voEnd: 76.8,
};

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "W0" | "W2" | "W3" | "W4" | "W5" | "W6" | "W7" | "W8" | "W9";
export const CUTS: [number, WorldId][] = [
  [0, "W0"],
  [K.first, "W2"],
  [K.second, "W3"],
  [K.third, "W4"],
  [K.look, "W5"],
  [K.rightMove, "W6"],
  [K.but, "W7"],
  [K.thisIs - 0.1, "W8"],
  [K.because - 0.1, "W9"],
];
/** boundaries that are not whip-pans */
export const SOFT_CUTS: number[] = [K.look, K.thisIs - 0.1];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "W0";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

const pair = (hx: number, ox: number, hz = 0, oz = 0) => {
  const h = new FootActor(hx, hz, HF, STANCE.neutral);
  const o = new FootActor(ox, oz, OF, STANCE.neutral);
  o.phase = 1.4;
  return { h, o };
};
const live = (x: FootActor, t0: number, t1: number, bounce = 0.014, heels = 0.6) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.guardUp.go(t0, t1, 0);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, 1);
};
const still = (x: FootActor, t0: number, t1: number, al = 0.35) => {
  x.alive.go(t0, t1, al);
  x.bounce.go(t0, t1, 0.003);
  x.heels.go(t0, t1, 0.2);
  x.sway.go(t0, t1, 0.3);
};
/** a straight that lands on the other man */
const lands = (from: FootActor, to: FootActor, t: number, kind: "jab" | "cross" | "hook", dir: number, slow = 1, mag = 0.1, power = 1.1, dz = 0) => {
  from.punch(t, kind, power, slow);
  to.push(t + 0.18 * slow, dir, dz, mag, 0.55);
};

/* ------------------------------------------ W0 · the hook and the setup (0–first) -- */
// two men in the ring. «تخسر»: the rival's right lands and the hero goes. «رجليك»: the lens drops
// to his feet. «إيديك»: the gloves glow and go dark. «لعبة لكمات»: a flurry. «لكن الحقيقة»: stop.
// «حركة القدمين»: the lens goes straight up and both men move — their planted feet leave prints.
// «تهاجم» a step in, «تدافع» a step out, «بالمسافة» the line between them.
export const W0 = pair(0.8, -0.8);
export const D0 = {
  hit: K.lose + 0.05, // the right that lands
  hitLand: K.lose + 0.05 + 0.19 * 1.2,
  feet: K.legs, // rings on his feet
  feetOut: K.hands + 0.9,
  handsGlow: K.hands, // the gloves light up, then die
  handsOut: K.hands + 0.8,
  hookOut: K.manyThink + 0.3,
  flurry0: K.game - 0.05,
  flurry1: K.truth - 0.15,
  freeze: K.truth,
  crane: K.footwork, // the lens goes up
  prints: K.footwork + 0.2, // from here the planted feet print
  printsOut: K.letMe + 0.4,
  attackTag: K.attack,
  defendTag: K.defend,
  tagsOut: K.control + 0.3,
  line: K.distance - 0.05, // the dashed line between them
  lineOut: K.letMe + 0.3,
  back: K.letMe, // back to profile
};
{
  const { h, o } = W0;
  live(h, -1, -0.9, 0.012, 0.5);
  live(o, -1, -0.9, 0.015, 0.65);
  // feeling out
  h.punch(K.strangest + 0.5, "jab", 1.0);
  o.parry(K.strangest + 0.57, "R", 1);
  o.punch(K.boxing + 0.5, "jab", 1.0);
  h.slip(K.boxing + 0.53, 1, 0.08);
  // «تخسر»: the rival's right lands, the hero goes back and sags for a beat
  o.punch(K.lose - 0.4, "jab", 1.0);
  h.parry(K.lose - 0.33, "R", 1);
  lands(o, h, D0.hit, "cross", 1, 1.2, 0.18, 1.2);
  h.sag.go(D0.hitLand + 0.1, D0.hitLand + 0.5, 0.5);
  h.alive.go(D0.hitLand, D0.hitLand + 0.3, 0.3);
  // «رجليك»: he resets, feet busy — a small shuffle each way
  h.sag.go(K.legs, K.legs + 0.4, 0);
  live(h, K.legs + 0.1, K.legs + 0.5, 0.016, 0.7);
  h.shuffle(K.legs + 0.1, [0, 1], 0.22, 0.4);
  h.shuffle(K.legs + 0.7, [0, -1], 0.22, 0.4);
  // «إيديك»: the hands come up and hold
  h.guardUp.go(K.hands, K.hands + 0.3, 0.05);
  h.guardUp.go(K.hands + 0.8, K.hands + 1.1, 0);
  // «لعبة لكمات»: the flurry
  flurry(h, o, D0.flurry0, D0.flurry1);
  // «لكن الحقيقة»: everything stops
  still(h, D0.freeze, D0.freeze + 0.3, 0.3);
  still(o, D0.freeze, D0.freeze + 0.3, 0.3);
  // «حركة القدمين»: both move — a circle each, prints left behind
  live(h, K.footwork, K.footwork + 0.3, 0.012, 0.6);
  live(o, K.footwork, K.footwork + 0.3, 0.012, 0.6);
  h.shuffle(K.footwork + 0.1, [0, 1], 0.4, 0.45);
  o.shuffle(K.footwork + 0.25, [0, 1], 0.4, 0.45);
  h.turnToward(K.footwork + 0.6, 0.3, o.pos());
  o.turnToward(K.footwork + 0.75, 0.3, h.pos());
  h.shuffle(K.decides - 0.2, [0, -1], 0.5, 0.45);
  o.shuffle(K.decides - 0.05, [0, -1], 0.5, 0.45);
  h.turnToward(K.decides + 0.3, 0.3, o.pos());
  o.turnToward(K.decides + 0.45, 0.3, h.pos());
  // «تهاجم»: the hero steps in and the jab lands
  h.stepToward(K.attack - 0.25, o.pos(), 0.3, 0.4);
  lands(h, o, K.attack + 0.12, "jab", -1, 1, 0.08, 1.05);
  // «تدافع»: the rival's jab comes and the hero steps out of it
  o.punch(K.defend - 0.05, "jab", 1.1);
  h.stepAway(K.defend - 0.15, o.pos(), 0.4, 0.4);
  h.pull(K.defend, 0.6);
  // «بالمسافة»: they settle at range, the line between them
  o.stepAway(K.control, h.pos(), 0.1, 0.4);
  still(h, K.distance, K.distance + 0.4, 0.5);
  still(o, K.distance, K.distance + 0.4, 0.5);
  // «خليني أعطيك ثلاث أخطاء»: live again, light
  live(h, K.letMe, K.letMe + 0.4, 0.012, 0.55);
  live(o, K.letMe, K.letMe + 0.4, 0.012, 0.55);
  h.punch(K.three + 0.5, "jab", 1.0);
  o.parry(K.three + 0.57, "R", 1);
  o.punch(K.beginners + 0.3, "jab", 1.0);
  h.slip(K.beginners + 0.33, -1, 0.08);
}
/** a two-man flurry: alternating jabs and crosses every 0.2 s, parried and slipped */
function flurry(x: FootActor, y: FootActor, t0: number, t1: number) {
  let t = t0;
  let i = 0;
  while (t < t1) {
    const who = i % 2 ? y : x;
    const other = i % 2 ? x : y;
    const kind = i % 3 === 2 ? "cross" : "jab";
    who.punch(t, kind, 0.95, 0.8);
    if (i % 2) other.parry(t + 0.05, i % 4 === 1 ? "R" : "L", 0.9);
    else other.slip(t + 0.04, i % 4 === 0 ? 1 : -1, 0.06);
    t += 0.2;
    i++;
  }
}

/* ---------------------------------- W2 · first: the feet cross (first–second) -- */
// the hero moving to his left, the rear foot swinging across the lead — twice. The X lands where
// they cross and the base of support goes red; «توازنك» he lurches; «أبطأ» he tries to come back
// the other way and the tangle is slow. The rival, far, takes the same step the right way.
export const W2 = pair(0.6, -1.5);
export const D2 = {
  cross1: K.cross - 0.05,
  cross2: K.moving - 0.1,
  xAt: [K.cross - 0.05 + 0.4, K.moving - 0.1 + 0.4],
  xOut: K.loseBalance + 0.6,
  support: K.cross, // the base-of-support polygon shows
  supportOut: K.second - 0.3,
  stumble: K.loseBalance + 0.1,
  back: K.slower - 0.3, // the slow uncrossing the other way
  slowTag: K.slower,
  slowTagOut: K.second - 0.3,
  rivalStep: K.slower - 0.1, // the rival's crisp step, for contrast
};
{
  const { h, o } = W2;
  live(h, -1, -0.9, 0.014, 0.6);
  live(o, -1, -0.9, 0.012, 0.55);
  // the two crossing steps, to his left (+z)
  h.crossStep(D2.cross1, [0, 1], 0.42, 0.75);
  h.crossStep(D2.cross2, [0, 1], 0.42, 0.75);
  // «تفقد توازنك»: the body goes where the feet can't follow
  h.stumble(D2.stumble, [0.3, 1], 0.17);
  h.sag.go(D2.stumble + 0.1, D2.stumble + 0.5, 0.45);
  h.alive.go(D2.stumble, D2.stumble + 0.3, 0.3);
  h.sag.go(K.slower - 0.4, K.slower, 0);
  // «أبطأ في تغيير اتجاهك»: he tries to come back and the feet untangle slowly
  live(h, K.slower - 0.3, K.slower, 0.012, 0.5);
  h.crossStep(D2.back, [0, -1], 0.4, 1.35);
  // the rival: the same lateral step, the right way, crisp
  o.rightStep(D2.rivalStep, [0, -1], 0.4, 0.42);
  o.turnToward(D2.rivalStep + 0.6, 0.3, h.pos());
}

/* -------------------------- W3 · second: the wrong foot first (second–third) -- */
// profile on the feet. The rear foot steps up first and the feet come together; then the lead
// steps back first and they come together again. «النتيجة؟» the stance is gone and the rival's
// jab finds him.
export const W3 = pair(1.0, -1.0);
export const D3 = {
  adv1: K.moveRear + 0.05,
  rearTag: K.rearFoot,
  rearTagOut: K.before + 0.9,
  adv2: K.advance - 0.35,
  ret1: K.orAway + 0.05,
  frontTag: K.frontFoot2,
  frontTagOut: K.retreat + 0.7,
  ret2: K.retreat - 0.3,
  support: K.moveRear,
  supportOut: K.third - 0.3,
  together: K.ruin - 0.1, // «بتخرب وقفتك»: the feet end up together
  ruinStamp: K.stance,
  jab: K.exposed - 0.15,
  jabLand: K.exposed - 0.15 + 0.19,
  exposedStamp: K.exposed + 0.15,
  stampsOut: K.third - 0.25,
};
{
  const { h, o } = W3;
  live(h, -1, -0.9, 0.013, 0.55);
  live(o, -1, -0.9, 0.012, 0.55);
  // «رجلك الخلفية قبل الأمامية»: the rear foot first, twice
  h.wrongAdvance(D3.adv1, 0.3, 0.95);
  h.wrongAdvance(D3.adv2, 0.28, 0.85);
  // «بتبعد رجلك الأمامية لما بدك ترجع»: the lead back first, twice
  h.wrongRetreat(D3.ret1, 0.3, 0.95);
  h.wrongRetreat(D3.ret2, 0.28, 0.85);
  // «النتيجة؟»: one more step up, rear first, and he is standing on a line
  h.wrongAdvance(D3.together, 0.3, 0.8);
  // «وبتكشف حالك»: the rival steps in and the jab lands on a man with no base
  o.stepToward(D3.jab - 0.45, h.pos(), 0.35, 0.4);
  lands(o, h, D3.jab, "jab", 1, 1, 0.16, 1.15);
  h.sag.go(D3.jabLand + 0.1, D3.jabLand + 0.5, 0.4);
  h.alive.go(D3.jabLand, D3.jabLand + 0.3, 0.3);
}

/* -------------------------- W4 · third: the distance (third–look) -- */
// bands on the canvas around the rival: the range where a jab lands, the red inside, the red
// outside. «بعيد» he jabs from outside and hits air; «قريب زيادة» he walks in past the band and
// eats the right and the hook.
export const W4 = pair(1.35, -0.75);
export const D4 = {
  bands: K.keep, // the bands draw
  bandsOut: K.look - 0.2,
  farJab: K.far + 0.1,
  farTag: K.far + 0.15,
  farTagOut: K.close - 0.2,
  gapLine: K.noReach - 0.1, // glove → head, the gap
  gapOut: K.close - 0.2,
  stepIn: K.close - 0.5,
  closeTag: K.tooMuch,
  closeTagOut: K.look - 0.3,
  hit1: K.gives + 0.1,
  hit1Land: K.gives + 0.1 + 0.19,
  hit2: K.hitYou - 0.2,
  hit2Land: K.hitYou - 0.2 + 0.19 * 1.1,
};
{
  const { h, o } = W4;
  live(h, -1, -0.9, 0.013, 0.55);
  live(o, -1, -0.9, 0.012, 0.55);
  // too far: he paws from out there
  h.punch(K.moveWithout + 0.3, "jab", 1.0);
  h.punch(K.proper - 0.3, "jab", 1.0);
  // «بعيد وما بتوصل ضرباتك»: the full jab, nothing on the end of it
  h.punch(D4.farJab, "jab", 1.1, 1.2);
  h.punch(D4.farJab + 0.55, "jab", 1.1, 1.0);
  // «قريب زيادة»: two steps in, past the band
  h.stepToward(D4.stepIn, o.pos(), 0.45, 0.4);
  h.stepToward(D4.stepIn + 0.45, o.pos(), 0.4, 0.4);
  // «وبتعطي خصمك فرصة يضربك»: the right, then the hook
  lands(o, h, D4.hit1, "cross", 1, 1, 0.14, 1.2);
  lands(o, h, D4.hit2, "hook", 0.8, 1.1, 0.16, 1.2, 0.3);
  h.sag.go(D4.hit2Land + 0.1, D4.hit2Land + 0.5, 0.45);
  h.alive.go(D4.hit2Land, D4.hit2Land + 0.3, 0.3);
}

/* ------------------------------ W5 · Lomachenko: the angle (look–rightMove) -- */
// his portrait over the ring on «لوماتشينكو»; then the hero, a southpaw (drawn mirrored), takes two
// steps off the line, and the rival's jab goes where he WAS (a bone ghost) while his left arrives
// from the side.
export const W5 = pair(0.85, -0.85);
export const W5ghost = new FootActor(0.85, 0, HF, STANCE.neutral);
export const D5 = {
  card: K.look + 0.2,
  cardOut: K.but2 - 0.1,
  fast: K.handSpeed - 0.1, // the fast 1-2
  step1: K.angles - 0.1,
  step2: K.position - 0.35,
  arc: K.angles + 0.25, // the two lines from the rival: where he was, where he is
  arcOut: K.rightMove - 0.3,
  ghost: K.ability, // where the rival expects him
  ghostOut: K.rightMove - 0.3,
  rivalJab: K.reach - 0.1, // at the ghost
  land: K.toHim + 0.2, // his left, from the side
  landAt: K.toHim + 0.2 + 0.19 * 1.1,
  stamp: K.unexpected + 0.1,
  stampOut: K.rightMove - 0.25,
};
{
  const { h, o } = W5;
  live(h, -1, -0.9, 0.014, 0.65);
  live(o, -1, -0.9, 0.012, 0.55);
  still(W5ghost, -1, -0.9, 0.3);
  // under the card: breathing, a paw each
  o.punch(K.look + 0.8, "jab", 1.0);
  h.parry(K.look + 0.87, "R", 1);
  // «سرعة إيديه»: a fast 1-2-1
  h.punch(D5.fast, "jab", 1.0, 0.8);
  h.punch(D5.fast + 0.17, "cross", 1.05, 0.8);
  h.punch(D5.fast + 0.34, "jab", 1.0, 0.8);
  o.parry(D5.fast + 0.05, "R", 1);
  o.slip(D5.fast + 0.2, 1, 0.08);
  o.parry(D5.fast + 0.4, "L", 1);
  // «زوايا حركته»: the first step off the line, «تغيير مكانه»: the second, then he turns on him
  h.shuffle(D5.step1, [-0.6, 1], 0.55, 0.45);
  h.turnToward(D5.step1 + 0.5, 0.3, o.pos());
  h.shuffle(D5.step2, [-1, 0.6], 0.6, 0.45);
  h.turnToward(D5.step2 + 0.5, 0.3, o.pos());
  // the rival jabs where he was; the left comes from the side
  o.punch(D5.rivalJab, "jab", 1.1, 1.1);
  lands(h, o, D5.land, "cross", -0.7, 1.1, 0.16, 1.25, -0.6);
  o.alive.go(D5.landAt, D5.landAt + 0.3, 0.3);
  o.sag.go(D5.landAt + 0.1, D5.landAt + 0.5, 0.35);
}

/* --------------------- W6 · taller and stronger (rightMove–but) -- */
// the rival drawn bigger (1.14). His long jab, his heavy right; the hero steps in under it on a
// diagonal and the hook lands. «أطول» «أقوى» on the frame.
export const W6 = pair(0.8, -1.0);
export const TALL = 1.14;
export const D6 = {
  tall: K.taller,
  strong: K.stronger,
  tagsOut: K.but - 0.2,
  longJab: K.advantage + 0.2,
  longJab2: K.taller - 0.1,
  heavy: K.stronger - 0.05, // the big right
  slipIn: K.stronger - 0.1, // the hero goes under and in
  hook: K.stronger + 0.4,
  hookLand: K.stronger + 0.4 + 0.19,
};
{
  const { h, o } = W6;
  live(h, -1, -0.9, 0.014, 0.65);
  live(o, -1, -0.9, 0.009, 0.4);
  o.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.02);
  // the long jabs; the hero pulls and slips
  o.punch(K.rightMove + 0.5, "jab", 1.15, 1.1);
  h.pull(K.rightMove + 0.55, 0.8);
  o.punch(D6.longJab, "jab", 1.15, 1.1);
  h.slip(D6.longJab + 0.05, 1, 0.1);
  o.punch(D6.longJab2, "jab", 1.15, 1.0);
  h.pull(D6.longJab2 + 0.05, 0.9);
  // «وأقوى»: the heavy right; the hero slips under, steps in on the diagonal and the hook lands
  o.punch(D6.heavy, "cross", 1.3, 1.3);
  h.roll(D6.slipIn, 1, 1.0);
  h.shuffle(D6.slipIn + 0.1, [-1, -0.6], 0.42, 0.4);
  lands(h, o, D6.hook, "hook", -1, 1, 0.15, 1.25, 0.2);
  o.alive.go(D6.hookLand, D6.hookLand + 0.3, 0.4);
}

/* --------------------- W7 · real people, not the mirror (but–thisIs) -- */
// sparring, «ناس حقيقيين» on the rival; on «مش بس قدام المراية» the rival dissolves and a mirror
// stands where he was, the hero's own reflection in it.
export const W7 = pair(0.9, -0.9);
export const D7 = {
  realTag: K.real,
  realTagOut: K.notOnly + 0.2,
  fade: K.notOnly, // the rival goes
  fadeDone: K.notOnly + 0.55,
  mirror: K.notOnly + 0.3, // the glass comes up
  mirrorTag: K.mirror,
  mirrorTagOut: K.thisIs - 0.25,
  shadow: K.mirror - 0.2, // the 1-2 at the glass
};
{
  const { h, o } = W7;
  live(h, -1, -0.9, 0.014, 0.65);
  live(o, -1, -0.9, 0.013, 0.6);
  o.punch(K.but + 0.3, "jab", 1.0);
  h.parry(K.but + 0.37, "R", 1);
  h.punch(K.train + 0.2, "jab", 1.0);
  o.slip(K.train + 0.23, 1, 0.08);
  h.punch(K.train + 0.45, "cross", 1.05);
  o.roll(K.train + 0.5, 1, 0.8);
  o.punch(K.realPeople + 0.1, "jab", 1.0);
  h.parry(K.realPeople + 0.17, "R", 1);
  o.punch(K.realPeople + 0.35, "cross", 1.0);
  h.pull(K.realPeople + 0.4, 0.8);
  // the mirror: he shadowboxes at his own reflection
  h.punch(D7.shadow, "jab", 1.0);
  h.punch(D7.shadow + 0.2, "cross", 1.05);
  h.punch(D7.shadow + 0.7, "jab", 1.0);
  h.slip(D7.shadow + 1.0, 1, 0.08);
}

/* ------------------------------------------- W8 · the app (thisIs–because) -- */
export const PHONE = {
  in: K.sparr + 0.25,
  pins: [K.boxersNear + 0.05, K.boxersNear + 0.25, K.boxersNear + 0.45, K.nearYou, K.nearYou + 0.2],
  session: K.join + 0.05, // the tap on a session pin
  join: K.sparring + 0.1, // «انضم إلى الجلسة»
  host: K.host + 0.1, // the host sheet
  publish: K.yourSession + 0.3, // «انشر على الخريطة»
  invites: K.trainWith + 0.2, // the five nearest
  out: K.because - 0.3,
};

/* ------------------------ W9 · alone, then the world (because–END) -- */
// one man working alone in a dark room. «حمّل Sparr»: the wordmark. «من النادي للعالم الحقيقي»: the
// ropes dissolve and the floor becomes the city; pins light up around him.
export const W9 = { h: new FootActor(0.1, 0.1, HF + 0.4, STANCE.neutral), o: null as FootActor | null };
export const D9 = {
  dim: K.because, // the house is dark from the cut
  aloneTag: K.alone,
  aloneOut: K.download + 0.5,
  wordmark: K.sparr2 - 0.1,
  open: K.gym - 0.1, // the ring goes
  openDone: K.world + 0.6,
  map: K.gym + 0.2, // the map comes through
  mapDone: K.realWorld + 0.5,
  pings: [K.world + 0.3, K.realWorld, K.realWorld + 0.45, K.voEnd + 0.1],
  endIn: K.voEnd + 0.35,
  tagline: K.voEnd + 0.75,
};
{
  const h = W9.h;
  live(h, -1, -0.9, 0.012, 0.55);
  const seq: [number, "jab" | "cross" | "hook" | "upper"][] = [
    [K.because + 0.3, "jab"],
    [K.because + 0.52, "cross"],
    [K.improve + 0.1, "jab"],
    [K.improve + 0.32, "jab"],
    [K.keepTraining + 0.2, "hook"],
    [K.alone + 0.3, "jab"],
    [K.alone + 0.52, "cross"],
    [K.let + 0.1, "jab"],
    [K.goesOut + 0.1, "cross"],
    [K.world + 0.2, "jab"],
    [K.world + 0.42, "cross"],
    [K.realWorld + 0.5, "hook"],
    [K.voEnd + 0.3, "jab"],
  ];
  seq.forEach(([t, k]) => h.punch(t, k, 1.05, 1.0));
  h.slip(K.improve - 0.2, 1, 0.09);
  h.shuffle(K.keepTraining - 0.3, [0.5, 1], 0.3, 0.45);
  h.shuffle(K.download + 0.2, [-0.5, -1], 0.3, 0.45);
  h.roll(K.gym - 0.3, 1, 0.8);
  h.shuffle(K.realWorld - 0.2, [1, 0.3], 0.3, 0.45);
}

/* ------------------------------------------------------------- casting -- */
export const castOf = (w: WorldId): { h: FootActor | null; o: FootActor | null } => {
  switch (w) {
    case "W0":
      return W0;
    case "W2":
      return W2;
    case "W3":
      return W3;
    case "W4":
      return W4;
    case "W5":
      return W5;
    case "W6":
      return W6;
    case "W7":
      return W7;
    case "W8":
      return { h: null, o: null };
    case "W9":
      return { h: W9.h, o: null };
  }
};

/* ------------------------------------------------------- the UI cues -- */
export const U = {
  hook: { legs: K.legs, hands: K.hands, out: D0.hookOut },
  tracker: {
    in: K.three - 0.05,
    named: [K.first, K.second, K.third],
    labels: ["بتقاطع رجليك", "الخلفية قبل الأمامية", "المسافة المناسبة"],
    out: K.look - 0.3,
  },
  loma: { in: D5.card, out: D5.cardOut },
  tall: { tall: D6.tall, strong: D6.strong, out: D6.tagsOut },
  sparr: K.sparr,
  phone: PHONE,
  alone: { at: D9.aloneTag, out: D9.aloneOut },
  wordmark2: D9.wordmark,
  endIn: D9.endIn,
  tagline: D9.tagline,
  end: END_SECONDS,
};

/** the cover: the feet lit, the hands dark */
export const COVER_T = K.hands + 0.5;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, FootActor, number, number, number][] = [
  ["W0h", W0.h, -1, K.first, 2.35],
  ["W0o", W0.o, -1, K.first, 2.35],
  ["W2h", W2.h, K.first, K.second, 2.35],
  ["W2o", W2.o, K.first, K.second, 2.35],
  ["W3h", W3.h, K.second, K.third, 2.35],
  ["W3o", W3.o, K.second, K.third, 2.35],
  ["W4h", W4.h, K.third, K.look, 2.35],
  ["W4o", W4.o, K.third, K.look, 2.35],
  ["W5h", W5.h, K.look, K.rightMove, 2.35],
  ["W5o", W5.o, K.look, K.rightMove, 2.35],
  ["W6h", W6.h, K.rightMove, K.but, 2.35],
  ["W6o", W6.o, K.rightMove, K.but, 2.35],
  ["W7h", W7.h, K.but, K.thisIs, 2.35],
  ["W7o", W7.o, K.but, K.thisIs, 2.35],
  ["W9h", W9.h, K.because - 0.1, END_SECONDS, 2.35],
];
export const PAIRS: [string, FootActor, FootActor, number, number, number?][] = [
  ["W0", W0.h, W0.o, 0, K.first],
  ["W2", W2.h, W2.o, K.first, K.second],
  ["W3", W3.h, W3.o, K.second, K.third, 0.8],
  ["W4", W4.h, W4.o, K.third, K.look, 0.68],
  ["W5", W5.h, W5.o, K.look, K.rightMove, 0.9],
  ["W6", W6.h, W6.o, K.rightMove, K.but, 0.85],
  ["W7", W7.h, W7.o, K.but, K.notOnly],
];
