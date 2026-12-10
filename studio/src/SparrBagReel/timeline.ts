import { STANCE, Track } from "../SparrFiveReel/actor";
import { PressActor } from "../SparrPressReel/actor";

/**
 * SparrBagReel — «كيس ولا سبارينغ؟» (bag or sparring). Built 2026-11-25 on Musab's ElevenLabs
 * Fahad take of 2026-11-21 14:55 (97.9 s, raw). Every onset below is from build/aligned.json
 * (232 words). NO MUSIC.
 *
 * THE DEVICE: the frame cut in two. The bag above, sparring below, and the same man throwing the
 * same punch in both at the same moment. What the bag never teaches is what happens in the lower
 * half and not in the upper one.
 *
 * Two kinds of world. BAG: the open gym floor, one heavy bag at BAG, the hero on +x facing it.
 * RING: the ring, the hero («إنت», bone body, red gloves) on +x facing -x, the other man on -x.
 * Camera az 0 = on +z: profile, the hero screen-right. Every actor is authored in REAL seconds.
 */

export const FPS = 30;
export const END_SECONDS = 101.8;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2; // the man on +x faces -x
export const AF = PI / 2; // the man on -x faces +x
type V2 = [number, number];

/* ------------------------------------------------------------ the words -- */
export const K = {
  bag0: 0.0, // «كيس»
  or0: 0.26, // «ولا»
  spar0: 0.56, // «سبارينغ؟»
  youKnow: 1.71, // «بتعرف هداك اللاعب»
  six: 3.0, // «ست»
  rounds: 3.24, // «جولات»
  onBag: 3.74, // «الكيس،»
  hits: 4.1, // «بضرب»
  combos: 4.7, // «كومبينيشنز»
  power: 5.54, // «وقوته»
  scary: 6.06, // «مرعبة؟»
  but1: 6.96, // «بس أول ما»
  enters: 7.44, // «يدخل»
  spar1: 7.72, // «سبارينغ،»
  all: 8.63, // «كل إشي»
  changes: 9.02, // «بتغير.»
  hisPunches: 9.48, // «ضرباته»
  become: 10.24, // «بتصير»
  air: 10.54, // «بالهوا،»
  eats: 11.25, // «بياكل»
  blows: 11.46, // «ضربات»
  notSeen: 12.0, // «شايفها،»
  after: 12.52, // «وبعد»
  twoMin: 13.1, // «دقيقتين»
  isDone: 13.66, // «بيكون»
  done: 13.88, // «خلص.»
  why: 14.89, // «ليش؟»
  because: 15.7, // «لأنه»
  big: 16.38, // «كبير»
  worlds: 16.98, // «العالمين.»
  bag2: 18.12, // «الكيس»
  noMove: 18.64, // «بتحرك،»
  noAnswer: 19.46, // «بيرد»
  onYou: 19.78, // «عليك،»
  andYou: 20.24, // «وإنت»
  control: 20.84, // «بتتحكم»
  distance: 21.3, // «بالمسافة»
  speed: 22.04, // «والسرعة»
  timing: 22.54, // «والتوقيت.»
  here: 23.55, // «وهون»
  build: 23.84, // «بتبني»
  strength: 24.18, // «قوتك،»
  technique: 24.82, // «تكنيكك،»
  fitness: 25.56, // «ولياقتك.»
  thousands: 26.44, // «آلاف»
  punches: 26.8, // «الضربات»
  better: 27.78, // «أحسن»
  atHitting: 28.2, // «بالضرب.»
  butSpar: 28.6, // «بس»
  inSpar: 29.16, // «بالسبارينغ،»
  opp: 30.09, // «خصمك»
  moves: 30.38, // «بتحرك،»
  reads: 30.9, // «بيقرأ»
  yourMoves: 31.38, // «حركاتك،»
  answers: 31.98, // «وبيرد»
  onYou2: 32.42, // «عليك.»
  dist2: 33.15, // «المسافة»
  changes2: 33.56, // «بتتغير،»
  chance: 34.08, // «والفرصة»
  may: 34.66, // «ممكن»
  vanish: 34.94, // «تختفي»
  inSecond: 35.36, // «بثانية.»
  andYouNot: 36.16, // «وإنت مش اللي»
  decide: 36.9, // «بتحدد»
  whenHit: 37.36, // «متى»
  youHit: 37.48, // «تضرب،»
  nor: 38.15, // «ولا متى»
  getHit: 38.58, // «بتنضرب.»
  so: 39.02, // «وعشان»
  thus: 39.82, // «هيك،»
  bag3: 40.18, // «الكيس»
  teaches: 40.92, // «بعلمك»
  how: 41.5, // «كيف»
  toHit: 41.8, // «تضرب،»
  andSpar: 42.16, // «والسبارينغ»
  teaches2: 43.14, // «بعلمك»
  how2: 43.8, // «كيف»
  toFight: 44.1, // «تقاتل.»
  andIn: 44.99, // «وفي»
  three: 45.1, // «ثلاث»
  things: 45.44, // «شغلات»
  bag4: 45.92, // «الكيس»
  never: 46.38, // «مستحيل»
  teachYou: 47.0, // «يعلمك إياها.»
  first: 48.25, // «أولاً:»
  firstName: 48.58, // «المسافة.»
  onBag2: 49.69, // «على الكيس»
  distFixed: 50.06, // «المسافة»
  fixed: 50.66, // «ثابتة،»
  butReal: 51.36, // «بس قدام»
  player: 51.74, // «لاعب»
  real: 52.0, // «حقيقي»
  every: 52.46, // «كل»
  moment: 52.84, // «لحظة»
  changes3: 53.28, // «بتتغير.»
  second: 54.25, // «ثانياً:»
  reaction: 54.58, // «ردة الفعل»
  afterHit: 55.5, // «بعد الضربة.»
  bag5: 56.48, // «الكيس»
  wont: 56.74, // «ما رح»
  punish: 57.1, // «يعاقبك»
  ifYou: 57.54, // «إذا»
  dropped: 57.68, // «نزلت»
  yourHand: 58.02, // «إيدك»
  afterYou: 58.3, // «بعد ما»
  hit2: 58.62, // «تضرب،»
  butOpp: 59.31, // «بس»
  opp2: 59.38, // «خصمك»
  will: 59.78, // «رح»
  doIt: 59.94, // «يعملها.»
  third: 60.77, // «ثالثاً:»
  thirdName: 61.16, // «التوقيت.»
  onBag3: 61.98, // «على الكيس»
  youHit2: 62.76, // «بتضرب»
  whenever: 63.2, // «وقت ما بدك،»
  butSpar2: 64.28, // «بس بالسبارينغ»
  must: 65.0, // «لازم»
  know: 65.46, // «تعرف»
  when: 65.82, // «إمتى»
  opp3: 66.04, // «خصمك»
  opens: 66.42, // «بيفتح»
  room: 66.92, // «مجال،»
  before: 67.22, // «قبل ما»
  closes: 67.8, // «تسكر»
  theChance: 68.12, // «الفرصة.»
  like: 68.9, // «ومثل»
  mike: 69.08, // «مايك»
  tyson: 69.3, // «تايسون»
  says: 69.66, // «بيحكي:»
  everyone: 70.4, // «كل واحد»
  has: 70.88, // «عنده»
  plan: 71.16, // «خطة،»
  until: 71.79, // «لحد ما»
  getsHit: 72.2, // «ينضرب»
  onThe: 72.58, // «على»
  mouth: 72.74, // «تمه.»
  butDont: 73.46, // «بس لا تفهمني»
  wrong: 74.04, // «غلط.»
  bag6: 74.67, // «الكيس»
  matters: 74.96, // «مهم،»
  andSpar2: 75.3, // «والسبارينغ»
  matters2: 76.14, // «مهم.»
  bag7: 76.76, // «الكيس»
  builds: 77.06, // «ببني»
  weapon: 77.34, // «سلاحك،»
  andSpar3: 77.82, // «والسبارينغ»
  teaches3: 78.7, // «بيعلمك»
  whenUse: 79.26, // «متى»
  howUse: 79.6, // «وكيف»
  useIt: 80.06, // «تستخدمه.»
  ifBag: 80.91, // «إذا بتضرب»
  bagOnly: 81.34, // «كيس»
  only: 81.58, // «بس،»
  youHave: 81.96, // «معك»
  aWeapon: 82.42, // «سلاح»
  notKnow: 82.82, // «مش عارف»
  useIt2: 83.18, // «تستخدمه.»
  andIfSpar: 84.02, // «وإذا بتعمل»
  sparOnly: 84.42, // «سبارينغ»
  only2: 84.9, // «بس،»
  mayKeep: 85.22, // «ممكن تظل»
  repeat: 85.98, // «تكرر»
  same: 86.4, // «نفس»
  mistakes: 86.58, // «أخطائك.»
  andIf: 87.53, // «وإذا»
  bag8: 87.68, // «الكيس»
  exists: 87.92, // «موجود»
  inEvery: 88.34, // «بكل»
  gym: 88.56, // «جيم،»
  partner: 89.24, // «شريك»
  sparring: 89.48, // «السبارينغ»
  notAlways: 90.02, // «مش دايماً»
  easy: 90.5, // «سهل»
  toFind: 90.76, // «تلاقيه.»
  thats: 91.51, // «عشان هيك،»
  on: 91.96, // «على»
  sparr: 92.04, // «Sparr»
  youCan: 92.78, // «بتقدر»
  find: 93.0, // «تلاقي»
  players: 93.3, // «لاعبين»
  near: 93.68, // «قريبين»
  you: 94.1, // «منك»
  train: 94.42, // «وتتمرن»
  withThem: 95.02, // «معهم.»
  send: 95.61, // «وابعتها»
  toChamp: 95.94, // «لبطل»
  bag9: 96.32, // «الكيس»
  yours: 96.82, // «عندكم»
  inGym: 97.04, // «بالجيم.»
  voEnd: 97.75,
};

