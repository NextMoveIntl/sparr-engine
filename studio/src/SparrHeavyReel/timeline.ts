import { STANCE, Track, type StanceSpec } from "../SparrFiveReel/actor";
import { OUT, type StraightOpts } from "../SparrKickReel/actor";
import { PressActor } from "../SparrPressReel/actor";
import { HeavyActor } from "./actor";

/**
 * SparrHeavyReel — «خصمك أثقل منك؟» (the heavier opponent). Rebuilt 2026-12-09 by the engine on the
 * second ElevenLabs take in work/2026-12-09-reel-heavier-opponent/vo48.wav (89.36 s, 198 words);
 * the first build (an older script, 94.88 s) failed to render and its script was rewritten. Every
 * onset below is from aligned.json (generated, one key per word, in order). NO MUSIC.
 *
 * World: the gym (no ring) centred on the origin; the back wall of bags is at z = -2.95, the padded
 * wall at x = +4.2. YOU («إنت», sand, red gloves) start on +x facing -x; HE (the heavier man,
 * slate-teal, bone gloves, the same rig drawn 7% taller and 12% broader) is on -x facing +x.
 * Camera az 0 = on +z.
 *
 * The device is his WEIGHT: a dark mass on the floor in front of him, tied to where he stands and the
 * way he faces (`weightAt`). `spread` 0 = pooled under him, 1 = stretched over the man in front of
 * him. It is never placed by hand: when he turns, it turns.
 */

export const FPS = 30;
export const END_SECONDS = 92.4;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2;
export const AF = PI / 2;

/** the heavier man: overall and across the shoulders */
export const BIG = { s: 1.09, wide: 1.2 };

export const K = {
  yours: 0, // «خصمك»
  heavier: 0.52, // «أثقل»
  fromYou: 0.92, // «منك؟»
  lean: 1.68, // «بميل»
  onYou: 2.08, // «عليك»
  weight: 2.4, // «بوزنه...»
  andYou: 3.28, // «وإنت»
  push: 3.84, // «بتدفعه.»
  andEvery: 4.72, // «وكل»
  exchange: 5.24, // «تبادل،»
  costs: 5.84, // «بكلّفك»
  more: 6.48, // «أكثر»
  thanHim: 6.92, // «منه.»
  he: 7.52, // «هو»
  heavy: 7.72, // «ثقيل،»
  but: 8.4, // «بس»
  when: 8.52, // «لما»
  be: 8.72, // «تكون»
  front: 9.08, // «قدّامه.»
  three: 9.92, // «ثلاث»
  things: 10.32, // «شغلات.»
  first: 11.04, // «أول»
  thing1: 11.32, // «إشي:»
  dont: 11.92, // «لا»
  stand: 12.08, // «توقف»
  front2: 12.6, // «قدّامه.»
  on: 13.32, // «على»
  line: 13.56, // «خطّه،»
  weight2: 14.2, // «وزنه»
  all: 14.68, // «كلّه»
  falls: 14.92, // «بوقع»
  onYou2: 15.4, // «عليك.»
  ok: 16.04, // «طيّب...»
  what: 16.76, // «شو»
  happens: 16.88, // «بصير»
  when2: 17.2, // «لما»
  him: 17.44, // «هو»
  who: 17.64, // «اللي»
  must: 17.88, // «لازم»
  turn: 18.08, // «يلفّ؟»
  out: 18.84, // «اطلع»
  step: 19.2, // «خطوة»
  side: 19.48, // «لجنب،»
  weight3: 20.08, // «ووزنه»
  carries: 20.56, // «بكمّل»
  forward: 21, // «لقدّام...»
  empty: 21.72, // «عالفاضي.»
  send: 22.56, // «ابعثها»
  heaviest: 22.96, // «لأثقل»
  one: 23.44, // «واحد»
  play: 23.76, // «بتلعب»
  with: 24.16, // «معه»
  sparring: 24.4, // «سبارينغ.»
  second: 25.32, // «ثاني»
  thing2: 25.6, // «إشي:»
  let: 26.28, // «خلّيه»
  turn2: 26.72, // «يلفّ.»
  heavyMan: 27.28, // «الثقيل»
  likes: 27.84, // «بحِبّ»
  walk: 28.27, // «يمشي»
  forward2: 28.48, // «لقدّام،»
  inLine: 29.2, // «بخطّ»
  oneLine: 29.6, // «واحد.»
  every: 30.32, // «كل»
  step2: 30.48, // «خطوة»
  side2: 30.84, // «لجنب،»
  forces: 31.44, // «بتجبره»
  turn3: 32, // «يلفّ»
  body: 32.37, // «جسمه»
  whole: 32.68, // «كلّه»
  toFind: 32.96, // «عشان»
  findYou: 33.32, // «يلاقيك.»
  andTurn: 34.04, // «ولفّة»
  theBody: 34.44, // «الجسم»
  heavy2: 34.8, // «الثقيل،»
  slower: 35.48, // «أبطأ»
  than: 35.92, // «من»
  yourStep: 36.08, // «خطوتك.»
  third: 37.12, // «ثالث»
  thing3: 37.36, // «إشي،»
  andIt: 37.88, // «وهو»
  most: 38.16, // «الأهمّ:»
  work: 38.92, // «اشتغل»
  leave: 39.36, // «واطلع،»
  before: 40.04, // «قبل»
  nt0: 40.2, // «ما»
  sets: 40.32, // «يثبّت»
  feet: 40.72, // «رِجليه.»
  hisShot: 41.4, // «ضربته»
  heavy3: 41.68, // «الثقيلة»
  needs: 42.24, // «بدّها»
  feet2: 42.43, // «رِجلين»
  planted: 42.84, // «ثابتين»
  floor: 43.32, // «عالأرض.»
  if: 43.96, // «إذا»
  stay: 44.16, // «ضلّيت»
  standing: 44.6, // «واقف»
  trade: 44.84, // «تضرب»
  withHim: 45.24, // «معه،»
  give: 45.6, // «بتعطيه»
  time: 46.11, // «الوقت»
  that0: 46.45, // «اللي»
  wants: 46.64, // «بدّه»
  it: 46.91, // «إياه.»
  two: 47.44, // «ضربتين،»
  threeW: 48.4, // «ثلاثة...»
  outOf: 49.12, // «وبرّا»
  line2: 49.48, // «خطّه.»
  look: 50.24, // «وشوف»
  usyk: 50.52, // «أوسيك»
  vs: 50.96, // «ضد»
  anthony: 51.2, // «أنتوني»
  joshua: 51.64, // «جوشوا،»
  year: 52.2, // «سنة»
  y2000: 52.36, // «ألفين»
  y1: 52.72, // «وواحد»
  y20: 53.04, // «وعشرين.»
  joshua2: 53.8, // «جوشوا»
  was: 54.16, // «كان»
  champ: 54.4, // «بَطل»
  world: 54.72, // «العالم،»
  taller: 55.36, // «أطول،»
  arm: 55.96, // «إيده»
  longer: 56.28, // «أطول،»
  andHeavier: 56.88, // «وأثقل»
  about: 57.36, // «بحوالي»
  nine: 57.92, // «تسع»
  kilo: 58.24, // «كيلو.»
  usyk2: 58.72, // «وأوسيك»
  came: 59.36, // «جاي»
  from: 59.6, // «من»
  weightCl: 59.76, // «وزن»
  cruiser: 60, // «الكروزر.»
  twelve: 60.8, // «اثنعش»
  rounds: 61.28, // «جولة،»
  kept: 61.84, // «ضلّ»
  moving: 62.04, // «يتحرّك»
  andOut: 62.64, // «ويطلع»
  of: 62.96, // «من»
  front3: 63.12, // «قدّامه.»
  took: 63.76, // «وأخذ»
  fight: 64.12, // «النزال»
  points: 64.56, // «بالنقاط،»
  decision: 65.2, // «بقرار»
  judges: 65.6, // «الحكّام»
  three3: 66.04, // «الثلاثة.»
  mean: 66.88, // «يعني»
  run: 67.12, // «تهرب»
  fromHim: 67.52, // «منه؟»
  no: 68.12, // «لا.»
  stand2: 68.72, // «توقف»
  trade2: 69, // «وتبادله؟»
  nor: 69.76, // «ولا»
  this: 70.08, // «هاي.»
  idea: 70.68, // «الفكرة»
  not: 71.04, // «مش»
  that1: 71.2, // «إنك»
  carry: 71.44, // «تتحمّل»
  weight4: 72, // «وزنه.»
  idea2: 72.6, // «الفكرة»
  that2: 73.12, // «إنك»
  nt: 73.52, // «ما»
  be2: 73.76, // «تكون»
  under: 74.04, // «تحته.»
  but2: 74.64, // «بس»
  this2: 74.76, // «هاي»
  step3: 74.92, // «الخطوة»
  nt2: 75.4, // «ما»
  learn: 75.56, // «بتتعلّمها»
  alone: 76.12, // «لحالك.»
  need: 76.8, // «بدّك»
  one2: 77.12, // «واحد»
  heavier2: 77.48, // «أثقل»
  thanYou: 77.84, // «منك،»
  leans: 78.48, // «يميل»
  onYou3: 78.88, // «عليك»
  really: 79.24, // «فعلياً.»
  on2: 80.04, // «على»
  sparr: 80.24, // «Sparr»
  see: 80.64, // «بتشوف»
  players: 81, // «اللاعبين»
  near: 81.52, // «القريبين»
  you: 82.04, // «منك»
  map: 82.32, // «عالخريطة،»
  andEach: 83.04, // «وكل»
  one3: 83.36, // «واحد»
  onIts: 83.68, // «على»
  profile: 83.84, // «بروفايله»
  level: 84.53, // «مستواه.»
  download: 85.12, // «نزّل»
  sparr2: 85.52, // «Sparr.»
  next: 86.04, // «وبالحصة»
  session: 86.56, // «الجاي،»
  when3: 87.16, // «لما»
  leans2: 87.44, // «يميل»
  onYou4: 87.76, // «عليك...»
  out2: 88.48, // «اطلع»
  side3: 88.84, // «لجنب.»
  voEnd: 89.3,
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

export type WorldId = "A" | "D" | "P1" | "P2" | "P3" | "F" | "G" | "H" | "A2" | "P" | "J";
const TD = K.he - 0.07;
const TP1 = K.first - 0.07;
const TP2 = K.second - 0.07;
const TP3 = K.third - 0.07;
const TF = K.look - 0.07;
const TG = K.mean - 0.07;
const TH = K.but2 - 0.07;
const TA2 = K.need - 0.08;
const TP = K.on2 - 0.12;
const TJ = K.download - 0.08;
export const CUTS: [number, WorldId][] = [
  [0, "A"],
  [TD, "D"],
  [TP1, "P1"],
  [TP2, "P2"],
  [TP3, "P3"],
  [TF, "F"],
  [TG, "G"],
  [TH, "H"],
  [TA2, "A2"],
  [TP, "P"],
  [TJ, "J"],
];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "A";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

type V2 = [number, number];
/** you: an ordinary boxer's stance */
export const YOU: StanceSpec = { lat: 0.28, st: 0.42, crouch: 0.085, weight: 0.55, blade: 0.32, bounce: 0.008 };
/** you, square in front of him (point one's mistake): feet level, chest flat to him */
export const SQUARE: StanceSpec = { lat: 0.42, st: 0.2, crouch: 0.09, weight: 0.5, blade: 0.05, bounce: 0.006 };
/** him: planted, wide, heavy on his feet */
export const HIM: StanceSpec = { lat: 0.34, st: 0.4, crouch: 0.08, weight: 0.55, blade: 0.25, bounce: 0.004 };
/** you to him: your straight meets his face (he is taller: aimed up) */
export const D_FACE = 0.95;
/** him to you: his straight meets your face (his arm is longer) */
export const D_HIS = 1.0;
/** leaning on you: his forearms on your gloves */
export const D_LEAN = 0.82;

const mkY = (x: number, z: number, f: number, s: StanceSpec = YOU) => new HeavyActor(x, z, f, s);
const mkH = (x: number, z: number, f: number) => {
  const a = new HeavyActor(x, z, f, HIM);
  a.phase = 1.4;
  return a;
};
const live = (x: HeavyActor, bounce = 0.012, heels = 0.4, sway = 1) => {
  x.alive.go(-1, -0.9, 1);
  x.bounce.go(-1, -0.9, bounce);
  x.heels.go(-1, -0.9, heels);
  x.sway.go(-1, -0.9, sway);
};
const liveY = (x: HeavyActor) => live(x, 0.01, 0.35);
const liveH = (x: HeavyActor) => live(x, 0.005, 0.15, 0.55);
const unit = (a: V2, b: V2): V2 => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};
const ssr = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/**
 * Every punch in the reel, in REAL seconds: who threw it, with which hand, and what it met.
 *   head = lands on the face   air = finds nothing   glove = on a guard   bag = the heavy bag
 *   body = to the body   arm = his forearm laid on your guard (the lean)
 * `still`: it lands and the man it lands on does not move his feet (his head barely gives).
 */
