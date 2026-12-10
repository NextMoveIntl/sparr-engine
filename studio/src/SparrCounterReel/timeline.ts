import { STANCE } from "../SparrFiveReel/actor";
import { PressActor } from "../SparrPressReel/actor";

/**
 * SparrCounterReel — «خصمك بستناك تغلط؟» (the counter-puncher), the short trial of 2026-11-28.
 * Engine-written script, free Microsoft voice (ar-JO-TaimNeural, 37.3 s, 71 words). Every onset
 * below is from work/2026-11-28-trial-short-counter-puncher/aligned.json. NO MUSIC.
 *
 * World: ring centred on the origin. The HERO («إنت», bone body, red gloves) stands on +x facing
 * -x, the man who waits on -x facing +x. Camera az 0 = on +z: profile, the hero screen-right.
 * Built on the pressure-fighter reel's machinery (PressActor, ring, props).
 */

export const FPS = 30;
export const END_SECONDS = 39.8;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2; // the man on +x faces -x
export const AF = PI / 2; // the man on -x faces +x

/* ------------------------------------------------------------ the words -- */
export const K = {
  opponent: 0.1, // «خصمك»
  waits: 0.56, // «بستناك»
  slip: 1.1, // «تغلط؟»
  youThrow: 2.33, // «بترمي»
  jab: 2.81, // «جاب،»
  comesBack: 3.38, // «بيرجع»
  onYou: 3.85, // «عليك»
  straight: 4.18, // «بستريت.»
  youLeave: 5.64, // «وبتطلع»
  round: 6.5, // «الجولة»
  feeling: 6.93, // «حاسس»
  faster: 7.67, // «أسرع»
  thanYou: 8.04, // «منك.»
  but: 9.14, // «بس»
  he: 9.4, // «هو»
  not: 9.61, // «مش»
  faster2: 9.81, // «أسرع»
  thanYou2: 10.19, // «منك.»
  he2: 11.31, // «هو»
  knows: 11.53, // «حافظ»
  thePunch: 11.99, // «الضربة»
  that: 12.42, // «اللي»
  always: 12.62, // «دايماً»
  youStart: 12.94, // «بتبدأ»
  withIt: 13.34, // «فيها،»
  andSits: 14.04, // «وقاعد»
  waitsForIt: 14.48, // «بستناها.»
  soDo: 15.96, // «فاعمل»
  feint: 16.32, // «فينت»
  before: 16.74, // «قبل»
  enter: 17.15, // «تدخل.»
  move: 18.48, // «حرّك»
  shoulder: 18.74, // «كتفك»
  asIf: 19.24, // «كأنك»
  will: 19.69, // «رح»
  hit: 19.84, // «تضرب،»
  letHim: 20.44, // «وخليه»
  answer: 21.01, // «يرد»
  on: 21.38, // «على»
  aPunch: 21.56, // «ضربة»
  never: 21.97, // «ما»
  came: 22.13, // «إجت.»
  then: 23.21, // «وبعدها»
  goIn: 23.81, // «ادخل»
  you: 24.14, // «إنت.»
  butBag: 25.32, // «بس»
  bag: 25.67, // «الكيس»
  doesnt: 26.04, // «ما»
  answerYou: 26.19, // «بيرد»
  onYou2: 26.54, // «عليك،»
  youNeed: 27.29, // «بدك»
  someone: 27.55, // «حدا»
  standing: 27.92, // «واقف»
  inFront: 28.29, // «قدامك.»
  onSparr: 29.58, // «على»
  sparr: 29.84, // «سبار»
  youCan: 30.28, // «بتقدر»
  find: 30.8, // «تلاقي»
  player: 31.22, // «لاعب»
  near: 31.63, // «قريب»
  nearYou: 32.04, // «منك.»
  send: 33.14, // «ابعتها»
  toWho: 33.65, // «للي»
  always2: 33.95, // «دايماً»
  hitsFirst: 34.28, // «بيضرب»
  first: 34.73, // «أول،»
  andComes: 35.44, // «وبييجيه»
  reply: 36.09, // «الرد.»
  voEnd: 37.27,
};

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "A" | "B" | "H" | "I" | "J";
const TB = K.soDo - 0.07;
const TH = K.butBag - 0.07;
const TI = K.onSparr - 0.1;
const TJ = K.send - 0.08;
export const CUTS: [number, WorldId][] = [
  [0, "A"],
  [TB, "B"],
  [TH, "H"],
  [TI, "I"],
  [TJ, "J"],
];
/** boundaries that are not whip-pans */
export const SOFT_CUTS: number[] = [TI, TJ];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "A";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