/* ---------------------------------------------------------------- worlds -- */

export type WorldId = "B0" | "R0" | "B1" | "R1" | "B2" | "R2" | "B3" | "R3" | "B4" | "R4" | "B5" | "R5" | "R6" | "B7" | "R7" | "G" | "I" | "J" | "Z";
export type Kind = "bag" | "ring" | "map";
export type World = {
  id: WorldId;
  kind: Kind;
  p: PressActor | null;
  a: PressActor | null;
  /** [time a punch lands on the bag, how far it swings] */
  hits: [number, number][];
  /** lens knocks that are not blows on a man */
  shakes: [number, number][];
};

/** the bag hangs here in every bag world; the hero stands at HX */
export const BAG: V2 = [-0.4, 0];
export const HX = 0.45;

const live = (x: PressActor, t0: number, t1: number, bounce = 0.014, heels = 0.6, sway = 1) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, sway);
};
const mk = (id: WorldId, kind: Kind, p: PressActor | null, a: PressActor | null): World => ({ id, kind, p, a, hits: [], shakes: [] });
const bagW = (id: WorldId): World => {
  const p = new PressActor(HX, 0, PF, STANCE.neutral);
  live(p, -2, -1.9, 0.013, 0.6);
  return mk(id, "bag", p, null);
};
const ringW = (id: WorldId, px = 0.5, ax = -0.55, z = 0): World => {
  const p = new PressActor(px, z, PF, STANCE.neutral);
  const a = new PressActor(ax, z, AF, STANCE.neutral);
  a.phase = 1.4;
  live(p, -2, -1.9, 0.013, 0.6);
  live(a, -2, -1.9, 0.012, 0.55);
  return mk(id, "ring", p, a);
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
const hitAt = (from: PressActor, to: PressActor, land: number, kind: PK, mag: number, slow = 1, power = 1.1, dir?: V2) => {
  from.punch(land - 0.19 * slow, kind, power, slow);
  const d = dir ?? unit(from.pos(), to.pos());
  to.push(land, d[0], d[1], mag, 0.5 + mag * 2.2);
};
/** a punch that lands on the bag at `land` */
const AMP: Record<PK, number> = { jab: 0.02, cross: 0.045, hook: 0.035, upper: 0.03 };
const bagHit = (W: World, land: number, kind: PK, power = 1.1, slow = 1, amp?: number) => {
  (W.p as PressActor).punch(land - 0.19 * slow, kind, power, slow);
  W.hits.push([land, amp ?? AMP[kind] * power]);
};
/** thrown, and nobody is there */
const miss = (m: PressActor, land: number, kind: PK, power = 1.15, slow = 1) => m.punch(land - 0.19 * slow, kind, power, slow);
/** `m` catches on his glove the shot that would land at `land` */
const par = (m: PressActor, land: number) => m.parry(land - 0.12, "R", 1);
/** `m` goes round `c`, `deg` degrees, keeping (or taking) the distance, and looks at it */
const orbit = (m: PressActor, c: V2, t: number, deg: number, dur = 0.45, dist?: number) => {
  const p = m.pos();
  const r = dist ?? Math.hypot(p[0] - c[0], p[1] - c[1]);
  const a = Math.atan2(p[1] - c[1], p[0] - c[0]) + (deg * PI) / 180;
  const n: V2 = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  m.moveTo(t, dur, n[0], n[1], PressActor.look(n[0], n[1], c));
};
const tired = (x: PressActor, t0: number, amt = 0.8) => {
  x.sag.go(t0, t0 + 0.8, amt);
  x.alive.go(t0, t0 + 0.5, 0.4);
  x.bounce.go(t0, t0 + 0.5, 0.002);
  x.heels.go(t0, t0 + 0.5, 0.1);
};

/* ------------------------------------------------------------------ cuts -- */
const T1 = 1.6;
const T2 = K.but1 - 0.08;
const T3 = K.because - 0.08;
const T4 = K.bag2 - 0.08;
const T5 = K.butSpar - 0.08;
const T6 = K.so - 0.07;
const T7 = K.andIn - 0.09;
const T8 = K.like - 0.1;
const T9 = K.butDont - 0.08;
const T10 = K.andIf - 0.08;
const T11 = K.thats - 0.06;
const T12 = K.send - 0.06;
const T13 = K.voEnd + 0.2;
export const T_ = { T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, T11, T12, T13 };

/** what is on the frame: one world, or two with the seam between them */
export type Seg = { a: number; b: number; top: WorldId; bot?: WorldId; seam?: number };
export const SEAM = 150;
export const SEAM_HOOK = 330;
export const LAYOUT: Seg[] = [
  { a: -9, b: T1, top: "B0", bot: "R0", seam: SEAM_HOOK },
  { a: T1, b: T2, top: "B1" },
  { a: T2, b: T3, top: "R1" },
  { a: T3, b: T4, top: "B2", bot: "R2" },
  { a: T4, b: T5, top: "B3" },
  { a: T5, b: T6, top: "R3" },
  { a: T6, b: T7, top: "B4", bot: "R4" },
  { a: T7, b: T8, top: "B5", bot: "R5" },
  { a: T8, b: T9, top: "R6" },
  { a: T9, b: T10, top: "B7", bot: "R7" },
  { a: T10, b: T11, top: "G" },
  { a: T11, b: T12, top: "I" },
  { a: T12, b: T13, top: "J" },
  { a: T13, b: 999, top: "Z" },
];
export const segAt = (t: number): Seg => LAYOUT.find((s) => t >= s.a && t < s.b) ?? LAYOUT[LAYOUT.length - 1];
/** boundaries that are not whip-pans */
export const SOFT_CUTS: number[] = [T11, T13];
export const WHIPS: number[] = LAYOUT.map((s) => s.a).filter((t) => t > 0 && !SOFT_CUTS.includes(t));
/** where the seam's top edge sits for a seam of height `h` */
export const seamTop = (h: number) => (h === SEAM_HOOK ? 795 : 810);

/* ---------------------- B0 / R0 · the hook: the same man, two worlds -- */
export const B0 = bagW("B0");
export const R0 = ringW("R0");
{
  bagHit(B0, 0.02, "cross", 1.25);
  bagHit(B0, 0.5, "jab");
  bagHit(B0, 0.78, "cross", 1.2);
  bagHit(B0, 1.1, "hook", 1.15);
  bagHit(B0, 1.42, "cross", 1.25);
  B0.shakes.push([0.02, 0.16]);

  const { p: hero, a: rival } = R0 as { p: PressActor; a: PressActor };
  // frame 0: his cross is already on its way to a head that is no longer there
  miss(hero, 0.02, "cross", 1.25);
  rival.slip(-0.16, -1, 0.15);
  // «سبارينغ؟»: and the answer is on him
  hitAt(rival, hero, 0.74, "cross", 0.15, 1, 1.3);
  hero.cover.go(0.9, 1.05, 0.7);
  hitAt(rival, hero, 1.22, "hook", 0.1, 1, 1.2);
  hero.stepAway(1.3, rival.pos(), 0.25, 0.3);
}

/* ---------------------------- B1 · the man who owns the bag (T1–T2) -- */
export const B1 = bagW("B1");
export const DB1 = {
  pipsIn: K.six - 0.25,
  pipsFrom: K.six,
  pipsTo: K.onBag - 0.1,
  combo: [4.28, 4.54, 4.86, 5.16] as number[], // «كومبينيشنز»: 1-2-3-2
  load: 5.42,
  big: 6.14, // «مرعبة»
  slow: 1.35,
  out: T2 - 0.2,
};
{
  const hero = B1.p as PressActor;
  bagHit(B1, 1.82, "jab");
  bagHit(B1, 2.06, "cross", 1.2);
  bagHit(B1, 2.56, "jab");
  bagHit(B1, 3.02, "cross", 1.2);
  bagHit(B1, 3.5, "hook", 1.15);
  bagHit(B1, 3.86, "cross", 1.2);
  (["jab", "cross", "hook", "cross"] as PK[]).forEach((k, i) => bagHit(B1, DB1.combo[i], k, 1.2));
  // «وقوته مرعبة»: he loads it, and the bag leaves
  hero.charge.go(DB1.load, DB1.load + 0.4, 1);
  hero.charge.go(DB1.big - 0.19 * DB1.slow, DB1.big - 0.08, 0);
  bagHit(B1, DB1.big, "cross", 1.25, DB1.slow, 0.34);
  B1.shakes.push([DB1.big, 0.3]);
  hero.guardUp.go(DB1.big + 0.35, DB1.big + 0.7, -0.05);
}

/* ------------------- R1 · his first sparring round (T2–T3) -- */
export const R1 = ringW("R1", 0.95, -0.6);
export const DR1 = {
  ghostIn: K.hisPunches - 0.1, // the bag he is still hitting
  ghostOut: K.eats - 0.2,
  ghost: [0, 0] as V2,
  airTag: K.air,
  clockIn: K.after - 0.05,
  clockFrom: K.after + 0.1,
  clockTo: K.done - 0.05,
  clockOut: T3 - 0.25,
  stop: K.why - 0.12, // the room stops
};
{
  const { p: hero, a: rival } = R1 as { p: PressActor; a: PressActor };
  // «بس أول ما يدخل سبارينغ»: he walks in the way he walks up to a bag
  hero.stepToward(7.0, rival.pos(), 0.24, 0.4);
  hero.stepToward(7.46, rival.pos(), 0.2, 0.36);
  rival.feint(7.95);
  orbit(rival, hero.pos(), 8.15, 20, 0.42);
  hero.turnToward(8.35, 0.35, rival.pos());
  orbit(rival, hero.pos(), 8.72, -20, 0.42);
  hero.turnToward(8.92, 0.35, rival.pos());
  DR1.ghost = rival.pos();
  // «ضرباته بتصير بالهوا»: the same combination, at the place the man was
  miss(hero, 9.72, "jab", 1.15);
  rival.pull(9.5, 1);
  orbit(rival, hero.pos(), 9.78, 54, 0.5, 1.12);
  miss(hero, 10.02, "cross", 1.3);
  miss(hero, 10.4, "hook", 1.2);
  miss(hero, 10.78, "cross", 1.3);
  // «بياكل ضربات مش شايفها»: from the side he is not looking at
  hitAt(rival, hero, 11.42, "jab", 0.07);
  hitAt(rival, hero, 11.76, "cross", 0.15, 1, 1.3);
  hitAt(rival, hero, 12.36, "hook", 0.11, 1, 1.2);
  hero.cover.go(12.4, 12.55, 0.8);
  // «وبعد دقيقتين بيكون خلص»
  rival.stepAway(12.75, hero.pos(), 0.4, 0.5);
  hero.cover.go(12.9, 13.2, 0);
  tired(hero, 13.0, 0.85);
  rival.alive.go(13.4, 13.9, 0.6);
}

/* -------------------- B2 / R2 · «فرق كبير بين العالمين» (T3–T4) -- */
export const B2 = bagW("B2");
export const R2 = ringW("R2");
export const D2 = { tags: K.worlds };
{
  bagHit(B2, 15.9, "jab");
  bagHit(B2, 16.16, "cross", 1.2);
  bagHit(B2, 16.86, "jab");
  bagHit(B2, 17.12, "cross", 1.2);
  bagHit(B2, 17.62, "hook", 1.15);
  const { p: hero, a: rival } = R2 as { p: PressActor; a: PressActor };
  miss(hero, 15.98, "jab", 1);
  par(rival, 15.98);
  rival.punch(16.45, "jab", 1);
  hero.parry(16.52, "R", 1);
  orbit(rival, hero.pos(), 16.9, 16, 0.4);
  hero.turnToward(17.1, 0.35, rival.pos());
  miss(hero, 17.6, "jab", 1);
  rival.pull(17.4, 0.8);
}

/* ---------------------------- B3 · the bag's world (T4–T5) -- */
export const B3 = bagW("B3");
export const DB3 = {
  pin: K.noMove - 0.25, // the mark under the bag
  pinOut: K.andYou,
  hands: K.noAnswer - 0.2, // he drops his hands in front of it
  chipsA: [K.distance, K.speed, K.timing] as number[],
  chipsAOut: K.here - 0.1,
  line: K.distance - 0.1,
  lineOut: K.speed + 0.1,
  chipsB: [K.strength, K.technique, K.fitness] as number[],
  chipsBOut: K.thousands - 0.12,
  count: K.thousands,
  countTo: K.atHitting,
  countOut: T5 - 0.2,
};
{
  const hero = B3.p as PressActor;
  // «الكيس ما بتحرك»: he goes round it, and it hangs where it hangs
  orbit(hero, BAG, 18.14, 34, 0.5);
  orbit(hero, BAG, 18.76, -34, 0.5);
  // «ما بيرد عليك»: two shots, then the hands come down, chin out
  bagHit(B3, 19.42, "jab");
  bagHit(B3, 19.66, "cross", 1.2);
  hero.drop(19.9, 20.45, "L", 0.32);
  hero.drop(19.9, 20.45, "R", 0.32);
  hero.lean.go(19.95, 20.15, 0.07);
  hero.lean.go(20.4, 20.6, 0);
  // «بتتحكم بالمسافة»: out, and in again, when he likes
  hero.stepAway(21.24, BAG, 0.34, 0.34);
  hero.stepToward(21.66, BAG, 0.34, 0.32);
  // «والسرعة»
  bagHit(B3, 22.14, "jab", 1);
  bagHit(B3, 22.34, "cross", 1.05);
  bagHit(B3, 22.56, "jab", 1);
  bagHit(B3, 22.78, "cross", 1.05);
  // «والتوقيت»: he waits. Then one.
  bagHit(B3, 23.42, "hook", 1.15);
  // «قوتك»
  hero.charge.go(23.72, 24.02, 1);
  hero.charge.go(24.06, 24.18, 0);
  bagHit(B3, 24.3, "cross", 1.25, 1.15, 0.22);
  B3.shakes.push([24.3, 0.18]);
  // «تكنيكك»
  bagHit(B3, 24.94, "jab");
  bagHit(B3, 25.16, "cross", 1.15);
  bagHit(B3, 25.46, "hook", 1.1);
  // «ولياقتك»: it does not stop
  let k = 0;
  for (let t = 25.86; t < T5 - 0.1; t += 0.215) bagHit(B3, +t.toFixed(3), k++ % 2 ? "cross" : "jab", k % 2 ? 1.05 : 1);
}

/* ----------------------- R3 · sparring's world (T5–T6) -- */
export const R3 = ringW("R3");
export const DR3 = {
  trailFrom: K.opp,
  trailOut: K.reads + 0.2,
  path: [] as V2[], // where he went
  read: K.reads + 0.42, // «قرأها»
  readOut: K.answers + 0.1,
  line: K.dist2 - 0.1,
  lineOut: K.chance - 0.1,
  open: K.chance + 0.04, // the opening
  shut: K.vanish + 0.2,
  openOut: K.inSecond + 0.55,
  late: 35.3,
  first: 37.14, // he decides when you punch…
  got: K.getHit + 0.05, // …and when you are hit
};
{
  const { p: hero, a: rival } = R3 as { p: PressActor; a: PressActor };
  rival.feint(28.86);
  miss(hero, 29.5, "jab", 1);
  par(rival, 29.5);
  // «خصمك بتحرك»
  DR3.path.push(rival.pos());
  orbit(rival, hero.pos(), 30.08, 24, 0.4);
  DR3.path.push(rival.pos());
  orbit(rival, hero.pos(), 30.48, 24, 0.4);
  DR3.path.push(rival.pos());
  hero.turnToward(30.62, 0.38, rival.pos());
  // «بيقرأ حركاتك»: you load it, and he is gone before it leaves
  hero.charge.go(30.86, 31.16, 0.9);
  hero.charge.go(31.2, 31.32, 0);
  miss(hero, 31.46, "cross", 1.3);
  rival.slip(31.22, -1, 0.15);
  // «وبيرد عليك»
  hitAt(rival, hero, 32.3, "cross", 0.14, 1, 1.25);
  // «المسافة بتتغير»: out, in, out
  rival.stepAway(33.12, hero.pos(), 0.42, 0.36);
  rival.stepToward(33.56, hero.pos(), 0.62, 0.36);
  rival.stepAway(33.98, hero.pos(), 0.2, 0.3);
  // «والفرصة ممكن تختفي بثانية»: his right hand comes down for a second…
  rival.drop(DR3.open, DR3.shut + 0.05, "R", 0.34);
  rival.cover.go(DR3.shut, DR3.shut + 0.14, 0.9);
  // …and yours arrives when it is back
  hitAt(hero, rival, DR3.late, "cross", 0.035, 1, 1.25);
  rival.cover.go(35.7, 35.95, 0);
  // «مش اللي بتحدد متى تضرب»: you set your feet for it, he does not wait
  hero.charge.go(36.5, 36.95, 0.9);
  hitAt(rival, hero, DR3.first, "jab", 0.07);
  hero.charge.go(37.12, 37.22, 0);
  miss(hero, 37.72, "jab", 1);
  rival.pull(37.5, 0.8);
  // «ولا متى بتنضرب»
  rival.feint(38.16);
  hitAt(rival, hero, DR3.got, "cross", 0.16, 1, 1.3);
}

/* ---------- B4 / R4 · the thesis: how to punch / how to fight (T6–T7) -- */
export const B4 = bagW("B4");
export const R4 = ringW("R4");
export const D4 = {
  topOn: K.bag3 - 0.1,
  botOn: K.andSpar - 0.1,
  hit: K.how, // «كيف تضرب»
  fight: K.how2, // «كيف تقاتل»
  out: T7 - 0.25,
};
{
  bagHit(B4, 39.3, "jab");
  bagHit(B4, 39.56, "cross", 1.2);
  bagHit(B4, 40.34, "jab");
  bagHit(B4, 40.58, "cross", 1.2);
  bagHit(B4, 40.94, "hook", 1.15);
  bagHit(B4, 41.92, "cross", 1.25, 1.1, 0.2); // «تضرب»
  B4.shakes.push([41.92, 0.14]);
  bagHit(B4, 42.9, "jab");
  bagHit(B4, 43.16, "cross", 1.2);
  bagHit(B4, 44.02, "jab");
  bagHit(B4, 44.28, "cross", 1.2);
  const { p: hero, a: rival } = R4 as { p: PressActor; a: PressActor };
  rival.feint(39.5);
  hero.feint(40.3);
  orbit(rival, hero.pos(), 40.9, 14, 0.4);
  hero.turnToward(41.1, 0.35, rival.pos());
  // «والسبارينغ بعلمك كيف تقاتل»: his jab, your head off it, yours back…
  rival.punch(42.5, "jab", 1.05);
  hero.slip(42.5, 1, 0.12);
  hitAt(hero, rival, 42.98, "cross", 0.1, 1, 1.2);
  // …his hook, you under it, round him, and the hook is yours
  rival.punch(43.38, "hook", 1.1);
  hero.roll(43.4, 1, 0.8);
  hitAt(hero, rival, K.toFight + 0.12, "hook", 0.14, 1, 1.25);
}

/* ----- B5 / R5 · three things the bag cannot teach (T7–T8) -- */
// the SAME man throws the SAME punches at the SAME moments in both halves. On the bag every one
// of them lands and nothing comes back. Below, a man is standing where the bag was.
export const B5 = bagW("B5");
export const R5 = ringW("R5");
export const D5 = {
  three: K.three,
  no: K.never, // «مستحيل»: the bag's half goes cold
  noOut: K.first - 0.25,
  // one: distance
  one: K.first,
  topOn1: K.onBag2 - 0.1,
  botOn1: K.butReal - 0.08,
  lock: K.fixed,
  short: 0, // your jab falls short (set below)
  close: 0, // he is on top of you
  // two: after the punch
  two: K.second,
  topOn2: K.bag5 - 0.1,
  botOn2: K.butOpp - 0.06,
  dropTop: K.dropped - 0.12, // the hand comes back low, on the bag
  dropTopOut: K.butOpp - 0.2,
  dropBot: 59.62,
  punished: K.doIt + 0.58, // after the word, so «يعملها» is heard
  slow2: 1.3,
  // three: timing
  thr: K.third,
  topOn3: K.onBag3 - 0.1,
  botOn3: K.butSpar2 - 0.08,
  shutFrom: K.butSpar2 + 0.15, // his guard is closed
  blocked: 65.3,
  open: K.opens, // it opens
  land: K.room + 0.02, // you are in it
  shut: K.closes, // and it shuts
  out: T8 - 0.25,
};
/** every punch the hero throws in the three things: [lands at, kind, power] */
const FIVE: [number, PK, number][] = [
  [45.3, "jab", 1.05],
  [45.56, "cross", 1.2],
  [46.6, "jab", 1.05],
  [47.1, "cross", 1.2],
  [47.82, "hook", 1.1],
  // one
  [49.98, "jab", 1.1],
  [50.58, "jab", 1.1],
  [51.98, "jab", 1.1],
  [52.34, "cross", 1.2],
  // two
  [54.92, "jab", 1.05],
  [55.62, "jab", 1.05],
  [55.9, "cross", 1.2],
  [57.5, "jab", 1.1],
  [59.52, "jab", 1.1],
  // three
  [62.62, "cross", 1.2],
  [63.36, "jab", 1.05],
  [63.62, "cross", 1.2],
  [65.3, "jab", 1.1],
  [K.room + 0.02, "cross", 1.25],
  [68.3, "jab", 1.05],
];
export const LOW: [number, number][] = [
  [57.66, 59.1],
  [59.68, 61.0],
];
{
  for (const [t, k, pw] of FIVE) bagHit(B5, t, k, pw);
  for (const [a, b] of LOW) (B5.p as PressActor).drop(a, b, "L", 0.4);

  const { p: hero, a: rival } = R5 as { p: PressActor; a: PressActor };
  for (const [t, k, pw] of FIVE) miss(hero, t, k, pw);
  for (const [a, b] of LOW) hero.drop(a, b, "L", 0.4);
  // the intro: he catches what he is given
  par(rival, 45.3);
  rival.pull(45.4, 0.7);
  par(rival, 46.6);
  rival.pull(46.94, 0.8);
  rival.roll(47.66, -1, 0.7);
  // ONE · «قدام لاعب حقيقي كل لحظة بتتغير»
  par(rival, 49.98);
  par(rival, 50.58);
  rival.stepAway(51.44, hero.pos(), 0.42, 0.36); // …and your jab is a hand short
  D5.short = 51.98;
  rival.stepToward(52.5, hero.pos(), 0.66, 0.34); // …and now he is on your chest
  hitAt(rival, hero, 52.98, "jab", 0.08);
  D5.close = 52.9;
  rival.stepAway(53.4, hero.pos(), 0.24, 0.34);
  // TWO · «بس خصمك رح يعملها»
  par(rival, 54.92);
  par(rival, 55.62);
  rival.pull(55.74, 0.8);
  par(rival, 57.5);
  rival.feint(58.7);
  // the same jab, the same low hand — and this time his right is where the hand should be
  rival.slip(59.38, 1, 0.13);
  hitAt(rival, hero, D5.punished, "cross", 0.19, D5.slow2, 1.3);
  // THREE · «لازم تعرف إمتى خصمك بيفتح لك مجال»
  par(rival, 62.62);
  par(rival, 63.36);
  rival.pull(63.46, 0.8);
  rival.cover.go(D5.shutFrom, D5.shutFrom + 0.3, 0.9);
  rival.push(D5.blocked, -1, 0, 0.03, 0.4); // on his gloves
  rival.cover.go(D5.open - 0.14, D5.open, 0);
  rival.punch(D5.open + 0.02, "jab", 1.05); // he throws — and for that long he is open
  hero.slip(D5.open + 0.08, 1, 0.12);
  rival.push(D5.land, -1, 0, 0.15, 0.85);
  rival.cover.go(D5.shut - 0.1, D5.shut + 0.12, 0.9);
  rival.push(68.3, -1, 0, 0.03, 0.4);
}

/* ------------------- R6 · Tyson: a plan, until (T8–T9) -- */
export const R6 = ringW("R6");
export const DR6 = {
  card: K.mike - 0.1,
  cardOut: K.everyone - 0.12,
  plan: K.everyone + 0.05,
  land: K.mouth - 0.04,
  slow: 1.5,
  out: T9 - 0.2,
};
{
  const { p: hero, a: rival } = R6 as { p: PressActor; a: PressActor };
  rival.feint(69.5);
  // the plan, as he drilled it
  miss(hero, 70.98, "jab", 1.05);
  par(rival, 70.98);
  miss(hero, 71.3, "cross", 1.2);
  rival.slip(71.14, -1, 0.13);
  // «لحد ما ينضرب على تمه»
  hitAt(rival, hero, DR6.land, "cross", 0.22, DR6.slow, 1.35);
  tired(hero, DR6.land + 0.25, 0.5);
}

/* ----------- B7 / R7 · both matter; one without the other (T9–T10) -- */
export const B7 = bagW("B7");
export const R7 = ringW("R7");
export const D7 = {
  okTop: K.matters,
  okBot: K.matters2,
  okOut: K.bag7 - 0.15,
  topOn: K.bag7 - 0.1,
  glow: K.builds, // the weapon
  botOn: K.andSpar3 - 0.1,
  when: K.whenUse + 0.06,
  how: K.howUse + 0.12,
  bothOn: K.ifBag - 0.1,
  bagOnly: K.bagOnly,
  ghostIn: K.youHave - 0.1,
  ghost: [0, 0] as V2,
  ghostOut: 83.3,
  sparOnly: K.sparOnly, // the bag's half goes dark
  again: [0, 0] as [number, number], // the same mistake, twice
  out: T10 - 0.2,
};
{
  const hb = B7.p as PressActor;
  void hb;
  for (const [t, k, pw] of [
    [73.72, "jab", 1.05],
    [73.98, "cross", 1.2],
    [74.98, "cross", 1.25],
    [75.72, "jab", 1.05],
    [76.94, "jab", 1.1],
    [77.2, "cross", 1.25],
    [77.56, "hook", 1.2],
    [78.5, "jab", 1.05],
    [78.76, "cross", 1.2],
    [79.84, "jab", 1.05],
    [80.12, "cross", 1.2],
    [81.2, "jab", 1.05],
    [81.46, "cross", 1.25],
    [82.3, "hook", 1.15],
    [82.92, "cross", 1.25],
    [83.6, "jab", 1.05],
  ] as [number, PK, number][])
    bagHit(B7, t, k, pw);

  const { p: hero, a: rival } = R7 as { p: PressActor; a: PressActor };
  miss(hero, 73.84, "jab", 1);
  par(rival, 73.84);
  rival.punch(74.4, "jab", 1);
  hero.parry(74.47, "R", 1);
  rival.feint(75.4);
  hero.feint(76.2);
  rival.feint(77.3);
  // «بيعلمك متى وكيف تستخدمه»: his jab, your head off it — now — and round it
  rival.punch(78.86, "jab", 1.05);
  hero.slip(78.9, 1, 0.12);
  hitAt(hero, rival, D7.when, "cross", 0.13, 1, 1.25);
  hitAt(hero, rival, D7.how, "hook", 0.1, 1, 1.15);
  rival.stepAway(80.0, hero.pos(), 0.2, 0.35);
  rival.stepToward(80.6, hero.pos(), 0.2, 0.35);
  // «كيس بس: معك سلاح مش عارف تستخدمه»: all of it, at the place he was
  // he steps back out of it, and you go on hitting the place he was: the bag is the one thing
  // you know the distance to
  D7.ghost = rival.pos();
  rival.pull(81.86, 1);
  rival.stepAway(82.0, hero.pos(), 0.62, 0.4);
  hero.charge.go(81.85, 82.2, 0.9);
  hero.charge.go(82.22, 82.34, 0);
  miss(hero, 82.5, "cross", 1.25);
  miss(hero, 82.92, "hook", 1.2);
  rival.stepToward(83.02, hero.pos(), 0.62, 0.34);
  hitAt(rival, hero, 83.46, "jab", 0.07);
  // «سبارينغ بس: تظل تكرر نفس أخطائك»: the jab, the low hand, his right over it. And again.
  const again = (cross: number, hook: number) => {
    miss(hero, cross, "jab", 1.1);
    par(rival, cross);
    hero.drop(cross + 0.14, hook + 0.45, "L", 0.4);
    hitAt(rival, hero, hook, "cross", 0.13, 1, 1.25);
  };
  again(85.12, 85.6);
  again(86.3, K.mistakes + 0.2);
  D7.again = [85.6, K.mistakes + 0.2];
}

/* ------------- G · a bag in every gym; a partner is not (T10–T11) -- */
export const G = mk("G", "ring", new PressActor(0.5, 0, PF, STANCE.neutral), new PressActor(-0.55, 0, AF, STANCE.neutral));
/** a row of bags down the side of the gym, beside the ring: the nearest first */
export const GYM_BAGS: V2[] = [
  [-4.5, 3.4],
  [-4.5, 1.3],
  [-4.5, -0.8],
  [-4.5, -2.9],
  [-4.5, -5.0],
  [-4.5, -7.1],
];
export const DG = {
  bagsFrom: K.bag8 - 0.05,
  bagsTo: K.gym + 0.1,
  down: K.partner - 0.3, // the lens leaves the bags for the ring
  ghost: K.partner, // the outline of the man who is not there
  q: K.notAlways,
};
{
  const hero = G.p as PressActor;
  const gone = G.a as PressActor;
  live(hero, -2, -1.9, 0.012, 0.55);
  gone.alive.go(-2, -1.9, 0.3);
  gone.bounce.go(-2, -1.9, 0.004);
  miss(hero, 89.9, "jab", 1);
  hero.guardUp.go(90.5, 91.0, -0.06);
}

/* -------------------------------------------- I · the app (T11–T12) -- */
export const I = mk("I", "map", null, null);
export const PHONE = {
  in: K.sparr + 0.52,
  pins: [K.find, K.find + 0.14, K.find + 0.28] as [number, number, number],
  profile: K.near - 0.02,
  session: K.train - 0.05,
  scroll: K.train + 0.1,
  tap: K.withThem + 0.08,
  out: T12 + 0.02,
};

/* ------------- J · the one you send it to (T12–T13) -- */
export const J = bagW("J");
export const DJ = { sendIn: K.send, sendOut: K.yours, champ: K.toChamp, champOut: T13 - 0.15, big: K.voEnd - 0.08 };
{
  const hero = J.p as PressActor;
  bagHit(J, 95.72, "jab", 1.1);
  bagHit(J, 95.96, "cross", 1.25);
  bagHit(J, 96.3, "hook", 1.2);
  bagHit(J, 96.6, "cross", 1.3);
  bagHit(J, 96.98, "jab", 1.1);
  hero.charge.go(97.1, 97.35, 1);
  hero.charge.go(DJ.big - 0.19 * 1.2, DJ.big - 0.08, 0);
  bagHit(J, DJ.big, "cross", 1.25, 1.2, 0.3);
  J.shakes.push([DJ.big, 0.24]);
}

/* ---------- Z · the last shot: somebody is standing there (T13–END) -- */
export const Z = ringW("Z", 0.5, -1.9);
export const DZ = { touch: T13 + 1.2, endIn: T13 + 1.55, tagline: T13 + 1.95 };
{
  const { p: hero, a: mate } = Z as { p: PressActor; a: PressActor };
  mate.moveTo(T13 - 0.35, 0.5, -1.2, 0);
  mate.moveTo(T13 + 0.2, 0.5, -0.58, 0);
  // the glove touch: both lead hands out, slow, and they meet
  hero.punch(DZ.touch - 0.19 * 1.7, "jab", 0.8, 1.7);
  mate.punch(DZ.touch - 0.19 * 1.7, "jab", 0.8, 1.7);
  Z.shakes.push([DZ.touch, 0.06]);
}

/* ------------------------------------------------------------ registry -- */
export const WORLDS: Record<WorldId, World> = { B0, R0, B1, R1, B2, R2, B3, R3, B4, R4, B5, R5, R6, B7, R7, G, I, J, Z };
export const menOf = (w: World): PressActor[] => [w.p, w.a].filter(Boolean) as PressActor[];
/** when each world is on the frame */
export const spanOf = (id: WorldId): [number, number] => {
  const s = LAYOUT.find((x) => x.top === id || x.bot === id) as Seg;
  return [Math.max(0, s.a), Math.min(END_SECONDS, s.b)];
};

/** how far the bag has swung at t (radians: the bottom goes away from the hero, to -x) */
export const bagAngle = (w: World, t: number) => {
  let a = 0;
  for (const [t0, amp] of w.hits) {
    const dt = t - t0;
    if (dt < 0 || dt > 6) continue;
    a += amp * Math.exp(-dt * 1.15) * Math.sin(2 * PI * 0.62 * dt + 0.25) * Math.min(1, dt / 0.05);
  }
  return Math.max(-0.5, Math.min(0.5, a));
};
/** the shudder a shot puts through it: 0..1, gone in a fifth of a second */
export const bagJolt = (w: World, t: number) => {
  let j = 0;
  for (const [t0, amp] of w.hits) {
    const dt = t - t0;
    if (dt < 0 || dt > 0.25) continue;
    j = Math.max(j, Math.min(1, amp * 7) * Math.exp(-dt / 0.06));
  }
  return j;
};

/* ---------------------------------------------- what each half is doing -- */

/** 0 = lit, 1 = turned down. The voice is in one half at a time. */
const dimTrack = (pts: [number, number][]) => {
  const tr = new Track(pts[0][1]);
  for (let i = 1; i < pts.length; i++) tr.go(pts[i][0], pts[i][0] + 0.3, pts[i][1]);
  return tr;
};
export const DIM: Partial<Record<WorldId, Track>> = {
  B4: dimTrack([[0, 0], [D4.botOn, 0.62], [K.toFight + 0.45, 0]]),
  R4: dimTrack([[0, 0], [D4.topOn, 0.62], [D4.botOn, 0]]),
  B5: dimTrack([[0, 0], [D5.botOn1, 0.62], [D5.two - 0.2, 0], [D5.botOn2, 0.62], [D5.thr - 0.2, 0], [D5.botOn3, 0.62]]),
  R5: dimTrack([[0, 0], [D5.topOn1, 0.62], [D5.botOn1, 0], [D5.topOn2, 0.62], [D5.botOn2, 0], [D5.topOn3, 0.62], [D5.botOn3, 0]]),
  B7: dimTrack([[0, 0], [D7.botOn, 0.62], [D7.bothOn, 0], [D7.sparOnly - 0.1, 0.8]]),
  R7: dimTrack([[0, 0], [D7.topOn, 0.62], [D7.botOn, 0]]),
};

/** the three things, as the tracker names them */
export const POINTS: { at: number; title: string }[] = [
  { at: K.first, title: "المسافة" },
  { at: K.second, title: "ردّة الفعل بعد الضربة" },
  { at: K.third, title: "التوقيت" },
];

export const U = {
  sparr: K.sparr,
  phone: PHONE,
  endIn: DZ.endIn,
  tagline: DZ.tagline,
  end: END_SECONDS,
};

/** the cover: the hook's frame, the answer landing below */
export const COVER_T = 0.78;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, PressActor, number, number, number][] = [];
export const PAIRS: [string, PressActor, PressActor, number, number, number?][] = [];
for (const id of Object.keys(WORLDS) as WorldId[]) {
  const w = WORLDS[id];
  if (w.kind !== "ring") continue;
  const [a, b] = spanOf(id);
  if (w.p) BOUNDED.push([id + "p", w.p, a, b, 2.4]);
  if (w.a && id !== "G") BOUNDED.push([id + "a", w.a, a, b, 2.4]);
  if (w.p && w.a && id !== "G") PAIRS.push([id, w.p, w.a, a, b, 0.6]);
}
