import { STANCE } from "../SparrFiveReel/actor";
import { PressActor } from "../SparrPressReel/actor";

/**
 * SparrRopeReel — «شريكك بالسبارينغ بطّل ييجي؟» (the partner who stopped coming). Built 2026-12-03 on
 * vo48.wav (70.48 s, ElevenLabs Fahad). Every onset is from aligned.json (153 words). NO MUSIC.
 * A convert reel in the Read reel's shape (model 2026-11-27, through its engine copy SparrBestReel).
 *
 * THE DEVICE: the ring's ROPES are your partners. A ring stands on four; yours had one. When he
 * stopped coming it went slack and lay on the canvas. Through the app four come in and the ring
 * stands on four; when one is missing one rope drops and the ring still stands.
 * Ring worlds: facing 0 = looking toward +z; PF = -x; AF = +x (sin t, cos t).
 */

export const FPS = 30;
export const END_SECONDS = 73.0;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const PF = -PI / 2;
export const AF = PI / 2;
type V2 = [number, number];

/* ------------------------------------------------------------ the words -- */
export const K = {
  partner: 0, // «شريكك»
  sparring0: 0.56, // «بالسبارينغ»
  stopped: 1.44, // «بطّل»
  coming: 1.8, // «ييجي؟»
  youCome: 2.48, // «بتيجي،»
  wrap: 3.28, // «بتلفّ»
  hands: 3.64, // «إيديك،»
  play: 4.19, // «وبتلعب»
  onBag: 4.64, // «عالكيس»
  alone: 5.08, // «لحالك.»
  he: 5.96, // «هو»
  gone: 6.12, // «غاب،»
  yourSparring: 6.68, // «وسبارينغك»
  gone2: 7.4, // «غاب»
  withHim: 7.68, // «معه.»
  problem: 8.36, // «المشكلة»
  not: 8.84, // «مش»
  inHim: 9.04, // «فيه.»
  problem2: 9.64, // «المشكلة»
  that: 10.36, // «إنك»
  no: 10.64, // «ما»
  was: 10.8, // «كان»
  had: 11.04, // «عندك»
  only: 11.48, // «غير»
  one: 11.68, // «واحد.»
  pro: 12.4, // «المحترف»
  camp: 12.88, // «بالمعسكر»
  usually: 13.68, // «عادةً»
  has: 14.24, // «عنده»
  three: 14.6, // «ثلاث»
  four: 14.88, // «أربع»
  partners: 15.2, // «شركاء»
  sparring1: 15.68, // «سبارينغ.»
  maybe: 16.48, // «وممكن»
  be: 16.76, // «يكون»
  there: 17.04, // «في»
  boxers: 17.2, // «ملاكمين»
  on: 17.84, // «على»
  away: 17.96, // «بُعد»
  minutes: 18.28, // «دقايق»
  fromYou: 18.8, // «منك،»
  andNot: 19.28, // «وما»
  knowThem: 19.52, // «بتعرفهم.»
  thisIs: 20.48, // «هاد»
  sparr: 21.04, // «Sparr.»
  threeSteps: 22.04, // «ثلاث»
  steps: 22.24, // «خطوات،»
  last: 23.04, // «وآخر»
  oneOf: 23.64, // «وحدة»
  is: 24.0, // «هي»
  most: 24.28, // «الأهم.»
  first: 25.08, // «الأولى:»
  open: 25.84, // «افتحه،»
  see: 26.52, // «وشوف»
  who: 26.88, // «مين»
  around: 27.04, // «حواليك»
  onMap: 27.44, // «على»
  map: 27.56, // «الخريطة،»
  players: 28.4, // «لاعبين»
  sessions: 28.96, // «وجلسات.»
  andEach: 29.8, // «وكل»
  player: 30.28, // «لاعب،»
  what: 30.76, // «شو»
  weight: 31.0, // «وزنه»
  andWhat: 31.44, // «وشو»
  level: 31.84, // «مستواه.»
  second: 32.64, // «الثانية:»
  isThere: 33.52, // «في»
  session: 33.68, // «جلسة»
  near: 33.96, // «قريبة؟»
  join: 34.64, // «انضمّ»
  toIt: 34.96, // «إلها.»
  none: 35.6, // «ما»
  noneQ: 35.76, // «في؟»
  host: 36.28, // «استضف»
  you: 36.72, // «إنت،»
  set: 37.28, // «حدّد»
  intensity: 37.68, // «الشدّة،»
  invite: 38.28, // «واعزم»
  nearest: 38.72, // «أقرب»
  five: 39.24, // «خمس»
  players2: 39.52, // «لاعبين.»
  third: 40.32, // «والثالثة:»
  may: 41.16, // «ممكن»
  openMap: 41.44, // «تفتح»
  theMap: 41.76, // «الخريطة»
  findIt: 42.32, // «وتلاقيها»
  empty: 42.88, // «فاضية»
  yourArea: 43.24, // «بمنطقتك.»
  thisNot: 44.12, // «هاد»
  means: 44.48, // «معناه»
  boxers2: 45.32, // «ملاكمين»
  nearYou: 45.88, // «عندك.»
  means2: 46.56, // «معناه»
  thatYou: 47.12, // «إنك»
  firstOne: 47.56, // «أول»
  oneMan: 47.92, // «واحد.»
  sendIt: 48.61, // «فابعثها»
  now: 49.12, // «هسا»
  toSame: 49.44, // «لنفس»
  theFour: 49.76, // «الأربع»
  guys: 50.16, // «شباب»
  who2: 50.52, // «اللي»
  youSee: 50.68, // «بتشوفهم»
  every: 51.28, // «كل»
  day: 51.48, // «يوم»
  onBag2: 51.68, // «عالكيس.»
  oneOfYou: 52.4, // «واحد»
  ofYou: 52.76, // «منكم»
  posts: 53.12, // «ينزّل»
  session2: 53.64, // «جلسة»
  single: 54.0, // «وحدة»
  tomorrow: 54.28, // «لبكرا،»
  rest: 54.84, // «والباقي»
  joinIt: 55.44, // «ينضمّوا»
  toIt2: 55.92, // «إلها.»
  tomorrow2: 56.52, // «بكرا،»
  instead: 57.08, // «بدل»
  partner2: 57.28, // «شريك»
  oneP: 57.68, // «واحد،»
  became: 58.24, // «صار»
  youHave: 58.44, // «عندك»
  fourP: 58.76, // «أربعة.»
  andIf: 59.32, // «وإذا»
  absent: 59.56, // «غاب»
  oneOfThem: 59.84, // «واحد»
  ofThem: 60.2, // «منهم،»
  theSparring: 60.72, // «السبارينغ»
  doesnt: 61.28, // «ما»
  vanish: 61.44, // «بغيب.»
  ten: 62.16, // «عشرة»
  sameHood: 62.48, // «بنفس»
  hood: 62.8, // «الحيّ؟»
  became2: 63.48, // «صار»
  youAll: 63.64, // «عندكم»
  club: 63.96, // «نادي.»
  sparr2: 64.72, // «Sparr»
  free: 65.12, // «ببلاش،»
  find: 65.92, // «بتلاقيه»
  onS: 66.43, // «على»
  apple: 66.56, // «آبل»
  store: 66.88, // «ستور»
  google: 67.28, // «وجوجل»
  play2: 67.72, // «بلاي.»
  dont: 68.24, // «لا»
  install: 68.44, // «تنزّله»
  alone2: 68.84, // «لحالك.»
  installAll: 69.6, // «نزّلوه»
  together: 70.0, // «سوا.»
  voEnd: 70.48,
};

