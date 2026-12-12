import { Track, type StanceSpec } from "../SparrFiveReel/actor";
import type { ActorOut } from "../SparrFiveReel/actor";
import { OUT, type StraightOpts } from "../SparrKickReel/actor";
import { PressActor } from "../SparrPressReel/actor";
import { HeavyActor } from "../SparrHeavyReel/actor";
import { Guard } from "./pov";
import { W } from "./words";

/**
 * SparrGuardReel — «أحسن منك... ولا قدّك؟» (sparring someone better). Built 2026-12-12 by the engine on
 * work/2026-12-14-reel-sparring-someone-better/vo48.wav (102.24 s, 229 words). Every second below
 * comes from aligned.json through W (words.ts, generated: W[i] = the onset of word i). NO MUSIC.
 *
 * Three men: YOU (sand, red gloves), the BETTER man (steel blue, bone gloves, drawn 7% taller) and
 * the man your SIZE (olive, black gloves). In the ring and the gym alike YOU start on +x facing -x
 * (PF) and the other man is on -x facing +x (AF). Camera az 0 = on +z.
 *
 * Worlds marked `pov` are seen from inside your guard: YOU are not drawn; your hidden body gives the
 * eye (head bone) and takes the pushes; your two gloves are the Guard in pov.tsx. In those worlds the
 * better man stands POV_D from your eye, so a straight of his ends on your shut gloves.
 */

export const FPS = 30;
export const VO_END = 102.24;
export const END_SECONDS = 105.2;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const PF = -PI / 2;
export const AF = PI / 2;

/** the better man: overall and across the shoulders */
export const BIG = { s: 1.07, wide: 1.04 };
/** his eye-to-eye distance in the pov worlds (his straight measured 0.90 m from his centre, scripts/_guard_reach.ts) */
export const POV_D = 1.4;

/** named onsets (the words they stand for in the comment) */
export const K = {
  better: W[0], // أحسن
  thanYou: W[1], // منك...
  or: W[2], // ولا
  yourSize: W[3], // قدّك؟
  inSparring: W[4], // بالسبارينغ،
  who: W[6], // مين
  learn: W[7], // بتتعلّم
  imagine: W[9], // تخيّل
  round: W[10], // هالجولة.
  front: W[11], // قدّامك
  better2: W[13], // أحسن
  much: W[15], // بكثير.
  first: W[16], // أول
  jab: W[17], // جاب...
  raised: W[18], // رفعت
  hands: W[19], // إيديك
  face: W[21], // وجهك.
  stayed: W[22], // وضلّيت
  likeThis: W[23], // هيك،
  until: W[24], // لحد
  bell: W[25], // الجرس!
  inThere: W[26], // في
  camps: W[27], // جماعتين،
  sure: W[30], // متأكّدة
  right: W[32], // صحّ.
  firstC: W[33], // الأولى
  play: W[35], // العب
  betterC: W[38], // أحسن
  because: W[40], // لأنه
  sees: W[41], // بشوف
  mistake: W[42], // غلطتك
  before: W[43], // قبلك،
  punish: W[44], // وبعاقبك
  forIt: W[45], // عليها.
  year: W[46], // سنة
  y2012: W[48], // واثنعش،
  deontay: W[49], // ديونتاي
  wilder: W[50], // وايلدر
  went: W[51], // راح
  partner: W[52], // شريك
  camp: W[54], // بمعسكر
  wladimir: W[55], // فلاديمير
  klitschko: W[56], // كليتشكو،
  klitschko2: W[57], // وكليتشكو
  champ: W[59], // بَطل
  told: W[61], // وحكى
  learned: W[64], // تعلّم
  much2: W[66], // كثير.
  after: W[67], // وبعدها
  twoYears: W[68], // بسنتين
  became: W[70], // صار
  champ2: W[72], // بَطل
  world2: W[73], // العالم.
  but: W[74], // بس
  second: W[75], // الثانية
  no: W[77], // لا...
  play2: W[78], // العب
  size2: W[80], // قدّك.
  why: W[81], // ليش؟
  try1: W[85], // بتجرّب،
  err: W[86], // بتغلط،
  again: W[87], // وبترجع
  try2: W[88], // تجرّب.
  story: W[89], // بس (هون القصة)
  many: W[92], // كثير
  nothing: W[99], // ما (بتعلّموا)
  notBecause: W[103], // مش
  gap: W[105], // الفرق
  becauseThey: W[107], // لأنهم
  spend: W[108], // بقضّوا
  behind: W[110], // ورا
  waiting: W[112], // مستنّيين
  bell2: W[113], // الجرس.
  andSo: W[114], // وهيك،
  best: W[115], // أحسن
  week: W[117], // بالأسبوع...
  gone: W[118], // راحت
  theBetter: W[120], // والأحسن
  usually: W[122], // غالباً
  gym: W[125], // جيمك.
  download: W[126], // نزّل
  sparr: W[127], // Sparr،
  see: W[128], // وشوف
  near: W[130], // قريب
  exp: W[132], // وخبرته
  profile: W[134], // بروفايله.
  andThree: W[135], // وفي
  three: W[136], // ثلاث
  firstJ: W[143], // أولاً:
  dont: W[146], // ما
  win: W[148], // تفوز
  choose: W[150], // اختار
  double: W[153], // دبل
  tryIt: W[156], // وجرّبه
  whole: W[157], // طول
  oneRound: W[159], // جولة
  oneThing: W[161], // شغلة
  secondJ: W[163], // ثانياً:
  attack: W[165], // تهجم،
  watch: W[166], // شوف
  back: W[170], // برجع؟
  roll: W[171], // بلفّ؟
  answer: W[172], // بردّ
  other: W[174], // الثانية؟
  thisOne: W[175], // هاد
  sizeJ: W[181], // قدّك.
  thirdJ: W[182], // ثالثاً،
  afterBell: W[185], // بعد
  bell3: W[186], // الجرس،
  ask: W[187], // اسأله
  what: W[190], // شو
  saw: W[191], // شفت
  usually2: W[193], // وغالباً
  mistake2: W[195], // غلطتك
  sentence: W[196], // بجملة
  mean: W[198], // يعني
  better3: W[201], // الأحسن
  no1: W[203], // لا.
  enough: W[205], // بكفّي؟
  no2: W[207], // لا.
  sizeK: W[208], // قدّك
  play3: W[210], // تلعب...
  betterK: W[211], // والأحسن
  where: W[214], // وين
  but3: W[216], // بس
  cond: W[217], // بشرط...
  out: W[218], // تطلع
  hands3: W[221], // إيديك.
  send: W[222], // وابعثها
  opposite: W[225], // العكس...
  let: W[226], // وخلّيه
  pick: W[227], // يختار
  camp3: W[228], // جماعته.
  voEnd: VO_END,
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

/* --------------------------------------------------------------- actors -- */

/** HeavyActor plus `tap`: the right glove raised to his own chin and tapping it (after the bell) */
export class GuardActor extends HeavyActor {
  tap = new Track(0);
  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const k = this.tap.at(t);
    if (k > 0.001) {
      const p = o.pose;
      const tick = 0.5 + 0.5 * Math.sin(t * 13);
      // measured with scripts/_guard_reach.ts: with the hands loose this puts the glove at his chin
      p.handR.y += (0.33 + 0.04 * tick) * k;
      p.handR.z += 0.0 * k;
      p.handR.x += 0.12 * k;
    }
    return o;
  }
}

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "A" | "Aq" | "Ac" | "B" | "C" | "D" | "E" | "F" | "G" | "G2" | "H" | "P" | "I1" | "I2" | "I2b" | "I3" | "J" | "K1" | "K1b" | "KP" | "L";
export type Place = "gym" | "ring" | "map";
const cut = (i: number, lead = 0.07) => W[i] - lead;
export const CUTS: [number, WorldId][] = [
  [0, "A"],
  [cut(2, 0.05), "Aq"],
  [cut(4, 0.05), "Ac"],
  [cut(9, 0.08), "B"],
  [cut(26), "C"],
  [cut(33), "D"],
  [cut(46), "E"],
  [cut(74), "F"],
  [cut(89), "G"],
  [cut(107), "G2"],
  [cut(120), "H"],
  [cut(126, 0.1), "P"],
  [cut(135, 0.08), "I1"],
  [cut(163), "I2"],
  [cut(175), "I2b"],
  [cut(182), "I3"],
  [cut(198), "J"],
  [cut(208), "K1"],
  [cut(211), "K1b"],
  [cut(216), "KP"],
  [cut(222), "L"],
];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "A";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};
export const spans = (id: WorldId): [number, number] => {
  const i = CUTS.findIndex(([, w]) => w === id);
  return [CUTS[i][0], CUTS[i + 1]?.[0] ?? END_SECONDS];
};
const c0 = (id: WorldId) => spans(id)[0];