type V2 = [number, number];
const pair = (px: number, ax: number, z = 0) => {
  const p = new PressActor(px, z, PF, STANCE.neutral);
  const a = new PressActor(ax, z, AF, STANCE.neutral);
  a.phase = 1.4;
  return { p, a };
};
const live = (x: PressActor, t0: number, t1: number, bounce = 0.014, heels = 0.6, sway = 1) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, sway);
};
/** the moment a punch thrown at `t` arrives */
export const landOf = (t: number, slow = 1) => t + 0.19 * slow;
const unit = (a: V2, b: V2): V2 => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};
/** a punch from `from` that lands on `to` at `land`: he is driven the way the punch travels */
const hitAt = (from: PressActor, to: PressActor, land: number, kind: "jab" | "cross" | "hook" | "upper", mag: number, slow = 1, power = 1.1) => {
  from.punch(land - 0.19 * slow, kind, power, slow);
  const d = unit(from.pos(), to.pos());
  to.push(land, d[0], d[1], mag, 0.5 + mag * 2.2);
};
/** the counter: you lead with the jab, his head is gone, his straight comes back over it */
const countered = (hero: PressActor, rival: PressActor, jabAt: number, land: number, mag = 0.12) => {
  hero.punch(jabAt, "jab", 1);
  rival.slip(jabAt + 0.06, 1, 0.1);
  hitAt(rival, hero, land, "cross", mag, 1, 1.25);
};
/** punches that find nobody: [time it would have landed, x, z of where the head was] */
export const MISSES: [number, number, number][] = [];
/** the fix: the shoulder goes, he answers a punch that never came, and then you go in */
const feinted = (hero: PressActor, rival: PressActor, feintAt: number, biteAt: number, goAt: number) => {
  hero.feint(feintAt, 1.2);
  rival.punch(biteAt, "cross", 1.3, 1.1);
  const was = hero.pos();
  hero.stepAway(biteAt - 0.08, rival.pos(), 0.2, 0.3);
  hero.pull(biteAt + 0.02, 0.9);
  MISSES.push([landOf(biteAt, 1.1), was[0] - 0.05, was[1]]);
  // all his weight went where you were
  rival.lean.go(biteAt + 0.1, biteAt + 0.32, 0.13);
  rival.alive.go(biteAt + 0.2, biteAt + 0.45, 0.3);
  rival.lean.go(goAt - 0.15, goAt + 0.2, 0.04);
  hero.stepToward(goAt - 0.26, rival.pos(), 0.2, 0.26);
  hitAt(hero, rival, goAt + 0.12, "jab", 0.07);
  hitAt(hero, rival, goAt + 0.46, "cross", 0.15, 1, 1.3);
  rival.lean.go(goAt + 0.5, goAt + 0.9, 0);
  rival.alive.go(goAt + 0.9, goAt + 1.3, 0.8);
};

