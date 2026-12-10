import { STANCE } from "../SparrFiveReel/actor";
import { FastActor, OUT, type StraightOpts } from "./actor";

/**
 * SparrFastReel — «خصمك أسرع منك؟» (three things that stop a faster man). Built 2026-12-04 by the
 * engine on the ElevenLabs take in work/2026-12-06-reel-faster-opponent/vo48.wav (95.36 s, 211 words).
 * Every onset below is from aligned.json. NO MUSIC.
 *
 * World: ring centred on the origin, ropes at |x|,|z| = 2.6. The HERO («إنت», bone body, red
 * gloves) is on +x facing -x; the FAST man is on -x facing +x. Camera az 0 = on +z: profile.
 *
 * The device is a ROUND CLOCK lying on the canvas in front of the two men (`clockAt`): its red
 * hand runs a lap while his punch travels and rings when it lands; the bone hand is yours; the
 * twelve heavy marks are the twelve rounds.
 *
 * Distances are real (measured on the rig, scripts/_fast_probe.ts): a straight that lands touches
 * the face, a body straight lands at 0.74 m between the men, and a slip takes the head ~20 cm off.
 */

export const FPS = 30;
export const END_SECONDS = 98.0;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2;
export const AF = PI / 2;

/* ------------------------------------------------------------ the words -- */
export const K = {
  see: 0.0, // «بتشوف»
  punchW: 0.48, // «الضربة»
  coming: 0.88, // «جاية...»
  yourHand: 1.76, // «وإيدك»
  not: 2.48, // «ما»
  catchUp: 2.64, // «بتلحق.»
  lift: 3.52, // «بترفعها...»
  already: 4.68, // «بتكون»
  ate: 5.12, // «أكلتْها.»
  three: 6.04, // «ثلاث»
  things: 6.24, // «شغلات»
  stop: 6.72, // «بتوقّف»
  thisSpeed: 7.17, // «هالسرعة.»
  he: 8.2, // «هو»
  faster: 8.44, // «أسرع»
  thanYou: 8.76, // «منك،»
  right: 9.4, // «صحّ.»
  but: 10.08, // «بس»
  speed: 10.24, // «السرعة»
  needs: 10.8, // «بدّها»
  distance: 11.04, // «مسافة،»
  andNeeds: 11.8, // «وبدّها»
  head: 12.36, // «راس»
  still: 12.64, // «واقف»
  inPlace: 13.16, // «مكانه.»
  andYou: 13.76, // «وإنت»
  give: 14.64, // «تعطيه»
  both: 14.93, // «الثنتين.»
  first: 15.88, // «أول»
  dont: 16.88, // «لا»
  stand: 17.16, // «توقف»
  edge: 17.6, // «طرف»
  hisHand: 17.88, // «إيده.»
  here: 18.56, // «هون»
  every: 19.04, // «كل»
  exchange: 19.28, // «تبادل»
  his: 19.8, // «إله،»
  because: 20.28, // «لأن»
  hand2: 20.6, // «إيده»
  arrives: 21.04, // «بتوصل»
  firstW: 21.64, // «أول.»
  goIn: 22.32, // «ادخل»
  chest: 22.8, // «صدره،»
  or: 23.4, // «أو»
  goOut: 23.52, // «اطلع»
  outside: 23.92, // «برّا»
  hand3: 24.2, // «إيده»
  fully: 24.48, // «كلياً.»
  sinceClose: 25.24, // «لأنه»
  close: 25.72, // «قريب،»
  hand4: 26.36, // «إيده»
  fast: 26.6, // «السريعة»
  noRoom: 27.44, // «إلها»
  room: 27.76, // «مكان»
  travel: 28.0, // «تمشي.»
  second: 28.76, // «ثاني»
  dontLet: 29.76, // «لا»
  yourHead: 30.24, // «راسك»
  stays: 30.72, // «واقف.»
  youThrow: 31.36, // «بترمي،»
  andHead: 32.08, // «وراسك»
  remains: 32.52, // «بضلّ»
  same: 32.88, // «بنفس»
  place: 33.24, // «المكان،»
  andHe: 33.92, // «وهو»
  answers: 34.28, // «بردّ»
  onIt: 34.56, // «عليه»
  before: 34.96, // «قبل»
  returns: 35.4, // «ترجع»
  yourHand2: 35.72, // «إيدك.»
  move: 36.52, // «حرّك»
  head2: 36.96, // «راسك»
  withEvery: 37.32, // «مع»
  punch2: 37.76, // «ضربة»
  youThrow2: 38.04, // «بترميها،»
  andBefore: 38.84, // «وقبل»
  heThrows: 39.36, // «يرمي»
  him: 39.68, // «هو.»
  becauseF: 40.16, // «لأن»
  fastest: 40.6, // «أسرع»
  punch3: 40.88, // «ضربة...»
  if: 41.48, // «إذا»
  head3: 41.8, // «راسك»
  notThere: 42.08, // «مش»
  there: 42.2, // «هناك،»
  goes: 42.96, // «بتروح»
  air: 43.28, // «بالهوا.»
  third: 44.24, // «ثالث»
  hit: 45.12, // «اضرب»
  body: 45.52, // «عالجسم.»
  hisSpeed: 46.32, // «سرعته»
  legs: 46.8, // «برجليه،»
  beforeIt: 47.48, // «قبل»
  hands: 48.0, // «بإيديه.»
  everyP: 48.72, // «كل»
  liver: 49.24, // «عالكبد»
  belly: 49.84, // «عالبطن»
  weighs: 50.48, // «بتثقّل»
  hisLegs: 51.08, // «رجليه»
  aBit: 51.36, // «شويّ.»
  rounds: 51.96, // «وبالجولات»
  late: 52.52, // «الأخيرة،»
  sameH: 53.4, // «نفس»
  theHands: 53.6, // «الإيدين...»
  notArrive: 54.52, // «بتوصل»
  sameSpeed: 54.96, // «بنفس»
  speed2: 55.28, // «السرعة.»
  look: 56.12, // «وشوف»
  floyd: 56.48, // «فلويد»
  mayweather: 56.76, // «مايويذر»
  vs: 57.28, // «ضد»
  zab: 57.48, // «زاب»
  judah: 57.76, // «جودا،»
  year: 58.36, // «سنة»
  y2006: 58.53, // «ألفين»
  six: 58.84, // «وستة.»
  judah2: 59.56, // «جودا»
  started: 60.0, // «بلّش»
  stronger: 60.4, // «أقوى،»
  work: 61.08, // «شغل»
  more: 61.48, // «أكثر،»
  andHands: 61.92, // «وإيدين»
  quick: 62.48, // «سريعة.»
  inRound: 63.12, // «بالراوند»
  fifth: 63.44, // «الخامس،»
  may2: 64.2, // «مايويذر»
  came: 64.64, // «دخل»
  combos: 65.23, // «بضربات»
  toHead: 66.32, // «عالراس،»
  straights: 66.92, // «وستريتات»
  toBody: 67.68, // «عالجسم.»
  wentOn: 68.24, // «وكمّل»
  last: 68.72, // «لآخر»
  roundW: 69.12, // «جولة،»
  took: 69.68, // «وأخذ»
  fight: 70.04, // «النزال»
  points: 70.48, // «بالنقاط.»
  idea: 71.48, // «الفكرة»
  notTo: 72.0, // «مش»
  outrun: 72.44, // «تسبقه.»
  idea2: 73.24, // «الفكرة»
  dontGive: 74.32, // «تعطيه»
  theDistance: 74.67, // «المسافة»
  likes: 75.32, // «بحِبّها،»
  nor: 75.96, // «ولا»
  theHead: 76.12, // «الراس»
  stillHead: 76.44, // «الواقف.»
  this: 77.24, // «وهاد»
  learn: 77.84, // «بتتعلّمه»
  onBag: 78.4, // «عالكيس،»
  theBag: 79.12, // «الكيس»
  answersB: 79.92, // «بردّ.»
  youNeed: 80.64, // «بدّك»
  someone: 80.96, // «واحد»
  hisHandF: 81.36, // «إيده»
  fasterF: 81.68, // «أسرع»
  throws: 82.68, // «يرمي»
  atYou: 82.96, // «عليك»
  really: 83.28, // «فعلياً.»
  onSparr: 84.32, // «على»
  sparr: 84.48, // «Sparr»
  open: 84.96, // «بتفتح»
  map: 85.4, // «الخريطة،»
  find: 86.48, // «تلاقي»
  fighters: 86.96, // «لاعبين»
  sessions: 87.36, // «وجلسات»
  around: 87.84, // «حواليك،»
  agree: 88.48, // «وبتتّفقوا»
  intensity: 89.28, // «شدّة»
  sparring: 89.6, // «السبارينغ»
  beforeStart: 90.24, // «قبل»
  start: 90.68, // «تبدأوا.»
  download: 91.48, // «نزّل»
  sparr2: 91.84, // «Sparr.»
  send: 92.4, // «وابعثها»
  friend: 92.76, // «لصاحبك»
  who: 93.44, // «اللي»
  hisHandJ: 93.64, // «إيده»
  always: 94.0, // «دايماً»
  beats: 94.4, // «بتسبق»
  yours: 94.88, // «إيدك.»
  voEnd: 95.36,
};

