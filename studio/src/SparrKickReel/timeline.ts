import { STANCE, type StanceSpec } from "../SparrFiveReel/actor";
import { OUT, type StraightOpts } from "./actor";
import { KickActor, thighAim, type KickOpts } from "./kick";

/**
 * SparrKickReel — «ملاكمة ولا كيك بوكسينغ؟» (a boxer in front of a man who kicks). Built 2026-12-07 by
 * the engine on the ElevenLabs take in work/2026-12-07-reel-boxer-meets-kickboxer/vo48.wav (98.56 s,
 * 229 words). Every onset below is from aligned.json. NO MUSIC.
 *
 * World: ring centred on the origin, ropes at |x|,|z| = 2.6. The BOXER («هداك الملاكم», bone body,
 * red gloves) is on +x facing -x; the other man is on -x facing +x: a boxer (grey) on the boxing
 * floor, the KICKER (steel blue, shin guards) on the mats. Camera az 0 = on +z: profile, and the
 * kicker's kicking leg is the near one.
 *
 * The device is the ARC his shin travels (index.tsx samples it off the rig) and the thing never
 * shown before is the FLOOR: `floorAt(t)` says how much of the ring is boxing canvas and how much
 * is kickboxing mats; it turns over tile by tile while the boxer's stance stays where it is.
 *
 * Distances are real (scripts/_kick_probe.ts): a straight that lands touches the face, a kick that
 * lands lays the shin on the thigh, and the kick reaches about 20 cm further than the hand.
 */

export const FPS = 30;
export const END_SECONDS = 101.0;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2;
export const AF = PI / 2;

