import { STANCE, Track } from "../SparrFiveReel/actor";
import { PressActor } from "../SparrPressReel/actor";

/**
 * SparrReadReel — «بتقرأه؟ ولا حافظه؟» (reading him, or just memorised him). Built 2026-11-26 on
 * Musab's ElevenLabs Fahad take of 2026-11-25 17:18 (72.7 s, raw). Every onset below is from
 * build/aligned.json (168 words). NO MUSIC.
 *
 * A reel ABOUT Sparr, in #13's shape: the fighter's problem first, the app named at 25 s, shown
 * in three numbered steps, the empty map said out loud, a send that is also the activation.
 *
 * THE DEVICE: the GHOST. A pale copy of a man that throws his punch before he does. With a
 * partner you have memorised the ghost is always right. With a man you have never met there is
 * no ghost, only «؟».
 *
 * RING worlds: the hero («إنت», bone body, red gloves) on +x facing -x, the other man on -x.
 * Camera az 0 = on +z: profile, the hero screen-right. Every actor is authored in REAL seconds.
 */

export const FPS = 30;
export const END_SECONDS = 75.0;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2; // the man on +x faces -x
export const AF = PI / 2; // the man on -x faces +x
type V2 = [number, number];

/* ------------------------------------------------------------ the words -- */
export const K = {
  youKnow: 0.0, // «بتعرف»
  thatOne: 0.46, // «هداك»
  player: 0.82, // «اللاعب»
  memorised: 1.36, // «حافظ»
  all: 1.7, // «كل»
  hisMoves: 1.92, // «حركاته؟»
  before: 3.02, // «قبل»
  throws: 3.4, // «يرمي،»
  you: 4.34, // «إنت»
  know: 4.5, // «عارف»
  what: 4.9, // «شو»
  will: 5.06, // «رح»
  throw2: 5.26, // «يرمي.»
  thisNot: 5.93, // «هاد مش»
  became: 6.68, // «صرت»
  read: 6.86, // «تقرأ»
  opponent: 7.22, // «الخصم.»
  youJust: 7.98, // «إنت»
  just: 8.24, // «بس»
  memo: 8.44, // «حافظه.»
  twoYears0: 9.28, // «صار لك»
  twoYears: 9.68, // «سنتين»
  play: 10.06, // «بتلعب»
  sparring: 10.44, // «سبارينغ»
  withSame: 10.94, // «مع»
  same: 11.12, // «نفس»
  four: 11.4, // «الأربع»
  guys: 11.8, // «شباب.»
  andThey: 12.44, // «وهم»
  too: 12.72, // «كمان»
  memoYou: 13.06, // «حافظينك.»
  pro: 14.06, // «المحترف»
  beforeEvery: 14.8, // «قبل»
  every: 15.16, // «كل»
  fight: 15.44, // «نزال»
  changes: 15.86, // «بغيّر»
  partners: 16.24, // «شركاء»
  sparring2: 16.76, // «السبارينغ.»
  youNo: 17.75, // «إنت»
  have: 18.16, // «عندك»
  camp: 18.44, // «معسكر.»
  but: 19.28, // «بس»
  thePlayer: 19.48, // «اللاعب»
  missing: 20.04, // «ناقصك»
  maybe: 20.6, // «ممكن»
  be: 20.88, // «يكون»
  away: 21.32, // «بعد»
  minutes: 21.56, // «دقايق»
  fromYou: 22.12, // «منك،»
  andNo: 22.72, // «وما»
  thing: 23.26, // «إشي»
  introduces: 23.5, // «بعرّفك»
  toHim: 24.04, // «عليه.»
  thisIs: 24.59, // «هاد»
  sparr: 25.16, // «Sparr.»
  three: 25.96, // «ثلاث»
  steps: 26.22, // «خطوات،»
  third: 27.0, // «والثالثة»
  isWhat: 28.0, // «هي اللي»
  makesIt: 28.24, // «بتخليه»
  work: 28.74, // «يشتغل.»
  first: 29.44, // «أول»
  step1: 29.72, // «خطوة:»
  open: 30.37, // «بتفتحه،»
  shows: 31.12, // «بتطلعلك»
  map: 31.58, // «خريطة.»
  onIt: 32.29, // «عليها»
  players: 32.66, // «اللاعبين»
  sessions: 33.22, // «والجلسات»
  around: 33.92, // «حواليك.»
  andEach: 34.68, // «وكل»
  each: 35.02, // «لاعب:»
  sport: 35.61, // «رياضته،»
  weight: 36.42, // «وزنه،»
  level: 37.08, // «ومستواه.»
  second: 37.96, // «ثاني»
  step2: 38.28, // «خطوة:»
  found: 38.86, // «لقيت»
  session: 39.14, // «جلسة»
  sparring3: 39.5, // «سبارينغ؟»
  join: 40.24, // «بتنضم.»
  notFound: 40.99, // «ما»
  notFound2: 41.18, // «لقيت؟»
  post: 41.86, // «نزّل»
  yours: 42.2, // «جلستك:»
  time: 42.94, // «الوقت،»
  place: 43.58, // «المكان،»
  intensity: 44.37, // «وشدّة»
  sparring4: 44.76, // «السبارينغ.»
  light: 45.6, // «خفيف،»
  hard: 46.3, // «قوي،»
  or: 46.91, // «أو»
  war: 47.1, // «حرب.»
  invite: 47.69, // «واعزم»
  nearest: 48.14, // «أقرب»
  five: 48.48, // «خمس»
  players2: 48.8, // «لاعبين»
  onYou: 49.22, // «عليك.»
  third2: 49.88, // «والثالثة،»
  andThis: 50.92, // «وهاي»
  most: 51.24, // «أهم»
  one: 51.62, // «وحدة:»
  may: 52.28, // «ممكن»
  openMap: 52.52, // «تفتح»
  theMap: 52.88, // «الخريطة»
  findIt: 53.38, // «وتلاقيها»
  empty: 53.9, // «فاضية»
  yourArea: 54.28, // «بمنطقتك.»
  thisNot2: 55.21, // «هاد»
  means: 55.66, // «معناه»
  noBoxers: 56.46, // «ملاكمين»
  nearYou: 57.0, // «عندك.»
  means2: 57.71, // «معناه»
  thatYou: 58.5, // «إنك»
  firstOne: 58.76, // «أول»
  oneMan: 59.14, // «واحد.»
  soDont: 59.88, // «فلا»
  install: 60.12, // «تنزّله»
  alone: 60.62, // «لحالك.»
  send: 61.26, // «ابعت»
  thisReel: 61.6, // «هالريل»
  toSame: 61.96, // «لنفس»
  four2: 62.32, // «الأربع»
  guys2: 62.7, // «شباب،»
  installIt: 63.27, // «ونزّلوه»
  together: 63.86, // «سوا.»
  andPost: 64.28, // «ونزّلوا»
  session2: 64.76, // «جلسة»
  one2: 65.12, // «وحدة،»
  from: 65.6, // «من»
  tonight: 65.82, // «الليلة»
  tomorrow: 66.22, // «لبكرا:»
  we: 66.81, // «إحنا»
  areFour: 67.1, // «أربعة،»
  missingUs: 67.79, // «وناقصنا»
  fifth: 68.24, // «خامس.»
  sparr2: 69.14, // «Sparr.»
  free: 69.95, // «ببلاش،»
  on: 70.75, // «على»
  apple: 70.98, // «آبل»
  store: 71.28, // «ستور»
  google: 71.92, // «وجوجل»
  playStore: 72.28, // «بلاي.»
  voEnd: 72.55,
};