/* ---------------------------------------------------------------- worlds -- */

export type WorldId = "A" | "B" | "C" | "D" | "E" | "F" | "H" | "I" | "J" | "K" | "L";
export type Kind = "ring" | "map" | "gym";
export type World = { id: WorldId; kind: Kind; p: PressActor; a: PressActor | null; shakes: [number, number][] };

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
const unit = (a: V2, b: V2): V2 => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};
type PK = "jab" | "cross" | "hook" | "upper";
const hitAt = (from: PressActor, to: PressActor, land: number, kind: PK, mag: number, slow = 1, power = 1.1) => {
  from.punch(land - 0.19 * slow, kind, power, slow);
  const d = unit(from.pos(), to.pos());
  to.push(land, d[0], d[1], mag, 0.5 + mag * 2.2);
};
const miss = (m: PressActor, land: number, kind: PK, power = 1.15, slow = 1) => m.punch(land - 0.19 * slow, kind, power, slow);
/** a walk of short re-planted steps to (x, z), facing `face` at the end */
const walk = (m: PressActor, t0: number, to: V2, face: number, stride = 0.5, dur = 0.36) => {
  const p = m.pos();
  const d = Math.hypot(to[0] - p[0], to[1] - p[1]);
  const n = Math.max(1, Math.ceil(d / stride));
  const head = Math.atan2(to[0] - p[0], to[1] - p[1]);
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    m.moveTo(t0 + (i - 1) * dur * 0.82, dur, p[0] + (to[0] - p[0]) * k, p[1] + (to[1] - p[1]) * k, i === n ? face : head);
  }
  return t0 + (n - 1) * dur * 0.82 + dur;
};

/* ------------------------------------------------------------------ cuts -- */
const TB = K.youCome - 0.08; // the bag
const TC = K.he - 0.08; // he's gone: the rope goes
const TD = K.problem - 0.08; // THE TURN: the lens goes over the ring
const TE = K.pro - 0.08; // a pro's camp
const TF = K.maybe - 0.08; // minutes away: the crane to the city
const TUI = K.first - 0.08; // the app
const TH = K.sendIt - 0.08; // the same four, on the bags
const TUI2 = K.oneOfYou - 0.08; // the host sheet
const TI = K.rest - 0.08; // they join
const TJ = K.tomorrow2 - 0.08; // tomorrow: four
const TJ2 = K.absent; // the jump cut: one of them is not there
const TK = K.ten - 0.08; // a gym
const TEND = K.sparr2 - 0.08; // the end card
const TL = K.dont - 0.08; // the send, over the ring of five
const TCARD = K.together + 0.9; // the last card
export const T_ = { TB, TC, TD, TE, TF, TUI, TH, TUI2, TI, TJ, TJ2, TK, TEND, TL, TCARD };