/* ----------------------------------------------------------------- warp -- */

/** real seconds -> actor seconds: each [from, to, rate] stretch runs the actors at `rate` */
export class Warp {
  constructor(public segs: [number, number, number][] = []) {}
  at(t: number) {
    let a = t;
    for (const [s, e, r] of this.segs) if (t > s) a -= (Math.min(t, e) - s) * (1 - r);
    return a;
  }
  rate(t: number) {
    for (const [s, e, r] of this.segs) if (t >= s && t < e) return r;
    return 1;
  }
  /** actor second -> real second */
  inv(a: number) {
    let lo = a - 200;
    let hi = a + 200;
    for (let i = 0; i < 60; i++) {
      const m = (lo + hi) / 2;
      if (this.at(m) < a) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  }
}

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "M" | "P" | "J";
const TB = K.he - 0.07;
const TC = K.first - 0.07;
const TD = K.second - 0.07;
const TE = K.third - 0.07;
const TF = K.look - 0.07;
const TG = K.idea - 0.07;
const TH = K.this - 0.07;
const TM = K.youNeed - 0.07;
const TP = K.onSparr - 0.1;
const TJ = K.download - 0.08;
export const CUTS: [number, WorldId][] = [
  [0, "A"],
  [TB, "B"],
  [TC, "C"],
  [TD, "D"],
  [TE, "E"],
  [TF, "F"],
  [TG, "G"],
  [TH, "H"],
  [TM, "M"],
  [TP, "P"],
  [TJ, "J"],
];
/** boundaries that are plain hard cuts, not whip-pans */
export const SOFT_CUTS: number[] = [TB, TH, TM, TP, TJ];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "A";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

type V2 = [number, number];
/** at this gap the shoulder-turned straight meets the face: the end of his hand */
export const D_JAB = 0.905;
/** past the end of his hand: his straight ends ~26 cm short */
export const D_FAR = D_JAB + 0.27;
/** on his chest */
export const D_IN = 0.66;
/** a body straight meets the belly here */
export const D_BODY = 0.74;
/** a jab meets a high guard */
export const D_GUARD = 1.15;

const pair = (px: number, ax: number, z = 0) => {
  const p = new FastActor(px, z, PF, STANCE.neutral);
  const a = new FastActor(ax, z, AF, STANCE.neutral);
  a.phase = 1.4;
  return { p, a };
};
const live = (x: FastActor, t0: number, t1: number, bounce = 0.014, heels = 0.6, sway = 1) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, sway);
};
const unit = (a: V2, b: V2): V2 => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};

/**
 * Every punch in the reel, in REAL seconds: who threw it, with which hand, and what it met.
 *   head = lands on the face   air = ends short or finds nothing   glove = on a guard
 *   body = a straight to the body   bag = the heavy bag   parry = pushed off line
 * `trail`: a red speed trail follows the glove (his fast hand)
 */
export type Hit = { w: WorldId; t: number; by: "p" | "a"; hand: "L" | "R"; on: "head" | "air" | "glove" | "bag" | "parry" | "body"; mag: number; mode: "square" | "turn" | "low"; trail?: boolean; slow?: number };
export const HITS: Hit[] = [];
/** ordinary steps, for the sound of feet: real second */
export const STEPS: { w: WorldId; t: number }[] = [];
/** his light, fast feet in world E: real second and how high the bounce is (0..1) */
export const HOPS: { t: number; k: number }[] = [];