export type Hit = { w: WorldId; t: number; by: "p" | "a"; hand: "L" | "R"; on: "head" | "air" | "glove" | "bag" | "body" | "arm"; mag: number; mode: "square" | "turn" | "low"; trail?: boolean; slow?: number; still?: boolean };
export const HITS: Hit[] = [];
/** ordinary steps, for the sound of feet: real second */
export const STEPS: { w: WorldId; t: number }[] = [];
/** his weight coming down on empty floor: real second, and where */
export const LANDS: { w: WorldId; t: number; at: V2 }[] = [];

/** the weight's tracks in a world: spread (0 under him .. 1 over the man in front), dark, red rim */
export type WeightTracks = { spread: Track; k: Track; rim: Track; pulses: number[] };
const wt = (spread = 0.35, k = 0.6, rim = 0): WeightTracks => {
  const W = { spread: new Track(spread), k: new Track(k), rim: new Track(rim), pulses: [] as number[] };
  return W;
};
type World = { id: WorldId; p: HeavyActor | null; a: HeavyActor | null; W: Warp; weight: WeightTracks | null; place: "gym" | "ring" | "bag" | "map" };
type ThrowOpts = StraightOpts & { mag?: number; on?: Hit["on"]; hand?: "L" | "R"; trail?: boolean; still?: boolean; rk?: number };