/* ----------------- A · the hook and the round you always lose (0–TB) -- */
// frame 0: your jab is already out and his straight is already on its way back. Twice more on
// the words. The room stops on «بس». Then the same jab, slowly, with the line it always takes.
export const WA = pair(0.5, -0.55);
export const DA = {
  first: 0.48, // the counter that lands under the hook
  second: K.straight + 0.1,
  faster: K.faster, // «أسرع منك؟» over him
  stop: K.but, // the room stops
  not: K.not,
  back: K.he2, // the house comes back
  line: K.thePunch, // the line of your first punch is drawn
  always: K.always,
  load: K.andSits - 0.1, // his right hand is already loaded
  waiting: K.waitsForIt,
  third: K.waitsForIt + 0.62,
};
{
  const { p: hero, a: rival } = WA;
  live(hero, -1, -0.9, 0.013, 0.6);
  live(rival, -1, -0.9, 0.004, 0.2, 0.5);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.02);
  // frame 0: already in it
  countered(hero, rival, -0.13, DA.first, 0.11);
  hero.stepAway(0.95, rival.pos(), 0.22, 0.4);
  hero.stepToward(1.75, rival.pos(), 0.22, 0.4);
  // «بترمي جاب»: he takes it on the glove
  hero.punch(K.jab - 0.12, "jab", 1);
  rival.parry(K.jab - 0.02, "R", 1);
  // «بيرجع عليك بستريت»
  countered(hero, rival, K.onYou - 0.1, DA.second, 0.14);
  // «وبتطلع من الجولة حاسس إنه أسرع منك»
  hero.stepAway(K.youLeave - 0.5, rival.pos(), 0.3, 0.5);
  hero.alive.go(K.youLeave, K.youLeave + 0.5, 0.45);
  hero.bounce.go(K.youLeave, K.youLeave + 0.5, 0.003);
  hero.sag.go(K.youLeave + 0.1, K.youLeave + 0.9, 0.7);
  // «بس…»: the room stops; his head comes up
  rival.alive.go(DA.stop - 0.2, DA.stop + 0.2, 0.3);
  hero.sag.go(DA.stop + 0.5, DA.not + 0.5, 0.25);
  hero.sag.go(DA.back - 0.5, DA.back, 0);
  live(hero, DA.back - 0.4, DA.back, 0.012, 0.55);
  rival.alive.go(DA.back - 0.3, DA.back, 0.8);
  hero.stepToward(DA.back - 0.35, rival.pos(), 0.3, 0.4);
  // «الضربة اللي دايماً بتبدأ فيها»: the same jab, drawn out, then again at speed
  hero.punch(DA.line - 0.12, "jab", 1, 2.0);
  rival.parry(DA.line + 0.2, "R", 1);
  hero.punch(K.youStart - 0.05, "jab", 1);
  rival.parry(K.youStart + 0.05, "R", 1);
  // «وقاعد بستناها»: his right hand is loaded before you move
  rival.charge.go(DA.load, DA.load + 0.4, 0.9);
  rival.charge.go(DA.third - 0.26, DA.third - 0.16, 0);
  countered(hero, rival, DA.third - 0.38, DA.third, 0.15);
}

/* ------------------------------- B · the feint (TB–TH) -- */
// the shoulder goes and the punch does not. He answers it anyway — at nothing. Then you go in.
export const WB = pair(0.5, -0.55);
export const DB = {
  feint: K.feint,
  shoulder: K.shoulder,
  bite: K.answer - 0.12,
  miss: 0,
  go: K.goIn,
};
{
  const { p: hero, a: rival } = WB;
  live(hero, -1, -0.9, 0.013, 0.6);
  live(rival, -1, -0.9, 0.004, 0.2, 0.5);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.02);
  rival.charge.go(-1, -0.9, 0.7);
  // «فاعمل فينت»: he flinches at it
  hero.feint(DB.feint - 0.04, 1.2);
  rival.pull(DB.feint + 0.06, 0.45);
  // «قبل ما تدخل»
  hero.feint(K.enter - 0.02, 0.8);
  // «حرّك كتفك كأنك رح تضرب»
  hero.feint(DB.shoulder - 0.02, 1.2);
  rival.pull(DB.shoulder + 0.08, 0.35);
  // «وخليه يرد على ضربة ما إجت» … «وبعدها ادخل إنت»
  rival.charge.go(DB.bite - 0.05, DB.bite + 0.08, 0);
  feinted(hero, rival, K.hit - 0.04, DB.bite, DB.go);
  DB.miss = MISSES[MISSES.length - 1][0];
}

