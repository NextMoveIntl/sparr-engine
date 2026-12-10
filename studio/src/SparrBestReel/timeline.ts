import { STANCE } from "../SparrFiveReel/actor";
import { PressActor } from "../SparrPressReel/actor";

/**
 * SparrBestReel — «صرت أحسن واحد بناديك؟» (the best in your gym). Built 2026-11-28, re-timed 2026-11-29 to the
 * pinned VO vo48.wav (76.3 s). Every onset is from aligned.json (168 words). NO MUSIC.
 * A convert reel in the Read reel's shape (SparrReadReel is the model): the fighter's problem,
 * Sparr named at 29 s, three numbered steps on real screens, the empty map in its allowed words,
 * the send, one session everybody joins.
 *
 * THE DEVICE: the LADDER on the floor. You on the top rung, the same four under you, nothing above.
 * Ring worlds: facing 0 = looking toward +z; PF = -x; AF = +x (sin t, cos t).
 */

export const FPS = 30;
export const END_SECONDS = 76.4;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2;
export const AF = PI / 2;
type V2 = [number, number];

/* ------------------------------------------------------------ the words -- */
export const K = {
  best: 0.36, // «أحسن»
  one: 0.72, // «واحد»
  ask: 1.04, // «بناديك؟»
  finishes: 2.04, // «بتخلص»
  everyS: 2.48, // «كل»
  sparring: 2.72, // «سبارينغ»
  andYou: 3.2, // «وإنت»
  relaxed: 3.52, // «مرتاح.»
  thisNot: 4.36, // «هاد»
  notThat: 4.84, // «إنك»
  arrived: 5.2, // «وصلت.»
  thisIs: 5.88, // «هاد»
  noOne: 6.4, // «ما»
  harder: 7, // «بصعّبها»
  onYou: 7.6, // «عليك.»
  twoYears0: 8.4, // «صار»
  twoYears: 8.68, // «سنتين»
  withSame: 9.2, // «مع»
  same: 9.4, // «نفس»
  four: 9.6, // «الأربع»
  guys: 10.12, // «شباب.»
  andEvery: 10.64, // «وكل»
  round: 11.04, // «جولة»
  youKnow: 11.44, // «بتعرف»
  howEnds: 11.92, // «كيف»
  ends: 12.4, // «تخلص.»
  hit: 13, // «بتضرب»
  andNo: 13.68, // «وما»
  bother: 14.2, // «بضايقك.»
  move: 15.04, // «بتتحرك»
  follow: 16.48, // «بلحقك.»
  pro: 17.28, // «المحترف»
  looks: 18, // «بدوّر»
  partner: 18.52, // «الشريك»
  whoMakes: 19.12, // «بعمله»
  problem: 19.47, // «مشكلة.»
  andYouQ: 20.12, // «وإنت؟»
  whoCan: 20.8, // «اللي»
  tire: 21.4, // «يتعبك»
  maybe: 22, // «ممكن»
  be: 22.28, // «يكون»
  away: 22.84, // «بعد»
  minutes: 23.08, // «دقايق»
  fromYou: 23.56, // «منك،»
  andNot: 24.08, // «وما»
  know: 24.32, // «بتعرف»
  exists: 24.88, // «موجود.»
  never: 25.72, // «ولا»
  tried: 26.2, // «جربت»
  player: 26.76, // «لاعب»
  noKnow: 27.04, // «ما»
  whatDo: 27.92, // «يعمل.»
  thisSparr: 28.64, // «هاد»
  sparr: 28.96, // «Sparr.»
  three: 29.84, // «ثلاث»
  steps: 30.08, // «خطوات،»
  third: 30.76, // «والتالتة»
  changes: 31.6, // «بتغيّر»
  everything: 32.52, // «إشي.»
  first: 33.24, // «الأولى:»
  open: 34, // «افتحه،»
  shows: 34.64, // «بتطلعلك»
  map: 35.2, // «خريطة.»
  players: 36.04, // «لاعبين»
  sessions: 36.48, // «وجلسات»
  around: 36.96, // «حواليك.»
  andEach: 37.72, // «وبكل»
  each: 38.08, // «بروفايل:»
  sport: 39.08, // «رياضته،»
  weight: 39.8, // «وزنه،»
  level: 40.32, // «ومستواه.»
  second: 41.2, // «الثانية:»
  found: 42.04, // «لقيت»
  session: 42.44, // «جلسة؟»
  join: 43.04, // «انضم.»
  notFound: 43.68, // «ما»
  notFound2: 43.84, // «لقيت؟»
  host: 44.6, // «استضف:»
  time: 45.36, // «الوقت،»
  place: 46.12, // «المكان،»
  intensity: 46.92, // «والشدة.»
  light: 47.72, // «خفيف،»
  hard: 48.48, // «قوي،»
  or: 49.08, // «أو»
  war: 49.2, // «حرب.»
  invite: 49.8, // «وادعي»
  nearest: 50.2, // «أقرب»
  five: 50.56, // «خمس»
  players2: 50.8, // «لاعبين.»
  third2: 51.56, // «والتالتة،»
  andThis: 52.56, // «وهاي»
  most: 52.96, // «أهم»
  one2: 53.28, // «وحدة:»
  may: 53.72, // «ممكن»
  openMap: 54, // «تفتح»
  theMap: 54.32, // «الخريطة»
  findIt: 54.88, // «وتلاقيها»
  empty: 55.4, // «فاضية»
  yourArea: 55.72, // «بمنطقتك.»
  thisNot2: 56.6, // «هاد»
  means: 56.96, // «معناه»
  noBoxers: 57.8, // «ملاكمين»
  nearYou: 58.28, // «عندك.»
  means2: 58.96, // «معناه»
  thatYou: 59.6, // «إنك»
  firstOne: 60, // «أول»
  oneMan: 60.4, // «واحد.»
  soDont: 61, // «فلا»
  install: 61.2, // «تنزّله»
  alone: 61.68, // «لحالك.»
  send: 62.32, // «ابعت»
  thisReel: 62.6, // «هالريل»
  toSame: 62.96, // «للي»
  train: 63.2, // «بتتدرب»
  withThem: 63.72, // «معهم،»
  installIt: 64.24, // «ونزّلوه»
  together: 64.68, // «سوا.»
  dontWait: 65.2, // «وبلاش»
  wait: 65.52, // «تستنى»
  startsS: 66.19, // «يبدأ.»
  andPost: 66.68, // «ونزّلوا»
  session2: 67.16, // «جلسة»
  one3: 67.48, // «وحدة»
  tomorrow: 67.72, // «لبكرا،»
  each2: 68.32, // «وكل»
  oneOf: 68.64, // «واحد»
  ofYou: 69, // «منكم»
  joins: 69.28, // «ينضم»
  toIt: 69.68, // «إلها.»
  sparr2: 70.32, // «Sparr.»
  free: 71.04, // «ببلاش،»
  on: 71.88, // «على»
  apple: 72.04, // «آب»
  google: 72.64, // «وجوجل»
  playStore: 73.08, // «بلاي.»
  best2: 73.56, // «أحسن»
  oneQ: 73.92, // «واحد؟»
  andNot2: 74.68, // «ولا»
  only: 74.96, // «بس»
  first2: 75.2, // «أول»
  arrived2: 75.92, // «وصل؟»
  voEnd: 76.4,
};

