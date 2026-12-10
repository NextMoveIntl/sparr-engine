import { STANCE } from "../SparrFiveReel/actor";
import { JabActor, OUT, type StraightOpts } from "./actor";

/**
 * SparrJabReel — «جابك ما بيوصل؟» (three mistakes in the jab). Built 2026-12-01 by the engine on
 * the ElevenLabs take in work/2026-12-03-reel-jab-mistakes/vo48.wav (82.88 s, 186 words).
 * Every onset below is from aligned.json. NO MUSIC.
 *
 * World: ring centred on the origin, ropes at |x|,|z| = 2.6. The HERO («إنت», bone body, red
 * gloves) is on +x facing -x, the other man on -x facing +x. Camera az 0 = on +z: profile, the
 * hero screen-right, and his LEAD (left) arm is the one nearest the lens.
 *
 * Distances are real: a straight punch on this rig is measured (scripts/_jab_probe.ts), so a jab
 * that is drawn short IS short, and one that lands touches the face.
 *
 * Slow motion and the frozen beats are a WARP of the actors' clock per world (`Warp`): actors are
 * authored in their own seconds, and `at(T)` gives the actor-second for the real second T.
 */

export const FPS = 30;
export const END_SECONDS = 85.4;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2; // the man on +x faces -x
export const AF = PI / 2; // the man on -x faces +x