/* --------------------------- H · the bag (TH–TI) -- */
// a heavy bag on the open floor. You feint at it. Nothing comes back.
export const BAG: V2 = [-0.32, 0];
export const WH = { p: new PressActor(0.45, 0, PF, STANCE.neutral), a: null as PressActor | null };
export const BAG_HITS: [number, number][] = [];
{
  const hero = WH.p;
  live(hero, -1, -0.9, 0.013, 0.6);
  hero.punch(TH + 0.1, "jab", 1.05);
  BAG_HITS.push([landOf(TH + 0.1), 0.06]);
  hero.punch(TH + 0.34, "cross", 1.2);
  BAG_HITS.push([landOf(TH + 0.34), 0.13]);
  // «ما بيرد عليك»: the feint, and the bag just hangs there
  hero.feint(K.answerYou - 0.02, 1.2);
  hero.feint(K.onYou2 + 0.1, 1);
  hero.alive.go(K.youNeed - 0.2, K.youNeed + 0.2, 0.5);
  hero.guardUp.go(K.youNeed - 0.1, K.youNeed + 0.3, -0.07);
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

/* ------------------------------------------- I · the app (TI–TJ) -- */
export const PHONE = {
  in: K.sparr + 0.5,
  pins: [K.find - 0.1, K.find + 0.05, K.find + 0.2] as [number, number, number],
  profile: K.player,
  out: TJ + 0.02,
};

/* ------------- J · the one you send it to; and the answer to frame 0 (TJ–END) -- */
export const WJ = pair(0.5, -0.55);
export const DJ = {
  sendIn: K.send,
  sendOut: K.hitsFirst + 0.35,
  endIn: K.voEnd + 0.08,
  tagline: K.voEnd + 0.45,
};
{
  const { p: hero, a: rival } = WJ;
  live(hero, -1, -0.9, 0.013, 0.6);
  live(rival, -1, -0.9, 0.004, 0.2, 0.5);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.02);
  rival.charge.go(-1, -0.9, 0.7);
  hero.feint(TJ + 0.3, 1);
  rival.pull(TJ + 0.4, 0.35);
  rival.charge.go(K.always2 - 0.1, K.always2 + 0.05, 0);
  feinted(hero, rival, K.always2 - 0.3, K.always2, K.first + 0.1);
  hero.stepAway(K.andComes + 0.2, rival.pos(), 0.25, 0.4);
}

/* ------------------------------------------------------------- casting -- */
export const castOf = (w: WorldId): { p: PressActor | null; a: PressActor | null } => {
  switch (w) {
    case "A":
      return WA;
    case "B":
      return WB;
    case "H":
      return WH;
    case "J":
      return WJ;
    default:
      return { p: null, a: null };
  }
};
export const menOf = (w: WorldId): PressActor[] => {
  const c = castOf(w);
  return [c.p, c.a].filter(Boolean) as PressActor[];
};

export const U = {
  hook: { pulse: K.waits, out: K.youThrow - 0.2 },
  sparr: K.sparr,
  phone: PHONE,
  endIn: DJ.endIn,
  tagline: DJ.tagline,
  end: END_SECONDS,
};

/** the cover: his straight coming back over your jab */
export const COVER_T = DA.second - 0.02;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, PressActor, number, number, number][] = [
  ["Ap", WA.p, -1, TB, 2.35],
  ["Aa", WA.a, -1, TB, 2.35],
  ["Bp", WB.p, TB, TH, 2.35],
  ["Ba", WB.a, TB, TH, 2.35],
  ["Jp", WJ.p, TJ, END_SECONDS, 2.35],
  ["Ja", WJ.a, TJ, END_SECONDS, 2.35],
];
export const PAIRS: [string, PressActor, PressActor, number, number, number?][] = [
  ["A", WA.p, WA.a, 0, TB, 0.82],
  ["B", WB.p, WB.a, TB, TH, 0.82],
  ["J", WJ.p, WJ.a, TJ, END_SECONDS, 0.82],
];
export const T_ = { TB, TH, TI, TJ };