export const CUTS: [number, WorldId][] = [
  [-9, "A"],
  [TB, "B"],
  [TC, "C"],
  [TD, "D"],
  [TE, "E"],
  [TF, "F"],
  [TH, "H"],
  [TI, "I"],
  [TJ, "J"],
  [TK, "K"],
  [TL, "L"],
];
export const inUI = (t: number) => (t >= TUI && t < TH) || (t >= TUI2 && t < TI);
export const inEnd = (t: number) => t >= TEND && t < TL;
export const worldAt = (t: number): WorldId => {
  let id: WorldId = "A";
  for (const [a, w] of CUTS) if (t >= a) id = w;
  return id;
};
export const spanOf = (id: WorldId): [number, number] => {
  const i = CUTS.findIndex((c) => c[1] === id);
  const a = Math.max(0, CUTS[i][0]);
  let b = CUTS[i + 1]?.[0] ?? END_SECONDS;
  if (id === "F") b = TUI;
  if (id === "H") b = TUI2;
  if (id === "K") b = TEND;
  return [a, b];
};

/* ------------------------------------------------------------ the ropes -- */

/** a real ring's four ropes: 46, 76, 107, 137 cm. Index 3 is the top rope: «the one». */
export const TIERS = [0.46, 0.76, 1.07, 1.37];
/** an event on one rope: it goes slack (to 0) or comes tight (to 1) between t0 and t1 */
type RopeEv = { tier: number; t0: number; t1: number; to: number };
const ROPES: Partial<Record<WorldId, { start: number[]; ev: RopeEv[]; ghost?: number[] }>> = {};
/** 1 = tight, 0 = lying on the canvas; `snap` 0..1 is the flash just after it comes tight */
export const ropeState = (id: WorldId, t: number) => {
  const r = ROPES[id];
  const tight = [0, 0, 0, 0];
  const snap = [0, 0, 0, 0];
  const strung = [0, 0, 0, 0];
  if (!r) return { tight, snap, strung };
  for (let i = 0; i < 4; i++) {
    tight[i] = r.start[i] < 0 ? 0 : r.start[i];
    strung[i] = r.start[i] < 0 ? 0 : 1;
  }
  for (const e of r.ev) {
    if (t < e.t0) continue;
    strung[e.tier] = 1;
    const u = Math.min(1, (t - e.t0) / (e.t1 - e.t0));
    const from = tight[e.tier];
    if (e.to > from) {
      // coming tight: fast, with a little overshoot and a shudder
      const k = 1 - Math.pow(1 - u, 3);
      tight[e.tier] = from + (e.to - from) * k;
      const dt = t - e.t1;
      if (dt >= -0.05) snap[e.tier] = Math.max(snap[e.tier], Math.exp(-Math.max(0, dt) / 0.18));
    } else {
      // going slack: it sags slowly, then drops
      const k = u * u;
      tight[e.tier] = from + (e.to - from) * k;
    }
  }
  return { tight, snap, strung };
};
/** the shudder of a rope that has just come tight (m, at the middle) */
export const ropeWobble = (id: WorldId, t: number, tier: number) => {
  const r = ROPES[id];
  if (!r) return 0;
  let w = 0;
  for (const e of r.ev) {
    if (e.tier !== tier || e.to < 0.5) continue;
    const dt = t - e.t1;
    if (dt < 0 || dt > 1.2) continue;
    w += 0.06 * Math.exp(-dt / 0.22) * Math.sin(dt * 46);
  }
  return w;
};
export const ROPE_EVENTS = () => {
  const out: { w: WorldId; t: number; tier: number; to: number }[] = [];
  for (const [w, r] of Object.entries(ROPES)) for (const e of r!.ev) out.push({ w: w as WorldId, t: e.to > 0.5 ? e.t1 : e.t0, tier: e.tier, to: e.to });
  return out;
};

/* ---------------- A · the one you had (0–TB): one rope, two men in the exchange -- */
export const A: World = { id: "A", kind: "ring", p: man(0.5, 0, PF), a: man(-0.55, 0, AF, 1.4, 0.012), shakes: [] };
ROPES.A = { start: [-1, -1, -1, 1], ev: [] };
{
  const { p: hero, a } = A;
  const rival = a as PressActor;
  // frame 0: your jab is already on its way; it lands at 0.66 s
  hitAt(hero, rival, 0.66, "jab", 0.07, 1, 1.15);
  miss(rival, 1.22, "cross", 1.2);
  hero.slip(1.0, 1, 0.12);
  hitAt(hero, rival, K.coming - 0.12, "hook", 0.13, 1, 1.2);
  rival.stepAway(K.coming - 0.04, hero.pos(), 0.12, 0.3);
  miss(rival, 2.2, "jab", 1.05);
  hero.parry(2.08, "R", 1);
}