/* ------------------------------------------------------------ the words -- */
export const K = {
  yourJab: 0.0, // «جابك»
  reach: 0.56, // «بيوصل؟»
  hand: 1.4, // «إيدك»
  notShort: 1.76, // «مش»
  short: 1.96, // «قصيرة...»
  you: 2.8, // «إنت»
  shortening: 3.32, // «مقصّرها.»
  three: 4.32, // «ثلاث»
  mistakes: 4.64, // «أخطاء»
  inJab: 5.04, // «بالجاب،»
  seeThem: 5.76, // «بتشوفهم»
  session: 6.72, // «حصّة:»
  first: 7.48, // «أولاً:»
  throw1: 8.24, // «بترمي»
  jab1: 8.64, // «الجاب»
  chest: 9.16, // «وصدرك»
  facing: 9.6, // «مقابل»
  opp1: 10.08, // «خصمك،»
  shoulder: 10.68, // «وكتفك»
  stays: 11.2, // «واقف»
  inPlace: 11.52, // «مكانه.»
  thus: 12.28, // «هيك»
  ends: 12.88, // «بتخلص»
  before: 13.4, // «قبل»
  arrives: 13.8, // «توصل،»
  opp2: 14.36, // «وخصمك»
  far: 15.2, // «بعيد»
  fromYou: 15.56, // «عنك.»
  turn: 16.28, // «لفّ»
  yourShoulder: 16.48, // «كتفك»
  punch: 17.0, // «الضربة.»
  same: 17.84, // «نفس»
  sameHand: 18.08, // «الإيد...»
  reaches: 18.76, // «بتوصل»
  further: 19.24, // «أبعد.»
  second: 20.04, // «ثانياً:»
  bring: 20.84, // «بترجّع»
  under: 21.84, // «تحت،»
  notOn: 22.4, // «مش»
  face: 22.88, // «وجهك.»
  what: 23.52, // «وشو»
  happens: 23.76, // «بيصير؟»
  yourFace: 24.64, // «وجهك»
  open: 25.24, // «مكشوف،»
  opp3: 26.0, // «وخصمك»
  answers: 26.56, // «بيردّ»
  over: 27.4, // «فوق»
  yourHand: 27.64, // «إيدك.»
  bringBack: 28.44, // «رجّعها»
  sameLine: 29.08, // «نفس»
  line: 29.28, // «الخط»
  cameOut: 29.8, // «طلعت»
  sameSpeed: 30.68, // «وبنفس»
  speed: 31.08, // «السرعة.»
  third: 32.04, // «ثالثاً:»
  throw3: 32.68, // «بترمي»
  jab3: 33.08, // «الجاب»
  standing: 33.92, // «واقف»
  yourPlace: 34.24, // «مكانك.»
  either: 35.12, // «يا»
  stretch: 35.24, // «بتمدّ»
  body: 35.6, // «جسمك»
  forward: 36.0, // «لقدّام»
  lose: 36.56, // «وبتفقد»
  balance: 37.08, // «توازنك،»
  or: 37.92, // «يا»
  jabEnds: 38.48, // «بيخلص»
  inAir: 38.88, // «بالهوا.»
  move: 39.56, // «حرّك»
  foot: 39.92, // «رجلك»
  lead: 40.24, // «الأمامية»
  withJab: 41.0, // «الجاب.»
  step: 41.72, // «خطوة»
  small: 42.0, // «صغيرة،»
  theHand: 42.68, // «والإيد»
  theFoot: 43.12, // «والرجل»
  arrive: 43.68, // «بيوصلوا»
  together: 44.16, // «سوا.»
  look: 44.84, // «شوف»
  gennady: 45.08, // «غينادي»
  golovkin: 45.48, // «غولوفكين.»
  everyone: 46.24, // «الكل»
  knowsHim: 46.64, // «بيعرفه»
  byThe: 47.2, // «بالضربة»
  knockout: 47.6, // «القاضية.»
  but: 48.32, // «بس»
  year: 48.48, // «سنة»
  y2015: 48.77, // «ألفين وخمسطعش»
  vs: 49.84, // «ضد»
  david: 50.0, // «دافيد»
  lemieux: 50.32, // «لوميو،»
  landed: 51.0, // «وصّل»
  hundred: 51.48, // «مية»
  seventy: 51.68, // «وسبعين»
  jabs: 52.24, // «جاب»
  lessThan: 52.64, // «بأقل»
  eight: 53.32, // «ثمان»
  rounds: 53.48, // «جولات.»
  more: 54.4, // «أكثر»
  half: 54.84, // «نص»
  hisPunches: 55.08, // «ضرباته»
  thatLanded: 55.6, // «وصلت...»
  were: 56.44, // «كانت»
  wasJab: 56.88, // «جاب.»
  theJab: 57.44, // «الجاب»
  right: 57.76, // «الصح»
  notStrongest: 58.32, // «مش»
  strongest: 58.52, // «أقوى»
  youHave: 59.12, // «عندك.»
  butIt: 59.84, // «بس»
  opens: 60.32, // «بيفتح»
  road: 60.76, // «الطريق»
  every: 61.28, // «لكل»
  punchAfter: 61.68, // «ضربة»
  after: 62.0, // «بعده.»
  allThis: 62.64, // «وهاد»
  notLearn: 63.6, // «بتتعلّمه»
  bag: 64.32, // «كيس»
  bagStands: 64.68, // «واقف»
  bagPlace: 65.04, // «مكانه.»
  youNeed: 65.64, // «بدك»
  someone: 65.92, // «حدا»
  inFront: 66.2, // «قدّامك،»
  moves: 66.96, // «بتحرّك»
  answersYou: 67.76, // «وبيردّ»
  onYou: 68.32, // «عليك.»
  onSparr: 69.0, // «على»
  sparr: 69.2, // «Sparr»
  youOpen: 69.68, // «بتفتح»
  map: 70.16, // «الخريطة،»
  youSee: 70.84, // «وبتشوف»
  sessions: 71.24, // «الجلسات»
  around: 71.92, // «حواليك.»
  join: 72.64, // «انضمّ»
  toOne: 72.96, // «لوحدة،»
  host: 73.8, // «استضف»
  yourSession: 74.28, // «جلستك،»
  agree: 75.0, // «واتفقوا»
  intensity: 75.56, // «الشدّة»
  beforeStart: 76.08, // «قبل»
  start: 76.48, // «تبدأوا.»
  download: 77.2, // «نزّل»
  sparr2: 77.6, // «Sparr،»
  firstRound: 78.24, // «وأول»
  round: 78.64, // «جولة...»
  jabOnly: 79.52, // «جاب»
  only: 79.88, // «بس.»
  send: 80.4, // «وابعتها»
  toFriend: 80.76, // «لرفيقك»
  hisJab: 81.56, // «جابه»
  always: 81.84, // «دايماً»
  shortEnd: 82.24, // «قصير.»
  voEnd: 82.88,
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
  /** how fast the actors run at real second t */
  rate(t: number) {
    for (const [s, e, r] of this.segs) if (t >= s && t < e) return r;
    return 1;
  }
}

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "M" | "H" | "J";
const TB = K.first - 0.07;
const TC = K.second - 0.07;
const TD = K.third - 0.07;
const TE = K.look - 0.07;
const TF = K.theJab - 0.07;
const TG = K.allThis - 0.07;
const TM = K.youNeed - 0.07;
const TH = K.onSparr - 0.1;
const TJ = K.download - 0.08;
export const CUTS: [number, WorldId][] = [
  [0, "A"],
  [TB, "B"],
  [TC, "C"],
  [TD, "D"],
  [TE, "E"],
  [TF, "F"],
  [TG, "G"],
  [TM, "M"],
  [TH, "H"],
  [TJ, "J"],
];
/** boundaries that are plain hard cuts, not whip-pans */
export const SOFT_CUTS: number[] = [TM, TH, TJ];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "A";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