/* ------------------------------------------------------------ the words -- */
export const K = {
  boxing: 0, // «ملاكمة»
  or: 0.64, // «ولا»
  kickW: 1.12, // «كيك»
  kickboxing: 1.36, // «بوكسينغ؟»
  know: 2.24, // «بتعرف»
  theBoxer: 2.8, // «الملاكم»
  who: 3.44, // «اللي»
  inGym: 4.16, // «بالجيم»
  onHim: 4.84, // «عليه؟»
  putHim: 5.48, // «حطّه»
  inFront: 5.8, // «قدّام»
  player: 6.24, // «لاعب»
  kicker: 6.52, // «كيك.»
  firstAs: 7.12, // «أول»
  nears: 7.48, // «يقرّب،»
  leg: 8.2, // «رِجل»
  thigh: 8.72, // «فخذه.»
  nears2: 9.32, // «بقرّب»
  again: 9.8, // «كمان...»
  same: 10.56, // «نفس»
  sameLeg: 10.8, // «الرِجل،»
  same2: 11.56, // «نفس»
  samePlace: 11.76, // «المكان.»
  after: 12.52, // «وبعد»
  round: 12.84, // «جولة،»
  standing: 13.52, // «واقف»
  oneLeg: 14.19, // «رِجل»
  one: 14.56, // «وحدة.»
  why: 15.2, // «ليش؟»
  not: 15.76, // «مش»
  weak: 15.92, // «ضعيف.»
  but: 16.68, // «بس»
  stands: 16.96, // «واقف»
  stance: 17.32, // «وقفة»
  boxerW: 17.6, // «ملاكم،»
  facing: 18.36, // «قدّام»
  someone: 18.8, // «واحد»
  hisLegs: 19.28, // «رِجليه»
  strike: 19.76, // «بتضرب.»
  send: 20.4, // «ابعثها»
  partner: 20.8, // «لشريكك»
  sparring: 21.28, // «بالسبارينغ.»
  because: 22.04, // «لأنه»
  three: 22.64, // «ثلاث»
  things: 22.92, // «شغلات»
  change: 23.28, // «بتتغيّر»
  when: 23.84, // «لما»
  theLeg: 24.04, // «الرِجل»
  reaches: 24.4, // «توصلك،»
  third0: 25.24, // «والثالثة»
  is: 26, // «هي»
  most: 26.24, // «الأهمّ.»
  first: 26.92, // «أولاً:»
  stanceW: 27.68, // «الوقفة.»
  inBoxing: 28.36, // «بالملاكمة»
  youStand: 29.12, // «بتوقف»
  side: 29.68, // «جنب،»
  weight: 30.16, // «ووزنك»
  yourLeg: 30.8, // «رِجلك»
  lead: 31.12, // «الأمامية.»
  inKick: 32.04, // «بالكيك،»
  this: 32.72, // «هاي»
  thisLeg: 32.92, // «الرِجل»
  firstThing: 33.36, // «أول»
  getsHit: 33.92, // «بتنضرب،»
  andNot: 34.64, // «وما»
  can: 34.88, // «بتقدر»
  lift: 35.2, // «ترفعها.»
  soThat: 35.92, // «عشان»
  kickPlayer: 36.64, // «لاعب»
  stands2: 37.28, // «بوقف»
  wider: 37.76, // «أعرض،»
  hisLead: 38.36, // «ورِجله»
  leadW: 38.75, // «الأمامية»
  light: 39.32, // «خفيفة.»
  ok: 40.08, // «طيب،»
  if: 40.48, // «إذا»
  hisLeg: 40.67, // «رِجله»
  reach2: 40.93, // «بتوصل»
  farther: 41.44, // «أبعد»
  yourHand: 41.96, // «إيدك...»
  where: 42.6, // «وين»
  youStand2: 42.8, // «بتوقف»
  you: 43.2, // «إنت؟»
  second: 43.84, // «ثانياً:»
  distanceW: 44.56, // «المسافة.»
  boxer2: 45.4, // «الملاكم»
  likes: 46, // «بحِبّ»
  toStand: 46.28, // «يوقف»
  outside: 46.76, // «برّا»
  jab: 47.08, // «جاب»
  opp: 47.28, // «خصمه»
  span: 47.6, // «بشبر.»
  but2: 48.28, // «بس»
  thisIs: 48.48, // «هاي»
  exactly: 48.64, // «بالضبط»
  distLeg: 49.2, // «مسافة»
  legW: 49.64, // «الرِجل.»
  facing2: 50.32, // «قدّام»
  player2: 50.72, // «لاعب»
  kick2: 51.04, // «كيك،»
  either: 51.6, // «يا»
  far: 51.76, // «بعيد»
  much: 52.08, // «كثير،»
  or2: 52.72, // «يا»
  inside: 52.88, // «جوّا»
  onHim2: 53.24, // «عليه.»
  middle: 53.68, // «النُّصّ...»
  thisP: 54.44, // «هاد»
  playground: 54.72, // «ملعب»
  ofLeg: 55, // «الرِجل.»
  third: 55.76, // «ثالثاً،»
  andIt: 56.44, // «وهي»
  most2: 56.72, // «الأهمّ:»
  head: 57.44, // «الراس.»
  boxer3: 58.24, // «الملاكم»
  ducks: 58.84, // «بوطّي»
  hisHead: 59.2, // «راسه»
  comesUp: 59.6, // «وبطلع»
  under: 60.24, // «تحت»
  punch: 60.48, // «الضربة.»
  inKick2: 61.2, // «بالكيك،»
  when2: 61.8, // «لما»
  youDuck: 62.12, // «توطّي،»
  lower: 62.68, // «بتنزّل»
  yourHead: 63.33, // «راسك»
  onto: 63.6, // «على»
  level: 63.8, // «مستوى»
  ofLeg2: 64.12, // «الرِجل.»
  soThat2: 64.72, // «عشان»
  hands: 65.24, // «الإيدين»
  there: 65.64, // «هناك»
  higher: 66.04, // «أعلى،»
  andHead: 66.64, // «والراس»
  no: 67.04, // «ما»
  drops: 67.15, // «بِنزل.»
  look: 67.84, // «وشوف»
  vitali: 68.12, // «فيتالي»
  klitschko: 68.48, // «كليتشكو.»
  before: 69.12, // «قبل»
  turnsPro: 69.52, // «يحترف»
  boxingW: 69.88, // «ملاكمة،»
  took: 70.72, // «أخذ»
  four: 71.04, // «أربع»
  titles: 71.28, // «بطولات»
  pros: 71.68, // «محترفين»
  inKb: 72.24, // «بالكيك»
  kb: 72.56, // «بوكسينغ.»
  then: 73.24, // «وبعدها»
  became: 73.84, // «صار»
  champ: 74.12, // «بَطل»
  world: 74.48, // «العالم»
  heavy0: 74.88, // «بالوزن»
  heavy: 75.24, // «الثقيل،»
  fortyFive0: 75.84, // «بخمسة»
  forty: 76.28, // «وأربعين»
  wins: 76.72, // «فوز.»
  but3: 77.36, // «بس»
  think: 77.68, // «تفكّر»
  one2: 78.32, // «وحدة»
  better: 78.52, // «أحسن»
  other: 78.96, // «الثانية.»
  if2: 79.56, // «إذا»
  play: 79.76, // «بتلعب»
  boxOnly: 80.12, // «ملاكمة»
  only: 80.76, // «بس،»
  firstLeg: 81.16, // «أول»
  leg2: 81.47, // «رِجل»
  yourThigh: 81.92, // «فخذك»
  will: 82.32, // «رح»
  teach: 82.52, // «تفهّمك.»
  andIf: 83.16, // «وإذا»
  kickOnly: 83.84, // «كيك»
  only2: 84.08, // «بس،»
  firstBoxer0: 84.56, // «أول»
  firstBoxer: 84.88, // «ملاكم»
  teach2: 85.48, // «يعلّمك»
  what: 85.92, // «شو»
  means: 86.08, // «يعني»
  handsW: 86.36, // «إيدين.»
  andPartner: 87.08, // «وشريك»
  sport: 87.56, // «الرياضة»
  otherSport: 87.96, // «الثانية،»
  mostly: 88.8, // «غالباً»
  notIn: 89.28, // «مش»
  same3: 89.52, // «بنفس»
  yourGym: 89.8, // «جيمك.»
  onSparr: 90.48, // «على»
  sparr: 90.64, // «Sparr»
  each: 91.2, // «كل»
  fighter: 91.52, // «لاعب»
  profile: 91.92, // «بروفايله»
  hisSport: 92.4, // «رياضته،»
  youSee: 93.04, // «فبتشوف»
  who2: 93.52, // «مين»
  near: 93.72, // «قريب»
  you2: 94.16, // «منك»
  andWhat: 94.48, // «وشو»
  plays: 94.76, // «بلعب.»
  download: 95.36, // «نزّل»
  sparr2: 95.76, // «Sparr.»
  tryIt: 96.36, // «وجرّبوا»
  roundW: 96.72, // «جولة»
  oneR: 97.04, // «وحدة...»
  withLegs: 97.76, // «بالرِجلين.»
  voEnd: 98.56,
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

export type WorldId = "A" | "Z" | "C" | "D" | "S1" | "S2" | "T1" | "T2" | "U1" | "U2" | "F" | "G" | "H" | "P" | "J";
const TC = K.putHim - 0.08;
const TD = K.why - 0.07;
const TS1 = K.first - 0.07;
const TS2 = K.inKick - 0.07;
const TT1 = K.second - 0.07;
const TT2 = K.but2 - 0.08;
const TU1 = K.third - 0.07;
const TU2 = K.inKick2 - 0.07;
const TF = K.look - 0.07;
const TG = K.but3 - 0.07;
const TH = K.andPartner - 0.08;
const TP = K.onSparr - 0.1;
const TJ = K.download - 0.08;
/** the split frame of the hook ends here: «بتعرف» */
export const SPLIT_END = K.know - 0.07;
export const CUTS: [number, WorldId][] = [
  [0, "A"],
  [TC, "C"],
  [TD, "D"],
  [TS1, "S1"],
  [TS2, "S2"],
  [TT1, "T1"],
  [TT2, "T2"],
  [TU1, "U1"],
  [TU2, "U2"],
  [TF, "F"],
  [TG, "G"],
  [TH, "H"],
  [TP, "P"],
  [TJ, "J"],
];
/** every boundary is a hard cut: the man stays, the floor and the other man change */
export const SOFT_CUTS: number[] = CUTS.map(([t]) => t);
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "A";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

type V2 = [number, number];
/** how a boxer stands: side-on, narrow, the weight on the lead leg */
export const BOXER: StanceSpec = { lat: 0.28, st: 0.42, crouch: 0.085, weight: 0.58, blade: 0.32, bounce: 0.006 };
/** how a kicker stands: squarer and wider, upright, the weight back, the lead foot light */
export const KICKER: StanceSpec = { lat: 0.46, st: 0.28, crouch: 0.055, weight: 0.4, blade: 0.06, bounce: 0.01 };
/** boxer to boxer: the shoulder-turned straight meets the face */
export const D_JAB = 0.95;
/** the boxer's straight on the kicker's face (he stands more upright and further back on his feet) */
export const D_JAB_K = 0.88;
/** «برّا جاب خصمه بشبر»: a hand's width outside the jab, which is where the shin lands */
export const D_KICK = D_JAB + 0.2;
/** far out: the kick ends in the air */
export const D_FAR = D_KICK + 0.42;
/** inside on him: the square straight and the body straight land */
export const D_IN = 0.72;
/** the proof: his kicks land and his straights meet a guard from the same spot */
export const D_PROOF = 1.13;

/** see pairK */
const KZ = 0.11;
const mk = (x: number, z: number, f: number, s: StanceSpec, kicker = false) => {
  const a = new KickActor(x, z, f, s);
  if (kicker) a.light.go(-1, -0.9, 1);
  return a;
};
const pairB = (d: number, z = 0, cx = 0) => {
  const p = mk(cx + d / 2, z, PF, BOXER);
  const a = mk(cx - d / 2, z, AF, BOXER);
  a.phase = 1.4;
  return { p, a, kind: "boxer" as const };
};
const pairK = (d: number, z = 0, cx = 0) => {
  const p = mk(cx + d / 2, z, PF, BOXER);
  // his head sits 11 cm to his right of a boxer's on this rig (the squarer stance): he stands that much across
  const a = mk(cx - d / 2, z - KZ, AF, KICKER, true);
  a.phase = 1.4;
  return { p, a, kind: "kicker" as const };
};
const live = (x: KickActor, t0: number, t1: number, bounce = 0.014, heels = 0.6, sway = 1) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, sway);
};
const liveB = (x: KickActor) => live(x, -1, -0.9, 0.01, 0.35);
const liveK = (x: KickActor) => live(x, -1, -0.9, 0.02, 0.5, 0.8);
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
 */