/* ---------------------------------------------------------------- worlds -- */

export type WorldId = "A" | "C" | "D" | "E" | "F";
export type Kind = "ring" | "map";
/** a pale copy of `of` that throws the punch landing at `land` from `from` on, and waits there */
export type Ghost = { of: "p" | "a"; from: number; throwAt: number; land: number; name: string; tag?: boolean };
export type World = {
  id: WorldId;
  kind: Kind;
  p: PressActor;
  a: PressActor | null;
  ghosts: Ghost[];
  shakes: [number, number][];
};

const live = (x: PressActor, t0: number, t1: number, bounce = 0.014, heels = 0.6, sway = 1) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, sway);
};
const man = (x: number, z: number, facing: number, phase = 0, bounce = 0.013) => {
  const m = new PressActor(x, z, facing, STANCE.neutral);
  m.phase = phase;
  live(m, -2, -1.9, bounce, 0.6);
  return m;
};

/** the moment a punch thrown at `t` arrives */
export const landOf = (t: number, slow = 1) => t + 0.19 * slow;
const unit = (a: V2, b: V2): V2 => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};
type PK = "jab" | "cross" | "hook" | "upper";
/** a punch from `from` that lands on `to` at `land` */
const hitAt = (from: PressActor, to: PressActor, land: number, kind: PK, mag: number, slow = 1, power = 1.1) => {
  from.punch(land - 0.19 * slow, kind, power, slow);
  const d = unit(from.pos(), to.pos());
  to.push(land, d[0], d[1], mag, 0.5 + mag * 2.2);
};
/** thrown, and it does not land */
const miss = (m: PressActor, land: number, kind: PK, power = 1.15, slow = 1) => m.punch(land - 0.19 * slow, kind, power, slow);
const par = (m: PressActor, land: number) => m.parry(land - 0.12, "R", 1);
const orbit = (m: PressActor, c: V2, t: number, deg: number, dur = 0.45, dist?: number) => {
  const p = m.pos();
  const r = dist ?? Math.hypot(p[0] - c[0], p[1] - c[1]);
  const a = Math.atan2(p[1] - c[1], p[0] - c[0]) + (deg * PI) / 180;
  const n: V2 = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  m.moveTo(t, dur, n[0], n[1], PressActor.look(n[0], n[1], c));
};
const NAME: Record<PK, string> = { jab: "جاب", cross: "ستريت", hook: "هوك", upper: "أبركت" };