/* ---------------------------------------------------------------- worlds -- */

export type WorldId = "A" | "B" | "C" | "D" | "P" | "G" | "H";
export type Kind = "ring" | "map";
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

/* ------------------------------------------------------------------ cuts -- */
const TB = K.thisIs - 0.08; // the turn: the lens goes over the ladder
const TC = K.twoYears0 - 0.08;
const TD = K.hit - 0.08;
const TP = K.pro - 0.08;
const TG = K.andYouQ - 0.08;
const TUI = K.first - 0.08;
const TH = K.each2 - 0.08;
const TEND = K.sparr2 - 0.08;
export const T_ = { TB, TC, TD, TP, TG, TUI, TH, TEND };

export const CUTS: [number, WorldId][] = [
  [-9, "A"],
  [TB, "B"],
  [TC, "C"],
  [TD, "D"],
  [TP, "P"],
  [TG, "G"],
  [TH, "H"],
];
export const worldAt = (t: number): WorldId => {
  let id: WorldId = "A";
  for (const [a, w] of CUTS) if (t >= a) id = w;
  if (t >= TUI && t < TH) return "G";
  return id;
};
export const spanOf = (id: WorldId): [number, number] => {
  const i = CUTS.findIndex((c) => c[1] === id);
  const a = Math.max(0, CUTS[i][0]);
  const b = id === "G" ? TUI : id === "H" ? TEND + 0.6 : CUTS[i + 1][0];
  return [a, b];
};