export type Hit = { w: WorldId; t: number; by: "p" | "a"; hand: "L" | "R"; on: "head" | "air" | "glove" | "bag" | "parry" | "body"; mag: number; mode: "square" | "turn" | "low"; trail?: boolean; slow?: number };
export const HITS: Hit[] = [];
/**
 * Every kick, in REAL seconds. thigh = the shin on the lead thigh; air = it finds nothing;
 * head = on the lowered head; guard = on the raised arms; check = shin on a lifted shin.
 */
export type KickHit = { w: WorldId; t: number; by: "p" | "a"; on: "thigh" | "air" | "head" | "guard" | "check"; mag: number; slow: number; target: [number, number, number] };
export const KICKS: KickHit[] = [];
/** ordinary steps, for the sound of feet: real second */
export const STEPS: { w: WorldId; t: number }[] = [];

export type Floor = { k: number; from: 1 | -1; split: number };
type World = { id: WorldId; p: KickActor | null; a: KickActor | null; W: Warp; kind: "boxer" | "kicker" | "none"; floor: (t: number) => Floor };
type ThrowOpts = StraightOpts & { mag?: number; on?: Hit["on"]; hand?: "L" | "R"; trail?: boolean };
/** `by` throws a straight that is fully out at real second `land` */
const thrw = (S: World, by: "p" | "a", land: number, mode: "square" | "turn", o: ThrowOpts = {}) => {
  const from = (by === "p" ? S.p : S.a) as KickActor;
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
  const from = (by === "p" ? S.p : S.a) as KickActor;
  const to = (by === "p" ? S.a : S.p) as KickActor;
  const aL = S.W.at(land);
  from.lowStraight(aL - 0.19 * slow, hand, 1.1, slow);
  const d = unit(from.pos(), to.pos());
  to.push(aL, d[0], d[1], mag * 0.6, 0.6);
  to.fold.go(aL, aL + 0.16, Math.min(0.55, mag * 3.2));
  to.fold.go(aL + 0.35, aL + 0.8, 0);
  HITS.push({ w: S.id, t: land, by, hand, on: "body", mag, mode: "low", slow });
  return aL;
};
type KOpts = KickOpts & { on?: KickHit["on"]; mag?: number; target?: [number, number, number]; aim?: [number, number, number] };
/** `by` throws the rear-leg round kick that lands at real second `land` */
const kik = (S: World, by: "p" | "a", land: number, o: KOpts = {}) => {
  const from = (by === "p" ? S.p : S.a) as KickActor;
  const to = (by === "p" ? S.a : S.p) as KickActor;
  const aL = S.W.at(land);
  const on = o.on ?? "thigh";
  const mag = o.mag ?? 0.8;
  const [y, front, inside] = o.aim ?? AIM_THIGH;
  const target = o.target ?? thighAim(to.at(aL), from.pos(), y, front, inside);
  from.kick(aL, target, { slow: o.slow, hold: o.hold, high: o.high, wide: o.wide, step: o.step ?? 0.4 });
  if (on === "thigh") to.legHit(aL, mag);
  KICKS.push({ w: S.id, t: land, by, on, mag, slow: o.slow ?? 1, target });
  return aL;
};
/** [ankle height, in front of the thigh, inside it]: tuned on the rig (scripts/_kick_probe.ts) */
export const AIM_THIGH: [number, number, number] = [0.62, -0.06, -0.24];
const stepAt = (S: World, t: number) => STEPS.push({ w: S.id, t });
const canvas = (): Floor => ({ k: 0, from: 1, split: 0 });
const mats = (): Floor => ({ k: 1, from: -1, split: 0 });
const ssr = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
/** the floor turns over to mats from his side, between a and b */
const toMats = (a: number, b: number) => (t: number): Floor => ({ k: ssr(a, b, t), from: -1, split: 0 });
/** and back to canvas from the boxer's side */
const toCanvas = (a: number, b: number) => (t: number): Floor => ({ k: 1 - ssr(a, b, t), from: 1, split: 0 });
const FLIP = 0.95;