/* ------------------------------------------------------------------ cuts -- */
const TC = K.twoYears0 - 0.08;
const TD = K.pro - 0.08;
const TE = K.youNo - 0.08;
const TUI = K.first - 0.08;
const TF = K.we - 0.08;
const TEND = K.sparr2 - 0.08;
export const T_ = { TC, TD, TE, TUI, TF, TEND };

export const CUTS: [number, WorldId][] = [
  [-9, "A"],
  [TC, "C"],
  [TD, "D"],
  [TE, "E"],
  [TF, "F"],
];
/** which 3D world is on (the UI and the end card sit over E and F) */
export const worldAt = (t: number): WorldId => {
  let id: WorldId = "A";
  for (const [a, w] of CUTS) if (t >= a) id = w;
  if (t >= TUI && t < TF) return "E";
  return id;
};
export const spanOf = (id: WorldId): [number, number] => {
  const i = CUTS.findIndex((c) => c[1] === id);
  const a = Math.max(0, CUTS[i][0]);
  const b = id === "E" ? TUI : id === "F" ? TEND + 0.6 : CUTS[i + 1][0];
  return [a, b];
};

/* ---------------- A · the man you have memorised (0–TC) -- */
export const A: World = { id: "A", kind: "ring", p: man(0.5, 0, PF), a: man(-0.55, 0, AF, 1.4, 0.012), ghosts: [], shakes: [] };
export const DA = {
  /** the big one: the ghost throws, the room waits, then he does */
  bigGhost: K.before + 0.06,
  bigLand: 4.62,
  bigSlow: 1.25,
  counter: K.will + 0.16, // your answer, on «رح يرمي»
  counterSlow: 1.15,
  strip: K.thisNot, // the three things he always does, as a strip
  stripOut: TC - 0.25,
  loop: [] as [number, PK][],
  handsDown: [6.1, 8.95] as [number, number],
};
{
  const { p: hero, a } = A;
  const rival = a as PressActor;
  rival.alive.go(-1.9, -1.8, 0.6);
  /** he throws `kind` to land at `land`; its ghost has been standing there since `lead` earlier */
  const known = (land: number, kind: PK, lead: number, slow = 1, power = 1.15) => {
    miss(rival, land, kind, power, slow);
    A.ghosts.push({ of: "a", from: land - 0.19 * slow - lead, throwAt: land - 0.19 * slow, land, name: NAME[kind] });
  };
  // frame 0: his jab's ghost is already out. You are already off it.
  known(0.62, "jab", 0.75);
  hero.slip(0.36, 1, 0.13);
  hitAt(hero, rival, 0.98, "jab", 0.06);
  // «حافظ»: the right hand. You were gone before it left.
  known(1.66, "cross", 0.5, 1, 1.25);
  hero.pull(1.36, 1);
  hitAt(hero, rival, 2.04, "cross", 0.1, 1, 1.2);
  // «حركاته»: the hook. Under it.
  known(2.66, "hook", 0.5, 1, 1.2);
  hero.roll(2.44, 1, 0.8);
  hitAt(hero, rival, 3.0, "hook", 0.08, 1, 1.15);
  rival.stepAway(3.06, hero.pos(), 0.16, 0.3);
  rival.stepToward(3.5, hero.pos(), 0.16, 0.3);
  // «قبل ما يرمي… إنت عارف شو رح يرمي»: the ghost throws at 3.08. He throws at 4.4.
  rival.feint(3.72, 0.7);
  rival.charge.go(3.9, 4.3, 0.8);
  rival.charge.go(4.34, 4.44, 0);
  miss(rival, DA.bigLand, "cross", 1.3, DA.bigSlow);
  A.ghosts.push({ of: "a", from: DA.bigGhost, throwAt: DA.bigLand - 0.19 * DA.bigSlow, land: DA.bigLand, name: NAME.cross, tag: true });
  hero.slip(4.26, 1, 0.16);
  hitAt(hero, rival, DA.counter, "cross", 0.2, DA.counterSlow, 1.3);
  rival.cover.go(5.5, 5.7, 0.5);
  rival.cover.go(5.95, 6.2, 0);
  // «هاد مش إنك صرت تقرأ الخصم. إنت بس حافظه.»: the same three, again, and you with your hands down
  hero.drop(DA.handsDown[0], DA.handsDown[1], "L", 0.3);
  hero.drop(DA.handsDown[0], DA.handsDown[1], "R", 0.3);
  const loop: [number, PK][] = [
    [6.62, "jab"],
    [7.2, "cross"],
    [7.82, "hook"],
    [8.5, "jab"],
    [9.02, "cross"],
  ];
  DA.loop = loop;
  for (const [l, k] of loop) known(l, k, 0.42);
  hero.slip(6.4, 1, 0.12);
  hero.pull(6.94, 0.9);
  hero.roll(7.62, 1, 0.75);
  hero.slip(8.28, 1, 0.12);
  hero.pull(8.78, 0.9);
}