/* ---------------------------------- the ladder, in metres on the floor -- */
/** five rungs along z, the top one at -1.5: you. The four are under you. */
export const LAD = { x: 0, rungs: [-1.5, -0.65, 0.2, 1.05, 1.9], hw: 0.62, top: -1.5 };

/* ---------------- A · you are comfortable (0–TB) -- */
export const A: World = { id: "A", kind: "ring", p: man(0.5, 0, PF), a: man(-0.55, 0, AF, 1.4, 0.012), shakes: [] };
export const DA = {
  easeFrom: K.andYou, // your hands go down
  turnHit: K.arrived + 0.0,
};
{
  const { p: hero, a } = A;
  const rival = a as PressActor;
  // frame 0: his jab is out and you are already off it; your jab lands inside the first second
  miss(rival, 0.62, "jab", 1.1);
  hero.slip(0.36, 1, 0.13);
  hitAt(hero, rival, K.ask - 0.06, "jab", 0.06);
  // «بتخلص كل سبارينغ»: the right hand, the hook, and you finish it
  miss(rival, K.finishes - 0.38, "cross", 1.2);
  hero.pull(K.finishes - 0.68, 1);
  hitAt(hero, rival, K.finishes + 0.1, "cross", 0.1, 1, 1.2);
  miss(rival, K.sparring + 0.06, "hook", 1.15);
  hero.roll(K.sparring - 0.16, 1, 0.8);
  hitAt(hero, rival, K.andYou, "hook", 0.08, 1, 1.15);
  rival.stepAway(K.andYou + 0.08, hero.pos(), 0.16, 0.3);
  // «وإنت مرتاح»: your hands come down. He tries, and there is nothing in it.
  hero.drop(K.relaxed, TB - 0.1, "L", 0.3);
  hero.drop(K.relaxed, TB - 0.1, "R", 0.3);
  rival.stepToward(K.relaxed + 0.2, hero.pos(), 0.12, 0.3);
  miss(rival, K.thisNot - 0.16, "jab", 1.0);
  hero.slip(K.thisNot - 0.36, 1, 0.12);
  miss(rival, K.notThat - 0.04, "cross", 1.05);
  hero.pull(K.notThat - 0.24, 0.9);
  hitAt(hero, rival, K.arrived + 0.05, "jab", 0.05, 1.1, 1.0);
}

/* --------- B · THE TURN: the same two on the ladder, you on the top (TB–TC) -- */
export const B: World = { id: "B", kind: "ring", p: man(LAD.x, LAD.top, 0), a: man(LAD.x, -0.5, PI, 1.4, 0.012), shakes: [] };
export const DB = {
  light: [TB + 0.05, K.harder - 0.3] as [number, number], // the rungs light from the bottom up
  missing: K.harder, // the rung that is not there
  out: TC,
};
{
  const { p: hero, a } = B;
  const rival = a as PressActor;
  miss(rival, TB + 0.72, "jab", 1.0);
  hero.slip(TB + 0.52, 1, 0.1);
  miss(rival, TB + 1.45, "cross", 1.05);
  hero.pull(TB + 1.25, 0.9);
  hitAt(hero, rival, K.onYou + 0.2, "jab", 0.05, 1.15, 1.0);
}

/* ------------- C · two years, the same four on the rungs under you (TC–TD) -- */
export const C: World = { id: "C", kind: "ring", p: man(LAD.x, LAD.top, 0), a: man(LAD.x, -0.5, PI, 1.4, 0.012), shakes: [] };
export const C_REST: PressActor[] = [man(LAD.x, 0.4, PI, 0.7, 0.008), man(LAD.x, 1.25, PI, 2.1, 0.009), man(LAD.x, 2.05, PI, 2.8, 0.007)];
export const DC = {
  arrive: [K.twoYears + 0.1, K.same, K.four, K.guys - 0.05] as number[], // the four rungs fill
  nums: [K.same + 0.08, K.same + 0.26, K.four + 0.1, K.four + 0.3] as number[],
  numsOut: K.andEvery - 0.1,
  step: K.andEvery + 0.1, // the next one steps up to trade
  end: K.ends + 0.0,
};
{
  const { p: hero, a } = C;
  const mate = a as PressActor;
  C_REST.forEach((m) => m.alive.go(-1.9, -1.8, 0.45));
  mate.slip(K.same - 0.38, 1, 0.1);
  miss(mate, K.same + 0.02, "jab", 1.0);
  hero.parry(K.same - 0.1, "R", 1);
  miss(hero, K.guys + 0.02, "jab", 1.05);
  miss(mate, K.andEvery, "jab", 1.05);
  hero.slip(K.andEvery - 0.2, 1, 0.1);
  // «وكل جولة بتعرف كيف رح تخلص»: you know the round before it ends
  miss(mate, K.youKnow - 0.1, "cross", 1.1);
  hero.pull(K.youKnow - 0.3, 0.9);
  hitAt(hero, mate, K.howEnds + 0.1, "cross", 0.1, 1.1, 1.2);
  hitAt(hero, mate, K.ends + 0.02, "jab", 0.06, 1, 1.0);
  mate.stepAway(K.ends + 0.08, hero.pos(), 0.12, 0.3);
}