type V2 = [number, number];
/** you: an ordinary boxer's stance */
export const YOU: StanceSpec = { lat: 0.28, st: 0.42, crouch: 0.085, weight: 0.55, blade: 0.32, bounce: 0.008 };
/** the better man: tall, loose, sure of himself */
export const HIM: StanceSpec = { lat: 0.3, st: 0.42, crouch: 0.07, weight: 0.52, blade: 0.28, bounce: 0.006 };
/** the man your size */
export const SIZE: StanceSpec = { lat: 0.29, st: 0.4, crouch: 0.085, weight: 0.55, blade: 0.3, bounce: 0.009 };

const mkY = (x: number, z: number, f: number) => new GuardActor(x, z, f, YOU);
const mkB = (x: number, z: number, f: number) => {
  const a = new GuardActor(x, z, f, HIM);
  a.phase = 1.4;
  return a;
};
const mkE = (x: number, z: number, f: number) => {
  const a = new GuardActor(x, z, f, SIZE);
  a.phase = 2.6;
  return a;
};
const live = (x: GuardActor, bounce = 0.012, heels = 0.4, sway = 1) => {
  x.alive.go(-1, -0.9, 1);
  x.bounce.go(-1, -0.9, bounce);
  x.heels.go(-1, -0.9, heels);
  x.sway.go(-1, -0.9, sway);
};
const unit = (a: V2, b: V2): V2 => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};

export type Who = "p" | "a" | "e";
/**
 * Every punch, in REAL seconds: who threw it, at whom, with which hand, and what it met.
 *   head = the face   air = nothing   glove = a guard   body = the body
 * `pov`: inside the guard (a glove of yours, or a shot of yours from the lens). `still`: it lands
 * and barely moves him.
 */
export type Hit = { w: WorldId; t: number; by: Who; to: Who; hand: "L" | "R"; on: "head" | "air" | "glove" | "body"; mag: number; pov?: boolean; still?: boolean; slow?: number };
export const HITS: Hit[] = [];
export const STEPS: { w: WorldId; t: number }[] = [];
export const BELLS: number[] = [];

type World = { id: WorldId; p: GuardActor | null; a: GuardActor | null; e: GuardActor | null; W: Warp; place: Place; pov: Guard | null; mark: Track };
const mkW = (id: WorldId, place: Place, p: GuardActor | null, a: GuardActor | null, e: GuardActor | null = null, pov = false, warp = new Warp()): World => ({
  id,
  place,
  p,
  a,
  e,
  W: warp,
  pov: pov ? new Guard() : null,
  mark: new Track(0),
});
const actorOf = (S: World, w: Who) => (w === "p" ? S.p : w === "a" ? S.a : S.e) as GuardActor;
type ThrowOpts = StraightOpts & { mag?: number; on?: Hit["on"]; hand?: "L" | "R"; still?: boolean; to?: Who };