type V2 = [number, number];
/** jab range: at this gap the shoulder-turned jab meets the face and the square one is a hand short */
export const D_JAB = 0.905;
/** a step too far: at this gap even the turned jab ends in the air */
export const D_FAR = D_JAB + 0.27;
/** the gap at which a jab meets a high guard's gloves */
export const D_GUARD = 1.15;
/** how far the lead foot goes with the jab (the rear foot is still on its way when the glove lands) */
export const STEP = 0.35;

/** `low`: the other man carries his lead hand low, so his chin and the gap to it are in the open */
const pair = (px: number, ax: number, z = 0, low = 1) => {
  const p = new JabActor(px, z, PF, STANCE.neutral);
  const a = new JabActor(ax, z, AF, STANCE.neutral);
  a.phase = 1.4;
  a.leadLow.go(-3, -2.9, low);
  return { p, a };
};
const live = (x: JabActor, t0: number, t1: number, bounce = 0.014, heels = 0.6, sway = 1) => {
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
 * Every straight punch in the reel, in REAL seconds: who threw it, with which hand, and what it
 * met. The sparks, the flashes, the sound and the offline distance check all read this list.
 *   head  = it lands on the face     air   = it ends short (the mistake)
 *   glove = it lands on a guard      bag   = the heavy bag        parry = pushed off line
 */
export type Hit = { w: WorldId; t: number; by: "p" | "a"; hand: "L" | "R"; on: "head" | "air" | "glove" | "bag" | "parry"; mag: number; mode: "square" | "turn" };
export const HITS: Hit[] = [];
/** feet that are set down on purpose (the step with the jab): real second, world, who */
export const PLANTS: { w: WorldId; t: number; by: "p" | "a" }[] = [];
/** ordinary steps, for the sound of feet: real second */
export const STEPS: { w: WorldId; t: number }[] = [];

type World = { id: WorldId; p: JabActor | null; a: JabActor | null; W: Warp };
type ThrowOpts = StraightOpts & { mag?: number; on?: Hit["on"]; hand?: "L" | "R" };
/** `from` throws a straight that is fully out at real second `land` */
const thrw = (S: World, by: "p" | "a", land: number, mode: "square" | "turn", o: ThrowOpts = {}) => {
  const from = (by === "p" ? S.p : S.a) as JabActor;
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
  HITS.push({ w: S.id, t: land, by, hand, on, mag, mode });
  return aL;
};
/** the jab with the lead foot: the foot is set down the instant the glove arrives, at `land` */
const stepJab = (S: World, land: number, o: ThrowOpts = {}, dist = STEP, dur = 0.4) => {
  const hero = S.p as JabActor;
  const aL = S.W.at(land);
  hero.stepToward(aL - dur * 0.58, (S.a as JabActor).pos(), dist, dur);
  PLANTS.push({ w: S.id, t: land, by: "p" });
  return thrw(S, "p", land, "turn", { on: "head", mag: 0.07, ...o });
};
const stepAt = (S: World, t: number) => STEPS.push({ w: S.id, t });

/* ------------------------------- A · the hook and the three boxes (0–TB) -- */
// frame 0: your jab is already out, and it ends a hand short of his chin. His answer lands at
// 0.74 s. You throw it again, and the room stops on it: the tape runs from your shoulder to your
// glove (the arm is not short), then the gap to his chin goes red (you are the one shortening it).
export const WA: World = { id: "A", ...pair(D_JAB / 2, -D_JAB / 2), W: new Warp([[K.hand + 0.1, K.three - 0.6, 0.03]]) };
export const DA = {
  land0: 0.0,
  answer: 0.74,
  land1: K.hand + 0.08, // the jab the room stops on
  tape: K.hand + 0.12, // the tape runs out along the arm
  gap: K.you, // the gap goes red
  pulse: K.shortening,
  unfreeze: K.three - 0.6,
  boxes: K.three,
};
{
  const S = WA;
  const { p: hero, a: rival } = S as { p: JabActor; a: JabActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.006, 0.3, 0.7);
  thrw(S, "p", DA.land0, "square", { hold: 0.2 });
  rival.pull(at(-0.12), 0.35);
  thrw(S, "a", DA.answer, "turn", { on: "head", mag: 0.13 });
  thrw(S, "p", DA.land1, "square", { hold: 0.14 });
  // «ثلاث أخطاء بالجاب، بتشوفهم بكل حصّة»: it goes on, the way it does every session
  rival.feint(at(K.mistakes - 0.1));
  thrw(S, "p", K.inJab + 0.2, "square", { hold: 0.08 });
  rival.pull(at(K.inJab + 0.12), 0.3);
  thrw(S, "a", K.seeThem + 0.1, "turn", { on: "parry" });
  hero.parry(at(K.seeThem + 0.03), "R", 1);
  thrw(S, "p", K.session - 0.2, "square", { hold: 0.08 });
  thrw(S, "a", K.session + 0.36, "turn", { on: "head", mag: 0.1 });
}

/* ------------------------- B · first: the shoulder that stays (TB–TC) -- */
// three square jabs, each a hand short: the chest flat to him (the bar across your shoulders,
// from above), the shoulder inside its ring while the hand goes. Then the room stops on one:
// the tape ends at the glove and the rest of the way is red. «لفّ كتفك»: the shoulder leaves the
// ring, the same tape reaches his chin, and the old glove is left behind as a ghost.
/** B is fought near the far corner (the -x, -z post), so the lens over the two of them has two
 * runs of rope, the post and the canvas edge in its frame (fix round 1: the overhead was bare) */
export const B_MID: [number, number] = [-0.85, -0.8];
const B_FREEZE: [number, number] = [K.ends + 0.14, K.fromYou + 0.3];
const B_FREEZE2: [number, number] = [K.reaches + 0.12, K.second - 0.28];
export const WB: World = {
  id: "B",
  ...pair(D_JAB / 2 + B_MID[0], -D_JAB / 2 + B_MID[0], B_MID[1]),
  W: new Warp([
    [B_FREEZE[0], B_FREEZE[1], 0.03],
    [K.turn + 0.2, K.punch + 0.2, 0.42],
    [B_FREEZE2[0], B_FREEZE2[1], 0.03],
  ]),
};
export const DB = {
  one: K.first,
  bar: K.chest, // the bar across the shoulders
  barOut: K.thus - 0.2,
  pin: K.shoulder, // the ring the shoulder never leaves
  measured: K.ends + 0.12, // the jab the room stops on
  tape: K.ends - 0.2,
  gap: K.before,
  far: K.far,
  unfreeze: B_FREEZE[1],
  turn: K.turn,
  turnLand: K.punch + 0.1,
  again: K.reaches + 0.1, // «بتوصل»: it arrives, and the room stops again
  gain: K.further, // the bracket from the ghost glove to the real one
  ghostFrom: K.same,
};
{
  const S = WB;
  const { p: hero, a: rival } = S as { p: JabActor; a: JabActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.006, 0.3, 0.7);
  thrw(S, "p", K.jab1 + 0.2, "square", { hold: 0.08 });
  rival.feint(at(K.chest + 0.05));
  thrw(S, "p", K.facing + 0.3, "square", { slow: 1.3, hold: 0.12 });
  thrw(S, "a", K.opp1 + 0.35, "turn", { on: "parry" });
  hero.parry(at(K.opp1 + 0.28), "R", 1);
  thrw(S, "p", K.stays + 0.12, "square", { slow: 1.2, hold: 0.22 });
  // «هيك إيدك بتخلص قبل ما توصل»
  thrw(S, "p", DB.measured, "square", { slow: 1.7, hold: 0.16 });
  // «لفّ كتفك مع الضربة»
  thrw(S, "p", DB.turnLand, "turn", { slow: 1.25, on: "head", mag: 0.14, hold: 0.06 });
  // «نفس الإيد… بتوصل أبعد»
  rival.feint(at(K.sameHand + 0.1));
  thrw(S, "p", DB.again, "turn", { on: "head", mag: 0.14, hold: 0.12 });
}

/* --------------------- C · second: the hand that comes back low (TC–TD) -- */
// the jab lands, and the glove falls and comes home from under: its path is drawn, red, under the
// line it went out on. The fourth time his right comes over the top of it. Then: out and back on
// the same line, and the same right finds a glove where the face was.
export const WC: World = { id: "C", ...pair(D_JAB / 2 + 0.03, -D_JAB / 2 + 0.03, -0.1), W: new Warp([[K.answers + 0.25, K.over + 0.12, 0.3]]) };
export const DC = {
  two: K.second,
  line: K.bring + 0.3, // the line it went out on stays in the air
  under: K.under,
  empty: K.notOn, // the place the glove should be, by the chin
  open: K.open, // the reticle on the open face
  cross: K.over + 0.06, // his right arrives
  fix: K.bringBack,
  lineTag: K.line,
  block: K.speed + 0.42, // the same right, on the glove this time
};
{
  const S = WC;
  const { p: hero, a: rival } = S as { p: JabActor; a: JabActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.006, 0.3, 0.7);
  thrw(S, "p", K.bring + 0.3, "turn", { on: "head", mag: 0.05, ret: "low", low: 0.6 });
  thrw(S, "p", K.notOn + 0.3, "turn", { on: "head", mag: 0.05, ret: "low", low: 0.55 });
  rival.feint(at(K.what + 0.1));
  thrw(S, "p", K.happens + 0.5, "turn", { on: "head", mag: 0.05, ret: "low", low: 0.8 });
  // «وخصمك بيردّ عليك من فوق إيدك»
  thrw(S, "p", K.opp3 + 0.3, "turn", { on: "head", mag: 0.05, ret: "low", low: 1.3 });
  rival.charge.go(at(K.opp3 + 0.45), at(K.answers + 0.2), 0.9);
  const aX = thrw(S, "a", DC.cross, "turn", { hand: "R", slow: 1.15, on: "head", mag: 0.22, lean: 0.12 });
  rival.charge.go(aX - 0.16, aX - 0.05, 0);
  hero.stepAway(aX + 0.16, rival.pos(), 0.22, 0.45);
  stepAt(S, DC.cross + 0.4);
  rival.stepToward(aX + 0.5, hero.pos(), 0.22, 0.45);
  stepAt(S, DC.cross + 0.75);
  // «رجّعها من نفس الخط اللي طلعت منه»
  thrw(S, "p", K.bringBack + 0.34, "turn", { on: "head", mag: 0.05 });
  thrw(S, "p", K.cameOut + 0.1, "turn", { on: "head", mag: 0.05 });
  // «وبنفس السرعة»: and the same right meets a glove
  thrw(S, "p", K.sameSpeed + 0.2, "turn", { on: "head", mag: 0.06 });
  thrw(S, "a", DC.block, "square", { hand: "R", on: "glove", mag: 0.08 });
}

/* ------------------------ D · third: the feet that stay (TD–TE) -- */
// a step too far away, both feet pinned to the canvas. The jab ends in the air; the body thrown
// after it goes past the lead foot (the plumb line lands outside the feet). Then the lead foot
// goes with the jab: a small step, and foot and glove arrive on the same frame.
export const WD: World = { id: "D", ...pair(D_FAR / 2 + 0.1, -D_FAR / 2 + 0.1, 0.1), W: new Warp([[K.arrive + 0.05, K.together + 0.1, 0.3]]) };
export const DD = {
  threeAt: K.third,
  pins: K.standing - 0.2, // the feet are pinned
  pinsOut: K.move,
  lean: K.body + 0.18, // the over-reach is fully out
  plumb: K.body - 0.05,
  stumble: K.lose + 0.1,
  plumbOut: K.or - 0.25,
  air: K.jabEnds + 0.14, // the upright jab, ending in the air
  airOut: K.move - 0.15,
  arrow: K.foot, // the arrow from the lead foot
  land1: K.withJab + 0.14,
  small: K.step, // the bracket: one small step
  land2: K.small + 0.42,
  chips: [K.theHand, K.theFoot] as [number, number],
  land3: K.together + 0.06, // «سوا»
  /** where the lead toe stood, and where it lands (world x, z), filled below */
  toe0: [0, 0] as V2,
  toe1: [0, 0] as V2,
  home: [0, 0] as V2,
};
{
  const S = WD;
  const { p: hero, a: rival } = S as { p: JabActor; a: JabActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.004, 0.15, 0.6);
  live(rival, -1, -0.9, 0.006, 0.3, 0.7);
  DD.home = hero.pos();
  thrw(S, "p", K.jab3 + 0.18, "turn", { hold: 0.1 });
  thrw(S, "p", K.standing + 0.3, "turn", { hold: 0.14 });
  // «يا بتمدّ جسمك لقدّام وبتفقد توازنك»
  thrw(S, "p", DD.lean, "turn", { slow: 1.3, lean: 1, hold: 0.34, aimY: 0.084 });
  rival.pull(at(DD.lean - 0.2), 0.75);
  hero.stumble(at(DD.stumble), [-1, 0], 0.13);
  // the foot that has to catch him
  {
    const l = hero.lead.cur();
    hero.lead.step(at(DD.stumble + 0.12), at(DD.stumble + 0.36), l.x - 0.26, l.z, l.yaw, 0.05);
    stepAt(S, DD.stumble + 0.36);
    hero.lead.step(at(K.or - 0.42), at(K.or - 0.14), l.x, l.z, l.yaw, 0.06);
    stepAt(S, K.or - 0.14);
  }
  // «يا جابك بيخلص بالهوا»
  thrw(S, "p", DD.air, "turn", { hold: 0.5 });
  // «حرّك رجلك الأمامية مع الجاب»
  DD.toe0 = [hero.lead.cur().x, hero.lead.cur().z];
  stepJab(S, DD.land1, { mag: 0.08 });
  DD.toe1 = [hero.lead.cur().x, hero.lead.cur().z];
  // in with the jab, out again: the same small step, backwards
  const reset = (T: number) => {
    hero.stepAway(at(T), rival.pos(), STEP, 0.4);
    stepAt(S, T + 0.25);
  };
  reset(DD.land1 + 0.3);
  // «خطوة صغيرة»
  stepJab(S, DD.land2, { mag: 0.07 });
  reset(DD.land2 + 0.28);
  // «والإيد والرجل بيوصلوا سوا»
  stepJab(S, DD.land3, { mag: 0.15, hold: 0.07 });
}

/* ------------------------------ E · Golovkin v Lemieux, 2015 (TE–TF) -- */
// p = Golovkin, a = Lemieux. A champion standing in his guard, answering back; and a jab that
// does not stop arriving on it. Nobody is hurt here: the count is the story.
export const WE: World = { id: "E", ...pair(D_GUARD / 2 + 0.05, -D_GUARD / 2 + 0.05, -0.2, 0), W: new Warp() };
export const DE = {
  card: K.look,
  name: K.gennady,
  /** his tag is over him from the first frames of the world: the name never floats free */
  gTag: K.look + 0.1,
  ko: K.byThe + 0.34,
  cardOut: K.but - 0.05,
  tags: K.david,
  tagsOut: K.landed - 0.1,
  countIn: K.landed - 0.12,
  countFrom: K.landed,
  countTo: K.jabs + 0.05,
  roundsIn: K.lessThan,
  roundsTo: K.rounds + 0.3,
  countOut: K.more - 0.15,
  barIn: K.more,
  barFill: K.were - 0.15,
  barTag: K.wasJab,
  out: TF - 0.12,
};
export const E_JABS: number[] = [];
{
  const S = WE;
  const { p: ggg, a: lem } = S as { p: JabActor; a: JabActor };
  const at = (T: number) => S.W.at(T);
  live(ggg, -1, -0.9, 0.008, 0.4, 0.8);
  live(lem, -1, -0.9, 0.008, 0.4, 0.8);
  lem.cover.go(-1, -0.9, 0.85);
  const jab = (T: number, mag = 0.05) => {
    thrw(S, "p", T, "turn", { on: "glove", mag });
    E_JABS.push(T);
  };
  // he answers; the jab is back before the answer is
  const answer = (T: number) => {
    lem.cover.go(at(T - 0.34), at(T - 0.2), 0.2);
    thrw(S, "a", T, "square", { on: "parry" });
    ggg.parry(at(T - 0.07), "R", 1);
    lem.cover.go(at(T + 0.2), at(T + 0.36), 0.85);
  };
  // until «دافيد لوميو» puts a name on the other man, only the named man throws
  jab(K.look + 0.1);
  jab(K.gennady + 0.3);
  jab(K.golovkin + 0.4);
  jab(K.everyone + 0.35);
  // «بالضربة القاضية»: the right hand he is known for, on the guard
  thrw(S, "p", K.byThe + 0.34, "turn", { hand: "R", on: "glove", mag: 0.2, slow: 1.1 });
  jab(K.knockout + 0.55);
  jab(K.y2015 + 0.5);
  jab(K.david + 0.12);
  // his tag is up: now he answers
  answer(K.lemieux + 0.3);
  // «وصّل مية وسبعين جاب»
  for (const dt of [0.1, 0.42, 0.74, 1.06, 1.38]) jab(K.landed + dt, 0.06);
  jab(K.lessThan + 0.4);
  answer(K.eight + 0.28);
  jab(K.rounds + 0.62);
  jab(K.half + 0.1);
  answer(K.hisPunches + 0.5);
  jab(K.thatLanded + 0.4);
  jab(K.wasJab + 0.08, 0.08);
}

/* ------------------------ F · what the jab is for (TF–TG) -- */
// a touch, not a big shot. Then the touch opens him and the right goes down the same road.
export const WF: World = { id: "F", ...pair(D_JAB / 2 + 0.04, -D_JAB / 2 + 0.04), W: new Warp() };
export const DF = {
  touch: K.right + 0.2,
  jab: K.opens + 0.16,
  cross: K.road + 0.2,
  jab2: K.punchAfter + 0.06,
  cross2: K.after + 0.14,
  lane: K.opens,
};
{
  const S = WF;
  const { p: hero, a: rival } = S as { p: JabActor; a: JabActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.006, 0.3, 0.7);
  thrw(S, "p", DF.touch, "turn", { on: "head", mag: 0.05 });
  thrw(S, "a", K.strongest + 0.4, "turn", { on: "parry" });
  hero.parry(at(K.strongest + 0.33), "R", 1);
  rival.feint(at(K.youHave + 0.3));
  // «بيفتح الطريق لكل ضربة بعده»
  thrw(S, "p", DF.jab, "turn", { on: "head", mag: 0.08 });
  thrw(S, "p", DF.cross, "turn", { hand: "R", on: "head", mag: 0.2, lean: 0.2, slow: 1.1 });
  stepJab(S, DF.jab2, { mag: 0.07 }, 0.06, 0.3);
  thrw(S, "p", DF.cross2, "turn", { hand: "R", on: "head", mag: 0.17, lean: 0.04, slow: 1.1 });
}

/* --------------------------- G · the bag that stands where it hangs (TG–TM) -- */
export const BAG: V2 = [-0.4, 0];
/** glove front to the leather: the bag is 0.2 m thick from its centre */
const BAG_GAP = 0.2 + 0.82;
export const WG: World = { id: "G", p: new JabActor(BAG[0] + BAG_GAP, 0, PF, STANCE.neutral), a: null, W: new Warp() };
export const BAG_HITS: [number, number][] = [];
export const DG = { pin: K.bagStands };
{
  const S = WG;
  const hero = S.p as JabActor;
  live(hero, -1, -0.9, 0.012, 0.55);
  const hit = (T: number, amp: number, hand: "L" | "R" = "L") => {
    thrw(S, "p", T, "turn", { on: "bag", mag: amp, hand, lean: hand === "R" ? 0.1 : 0 });
    BAG_HITS.push([T, amp]);
  };
  hit(TG + 0.3, 0.05);
  hit(K.allThis + 0.75, 0.05);
  hit(K.notLearn + 0.25, 0.1, "R");
  hit(K.bag + 0.2, 0.05);
  hit(K.bagPlace + 0.1, 0.05);
}
/** how far the bag has swung at t (radians, about z: it goes away from you, -x) */
export const bagAngle = (t: number) => {
  let a = 0;
  for (const [t0, amp] of BAG_HITS) {
    const dt = t - t0;
    if (dt < 0) continue;
    a += amp * Math.exp(-dt * 1.1) * Math.sin(2 * PI * 0.62 * dt + 0.25) * Math.min(1, dt / 0.05);
  }
  return a;
};

/* ------------------- M · a man: he moves, and he answers (TM–TH) -- */
export const WM: World = { id: "M", ...pair(D_JAB / 2 + 0.05, -D_JAB / 2 + 0.05, 0.1), W: new Warp() };
export const DM = { tag: K.someone, moves: K.moves, answers: K.answersYou + 0.3 };
{
  const S = WM;
  const { p: hero, a: rival } = S as { p: JabActor; a: JabActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.012, 0.55, 1);
  thrw(S, "p", K.someone + 0.1, "turn", { on: "head", mag: 0.05 });
  // «بتحرّك»: he is not where the bag was. He goes round you, your jab goes where he stood
  const h = hero.pos();
  const go = (T: number, deg: number, turnAt: number) => {
    const a = (deg * PI) / 180;
    const nx = h[0] - Math.cos(a) * D_JAB;
    const nz = h[1] + Math.sin(a) * D_JAB;
    rival.moveTo(at(T), 0.4, nx, nz, JabActor.look(nx, nz, h));
    hero.turnToward(at(turnAt), 0.34, [nx, nz]);
    stepAt(S, T + 0.25);
    stepAt(S, T + 0.42);
  };
  thrw(S, "p", K.moves + 0.02, "turn", { on: "air" });
  go(K.inFront + 0.32, 32, K.moves + 0.3);
  go(K.moves + 0.36, 56, K.moves + 0.66);
  // «وبيردّ عليك»
  thrw(S, "a", DM.answers, "turn", { on: "head", mag: 0.13 });
}

/* ------------------------------------------- H · the app (TH–TJ) -- */
export const PHONE = {
  in: K.sparr + 0.46,
  pins: [K.sessions - 0.05, K.sessions + 0.12, K.sessions + 0.3] as [number, number, number],
  session: K.join - 0.12,
  joinTap: K.toOne,
  host: K.host - 0.1,
  what: K.agree - 0.1,
  scroll: K.agree + 0.05,
  tap: K.intensity + 0.12,
  out: TJ - 0.02,
};

/* ---------- J · the first round: only the jab. And the friend (TJ–END) -- */
// the last shot answers frame 0: the same short jab, then the shoulder and the foot go with it.
export const WJ: World = { id: "J", ...pair(D_FAR / 2 + 0.05, -D_FAR / 2 + 0.05), W: new Warp() };
export const DJ = {
  mark: K.download,
  markOut: K.firstRound - 0.1,
  sendIn: K.send,
  sendOut: K.shortEnd + 0.62,
  short: K.shortEnd + 0.02,
  answer: K.voEnd + 0.12, // the jab that arrives
  endIn: K.voEnd + 0.42,
  tagline: K.voEnd + 0.8,
};
{
  const S = WJ;
  const { p: hero, a: rival } = S as { p: JabActor; a: JabActor };
  const at = (T: number) => S.W.at(T);
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.006, 0.3, 0.7);
  // in with the jab, and out again
  const back = (T: number, d = STEP, dur = 0.32) => {
    hero.stepAway(at(T), rival.pos(), d, dur);
    stepAt(S, T + dur * 0.6);
  };
  // «وأول جولة… جاب بس»
  stepJab(S, K.round + 0.2, { mag: 0.06 });
  back(K.round + 0.36);
  stepJab(S, K.jabOnly + 0.1, { mag: 0.07 }, STEP + 0.04);
  // half a step out: jab range, the range of frame 0
  back(K.jabOnly + 0.22, STEP + 0.04 - (D_FAR - D_JAB), 0.22);
  thrw(S, "p", K.only + 0.34, "turn", { on: "head", mag: 0.07 });
  // «…اللي جابه دايماً قصير»: frame 0 again
  thrw(S, "p", K.hisJab + 0.12, "square", { hold: 0.08 });
  thrw(S, "p", DJ.short, "square", { hold: 0.2 });
  // and this time it arrives
  thrw(S, "p", DJ.answer, "turn", { on: "head", mag: 0.15, hold: 0.1 });
}