/** `by` throws a straight that is fully out at real second `land` */
const thrw = (S: World, by: "p" | "a", land: number, mode: "square" | "turn", o: ThrowOpts = {}) => {
  const from = (by === "p" ? S.p : S.a) as HeavyActor;
  const to = by === "p" ? S.a : S.p;
  const hand = o.hand ?? "L";
  const slow = o.slow ?? 1;
  const aL = S.W.at(land);
  from.straight(aL - OUT * slow, hand, mode, o);
  const on = o.on ?? "air";
  const mag = o.mag ?? 0;
  if ((on === "head" || on === "glove") && to && mag > 0) {
    const d = unit(from.pos(), to.pos());
    const m = o.still ? Math.min(mag, 0.035) : on === "glove" ? mag * 0.6 : mag;
    to.push(aL, d[0], d[1], m, 0.5 + m * 2.2);
  }
  HITS.push({ w: S.id, t: land, by, hand, on, mag, mode, trail: o.trail, slow, still: o.still });
  // his weight comes down with every shot he throws; on a man or on the floor
  if (by === "a" && S.weight && mag >= 0.1) S.weight.pulses.push(land);
  return aL;
};
/** a straight to the body, fully out at real second `land` */
const body = (S: World, by: "p" | "a", land: number, hand: "L" | "R", mag = 0.1, still = false) => {
  const from = (by === "p" ? S.p : S.a) as HeavyActor;
  const to = (by === "p" ? S.a : S.p) as HeavyActor;
  const aL = S.W.at(land);
  from.lowStraight(aL - 0.19, hand, 1.1, 1);
  if (!still) {
    const d = unit(from.pos(), to.pos());
    to.push(aL, d[0], d[1], mag * 0.6, 0.6);
    to.fold.go(aL, aL + 0.16, Math.min(0.55, mag * 3.2));
    to.fold.go(aL + 0.35, aL + 0.8, 0);
  }
  HITS.push({ w: S.id, t: land, by, hand, on: "body", mag, mode: "low", still });
  return aL;
};
/** his forearm laid on your guard at real second t, and you give */
const arm = (S: World, t: number, mag: number) => {
  const hero = S.p as HeavyActor;
  const him = S.a as HeavyActor;
  const aT = S.W.at(t);
  const d = unit(him.pos(), hero.pos());
  hero.push(aT, d[0], d[1], mag, 0.8);
  HITS.push({ w: S.id, t, by: "a", hand: "R", on: "arm", mag, mode: "square" });
  if (S.weight) S.weight.pulses.push(t);
};
const stepAt = (S: World, t: number) => STEPS.push({ w: S.id, t });
/** a point `d` ahead of a man along the way he faces */
const ahead = (x: HeavyActor, t: number, d: number): V2 => {
  const o = x.at(t);
  return [o.pos[0] + Math.sin(o.facing) * d, o.pos[1] + Math.cos(o.facing) * d];
};
/** where you stand at angle `ang` (radians, world) round his centre, `r` from it, facing him */
const round = (c: V2, ang: number, r: number): [number, number, number] => {
  const x = c[0] + Math.cos(ang) * r;
  const z = c[1] + Math.sin(ang) * r;
  return [x, z, PressActor.look(x, z, c)];
};


/* ------------------------------------------- A · walked down (0–TD) -- */
// The gym, no ring. Frame 0: he is already on you, forearm on your guard, and the first lean lands at
// 0.3 s; he walks you back two steps toward the padded wall. «بميل عليك بوزنه»: the full lean, your
// knees give, his weight stretches over your feet. «وإنت بتدفعه»: both your hands into his chest, he
// does not move (an arrow on the floor, struck). «وكل تبادل بكلّفك أكثر منه»: your jab lands and his
// feet stay put; his right lands and you slide back two steps. The bell: you bent over, him loose.
export const WA: World = { id: "A", p: mkY(0.75, 0.05, PF), a: mkH(-0.2, 0.05, AF), W: new Warp(), weight: wt(1, 0.95, 0.55), place: "gym" };
export const DA = {
  arm0: 0.3,
  lean: K.lean,
  shove: K.push - 0.12,
  arrow: K.andYou + 0.1,
  strike: K.push + 0.25,
  arrowOut: K.andEvery + 0.1,
  hits: [K.exchange + 0.22] as number[],
  stay: [K.exchange + 0.2, K.costs + 0.2] as [number, number],
  his: K.costs + 0.38,
  slide: [K.costs + 0.5, K.more + 0.35] as [number, number],
  bell: K.thanHim + 0.24,
  bent: K.thanHim + 0.3,
  timer0: 7, // the round clock on the wall shows 0:07 at frame 0 and hits 0:00 on the bell
};
{
  const S = WA;
  const { p: you, a: him } = S as { p: HeavyActor; a: HeavyActor };
  liveY(you);
  liveH(him);
  const W = S.weight!;
  you.cover.go(-1, -0.9, 0.55);
  // fix round 1 (critic must_fix 1): frame 0 IS the lean of the cover. He is already over you, forearm
  // on your guard, his weight forward and the shadow over your feet; you are giving under it.
  him.lean.go(-1, -0.9, 0.88);
  you.burden.go(-1, -0.9, 0.85);
  // the first lean drives in at 0.3 s (the flash at frame 9); you give and step back, he follows
  him.lean.go(DA.arm0 - 0.2, DA.arm0, 1);
  arm(S, DA.arm0, 0.14);
  you.burden.go(DA.arm0, DA.arm0 + 0.25, 1);
  you.stepAway(0.45, him.pos(), 0.3, 0.34);
  stepAt(S, 0.75);
  him.stepToward(0.6, you.pos(), 0.3, 0.38);
  stepAt(S, 0.95);
  him.lean.go(0.62, 0.9, 0.8);
  you.burden.go(0.62, 0.9, 0.8);
  him.lean.go(1.0, 1.25, 0.75);
  you.stepAway(1.1, him.pos(), 0.22, 0.32);
  stepAt(S, 1.38);
  him.stepToward(1.22, you.pos(), 0.22, 0.38);
  stepAt(S, 1.56);
  // «بميل عليك بوزنه»
  him.lean.go(DA.lean, DA.lean + 0.42, 1);
  arm(S, K.onYou, 0.1);
  you.burden.go(DA.lean + 0.1, DA.lean + 0.6, 1);
  W.spread.go(DA.lean, DA.lean + 0.6, 1);
  W.k.go(DA.lean, DA.lean + 0.6, 0.95);
  // «وإنت بتدفعه»: both hands into his chest; he does not move
  you.burden.go(K.andYou - 0.1, K.andYou + 0.2, 0.3);
  you.cover.go(DA.shove - 0.35, DA.shove - 0.12, 0);
  him.lean.go(DA.shove - 0.45, DA.shove - 0.15, 0.15);
  you.shove.go(DA.shove - 0.12, DA.shove + 0.12, 1);
  HITS.push({ w: "A", t: DA.shove + 0.12, by: "p", hand: "R", on: "body", mag: 0.06, mode: "square", still: true });
  you.shove.go(DA.shove + 0.5, DA.shove + 0.8, 0);
  you.push(DA.shove + 0.15, 1, 0, 0.05, 0.6);
  you.cover.go(DA.shove + 0.5, DA.shove + 0.8, 0.3);
  him.lean.go(DA.shove + 0.35, DA.shove + 0.7, 0.5);
  you.burden.go(DA.shove + 0.4, DA.shove + 0.8, 0.5);
  // «وكل تبادل»: off the lean, and your jab lands; he stays where he is
  him.lean.go(K.andEvery - 0.1, K.andEvery + 0.2, 0.2);
  you.stepAway(K.andEvery - 0.05, him.pos(), 0.1, 0.26);
  stepAt(S, K.andEvery + 0.2);
  you.burden.go(K.andEvery - 0.1, K.andEvery + 0.2, 0.1);
  you.cover.go(K.andEvery - 0.1, K.andEvery + 0.1, 0);
  him.cover.go(DA.hits[0], DA.hits[0] + 0.2, 0.25);
  thrw(S, "p", DA.hits[0], "turn", { hand: "L", on: "head", mag: 0.12, still: true, aimY: 0.09 });
  him.cover.go(DA.stay[1] - 0.2, DA.stay[1], 0);
  W.spread.go(K.exchange, K.exchange + 0.4, 0.75);
  // «بكلّفك أكثر منه»: his right, and you go back two steps
  thrw(S, "a", DA.his, "turn", { hand: "R", on: "head", mag: 0.3, aimY: -0.09 });
  you.stepAway(DA.slide[0], him.pos(), 0.28, 0.3);
  stepAt(S, DA.slide[0] + 0.28);
  you.stepAway(DA.slide[1], him.pos(), 0.26, 0.3);
  stepAt(S, DA.slide[1] + 0.28);
  him.stepToward(DA.slide[1] + 0.05, you.pos(), 0.3, 0.42);
  stepAt(S, DA.slide[1] + 0.45);
  W.spread.go(DA.his - 0.1, DA.his + 0.3, 1);
  // the bell: you bend over; he drops his hands as if it was nothing
  you.bent.go(DA.bent, DA.bent + 0.5, 1);
  you.burden.go(DA.bent, DA.bent + 0.4, 0);
  you.alive.go(DA.bent, DA.bent + 0.4, 0.4);
  him.loose.go(DA.bell + 0.05, DA.bell + 0.5, 1);
  him.lean.go(DA.bell, DA.bell + 0.3, 0);
}