/** `by` throws a straight that is fully out at real second `land` */
const thrw = (S: World, by: Who, land: number, o: ThrowOpts = {}) => {
  const from = actorOf(S, by);
  const toW: Who = o.to ?? (by === "p" ? (S.a ? "a" : "e") : "p");
  const to = actorOf(S, toW);
  const hand = o.hand ?? "L";
  const slow = o.slow ?? 1;
  const aL = S.W.at(land);
  from.straight(aL - OUT * slow, hand, "turn", o);
  const on = o.on ?? "air";
  const mag = o.mag ?? 0;
  if ((on === "head" || on === "glove") && to && mag > 0) {
    const d = unit(from.pos(), to.pos());
    const m = o.still ? Math.min(mag, 0.035) : on === "glove" ? mag * 0.55 : mag;
    to.push(aL, d[0], d[1], m, 0.5 + m * 2.2);
  }
  const pov = !!S.pov && toW === "p";
  HITS.push({ w: S.id, t: land, by, to: toW, hand, on, mag, still: o.still, slow, pov });
  // inside the guard: his shot lands on the glove on its side (his left comes at your right)
  if (pov && on === "glove") {
    const mine = hand === "L" ? "R" : "L";
    S.pov!.block(land, mine);
    S.pov!.recoil(land, mine, Math.min(1.4, 0.6 + mag * 3));
  }
  return aL;
};
/** a straight of YOURS from the lens (pov worlds): it is out at `land`, `reach` metres from the eye */
const povJab = (S: World, land: number, hand: "L" | "R", on: Hit["on"], mag = 0.1, reach?: number) => {
  const r = reach ?? (on === "head" ? 0.86 : on === "glove" ? 0.56 : 1.0);
  S.pov!.jab(land, hand, r);
  const him = S.a as GuardActor;
  if ((on === "head" || on === "glove") && mag > 0) {
    const d = unit((S.p as GuardActor).pos(), him.pos());
    const m = on === "glove" ? mag * 0.5 : mag;
    him.push(land, d[0], d[1], m, 0.5 + m * 2.2);
  }
  if (on === "glove") {
    him.cover.go(land - 0.25, land - 0.08, 0.6);
    him.cover.go(land + 0.15, land + 0.4, 0);
  }
  HITS.push({ w: S.id, t: land, by: "p", to: "a", hand, on, mag, pov: true });
};
const stepAt = (S: World, t: number) => STEPS.push({ w: S.id, t });
/** pov: you step in behind your jabs (the lens goes with you), and back out after */
const povStep = (S: World, t0: number, t1: number, d = 0.16) => {
  const you = S.p as GuardActor;
  const at = (S.a as GuardActor).pos();
  you.stepToward(t0 - 0.3, at, d, 0.28);
  you.stepAway(t1 + 0.25, at, d, 0.32);
  stepAt(S, t0 - 0.05);
  stepAt(S, t1 + 0.55);
};
/** a little life in the feet: a step in and out, so nobody stands like a post */
const shuffle = (S: World, x: GuardActor, t: number, toward: V2, d = 0.08) => {
  x.stepToward(t, toward, d, 0.3);
  x.stepAway(t + 0.55, toward, d, 0.3);
  stepAt(S, t + 0.3);
  stepAt(S, t + 0.85);
};

/* ------------------------------------------- A · the better man (0–Aq) -- */
// Frame 0: the ring at night, past your right shoulder. His jab snaps onto your gloves at 0.32 s.
export const WA = mkW("A", "ring", mkY(0.55, 0, PF), mkB(-0.45, 0, AF));
export const DA = { jab: K.thanYou + 0.0 };
{
  const S = WA;
  const [you, him] = [S.p!, S.a!];
  live(you, 0.01, 0.35);
  live(him, 0.006, 0.2, 0.6);
  you.cover.go(-1, -0.9, 0.55);
  thrw(S, "a", DA.jab, { hand: "L", on: "glove", mag: 0.14, aimY: -0.09 });
  you.cover.go(DA.jab - 0.2, DA.jab - 0.05, 0.85);
  you.cover.go(DA.jab + 0.3, DA.jab + 0.6, 0.55);
}

/* ------------------------------------------- Aq · the man your size -- */
export const WAq = mkW("Aq", "ring", mkY(0.55, 0, PF), null, mkE(-0.43, 0, AF));
export const DAq = { jab: K.yourSize + 0.06 };
{
  const S = WAq;
  const [you, him] = [S.p!, S.e!];
  live(you, 0.01, 0.35);
  live(him);
  you.cover.go(-1, -0.9, 0.55);
  thrw(S, "e", DAq.jab, { hand: "L", on: "glove", mag: 0.12, aimY: 0.0 });
  you.cover.go(DAq.jab - 0.2, DAq.jab - 0.05, 0.85);
  you.cover.go(DAq.jab + 0.3, DAq.jab + 0.6, 0.55);
}

/* ------------------------------------------- Ac · between the two -- */
// «بالسبارينغ، مع مين بتتعلّم أكثر؟»: you from behind, the better man ahead on the left, the man
// your size ahead on the right; you turn from one to the other.
export const AC_B: V2 = [-1.3, 0.95];
export const AC_E: V2 = [-1.3, -0.95];
export const WAc = mkW("Ac", "ring", mkY(0.25, 0, PressActor.look(0.25, 0, AC_B)), mkB(AC_B[0], AC_B[1], PressActor.look(AC_B[0], AC_B[1], [0.25, 0])), mkE(AC_E[0], AC_E[1], PressActor.look(AC_E[0], AC_E[1], [0.25, 0])));
{
  const S = WAc;
  const [you, b, e] = [S.p!, S.a!, S.e!];
  live(you, 0.01, 0.35);
  live(b, 0.006, 0.2, 0.6);
  live(e);
  you.cover.go(-1, -0.9, 0.4);
  const fE = PressActor.look(0.25, 0, AC_E);
  you.moveTo(K.who - 0.2, 0.45, 0.25, 0, fE);
  you.moveTo(K.learn + 0.25, 0.45, 0.25, 0, PF);
  stepAt(S, K.who + 0.1);
  stepAt(S, K.who + 0.25);
  stepAt(S, K.learn + 0.5);
  stepAt(S, K.learn + 0.7);
}