/* ------------------------------------------- A · the hook, above the line (0–TC) -- */
// The boxing floor. Frame 0: the boxer's jab is in the air; it lands two frames later. From «بتعرف»
// the frame is whole and he walks his partner back: nobody in the gym can do anything with him.
export const WA: World = { id: "A", ...pairB(D_JAB, 0, 0.25), W: new Warp(), floor: canvas };
export const DA = { land0: 0.07 };
{
  const S = WA;
  const { p: hero, a: mate } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveB(mate);
  mate.pull(DA.land0 - 0.12, 0.14);
  thrw(S, "p", DA.land0, "turn", { on: "head", mag: 0.1 });
  thrw(S, "p", 0.62, "turn", { hand: "R", on: "head", mag: 0.15, lean: 0.06 });
  thrw(S, "a", 1.32, "turn", { on: "parry" });
  hero.parry(1.25, "R", 1);
  thrw(S, "p", 1.72, "turn", { on: "head", mag: 0.08 });
  // «بتعرف هداك الملاكم اللي ما حدا بالجيم بقدر عليه؟»
  thrw(S, "p", K.know + 0.3, "turn", { on: "head", mag: 0.09 });
  thrw(S, "p", K.theBoxer + 0.12, "turn", { hand: "R", on: "head", mag: 0.17, lean: 0.06 });
  mate.stepAway(K.theBoxer + 0.3, hero.pos(), 0.3, 0.4);
  stepAt(S, K.theBoxer + 0.55);
  hero.stepToward(K.who - 0.05, mate.pos(), 0.3, 0.36);
  stepAt(S, K.who + 0.2);
  mate.cover.go(K.who, K.who + 0.25, 0.5);
  thrw(S, "p", K.inGym - 0.1, "turn", { on: "head", mag: 0.08 });
  mate.cover.go(K.inGym + 0.05, K.inGym + 0.2, 0);
  thrw(S, "a", K.inGym + 0.42, "turn", { on: "air" });
  hero.slip(K.inGym + 0.15, 1, 0.15);
  thrw(S, "p", K.onHim + 0.1, "turn", { hand: "R", on: "head", mag: 0.22, lean: 0.08 });
  mate.stepAway(K.onHim + 0.3, hero.pos(), 0.25, 0.4);
}

/* ------------------------------------------- Z · the hook, under the line (0–SPLIT_END) -- */
// The mats, close on the legs: the kicker's shin lands on the boxer's lead thigh inside the first
// half second, and again on «كيك بوكسينغ؟».
export const WZ: World = { id: "Z", ...pairK(D_KICK), W: new Warp(), floor: mats };
export const DZ = { land0: 0.37, land1: K.kickboxing + 0.22 };
{
  const S = WZ;
  const { p: hero, a: rival } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveK(rival);
  kik(S, "a", DZ.land0, { mag: 0.9 });
  kik(S, "a", DZ.land1, { mag: 1 });
}