type World = { id: WorldId; p: FastActor | null; a: FastActor | null; W: Warp };
type ThrowOpts = StraightOpts & { mag?: number; on?: Hit["on"]; hand?: "L" | "R"; trail?: boolean };
/** `by` throws a straight that is fully out at real second `land` */
const thrw = (S: World, by: "p" | "a", land: number, mode: "square" | "turn", o: ThrowOpts = {}) => {
  const from = (by === "p" ? S.p : S.a) as FastActor;
  const to = by === "p" ? S.a : S.p;
  const hand = o.hand ?? "L";
  const slow = o.slow ?? 1;
  const aL = S.W.at(land);
  from.straight(aL - OUT * slow, hand, mode, o);
  const on = o.on ?? "air";
  const mag = o.mag ?? 0;
  if (on === "head" && to && mag > 0) {
    const d = unit(from.pos(), to.pos());
    to.push(aL, d[0], d[1], mag, 0.5 + mag * 2.2);
  }
  HITS.push({ w: S.id, t: land, by, hand, on, mag, mode, trail: o.trail, slow });
  return aL;
};
/** a straight to the body (the base punch, thrown low), full out at real second `land` */
const body = (S: World, by: "p" | "a", land: number, hand: "L" | "R", mag = 0.1, slow = 1) => {
  const from = (by === "p" ? S.p : S.a) as FastActor;
  const to = (by === "p" ? S.a : S.p) as FastActor;
  const aL = S.W.at(land);
  from.lowStraight(aL - 0.19 * slow, hand, 1.1, slow);
  const d = unit(from.pos(), to.pos());
  to.push(aL, d[0], d[1], mag * 0.6, 0.6);
  to.fold.go(aL, aL + 0.16, Math.min(0.55, mag * 3.2));
  to.fold.go(aL + 0.35, aL + 0.8, 0);
  HITS.push({ w: S.id, t: land, by, hand, on: "body", mag, mode: "low", slow });
  return aL;
};
const stepAt = (S: World, t: number) => STEPS.push({ w: S.id, t });
/** a slip timed so the head is furthest off the line at real second `at` */
const slipAt = (S: World, x: FastActor, at: number, side = 1, depth = 0.15) => x.slip(S.W.at(at) - 0.27, side, depth);

/* --------------------------------------------- A · the hook (0–TB) -- */
// frame 0: his jab is in the air and your guard is low. It lands, twice more, and your hand comes
// after each. «بترفعها…»: the room slows, his right travels (red trail), lands, and only THEN do
// your gloves come up. Then the boxes, and he fires on the guard you finally raised.
const A_SLOW: [number, number] = [K.lift - 0.2, K.ate + 0.5];
export const WA: World = { id: "A", ...pair(D_JAB / 2, -D_JAB / 2), W: new Warp([[A_SLOW[0], A_SLOW[1], 0.28]]) };
export const DA = {
  land0: 0.06, // in the air on frame 0, on your face two frames later
  land1: K.coming + 0.12,
  late: [2.02, 2.72] as [number, number],
  cross: K.lift + 0.62, // his right lands (slowed)
  guardUp: K.already, // your gloves come up after it
  boxes: K.three,
};
{
  const S = WA;
  const { p: hero, a: rival } = S as { p: FastActor; a: FastActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.02, 0.9, 1);
  hero.leadLow.go(-1, -0.9, 0.7);
  thrw(S, "a", DA.land0, "turn", { on: "head", mag: 0.11, trail: true });
  hero.parry(at(DA.land0 + 0.14), "R", 1); // late
  thrw(S, "a", DA.land1, "turn", { on: "head", mag: 0.09, trail: true });
  hero.parry(at(DA.land1 + 0.12), "R", 1);
  thrw(S, "a", DA.late[0], "turn", { on: "head", mag: 0.09, trail: true });
  thrw(S, "a", DA.late[1], "turn", { on: "head", mag: 0.1, trail: true, lean: 0.1 });
  hero.parry(at(DA.late[1] + 0.1), "R", 1);
  // «بترفعها… بتكون أكلتْها»
  rival.charge.go(at(K.lift - 0.4), at(K.lift - 0.05), 0.6);
  const aX = thrw(S, "a", DA.cross, "turn", { hand: "R", on: "head", mag: 0.24, lean: 0.12, trail: true });
  rival.charge.go(aX - 0.16, aX - 0.06, 0);
  hero.leadLow.go(aX + 0.02, aX + 0.3, 0);
  hero.cover.go(aX + 0.04, aX + 0.42, 0.85);
  // driven back out of his range: from here his jabs meet the guard
  hero.stepAway(aX + 0.2, rival.pos(), D_GUARD - D_JAB, 0.4);
  stepAt(S, S.W.inv(aX + 0.45));
  // «ثلاث شغلات بتوقّف هالسرعة»: he keeps firing, on the guard now (it is up, too late)
  for (const T of [K.things + 0.06, K.stop + 0.2, K.thisSpeed + 0.1, K.thisSpeed + 0.42]) thrw(S, "a", T, "turn", { on: "glove", mag: 0.05, trail: true });
}

/* ------------------------------- B · the turn: what his speed needs (TB–TC) -- */
// the clock appears. Both throw at once, slowed, and the two hands race: his lap rings first.
// «مسافة»: the room his hand travels in, red on the canvas. «راس واقف»: a ring round your head.
// «وإنت عم تعطيه الثنتين»: the house goes down and the lens goes over the clock.
const B_RACE: [number, number] = [K.faster - 0.1, K.right + 0.1];
export const WB: World = { id: "B", ...pair(D_JAB / 2 + 0.008, -D_JAB / 2 - 0.007), W: new Warp([[B_RACE[0], B_RACE[1], 0.2]]) };
export const DB = {
  clockIn: K.he + 0.05,
  raceFrom: K.faster, // both throw: the laps start
  hisLand: 0, // filled below: his lap ends (real s)
  yourStop: 0, // your hand stops where you got hit
  lane: K.distance - 0.1,
  laneOut: K.both + 0.6, // held through «الثنتين»
  headRing: K.head - 0.1,
  turn: K.andYou,
  bothPulse: K.both,
};
export const RACE_B = { start: 0, red: 0, bone: 0, boneFrac: 0 };
{
  const S = WB;
  const { p: hero, a: rival } = S as { p: FastActor; a: FastActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.02, 0.9, 1);
  hero.leadLow.go(-1, -0.9, 0.4);
  // the race: both start at the same actor instant; his straight is out in OUT, yours would need 1.6×
  const a0 = at(DB.raceFrom);
  const hisLand = S.W.inv(a0 + OUT);
  const yoursWould = S.W.inv(a0 + OUT * 1.6);
  thrw(S, "a", hisLand, "turn", { on: "head", mag: 0.16, trail: true });
  hero.straight(a0, "L", "square", { slow: 1.6, hold: 0.04 });
  HITS.push({ w: "B", t: yoursWould, by: "p", hand: "L", on: "air", mag: 0, mode: "square", slow: 1.6 });
  RACE_B.start = DB.raceFrom;
  RACE_B.red = hisLand;
  RACE_B.bone = yoursWould;
  RACE_B.boneFrac = (hisLand - DB.raceFrom) / (yoursWould - DB.raceFrom);
  DB.hisLand = hisLand;
  DB.yourStop = hisLand;
  // he keeps the range and keeps working; your head stays where it is
  thrw(S, "a", K.needs + 0.1, "turn", { on: "head", mag: 0.07, trail: true });
  thrw(S, "a", K.andNeeds + 0.3, "turn", { on: "head", mag: 0.07, trail: true, lean: 0.06 });
  thrw(S, "a", K.inPlace + 0.1, "turn", { on: "head", mag: 0.08, trail: true, lean: 0.06 });
  thrw(S, "a", K.give + 0.05, "turn", { on: "head", mag: 0.08, trail: true });
  hero.parry(at(K.give + 0.2), "R", 1);
}