/* ------------------------------------------------- stand-ins (never drawn) -- */
/** a still copy of a man where he starts a world: the fixed ends of the lines drawn in the air */
const still = (a: JabActor) => {
  const o = a.at(-0.5);
  const s = new JabActor(a.lead.start.x, a.lead.start.z, o.facing, STANCE.neutral);
  s.leadLow.go(-3, -2.9, a.leadLow.at(0));
  // the same feet, exactly
  s.lead.start = { ...a.lead.start };
  s.rear.start = { ...a.rear.start };
  s.alive.go(-2, -1.9, 0);
  s.bounce.go(-2, -1.9, 0);
  return s;
};
/** B: you, with the square jab held out (where the glove ended before the shoulder turned) */
export const GHOST_B = still(WB.p as JabActor).straight(0, "L", "square", { hold: 999 });
/** C: both men at rest (the line the glove goes out on, from your guard to his face) */
export const REST_C = { p: still(WC.p as JabActor), a: still(WC.a as JabActor) };

/* ------------------------------------------------------------- casting -- */
const WORLDS: Partial<Record<WorldId, World>> = { A: WA, B: WB, C: WC, D: WD, E: WE, F: WF, G: WG, M: WM, J: WJ };
export const sceneOf = (w: WorldId): World => WORLDS[w] ?? { id: w, p: null, a: null, W: new Warp() };
export const menOf = (w: WorldId): JabActor[] => {
  const c = sceneOf(w);
  return [c.p, c.a].filter(Boolean) as JabActor[];
};
/** the actors' second for real second t in world w */
export const actorTime = (w: WorldId, t: number) => sceneOf(w).W.at(t);