/* ----------------------------------- C · put him in front of a kicker (TC–TD) -- */
// The canvas turns over into mats from the kicker's side. The boxer comes forward the way he always
// does: a shin on the thigh. Again: the same leg, the same place (slowed). A round later he stands
// on one leg.
const C_SLOW: [number, number] = [K.same - 0.06, K.samePlace + 0.55];
export const WC: World = { id: "C", p: mk(0.85, 0, PF, BOXER), a: mk(-0.75, -KZ, AF, KICKER, true), W: new Warp([[C_SLOW[0], C_SLOW[1], 0.3]]), kind: "kicker", floor: toMats(K.putHim + 0.02, K.kicker + 0.25) };
export const DC = { k1: K.leg + 0.22, k2: K.sameLeg + 0.25, k3: K.round + 0.32, mark: K.samePlace, limp: K.round + 0.4 };
{
  const S = WC;
  const { p: hero, a: rival } = S as { p: KickActor; a: KickActor };
  const at = (T: number) => S.W.at(T);
  (S.a as KickActor).phase = 1.4;
  liveB(hero);
  liveK(rival);
  // «أول ما يقرّب»: two steps in, to where his own jab would start
  hero.stepToward(at(K.firstAs + 0.05), rival.pos(), 0.25, 0.3);
  stepAt(S, K.firstAs + 0.3);
  hero.stepToward(at(K.firstAs + 0.4), rival.pos(), 1.6 - D_KICK - 0.25, 0.3);
  stepAt(S, K.firstAs + 0.68);
  kik(S, "a", DC.k1, { mag: 0.85 });
  hero.stepAway(at(DC.k1 + 0.22), rival.pos(), 0.14, 0.34);
  stepAt(S, DC.k1 + 0.5);
  // «بقرّب كمان...»: in again, and his jab is a hand short
  hero.stepToward(at(K.nears2 + 0.1), rival.pos(), 0.14, 0.32);
  stepAt(S, K.nears2 + 0.38);
  thrw(S, "p", K.again + 0.25, "turn", { on: "air" });
  // «نفس الرِجل، نفس المكان» (slowed)
  kik(S, "a", DC.k2, { mag: 1 });
  // «وبعد جولة»: once more, and the leg stops carrying him
  kik(S, "a", DC.k3, { mag: 1 });
  hero.limp.go(at(DC.k3 + 0.05), at(DC.k3 + 0.45), 1);
  hero.stepAway(at(DC.k3 + 0.3), rival.pos(), 0.1, 0.45);
  stepAt(S, DC.k3 + 0.7);
}

/* ------------------------------------ D · the turn, and three things (TD–TS1) -- */
// «ليش؟»: the house goes down to one lamp and the lens goes up. He is not weak: he stands a boxer's
// stance (his two footprints light up, narrow, in line). «قدّام واحد رِجليه بتضرب»: the arc is drawn
// from the kicker to that thigh, and the shin travels it. The send line. Then the three boxes.
export const WD: World = { id: "D", ...pairK(D_KICK), W: new Warp(), floor: mats };
export const DD = {
  turn: K.why,
  prints: K.stands - 0.1,
  arc: K.facing,
  k1: K.strike + 0.18,
  sendIn: K.send - 0.05,
  sendOut: K.because - 0.12,
  boxes: K.three,
  arc2: K.when - 0.1,
  k2: K.reaches + 0.2,
  third: K.third0,
};
{
  const S = WD;
  const { p: hero, a: rival } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveK(rival);
  // «مش ضعيف»: his hands are what they always were
  thrw(S, "p", K.weak + 0.1, "turn", { on: "air" });
  thrw(S, "p", K.weak + 0.42, "turn", { hand: "R", on: "air" });
  kik(S, "a", DD.k1, { mag: 0.85 });
  rival.feint(K.three + 0.1, 1);
  kik(S, "a", DD.k2, { mag: 0.85 });
  hero.stepAway(DD.k2 + 0.25, rival.pos(), 0.08, 0.3);
  hero.stepToward(K.third0 + 0.3, rival.pos(), 0.08, 0.3);
}

/* ------------------------------- S1 · first, the stance: on the boxing floor (TS1–TS2) -- */
// The mats turn back into canvas under him. Side-on, the weight on the lead leg: a disc under that
// foot fills. Here it is right: his jab and his right land.
export const WS1: World = { id: "S1", ...pairB(D_JAB), W: new Warp(), floor: toCanvas(TS1 + 0.08, TS1 + 0.08 + FLIP) };
export const DS1 = { prints: K.youStand - 0.1, weight: K.weight - 0.05 };
{
  const S = WS1;
  const { p: hero, a: mate } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveB(mate);
  thrw(S, "a", K.stanceW + 0.25, "turn", { on: "parry" });
  hero.parry(K.stanceW + 0.18, "R", 1);
  thrw(S, "p", K.youStand + 0.2, "turn", { on: "head", mag: 0.09 });
  thrw(S, "p", K.weight + 0.3, "turn", { on: "head", mag: 0.08 });
  thrw(S, "p", K.lead + 0.25, "turn", { hand: "R", on: "head", mag: 0.16, lean: 0.06 });
}

/* ---------------------------------- S2 · the stance: on the mats (TS2–TT1) -- */
// The same stance, and the floor turns over. That lead leg is where the arc ends, and with his
// weight on it he cannot lift it in time. The kicker's own feet: wider, the lead one light (it comes
// up to check with no effort). Then the two reaches on the floor: his leg's, and your hand's.
export const WS2: World = { id: "S2", ...pairK(D_KICK), W: new Warp(), floor: toMats(TS2 + 0.05, TS2 + 0.05 + FLIP) };
export const DS2 = {
  arc: K.thisLeg - 0.2,
  k1: K.getsHit + 0.2,
  k2: K.lift + 0.3,
  hisFeet: K.stands2,
  lightUp: K.leadW + 0.25,
  legRing: K.hisLeg - 0.05,
  handRing: K.farther - 0.05,
  shortJab: K.yourHand + 0.2,
  you: K.where,
};
{
  const S = WS2;
  const { p: hero, a: rival } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveK(rival);
  kik(S, "a", DS2.k1, { mag: 0.85 });
  // «وما بتقدر ترفعها»: it starts to come up, late, and the shin is already there
  hero.check.go(DS2.k2 - 0.14, DS2.k2 - 0.01, 0.14);
  hero.check.go(DS2.k2 + 0.02, DS2.k2 + 0.2, 0);
  kik(S, "a", DS2.k2, { mag: 0.95 });
  // «ورِجله الأمامية خفيفة»: his comes up with nothing on it
  rival.check.go(DS2.lightUp, DS2.lightUp + 0.2, 0.9);
  rival.check.go(DS2.lightUp + 0.42, DS2.lightUp + 0.65, 0);
  // «إذا رِجله بتوصل أبعد من إيدك»: your jab from here ends a hand short
  thrw(S, "p", DS2.shortJab, "turn", { on: "air", hold: 0.14 });
}