/* --------------------------- C · first: the end of his hand (TC–TD) -- */
// a red ring on the canvas round him at the length of his arm; you stand on its edge and every
// exchange there is his. «ادخل على صدره»: inside the ring, the red hand stops. «اطلع برّا»: past
// it, his jab ends in the air. «من قريب»: inside again; his hand has no room (a jab that cannot go).
const C_RACE: [number, number] = [K.arrives - 0.15, K.firstW + 0.25];
export const WC: World = { id: "C", ...pair(D_JAB / 2, -D_JAB / 2), W: new Warp([[C_RACE[0], C_RACE[1], 0.25]]) };
export const DC = {
  ring: K.dont - 0.1, // his reach drawn on the canvas
  edge: K.edge, // your feet on its edge pulse
  laps: [] as number[], // his laps that ring (real s)
  raceFrom: K.arrives - 0.05,
  raceLand: 0,
  inStep: K.goIn + 0.05,
  inAt: 0, // you are on his chest (real s)
  jam1: 0,
  outStep: K.goOut - 0.05,
  outAt: 0,
  shortJab: 0, // his jab that ends in the air (real s)
  backIn: K.sinceClose - 0.1,
  jams: [] as number[],
  bodyLand: K.travel + 0.25,
  ringOut: TD - 0.15,
};
export const RACE_C = { start: 0, red: 0, bone: 0, boneFrac: 0 };
{
  const S = WC;
  const { p: hero, a: rival } = S as { p: FastActor; a: FastActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.02, 0.9, 1);
  hero.leadLow.go(-1, -0.9, 0.3);
  // «هون كل تبادل إله»: two exchanges on the edge, his lands first both times
  for (const T of [K.here + 0.15, K.exchange + 0.2, K.his + 0.15]) {
    const l = thrw(S, "a", T, "turn", { on: "head", mag: 0.09, trail: true });
    DC.laps.push(T);
    hero.straight(l - OUT * 0.6, "L", "square", { slow: 1.3, hold: 0.02 });
    HITS.push({ w: "C", t: S.W.inv(l - OUT * 0.6 + OUT * 1.3), by: "p", hand: "L", on: "air", mag: 0, mode: "square" });
  }
  // «لأن إيده بتوصل أول»: the race again, slowed
  {
    const a0 = at(DC.raceFrom);
    const land = S.W.inv(a0 + OUT);
    thrw(S, "a", land, "turn", { on: "head", mag: 0.14, trail: true });
    hero.straight(a0, "L", "square", { slow: 1.6, hold: 0.02 });
    const yl = S.W.inv(a0 + OUT * 1.6);
    HITS.push({ w: "C", t: yl, by: "p", hand: "L", on: "air", mag: 0, mode: "square", slow: 1.6 });
    RACE_C.start = DC.raceFrom;
    RACE_C.red = land;
    RACE_C.bone = yl;
    RACE_C.boneFrac = (land - DC.raceFrom) / (yl - DC.raceFrom);
    DC.raceLand = land;
  }
  // «ادخل على صدره»: two quick steps in, onto his chest
  hero.stepToward(at(DC.inStep), rival.pos(), D_JAB - D_IN, 0.36);
  stepAt(S, DC.inStep + 0.22);
  stepAt(S, DC.inStep + 0.36);
  DC.inAt = DC.inStep + 0.36;
  hero.cover.go(at(DC.inStep), at(DC.inStep + 0.3), 0.7);
  DC.jam1 = K.chest + 0.3;
  rival.feint(at(DC.jam1), 1);
  // «أو اطلع برّا إيده كلياً»: all the way out, past the ring; his jab ends in the air
  hero.cover.go(at(DC.outStep), at(DC.outStep + 0.2), 0);
  hero.stepAway(at(DC.outStep), rival.pos(), 0.3, 0.3);
  stepAt(S, DC.outStep + 0.25);
  hero.stepAway(at(DC.outStep + 0.32), rival.pos(), D_FAR - D_IN - 0.3, 0.3);
  stepAt(S, DC.outStep + 0.58);
  DC.outAt = DC.outStep + 0.62;
  DC.shortJab = K.hand3 + 0.2;
  thrw(S, "a", DC.shortJab, "turn", { on: "air", trail: true, hold: 0.12 });
  // «لأنه من قريب»: in again, and his hand has nowhere to go
  hero.stepToward(at(DC.backIn), rival.pos(), 0.3, 0.3);
  stepAt(S, DC.backIn + 0.25);
  hero.stepToward(at(DC.backIn + 0.32), rival.pos(), D_FAR - D_IN - 0.3, 0.3);
  stepAt(S, DC.backIn + 0.58);
  hero.cover.go(at(DC.backIn + 0.3), at(DC.backIn + 0.6), 0.7);
  for (const T of [K.hand4 + 0.1, K.noRoom, K.room + 0.12]) {
    rival.feint(at(T), 1.1);
    DC.jams.push(T);
  }
  // and from there, yours goes to the body
  hero.cover.go(at(K.travel - 0.1), at(K.travel + 0.05), 0);
  hero.stepAway(at(K.travel - 0.2), rival.pos(), D_BODY - D_IN + 0.06, 0.2);
  body(S, "p", DC.bodyLand, "R", 0.12);
}