/* ------------- C · two years, the same four (TC–TD) -- */
export const C: World = { id: "C", kind: "ring", p: man(0.5, 0, PF), a: man(-0.55, 0, AF, 1.4, 0.012), ghosts: [], shakes: [] };
/** the other three: they are waiting their turn, as they have for two years */
export const C_REST: PressActor[] = [man(-1.0, -1.7, 0.25, 0.7, 0.008), man(0.08, -1.9, 0, 2.1, 0.009), man(1.1, -1.7, -0.25, 2.8, 0.007)];
export const DC = {
  count: K.twoYears0, // the round counter
  countTo: K.sparring + 0.3,
  countOut: K.andThey - 0.2,
  nums: [K.same + 0.08, K.same + 0.26, K.four + 0.1, K.four + 0.3] as number[],
  numsOut: K.andThey - 0.15,
  land: 13.56, // «حافظينك»: his answer is waiting where your cross ends
  slow: 1.35,
};
{
  const { p: hero, a } = C;
  const mate = a as PressActor;
  C_REST.forEach((m) => m.alive.go(-1.9, -1.8, 0.45));
  // the round you have had eight hundred times
  miss(mate, 9.62, "jab", 1.05);
  hero.parry(9.5, "R", 1);
  miss(hero, 10.0, "jab", 1.05);
  par(mate, 10.0);
  miss(mate, 10.5, "jab", 1.05);
  hero.slip(10.3, 1, 0.11);
  miss(hero, 10.86, "cross", 1.15);
  mate.pull(10.6, 0.9);
  orbit(mate, hero.pos(), 11.1, 14, 0.4);
  hero.turnToward(11.3, 0.35, mate.pos());
  mate.feint(11.9, 0.7);
  // «وهم كمان حافظينك»: YOUR ghost goes first this time. He is off it before you move.
  const jab = 12.98;
  const cross = 13.3;
  miss(hero, jab, "jab", 1.1);
  C.ghosts.push({ of: "p", from: jab - 0.19 - 0.5, throwAt: jab - 0.19, land: jab, name: NAME.jab, tag: true });
  mate.slip(jab - 0.34, -1, 0.14);
  miss(hero, cross, "cross", 1.25);
  C.ghosts.push({ of: "p", from: cross - 0.19 - 0.42, throwAt: cross - 0.19, land: cross, name: NAME.cross, tag: true });
  mate.pull(cross - 0.36, 1);
  hitAt(mate, hero, DC.land, "cross", 0.21, DC.slow, 1.35);
  hero.cover.go(DC.land + 0.2, DC.land + 0.4, 0.6);
}