/* ------------------------------- T1 · second, the distance: boxing (TT1–TT2) -- */
// A boxer's safe spot: a hand's width outside the other man's jab. His jab ends in front of the face.
export const WT1: World = { id: "T1", ...pairB(D_KICK), W: new Warp(), floor: toCanvas(TT1 + 0.08, TT1 + 0.08 + FLIP) };
export const DT1 = { shorts: [K.likes + 0.3, K.opp + 0.2] as [number, number], gap: K.outside };
{
  const S = WT1;
  const { p: hero, a: mate } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveB(mate);
  for (const T of DT1.shorts) thrw(S, "a", T, "turn", { on: "air", hold: 0.16 });
}

/* --------------------------------- T2 · the distance: on the mats (TT2–TU1) -- */
// The same spot, and it is exactly where the shin lands. Far out: the kick finds air. Inside on
// him: the leg has no room and the boxer's hands work. The band between is the leg's ground.
export const WT2: World = { id: "T2", ...pairK(D_KICK), W: new Warp(), floor: toMats(TT2 + 0.03, TT2 + 0.03 + FLIP * 0.9) };
export const DT2 = {
  arc: K.thisIs,
  k1: K.legW + 0.2,
  out: K.either - 0.08,
  whiff: K.much + 0.38,
  inn: K.or2 + 0.02,
  inAt: 0,
  band: K.middle + 0.05,
  back: K.thisP - 0.2,
  k3: K.ofLeg + 0.25,
};
{
  const S = WT2;
  const { p: hero, a: rival } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveK(rival);
  kik(S, "a", DT2.k1, { mag: 0.85 });
  // «يا بعيد كثير»: two steps out; the kick is thrown at where the thigh was
  const was = thighAim(hero.at(DT2.out), rival.pos(), ...AIM_THIGH);
  hero.stepAway(DT2.out, rival.pos(), 0.22, 0.26);
  stepAt(S, DT2.out + 0.22);
  hero.stepAway(DT2.out + 0.28, rival.pos(), D_FAR - D_KICK - 0.22, 0.26);
  stepAt(S, DT2.out + 0.5);
  kik(S, "a", DT2.whiff, { on: "air", target: was, hold: 0.08 });
  // «يا جوّا عليه»: all the way in
  hero.stepToward(DT2.inn, rival.pos(), 0.4, 0.26);
  stepAt(S, DT2.inn + 0.22);
  hero.stepToward(DT2.inn + 0.27, rival.pos(), D_FAR - D_IN - 0.4, 0.26);
  stepAt(S, DT2.inn + 0.5);
  DT2.inAt = DT2.inn + 0.53;
  rival.cover.go(DT2.inAt - 0.1, DT2.inAt + 0.1, 0.5);
  thrw(S, "p", DT2.inAt + 0.2, "square", { on: "head", mag: 0.08, lean: 0.12 });
  body(S, "p", DT2.inAt + 0.52, "R", 0.12);
  rival.cover.go(DT2.back, DT2.back + 0.2, 0);
  // «النُّصّ... هاد ملعب الرِجل»: back out into the middle, and the shin is there again
  hero.stepAway(DT2.back, rival.pos(), D_KICK - D_IN, 0.4);
  stepAt(S, DT2.back + 0.25);
  stepAt(S, DT2.back + 0.4);
  kik(S, "a", DT2.k3, { mag: 0.9 });
}

/* --------------------------------- U1 · third, the head: boxing (TU1–TU2) -- */
// The boxer goes under the right hand and comes up from under it with his own.
export const WU1: World = { id: "U1", ...pairB(D_JAB), W: new Warp(), floor: toCanvas(TU1 + 0.08, TU1 + 0.08 + FLIP) };
export const DU1 = { right: K.hisHead + 0.2, up1: K.comesUp + 0.42, up2: K.punch + 0.1 };
{
  const S = WU1;
  const { p: hero, a: mate } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveB(mate);
  thrw(S, "p", K.andIt + 0.3, "turn", { on: "head", mag: 0.08 });
  thrw(S, "a", K.head + 0.2, "turn", { on: "parry" });
  hero.parry(K.head + 0.13, "R", 1);
  // «بوطّي راسه»: under the right hand
  hero.duck.go(DU1.right - 0.3, DU1.right - 0.08, 1);
  thrw(S, "a", DU1.right, "turn", { hand: "R", on: "air", hold: 0.1, lean: 0.06, aimY: 0.06 });
  hero.duck.go(DU1.right + 0.2, DU1.right + 0.45, 0);
  // «وبطلع من تحت الضربة»
  thrw(S, "p", DU1.up1, "turn", { hand: "R", on: "head", mag: 0.16, lean: -0.08 });
  thrw(S, "p", DU1.up2, "turn", { on: "head", mag: 0.1, lean: 0.14 });
}