/* ------- D · nobody bothers you, nobody follows (TD–TP) -- */
export const D: World = { id: "D", kind: "ring", p: man(LAD.x, -1.2, 0), a: man(LAD.x, -0.2, PI, 1.4, 0.012), shakes: [] };
export const DD = { idle: 0 };
{
  const { p: hero, a } = D;
  const mate = a as PressActor;
  // «بتضرب وما حدا بضايقك»: you hit, and his hands are never there
  hitAt(hero, mate, K.hit + 0.34, "jab", 0.05, 1, 1.1);
  hitAt(hero, mate, K.hit + 0.64, "cross", 0.09, 1, 1.2);
  miss(mate, K.bother + 0.06, "jab", 0.9);
  hero.slip(K.bother - 0.14, 1, 0.1);
  // «بتتحرك وما حدا بلحقك»: you go round, and he stands where you were
  hero.moveTo(K.move - 0.08, 0.7, 0.55, -1.0, PressActor.look(0.55, -1.0, [0, -0.2]));
  mate.turnToward(K.move + 0.62, 0.7, [0.55, -1.0]);
  hero.moveTo(K.follow - 0.44, 0.6, -0.5, -1.15, PressActor.look(-0.5, -1.15, [0, -0.2]));
  hitAt(hero, mate, K.follow + 0.26, "hook", 0.08, 1, 1.15);
}

/* ------- P · the pro's three partners (TP–TG) -- */
export const D_SWAPS: [number, number] = [K.looks + 0.12, K.whoMakes - 0.06];
export const D_PARTNERS: PressActor[] = [man(-0.55, 0, AF, 1.4, 0.014), man(-0.64, 0, AF, 0.3, 0.008), man(-0.5, 0, AF, 2.2, 0.018)];
export const D_SPAN: [number, number][] = [
  [TP - 1, D_SWAPS[0]],
  [D_SWAPS[0], D_SWAPS[1]],
  [D_SWAPS[1], TG + 1],
];
export const P: World = { id: "P", kind: "ring", p: man(0.5, 0, PF), a: null, shakes: [] };
export const DP = {
  boxes: K.pro + 0.1,
  out: TG - 0.2,
  q: [K.pro + 0.12, D_SWAPS[0] + 0.1, D_SWAPS[1] + 0.1] as number[],
  qOut: [D_SWAPS[0] - 0.12, D_SWAPS[1] - 0.12, K.problem + 0.0] as number[],
  read: K.problem + 0.1, // «مشكلة»: the third one lands
};
{
  // one exchange with each, and each one gets to you: a southpaw, a taller, a shorter
  const hero = P.p;
  const [p1, p2, p3] = D_PARTNERS;
  miss(hero, K.pro + 0.34, "jab", 1.05);
  p1.slip(K.pro + 0.14, -1, 0.13);
  hitAt(p1, hero, K.pro + 0.64, "cross", 0.13, 1, 1.25);
  miss(hero, K.partner - 0.08, "jab", 1.1);
  p2.pull(K.partner - 0.26, 0.8);
  hitAt(p2, hero, K.partner + 0.26, "jab", 0.1, 1, 1.2);
  miss(hero, K.whoMakes + 0.16, "jab", 1.05);
  p3.roll(K.whoMakes - 0.02, 1, 0.85);
  hitAt(p3, hero, DP.read, "hook", 0.17, 1, 1.3);
}