/* ------------------------------------------- B · the round, inside the guard -- */
// «تخيّل هالجولة»: the lens is your eyes; he is in front of you, taller. «أول جاب...»: his jab, and
// your hands go up over your face; «وضلّيت هيك، لحد الجرس!»: four shots on the gloves, the bell.
const povPair = (id: WorldId, place: Place = "ring", warp?: Warp) => mkW(id, place, mkY(0.6, 0, PF), mkB(0.6 - POV_D, 0, AF), null, true, warp);
export const WB = povPair("B");
export const DB = {
  jab1: K.jab + 0.08,
  shots: [K.stayed + 0.1, K.likeThis + 0.12, K.likeThis + 0.42, K.until + 0.2] as number[],
  bell: K.bell + 0.04,
};
{
  const S = WB;
  const [you, him] = [S.p!, S.a!];
  const G = S.pov!;
  live(you, 0.008, 0.3, 0.6);
  live(him, 0.007, 0.25, 0.7);
  shuffle(S, him, K.front + 0.1, you.pos(), 0.07);
  // «أول جاب...»: you flinch and shut the guard just in time
  G.shell.go(DB.jab1 - 0.22, DB.jab1 - 0.04, 0.9);
  thrw(S, "a", DB.jab1, { hand: "L", on: "glove", mag: 0.14, aimY: -0.25 });
  G.shell.go(K.hands, K.face, 1);
  thrw(S, "a", DB.shots[0], { hand: "R", on: "glove", mag: 0.16, aimY: -0.25 });
  thrw(S, "a", DB.shots[1], { hand: "L", on: "glove", mag: 0.12, aimY: -0.25 });
  thrw(S, "a", DB.shots[2], { hand: "L", on: "glove", mag: 0.12, aimY: -0.25 });
  thrw(S, "a", DB.shots[3], { hand: "R", on: "glove", mag: 0.18, aimY: -0.25 });
  shuffle(S, him, DB.shots[1] - 0.6, you.pos(), 0.05);
  BELLS.push(DB.bell);
  him.loose.go(DB.bell + 0.15, DB.bell + 0.6, 0.8);
}

/* ------------------------------------------- C · two camps (gym, high) -- */
// Far (top of frame, z < 0) the better man on a red half; near (z > 0) the man your size on a bone
// half; you on the line between, turning from one to the other.
export const CB: V2 = [0, -1.45];
export const CE: V2 = [0, 1.45];
export const CY: V2 = [0, 0];
const camps = (id: WorldId) => mkW(id, "gym", mkY(CY[0], CY[1], PI), mkB(CB[0], CB[1], 0.0001), mkE(CE[0], CE[1], PI));
export const WC = camps("C");
export const DC = { lightB: K.firstC, lightE: Infinity };
{
  const S = WC;
  const [you, b, e] = [S.p!, S.a!, S.e!];
  live(you, 0.01, 0.35);
  live(b, 0.006, 0.2, 0.6);
  live(e);
  you.cover.go(-1, -0.9, 0.35);
  you.moveTo(K.camps + 0.1, 0.45, CY[0], CY[1], 0.0001);
  you.moveTo(K.sure, 0.45, CY[0], CY[1], PI);
  [K.camps + 0.3, K.camps + 0.55, K.sure + 0.25, K.sure + 0.45].forEach((t0) => stepAt(S, t0));
}

/* ------------------------------------------- D · camp one: he sees it first -- */
// «بشوف غلطتك قبلك»: your jab goes out and your right drops from your chin (a red ring on the open
// chin, a dashed line from his eyes to it). «وبعاقبك عليها»: his right comes down that line (slowed).
const D_SLOW: [number, number] = [K.punish + 0.15, K.punish + 0.62];
export const WD = mkW("D", "gym", mkY(0.5, 0, PF), mkB(-0.5, 0, AF), null, false, new Warp([[D_SLOW[0], D_SLOW[1], 0.35]]));
export const DD = {
  j1: K.play + 0.15,
  his1: K.betterC + 0.2,
  jab: K.sees + 0.05,
  drop: [K.sees - 0.05, K.forIt + 0.6] as [number, number],
  ring: [K.mistake, K.forIt + 0.35] as [number, number],
  line: [K.mistake + 0.1, K.punish + 0.45] as [number, number],
  his: K.punish + 0.48,
};
{
  const S = WD;
  const [you, him] = [S.p!, S.a!];
  const A = (x: number) => S.W.at(x);
  live(you, 0.01, 0.35);
  live(him, 0.006, 0.2, 0.6);
  shuffle(S, you, A(K.firstC + 0.1), him.pos(), 0.07);
  thrw(S, "p", DD.j1, { hand: "L", on: "glove", mag: 0.1, aimY: 0.09 });
  thrw(S, "a", DD.his1, { hand: "L", on: "glove", mag: 0.12, aimY: -0.09 });
  you.cover.go(A(DD.his1 - 0.2), A(DD.his1 - 0.05), 0.6);
  you.cover.go(A(DD.his1 + 0.2), A(DD.his1 + 0.4), 0);
  // the mistake: the jab, and the right hand falls away from the chin and stays there
  thrw(S, "p", DD.jab, { hand: "L", on: "air", mag: 0, aimY: 0.09, lean: 0.1 });
  you.drop(A(DD.drop[0]), A(DD.drop[1]), "R", 0.3);
  // he punishes it: his right over the dropped hand, to the chin
  thrw(S, "a", DD.his, { hand: "R", on: "head", mag: 0.3, aimY: -0.11, lean: 0.08 });
  you.stepAway(A(DD.his + 0.12), him.pos(), 0.16, 0.3);
  stepAt(S, DD.his + 0.4);
}

