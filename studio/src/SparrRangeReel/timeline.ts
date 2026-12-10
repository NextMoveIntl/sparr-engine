import { STANCE, Track } from "../SparrFiveReel/actor";
import { PressActor } from "../SparrPressReel/actor";

/**
 * SparrRangeReel — «قريب ولا بعيد؟» (inside or outside). Built 2026-12-02 on the engine's
 * ElevenLabs Fahad take (vo48.wav, 115.68 s, 257 words, aligned 257/257). Every onset below is
 * from work/2026-12-04-reel-inside-or-outside/aligned.json. NO MUSIC.
 *
 * THE DEVICE: the range on the canvas. Three bands drawn on the ring floor round the man you face,
 * pointing at you: CLOSE (chest to chest), MIDDLE (red), FAR (the end of a long jab). Where you
 * stand is a band. The outside man keeps you in the far one, the inside man in the close one, and
 * the beginner stands in the red one.
 *
 * World: ring centred on the origin, ropes at |x|,|z| = 2.6. In a two-man world YOU («إنت», steel
 * body, bone gloves) start on -x facing +x and the OTHER man on +x facing -x. Camera az 0 = on +z:
 * profile, you screen-left. Every actor is authored in REAL seconds against the VO.
 */

export const FPS = 30;
export const END_SECONDS = 118.0;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const OF = -PI / 2; // the other man, on +x, faces -x
export const YF = PI / 2; // you, on -x, face +x
type V2 = [number, number];

/* ------------------------------------------------------------ the words -- */
export const K = {
  punch0: 0.0, // «بتلاكم»
  close0: 0.8, // «قريب...»
  or0: 1.88, // «ولا»
  far0: 2.24, // «بعيد؟»
  diff: 3.08, // «والفرق»
  notOnly: 3.68, // «مش بس»
  how: 4.2, // «كم»
  span: 4.36, // «شبر»
  between: 4.76, // «بينك»
  opp: 5.32, // «خصمك.»
  really: 6.16, // «بالحقيقة،»
  these: 7.04, // «هدول»
  players: 7.44, // «لاعبين»
  notAlike: 8.12, // «بشبهوا»
  atAll: 8.8, // «أبداً.»
  andIn: 9.6, // «وفي»
  place: 9.76, // «مكان»
  third: 10.08, // «ثالث،»
  mid: 10.84, // «بالنّص،»
  worse: 11.76, // «أسوأ»
  both0: 12.48, // «الاثنين.»
  first: 13.32, // «أول»
  one: 13.6, // «واحد،»
  outside: 14.64, // «البرّا،»
  lives: 15.6, // «عايش»
  jab1: 16.2, // «الجاب»
  stays: 17.12, // «وبضلّ»
  end: 18.24, // «آخر»
  dist1: 18.48, // «المسافة،»
  hisHand: 19.32, // «إيده»
  reaches: 19.6, // «بتوصلك»
  yourHand: 20.32, // «وإيدك»
  reachHim: 20.96, // «بتوصله.»
  hits: 21.76, // «بضرب»
  jab2: 22.16, // «جاب،»
  goes: 22.72, // «بطلع»
  angle: 23.04, // «بزاوية،»
  before: 23.8, // «وقبل»
  catch: 24.28, // «تلحقه»
  hitYou: 25.12, // «ضربك»
  jab3: 25.56, // «جاب»
  again: 25.72, // «ثاني.»
  usually: 26.4, // «غالباً»
  tall: 26.88, // «طويل،»
  arms: 27.56, // «إيديه»
  long: 27.88, // «طوال،»
  legs: 28.48, // «ورجليه»
  light: 28.96, // «خفاف.»
  most: 29.64, // «والأهم؟»
  he: 30.48, // «هو»
  decides: 30.96, // «بقرّر»
  dist2: 31.36, // «المسافة،»
  notYou: 32.2, // «مش إنت.»
  drill: 33.04, // «وتمرينه»
  simple: 33.52, // «بسيط:»
  dJab1: 34.52, // «جاب،»
  dSide1: 35.4, // «لجنب.»
  dJab2: 36.28, // «جاب،»
  dSide2: 37.24, // «لجنب،»
  round: 37.84, // «جولة»
  full: 38.24, // «كاملة،»
  feet: 39.36, // «رجليك»
  walk: 39.76, // «يمشوا»
  own: 40.08, // «لحالهم.»
  but: 40.92, // «أما»
  inside: 41.4, // «الجوّا،»
  here: 42.24, // «فهون»
  story: 42.64, // «القصة»
  other: 43.12, // «غير.»
  this: 43.64, // «هاد»
  lives2: 44.56, // «عايش»
  chest: 44.96, // «صدره»
  toChest: 45.32, // «بصدرك،»
  head: 46.08, // «وراسه»
  shoulder: 46.64, // «كتفك.»
  hits2: 47.44, // «بضرب»
  hook: 47.84, // «هوك»
  upper: 48.24, // «وأبركت»
  body: 48.92, // «الجسم،»
  stays2: 49.56, // «وبضلّ»
  inside2: 49.92, // «داخل،»
  notGive: 50.8, // «بعطيك»
  span2: 51.68, // «شبر»
  extend: 52.04, // «تمدّ»
  hand2: 52.45, // «إيدك.»
  usually2: 53.2, // «غالباً»
  shorter: 53.64, // «أقصر،»
  neck: 54.36, // «رقبته»
  strong: 54.88, // «قويّة،»
  takes: 55.44, // «وبتحمّل»
  blows: 55.92, // «الضرب.»
  drill2: 56.6, // «وتمرينه؟»
  yourHead: 57.68, // «راسك»
  chest2: 58.28, // «صدر»
  three: 59.2, // «وثلاث»
  minutes: 59.6, // «دقايق»
  hooks: 60.16, // «هوكات»
  short: 60.6, // «قصيرة»
  body2: 61.12, // «الجسم،»
  noStep: 61.84, // «وولا»
  step: 62.28, // «خطوة»
  back: 62.56, // «لورا.»
  look: 63.24, // «وشوف»
  ricky: 63.6, // «ريكي»
  hatton: 63.8, // «هاتون»
  vs: 64.28, // «ضد»
  kostya: 64.56, // «كوستيا»
  tszyu: 64.96, // «تسيو،»
  year: 65.56, // «سنة»
  two0: 65.72, // «ألفين»
  five: 66.12, // «وخمسة.»
  tszyu2: 66.8, // «تسيو»
  champ: 67.44, // «بطل»
  world: 67.76, // «العالم،»
  oneOf: 68.4, // «وواحد»
  hardest: 69.12, // «أقوى»
  punchers: 69.4, // «الضاربين»
  weight: 69.92, // «بوزنه،»
  puncher: 70.64, // «والضارب»
  strong2: 71.12, // «القوي»
  needs: 71.76, // «بدّه»
  room: 72.08, // «مسافة.»
  hatton2: 72.88, // «هاتون»
  didnt: 73.6, // «ما»
  give: 73.88, // «عطاه»
  it: 74.16, // «إياها.»
  stayed: 74.88, // «ضلّ»
  in3: 75.32, // «داخل»
  onBody3: 76.24, // «الجسم»
  andHead: 76.8, // «وعلى»
  head3: 77.0, // «الراس،»
  round1: 77.72, // «جولة»
  round2: 78.4, // «جولة.»
  beforeLast: 79.0, // «وقبل»
  lastRound: 79.28, // «الجولة»
  last: 79.6, // «الأخيرة،»
  tszyu3: 80.4, // «تسيو»
  out: 81.04, // «طلع»
  corner: 81.44, // «زاويته.»
  but2: 82.32, // «بس»
  inside4: 83.44, // «الجوّا»
  better: 83.88, // «أحسن»
  outside4: 84.36, // «البرّا،»
  or: 84.91, // «أو»
  reverse: 85.04, // «العكس.»
  each: 85.84, // «كل»
  wins: 86.4, // «بربَح»
  place3: 86.76, // «بمكانه.»
  problem: 87.64, // «المشكلة»
  most2: 88.8, // «أغلب»
  starting: 89.48, // «ببلّشوا،»
  stand: 90.36, // «واقفين»
  middle: 90.76, // «بالنّص.»
  notFar: 91.56, // «مش»
  far: 91.76, // «بعيد»
  escape: 92.56, // «تهرب»
  jabOf: 93.08, // «جاب»
  opp2: 93.32, // «خصمك،»
  notClose: 94.0, // «ومش»
  close: 94.2, // «قريب»
  shut: 95.04, // «تسكّر»
  hookOf: 95.64, // «هوكه.»
  meaning: 96.32, // «يعني...»
  eat: 97.04, // «بتاكل»
  both: 97.56, // «الاثنين.»
  so: 98.4, // «وعشان»
  where: 99.08, // «وين»
  yourPlace: 99.44, // «مكانك،»
  must: 100.16, // «لازم»
  try: 100.4, // «تجرّب»
  both2: 100.8, // «الاثنين»
  front: 101.28, // «قدّام»
  player3: 101.68, // «لاعب»
  real: 102.08, // «حقيقي،»
  not3: 102.8, // «مش»
  bag: 103.28, // «كيس.»
  thats: 104.04, // «وهاد»
  on2: 104.96, // «على»
  sparr: 105.12, // «Sparr.»
  find: 105.76, // «بتلاقي»
  boxers: 106.16, // «ملاكمين»
  near: 106.76, // «قريبين»
  you2: 107.2, // «منك،»
  choose: 107.84, // «وبتختاروا»
  howMuch: 108.4, // «قدّيش»
  sparring: 108.8, // «السبارينغ»
  light2: 109.36, // «خفيف»
  hard: 110.08, // «قوي»
  before2: 110.56, // «قبل»
  start: 110.96, // «تبدأوا.»
  download: 111.76, // «نزّل»
  sparr2: 112.08, // «Sparr.»
  send: 112.72, // «وابعثها»
  friend: 113.12, // «لصاحبك»
  always: 114.16, // «دايماً»
  stands: 114.64, // «واقف»
  middle2: 114.96, // «بالنّص.»
  voEnd: 115.55,
};