/* ------- D · the pro changes partners before every fight (TD–TE) -- */
/** three men you have never met, one after another, standing where the same man always stood */
export const D_SWAPS: [number, number] = [K.every - 0.02, K.partners - 0.04];
export const D_PARTNERS: PressActor[] = [man(-0.55, 0, AF, 1.4, 0.014), man(-0.64, 0, AF, 0.3, 0.008), man(-0.5, 0, AF, 2.2, 0.018)];
export const D_SPAN: [number, number][] = [
  [TD - 1, D_SWAPS[0]],
  [D_SWAPS[0], D_SWAPS[1]],
  [D_SWAPS[1], TE + 1],
];
export const D: World = { id: "D", kind: "ring", p: man(0.5, 0, PF), a: null, ghosts: [], shakes: [] };
export const DD = {
  boxes: K.pro + 0.1,
  out: TE - 0.2,
  q: [K.pro + 0.12, D_SWAPS[0] + 0.14, D_SWAPS[1] + 0.14] as number[],
  read: 17.1, // the third one, you READ
};
{
  const hero = D.p;
  const [p1, p2, p3] = D_PARTNERS;
  // one: a southpaw (drawn mirrored). His straight left is where your head always is.
  miss(hero, 14.36, "jab", 1.05);
  p1.slip(14.14, -1, 0.13);
  hitAt(p1, hero, 14.7, "cross", 0.13, 1, 1.25);
  // two: taller. You are short, and his jab is not.
  miss(hero, 15.5, "jab", 1.1);
  p2.pull(15.3, 0.8);
  hitAt(p2, hero, 15.84, "jab", 0.1, 1, 1.2);
  // three: shorter, and he comes in. This one you see: under the hook, and the right hand home.
  p3.stepToward(16.3, hero.pos(), 0.12, 0.26);
  miss(p3, 16.78, "hook", 1.2);
  hero.roll(16.58, 1, 0.85);
  hitAt(hero, p3, DD.read, "cross", 0.17, 1.1, 1.3);
}