/* ---------------- B · alone on the bag (TB–TC) -- */
/** the bag beside the ring; you stand on +x of it, facing it */
export const BAGB: V2 = [-5.0, 1.1];
export const B: World = { id: "B", kind: "gym", p: man(-3.35, 1.1, PF), a: null, shakes: [] };
export const B_HITS: [number, number][] = [];
ROPES.B = { start: [-1, -1, -1, 1], ev: [] };
{
  const hero = B.p;
  hero.drop(-2, K.wrap - 0.1, "L", 0.34);
  hero.drop(-2, K.wrap, "R", 0.34);
  walk(hero, K.youCome - 0.02, [BAGB[0] + 0.86, BAGB[1]], PF, 0.42, 0.34);
  // «بتلفّ إيديك»: the guard comes up
  hero.guardUp.go(K.hands - 0.1, K.hands + 0.3, 0.04);
  hero.guardUp.go(K.play - 0.2, K.play + 0.1, 0);
  const bh = (land: number, kind: PK, amp: number, power = 1.15) => {
    hero.punch(land - 0.19, kind, power, 1);
    B_HITS.push([land, amp]);
  };
  bh(K.play + 0.12, "jab", 0.03);
  bh(K.onBag - 0.04, "cross", 0.06, 1.25);
  bh(K.onBag + 0.3, "hook", 0.05, 1.2);
  bh(K.alone - 0.02, "cross", 0.08, 1.3);
  hero.drop(K.alone + 0.3, TC, "L", 0.22);
}

/* ---------------- C · he's gone (TC–TD): the rope goes slack, then falls -- */
export const C: World = { id: "C", kind: "ring", p: man(0.5, 0, PF), a: null, shakes: [] };
/** where he used to stand */
export const HIS_SPOT: V2 = [-0.55, 0];
ROPES.C = {
  start: [-1, -1, -1, 1],
  ev: [
    { tier: 3, t0: K.gone, t1: K.gone + 0.9, to: 0.55 },
    { tier: 3, t0: K.gone2 - 0.05, t1: K.gone2 + 0.55, to: 0 },
  ],
};
export const DC = { mark: K.he + 0.05, markOut: TD };
{
  const hero = C.p;
  miss(hero, K.he + 0.3, "jab", 1.05);
  miss(hero, K.he + 0.58, "cross", 1.15);
  hero.drop(K.gone2 + 0.2, TD + 9, "L", 0.36);
  hero.drop(K.gone2 + 0.3, TD + 9, "R", 0.38);
  hero.bounce.go(K.gone2, K.gone2 + 0.6, 0.003);
  hero.heels.go(K.gone2, K.gone2 + 0.6, 0.1);
}

/* ---------------- D · THE TURN (TD–TE): over the ring, one rope on the canvas -- */
export const D: World = { id: "D", kind: "ring", p: man(0.5, 0, PF), a: null, shakes: [] };
ROPES.D = { start: [-1, -1, -1, 0], ev: [] };
export const DD = {
  ghosts: [K.problem + 0.25, K.inHim + 0.2] as [number, number], // the four places a rope should be
  red: K.only - 0.04, // «غير واحد»: the one rope goes red
  one: K.one,
};
{
  const hero = D.p;
  hero.drop(-2, TE + 9, "L", 0.36);
  hero.drop(-2, TE + 9, "R", 0.38);
  hero.bounce.go(-2, -1.9, 0.003);
  hero.heels.go(-2, -1.9, 0.1);
  hero.turnToward(K.problem2, 0.7, [0.6, 1.8]);
}

/* ---------------- E · a pro's camp (TE–TF): four ropes come tight, four partners -- */
export const E: World = { id: "E", kind: "ring", p: man(0.5, 0, PF), a: man(-0.55, 0, AF, 1.4, 0.013), shakes: [] };
/** the three who wait, at the far ropes */
export const E_WAIT: PressActor[] = [man(-1.95, -1.9, PI * 0.75, 0.7, 0.008), man(1.95, -1.9, -PI * 0.75, 2.1, 0.009), man(1.95, 1.45, -PI * 0.3, 2.8, 0.008)];
export const E_ROPE_T = [K.three - 0.04, K.three + 0.12, K.four - 0.02, K.four + 0.16];
ROPES.E = { start: [0, 0, 0, 0], ev: E_ROPE_T.map((t, i) => ({ tier: i, t0: t - 0.16, t1: t, to: 1 })) };
export const DE = {
  count: E_ROPE_T, // the chip counts ١ ٢ ٣ ٤ with the ropes
  chipOut: TF - 0.12,
  swap: K.partners, // a fresh man steps in
};
{
  const { p: hero, a } = E;
  const p1 = a as PressActor;
  hitAt(hero, p1, K.pro + 0.32, "jab", 0.06, 1, 1.1);
  miss(p1, K.camp + 0.22, "cross", 1.2);
  hero.slip(K.camp + 0.02, 1, 0.12);
  hitAt(hero, p1, K.camp + 0.62, "hook", 0.1, 1, 1.2);
  hitAt(p1, hero, K.usually + 0.3, "jab", 0.06, 1, 1.1);
  hitAt(hero, p1, K.has + 0.08, "cross", 0.11, 1, 1.25);
  // «شركاء سبارينغ»: he steps out, the next one comes in fresh
  walk(p1, K.partners - 0.1, [-1.45, 1.35], PI * 0.8, 0.5, 0.34);
  const fresh = E_WAIT[0];
  walk(fresh, K.partners + 0.05, [-0.6, -0.05], AF, 0.55, 0.32);
  hitAt(fresh, hero, K.sparring1 + 0.52, "jab", 0.07, 1, 1.15);
  hero.parry(TF - 0.3, "R", 1);
}