/* ------------------------------------------- D · the turn (TD–TP1) -- */
// «هو ثقيل،»: the house lamps die; one lamp is left over him and the lens goes up. His weight pools
// under him, a red edge round it, and you stand off to his side: nothing on you. «بس لما تكون
// قدّامه»: you step round in front of him and the weight stretches forward over your feet; the lens
// comes down to them. «ثلاث شغلات»: eye level, three boxes, the lean breathing.
export const DC: V2 = [-0.43, 0];
const D_START = round(DC, -1.15, 1.08);
export const WD: World = { id: "D", p: mkY(D_START[0], D_START[1], D_START[2]), a: mkH(DC[0], DC[1], AF), W: new Warp(), weight: wt(0.0, 0.0, 0), place: "gym" };
export const DD = {
  turn: K.he,
  pool: K.he + 0.1,
  step: K.but - 0.1,
  stretch: K.front - 0.35,
  boxes: K.three,
};
{
  const S = WD;
  const { p: you, a: him } = S as { p: HeavyActor; a: HeavyActor };
  liveY(you);
  liveH(him);
  const W = S.weight!;
  him.lean.go(-1, -0.9, 0.25);
  you.cover.go(-1, -0.9, 0.3);
  W.k.go(DD.pool, DD.pool + 0.5, 0.95);
  W.rim.go(DD.pool + 0.2, DD.pool + 0.6, 1);
  // «بس لما تكون قدّامه»: round in front of him, square on his line
  you.moveTo(DD.step, 0.5, DC[0] + D_LEAN + 0.05, DC[1], PF);
  stepAt(S, DD.step + 0.28);
  stepAt(S, DD.step + 0.5);
  W.spread.go(DD.stretch, DD.stretch + 0.7, 1);
  him.lean.go(DD.stretch, DD.stretch + 0.5, 0.85);
  you.burden.go(DD.stretch + 0.2, DD.stretch + 0.7, 0.7);
  arm(S, DD.stretch + 0.5, 0.05);
  // the three boxes: held, the lean breathing
  him.lean.go(DD.boxes - 0.4, DD.boxes, 0.45);
  you.burden.go(DD.boxes - 0.4, DD.boxes, 0.35);
  W.rim.go(DD.boxes - 0.3, DD.boxes + 0.2, 0.5);
}

/* ------------------------------------------- P1 · in front (TP1–TP2) -- */
// «لا توقف قدّامه»: you stand square in front; he walks into you. «على خطّه»: his line, drawn on the
// floor through you. «وزنه كلّه بوقع عليك»: his right on your guard and you go back. «طيّب... شو بصير
// لما هو اللي لازم يلفّ؟»: high, two empty lit spots either side of his weight, nothing in them.
// «اطلع خطوة لجنب»: you step into one. «ووزنه بكمّل لقدّام... عالفاضي»: his right comes down the
// old line and his weight lands on empty mats. The send card over the same picture while he turns.
export const WP1: World = { id: "P1", p: mkY(0.5, 0.0, PF, SQUARE), a: mkH(-0.5, 0.0, AF), W: new Warp(), weight: wt(0.8, 0.75, 0.55), place: "gym" };
export const DP1 = {
  line: [K.on - 0.05, K.line + 0.35] as [number, number],
  lineOut: K.ok - 0.2,
  h1: K.falls + 0.2,
  high: K.ok - 0.05,
  spots: K.ok + 0.1,
  where: K.turn,
  out: K.step - 0.12,
  miss: K.empty + 0.02,
  spotsOut: K.empty + 0.5,
  turnBack: K.send - 0.3,
  sendIn: K.send - 0.05,
  sendOut: K.second - 0.18,
  spotAt: [] as [number, number][],
};
{
  const S = WP1;
  const { p: you, a: him } = S as { p: HeavyActor; a: HeavyActor };
  liveY(you);
  liveH(him);
  const W = S.weight!;
  // «لا توقف قدّامه»: he walks into you; square, you take it
  him.stepToward(K.stand + 0.1, you.pos(), 0.12, 0.4);
  stepAt(S, K.stand + 0.45);
  W.spread.go(K.front2, K.front2 + 0.5, 1);
  W.k.go(K.front2, K.front2 + 0.5, 0.85);
  // a jab of yours on the way in: it lands, he does not move
  thrw(S, "p", K.on + 0.1, "turn", { on: "head", mag: 0.1, still: true, aimY: 0.09, lean: 0.05 });
  // «وزنه كلّه بوقع عليك»: his right on your guard, you go back
  you.cover.go(DP1.h1 - 0.25, DP1.h1 - 0.05, 0.25);
  thrw(S, "a", DP1.h1, "turn", { hand: "R", on: "head", mag: 0.28, lean: 0.06, aimY: -0.09 });
  you.stepAway(DP1.h1 + 0.08, him.pos(), 0.14, 0.28);
  stepAt(S, DP1.h1 + 0.34);
  you.burden.go(DP1.h1, DP1.h1 + 0.4, 0.6);
  you.cover.go(DP1.h1 + 0.3, DP1.h1 + 0.5, 0.15);
  him.stepToward(DP1.h1 + 0.4, you.pos(), 0.12, 0.38);
  stepAt(S, DP1.h1 + 0.75);
  you.burden.go(K.ok, K.ok + 0.5, 0.2);
  // the two empty places either side of his weight (fixed now: he does not step again before them)
  const c = him.pos();
  // fix round 1 (critic must_fix 3): 0.3 m further off his line, so a strip of empty mat shows
  // between the two bodies from the high lens
  const L = round(c, -1.2, 1.35);
  const R = round(c, 1.2, 1.35);
  DP1.spotAt.push([L[0], L[1]], [R[0], R[1]]);
  // «اطلع خطوة لجنب»: into the one on his lead side
  you.burden.go(DP1.out - 0.2, DP1.out, 0);
  you.moveTo(DP1.out, 0.42, L[0], L[1], L[2]);
  stepAt(S, DP1.out + 0.24);
  stepAt(S, DP1.out + 0.42);
  // «ووزنه بكمّل لقدّام... عالفاضي»: everything down the old line, onto nothing
  him.lean.go(DP1.miss - 0.5, DP1.miss - 0.1, 0.7);
  thrw(S, "a", DP1.miss, "turn", { hand: "R", on: "air", mag: 0.26, lean: 0.24 });
  LANDS.push({ w: "P1", t: DP1.miss, at: ahead(him, DP1.miss, 1.0) });
  W.spread.go(DP1.miss - 0.4, DP1.miss, 1);
  W.rim.go(DP1.miss - 0.3, DP1.miss, 1);
  him.lean.go(DP1.miss + 0.4, DP1.miss + 0.8, 0.2);
  // the send, held: he comes round to find you, slowly
  him.moveTo(DP1.turnBack, 1.3, c[0], c[1], PressActor.look(c[0], c[1], [L[0], L[1]]));
  stepAt(S, DP1.turnBack + 0.7);
  stepAt(S, DP1.turnBack + 1.3);
  W.rim.go(DP1.turnBack, DP1.turnBack + 0.5, 0.4);
}