/* ------------------------------------------- E · the proof: the camp -- */
// a = Klitschko (the champion, the better man's figure), p = Wilder (tall). Drawn figures, no likeness.
export const WILDER = { s: 1.05, wide: 0.96 };
export const WE = mkW("E", "ring", mkY(0.52, 0.05, PF), mkB(-0.5, 0.05, AF));
export const DE = {
  year: K.year,
  yearOut: K.deontay - 0.05,
  wilder: K.deontay,
  klitschko: K.wladimir,
  champ: K.champ,
  champMove: K.champ2,
  out: c0("F") - 0.12,
};
{
  const S = WE;
  const [w, k] = [S.p!, S.a!];
  live(w, 0.012, 0.4);
  live(k, 0.006, 0.2, 0.6);
  w.cover.go(-1, -0.9, 0.3);
  const kj = [K.went + 0.1, K.camp + 0.1, K.klitschko2 + 0.15, K.told + 0.1];
  kj.forEach((t0, i) => {
    w.cover.go(t0 - 0.2, t0 - 0.05, 0.7);
    thrw(S, "a", t0, { hand: i === 2 ? "R" : "L", on: "glove", mag: i === 2 ? 0.16 : 0.1, aimY: -0.09 });
    w.cover.go(t0 + 0.25, t0 + 0.45, 0.3);
  });
  // he answers: jabs onto the champion's gloves («تعلّم هناك كثير»)
  [K.learned + 0.1, K.much2 + 0.05, K.twoYears + 0.1, K.twoYears + 0.4].forEach((t0, i) => thrw(S, "p", t0, { hand: i === 3 ? "R" : "L", on: "glove", mag: 0.1, aimY: 0.08, to: "a" }));
  [K.camp - 0.3, K.champ - 0.2, K.after - 0.2].forEach((t0) => shuffle(S, w, t0, k.pos(), 0.07));
  // «صار هو بَطل العالم»: they touch gloves
  w.loose.go(K.became - 0.3, K.became + 0.1, 0.3);
}

/* ------------------------------------------- F · camp two: try, mistake, try -- */
export const WF = mkW("F", "gym", mkY(0.5, 0.1, PF), null, mkE(-0.48, 0.1, AF));
export const DF = {
  e1: K.second + 0.3,
  y1: K.size2 + 0.15,
  try1: K.try1 + 0.12,
  err: K.err + 0.12,
  tap: K.err + 0.42,
  try2a: K.again + 0.15,
  try2b: K.try2 + 0.18,
  arcs: [] as [number, number][],
};
DF.arcs.push([K.try1, K.try1 + 0.55], [K.err, K.err + 0.55], [K.again, K.try2 + 0.5]);
{
  const S = WF;
  const [you, him] = [S.p!, S.e!];
  live(you, 0.012, 0.4);
  live(him);
  you.cover.go(-1, -0.9, 0.3);
  thrw(S, "e", DF.e1, { hand: "L", on: "glove", mag: 0.1 });
  thrw(S, "p", DF.y1, { hand: "L", on: "glove", mag: 0.1, aimY: 0.0, to: "e" });
  shuffle(S, him, K.why, you.pos(), 0.07);
  // «بتجرّب»: a cross onto his guard
  him.cover.go(DF.try1 - 0.25, DF.try1 - 0.08, 0.7);
  thrw(S, "p", DF.try1, { hand: "R", on: "glove", mag: 0.12, aimY: 0.0, to: "e", lean: 0.08 });
  him.cover.go(DF.try1 + 0.15, DF.try1 + 0.35, 0);
  // «بتغلط»: you reach; he slips it and taps you, light
  thrw(S, "p", DF.err, { hand: "L", on: "air", mag: 0, aimY: 0.0, to: "e", lean: 0.3 });
  him.slip(DF.err - 0.12, 1, 0.12);
  thrw(S, "e", DF.tap, { hand: "R", on: "head", mag: 0.06, still: true });
  // «وبترجع تجرّب»: jab, cross, and it lands
  thrw(S, "p", DF.try2a, { hand: "L", on: "glove", mag: 0.1, aimY: 0.0, to: "e" });
  thrw(S, "p", DF.try2b, { hand: "R", on: "head", mag: 0.12, aimY: 0.02, to: "e", lean: 0.1 });
}

/* ------------------------------------------- G · the turn, inside the guard -- */
// «بس هون القصة...»: the house goes dark, one lamp; the gloves shut, close; he works on them.
export const WG = povPair("G");
export const DG = {
  dark: K.story,
  shots: [K.many + 0.05, K.many + 0.5, W[96] + 0.1, K.nothing + 0.05, W[101] + 0.0, K.notBecause + 0.1, K.gap + 0.1, W[106] + 0.12] as number[],
};
{
  const S = WG;
  const [you, him] = [S.p!, S.a!];
  const G = S.pov!;
  live(you, 0.006, 0.25, 0.5);
  live(him, 0.007, 0.25, 0.7);
  G.shell.go(-1, -0.9, 1);
  DG.shots.forEach((t0, i) => thrw(S, "a", t0, { hand: i % 3 === 2 ? "R" : "L", on: "glove", mag: i % 3 === 2 ? 0.17 : 0.11, aimY: i % 2 ? -0.23 : -0.25 }));
  shuffle(S, him, K.story + 0.2, you.pos(), 0.06);
  shuffle(S, him, W[103] - 0.5, you.pos(), 0.05);
}