/* ---------------- F · minutes away (TF–TUI): the crane to the city -- */
/** the men in the city, each alone on his own bag: [x, z, lit at] */
export const CITY: { x: number; z: number; at: number }[] = [
  { x: -2.6, z: -6.6, at: K.boxers - 0.05 },
  { x: 2.9, z: -4.4, at: K.boxers + 0.15 },
  { x: -4.6, z: -1.9, at: K.boxers + 0.35 },
  { x: 3.4, z: 1.6, at: K.boxers + 0.5 },
  { x: 0.4, z: -10.6, at: K.boxers + 0.65 },
];
export const CITY_MEN: PressActor[] = CITY.map((c, i) => man(c.x + 0.43, c.z, PF, i * 0.9, 0.01));
export const CITY_HITS: [number, number][][] = CITY.map(() => []);
export const F: World = { id: "F", kind: "map", p: man(0, 0, PI), a: null, shakes: [] };
ROPES.F = { start: [-1, -1, -1, 0], ev: [] };
export const DF = {
  crane: K.maybe + 0.3,
  reveal: [K.boxers - 0.3, K.minutes + 0.4] as [number, number],
  lines: [K.minutes, K.knowThem - 0.05] as [number, number],
  lineTo: 0.62,
  q: K.knowThem,
  connect: K.sparr,
  wordOut: K.threeSteps - 0.18,
  boxes: K.threeSteps,
  third: K.last,
};
{
  const hero = F.p;
  miss(hero, K.maybe + 0.7, "jab", 1.05);
  miss(hero, K.maybe + 0.98, "cross", 1.2);
  CITY_MEN.forEach((m, i) => {
    m.alive.go(-1.9, -1.8, 0.7);
    // each one alone on his bag, all the time
    const kinds: PK[] = ["jab", "cross", "hook", "jab"];
    for (let k = 0; k < 9; k++) {
      const land = TF + 0.4 + i * 0.37 + k * 0.92 + (k % 2) * 0.18;
      m.punch(land - 0.19, kinds[(k + i) % 4], 1.15, 1);
      CITY_HITS[i].push([land, kinds[(k + i) % 4] === "cross" ? 0.055 : 0.03]);
    }
  });
}

/* ---------------- H · the same four, on the bags (TH–TUI2) -- */
/** five bags in a row down the gym, beside the ring: you on the nearest one */
export const ROW_X = 5.2;
export const ROW_Z = [2.4, 0.6, -1.2, -3.0, -4.8];
export const H_MEN: PressActor[] = ROW_Z.map((z, i) => man(ROW_X + 0.86, z, PF, i * 0.8, 0.012));
export const H_HITS: [number, number][][] = ROW_Z.map(() => []);
export const H: World = { id: "H", kind: "gym", p: H_MEN[0], a: null, shakes: [] };
ROPES.H = { start: [-1, -1, -1, 0], ev: [] };
export const DH = {
  nums: [K.theFour - 0.02, K.theFour + 0.1, K.theFour + 0.22, K.theFour + 0.34],
  numsOut: K.onBag2 - 0.1,
  send: K.sendIt + 0.05, // the sends leave you
  land: [K.now - 0.05, K.now + 0.15, K.toSame + 0.05, K.toSame + 0.25],
  all: K.onBag2 + 0.12, // everyone hits his bag at once
};
{
  const kinds: PK[] = ["jab", "cross", "hook"];
  H_MEN.forEach((m, i) => {
    // the four are already at it; you stop for the send
    const t0 = i === 0 ? TH + 1.6 : TH + 0.1 + i * 0.23;
    for (let k = 0; k < 7; k++) {
      const land = t0 + k * 0.62 + (k % 2) * 0.1;
      if (land > DH.all - 0.35) break;
      if (i === 0 && land < K.guys) continue;
      m.punch(land - 0.19, kinds[(k + i) % 3], 1.1, 1);
      H_HITS[i].push([land, kinds[(k + i) % 3] === "cross" ? 0.05 : 0.03]);
    }
    m.punch(DH.all - 0.19, "cross", 1.3, 1);
    H_HITS[i].push([DH.all, 0.085]);
  });
  // you look up the row for the send
  H_MEN[0].turnToward(K.sendIt - 0.05, 0.5, [ROW_X, -1.5]);
  H_MEN[0].turnToward(K.youSee + 0.2, 0.45, [ROW_X - 0.86, ROW_Z[0]]);
}