/* ------------------------------------- D · second: the head that stays (TD–TE) -- */
// a ring in the air round your head, fixed where it is. You jab, the head stays in it, and his
// right comes over before your hand is home. The fix: the head leaves the ring with every jab,
// and before he throws. Slowed: his fastest right through the empty ring.
const D_SLOW1: [number, number] = [K.answers - 0.1, K.before + 0.45];
const D_SLOW2: [number, number] = [K.notThere - 0.1, K.air + 0.35];
export const WD: World = {
  id: "D",
  ...pair(D_JAB / 2 + 0.065, -D_JAB / 2 + 0.035, -0.1),
  W: new Warp([
    [D_SLOW1[0], D_SLOW1[1], 0.3],
    [D_SLOW2[0], D_SLOW2[1], 0.22],
    [D_SLOW2[1], TE - 0.05, 0.06], // fix 1: the head stays out until the cut to point three
  ]),
};
export const DD = {
  ringIn: K.stays - 0.3,
  ringOut: TE - 0.2,
  /** real seconds while the head is out of the ring, for its colour */
  counter: K.before + 0.1, // his right lands over your jab
  slips: [] as number[],
  airs: [] as number[],
  /** fix 1: the slip under the fastest right peaks between «هناك» and «بالهوا», deeper and wider */
  slipF: K.goes - 0.2,
  /** from here to the cut the sight stays pale */
  paleFrom: K.notThere - 0.1,
  fastest: K.goes - 0.52, // the slowed right: the head leaves on «راسك مش هناك», the glove is out through the empty ring on «بالهوا»
};
{
  const S = WD;
  const { p: hero, a: rival } = S as { p: FastActor; a: FastActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.02, 0.9, 1);
  // «بترمي، وراسك بضلّ بنفس المكان»: two jabs on his guard, the head still
  thrw(S, "p", K.youThrow + 0.2, "turn", { on: "parry" });
  rival.parry(at(K.youThrow + 0.13), "R", 1);
  thrw(S, "p", K.same + 0.1, "turn", { on: "parry" });
  rival.parry(at(K.same + 0.03), "R", 1);
  // «وهو بردّ عليه قبل ما ترجع إيدك»: your jab is still out when his right lands
  thrw(S, "p", DD.counter - 0.05, "square", { hold: 0.35, on: "parry" });
  rival.parry(at(DD.counter - 0.12), "L", 0.6);
  rival.charge.go(at(K.answers - 0.3), at(K.answers), 0.6);
  const aX = thrw(S, "a", DD.counter, "turn", { hand: "R", on: "head", mag: 0.22, lean: 0.1, trail: true, slow: 1.1 });
  rival.charge.go(aX - 0.16, aX - 0.06, 0);
  hero.stepAway(aX + 0.2, rival.pos(), 0.15, 0.4);
  stepAt(S, S.W.inv(aX + 0.45));
  hero.stepToward(aX + 0.9, rival.pos(), 0.15, 0.4);
  stepAt(S, S.W.inv(aX + 1.15));
  // «حرّك راسك مع كل ضربة بترميها»: jab, and the head goes off the line with it; his answer finds air
  const jabSlip = (T: number) => {
    thrw(S, "p", T, "turn", { on: "head", mag: 0.06 });
    slipAt(S, hero, T + 0.3, 1, 0.15);
    thrw(S, "a", T + 0.3, "turn", { on: "air", trail: true });
    DD.slips.push(T + 0.3);
    DD.airs.push(T + 0.3);
  };
  jabSlip(K.head2 + 0.05);
  jabSlip(K.punch2 + 0.05);
  // «وقبل ما يرمي هو»: the head goes first, then his jab
  slipAt(S, hero, K.heThrows + 0.2, 1, 0.15);
  thrw(S, "a", K.heThrows + 0.2, "turn", { on: "air", trail: true });
  DD.slips.push(K.heThrows + 0.2);
  DD.airs.push(K.heThrows + 0.2);
  // «لأن أسرع ضربة… إذا راسك مش هناك، بتروح بالهوا» (slowed)
  rival.charge.go(at(DD.fastest) - 0.3, at(DD.fastest) - 0.02, 0.6);
  slipAt(S, hero, DD.slipF, 1.8, 0.24);
  hero.slip(at(DD.slipF) - 0.27 + 0.325, 0.9, 0.12); // held: the head stays off the line to the cut
  const aF = thrw(S, "a", DD.fastest, "turn", { hand: "R", on: "air", lean: 0.1, trail: true, hold: 0.12 });
  rival.charge.go(aF - 0.16, aF - 0.06, 0);
  DD.slips.push(DD.slipF);
  DD.airs.push(DD.fastest);
}

/* ------------------------------------------ E · third: the body (TE–TF) -- */
// straights to the body fold him. «سرعته برجليه»: the lens at his feet, a pulse under each hop.
// Each body shot the hops get lower. «وبالجولات الأخيرة»: the round hand runs late, his red lap
// slows, and the same jab arrives late enough to be caught.
export const WE: World = { id: "E", ...pair(D_BODY / 2 + 0.07, -D_BODY / 2 + 0.045, 0.05), W: new Warp() };
export const DE = {
  b1: K.body + 0.25,
  hopsFrom: K.hisSpeed - 0.3,
  liver: K.liver + 0.2,
  belly: K.belly + 0.25,
  heavy: K.weighs,
  riseAt: K.rounds - 0.3, // the lens starts up before the clock opens
  clockIn: K.rounds + 0.02, // fix round 1: the clock opens on «وبالجولات», never under «بتثقّل رجليه شويّ»
  roundsFrom: K.rounds,
  roundsTo: K.theHands,
  slowJab: K.notArrive + 0.3, // his jab, late: you catch it
  slowJab2: K.speed2 + 0.25,
};
{
  const S = WE;
  const { p: hero, a: rival } = S as { p: FastActor; a: FastActor };
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.024, 1, 1);
  // «اضرب عالجسم»
  body(S, "p", DE.b1, "R", 0.12);
  // his light feet: hops (the bounce is already there; the pulses mark it)
  for (let T = DE.hopsFrom; T < DE.clockIn; T += 0.53) {
    const k = T < DE.liver ? 1 : T < DE.belly ? 0.7 : T < DE.heavy + 0.4 ? 0.45 : 0.3;
    HOPS.push({ t: T, k });
  }
  // «كل ضربة عالكبد أو عالبطن»: the lead straight to his right side, the rear to the belly
  // the lead hand starts nearer him: half a step out for it, and back in for the rear hand
  hero.stepAway(DE.liver - 0.55, rival.pos(), 0.05, 0.22);
  body(S, "p", DE.liver, "L", 0.13);
  hero.stepToward(DE.liver + 0.12, rival.pos(), 0.05, 0.22);
  body(S, "p", DE.belly, "R", 0.15);
  // the legs get heavy: the bounce goes, the heels settle, he sags a little
  rival.bounce.go(DE.liver, DE.liver + 0.4, 0.016);
  rival.bounce.go(DE.belly, DE.belly + 0.4, 0.009);
  rival.heels.go(DE.belly, DE.heavy + 0.8, 0.25);
  rival.bounce.go(DE.heavy + 0.4, DE.clockIn, 0.004);
  rival.sag.go(DE.roundsFrom + 0.4, DE.roundsTo, 0.35);
  // back out to the end of his hand: the range his jab is thrown from
  hero.stepAway(DE.roundsFrom - 0.2, rival.pos(), D_JAB - D_BODY, 0.36);
  stepAt(S, DE.roundsFrom + 0.1);
  // «نفس الإيدين… ما بتوصل بنفس السرعة»: his jab, slower, and you catch it
  thrw(S, "a", DE.slowJab, "turn", { slow: 1.9, on: "parry", trail: true });
  hero.parry(S.W.at(DE.slowJab - 0.06), "R", 1);
  thrw(S, "a", DE.slowJab2, "turn", { slow: 2.0, on: "parry", trail: true });
  hero.parry(S.W.at(DE.slowJab2 - 0.06), "R", 1);
}