/* ------------- E · no camp. He is minutes away. (TE–TUI) -- */
export const FAR: V2 = [-1.1, -5.6];
export const E: World = { id: "E", kind: "map", p: man(0, 0, PF), a: man(FAR[0], FAR[1], AF, 1.1, 0.012), ghosts: [], shakes: [] };
export const DE = {
  crane: K.but - 0.1,
  reveal: [K.but, K.maybe + 0.6] as [number, number],
  farOn: K.thePlayer + 0.1, // his light comes on
  line: [K.maybe + 0.15, K.fromYou + 0.2] as [number, number],
  lineTo: 0.62,
  mins: K.minutes,
  q: K.thing,
  connect: K.sparr, // the line closes on the name
  pingTo: K.sparr + 1.3,
  wordOut: K.three - 0.18,
  boxes: K.three,
  third: K.third,
  out: TUI,
};
{
  const { p: hero, a } = E;
  const far = a as PressActor;
  // «ما عندك معسكر»: the combination, at nobody
  miss(hero, 18.1, "jab", 1.05);
  miss(hero, 18.36, "cross", 1.2);
  hero.guardUp.go(18.7, 19.2, -0.05);
  hero.turnToward(21.0, 0.6, FAR);
  hero.guardUp.go(21.0, 21.5, 0);
  // he is doing the same thing, a few streets away
  for (const t of [19.8, 20.9, 22.4, 23.6]) {
    miss(far, t, "jab", 1.05);
    miss(far, t + 0.26, "cross", 1.2);
  }
  far.turnToward(25.3, 0.6, [0, 0]);
}

/* ---------- F · «إحنا أربعة، وناقصنا خامس» (TF–TEND) -- */
export const F: World = { id: "F", kind: "ring", p: man(0.5, 0, PF), a: man(-2.5, 0.25, AF, 0.9, 0.012), ghosts: [], shakes: [] };
/** the four, on the ropes behind you */
export const F_REST: PressActor[] = [man(-0.95, -1.7, 0.2, 0.7, 0.007), man(0.1, -1.9, 0, 2.1, 0.008), man(1.1, -1.7, -0.25, 2.8, 0.006)];
export const SPOT: V2 = [-0.56, 0];
export const DF = {
  chip: K.we,
  spot: K.we + 0.05, // the place opposite you, marked and empty
  walk: K.missingUs - 0.1,
  five: K.fifth + 0.1, // 4/5 → 5/5
  touch: K.fifth + 0.62,
};
{
  const { p: hero, a } = F;
  const fifth = a as PressActor;
  F_REST.forEach((m) => m.alive.go(-1.9, -1.8, 0.45));
  fifth.moveTo(DF.walk, 0.45, -1.5, 0.12);
  fifth.moveTo(DF.walk + 0.45, 0.45, SPOT[0], SPOT[1]);
  hero.punch(DF.touch - 0.19 * 1.6, "jab", 0.8, 1.6);
  fifth.punch(DF.touch - 0.19 * 1.6, "jab", 0.8, 1.6);
  F.shakes.push([DF.touch, 0.07]);
}

/* ------------------------------------------------------------ registry -- */
export const WORLDS: Record<WorldId, World> = { A, C, D, E, F };
/** every man who can be hit in a world, for the shake and the flash */
export const menOf = (w: World): PressActor[] => {
  if (w.id === "D") return [w.p, ...D_PARTNERS];
  return [w.p, w.a].filter(Boolean) as PressActor[];
};
export const WHIPS: number[] = [TC, TD, D_SWAPS[0], D_SWAPS[1], TE, TF];

/* ------------------------------------------------------------- the app -- */