/* ------------- G · the roof lifts: the city is full of ladders (TG–TUI) -- */
export const FAR: V2 = [-2.6, -6.6];
export const G: World = { id: "G", kind: "map", p: man(0, 0, PI), a: man(FAR[0], FAR[1], 0, 1.1, 0.012), shakes: [] };
/** the other ladders of the city: [x, z of the top rung, lights on at, a man on top?] */
export const CITY: { x: number; z: number; at: number; man: boolean; face: number }[] = [
  { x: 1.75, z: -4.6, at: K.minutes + 0.15, man: true, face: 0.3 },
  { x: -4.3, z: -2.2, at: K.minutes + 0.35, man: true, face: -0.4 },
  { x: 1.9, z: 1.0, at: K.minutes + 0.55, man: true, face: 0.2 },
  { x: -4.5, z: 2.8, at: K.minutes + 0.75, man: false, face: 0 },
  { x: -0.2, z: -10.2, at: K.minutes + 0.95, man: true, face: 0.1 },
];
export const CITY_MEN: PressActor[] = CITY.map((c, i) => man(c.x, c.z, c.face, i * 0.9, 0.008));
export const DG = {
  crane: K.maybe - 0.1,
  reveal: [K.maybe, K.minutes + 0.6] as [number, number],
  farOn: K.andNot,
  line: [K.fromYou, K.exists - 0.1] as [number, number],
  lineTo: 0.62,
  q: K.exists,
  connect: K.sparr,
  wordOut: K.three - 0.18,
  boxes: K.three,
  third: K.third,
  out: TUI,
  ownLit: K.maybe,
};
{
  const { p: hero, a } = G;
  const far = a as PressActor;
  // alone on the dark floor, at nobody
  miss(hero, K.andYouQ + 0.62, "jab", 1.05);
  miss(hero, K.andYouQ + 0.88, "cross", 1.2);
  miss(hero, K.tire + 0.3, "jab", 1.05);
  hero.guardUp.go(K.maybe - 0.14, K.maybe + 0.36, -0.05);
  hero.turnToward(K.andNot - 0.1, 0.6, FAR);
  hero.guardUp.go(K.andNot - 0.1, K.andNot + 0.4, 0);
  // he is doing something you have never seen
  for (const t of [K.know + 0.26, K.never + 0.06, K.noKnow - 0.12, K.whatDo + 0.1]) {
    miss(far, t, "jab", 1.05);
    miss(far, t + 0.3, "hook", 1.2);
  }
  far.turnToward(K.sparr - 0.28, 0.6, [0, 0]);
  CITY_MEN.forEach((m, i) => m.alive.go(-1.9, -1.8, 0.4));
}

/* ---------- H · everyone joins one session (TH–TEND) -- */
export const H_C: V2 = [0, 0];
const ang = [180, 252, 108, 324, 36];
const onCircle = (i: number, r: number): V2 => [r * Math.sin((ang[i] * PI) / 180), r * Math.cos((ang[i] * PI) / 180)];
const faceC = (p: V2) => Math.atan2(-p[0], -p[1]);
const H_MEN: PressActor[] = ang.map((_, i) => {
  const p = onCircle(i, 2.15);
  return man(p[0], p[1], faceC(p), i * 0.8, 0.01);
});
export const H: World = { id: "H", kind: "ring", p: H_MEN[0], a: null, shakes: [] };
export const H_REST: PressActor[] = H_MEN.slice(1);
export const DH = {
  joins: [K.oneOf, K.ofYou - 0.1, K.joins - 0.1, K.toIt - 0.12, K.toIt + 0.2],
  spot: TH + 0.1,
};
{
  const order = [4, 3, 2, 1, 0]; // you are the last: «ينضم إلها»
  H_MEN.forEach((m, i) => m.alive.go(-1.9, -1.8, 0.45));
  order.forEach((idx, k) => {
    const p = onCircle(idx, 1.15);
    H_MEN[idx].moveTo(DH.joins[k] - 0.55, 0.55, p[0], p[1], faceC(p));
  });
}

/* ------------------------------------------------------------ registry -- */
export const WORLDS: Record<WorldId, World> = { A, B, C, D, P, G, H };
export const menOf = (w: World): PressActor[] => {
  if (w.id === "P") return [w.p, ...D_PARTNERS];
  if (w.id === "C") return [w.p, w.a as PressActor, ...C_REST];
  if (w.id === "H") return H_MEN;
  return [w.p, w.a].filter(Boolean) as PressActor[];
};
/** the two swaps inside P are hard cuts with no whip: a second each is too short to blur */
export const WHIPS: number[] = [TB, TC, TD, TP, TG, TH];