/* ------------------------------------ F · Mayweather v Judah, 2006 (TF–TG) -- */
// p = Mayweather (bone, black gloves), a = Judah (steel blue, bone gloves). Judah starts fast and
// busy on Mayweather's guard; from the fifth, Mayweather's combinations to the head and straights
// to the body land. Nobody goes down. The clock counts the rounds.
export const WF: World = { id: "F", ...pair(D_GUARD / 2 + 0.05, -D_GUARD / 2 + 0.05, -0.1), W: new Warp() };
export const DF = {
  tagMay: K.floyd,
  tagJud: K.zab,
  year: K.y2006,
  tagsOut: K.inRound - 0.2,
  clockIn: K.look + 0.2,
  judahRounds: [K.judah2, K.quick + 0.2] as [number, number],
  fifth: K.inRound,
  fifthMark: K.fifth,
  bodies: [K.straights + 0.3, K.toBody + 0.2],
  toTwelve: [K.wentOn, K.roundW + 0.3] as [number, number],
  bell: K.points + 0.1,
};
{
  const S = WF;
  const { p: may, a: jud } = S as { p: FastActor; a: FastActor };
  const at = (T: number) => S.W.at(T);
  live(may, -1, -0.9, 0.008, 0.4, 0.8);
  live(jud, -1, -0.9, 0.022, 0.9, 1);
  may.cover.go(-1, -0.9, 0.85);
  // «جودا بلّش أقوى، شغل أكثر، وإيدين سريعة»: fast and busy on the guard
  const jabs = [K.look + 0.2, K.floyd + 0.25, K.vs + 0.1, K.judah + 0.2, K.year + 0.3, K.judah2 + 0.15, K.started + 0.2, K.stronger + 0.15, K.stronger + 0.45, K.work + 0.15, K.more + 0.1, K.more + 0.38, K.andHands + 0.2, K.quick + 0.05, K.quick + 0.3];
  jabs.forEach((T, i) => thrw(S, "a", T, "turn", { on: "glove", mag: 0.05, trail: true, hand: i % 3 === 2 ? "R" : "L" }));
  // «بالراوند الخامس»: Mayweather comes forward
  may.cover.go(at(K.inRound), at(K.inRound + 0.3), 0.15);
  may.stepToward(at(K.fifth + 0.05), jud.pos(), D_GUARD - D_JAB, 0.4);
  stepAt(S, K.fifth + 0.35);
  // «دخل عليه بضربات ورا بعض عالراس»
  thrw(S, "p", K.came + 0.12, "turn", { on: "head", mag: 0.08 });
  thrw(S, "p", K.combos + 0.12, "turn", { hand: "R", on: "head", mag: 0.1, lean: 0.06 });
  thrw(S, "p", K.combos + 0.5, "turn", { on: "head", mag: 0.08, lean: 0.12 });
  thrw(S, "p", K.toHead - 0.05, "turn", { hand: "R", on: "head", mag: 0.16, lean: 0.06 });
  jud.cover.go(at(K.toHead + 0.15), at(K.toHead + 0.4), 0.6);
  // «وستريتات عالجسم»: in to body range
  may.stepToward(at(K.straights - 0.25), jud.pos(), D_JAB - D_BODY, 0.24);
  stepAt(S, K.straights - 0.05);
  body(S, "p", K.straights + 0.3, "R", 0.13);
  body(S, "p", K.toBody + 0.2, "R", 0.13);
  jud.cover.go(at(K.toBody + 0.6), at(K.wentOn + 0.2), 0.2);
  // «وكمّل لآخر جولة»: back to range, working
  may.stepAway(at(K.wentOn + 0.05), jud.pos(), D_JAB - D_BODY, 0.3);
  stepAt(S, K.wentOn + 0.3);
  thrw(S, "p", K.last + 0.2, "turn", { on: "head", mag: 0.07 });
  thrw(S, "a", K.roundW + 0.15, "turn", { on: "parry" });
  may.parry(at(K.roundW + 0.08), "R", 1);
  thrw(S, "p", K.took + 0.15, "turn", { on: "head", mag: 0.07 });
}

/* ---------------------------------------------- G · the idea (TG–TH) -- */
// «مش إنك تسبقه»: you do not race him. «ما تعطيه المسافة»: you step onto his chest and the red
// hand stops. «ولا الراس الواقف»: his jab, and the head is not there.
export const WG: World = { id: "G", ...pair(D_JAB / 2, -D_JAB / 2), W: new Warp() };
export const DG = { race: K.outrun, inStep: K.theDistance - 0.05, inAt: 0, jam: K.likes + 0.1, slip: K.stillHead + 0.1 };
{
  const S = WG;
  const { p: hero, a: rival } = S as { p: FastActor; a: FastActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.02, 0.9, 1);
  thrw(S, "a", K.notTo + 0.1, "turn", { on: "parry", trail: true });
  hero.parry(at(K.notTo + 0.03), "R", 1);
  hero.stepToward(at(DG.inStep), rival.pos(), D_JAB - D_IN, 0.34);
  stepAt(S, DG.inStep + 0.2);
  stepAt(S, DG.inStep + 0.34);
  DG.inAt = DG.inStep + 0.34;
  hero.cover.go(at(DG.inStep), at(DG.inStep + 0.3), 0.7);
  rival.feint(at(DG.jam), 1.1);
  // out to the end of his hand again, the head moving: his jab finds nothing
  hero.cover.go(at(K.nor - 0.2), at(K.nor), 0);
  hero.stepAway(at(K.nor - 0.25), rival.pos(), D_JAB - D_IN, 0.3);
  stepAt(S, K.nor + 0.02);
  slipAt(S, hero, DG.slip, 1, 0.15);
  thrw(S, "a", DG.slip, "turn", { on: "air", trail: true });
}