/* ------------------------------------------- P2 · make him turn (TP2–TP3) -- */
// «الثقيل بحِبّ يمشي لقدّام، بخطّ واحد»: he walks forward twice down one line (drawn on the floor) and
// you go back down it. «كل خطوة لجنب»: one step off the line, to his lead side. «بتجبره يلفّ جسمه
// كلّه عشان يلاقيك»: he turns, and his weight swings round with him (a red arc). «ولفّة الجسم
// الثقيل، أبطأ من خطوتك»: you step again; your arc (bone) is drawn in a third of a second, his (red)
// is still being drawn a second later, and your jab lands before he is round.
export const C2: V2 = [-0.2, 0.25];
export const WP2: World = { id: "P2", p: mkY(C2[0] - D_FACE, C2[1], AF), a: mkH(C2[0], C2[1], PF), W: new Warp(), weight: wt(1, 0.8, 0.4), place: "gym" };
export const DP2 = {
  walk: [K.walk - 0.1, K.inLine - 0.1] as [number, number],
  line: [K.walk, K.oneLine + 0.3] as [number, number],
  lineOut: K.side2 + 0.3,
  out1: K.step2 - 0.05,
  outDur: 0.38,
  side: K.side2,
  turn1: K.forces,
  turn1Dur: 1.55,
  out2: K.andTurn,
  turn2: K.andTurn + 0.12,
  turn2Dur: 1.75,
  jab: K.yourStep + 0.2,
  centre: [0, 0] as V2,
  arcs: [] as [number, number, number, number][], // his: [t0, t1, from facing, to facing]
  yours: [] as [number, number, number, number, number][], // yours: [t0, t1, from angle, to angle, r] (as facings from the centre)
  lineFrom: [0, 0] as V2,
  lineTo: [0, 0] as V2,
};
{
  const S = WP2;
  const { p: you, a: him } = S as { p: HeavyActor; a: HeavyActor };
  liveY(you);
  liveH(him);
  you.cover.go(-1, -0.9, 0.2);
  // «يمشي لقدّام، بخطّ واحد»: two steps straight at you; you give ground down the same line
  DP2.lineFrom = [C2[0] + 0.25, C2[1]];
  DP2.lineTo = [C2[0] - 2.1, C2[1]];
  for (const t0 of DP2.walk) {
    him.stepToward(t0, you.pos(), 0.3, 0.42);
    stepAt(S, t0 + 0.42);
    you.stepAway(t0 + 0.08, him.pos(), 0.3, 0.34);
    stepAt(S, t0 + 0.4);
  }
  const c = him.pos();
  DP2.centre = c;
  // «كل خطوة لجنب»: one step off the line, to his lead side (toward the lens)
  const yp = you.pos();
  const ang0 = Math.atan2(yp[1] - c[1], yp[0] - c[0]);
  const a1 = ang0 - 1.25;
  const [x1, z1, f1] = round(c, a1, D_FACE + 0.08);
  you.moveTo(DP2.out1, DP2.outDur, x1, z1, f1);
  stepAt(S, DP2.out1 + 0.22);
  stepAt(S, DP2.out1 + DP2.outDur);
  const fa = (ang: number) => Math.atan2(Math.cos(ang), Math.sin(ang));
  DP2.yours.push([DP2.out1, DP2.out1 + DP2.outDur, fa(ang0), fa(a1), D_FACE + 0.08]);
  // «بتجبره يلفّ جسمه كلّه»: the turn, slow, in two heavy steps
  const f0 = PF;
  const fb = PressActor.look(c[0], c[1], [x1, z1]);
  him.moveTo(DP2.turn1, DP2.turn1Dur, c[0], c[1], fb);
  stepAt(S, DP2.turn1 + DP2.turn1Dur * 0.55);
  stepAt(S, DP2.turn1 + DP2.turn1Dur);
  DP2.arcs.push([DP2.turn1, DP2.turn1 + DP2.turn1Dur, f0, fb]);
  // «ولفّة الجسم الثقيل، أبطأ من خطوتك»: you are gone again, fast; he comes round again, slow
  const a2 = a1 - 1.15;
  const [x2, z2, f2] = round(c, a2, D_FACE + 0.05);
  you.moveTo(DP2.out2, DP2.outDur, x2, z2, f2);
  stepAt(S, DP2.out2 + 0.22);
  stepAt(S, DP2.out2 + DP2.outDur);
  DP2.yours.push([DP2.out2, DP2.out2 + DP2.outDur, fa(a1), fa(a2), D_FACE + 0.05]);
  const fc = PressActor.look(c[0], c[1], [x2, z2]);
  him.moveTo(DP2.turn2, DP2.turn2Dur, c[0], c[1], fc);
  stepAt(S, DP2.turn2 + DP2.turn2Dur * 0.55);
  stepAt(S, DP2.turn2 + DP2.turn2Dur);
  DP2.arcs.push([DP2.turn2, DP2.turn2 + DP2.turn2Dur, fb, fc]);
  // your jab lands while he is still coming round
  thrw(S, "p", DP2.jab, "turn", { on: "head", mag: 0.12, aimY: 0.11, lean: 0.12 });
}