/* ------------------------------------------------------------- the app -- */

export type PageId = "map" | "profile" | "session" | "map2" | "host" | "what" | "invite" | "map3" | "empty" | "host2";
export const PAGES: [number, PageId][] = [
  [TUI, "map"],
  [K.andEach - 0.06, "profile"],
  [K.second - 0.08, "session"],
  [K.notFound - 0.06, "map2"],
  [K.host + 0.1, "host"],
  [K.intensity - 0.04, "what"],
  [K.invite - 0.06, "invite"],
  [K.third2 - 0.08, "map3"],
  [K.findIt, "empty"],
  [K.andPost + 0.12, "host2"],
];
export const pageAt = (t: number): { id: PageId; t0: number; t1: number } => {
  let i = 0;
  for (let k = 0; k < PAGES.length; k++) if (t >= PAGES[k][0]) i = k;
  return { id: PAGES[i][1], t0: PAGES[i][0], t1: PAGES[i + 1]?.[0] ?? TH };
};
export const inUI = (t: number) => t >= TUI && t < TH;

export const STEPS: { at: number; title: string }[] = [
  { at: K.first, title: "افتح الخريطة" },
  { at: K.second, title: "انضم، أو استضف" },
  { at: K.third2, title: "؟" },
];
export const STEP3_OPEN = K.firstOne;
export const STEP3_TITLE = "إنت أول واحد";

export const UI = {
  pingPlayers: K.players,
  pingSessions: K.sessions,
  radius: K.around,
  chips: [K.sport, K.weight, K.level] as number[],
  joinTap: K.join + 0.05,
  hostGlow: K.notFound,
  hostTap: K.host - 0.02,
  rows: [K.time, K.place] as number[],
  levels: [K.light, K.hard, K.war] as number[],
  checks: [0, 1, 2, 3, 4].map((i) => K.nearest + i * 0.2),
  sendTap: K.players2 + 0.35,
  vanish: [K.findIt, K.yourArea] as [number, number],
  hidden: [K.thisNot2 + 0.15, K.nearYou] as [number, number],
  you: K.firstOne,
  planes: K.send + 0.05,
  land: [K.toSame + 0.1, K.train + 0.12, K.withThem, K.installIt - 0.1] as number[],
  together: K.together,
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
  ask: K.best2,
  line: K.andNot2,
};

/** the cover: the ladder from above, you on top, the four under you, nothing above */
export const COVER_T = 11.4;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, PressActor, number, number, number][] = [
  ["Ap", A.p, 0, TB, 2.4],
  ["Aa", A.a as PressActor, 0, TB, 2.4],
  ["Bp", B.p, TB, TC, 2.4],
  ["Ba", B.a as PressActor, TB, TC, 2.4],
  ["Cp", C.p, TC, TD, 2.4],
  ["Ca", C.a as PressActor, TC, TD, 2.4],
  ...C_REST.map((m, i) => [`Cr${i}`, m, TC, TD, 2.5] as [string, PressActor, number, number, number]),
  ["Dp", D.p, TD, TP, 2.4],
  ["Da", D.a as PressActor, TD, TP, 2.4],
  ["Pp", P.p, TP, TG, 2.4],
  ...D_PARTNERS.map((m, i) => [`P${i}`, m, D_SPAN[i][0], D_SPAN[i][1], 2.4] as [string, PressActor, number, number, number]),
  ...H_MEN.map((m, i) => [`H${i}`, m, TH, TEND, 2.6] as [string, PressActor, number, number, number]),
];
export const PAIRS: [string, PressActor, PressActor, number, number, number?][] = [
  ["A", A.p, A.a as PressActor, 0, TB, 0.6],
  ["B", B.p, B.a as PressActor, TB, TC, 0.6],
  ["C", C.p, C.a as PressActor, TC, TD, 0.6],
  ["D", D.p, D.a as PressActor, TD, TP, 0.6],
  ...D_PARTNERS.map((m, i) => [`P${i}`, P.p, m, D_SPAN[i][0], D_SPAN[i][1], 0.6] as [string, PressActor, PressActor, number, number, number]),
  ["Hz", H_MEN[0], H_MEN[1], TH, TEND, 0.6],
  ["Hy", H_MEN[0], H_MEN[2], TH, TEND, 0.6],
];