/* ---------------- I · they join (TI–TJ): the four walk in over the fallen ropes -- */
export const I_YOU = man(0.5, 0.1, PF, 0.3, 0.012);
const I_FROM: V2[] = [
  [-2.6, 1.6],
  [-2.55, -1.7],
  [2.6, -1.9],
  [2.6, 1.9],
];
const I_TO: V2[] = [
  [-0.55, 0.1],
  [-0.9, -1.45],
  [1.05, -1.6],
  [1.8, 1.25],
];
export const I_MEN: PressActor[] = I_FROM.map((p, i) => man(p[0], p[1], PressActor.look(p[0], p[1], [0, 0]), i * 0.7, 0.01));
export const I: World = { id: "I", kind: "ring", p: I_YOU, a: null, shakes: [] };
ROPES.I = { start: [0, 0, 0, 0], ev: [] };
export const DI = { joins: [K.rest + 0.5, K.joinIt - 0.05, K.joinIt + 0.3, K.toIt2 + 0.2] };
{
  I_MEN.forEach((m, i) => {
    const end = DI.joins[i];
    const d = Math.hypot(I_TO[i][0] - I_FROM[i][0], I_TO[i][1] - I_FROM[i][1]);
    const n = Math.ceil(d / 0.55);
    const dur = 0.32;
    const t0 = end - ((n - 1) * dur * 0.82 + dur);
    walk(m, t0, I_TO[i], PressActor.look(I_TO[i][0], I_TO[i][1], i === 0 ? [0.5, 0.1] : [0, 0]), 0.55, dur);
  });
}

/* ---------------- J · tomorrow, four (TJ–TK) -- */
export const J: World = { id: "J", kind: "ring", p: man(0.5, 0.1, PF), a: man(-0.55, 0.1, AF, 1.4, 0.013), shakes: [] };
/** the second pair, and the one who waits */
export const J_PAIR: PressActor[] = [man(1.85, -1.55, PF, 0.6, 0.012), man(0.8, -1.55, AF, 2.2, 0.012)];
export const J_WAIT = man(-1.9, -1.75, PI * 0.78, 2.9, 0.009);
export const J_ROPE_T = [K.oneP - 0.05, K.became - 0.02, K.youHave + 0.02, K.fourP];
export const J_DROP = { tier: 1, t0: K.absent + 0.12, t1: K.absent + 0.9 };
ROPES.J = {
  start: [0, 0, 0, 0],
  ev: [
    { tier: 3, t0: J_ROPE_T[0] - 0.18, t1: J_ROPE_T[0], to: 1 },
    { tier: 2, t0: J_ROPE_T[1] - 0.14, t1: J_ROPE_T[1], to: 1 },
    { tier: 1, t0: J_ROPE_T[2] - 0.14, t1: J_ROPE_T[2], to: 1 },
    { tier: 0, t0: J_ROPE_T[3] - 0.14, t1: J_ROPE_T[3], to: 1 },
    { tier: J_DROP.tier, t0: J_DROP.t0, t1: J_DROP.t1, to: 0 },
  ],
};
export const DJ = {
  gone: TJ2, // your partner is not there on the cut
  fourChip: J_ROPE_T,
  mark: [TJ2, K.theSparring + 0.1] as [number, number],
};
{
  const { p: hero, a } = J;
  const m1 = a as PressActor;
  // pair one: you and him
  hitAt(hero, m1, K.tomorrow2 + 0.36, "jab", 0.06, 1, 1.1);
  miss(m1, K.instead + 0.18, "cross", 1.2);
  hero.slip(K.instead - 0.02, 1, 0.12);
  hitAt(hero, m1, K.partner2 + 0.36, "hook", 0.1, 1, 1.2);
  hitAt(m1, hero, K.became + 0.06, "jab", 0.06, 1, 1.1);
  hitAt(hero, m1, K.fourP + 0.06, "cross", 0.14, 1, 1.3);
  // pair two, the whole time
  const [q1, q2] = J_PAIR;
  for (let k = 0; k < 6; k++) {
    const t = TJ + 0.5 + k * 0.92;
    if (k % 2 === 0) hitAt(q1, q2, t, k % 4 === 0 ? "jab" : "cross", 0.05, 1, 1.1);
    else {
      miss(q2, t, "jab", 1.1);
      q1.slip(t - 0.2, 1, 0.1);
    }
  }
  hitAt(q2, q1, K.theSparring + 0.1, "hook", 0.08, 1, 1.2);
  // «وإذا غاب واحد منهم»: he is gone on the cut; the one who waited is in front of you at once
  const w = J_WAIT;
  walk(w, TJ2 + 0.05, [-0.55, 0.12], AF, 0.6, 0.3);
  miss(w, K.ofThem + 0.4, "jab", 1.1);
  hero.slip(K.ofThem + 0.2, 1, 0.11);
  hitAt(hero, w, K.vanish + 0.02, "cross", 0.13, 1, 1.25);
  miss(w, K.vanish + 0.55, "jab", 1.05);
  hero.parry(K.vanish + 0.43, "R", 1);
}