/* ------------------------------------------- P3 · work and leave (TP3–TF) -- */
// His feet are two discs that fill while he sets them, red when both are planted; his weight on the
// floor is pale while his feet move and darkens as they set. «اشتغل واطلع»: one and off his line.
// «قبل ما يثبّت رِجليه... بدّها رِجلين ثابتين»: he turns to you and sets; the discs fill to red.
// The wrong: «إذا ضلّيت واقف تضرب معه»: you step back in front and trade; «بتعطيه الوقت»: set, his
// right lands on you. The fix: he steps in (the discs empty), «ضربتين» two of yours land, «ثلاثة»
// the third, his back foot plants and the weight darkens, «وبرّا خطّه» you are already off and his
// right comes down late onto empty mats.
export const C3: V2 = [-0.4, 0.15];
export const WP3: World = { id: "P3", p: mkY(C3[0] - D_FACE, C3[1], AF), a: mkH(C3[0], C3[1], PF), W: new Warp(), weight: wt(0.7, 0.4, 0.2), place: "gym" };
export const DP3 = {
  j1: K.work + 0.15,
  off1: K.leave,
  setA: [K.before + 0.2, K.planted + 0.1] as [number, number],
  back: K.if - 0.1,
  trade: [K.standing + 0.1, K.trade + 0.3] as [number, number],
  his: K.time + 0.15,
  reset: K.it - 0.1,
  setB: [K.two + 0.2, K.line2 + 0.45] as [number, number],
  punches: [K.two + 0.1, K.two + 0.48, K.threeW + 0.08] as number[],
  off2: K.outOf - 0.1,
  late: K.line2 + 0.38,
  count2: K.two,
  count3: K.threeW,
};
{
  const S = WP3;
  const { p: you, a: him } = S as { p: HeavyActor; a: HeavyActor };
  liveY(you);
  liveH(him);
  const W = S.weight!;
  him.heel.go(-1, -0.9, 0.6);
  // «اشتغل واطلع»
  thrw(S, "p", DP3.j1, "turn", { on: "head", mag: 0.12, aimY: 0.09 });
  const [x1, z1, f1] = round(C3, PI - 1.3, D_FACE + 0.05);
  you.moveTo(DP3.off1, 0.4, x1, z1, f1);
  stepAt(S, DP3.off1 + 0.22);
  stepAt(S, DP3.off1 + 0.4);
  // «قبل ما يثبّت رِجليه»: he turns to find you, and sets his feet
  const fx = PressActor.look(C3[0], C3[1], [x1, z1]);
  him.moveTo(DP3.off1 + 0.3, 0.75, C3[0], C3[1], fx);
  stepAt(S, DP3.off1 + 0.75);
  stepAt(S, DP3.off1 + 1.05);
  him.heel.go(DP3.setA[0], DP3.setA[1], 0);
  W.k.go(DP3.setA[0], DP3.setA[1], 0.95);
  W.spread.go(DP3.setA[0], DP3.setA[1], 0.9);
  // the wrong: «إذا ضلّيت واقف تضرب معه»: back in front of him, square, trading
  const fr: V2 = [C3[0] + Math.sin(fx) * D_FACE, C3[1] + Math.cos(fx) * D_FACE];
  you.moveTo(DP3.back, 0.4, fr[0], fr[1], PressActor.look(fr[0], fr[1], C3));
  stepAt(S, DP3.back + 0.22);
  stepAt(S, DP3.back + 0.4);
  thrw(S, "p", DP3.trade[0], "turn", { on: "head", mag: 0.1, still: true, aimY: 0.09 });
  thrw(S, "p", DP3.trade[1], "turn", { hand: "R", on: "head", mag: 0.12, still: true, aimY: 0.08, lean: 0.06 });
  // «بتعطيه الوقت اللي بدّه إياه»: set, and his right lands
  you.cover.go(DP3.his - 0.2, DP3.his - 0.05, 0.3);
  thrw(S, "a", DP3.his, "turn", { hand: "R", on: "head", mag: 0.32, lean: 0.08, aimY: -0.09 });
  W.spread.go(DP3.his - 0.3, DP3.his, 1);
  you.burden.go(DP3.his, DP3.his + 0.3, 0.6);
  you.stepAway(DP3.his + 0.1, C3, 0.12, 0.3);
  stepAt(S, DP3.his + 0.36);
  you.cover.go(DP3.his + 0.4, DP3.his + 0.6, 0);
  you.burden.go(DP3.reset - 0.1, DP3.reset + 0.2, 0);
  // the fix: he steps in on you; his feet move, the discs empty and the weight goes pale
  const c3b: V2 = [C3[0] + Math.sin(fx) * 0.12, C3[1] + Math.cos(fx) * 0.12];
  him.heel.go(DP3.reset - 0.05, DP3.reset + 0.1, 0.8);
  him.moveTo(DP3.reset, 0.5, c3b[0], c3b[1], fx);
  stepAt(S, DP3.reset + 0.28);
  stepAt(S, DP3.reset + 0.5);
  W.k.go(DP3.reset, DP3.reset + 0.3, 0.35);
  W.spread.go(DP3.reset, DP3.reset + 0.3, 0.6);
  // «ضربتين، ثلاثة...»: yours land while he is still setting
  thrw(S, "p", DP3.punches[0], "turn", { on: "head", mag: 0.12, aimY: 0.09 });
  thrw(S, "p", DP3.punches[1], "turn", { hand: "R", on: "head", mag: 0.16, aimY: 0.08, lean: 0.12 });
  thrw(S, "p", DP3.punches[2], "turn", { on: "head", mag: 0.12, aimY: 0.09, lean: 0.2 });
  // his back foot plants: the weight darkens
  him.heel.go(DP3.setB[0], DP3.setB[1], 0);
  W.k.go(DP3.setB[0], DP3.setB[1], 0.95);
  // «وبرّا خطّه»: off
  const yp = you.pos();
  const angNow = Math.atan2(yp[1] - c3b[1], yp[0] - c3b[0]);
  const [x2, z2, f2] = round(c3b, angNow - 1.3, D_FACE + 0.12);
  you.moveTo(DP3.off2, 0.4, x2, z2, f2);
  stepAt(S, DP3.off2 + 0.22);
  stepAt(S, DP3.off2 + 0.4);
  // set at last, his right goes down the old line, onto nothing
  thrw(S, "a", DP3.late, "turn", { hand: "R", on: "air", mag: 0.24, lean: 0.16 });
  LANDS.push({ w: "P3", t: DP3.late, at: ahead(him, DP3.late, 0.95) });
  W.spread.go(DP3.late - 0.25, DP3.late, 1.05);
}

/* ------------------------------------------- F · the proof (TF–TG) -- */
// A ring. a = Anthony Joshua (the bigger figure), p = Oleksandr Usyk. Drawn figures, no likeness.
// Names as type when the voice says them, the year, the heights, his longer lead reaching, «٩ كيلو»
// and his heavy right on the guard (the champion doing his style well). The bell on «اثنعش جولة» and
// twelve marks filling. «ضلّ يتحرّك ويطلع من قدّامه»: Usyk's jab lands and he is gone; Joshua's
// weight comes down on empty canvas. The three judges' cards, no names, no scores.
export const WF: World = { id: "F", p: mkY(0.5, 0.1, PF), a: mkH(-0.5, 0.1, AF), W: new Warp(), weight: wt(0.7, 0.7, 0), place: "ring" };
export const DF = {
  usyk: K.usyk,
  joshua: K.anthony,
  namesOut: K.joshua2 - 0.2,
  year: K.year,
  yearOut: K.joshua2 + 0.3,
  tall: K.taller,
  tallOut: K.longer + 0.35,
  reach: K.longer + 0.05,
  kilo: K.nine,
  kiloOut: K.usyk2 + 0.4,
  heavyR: K.kilo + 0.28,
  bell: K.twelve,
  rounds: [K.twelve + 0.1, K.front3 + 0.3] as [number, number],
  roundsOut: K.took + 0.6,
  moves: K.cruiser + 0.05,
  t1: K.kept + 0.05,
  o1: K.moving + 0.05,
  m1: K.andOut - 0.02,
  t2: K.of + 0.0,
  o2: K.front3 + 0.1,
  m2: K.took + 0.2,
  judges: [K.decision + 0.05, K.judges + 0.05, K.three3 + 0.08] as number[],
  points: K.points,
  out: TG - 0.12,
};
{
  const S = WF;
  const { p: usyk, a: aj } = S as { p: HeavyActor; a: HeavyActor };
  liveY(usyk);
  liveH(aj);
  const W = S.weight!;
  usyk.bounce.go(-1, -0.9, 0.016);
  // «إيده أطول»: his long lead reaches out; Usyk is outside it
  thrw(S, "a", DF.reach, "turn", { hand: "L", on: "air", mag: 0, lean: 0.05 });
  // «تسع كيلو»: his right, heavy, on the guard
  usyk.cover.go(DF.heavyR - 0.25, DF.heavyR - 0.08, 0.75);
  usyk.stepAway(DF.heavyR - 0.6, aj.pos(), 0.12, 0.3);
  stepAt(S, DF.heavyR - 0.32);
  thrw(S, "a", DF.heavyR, "turn", { hand: "R", on: "glove", mag: 0.32, lean: 0.08, aimY: -0.09 });
  usyk.cover.go(DF.heavyR + 0.3, DF.heavyR + 0.55, 0);
  // he moves round, off the line, every time
  const c: V2 = [-0.5, 0.1];
  let ang = 0;
  const go = (t: number, d: number) => {
    ang += d;
    const [x, z, f] = round(c, ang, D_FACE + 0.08);
    usyk.moveTo(t, 0.38, x, z, f);
    stepAt(S, t + 0.22);
    stepAt(S, t + 0.38);
    return [x, z] as V2;
  };
  go(DF.moves, -0.55);
  aj.moveTo(DF.moves + 0.45, 0.6, c[0], c[1], PressActor.look(c[0], c[1], usyk.pos()));
  stepAt(S, DF.moves + 0.9);
  // «ضلّ يتحرّك ويطلع من قدّامه»: twice
  thrw(S, "p", DF.t1, "turn", { on: "head", mag: 0.12, aimY: 0.09, lean: 0.2 });
  go(DF.o1, -0.75);
  thrw(S, "a", DF.m1, "turn", { hand: "R", on: "air", mag: 0.22, lean: 0.12 });
  LANDS.push({ w: "F", t: DF.m1, at: ahead(aj, DF.m1, 0.95) });
  aj.moveTo(DF.m1 + 0.25, 0.55, c[0], c[1], PressActor.look(c[0], c[1], usyk.pos()));
  stepAt(S, DF.m1 + 0.7);
  thrw(S, "p", DF.t2, "turn", { on: "head", mag: 0.12, aimY: 0.09, lean: 0.28 });
  go(DF.o2, -0.75);
  thrw(S, "a", DF.m2, "turn", { hand: "R", on: "air", mag: 0.22, lean: 0.12 });
  LANDS.push({ w: "F", t: DF.m2, at: ahead(aj, DF.m2, 0.95) });
  aj.moveTo(DF.m2 + 0.3, 0.6, c[0], c[1], PressActor.look(c[0], c[1], usyk.pos()));
  stepAt(S, DF.m2 + 0.75);
  W.k.go(DF.bell - 0.3, DF.bell, 0.75);
}