/* ------------------------------------------- G2 · behind the hands -- */
// You from the side, shelled, while he works round you; the round clock on the wall to 0:00 and the
// bell on «الجرس»; the week strip; you drop your hands and he walks off.
export const WG2 = mkW("G2", "gym", mkY(0.6, 0.25, PF), mkB(-0.42, 0.25, AF));
export const DG2 = {
  timer0: 4,
  shots: [K.becauseThey + 0.25, K.spend + 0.2, K.behind + 0.12, W[111] + 0.2, K.waiting + 0.12] as number[],
  bell: K.bell2 + 0.05,
  drop: K.andSo,
  walk: K.andSo + 0.3,
};
{
  const S = WG2;
  const [you, him] = [S.p!, S.a!];
  live(you, 0.005, 0.2, 0.4);
  live(him, 0.007, 0.25, 0.7);
  you.shell.go(-1, -0.9, 1);
  you.cover.go(-1, -0.9, 0.9);
  you.burden.go(-1, -0.9, 0.5);
  DG2.shots.forEach((t0, i) => thrw(S, "a", t0, { hand: i % 2 ? "R" : "L", on: "glove", mag: 0.12, aimY: -0.09 }));
  him.moveTo(K.spend - 0.35, 0.45, -0.38, 0.55, PressActor.look(-0.38, 0.55, [0.6, 0.25]));
  stepAt(S, K.spend - 0.1);
  stepAt(S, K.spend + 0.1);
  BELLS.push(DG2.bell);
  him.loose.go(DG2.bell + 0.1, DG2.bell + 0.5, 1);
  you.shell.go(DG2.drop, DG2.drop + 0.4, 0);
  you.cover.go(DG2.drop, DG2.drop + 0.4, 0);
  you.burden.go(DG2.drop, DG2.drop + 0.4, 0);
  you.loose.go(DG2.drop + 0.1, DG2.drop + 0.6, 1);
  you.alive.go(DG2.drop, DG2.drop + 0.5, 0.5);
  him.moveTo(DG2.walk, 0.55, -1.0, -0.1, PressActor.look(-1.0, -0.1, [-2.2, -1.2]));
  him.moveTo(DG2.walk + 0.6, 0.6, -1.7, -0.75);
  [0.3, 0.55, 0.9, 1.2].forEach((d) => stepAt(S, DG2.walk + d));
}

/* ------------------------------------------- H · he is not in your gym -- */
export const EMPTY: V2 = [-1.5, -1.0];
export const WH = mkW("H", "gym", mkY(1.0, 0.7, PF), null, mkE(0.05, 0.7, AF));
{
  const S = WH;
  const [you, him] = [S.p!, S.e!];
  live(you, 0.012, 0.4);
  live(him);
  thrw(S, "e", K.theBetter + 0.3, { hand: "L", on: "glove", mag: 0.1 });
  thrw(S, "p", W[121] + 0.25, { hand: "L", on: "glove", mag: 0.1, to: "e" });
  thrw(S, "e", K.usually + 0.2, { hand: "L", on: "glove", mag: 0.1 });
}

/* ------------------------------------------- P · the app -- */
export const WP = mkW("P", "map", null, null);
export const PHONE = {
  in: K.sparr + 0.42,
  pins: [K.see + 0.1, K.near, W[131]] as [number, number, number],
  profile: K.exp - 0.3,
  level: K.exp + 0.12,
  out: c0("I1") - 0.02,
};

/* ------------------------------------------- I1 · job one: one thing -- */
// «ما تحاول تفوز عليه»: wild swings, and his counter comes through them to the lens. «دبل جاب»: your
// left twice, the first onto his gloves, the second lands; again and again, all round.
export const WI1 = povPair("I1");
export const DI1 = {
  swings: [K.dont + 0.15, K.win - 0.05, K.win + 0.25] as number[],
  counter: W[150] - 0.16, // fix round 1: lands after «عليه.» ends (68.00), not on it
  doubles: [
    [K.double + 0.08, K.double + 0.4],
    [K.tryIt + 0.16, K.tryIt + 0.48],
    [K.whole + 0.25, W[158] + 0.35],
    [K.oneThing - 0.25, K.oneThing + 0.07],
  ] as [number, number][],
  his: W[162] + 0.15,
};
{
  const S = WI1;
  const [you, him] = [S.p!, S.a!];
  const G = S.pov!;
  live(you, 0.008, 0.3, 0.6);
  live(him, 0.007, 0.25, 0.7);
  shuffle(S, him, K.andThree + 0.2, you.pos(), 0.06);
  thrw(S, "a", K.three + 0.3, { hand: "L", on: "glove", mag: 0.1, aimY: -0.25 });
  G.shell.go(K.three + 0.05, K.three + 0.2, 0.9);
  G.shell.go(K.three + 0.55, K.three + 0.8, 0);
  // trying to beat him: wide, wild, open
  G.swing(DI1.swings[0], "R");
  G.swing(DI1.swings[1], "L");
  G.swing(DI1.swings[2], "R");
  HITS.push({ w: "I1", t: DI1.swings[0], by: "p", to: "a", hand: "R", on: "air", mag: 0, pov: true });
  HITS.push({ w: "I1", t: DI1.swings[1], by: "p", to: "a", hand: "L", on: "air", mag: 0, pov: true });
  HITS.push({ w: "I1", t: DI1.swings[2], by: "p", to: "a", hand: "R", on: "air", mag: 0, pov: true });
  him.duck.go(DI1.swings[0] - 0.15, DI1.swings[0], 0.35);
  him.duck.go(DI1.swings[0] + 0.15, DI1.swings[0] + 0.3, 0);
  him.duck.go(DI1.swings[2] - 0.15, DI1.swings[2], 0.35);
  him.duck.go(DI1.swings[2] + 0.12, DI1.swings[2] + 0.3, 0);
  // his counter, through the open hands, to the lens
  thrw(S, "a", DI1.counter, { hand: "R", on: "head", mag: 0.28, aimY: -0.12 });
  G.shell.go(DI1.counter + 0.1, DI1.counter + 0.3, 0.5);
  G.shell.go(DI1.counter + 0.7, DI1.counter + 1.0, 0);
  // one thing: the double jab, all round
  DI1.doubles.forEach(([a, b]) => {
    povStep(S, a, b);
    povJab(S, a, "L", "glove", 0.1);
    povJab(S, b, "L", "glove", 0.12, 0.6);
  });
  shuffle(S, him, K.choose, you.pos(), 0.05);
  G.shell.go(DI1.his - 0.2, DI1.his - 0.05, 0.85);
  thrw(S, "a", DI1.his, { hand: "L", on: "glove", mag: 0.1, aimY: -0.25 });
  G.shell.go(DI1.his + 0.3, DI1.his + 0.55, 0);
}