/* ------------------------------------- H · the bag does not answer (TH–TM) -- */
export const BAG: V2 = [-0.4, 0];
const BAG_GAP = 0.2 + 0.82;
export const WH: World = { id: "H", p: new FastActor(BAG[0] + BAG_GAP, 0, PF, STANCE.neutral), a: null, W: new Warp() };
export const BAG_HITS: [number, number][] = [];
{
  const S = WH;
  const hero = S.p as FastActor;
  live(hero, -1, -0.9, 0.012, 0.55);
  const hit = (T: number, amp: number, hand: "L" | "R" = "L") => {
    thrw(S, "p", T, "turn", { on: "bag", mag: amp, hand, lean: hand === "R" ? 0.1 : 0 });
    BAG_HITS.push([T, amp]);
  };
  hit(TH + 0.3, 0.05);
  hit(K.learn + 0.1, 0.06);
  hit(K.onBag + 0.25, 0.1, "R");
  hit(K.theBag + 0.3, 0.05);
}
export const bagAngle = (t: number) => {
  let a = 0;
  for (const [t0, amp] of BAG_HITS) {
    const dt = t - t0;
    if (dt < 0) continue;
    a += amp * Math.exp(-dt * 1.1) * Math.sin(2 * PI * 0.62 * dt + 0.25) * Math.min(1, dt / 0.05);
  }
  return a;
};

/* ------------------------------------------ M · a man who throws (TM–TP) -- */
export const WM: World = { id: "M", ...pair(D_JAB / 2 + 0.05, -D_JAB / 2 + 0.05, 0.1), W: new Warp() };
{
  const S = WM;
  const { p: hero, a: rival } = S as { p: FastActor; a: FastActor };
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.02, 0.9, 1);
  thrw(S, "a", K.someone + 0.1, "turn", { on: "head", mag: 0.05, trail: true });
  slipAt(S, hero, K.fasterF + 0.1, 1, 0.15);
  thrw(S, "a", K.fasterF + 0.1, "turn", { on: "air", trail: true });
  thrw(S, "a", K.throws + 0.15, "turn", { on: "head", mag: 0.08, trail: true });
  thrw(S, "a", K.really + 0.2, "turn", { hand: "R", on: "head", mag: 0.12, trail: true });
}

/* ------------------------------------------- P · the app (TP–TJ) -- */
export const PHONE = {
  in: K.sparr + 0.46,
  pins: [K.fighters - 0.05, K.sessions - 0.02, K.around - 0.05] as [number, number, number],
  what: K.agree - 0.05,
  scroll: K.agree + 0.15,
  tap: K.sparring + 0.1,
  out: TJ - 0.02,
};

/* ---------------------------------------------- J · the end (TJ–END) -- */
// the send line over frame 0's own shot: his jab lands before your hand comes up. Then the answer:
// onto his chest; his hand has no room; yours goes to the body.
export const WJ: World = { id: "J", ...pair(D_JAB / 2, -D_JAB / 2), W: new Warp() };
export const DJ = {
  mark: K.download,
  markOut: K.send - 0.08,
  sendIn: K.send,
  sendOut: K.voEnd + 0.15,
  inStep: K.voEnd - 0.05,
  endIn: K.voEnd + 1.44, // fix round 1: after your right lands to the body (96.43), so the answer is seen at full light
  tagline: K.voEnd + 1.74,
};
{
  const S = WJ;
  const { p: hero, a: rival } = S as { p: FastActor; a: FastActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.02, 0.9, 1);
  hero.leadLow.go(-1, -0.9, 0.7);
  thrw(S, "a", K.sparr2 + 0.2, "turn", { on: "head", mag: 0.07, trail: true });
  hero.parry(at(K.sparr2 + 0.3), "R", 1);
  thrw(S, "a", K.hisHandJ + 0.12, "turn", { on: "head", mag: 0.11, trail: true });
  hero.parry(at(K.hisHandJ + 0.24), "R", 1);
  thrw(S, "a", K.beats + 0.15, "turn", { on: "head", mag: 0.09, trail: true });
  hero.parry(at(K.beats + 0.27), "R", 1);
  // the answer
  hero.leadLow.go(at(DJ.inStep - 0.2), at(DJ.inStep), 0);
  hero.stepToward(at(DJ.inStep), rival.pos(), D_JAB - D_IN, 0.34);
  stepAt(S, DJ.inStep + 0.2);
  stepAt(S, DJ.inStep + 0.34);
  hero.cover.go(at(DJ.inStep), at(DJ.inStep + 0.3), 0.7);
  rival.feint(at(DJ.inStep + 0.55), 1.1);
  hero.cover.go(at(DJ.inStep + 0.8), at(DJ.inStep + 0.95), 0);
  hero.stepAway(at(DJ.inStep + 0.8), rival.pos(), D_BODY - D_IN, 0.16);
  body(S, "p", DJ.inStep + 1.12, "R", 0.13);
}

/* ------------------------------------------------------------- casting -- */
const WORLDS: Partial<Record<WorldId, World>> = { A: WA, B: WB, C: WC, D: WD, E: WE, F: WF, G: WG, H: WH, M: WM, J: WJ };
export const sceneOf = (w: WorldId): World => WORLDS[w] ?? { id: w, p: null, a: null, W: new Warp() };
export const menOf = (w: WorldId): FastActor[] => {
  const c = sceneOf(w);
  return [c.p, c.a].filter(Boolean) as FastActor[];
};

/* --------------------------------------------------------------- the clock -- */