/* ------------------------------------------- G · the two noes and the idea (TG–TH) -- */
// «يعني تهرب منه؟»: you back straight off down his line and he follows (an arrow on the floor);
// «لا.» it is struck. «توقف وتبادله؟»: you plant and trade, his right lands (a second arrow, man to
// man); «ولا هاي.» struck. «الفكرة مش إنك تتحمّل وزنه»: he leans and you carry it. «الفكرة إنك ما
// تكون تحته»: you step off; he drops all of it forward (slowed) onto empty mats where you were.
const G_SLOW: [number, number] = [K.under - 0.3, K.under + 0.42];
export const WG: World = { id: "G", p: mkY(-0.4, 0.2, AF), a: mkH(0.6, 0.2, PF), W: new Warp([[G_SLOW[0], G_SLOW[1], 0.32]]), weight: wt(0.8, 0.8, 0.3), place: "gym" };
export const DG = {
  run: [K.run - 0.15, K.fromHim - 0.1] as [number, number],
  runArrow: [K.run, K.no] as [number, number],
  tradeArrow: [K.stand2, K.nor] as [number, number],
  arrowsOut: K.idea - 0.1,
  jab: K.trade2 + 0.12,
  his: K.trade2 + 0.45,
  carry: K.carry,
  off: K.be2 - 0.28,
  drop: K.under + 0.12,
  runFrom: [0, 0] as V2,
  runTo: [0, 0] as V2,
};
{
  const S = WG;
  const { p: you, a: him } = S as { p: HeavyActor; a: HeavyActor };
  liveY(you);
  liveH(him);
  const W = S.weight!;
  const at = (T: number) => S.W.at(T);
  // «تهرب منه؟»: straight back, twice; he walks after you
  DG.runFrom = you.pos();
  for (const t0 of DG.run) {
    you.stepAway(t0, him.pos(), 0.34, 0.32);
    stepAt(S, t0 + 0.3);
    him.stepToward(t0 + 0.18, you.pos(), 0.32, 0.42);
    stepAt(S, t0 + 0.6);
  }
  DG.runTo = you.pos();
  // «توقف وتبادله؟»: you plant; your jab lands, he does not move; his right does
  him.stepToward(K.stand2 - 0.2, you.pos(), 0.08, 0.3);
  stepAt(S, K.stand2 + 0.1);
  thrw(S, "p", DG.jab, "turn", { on: "head", mag: 0.1, still: true, aimY: 0.09 });
  you.cover.go(DG.his - 0.2, DG.his - 0.05, 0.3);
  thrw(S, "a", DG.his, "turn", { hand: "R", on: "head", mag: 0.26, lean: 0.06, aimY: -0.09 });
  you.stepAway(DG.his + 0.1, him.pos(), 0.1, 0.3);
  stepAt(S, DG.his + 0.36);
  you.cover.go(DG.his + 0.4, DG.his + 0.6, 0);
  // «الفكرة مش إنك تتحمّل وزنه»: in on you, the lean, and you carry it
  him.stepToward(at(DG.carry - 0.55), you.pos(), 0.14, 0.36);
  stepAt(S, DG.carry - 0.2);
  him.lean.go(at(DG.carry - 0.3), at(DG.carry + 0.1), 0.9);
  you.burden.go(at(DG.carry - 0.2), at(DG.carry + 0.2), 0.9);
  arm(S, DG.carry + 0.1, 0.08);
  W.spread.go(at(DG.carry - 0.3), at(DG.carry + 0.1), 1);
  him.lean.go(at(DG.off - 0.3), at(DG.off), 0.3);
  you.burden.go(at(DG.off - 0.3), at(DG.off), 0);
  // «ما تكون تحته»: off to his lead side
  const hp = him.pos();
  const yp = you.pos();
  const ang = Math.atan2(yp[1] - hp[1], yp[0] - hp[0]);
  const [x1, z1, f1] = round(hp, ang - 1.5, D_FACE + 0.35);
  you.moveTo(at(DG.off), 0.4, x1, z1, f1);
  stepAt(S, DG.off + 0.22);
  stepAt(S, DG.off + 0.4);
  // everything forward, down the line, onto nothing
  // fix round 1 (critic must_fix 2): a boxer's miss, not a dive. The lean stops near 45°: his weight
  // goes onto a bent front knee and the right comes down the old line, as in P1 and P3.
  him.lean.go(at(DG.drop - 0.3), at(DG.drop), 0.6);
  thrw(S, "a", DG.drop, "turn", { hand: "R", on: "air", mag: 0.3, lean: 0.2 });
  LANDS.push({ w: "G", t: DG.drop, at: ahead(him, at(DG.drop), 1.0) });
  W.spread.go(at(DG.drop - 0.3), at(DG.drop), 1.05);
  W.k.go(at(DG.drop - 0.3), at(DG.drop), 1);
  W.rim.go(at(DG.drop - 0.2), at(DG.drop), 1);
}