/* ----------------------------------- U2 · the head: on the mats (TU2–TF) -- */
// The same duck, and now his head is where the leg travels: the arc ends on it (slowed). Then the
// kicker's way: the hands higher, the head up, and the same kick meets the guard.
const U_SLOW: [number, number] = [K.lower + 0.05, K.ofLeg2 + 0.5];
export const WU2: World = { id: "U2", ...pairK(D_KICK - 0.04), W: new Warp([[U_SLOW[0], U_SLOW[1], 0.25]]), floor: toMats(TU2 + 0.03, TU2 + 0.03 + FLIP * 0.8) };
export const DU2 = {
  duck: K.youDuck - 0.05,
  arc: K.lower + 0.1,
  head: K.ofLeg2 + 0.14, // the shin on the lowered head (slowed)
  /** where the ankle ends for that: beside his lowered head (measured with the probe) */
  headAim: [0.3, 1.3, 0.13] as [number, number, number],
  up: K.soThat2 + 0.1,
  guard: K.higher + 0.3,
  guardAim: [0.5, 1.5, 0.28] as [number, number, number],
  stays: K.andHead,
};
{
  const S = WU2;
  const { p: hero, a: rival } = S as { p: KickActor; a: KickActor };
  const at = (T: number) => S.W.at(T);
  liveB(hero);
  liveK(rival);
  // «لما توطّي»: a hand shown, and he does what a boxer does
  rival.feint(at(DU2.duck - 0.12), 1.2);
  hero.duck.go(at(DU2.duck), at(DU2.duck + 0.22), 1);
  const aH = kik(S, "a", DU2.head, { on: "head", mag: 1, target: DU2.headAim, high: 0.55, step: 0.3 });
  hero.push(aH, 0.25, -1, 0.16, 0.8);
  hero.duck.go(aH + 0.05, aH + 0.3, 0.35);
  hero.cover.go(aH + 0.05, aH + 0.3, 0.6);
  // «عشان هيك الإيدين هناك أعلى، والراس ما بِنزل»
  hero.duck.go(at(DU2.up), at(DU2.up + 0.3), 0);
  hero.cover.go(at(DU2.up), at(DU2.up + 0.3), 0);
  hero.shell.go(at(DU2.up + 0.1), at(DU2.up + 0.45), 1);
  kik(S, "a", DU2.guard, { on: "guard", mag: 0.6, target: DU2.guardAim, high: 1, step: 0.3 });
  hero.push(at(DU2.guard), 0.2, -1, 0.05, 0.5);
  rival.feint(at(DU2.stays + 0.35), 1.2);
}

/* --------------------------------------- F · Vitali Klitschko (TF–TG) -- */
// a = Klitschko (bone, black gloves; shin guards while the floor is mats), p = another man (grey),
// who is nobody and is never hurt: he stands in his guard and takes them on it. Four professional
// kickboxing titles first (the mats), then the floor turns over under the same man and he is the
// heavyweight champion of the world.
export const WF: World = { id: "F", p: mk(D_PROOF / 2, 0, PF, STANCE.neutral), a: mk(-D_PROOF / 2, 0, AF, STANCE.neutral), W: new Warp(), kind: "none", floor: (t) => ({ k: 1 - ssr(K.then - 0.02, K.then + 0.9, t), from: -1, split: 0 }) };
export const DF = {
  tag: K.vitali,
  tagOut: K.turnsPro,
  kicks: [K.before + 0.2, K.boxingW + 0.4, K.four + 0.5, K.inKb + 0.45] as number[],
  four: K.four,
  fourOut: K.then - 0.1,
  flip: K.then,
  padsOff: K.then + 0.42,
  wins: K.fortyFive0,
  winsTo: K.wins + 0.1,
  winsOut: TG - 0.12,
};
{
  const S = WF;
  const { p: other, a: vk } = S as { p: KickActor; a: KickActor };
  vk.phase = 1.4;
  live(other, -1, -0.9, 0.008, 0.3, 0.6);
  live(vk, -1, -0.9, 0.014, 0.5, 0.8);
  other.cover.go(-1, -0.9, 0.45);
  for (const T of DF.kicks) kik(S, "a", T, { mag: 0.35 });
  other.cover.go(K.then, K.then + 0.3, 0.85);
  const punches: [number, "L" | "R"][] = [[K.became + 0.1, "L"], [K.champ + 0.22, "R"], [K.heavy0 + 0.1, "L"], [K.heavy + 0.25, "R"], [K.fortyFive0 + 0.2, "L"], [K.forty + 0.25, "R"], [K.wins + 0.3, "L"]];
  for (const [T, hand] of punches) thrw(S, "a", T, "turn", { on: "glove", mag: hand === "R" ? 0.07 : 0.05, hand });
}

/* --------------------------------- G · neither is better (TG–TH) -- */
// One ring, two floors: canvas under the boxer, mats under the kicker, the seam between them. The
// first shin on the thigh teaches the one; the first boxer inside teaches the other what hands are.
const split = (): Floor => ({ k: 0, from: -1, split: 1 });
export const WG: World = { id: "G", ...pairK(D_KICK), W: new Warp(), floor: split };
export const DG = { k1: K.yourThigh + 0.15, inn: K.firstBoxer0 - 0.15, hands: [K.firstBoxer + 0.22, K.teach2 + 0.12, K.what + 0.12, K.handsW + 0.15] as number[] };
{
  const S = WG;
  const { p: hero, a: rival } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveK(rival);
  rival.feint(K.one2, 1);
  thrw(S, "p", K.other + 0.1, "turn", { on: "air" });
  kik(S, "a", DG.k1, { mag: 0.9 });
  // «أول ملاكم رح يعلّمك شو يعني إيدين»
  hero.stepToward(DG.inn, rival.pos(), D_KICK - D_JAB_K, 0.36);
  stepAt(S, DG.inn + 0.22);
  stepAt(S, DG.inn + 0.36);
  thrw(S, "p", DG.hands[0], "turn", { on: "head", mag: 0.09 });
  thrw(S, "p", DG.hands[1], "turn", { hand: "R", on: "head", mag: 0.15, lean: 0.05 });
  hero.stepToward(DG.hands[1] + 0.1, rival.pos(), 0.07, 0.22);
  thrw(S, "p", DG.hands[2], "turn", { on: "head", mag: 0.09 });
  thrw(S, "p", DG.hands[3], "turn", { hand: "R", on: "head", mag: 0.22, lean: -0.1 });
}