/** where the clock lies: in front of the two men (toward the lens at az 0), and its radius */
export const CLOCK = { z: 0.95, R: 0.5 };
export type ClockState = {
  /** 0..1 shown */
  a: number;
  /** the red hand (his) and the bone hand (yours), radians clockwise from twelve */
  red: number;
  bone: number;
  boneA: number;
  /** the red wedge from twelve to the red hand: 0..1 */
  wedge: number;
  /** 0..1 the red hand is stopped and straining */
  strain: number;
  /** 0..1: twelve flashes red (his lap rang) */
  ring: number;
  /** the round hand: 0 = hidden; otherwise the round it points at, 1..12 (fractional while moving) */
  round: number;
  /** colour of each of the twelve round marks ("" = plain) */
  marks: string[];
  /** which round mark pulses (1..12, 0 none) and how much */
  pulse: [number, number];
  /** 0..1: the red hand shown (the proof counts rounds only) */
  redA: number;
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const win = (t: number, a: number, b: number, c: number, d: number) => ss(a, b, t) * (1 - ss(c, d, t));
const TAU = 2 * PI;
export const JUDAH_COL = "#6F93BD";
const plain = () => Array.from({ length: 12 }, () => "");

/** the clock's whole state at real second t (pure) */
export const clockAt = (t: number): ClockState => {
  const w = worldOf(t);
  const s: ClockState = { a: 0, red: 0, bone: 0, boneA: 0, wedge: 0, strain: 0, ring: 0, round: 0, marks: plain(), pulse: [0, 0], redA: 1 };
  const ringAt = (T: number) => clamp01(1 - Math.abs(t - T - 0.12) / 0.3) * (t >= T ? 1 : 0);
  if (w === "B") {
    s.a = ss(DB.clockIn, DB.clockIn + 0.45, t);
    const R = RACE_B;
    s.red = TAU * clamp01((t - R.start) / (R.red - R.start));
    s.bone = TAU * R.boneFrac * clamp01((t - R.start) / (R.red - R.start));
    s.boneA = ss(R.start - 0.3, R.start, t);
    s.ring = ringAt(R.red);
    // «مسافة»: the room his hand travels in is the red wedge, full
    s.wedge = win(t, DB.lane, DB.lane + 0.3, TC - 0.3, TC);
    if (t > R.red) s.red = TAU;
  } else if (w === "C") {
    s.a = 1;
    s.boneA = 1;
    // each exchange: his hand snaps a lap and rings
    let red = 0;
    let ring = 0;
    for (const T of DC.laps) {
      const k = clamp01((t - (T - 0.19)) / 0.19);
      if (t > T - 0.19 && t < T + 0.5) red = TAU * k;
      ring = Math.max(ring, ringAt(T));
    }
    const R = RACE_C;
    if (t > R.start - 0.02 && t < DC.inStep) {
      red = TAU * clamp01((t - R.start) / (R.red - R.start));
      s.bone = TAU * R.boneFrac * clamp01((t - R.start) / (R.red - R.start));
      ring = Math.max(ring, ringAt(R.red));
    }
    // on his chest: the hand starts a lap and stops dead, straining
    if (t >= DC.inStep) {
      s.bone = 0;
      const jamA = 0.55;
      red = jamA * ss(DC.inStep, DC.inStep + 0.2, t);
      s.strain = win(t, DC.jam1 - 0.1, DC.jam1, DC.outStep, DC.outStep + 0.1);
      s.wedge = 0;
    }
    // past his hand: it runs, but stops short of twelve
    if (t >= DC.outStep) {
      const T0 = DC.shortJab - 0.4;
      red = 0.55 + (TAU * 0.83 - 0.55) * ss(T0, DC.shortJab, t);
    }
    // inside again: stopped, straining on each jab that cannot go
    if (t >= DC.backIn) {
      red = 0.55 * (1 - ss(DC.backIn, DC.backIn + 0.3, t)) + 0.3;
      let st = 0;
      for (const T of DC.jams) st = Math.max(st, win(t, T - 0.05, T + 0.05, T + 0.3, T + 0.5));
      s.strain = Math.max(0.35, st) * (1 - ss(TD - 0.3, TD, t));
    }
    s.red = red;
    s.ring = ring;
  } else if (w === "E") {
    s.a = ss(DE.clockIn, DE.clockIn + 0.4, t);
    // the round hand runs to the late rounds while his lap gets slower
    const rk = ss(DE.roundsFrom, DE.roundsTo, t);
    s.round = 1 + 10 * rk;
    for (let i = 0; i < 12; i++) if (s.round >= i + 1) s.marks[i] = "#E4E3DE";
    // lap period from 0.5 s (round one) to 1.7 s (round eleven)
    let ph = 0;
    for (let x = DE.clockIn; x < t; x += 1 / 60) ph += (1 / 60) / (0.5 + 1.2 * ss(DE.roundsFrom, DE.roundsTo + 0.6, x));
    s.red = TAU * (ph % 1);
    s.boneA = 0;
  } else if (w === "F") {
    s.a = ss(DF.clockIn, DF.clockIn + 0.4, t);
    // rounds one and two in Judah's colour; then three, four; the fifth red; then on to twelve
    const r1 = 1 + 1.0 * ss(DF.judahRounds[0], DF.judahRounds[1], t);
    const r5 = 2 + 3 * ss(DF.fifth - 0.2, DF.fifth + 0.25, t);
    const r12 = 5 + 7 * ss(DF.toTwelve[0], DF.toTwelve[1], t);
    s.round = t < DF.fifth - 0.2 ? r1 : t < DF.toTwelve[0] ? r5 : r12;
    for (let i = 0; i < 12; i++) {
      const n = i + 1;
      if (s.round + 0.02 < n) continue;
      s.marks[i] = n <= 2 ? JUDAH_COL : n === 5 ? "#E3132D" : "#E4E3DE";
    }
    s.pulse = t >= DF.bell ? [12, clamp01(1 - (t - DF.bell) / 0.8)] : t >= DF.fifth ? [5, clamp01(1 - (t - DF.fifthMark) / 1.2)] : [0, 0];
    s.red = 0;
    s.redA = 0;
    s.boneA = 0;
  } else if (w === "G") {
    s.a = 1;
    s.boneA = 0;
    const T0 = K.notTo - 0.09;
    s.red = t < DG.inStep ? TAU * clamp01((t - T0) / 0.19) : 0.5 * ss(DG.inStep, DG.inStep + 0.25, t);
    if (t > K.notTo + 0.3 && t < DG.inStep) s.red = TAU;
    s.strain = t >= DG.inStep ? win(t, DG.jam - 0.1, DG.jam, K.nor - 0.3, K.nor) : 0;
  }
  return s;
};

/* ------------------------------------------------- the things on screen -- */

export const POINTS: { at: number; title: string }[] = [
  { at: K.first, title: "لا توقف على طرف إيده" },
  { at: K.second, title: "لا تخلّي راسك واقف" }, // fix round 1: the dots were clipped by the tracker box (ui.tsx), not lost to the shadda
  { at: K.third, title: "اضرب عالجسم" },
];

export const U = {
  hook: { out: K.lift - 0.1 },
  boxes: K.three,
  trackerOut: TF - 0.3,
  sparr: K.sparr,
  phone: PHONE,
  mark2: DJ.mark,
  mark2Out: DJ.markOut,
  endIn: DJ.endIn,
  tagline: DJ.tagline,
  end: END_SECONDS,
};

/** the cover: the race on the clock, his lap complete and yours two thirds round */
export const COVER_T = K.right + 0.3;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, FastActor, number, number, number][] = [];
export const PAIRS: [string, FastActor, FastActor, number, number, number?][] = [];
for (const [i, [t0, id]] of CUTS.entries()) {
  const S = WORLDS[id];
  if (!S) continue;
  const t1 = CUTS[i + 1]?.[0] ?? END_SECONDS;
  if (S.p) BOUNDED.push([id + "p", S.p, S.W.at(t0), S.W.at(t1), 2.35]);
  if (S.a) BOUNDED.push([id + "a", S.a, S.W.at(t0), S.W.at(t1), 2.35]);
  if (S.p && S.a) PAIRS.push([id, S.p, S.a, S.W.at(t0), S.W.at(t1), 0.6]);
}
export const T_ = { TB, TC, TD, TE, TF, TG, TH, TM, TP, TJ };