/* ------------------------------------------- H · the bag (TH–TA2) -- */
// «بس هاي الخطوة ما بتتعلّمها لحالك»: you alone with one bag. You hit it; it swings and comes back.
// You step off to its side: it does not turn to find you, it has nothing to put on you.
export const BAG: V2 = [-0.4, 0.3];
const BAG_GAP = 0.2 + 0.865;
export const WH: World = { id: "H", p: mkY(BAG[0] + BAG_GAP, BAG[1], PF), a: null, W: new Warp(), weight: null, place: "bag" };
export const BAG_HITS: [number, number][] = [];
export const DH = { side: K.learn - 0.05 };
{
  const S = WH;
  const you = S.p as HeavyActor;
  liveY(you);
  const hit = (T: number, amp: number, hand: "L" | "R" = "L") => {
    thrw(S, "p", T, "turn", { on: "bag", mag: amp, hand, lean: hand === "R" ? 0.1 : 0 });
    BAG_HITS.push([T, amp]);
  };
  hit(TH + 0.22, 0.07);
  hit(K.step3 + 0.12, 0.1, "R");
  // «ما بتتعلّمها»: a step to its side; it only hangs there
  const [x1, z1, f1] = round(BAG, -1.1, BAG_GAP + 0.05);
  you.moveTo(DH.side, 0.4, x1, z1, f1);
  stepAt(S, DH.side + 0.22);
  stepAt(S, DH.side + 0.4);
  hit(K.alone + 0.1, 0.06);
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

/* ------------------------------------------- A2 · the real thing (TA2–TP) -- */
// «بدّك واحد أثقل منك، يميل عليك فعلياً»: frame 0's gym again; he steps onto you and leans.
export const WA2: World = { id: "A2", p: mkY(0.75, 0.05, PF), a: mkH(-0.3, 0.05, AF), W: new Warp(), weight: wt(0.5, 0.7, 0.55), place: "gym" };
export const DA2 = { step: K.one2 + 0.05, arm: K.leans + 0.08 };
{
  const S = WA2;
  const { p: you, a: him } = S as { p: HeavyActor; a: HeavyActor };
  liveY(you);
  liveH(him);
  const W = S.weight!;
  you.cover.go(-1, -0.9, 0.4);
  him.stepToward(DA2.step, you.pos(), 0.18, 0.4);
  stepAt(S, DA2.step + 0.4);
  you.stepAway(DA2.step + 0.2, him.pos(), 0.12, 0.34);
  stepAt(S, DA2.step + 0.5);
  him.lean.go(DA2.arm - 0.3, DA2.arm, 1);
  arm(S, DA2.arm, 0.14);
  you.burden.go(DA2.arm, DA2.arm + 0.4, 1);
  W.spread.go(DA2.arm - 0.3, DA2.arm + 0.2, 1);
  W.k.go(DA2.arm - 0.3, DA2.arm + 0.2, 0.95);
}

/* ------------------------------------------- P · the app (TP–TJ) -- */
// «على Sparr بتشوف اللاعبين القريبين منك عالخريطة»: the real map, its pins pulsing on the words;
// «وكل واحد على بروفايله مستواه»: the real profile slides up and its chips (discipline, weight,
// years) are ringed on «مستواه».
export const PHONE = {
  in: K.sparr + 0.42,
  pins: [K.players, K.near, K.map] as [number, number, number],
  profile: K.andEach - 0.05,
  level: K.level,
  out: TJ - 0.02,
};

/* ------------------------------------------- J · the end (TJ–END) -- */
// Frame 0 answered: the same gym and nearly the same lens. «وبالحصة الجاي، لما يميل عليك...»: you
// stand in front and he leans, his weight over your feet. «اطلع لجنب»: you step off; he drops it
// forward and it lands on empty mats; your right lands from his side.
export const CJ: V2 = [-0.3, 0.05];
export const WJ: World = { id: "J", p: mkY(CJ[0] + D_LEAN + 0.26, CJ[1], PF), a: mkH(CJ[0], CJ[1], AF), W: new Warp(), weight: wt(0.6, 0.7, 0.3), place: "gym" };
export const DJ = {
  mark: K.download,
  markOut: K.download + 0.82,
  lean: K.leans2 - 0.2,
  off: K.out2 - 0.08,
  drop: K.side3 + 0.12,
  hook: K.side3 + 0.7,
  endIn: K.voEnd + 1.0,
  tagline: K.voEnd + 1.3,
};
{
  const S = WJ;
  const { p: you, a: him } = S as { p: HeavyActor; a: HeavyActor };
  liveY(you);
  liveH(him);
  const W = S.weight!;
  you.cover.go(-1, -0.9, 0.35);
  him.lean.go(-1, -0.9, 0.3);
  him.stepToward(K.next, you.pos(), 0.1, 0.4);
  stepAt(S, K.next + 0.4);
  // «لما يميل عليك...»
  him.lean.go(DJ.lean, DJ.lean + 0.45, 1);
  arm(S, DJ.lean + 0.45, 0.1);
  you.burden.go(DJ.lean + 0.2, DJ.lean + 0.6, 0.8);
  W.spread.go(DJ.lean, DJ.lean + 0.5, 1);
  W.k.go(DJ.lean, DJ.lean + 0.5, 0.95);
  // «اطلع لجنب»
  you.burden.go(DJ.off - 0.2, DJ.off, 0);
  him.lean.go(DJ.off - 0.15, DJ.off + 0.1, 0.6);
  const hp = him.pos();
  const [x1, z1, f1] = round(hp, -1.35, D_FACE + 0.15);
  you.moveTo(DJ.off, 0.4, x1, z1, f1);
  stepAt(S, DJ.off + 0.22);
  stepAt(S, DJ.off + 0.4);
  him.lean.go(DJ.drop - 0.3, DJ.drop, 1);
  thrw(S, "a", DJ.drop, "turn", { hand: "R", on: "air", mag: 0.28, lean: 0.22 });
  LANDS.push({ w: "J", t: DJ.drop, at: ahead(him, DJ.drop, 1.0) });
  W.spread.go(DJ.drop - 0.3, DJ.drop, 1.05);
  W.rim.go(DJ.drop - 0.2, DJ.drop, 0.9);
  thrw(S, "p", DJ.hook, "turn", { hand: "R", on: "head", mag: 0.2, aimY: 0.14, lean: 0.2 });
  him.lean.go(DJ.drop + 0.35, DJ.drop + 0.7, 0.2);
}

/* ------------------------------------------------------------- casting -- */
const WP: World = { id: "P", p: null, a: null, W: new Warp(), weight: null, place: "map" };
const WORLDS: Record<WorldId, World> = { A: WA, D: WD, P1: WP1, P2: WP2, P3: WP3, F: WF, G: WG, H: WH, A2: WA2, P: WP, J: WJ };
export const sceneOf = (w: WorldId): World => WORLDS[w];
export const menOf = (w: WorldId): HeavyActor[] => {
  const c = sceneOf(w);
  return [c.p, c.a].filter(Boolean) as HeavyActor[];
};

/** his weight on the floor at real second t (actor second inside), or null */
export const weightAt = (w: WorldId, t: number) => {
  const S = WORLDS[w];
  if (!S.weight || !S.a) return null;
  const aT = S.W.at(t);
  const o = S.a.at(aT, 1.7);
  const T = S.weight;
  let pulse = 0;
  for (const p of T.pulses) {
    const d = aT - S.W.at(p);
    if (d > -0.05 && d < 0.9) pulse = Math.max(pulse, Math.exp(-Math.max(0, d) / 0.3) * Math.min(1, (d + 0.05) / 0.08));
  }
  // a shot thrown is the weight coming forward: it reaches its full length with the punch
  return {
    x: o.pos[0],
    z: o.pos[1],
    facing: o.facing,
    spread: Math.min(1.12, T.spread.at(aT) + 0.25 * pulse),
    k: Math.min(1, T.k.at(aT) + 0.25 * pulse),
    rim: T.rim.at(aT),
    s: BIG.s,
  };
};

/* ------------------------------------------------- the things on screen -- */

export const POINTS: { at: number; title: string }[] = [
  { at: K.first, title: "لا توقف قدّامه" },
  { at: K.second, title: "خلّيه يلفّ" },
  { at: K.third, title: "اشتغل واطلع" },
];

export const U = {
  hookOut: K.lean - 0.1,
  boxes: K.three,
  trackerOut: TF - 0.25,
  sendIn: DP1.sendIn,
  sendOut: DP1.sendOut,
  sparr: K.sparr,
  phone: PHONE,
  mark2: DJ.mark,
  mark2Out: DJ.markOut,
  endIn: DJ.endIn,
  tagline: DJ.tagline,
  end: END_SECONDS,
};

/** the cover: frame 0's lean at its heaviest («بميل عليك بوزنه»), the weight over your feet */
export const COVER_T = K.weight + 0.5;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, HeavyActor, number, number][] = [];
export const PAIRS: [string, HeavyActor, HeavyActor, number, number, number][] = [];
const spanOf = (id: WorldId): [number, number] => {
  const i = CUTS.findIndex(([, w]) => w === id);
  return [CUTS[i][0], CUTS[i + 1]?.[0] ?? END_SECONDS];
};
for (const id of Object.keys(WORLDS) as WorldId[]) {
  const S = WORLDS[id];
  const [t0, t1] = spanOf(id);
  if (S.p) BOUNDED.push([id + "p", S.p, S.W.at(t0), S.W.at(t1)]);
  if (S.a) BOUNDED.push([id + "a", S.a, S.W.at(t0), S.W.at(t1)]);
  if (S.p && S.a) PAIRS.push([id, S.p, S.a, S.W.at(t0), S.W.at(t1), 0.62]);
}
export const spans = spanOf;
export const T_ = { TD, TP1, TP2, TP3, TF, TG, TH, TA2, TP, TJ };
void ssr;
void body;
void STANCE;