/* ------------------------------------------- I2 · job two: watch what he does -- */
// «برجع؟»: your jab, he steps back out of range. «بلفّ؟»: your jab, he rolls under. «بردّ بإيده
// الثانية؟»: your jab onto his gloves and his rear hand comes back onto your guard, up in time.
export const WI2 = povPair("I2");
export const DI2 = {
  j0: K.attack + 0.12,
  back: K.back + 0.08,
  roll: K.roll + 0.08,
  j3: K.answer + 0.06,
  his: K.other + 0.02,
};
{
  const S = WI2;
  const [you, him] = [S.p!, S.a!];
  const G = S.pov!;
  live(you, 0.008, 0.3, 0.6);
  live(him, 0.007, 0.25, 0.7);
  povStep(S, DI2.j0, DI2.j0);
  povJab(S, DI2.j0, "L", "glove", 0.1);
  const home = him.pos();
  // he steps back out of range, and comes back
  him.stepAway(DI2.back - 0.3, you.pos(), 0.32, 0.26);
  povJab(S, DI2.back, "L", "air", 0, 1.05);
  him.stepToward(DI2.back + 0.25, you.pos(), 0.32, 0.3);
  stepAt(S, DI2.back - 0.05);
  stepAt(S, DI2.back + 0.55);
  // he rolls under it
  him.duck.go(DI2.roll - 0.22, DI2.roll - 0.02, 0.85);
  him.slip(DI2.roll - 0.1, -1, 0.1);
  povJab(S, DI2.roll, "L", "air", 0, 1.04);
  him.duck.go(DI2.roll + 0.12, DI2.roll + 0.42, 0);
  // he answers with the other hand; the guard is up in time
  povStep(S, DI2.j3, DI2.j3);
  povJab(S, DI2.j3, "L", "glove", 0.08);
  G.shell.go(DI2.his - 0.2, DI2.his - 0.05, 0.9);
  thrw(S, "a", DI2.his, { hand: "R", on: "glove", mag: 0.16, aimY: -0.25 });
  G.shell.go(DI2.his + 0.35, DI2.his + 0.6, 0.2);
  void home;
}

/* ------------------------------------------- I2b · your size: the same answer -- */
export const WI2b = mkW("I2b", "gym", mkY(0.5, 0.1, PF), null, mkE(-0.48, 0.1, AF));
export const DI2b = { jabs: [K.thisOne + 0.25, W[178] + 0.2, K.sizeJ + 0.15] as number[] };
{
  const S = WI2b;
  const [you, him] = [S.p!, S.e!];
  live(you, 0.012, 0.4);
  live(him);
  DI2b.jabs.forEach((t0) => {
    him.cover.go(t0 - 0.25, t0 - 0.08, 0.8);
    thrw(S, "p", t0, { hand: "L", on: "glove", mag: 0.1, aimY: 0.0, to: "e" });
    him.cover.go(t0 + 0.15, t0 + 0.35, 0);
  });
}

/* ------------------------------------------- I3 · job three: ask him -- */
// «بعد الجرس»: the bell, he drops his hands, yours go to rest. «شو شفت عليّ؟». «بقلّك غلطتك»: he taps
// his own chin, and a red ring lights on your right glove: the hand that drops when you jab.
export const WI3 = povPair("I3");
export const DI3 = {
  his: K.thirdJ + 0.55,
  bell: K.bell3 + 0.04,
  tap: [K.usually2 + 0.1, K.sentence + 0.5] as [number, number],
  mark: [K.mistake2, c0("J")] as [number, number],
};
{
  const S = WI3;
  const [you, him] = [S.p!, S.a!];
  const G = S.pov!;
  live(you, 0.008, 0.3, 0.6);
  live(him, 0.007, 0.25, 0.7);
  G.shell.go(DI3.his - 0.2, DI3.his - 0.05, 0.85);
  thrw(S, "a", DI3.his, { hand: "L", on: "glove", mag: 0.1, aimY: -0.25 });
  G.shell.go(DI3.his + 0.3, DI3.his + 0.55, 0);
  BELLS.push(DI3.bell);
  him.loose.go(DI3.bell + 0.1, DI3.bell + 0.55, 1);
  him.bounce.go(DI3.bell + 0.1, DI3.bell + 0.5, 0.002);
  G.rest.go(DI3.bell + 0.15, DI3.bell + 0.7, 1);
  him.stepToward(K.ask, you.pos(), 0.1, 0.4);
  stepAt(S, K.ask + 0.4);
  // he tells you: the right hand
  him.tap.go(DI3.tap[0], DI3.tap[0] + 0.35, 1);
  him.tap.go(DI3.tap[1], DI3.tap[1] + 0.4, 0);
  // your hands come back up into view, the right one low: where it drops when you jab
  G.rest.go(DI3.mark[0] - 0.45, DI3.mark[0] - 0.05, 0);
  G.shell.go(DI3.mark[0] - 0.45, DI3.mark[0] - 0.05, 0.5);
  G.show.go(DI3.mark[0] - 0.45, DI3.mark[0] - 0.05, 1);
  S.mark.go(DI3.mark[0], DI3.mark[0] + 0.25, 1);
}

/* ------------------------------------------- J · two noes (gym, high) -- */
export const WJ = camps("J");
export const DJ = {
  arrowB: [K.better3 - 0.1, K.no1] as [number, number],
  arrowE: [K.enough - 0.4, K.no2] as [number, number],
  out: c0("K1") - 0.1,
};
{
  const S = WJ;
  const [you, b, e] = [S.p!, S.a!, S.e!];
  live(you, 0.01, 0.35);
  live(b, 0.006, 0.2, 0.6);
  live(e);
  you.cover.go(-1, -0.9, 0.35);
  you.moveTo(DJ.arrowE[0] - 0.45, 0.45, CY[0], CY[1], 0.0001);
  stepAt(S, DJ.arrowE[0] - 0.2);
  stepAt(S, DJ.arrowE[0]);
}