/* ------------------------------------- H · not in your gym (TH–TP) -- */
export const BAG: V2 = [-0.4, 0];
const BAG_GAP = 0.2 + 0.865;
export const WH: World = { id: "H", p: mk(BAG[0] + BAG_GAP, 0, PF, BOXER), a: null, W: new Warp(), kind: "none", floor: canvas };
export const BAG_HITS: [number, number][] = [];
{
  const S = WH;
  const hero = S.p as KickActor;
  liveB(hero);
  const hit = (T: number, amp: number, hand: "L" | "R" = "L") => {
    thrw(S, "p", T, "turn", { on: "bag", mag: amp, hand, lean: hand === "R" ? 0.1 : 0 });
    BAG_HITS.push([T, amp]);
  };
  hit(TH + 0.32, 0.05);
  hit(K.sport + 0.1, 0.06);
  hit(K.otherSport + 0.3, 0.1, "R");
  hit(K.notIn + 0.1, 0.05);
  hit(K.yourGym + 0.1, 0.09, "R");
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

/* ------------------------------------------- P · the app (TP–TJ) -- */
export const PHONE = {
  in: K.sparr + 0.42,
  chips: K.hisSport - 0.12,
  map: K.youSee - 0.05,
  pins: [K.who2, K.near + 0.1, K.plays - 0.05] as [number, number, number],
  out: TJ - 0.02,
};

/* ---------------------------------------------- J · the end (TJ–END) -- */
// «وجرّبوا جولة وحدة... بالرِجلين»: the answer to frame 0, in one frame, on both floors. The shin
// comes, and this time the boxer's lead leg is light: it lifts and meets it. Then his jab lands.
export const WJ: World = { id: "J", ...pairK(D_KICK), W: new Warp(), floor: split };
export const DJ = {
  mark: K.download,
  markOut: K.tryIt - 0.08,
  kick: K.withLegs + 0.3,
  checkAim: [0.55, -0.02, -0.25] as [number, number, number],
  jab: K.voEnd + 0.36,
  endIn: K.voEnd + 0.9,
  tagline: K.voEnd + 1.2,
};
{
  const S = WJ;
  const { p: hero, a: rival } = S as { p: KickActor; a: KickActor };
  liveB(hero);
  liveK(rival);
  // he has learned the first thing: the weight is off the lead leg
  hero.weight.go(-1, -0.9, 0.42);
  hero.light.go(-1, -0.9, 0.7);
  thrw(S, "p", K.roundW + 0.1, "turn", { on: "air" });
  hero.check.go(DJ.kick - 0.26, DJ.kick - 0.06, 1);
  kik(S, "a", DJ.kick, { on: "check", mag: 0.5, aim: DJ.checkAim });
  hero.check.go(DJ.kick + 0.1, DJ.kick + 0.3, 0);
  hero.stepToward(DJ.kick + 0.28, rival.pos(), D_KICK - D_JAB_K + 0.07, 0.3);
  stepAt(S, DJ.kick + 0.55);
  thrw(S, "p", DJ.jab, "turn", { on: "head", mag: 0.16 });
}

/* ------------------------------------------------------------- casting -- */
const WP: World = { id: "P", p: null, a: null, W: new Warp(), kind: "none", floor: canvas };
const WORLDS: Record<WorldId, World> = { A: WA, Z: WZ, C: WC, D: WD, S1: WS1, S2: WS2, T1: WT1, T2: WT2, U1: WU1, U2: WU2, F: WF, G: WG, H: WH, P: WP, J: WJ };
export const sceneOf = (w: WorldId): World => WORLDS[w];
export const menOf = (w: WorldId): KickActor[] => {
  const c = sceneOf(w);
  return [c.p, c.a].filter(Boolean) as KickActor[];
};
export const floorAt = (w: WorldId, t: number): Floor => WORLDS[w].floor(t);

/* ------------------------------------------------- the things on screen -- */

export const POINTS: { at: number; title: string }[] = [
  { at: K.first, title: "الوقفة" },
  { at: K.second, title: "المسافة" },
  { at: K.third, title: "الراس" },
];

export const U = {
  hook: { out: SPLIT_END },
  boxes: K.three,
  /** «والثالثة هي الأهمّ»: the third box glows */
  third: K.third0,
  thirdOut: K.first - 0.15,
  trackerOut: TF - 0.25,
  sendIn: DD.sendIn,
  sendOut: DD.sendOut,
  sparr: K.sparr,
  phone: PHONE,
  mark2: DJ.mark,
  mark2Out: DJ.markOut,
  endIn: DJ.endIn,
  tagline: DJ.tagline,
  end: END_SECONDS,
};

/** the cover: the second kick of the story, on the thigh, the floor already mats */
export const COVER_T = DC.k1 + 0.03;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, KickActor, number, number, number][] = [];
export const PAIRS: [string, KickActor, KickActor, number, number, number?][] = [];
const spanOf = (id: WorldId): [number, number] => {
  if (id === "Z") return [0, SPLIT_END];
  const i = CUTS.findIndex(([, w]) => w === id);
  return [CUTS[i][0], CUTS[i + 1]?.[0] ?? END_SECONDS];
};
for (const id of Object.keys(WORLDS) as WorldId[]) {
  const S = WORLDS[id];
  const [t0, t1] = spanOf(id);
  if (S.p) BOUNDED.push([id + "p", S.p, S.W.at(t0), S.W.at(t1), 2.35]);
  if (S.a) BOUNDED.push([id + "a", S.a, S.W.at(t0), S.W.at(t1), 2.35]);
  if (S.p && S.a) PAIRS.push([id, S.p, S.a, S.W.at(t0), S.W.at(t1), 0.6]);
}
export const spans = spanOf;
export const T_ = { TC, TD, TS1, TS2, TT1, TT2, TU1, TU2, TF, TG, TH, TP, TJ };