/* ------------------------------------------------- the things on screen -- */

/** the three mistakes: when each is named, and what it is called on the tracker */
export const POINTS: { at: number; title: string }[] = [
  { at: K.first, title: "كتفك واقف مكانه" },
  { at: K.second, title: "بترجّع إيدك من تحت" },
  { at: K.third, title: "واقف مكانك" },
];

/** the jab count: 0 → 170 while he says it */
export const countAt = (t: number) => {
  const u = Math.min(1, Math.max(0, (t - DE.countFrom) / (DE.countTo - DE.countFrom)));
  return Math.round(170 * (1 - Math.pow(1 - u, 1.6)));
};

export const U = {
  hook: { out: K.hand - 0.12 },
  boxes: DA.boxes,
  trackerOut: TE - 0.3,
  sparr: K.sparr,
  phone: PHONE,
  mark2: DJ.mark,
  mark2Out: DJ.markOut,
  endIn: DJ.endIn,
  tagline: DJ.tagline,
  end: END_SECONDS,
};

/** the cover: the measured jab, the tape white along the arm and the gap red */
export const COVER_T = K.before + 0.5;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, JabActor, number, number, number][] = [];
export const PAIRS: [string, JabActor, JabActor, number, number, number?][] = [];
for (const [i, [t0, id]] of CUTS.entries()) {
  const S = WORLDS[id];
  if (!S) continue;
  const t1 = CUTS[i + 1]?.[0] ?? END_SECONDS;
  if (S.p) BOUNDED.push([id + "p", S.p, S.W.at(t0), S.W.at(t1), 2.35]);
  if (S.a) BOUNDED.push([id + "a", S.a, S.W.at(t0), S.W.at(t1), 2.35]);
  if (S.p && S.a) PAIRS.push([id, S.p, S.a, S.W.at(t0), S.W.at(t1), 0.6]);
}
export const T_ = { TB, TC, TD, TE, TF, TG, TM, TH, TJ };