/* ------------------------------------------- K1 · your size teaches you to play -- */
export const WK1 = mkW("K1", "gym", mkY(0.5, 0.1, PF), null, mkE(-0.48, 0.1, AF));
{
  const S = WK1;
  const [you, him] = [S.p!, S.e!];
  live(you, 0.012, 0.4);
  live(him);
  you.cover.go(-1, -0.9, 0.3);
  thrw(S, "e", K.sizeK + 0.15, { hand: "L", on: "glove", mag: 0.1 });
  thrw(S, "p", W[209] + 0.15, { hand: "L", on: "glove", mag: 0.1, to: "e" });
  thrw(S, "e", K.play3 + 0.1, { hand: "R", on: "glove", mag: 0.1 });
  thrw(S, "p", K.play3 + 0.38, { hand: "R", on: "head", mag: 0.1, to: "e", lean: 0.08 });
}

/* ------------------------------------------- K1b · the better man shows you where -- */
export const WK1b = mkW("K1b", "gym", mkY(0.5, 0, PF), mkB(-0.5, 0, AF));
export const DK1b = {
  jab: K.betterK + 0.35,
  drop: [K.betterK + 0.25, c0("KP") + 0.5] as [number, number],
  ring: [W[213], c0("KP")] as [number, number],
  line: [K.where - 0.2, W[215] + 0.2] as [number, number],
  his: W[215] + 0.35,
};
{
  const S = WK1b;
  const [you, him] = [S.p!, S.a!];
  live(you, 0.01, 0.35);
  live(him, 0.006, 0.2, 0.6);
  thrw(S, "p", DK1b.jab, { hand: "L", on: "air", mag: 0, aimY: 0.09, lean: 0.1 });
  you.drop(DK1b.drop[0], DK1b.drop[1], "R", 0.3);
  thrw(S, "a", DK1b.his, { hand: "R", on: "head", mag: 0.24, aimY: -0.11, lean: 0.06 });
}

/* ------------------------------------------- KP · out from behind your hands -- */
export const WKP = povPair("KP");
export const DKP = { out: K.out + 0.1, jabs: [K.out + 0.22, W[219] + 0.12, W[221] + 0.05] as number[] };
{
  const S = WKP;
  const [you, him] = [S.p!, S.a!];
  const G = S.pov!;
  live(you, 0.008, 0.3, 0.6);
  live(him, 0.007, 0.25, 0.7);
  G.shell.go(-1, -0.9, 1);
  thrw(S, "a", K.cond + 0.1, { hand: "L", on: "glove", mag: 0.1, aimY: -0.25 });
  G.shell.go(DKP.out - 0.05, DKP.out + 0.1, 0);
  povStep(S, DKP.jabs[0], DKP.jabs[2]);
  povJab(S, DKP.jabs[0], "L", "glove", 0.1);
  povJab(S, DKP.jabs[1], "L", "head", 0.12);
  povJab(S, DKP.jabs[2], "R", "head", 0.14);
}

/* ------------------------------------------- L · the send: frame 0 answered -- */
export const WL = mkW("L", "ring", mkY(0.55, 0, PF), mkB(-0.45, 0, AF));
export const DL = {
  his: K.send + 0.25,
  yours: K.opposite + 0.05,
  yours2: K.opposite + 0.38,
  endIn: VO_END + 0.45,
  tagline: VO_END + 0.8,
};
{
  const S = WL;
  const [you, him] = [S.p!, S.a!];
  live(you, 0.01, 0.35);
  live(him, 0.006, 0.2, 0.6);
  you.cover.go(-1, -0.9, 0.5);
  thrw(S, "a", DL.his, { hand: "L", on: "glove", mag: 0.12, aimY: -0.09 });
  you.cover.go(DL.his - 0.2, DL.his - 0.05, 0.85);
  you.cover.go(DL.his + 0.25, DL.his + 0.4, 0.4);
  thrw(S, "p", DL.yours, { hand: "L", on: "glove", mag: 0.1, aimY: 0.09 });
  thrw(S, "p", DL.yours2, { hand: "L", on: "head", mag: 0.14, aimY: 0.1, lean: 0.12 });
}

/* ------------------------------------------------------------- casting -- */
const WORLDS: Record<WorldId, World> = { A: WA, Aq: WAq, Ac: WAc, B: WB, C: WC, D: WD, E: WE, F: WF, G: WG, G2: WG2, H: WH, P: WP, I1: WI1, I2: WI2, I2b: WI2b, I3: WI3, J: WJ, K1: WK1, K1b: WK1b, KP: WKP, L: WL };
export const sceneOf = (w: WorldId): World => WORLDS[w];

/* ------------------------------------------------- the things on screen -- */

export const POINTS: { at: number; title: string }[] = [
  { at: K.firstJ, title: "شغلة وحدة" },
  { at: K.secondJ, title: "شوف شو بعمل" },
  { at: K.thirdJ, title: "اسأله" },
];

export const U = {
  hookOut: K.inSparring - 0.15,
  hookSwap: K.or,
  boxes: K.three,
  trackerOut: c0("J") - 0.2,
  sendIn: K.send - 0.05,
  sendLine2: K.let - 0.05,
  sendOut: DL.endIn,
  sparr: K.sparr,
  phone: PHONE,
  week: { in: K.andSo - 0.1, best: K.best, gone: K.gone, out: c0("H") - 0.08 },
  endIn: DL.endIn,
  tagline: DL.tagline,
  end: END_SECONDS,
};

/** the cover: frame 0's face-off, his jab on your gloves */
export const COVER_T = DA.jab - 0.09;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, GuardActor, number, number, Place][] = [];
export const PAIRS: [string, GuardActor, GuardActor, number, number][] = [];
for (const id of Object.keys(WORLDS) as WorldId[]) {
  const S = WORLDS[id];
  const [t0, t1] = spans(id);
  const men = [S.p, S.a, S.e].filter(Boolean) as GuardActor[];
  ([["p", S.p], ["a", S.a], ["e", S.e]] as [string, GuardActor | null][]).forEach(([k, m]) => m && BOUNDED.push([id + k, m, S.W.at(t0), S.W.at(t1), S.place]));
  for (let i = 0; i < men.length; i++) for (let j = i + 1; j < men.length; j++) PAIRS.push([id, men[i], men[j], S.W.at(t0), S.W.at(t1)]);
}