/* ---------------- K · a gym (TK–TEND): ten in one neighbourhood -- */
export const K_RING: PressActor[] = [man(0.6, 0.6, PF, 0.2, 0.012), man(-0.45, 0.6, AF, 1.3, 0.012), man(0.9, -1.2, PF, 2.4, 0.012), man(-0.15, -1.2, AF, 0.9, 0.012)];
/** two rows of three bags, one in front of the ring and one behind it, a man on each */
export const K_BAGS: V2[] = [
  [-2.2, -5.0],
  [0, -5.0],
  [2.2, -5.0],
  [-2.2, 5.0],
  [0, 5.0],
  [2.2, 5.0],
];
/** far row faces -z (PI), near row faces +z (0) */
export const K_BAGMEN: PressActor[] = K_BAGS.map((b, i) => (b[1] < 0 ? man(b[0], b[1] + 0.86, PI, i * 0.6, 0.01) : man(b[0], b[1] - 0.86, 0, i * 0.6, 0.01)));
export const K_HITS: [number, number][][] = K_BAGS.map(() => []);
export const KW: World = { id: "K", kind: "gym", p: K_RING[0], a: K_RING[1], shakes: [] };
ROPES.K = { start: [1, 1, 1, 1], ev: [] };
export const DK = { ten: K.ten, count: K.ten + 0.05, lights: K.club - 0.05 };
{
  const [a, b, c, d] = K_RING;
  for (let k = 0; k < 4; k++) {
    hitAt(a, b, TK + 0.4 + k * 0.6, k % 2 ? "cross" : "jab", 0.05, 1, 1.1);
    hitAt(d, c, TK + 0.7 + k * 0.6, k % 2 ? "jab" : "hook", 0.05, 1, 1.1);
  }
  const kinds: PK[] = ["jab", "cross", "hook"];
  K_BAGMEN.forEach((m, i) => {
    for (let k = 0; k < 6; k++) {
      const land = TK + 0.2 + i * 0.17 + k * 0.48;
      m.punch(land - 0.19, kinds[(k + i) % 3], 1.15, 1);
      // the bags hang turned a quarter (they swing along z): the far row's swing is the other way
      K_HITS[i].push([land, (K_BAGS[i][1] < 0 ? -1 : 1) * (kinds[(k + i) % 3] === "cross" ? 0.06 : 0.035)]);
    }
  });
}

/* ---------------- L · the send over the ring of five (TL–end) -- */
export const L: World = { id: "L", kind: "ring", p: man(0.5, 0.1, PF), a: man(-0.55, 0.1, AF, 1.4, 0.013), shakes: [] };
export const L_REST: PressActor[] = [man(1.85, -1.55, PF, 0.6, 0.012), man(0.8, -1.55, AF, 2.2, 0.012), man(-1.9, -1.75, PI * 0.78, 2.9, 0.009)];
ROPES.L = { start: [1, 1, 1, 1], ev: [] };
{
  const { p: hero, a } = L;
  const m = a as PressActor;
  hitAt(hero, m, K.install + 0.1, "jab", 0.06, 1, 1.1);
  miss(m, K.alone2 + 0.2, "cross", 1.2);
  hero.slip(K.alone2, 1, 0.12);
  hitAt(hero, m, K.installAll + 0.05, "hook", 0.1, 1, 1.2);
  const [q1, q2] = L_REST;
  hitAt(q1, q2, TL + 0.5, "jab", 0.05, 1, 1.1);
  hitAt(q2, q1, TL + 1.4, "cross", 0.06, 1, 1.15);
  hitAt(q1, q2, K.together + 0.2, "hook", 0.06, 1, 1.15);
}

/* ------------------------------------------------------------ registry -- */
export const WORLDS: Record<WorldId, World> = { A, B, C, D, E, F, H, I, J, K: KW, L };
export const menOf = (w: World, t = 0): PressActor[] => {
  if (w.id === "E") return [w.p, w.a as PressActor, ...E_WAIT];
  if (w.id === "H") return H_MEN;
  if (w.id === "I") return [I_YOU, ...I_MEN];
  if (w.id === "J") return t >= TJ2 ? [w.p, ...J_PAIR, J_WAIT] : [w.p, w.a as PressActor, ...J_PAIR, J_WAIT];
  if (w.id === "K") return [...K_RING, ...K_BAGMEN];
  if (w.id === "L") return [w.p, w.a as PressActor, ...L_REST];
  return [w.p, w.a].filter(Boolean) as PressActor[];
};
/** the hard cuts that get a whip; the rest are plain cuts */
export const WHIPS: number[] = [TB, TC, TE, TF, TH, TI, TK];

/** a bag's swing from its hits: radians, + = the bottom goes to -x (Bag reel's model) */
export const swingOf = (hits: [number, number][], t: number) => {
  let a = 0;
  for (const [t0, amp] of hits) {
    const dt = t - t0;
    if (dt < 0 || dt > 6) continue;
    a += amp * Math.exp(-dt * 1.15) * Math.sin(2 * PI * 0.62 * dt + 0.25) * Math.min(1, dt / 0.05);
  }
  return Math.max(-0.5, Math.min(0.5, a));
};
export const joltOf = (hits: [number, number][], t: number) => {
  let j = 0;
  for (const [t0, amp] of hits) {
    const dt = t - t0;
    if (dt < 0 || dt > 0.25) continue;
    j = Math.max(j, Math.min(1, Math.abs(amp) * 7) * Math.exp(-dt / 0.06));
  }
  return j;
};

/* ------------------------------------------------------------- the app -- */

export type PageId = "map" | "profile" | "session" | "map2" | "host" | "what" | "invite" | "map3" | "empty" | "host2";
export const PAGES: [number, PageId][] = [
  [TUI, "map"],
  [K.andEach - 0.06, "profile"],
  [K.second - 0.08, "session"],
  [K.none - 0.06, "map2"],
  [K.host + 0.1, "host"],
  [K.set - 0.04, "what"],
  [K.invite - 0.06, "invite"],
  [K.third - 0.08, "map3"],
  [K.findIt, "empty"],
  [TUI2, "host2"],
];
export const pageAt = (t: number): { id: PageId; t0: number; t1: number } => {
  let i = 0;
  for (let k = 0; k < PAGES.length; k++) if (t >= PAGES[k][0]) i = k;
  return { id: PAGES[i][1], t0: PAGES[i][0], t1: PAGES[i + 1]?.[0] ?? TH };
};