/* ---------------------------------------------------------------- worlds -- */

export type WorldId =
  | "H0" | "H1" | "S" | "P" | "M"
  | "A1" | "A2" | "A3" | "A4"
  | "B" | "BD" | "R" | "RC"
  | "NO" | "NI" | "X" | "Y" | "YB" | "I" | "J";
export type Kind = "ring" | "bag" | "map";
/** who a man is drawn as */
export type Who = "you" | "out" | "in" | "opp";
export type World = {
  id: WorldId;
  kind: Kind;
  /** «إنت» (or, in the P and R worlds, the second man) */
  y: PressActor | null;
  /** the man you face */
  o: PressActor | null;
  wy: Who;
  wo: Who;
  /** [time a punch lands on the bag, how far it swings] */
  hits: [number, number][];
  /** lens knocks that are not blows on a man */
  shakes: [number, number][];
  /** blows that land on the BODY: [t, on whom] — the flash goes on the ribs, not the head */
  body: [number, "y" | "o"][];
};

/** how tall each man is drawn: the outside man is long, the inside man short */
export const SCALE: Record<Who, number> = { you: 1.0, out: 1.1, in: 0.93, opp: 1.0 };

const live = (x: PressActor, t0: number, t1: number, bounce = 0.014, heels = 0.6, sway = 1) => {
  x.alive.go(t0, t1, 1);
  x.bounce.go(t0, t1, bounce);
  x.heels.go(t0, t1, heels);
  x.sway.go(t0, t1, sway);
};
const mk = (id: WorldId, kind: Kind, y: PressActor | null, o: PressActor | null, wy: Who, wo: Who): World => ({ id, kind, y, o, wy, wo, hits: [], shakes: [], body: [] });
/** a two-man ring world: you at yx, the other man at ox */
const ringW = (id: WorldId, wo: Who, yx = -0.7, ox = 0.7, z = 0, wy: Who = "you"): World => {
  const y = new PressActor(yx, z, YF, STANCE.neutral);
  const o = new PressActor(ox, z, OF, STANCE.neutral);
  o.phase = 1.4;
  live(y, -2, -1.9, 0.012, 0.55);
  if (wo === "out") live(o, -2, -1.9, 0.022, 0.9, 1.1); // light feet
  else if (wo === "in") {
    live(o, -2, -1.9, 0.008, 0.35, 1.2);
    o.crouch.go(-2, -1.9, 0.15); // low, chin down
  } else live(o, -2, -1.9, 0.013, 0.6);
  return mk(id, "ring", y, o, wy, wo);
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
/** a punch from `from` that lands on `to`'s head at `land` */
const hitAt = (from: PressActor, to: PressActor, land: number, kind: PK, mag: number, slow = 1, power = 1.1) => {
  from.punch(land - 0.19 * slow, kind, power, slow);
  const d = unit(from.pos(), to.pos());
  to.push(land, d[0], d[1], mag, 0.5 + mag * 2.2);
};
/** a lead hook to the ribs that lands at `land` */
const bodyAt = (W: World, from: PressActor, to: PressActor, land: number, mag: number, slow = 1, power = 1) => {
  from.bodyHook(land - 0.19 * slow, power, slow);
  const d = unit(from.pos(), to.pos());
  to.push(land, d[0], d[1], mag, 0.5 + mag * 2.2);
  W.body.push([land, to === W.y ? "y" : "o"]);
};
/** a rear uppercut, short, into the body at close range */
const upperAt = (W: World, from: PressActor, to: PressActor, land: number, mag: number, slow = 1) => {
  from.punch(land - 0.19 * slow, "upper", 0.75, slow);
  const d = unit(from.pos(), to.pos());
  to.push(land, d[0], d[1], mag, 0.5 + mag * 2.2);
  W.body.push([land, to === W.y ? "y" : "o"]);
};
/** thrown, and nobody is there */
const miss = (m: PressActor, land: number, kind: PK, power = 1.15, slow = 1) => m.punch(land - 0.19 * slow, kind, power, slow);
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
/** the head down on the other man's shoulder, chest on chest */
const lean = (x: PressActor, t0: number, t1: number, amt = 1) => {
  x.lean.go(t0, t1, 0.16 * amt);
  x.side.go(t0, t1, 0.07 * amt);
  x.cover.go(t0, t1, 0.45 * amt);
};

/* ------------------------------------------------------------------ cuts -- */
const T1 = 3.0;
const T2 = K.really - 0.08;
const T3 = K.andIn - 0.08;
const T4 = K.first - 0.08;
const T5 = K.hits - 0.08;
const T6 = K.most - 0.1;
const T7 = K.drill - 0.08;
const T8 = K.but - 0.08; // THE TURN
const T9 = K.drill2 - 0.08;
const T10 = K.look - 0.08;
const T11 = K.beforeLast - 0.08;
const T12 = K.but2 - 0.08;
const T13 = K.problem - 0.08;
const T14 = K.so - 0.08;
const T15 = K.not3 - 0.08;
const T16 = K.thats - 0.08;
const T17 = K.send - 0.08;
export const T_ = { T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, T11, T12, T13, T14, T15, T16, T17 };

/** the inside world's two cuts to the lens behind your own gloves */
export const POV: [number, number][] = [
  [K.head - 0.06, K.hits2 - 0.08],
  [K.notGive - 0.1, K.usually2 - 0.08],
];

/** what is on the frame: one world, or two with the seam between them */
export type Seg = { a: number; b: number; top: WorldId; bot?: WorldId; seam?: number; pov?: boolean };
export const SEAM = 150;
export const SEAM_HOOK = 330;
export const LAYOUT: Seg[] = [
  { a: -9, b: T1, top: "H0", bot: "H1", seam: SEAM_HOOK },
  { a: T1, b: T2, top: "S" },
  { a: T2, b: T3, top: "P" },
  { a: T3, b: T4, top: "M" },
  { a: T4, b: T5, top: "A1" },
  { a: T5, b: T6, top: "A2" },
  { a: T6, b: T7, top: "A3" },
  { a: T7, b: T8, top: "A4" },
  { a: T8, b: POV[0][0], top: "B" },
  { a: POV[0][0], b: POV[0][1], top: "B", pov: true },
  { a: POV[0][1], b: POV[1][0], top: "B" },
  { a: POV[1][0], b: POV[1][1], top: "B", pov: true },
  { a: POV[1][1], b: T9, top: "B" },
  { a: T9, b: T10, top: "BD" },
  { a: T10, b: T11, top: "R" },
  { a: T11, b: T12, top: "RC" },
  { a: T12, b: T13, top: "NO", bot: "NI" },
  { a: T13, b: T14, top: "X" },
  { a: T14, b: T15, top: "Y" },
  { a: T15, b: T16, top: "YB" },
  { a: T16, b: T17, top: "I" },
  { a: T17, b: 999, top: "J" },
];
export const segAt = (t: number): Seg => LAYOUT.find((s) => t >= s.a && t < s.b) ?? LAYOUT[LAYOUT.length - 1];
/** boundaries that are hard cuts (no whip): the turn, the lens going inside the guard, the app */
export const HARD_CUTS: number[] = [T8, POV[0][0], POV[0][1], POV[1][0], POV[1][1], T16, T17];
export const WHIPS: number[] = LAYOUT.map((s) => s.a).filter((t) => t > 0 && !HARD_CUTS.includes(t));
/** where the seam's top edge sits for a seam of height `h` */
export const seamTop = (h: number) => (h === SEAM_HOOK ? 795 : 810);

/* ----------------------------------------------------- the bands -- */
/** radii of the three bands, metres from the centre of the man you face */
export const BANDS = { close: [0.5, 0.84] as V2, mid: [0.84, 1.16] as V2, far: [1.16, 1.66] as V2 };
export type BandsOn = { all: number; close: number; mid: number; far: number; pulse?: number };

/* ------------------------- H0 / H1 · the hook: close above, far below -- */
export const H0 = ringW("H0", "in", -0.33, 0.33);
export const H1 = ringW("H1", "out", -0.72, 0.72);
{
  const { y, o } = H0 as { y: PressActor; o: PressActor };
  lean(o, -2, -1.9, 0.8);
  // frame 0: his lead hook is already on its way into your ribs
  bodyAt(H0, o, y, 0.1, 0.12);
  y.cover.go(0.2, 0.35, 0.6);
  upperAt(H0, o, y, K.close0 + 0.12, 0.1);
  bodyAt(H0, o, y, 1.32, 0.12);
  hitAt(o, y, 1.72, "hook", 0.08, 1, 0.8);
  bodyAt(H0, o, y, 2.36, 0.1);
}
{
  const { y, o } = H1 as { y: PressActor; o: PressActor };
  // frame 0: his jab is out from the end of the range, a step behind it
  o.stepToward(-0.2, y.pos(), 0.22, 0.26);
  hitAt(o, y, 0.1, "jab", 0.09, 1, 1.25);
  o.stepAway(0.36, y.pos(), 0.22, 0.3);
  miss(y, 1.0, "jab", 1.1);
  o.pull(0.82, 0.8);
  o.stepToward(K.far0 - 0.2, y.pos(), 0.22, 0.26);
  hitAt(o, y, K.far0 + 0.1, "jab", 0.1, 1, 1.25);
  o.stepAway(K.far0 + 0.38, y.pos(), 0.22, 0.3);
}

/* -------------------------------------- S · «كم شبر بينك وبين خصمك» (T1–T2) -- */
export const S = ringW("S", "opp", -0.75, 0.75);
export const DS = { ticksIn: K.diff + 0.05, ticksOut: T2 - 0.1, no: K.notOnly };
{
  const { y, o } = S as { y: PressActor; o: PressActor };
  miss(y, 3.3, "jab", 1.05);
  o.pull(3.15, 0.7);
  o.stepToward(K.how - 0.05, y.pos(), 0.36, 0.36);
  hitAt(o, y, K.span + 0.2, "jab", 0.07);
  o.stepAway(K.between + 0.05, y.pos(), 0.24, 0.34);
  y.stepToward(5.3, o.pos(), 0.2, 0.34);
  miss(y, 5.75, "cross", 1.1);
  o.slip(5.6, -1, 0.12);
}

/* --------------------------------- P · two men who are nothing alike (T2–T3) -- */
// the outside man (tall, bone) on +x; the inside man (short, dark) on -x — he is the «y» actor
export const P = ringW("P", "out", -0.8, 0.8, 0, "in");
export const DP = { rule: K.these, arcs: K.notAlike - 0.1, out: T3 - 0.15 };
{
  const { y: inn, o: out } = P as { y: PressActor; o: PressActor };
  inn.crouch.go(-2, -1.9, 0.15);
  live(inn, -2, -1.9, 0.008, 0.35, 1.2);
  miss(out, 6.6, "jab", 1.1);
  inn.roll(6.45, 1, 0.8);
  inn.stepToward(7.1, out.pos(), 0.2, 0.32);
  out.stepAway(7.25, inn.pos(), 0.22, 0.3);
  miss(out, 8.3, "jab", 1.1);
  inn.slip(8.2, 1, 0.12);
  inn.feint(9.05);
}

/* ------------------------------------- M · a third place, in the middle (T3–T4) -- */
export const M = ringW("M", "opp", -0.95, 0.4);
export const DM = {
  close: K.place, // the close band draws
  far: K.place + 0.3, // the far band draws
  mid: K.mid, // the middle one lights red, and you are in it
  worse: K.worse, // red pulse
  q: K.both0,
};
{
  const { y, o } = M as { y: PressActor; o: PressActor };
  // you step from the far band into the middle one on «بالنّص»
  y.stepToward(K.mid - 0.35, o.pos(), 0.36, 0.38);
  // «أسوأ منهم الاثنين»: the jab gets there, and so does the hook
  hitAt(o, y, K.worse + 0.25, "jab", 0.07);
  hitAt(o, y, K.both0 + 0.15, "hook", 0.1, 1, 1.1);
}

/* ------------------------------ A1 · the outside man, at the end of the range -- */
// far and wide. He is the «o» actor (+x); you are on -x. Rest gap 1.42: you are in his far band.
const AG = 1.42;
export const A1 = ringW("A1", "out", -AG / 2 - 0.1, AG / 2 - 0.1);
export const DA1 = {
  track: K.first,
  jab: K.jab1 + 0.15, // the jab he lives behind
  rule: K.end - 0.1, // the range, on the floor
  his: K.reaches + 0.05, // his lands
  yours: K.reachHim + 0.02, // yours dies a span short
  gapOut: T5 - 0.1,
};
{
  const { y, o } = A1 as { y: PressActor; o: PressActor };
  miss(o, 14.0, "jab", 1.05);
  y.parry(13.94, "R", 0.8);
  o.stepAway(14.3, y.pos(), 0.04, 0.3);
  o.feint(15.0);
  // «ورا الجاب تبعه»: the jab, a step in and straight back out
  o.stepToward(DA1.jab - 0.24, y.pos(), 0.24, 0.24);
  hitAt(o, y, DA1.jab, "jab", 0.08, 1, 1.3);
  o.stepAway(DA1.jab + 0.26, y.pos(), 0.24, 0.3);
  // «وبضل واقف على آخر المسافة»: you come forward, he is gone the same step
  y.stepToward(17.3, o.pos(), 0.22, 0.34);
  o.stepAway(17.42, y.pos(), 0.22, 0.32);
  // «إيده بتوصلك»
  o.stepToward(DA1.his - 0.24, y.pos(), 0.24, 0.24);
  hitAt(o, y, DA1.his, "jab", 0.09, 1, 1.3);
  o.stepAway(DA1.his + 0.26, y.pos(), 0.24, 0.3);
  // «وإيدك ما بتوصله»: your jab, from where you stand, dies in the air
  miss(y, DA1.yours, "jab", 1.25);
  o.pull(DA1.yours - 0.12, 0.6);
}

/* ------------------------------------ A2 · jab, an angle, jab again (T5–T6) -- */
export const A2 = ringW("A2", "out", -AG / 2 - 0.1, AG / 2 - 0.1);
export const DA2 = {
  j1: K.jab2 + 0.12,
  step: K.goes + 0.1, // off the line
  from: [0, 0] as V2,
  to: [0, 0] as V2,
  arrowOut: K.hitYou,
  turn: K.catch - 0.1, // you turn to find him
  j2: K.again + 0.12,
};
{
  const { y, o } = A2 as { y: PressActor; o: PressActor };
  miss(y, 22.0, "jab", 1.2);
  o.stepToward(DA2.j1 - 0.24, y.pos(), 0.22, 0.24);
  hitAt(o, y, DA2.j1, "jab", 0.08, 1, 1.3);
  // «بطلع بزاوية»: off the line, to his right
  DA2.from = o.pos();
  orbit(o, y.pos(), DA2.step, -40, 0.5, AG);
  DA2.to = o.pos();
  // «وقبل ما تلحقه»: you turn late
  y.turnToward(DA2.turn, 0.5, o.pos());
  o.stepToward(DA2.j2 - 0.62, y.pos(), 0.24, 0.24);
  hitAt(o, y, DA2.j2 - 0.36, "jab", 0.07, 1, 1.25);
  hitAt(o, y, DA2.j2, "jab", 0.09, 1, 1.3);
  o.stepAway(DA2.j2 + 0.28, y.pos(), 0.24, 0.3);
  y.cover.go(DA2.j2 + 0.05, DA2.j2 + 0.2, 0.6);
  y.cover.go(26.6, 26.9, 0);
  // the chips: he bounces, long and light
  miss(o, K.long + 0.2, "jab", 1.35, 1.5); // «إيديه طوال»: the arm out, slow, the whole length
  y.pull(K.long + 0.12, 0.5);
  o.moveTo(28.55, 0.36, o.pos()[0] + 0.12, o.pos()[1] + 0.18);
  o.moveTo(28.98, 0.36, o.pos()[0] - 0.05, o.pos()[1] - 0.22);
}
export const DA2c = { chips: [K.tall, K.long, K.light] as number[], out: T6 - 0.15, height: K.tall, arm: K.long + 0.05, feet: K.light - 0.05 };

/* --------------------------- A3 · «هو اللي بقرّر المسافة، مش إنت» (T6–T7) -- */
export const A3 = ringW("A3", "out", -AG / 2 - 0.15, AG / 2 - 0.15);
export const DA3 = { lock: K.decides, in1: K.decides + 0.05, in2: K.notYou - 0.1, out: T7 - 0.1, most: K.most };
{
  const { y, o } = A3 as { y: PressActor; o: PressActor };
  o.feint(29.9);
  // you walk in twice; twice he is gone by the same step, and the range does not change
  y.stepToward(DA3.in1, o.pos(), 0.28, 0.36);
  o.stepAway(DA3.in1 + 0.1, y.pos(), 0.28, 0.34);
  y.stepToward(DA3.in2, o.pos(), 0.28, 0.36);
  o.stepAway(DA3.in2 + 0.1, y.pos(), 0.28, 0.34);
  // and when he wants it, he comes in for one
  o.stepToward(32.62, y.pos(), 0.24, 0.24);
  hitAt(o, y, 32.86, "jab", 0.08, 1, 1.3);
}

/* -------------------- A4 · the drill: jab, a step to the side, a whole round -- */
export const A4 = mk("A4", "ring", null, new PressActor(1.2, 0, OF, STANCE.neutral), "you", "out");
export const DA4 = {
  steps: [] as V2[], // where he was after each step
  stepAt: [] as number[],
  clockIn: K.round - 0.1,
  clockFrom: K.round,
  clockTo: K.own + 0.2,
  clockOut: T8 - 0.1,
};
{
  const o = A4.o as PressActor;
  live(o, -2, -1.9, 0.022, 0.9, 1.1);
  const C: V2 = [0, 0];
  // the first two exactly on the words, then on his own, faster
  const beats: [number, number][] = [
    [K.dJab1 + 0.05, K.dSide1 - 0.25],
    [K.dJab2 + 0.05, K.dSide2 - 0.25],
  ];
  for (let t = K.round; t < T8 - 0.5; t += 0.62) beats.push([t, t + 0.2]);
  DA4.steps.push(o.pos());
  DA4.stepAt.push(-1);
  for (const [j, s] of beats) {
    miss(o, j, "jab", 1.15);
    orbit(o, C, s, 24, 0.36, 1.2);
    DA4.steps.push(o.pos());
    DA4.stepAt.push(s + 0.36);
  }
}

/* ------------------------- B · the inside man (T8–T9). THE TURN. -- */
// he is the «o» actor, short and dark; you are on -x. He walks in to the close band and lives there.
export const B = ringW("B", "in", -0.5, 1.05);
export const DB = {
  close: 0.68, // chest to chest
  head: K.head + 0.08, // on your shoulder
  hook: K.hook + 0.14,
  upper: K.upper + 0.14,
  body: K.body + 0.06, // the slow one
  slow: 1.7,
  jam: K.extend + 0.06, // your jab cannot straighten
  chips: [K.shorter, K.strong, K.takes] as number[],
  chipsOut: T9 - 0.15,
  cross: K.takes + 0.12, // you land, and he keeps coming
};
{
  const { y, o } = B as { y: PressActor; o: PressActor };
  // «أما لاعب الجوّا»: he walks in; your jab goes over his head
  o.stepToward(41.1, y.pos(), 0.3, 0.34);
  miss(y, 41.62, "jab", 1.1);
  o.roll(41.5, 1, 0.9);
  o.stepToward(41.85, y.pos(), 0.3, 0.34);
  o.stepToward(42.5, y.pos(), 0.27, 0.34);
  // gap now 1.55 - 0.87 = 0.68: chest to chest
  bodyAt(B, o, y, 43.2, 0.06);
  // «صدره بصدرك، وراسه على كتفك»
  lean(o, K.chest - 0.2, K.chest + 0.3, 0.7);
  lean(o, DB.head - 0.25, DB.head, 1);
  y.cover.go(K.chest, K.chest + 0.3, 0.4);
  bodyAt(B, o, y, 45.6, 0.06, 1, 0.8);
  // «بضرب هوك وأبركت على الجسم»
  lean(o, K.hits2 - 0.1, K.hits2 + 0.2, 0.6);
  bodyAt(B, o, y, DB.hook, 0.13, 1, 1.1);
  upperAt(B, o, y, DB.upper, 0.1);
  bodyAt(B, o, y, DB.body, 0.19, DB.slow, 1.15);
  y.fold.go(DB.body, DB.body + 0.2, 0.5);
  y.fold.go(DB.body + 0.5, DB.body + 1.0, 0);
  // «وبضلّ داخل»: you go back, he is on you again the same step
  y.stepAway(K.stays2 + 0.02, o.pos(), 0.28, 0.32);
  o.stepToward(K.stays2 + 0.14, y.pos(), 0.28, 0.32);
  y.stepAway(K.inside2 + 0.3, o.pos(), 0.24, 0.32);
  o.stepToward(K.inside2 + 0.42, y.pos(), 0.24, 0.32);
  bodyAt(B, o, y, 50.95, 0.08);
  // «ولا شبر تمدّ فيه إيدك»: your jab is a short push into his shoulder
  y.punch(DB.jam - 0.19, "jab", 0.32);
  o.push(DB.jam, 1, 0, 0.02, 0.3);
  bodyAt(B, o, y, 52.62, 0.09);
  // «غالباً أقصر، رقبته قويّة، وبتحمّل الضرب»
  lean(o, 53.0, 53.3, 0.3);
  hitAt(y, o, DB.cross, "cross", 0.05, 1, 0.9);
  o.stepToward(DB.cross + 0.35, y.pos(), 0.04, 0.3);
  bodyAt(B, o, y, 56.2, 0.1);
}

/* ------- BD · his drill: head on the partner's chest, three minutes (T9–T10) -- */
export const BD = ringW("BD", "in", -0.36, 0.3);
export const DBD = {
  headOn: K.yourHead,
  clockIn: K.three - 0.1,
  clockFrom: K.minutes,
  clockTo: K.noStep - 0.2,
  clockOut: T10 - 0.15,
  line: K.noStep, // the line behind his heels
  lineOut: T10 - 0.1,
  hooks: [] as number[],
};
{
  const { y, o } = BD as { y: PressActor; o: PressActor };
  // the partner holds; he leans in until his head is on the man's chest
  y.cover.go(-2, -1.9, 0.7);
  y.alive.go(-2, -1.9, 0.6);
  lean(o, K.yourHead - 0.2, K.yourHead + 0.3, 1.25);
  // short hooks to the body, left and right, the whole time; they only get closer together
  let k = 0;
  for (let t = 57.2; t < T10 - 0.3; t += k < 6 ? 0.42 : 0.3) {
    const left = k % 2 === 0;
    const pw = 0.8;
    if (left) bodyAt(BD, o, y, t, 0.03, 1, pw);
    else {
      o.lowStraight(t - 0.19, "R", 0.7);
      y.push(t, -1, 0, 0.03, 0.4);
      BD.body.push([t, "y"]);
    }
    DBD.hooks.push(t);
    k++;
  }
}

/* --------------------------- R · Hatton v Tszyu, 2005 (T10–T11) -- */
// Tszyu is the tall man («o», out look, +x); Hatton the short one («y», in look, -x)
export const R = ringW("R", "out", -0.85, 0.85, 0, "in");
export const DR = {
  card: K.ricky - 0.1,
  cardOut: K.tszyu2 - 0.1,
  year: K.year,
  belt: K.champ - 0.05,
  load: K.hardest - 0.1, // his right hand, loaded
  beltOut: K.puncher - 0.1,
  room: K.needs - 0.1, // the room he needs, on the floor
  close: K.give + 0.05, // Hatton walks into it
  roomOut: K.stayed + 0.6,
  strip: K.round1 - 0.15, // rounds
  stripFrom: K.round1,
  stripTo: T11 + 0.1,
  big: K.hardest + 0.32, // the hard right, thrown
};
{
  const { y: hat, o: tsz } = R as { y: PressActor; o: PressActor };
  hat.crouch.go(-2, -1.9, 0.15);
  live(hat, -2, -1.9, 0.008, 0.35, 1.2);
  // the name card: they size each other up
  tsz.feint(63.8);
  miss(tsz, 64.5, "jab", 1.1);
  hat.slip(64.4, 1, 0.12);
  hat.stepToward(65.2, tsz.pos(), 0.16, 0.3);
  tsz.stepAway(65.4, hat.pos(), 0.16, 0.3);
  // «بطل العالم، وواحد من أقوى الضاربين بوزنه»: the right hand, loaded and thrown
  miss(tsz, 67.7, "jab", 1.1);
  hat.roll(67.55, -1, 0.7);
  tsz.charge.go(DR.load, DR.load + 0.4, 1);
  tsz.charge.go(DR.big - 0.2, DR.big - 0.08, 0);
  tsz.stepToward(DR.big - 0.3, hat.pos(), 0.14, 0.24);
  miss(tsz, DR.big, "cross", 1.35);
  hat.roll(DR.big - 0.2, 1, 1.0);
  // «والضارب القوي بدّه مسافة»: he takes a step back to make it
  tsz.stepAway(70.9, hat.pos(), 0.3, 0.36);
  tsz.charge.go(71.4, 71.8, 0.8);
  // «هاتون ما عطاه إياها»: he walks into it and it is gone
  hat.stepToward(K.hatton2, tsz.pos(), 0.4, 0.36);
  hat.stepToward(K.didnt + 0.05, tsz.pos(), 0.4, 0.36);
  tsz.charge.go(K.give - 0.1, K.give + 0.2, 0);
  hat.stepToward(K.it - 0.05, tsz.pos(), 0.38, 0.34);
  // gap now 1.86 - 1.18 = 0.68
  lean(hat, K.it + 0.1, K.it + 0.4, 0.8);
  // «ضلّ داخل عليه، على الجسم وعلى الراس، جولة ورا جولة»
  bodyAt(R, hat, tsz, 75.0, 0.08);
  bodyAt(R, hat, tsz, 75.62, 0.1);
  bodyAt(R, hat, tsz, K.onBody3 + 0.14, 0.14, 1.1, 1.1);
  hitAt(hat, tsz, K.head3 + 0.12, "hook", 0.14, 1, 1.15);
  tsz.cover.go(K.head3 + 0.2, K.head3 + 0.4, 0.6);
  tsz.stepAway(77.5, hat.pos(), 0.2, 0.32);
  hat.stepToward(77.66, tsz.pos(), 0.2, 0.32);
  bodyAt(R, hat, tsz, 78.1, 0.1);
  hitAt(hat, tsz, 78.62, "hook", 0.1, 1, 1.1);
  tired(tsz, 78.7, 0.35);
}

/* ------------------- RC · before the last round, his corner (T11–T12) -- */
// the ring from the side, the corner posts: Tszyu at his own corner (+x,+z), Hatton in the middle
export const RC = ringW("RC", "out", -0.2, 1.75, 1.6, "in");
export const DRC = { bell: K.lastRound - 0.05, box: K.last, stay: K.out, corner: K.corner };
{
  const { y: hat, o: tsz } = RC as { y: PressActor; o: PressActor };
  live(hat, -2, -1.9, 0.01, 0.45, 0.8);
  tsz.moveTo(-2, 0.1, 1.75, 1.6, PressActor.look(1.75, 1.6, [0, 0]));
  hat.moveTo(-2, 0.1, -0.2, 0.2, PressActor.look(-0.2, 0.2, [1.75, 1.6]));
  tired(tsz, -1.5, 0.75);
  // the bell; Hatton comes to the middle and waits. Tszyu does not come out.
  hat.moveTo(79.6, 0.45, 0.2, -0.1, PressActor.look(0.2, -0.1, [1.75, 1.6]));
  hat.moveTo(80.2, 0.45, 0.5, -0.3, PressActor.look(0.5, -0.3, [1.75, 1.6]));
  hat.cover.go(80.0, 80.4, 0);
}

/* ---------- NO / NI · neither is better: each wins in his own place (T12–T13) -- */
export const NO = ringW("NO", "out", -AG / 2 - 0.1, AG / 2 - 0.1);
export const NI = ringW("NI", "in", -0.34, 0.34);
export const DN = { topOn: K.inside4 - 0.1, botOn: K.outside4 - 0.1, ok: K.wins, okOut: T13 - 0.15, plates: K.but2 };
{
  const { y, o } = NO as { y: PressActor; o: PressActor };
  for (const j of [82.7, K.outside4 + 0.15, K.wins + 0.1]) {
    o.stepToward(j - 0.24, y.pos(), 0.22, 0.24);
    hitAt(o, y, j, "jab", 0.08, 1, 1.3);
    o.stepAway(j + 0.26, y.pos(), 0.22, 0.3);
  }
  miss(y, 85.4, "jab", 1.2);
}
{
  const { y, o } = NI as { y: PressActor; o: PressActor };
  lean(o, -2, -1.9, 0.8);
  bodyAt(NI, o, y, 82.9, 0.1);
  upperAt(NI, o, y, K.inside4 + 0.15, 0.1);
  bodyAt(NI, o, y, 84.6, 0.1);
  bodyAt(NI, o, y, K.wins + 0.2, 0.12);
  y.cover.go(86.7, 86.9, 0.6);
}

/* ------------------------- X · the middle: you eat both (T13–T14) -- */
// you stand in his middle band (gap 1.0): his jab reaches you, and you are not close enough to smother the hook
export const X = ringW("X", "opp", -0.62, 0.38);
export const DX = {
  track: K.problem, // tracker box three opens
  red: K.stand, // the band lights
  jab: K.jabOf + 0.12, // «مش بعيد كفاية تهرب من جاب خصمك»
  hook: K.hookOf + 0.1, // «ومش قريب كفاية تسكّر على هوكه»
  slowJ: K.eat + 0.08, // «بتاكل من الاثنين»: slow, the jab LANDS on «بتاكل»…
  slowH: K.both + 0.1, // …and the hook LANDS on «الاثنين» (in the gap inside the word), 20 frames before the whip
  slow: 1.3,
};
{
  const { y, o } = X as { y: PressActor; o: PressActor };
  // «أغلب اللي لسّه ببلّشوا»: he steps in from far, and stops in the middle
  y.moveTo(-2, 0.1, -0.95, 0);
  y.stepToward(88.9, o.pos(), 0.33, 0.42);
  miss(y, 89.7, "jab", 1.05);
  o.parry(89.6, "R", 1);
  // «مش بعيد كفاية تهرب من جاب خصمك»: you pull back — not far enough
  y.pull(DX.jab - 0.24, 0.6);
  hitAt(o, y, DX.jab, "jab", 0.1, 1, 1.25);
  // «ومش قريب كفاية تسكّر على هوكه»: you try to close — not close enough
  hitAt(o, y, DX.hook, "hook", 0.14, 1, 1.2);
  // «بتاكل من الاثنين»: both, slow
  hitAt(o, y, DX.slowJ, "jab", 0.12, DX.slow, 1.25);
  // …then the hook, with a half step in, under the guard into the ribs: you were too far to smother it
  o.stepToward(DX.slowH - 0.48, y.pos(), 0.395, 0.34);
  bodyAt(X, o, y, DX.slowH, 0.2, DX.slow, 1.5);
  // he sits down into it; you lean in to smother, half a step short
  o.lean.go(DX.slowH - 0.3, DX.slowH - 0.04, 0.24);
  o.lean.go(DX.slowH + 0.3, DX.slowH + 0.6, 0);
  y.lean.go(DX.slowH - 0.36, DX.slowH - 0.06, 0.3);
  y.lean.go(DX.slowH + 0.1, DX.slowH + 0.35, 0);
  // and you fold over it: the second blow you could not avoid
  y.fold.go(DX.slowH, DX.slowH + 0.12, 0.7);
  y.fold.go(DX.slowH + 0.45, DX.slowH + 0.75, 0);
  y.cover.go(DX.slowH + 0.4, DX.slowH + 0.6, 0.7);
}

/* -------------------- Y · try both, in front of a real man (T14–T15) -- */
export const Y = ringW("Y", "opp", -0.62, 0.38);
export const DY = { out: K.try - 0.1, in: K.both2 + 0.15, real: K.real };
{
  const { y, o } = Y as { y: PressActor; o: PressActor };
  // «وعشان تعرف وين مكانك»: you, in the middle
  hitAt(o, y, 98.9, "jab", 0.06);
  // «تجرّب الاثنين»: out to the far band…
  y.stepAway(DY.out, o.pos(), 0.44, 0.4);
  miss(o, 100.75, "jab", 1.1);
  // …then in to the close one, and you land a body hook
  y.stepToward(DY.in + 0.3, o.pos(), 0.38, 0.36);
  y.stepToward(DY.in + 0.72, o.pos(), 0.32, 0.34);
  bodyAt(Y, y, o, 102.3, 0.08);
}

/* -------------------- YB · «مش قدّام كيس» (T15–T16) -- */
export const BAG: V2 = [-0.4, 0];
export const HX = 0.45;
export const YB = mk("YB", "bag", new PressActor(HX, 0, OF, STANCE.neutral), null, "you", "you");
{
  const y = YB.y as PressActor;
  live(y, -2, -1.9, 0.012, 0.55);
  for (const [t, k, p] of [
    [102.95, "jab", 1.05],
    [103.2, "cross", 1.2],
    [103.5, "hook", 1.15],
    [103.8, "cross", 1.25],
  ] as [number, PK, number][]) {
    y.punch(t - 0.19, k, p);
    YB.hits.push([t, (k === "jab" ? 0.02 : 0.045) * p]);
  }
}

/* -------------------------------------------- I · the app (T16–T17) -- */
export const I = mk("I", "map", null, null, "you", "you");
export const PHONE = {
  in: K.sparr + 0.5,
  pins: [K.boxers, K.boxers + 0.16, K.boxers + 0.32] as [number, number, number],
  sheet: K.choose - 0.05,
  light: K.light2,
  hard: K.hard,
  out: K.download - 0.1,
  again: K.download, // «نزّل Sparr»: the wordmark once more
};

/* ------------- J · the one you send it to (T17–END) -- */
export const J = ringW("J", "opp", -0.62, 0.38);
export const DJ = { sendIn: K.send, sendOut: K.voEnd - 0.1, mid: K.middle2 };
{
  const { y, o } = J as { y: PressActor; o: PressActor };
  miss(y, 112.9, "jab", 1.05);
  o.parry(112.82, "R", 1);
  hitAt(o, y, 113.5, "jab", 0.07);
  hitAt(o, y, K.middle2 + 0.5, "hook", 0.1, 1, 1.15);
  y.stepAway(116.0, o.pos(), 0.4, 0.5); // after the end card is up: he steps out of it
}
export const DZ = { endIn: K.voEnd + 0.15, tagline: K.voEnd + 0.6 };

/* ------------------------------------------------------------ registry -- */
export const WORLDS: Record<WorldId, World> = { H0, H1, S, P, M, A1, A2, A3, A4, B, BD, R, RC, NO, NI, X, Y, YB, I, J };
export const menOf = (w: World): PressActor[] => [w.y, w.o].filter(Boolean) as PressActor[];
/** when each world is on the frame */
export const spanOf = (id: WorldId): [number, number] => {
  const ss = LAYOUT.filter((x) => x.top === id || x.bot === id);
  return [Math.max(0, Math.min(...ss.map((s) => s.a))), Math.min(END_SECONDS, Math.max(...ss.map((s) => s.b)))];
};

/** how far the bag has swung at t (radians: the bottom goes away from the man, to -x) */
export const bagAngle = (w: World, t: number) => {
  let a = 0;
  for (const [t0, amp] of w.hits) {
    const dt = t - t0;
    if (dt < 0 || dt > 6) continue;
    a += amp * Math.exp(-dt * 1.15) * Math.sin(2 * PI * 0.62 * dt + 0.25) * Math.min(1, dt / 0.05);
  }
  return Math.max(-0.5, Math.min(0.5, a));
};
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
const dimTrack = (pts: [number, number][]) => {
  const tr = new Track(pts[0][1]);
  for (let i = 1; i < pts.length; i++) tr.go(pts[i][0], pts[i][0] + 0.25, pts[i][1]);
  return tr;
};
/** 0 = lit, 0.62 = turned down: the half the voice is in is lit */
export const DIM: Partial<Record<WorldId, Track>> = {
  H0: dimTrack([[0, 0], [K.or0 - 0.1, 0.4]]),
  H1: dimTrack([[0, 0.35], [K.or0 - 0.1, 0]]),
  NO: dimTrack([[0, 0], [DN.topOn, 0.55], [DN.botOn, 0], [K.each - 0.1, 0]]),
  NI: dimTrack([[0, 0], [DN.topOn, 0], [DN.botOn, 0.55], [K.each - 0.1, 0]]),
};

/** the three, as the tracker names them; the third is a «؟» until it is reached */
export const POINTS: { at: number; title: string }[] = [
  { at: K.first, title: "لاعب البرّا" },
  { at: K.but, title: "لاعب الجوّا" },
  { at: K.stand, title: "النّص" },
];
export const TRACK = { in: K.first - 0.05, out: T14 - 0.1 };

/** the bands, world by world: which are drawn, and when */
export const bandsAt = (id: WorldId, t: number): BandsOn | null => {
  const ss = (a: number, b: number) => {
    const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  switch (id) {
    case "M":
      return { all: 1, close: ss(DM.close, DM.close + 0.3), far: ss(DM.far, DM.far + 0.3), mid: ss(DM.mid - 0.05, DM.mid + 0.2), pulse: ss(DM.worse, DM.worse + 0.2) };
    case "A1":
    case "A2":
    case "A3":
    case "NO":
      return { all: 1, close: 0.35, mid: 0.55, far: 1 };
    case "B":
      return { all: 1, close: ss(K.inside, K.inside + 0.4), mid: 0.55, far: 0.35 };
    case "BD":
    case "NI":
      return { all: 1, close: 1, mid: 0.5, far: 0.3 };
    case "R":
      return { all: ss(DR.room, DR.room + 0.3), close: ss(DR.close, DR.close + 0.3), mid: 0.5, far: 1 - 0.6 * ss(DR.close, DR.close + 0.3) };
    case "X":
      return { all: 1, close: 0.35, mid: 0.55 + 0.45 * ss(DX.red, DX.red + 0.25), far: 0.35, pulse: ss(DX.slowJ, DX.slowJ + 0.2) * (1 - ss(DX.slowH + 1.2, DX.slowH + 1.6)) };
    case "Y":
      return { all: 1, close: ss(DY.in, DY.in + 0.3), mid: 0.8, far: ss(DY.out, DY.out + 0.3) * (1 - 0.5 * ss(DY.in, DY.in + 0.3)) };
    case "J":
      return { all: 1, close: 0.35, mid: 1, far: 0.35, pulse: ss(DJ.mid, DJ.mid + 0.2) };
    default:
      return null;
  }
};

export const U = {
  sparr: K.sparr,
  phone: PHONE,
  endIn: DZ.endIn,
  tagline: DZ.tagline,
  end: END_SECONDS,
};

/** the cover: the hook's frame */
export const COVER_T = 0.12;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, PressActor, number, number, number][] = [];
export const PAIRS: [string, PressActor, PressActor, number, number, number?][] = [];
for (const id of Object.keys(WORLDS) as WorldId[]) {
  const w = WORLDS[id];
  if (w.kind !== "ring") continue;
  const [a, b] = spanOf(id);
  if (w.y) BOUNDED.push([id + "y", w.y, a, b, 2.4]);
  if (w.o) BOUNDED.push([id + "o", w.o, a, b, id === "RC" ? 2.45 : 2.4]);
  if (w.y && w.o) PAIRS.push([id, w.y, w.o, a, b, 0.6]);
}