export type PageId = "map" | "profile" | "session" | "map2" | "host" | "what" | "invite" | "map3" | "empty" | "host2";
/** the app pages, one after another (TUI–TF) */
export const PAGES: [number, PageId][] = [
  [TUI, "map"],
  [K.andEach - 0.06, "profile"],
  [K.second - 0.08, "session"],
  [K.notFound - 0.06, "map2"],
  [K.post + 0.1, "host"],
  [K.intensity - 0.04, "what"],
  [K.invite - 0.06, "invite"],
  [K.third2 - 0.08, "map3"],
  [K.findIt, "empty"],
  [K.andPost + 0.12, "host2"],
];
export const pageAt = (t: number): { id: PageId; t0: number; t1: number } => {
  let i = 0;
  for (let k = 0; k < PAGES.length; k++) if (t >= PAGES[k][0]) i = k;
  return { id: PAGES[i][1], t0: PAGES[i][0], t1: PAGES[i + 1]?.[0] ?? TF };
};
export const inUI = (t: number) => t >= TUI && t < TF;

/** the three steps, as the tracker names them */
export const STEPS: { at: number; title: string }[] = [
  { at: K.first, title: "افتح الخريطة" },
  { at: K.second, title: "انضم، أو نزّل جلستك" },
  { at: K.third2, title: "؟" },
];
/** the third box opens on «إنك أول واحد» */
export const STEP3_OPEN = K.firstOne;
export const STEP3_TITLE = "إنت أول واحد";

export const UI = {
  // step one
  pingPlayers: K.players,
  pingSessions: K.sessions,
  radius: K.around,
  chips: [K.sport, K.weight, K.level] as number[],
  // step two
  joinTap: K.join + 0.05,
  hostGlow: K.notFound,
  hostTap: K.post - 0.02,
  rows: [K.time, K.place] as number[],
  levels: [K.light, K.hard, K.war] as number[],
  checks: [0, 1, 2, 3, 4].map((i) => K.nearest + i * 0.2),
  sendTap: K.onYou + 0.12,
  // step three
  vanish: [K.findIt, K.yourArea] as [number, number],
  hidden: [K.thisNot2 + 0.15, K.nearYou] as [number, number], // the boxers who are there, and not on the map
  you: K.firstOne, // your pin
  planes: K.send + 0.05,
  land: [K.toSame, K.toSame + 0.3, K.four2 + 0.24, K.guys2 + 0.18] as number[],
  together: K.together,
  // the one session
  host2Tap: K.andPost + 0.06,
  dayRoll: K.tomorrow - 0.06,
};

export const END = {
  in: TEND,
  word: K.sparr2,
  free: K.free,
  search: K.sparr2 + 0.35,
  apple: K.apple,
  google: K.google,
  send: K.voEnd + 0.35,
};

/** the cover: the big ghost, standing in front of the man who has not thrown yet */
export const COVER_T = 3.86;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, PressActor, number, number, number][] = [
  ["Ap", A.p, 0, TC, 2.4],
  ["Aa", A.a as PressActor, 0, TC, 2.4],
  ["Cp", C.p, TC, TD, 2.4],
  ["Ca", C.a as PressActor, TC, TD, 2.4],
  ...C_REST.map((m, i) => [`Cr${i}`, m, TC, TD, 2.5] as [string, PressActor, number, number, number]),
  ["Dp", D.p, TD, TE, 2.4],
  ...D_PARTNERS.map((m, i) => [`D${i}`, m, D_SPAN[i][0], D_SPAN[i][1], 2.4] as [string, PressActor, number, number, number]),
  ["Fp", F.p, TF, TEND, 2.4],
  ...F_REST.map((m, i) => [`Fr${i}`, m, TF, TEND, 2.5] as [string, PressActor, number, number, number]),
];
export const PAIRS: [string, PressActor, PressActor, number, number, number?][] = [
  ["A", A.p, A.a as PressActor, 0, TC, 0.6],
  ["C", C.p, C.a as PressActor, TC, TD, 0.6],
  ...D_PARTNERS.map((m, i) => [`D${i}`, D.p, m, D_SPAN[i][0], D_SPAN[i][1], 0.6] as [string, PressActor, PressActor, number, number, number]),
  ["F", F.p, F.a as PressActor, DF.five, TEND, 0.6],
];
void Track;
void RING;