export const STEPS: { at: number; title: string }[] = [
  { at: K.first, title: "افتح الخريطة" },
  { at: K.second, title: "انضمّ، أو استضف" },
  { at: K.third, title: "؟" },
];
export const STEP3_OPEN = K.firstOne;
export const STEP3_TITLE = "إنت أول واحد";

export const UI = {
  pingPlayers: K.players,
  pingSessions: K.sessions,
  radius: K.around,
  chips: [K.weight, K.level] as number[],
  sessionBox: K.near - 0.05,
  joinTap: K.join + 0.05,
  hostGlow: K.none,
  hostTap: K.host - 0.02,
  rows: [K.you + 0.1] as number[],
  levels: [K.intensity, K.intensity + 0.3, K.intensity + 0.6] as number[],
  checks: [0, 1, 2, 3, 4].map((i) => K.nearest + i * 0.16),
  sendTap: K.players2 + 0.3,
  vanish: [K.findIt, K.yourArea] as [number, number],
  hidden: [K.thisNot + 0.15, K.nearYou] as [number, number],
  you: K.firstOne,
  host2Tap: TUI2 + 0.06,
  session2: K.session2,
  dayRoll: K.tomorrow - 0.06,
};

export const END = {
  in: TEND,
  word: K.sparr2,
  free: K.free,
  search: K.sparr2 + 0.2,
  apple: K.apple,
  google: K.google,
  out: TL,
};

/** the cover: the turn — over the ring, the one rope red on the canvas */
export const COVER_T = 11.9;

/* ------------------------------------------------- bounds -- */
type B5 = [string, PressActor, number, number, number];
export const BOUNDED: B5[] = [
  ["Ap", A.p, 0, TB, 2.4],
  ["Aa", A.a as PressActor, 0, TB, 2.4],
  ["Cp", C.p, TC, TD, 2.4],
  ["Ep", E.p, TE, TF, 2.4],
  ["Ea", E.a as PressActor, TE, TF, 2.4],
  ...E_WAIT.map((m, i) => [`Ew${i}`, m, TE, TF, 2.4] as B5),
  ["Fp", F.p, TF, K.maybe + 2, 2.4],
  ...I_MEN.map((m, i) => [`I${i}`, m, DI.joins[i] - 0.6, TJ, 2.9] as B5),
  ["Jp", J.p, TJ, TK, 2.4],
  ["Ja", J.a as PressActor, TJ, TJ2, 2.4],
  ...J_PAIR.map((m, i) => [`Jq${i}`, m, TJ, TK, 2.4] as B5),
  ["Jw", J_WAIT, TJ, TK, 2.4],
  ...K_RING.map((m, i) => [`Kr${i}`, m, TK, TEND, 2.4] as B5),
  ["Lp", L.p, TL, END_SECONDS, 2.4],
  ["La", L.a as PressActor, TL, END_SECONDS, 2.4],
  ...L_REST.map((m, i) => [`Lr${i}`, m, TL, END_SECONDS, 2.4] as B5),
];
type P6 = [string, PressActor, PressActor, number, number, number?];
export const PAIRS: P6[] = [
  ["A", A.p, A.a as PressActor, 0, TB, 0.6],
  ["E", E.p, E.a as PressActor, TE, TF, 0.6],
  ["Ef", E.p, E_WAIT[0], TE, TF, 0.6],
  ["Eaf", E.a as PressActor, E_WAIT[0], TE, TF, 0.6],
  ["Ew2", E.p, E_WAIT[2], TE, TF, 0.6],
  ["I0", I_YOU, I_MEN[0], TI, TJ, 0.6],
  ["I01", I_MEN[0], I_MEN[1], TI, TJ, 0.6],
  ["I12", I_MEN[1], I_MEN[2], TI, TJ, 0.6],
  ["I23", I_MEN[2], I_MEN[3], TI, TJ, 0.6],
  ["I3y", I_YOU, I_MEN[3], TI, TJ, 0.6],
  ["I2y", I_YOU, I_MEN[2], TI, TJ, 0.6],
  ["J", J.p, J.a as PressActor, TJ, TJ2, 0.6],
  ["Jq", J_PAIR[0], J_PAIR[1], TJ, TK, 0.6],
  ["Jpq", J.p, J_PAIR[1], TJ, TK, 0.6],
  ["Jw", J.p, J_WAIT, TJ2, TK, 0.6],
  ["Jwq", J_WAIT, J_PAIR[1], TJ2, TK, 0.6],
  ["K1", K_RING[0], K_RING[1], TK, TEND, 0.6],
  ["K2", K_RING[2], K_RING[3], TK, TEND, 0.6],
  ["K3", K_RING[0], K_RING[2], TK, TEND, 0.6],
  ["L", L.p, L.a as PressActor, TL, END_SECONDS, 0.6],
  ["Lq", L_REST[0], L_REST[1], TL, END_SECONDS, 0.6],
];
