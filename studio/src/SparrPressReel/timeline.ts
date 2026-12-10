import { STANCE, Track } from "../SparrFiveReel/actor";
import { PressActor } from "./actor";

/**
 * SparrPressReel — «خصمك بضل داخل عليك؟» (the pressure fighter). Built 2026-11-22 on Musab's
 * ElevenLabs Fahad take of 2026-11-21 14:53 (87.3 s, raw). No script was sent with it: the words
 * are the take itself (faster-whisper large-v3 → build/script.txt → build/align.py, 222 words).
 * Every onset below is from build/aligned.json. NO MUSIC.
 *
 * World: ring centred on the origin, ropes at |x|,|z| = 2.6. In a two-man world the HERO («إنت»,
 * bone body, red gloves) starts on +x facing -x and the man who presses on -x facing +x. Camera
 * az 0 = on +z: profile, the hero screen-right, his ropes at the right edge of the ring.
 * Every actor is authored in REAL seconds against the VO, in chronological order.
 */

export const FPS = 30;
export const END_SECONDS = 91.0;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.6;

const PI = Math.PI;
export const PF = -PI / 2; // the man on +x faces -x
export const AF = PI / 2; // the man on -x faces +x

/* ------------------------------------------------------------ the words -- */
export const K = {
  youKnow: 0.0, // «بتعرف هداك اللاعب»
  goBack: 1.62, // «ترجع»
  back: 2.04, // «لورا»
  findHim: 2.44, // «بتلاقيه»
  onYou: 3.14, // «داخل عليك»
  more: 3.74, // «أكثر؟»
  youHit: 4.69, // «بتضربه...»
  keeps: 5.43, // «بيكمّل»
  coming: 5.84, // «جاي.»
  youStep: 6.6, // «ترجع خطوة...»
  follows: 7.56, // «بيلحقك.»
  after: 8.59, // «وبعد»
  three0: 8.78, // «ثلاث»
  steps: 9.02, // «خطوات»
  youFind: 9.68, // «بتلاقي»
  yourBack: 10.16, // «ظهرك»
  ropes: 10.64, // «الحبال،»
  andHe: 11.06, // «وهو»
  open: 11.34, // «فاتح عليك»
  blows: 12.1, // «ضرب.»
  youLeave: 12.36, // «وبتطلع»
  round: 13.36, // «الجولة»
  feeling: 13.78, // «حاسس»
  stronger: 14.56, // «أقوى»
  thanYou: 14.9, // «منك.»
  but: 15.93, // «بس...»
  whatIf: 16.02, // «شو لو»
  toldYou: 16.28, // «حكيتلك»
  not: 17.2, // «مش»
  notStronger: 17.32, // «أقوى»
  thanYou2: 17.66, // «منك؟»
  youOnly: 18.51, // «إنت بس»
  playing: 19.12, // «تلعب»
  hisGame: 19.42, // «لعبته.»
  if: 20.34, // «إذا»
  opponent: 20.44, // «خصمك»
  pressure: 20.8, // «ضغطه»
  high: 21.16, // «عالي»
  neverStops: 21.66, // «بيوقف»
  advancing: 22.1, // «تقدّم،»
  three: 22.92, // «ثلاث»
  things: 23.22, // «شغلات»
  must: 23.66, // «لازم تعملها.»
  first: 24.93, // «أول إشي:»
  dont: 25.74, // «لا»
  dontGoBack: 25.82, // «ترجع»
  inLine: 26.3, // «بخط»
  straight: 26.54, // «مستقيم.»
  instead: 27.52, // «بدل ما»
  goBack2: 27.76, // «ترجع»
  aStep: 28.12, // «خطوة»
  back2: 28.4, // «لورا،»
  stepBack: 29.12, // «ارجع»
  oneStep: 29.34, // «خطوة»
  exit: 29.76, // «واطلع»
  atAngle: 30.18, // «بزاوية.»
  thus: 30.99, // «هيك بتخليه»
  stops: 31.56, // «يوقف،»
  turns: 32.31, // «يلف،»
  andBack: 32.6, // «ويرجع»
  resets: 33.2, // «يضبط»
  stance: 33.56, // «وقفته،»
  andYou: 33.92, // «وإنت»
  gotOut: 34.88, // «طلعت»
  hisWay: 35.36, // «طريقه.»
  second: 36.19, // «ثاني إشي:»
  letHim: 36.66, // «خليه»
  pay: 37.34, // «يدفع»
  price: 37.72, // «ثمن»
  every: 38.02, // «كل»
  step: 38.28, // «خطوة»
  heTakes: 38.7, // «بتقدّمها.»
  asSoon: 39.69, // «أول ما»
  enters: 39.98, // «يدخل»
  meetHim: 40.66, // «استقبله»
  jab: 41.24, // «بجاب»
  straightP: 41.78, // «ستريت،»
  head: 42.52, // «الراس»
  body: 43.22, // «الجسم.»
  letThink: 43.88, // «خليه»
  think: 44.14, // «يفكر»
  twice: 44.44, // «مرتين»
  before: 44.94, // «قبل ما يقرر»
  enterAgain: 45.68, // «يدخل عليك»
  again: 46.24, // «مرة ثانية.»
  third: 47.24, // «ثالث إشي:»
  ifHe: 48.17, // «إذا»
  reachedYou: 48.28, // «وصلك»
  onRopes: 48.7, // «الحبال،»
  no: 49.16, // «لا»
  dontEnter: 49.48, // «تدخل معه»
  war: 50.18, // «بحرب»
  warBlows: 50.46, // «ضرب.»
  doIt: 50.74, // «اعمل»
  clinch: 51.38, // «كلينش،»
  turnHim: 51.74, // «لفّه،»
  andExit: 52.38, // «واطلع»
  corner: 53.08, // «الزاوية،»
  andReturn: 53.56, // «وارجع»
  toMiddle: 53.96, // «لنص»
  theRing: 54.24, // «الحلبة.»
  because: 55.03, // «لأن»
  theRopes: 55.14, // «الحبال»
  hisField: 55.6, // «ملعبه،»
  notYours: 56.44, // «مش»
  yourField: 56.5, // «ملعبك.»
  watch: 57.48, // «وشوف»
  floyd: 57.72, // «فلويد»
  mayweather: 58.0, // «مايويذر»
  vs: 58.42, // «ضد»
  ricky: 58.64, // «ريكي»
  hatton: 58.88, // «هاتون»
  year: 59.22, // «سنة»
  y2007: 59.52, // «2007.»
  hatton2: 59.88, // «هاتون»
  was: 60.82, // «كان»
  allFight: 61.0, // «طول المباراة»
  pressing: 61.94, // «بضغط»
  advancing2: 62.38, // «وبتقدّم.»
  inRound: 63.21, // «بالراوند»
  tenth: 63.52, // «العاشر»
  cameIn: 64.04, // «دخل»
  onceMore: 64.46, // «مرة ثانية،»
  mayweather2: 65.43, // «مايويذر»
  turned: 65.8, // «لف»
  angle2: 66.08, // «بزاوية»
  hitHim: 66.62, // «وضربه»
  check: 67.14, // «بتشيك»
  hook: 67.42, // «هوك»
  ended: 67.95, // «وأنهى»
  fight: 68.28, // «النزال.»
  idea: 69.1, // «الفكرة»
  notThat: 69.44, // «مش إنك»
  hitHarder: 69.88, // «تضرب»
  harder: 70.2, // «أقوى»
  thanHim: 70.48, // «منه.»
  idea2: 71.15, // «الفكرة»
  dontGive: 72.18, // «تعطيه»
  space: 72.6, // «المكان»
  chances: 73.04, // «والفرص»
  heWants: 73.58, // «اللي هو بده إياها.»
  butTo: 74.81, // «بس عشان»
  learn: 75.16, // «تتعلم»
  thisMove: 75.58, // «هالحركة،»
  youNeed: 76.18, // «بدك»
  someone: 76.64, // «حدا»
  presses: 76.88, // «يضغط»
  really: 77.5, // «فعلياً.»
  bag: 78.35, // «الكيس»
  wontWalk: 79.0, // «يمشي»
  afterYou: 79.24, // «وراك.»
  onSparr: 79.93, // «على»
  sparr: 79.94, // «Sparr»
  youCan: 80.34, // «بتقدر»
  find: 80.8, // «تلاقي»
  player: 81.1, // «لاعب»
  near: 81.42, // «قريب»
  you: 81.72, // «منك،»
  agree: 82.06, // «وتتفقوا»
  level: 82.84, // «مستوى»
  sparring: 83.24, // «السبارينغ»
  beforeStart: 83.76, // «قبل ما»
  start: 84.12, // «تبدأوا.»
  send: 84.91, // «وابعتها»
  toWho: 85.26, // «للي»
  always: 85.5, // «دايماً»
  endsUp: 85.86, // «بنتهي»
  ropesEnd: 86.56, // «الحبال.»
  voEnd: 87.15,
};

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "A" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J";
const TC = K.if - 0.07;
const TD = K.second - 0.07;
const TE = K.third - 0.07;
const TF = K.watch - 0.07;
const TG = K.idea - 0.07;
const TH = K.bag - 0.07;
const TI = K.onSparr - 0.1;
const TJ = K.send - 0.08;
export const CUTS: [number, WorldId][] = [
  [0, "A"],
  [TC, "C"],
  [TD, "D"],
  [TE, "E"],
  [TF, "F"],
  [TG, "G"],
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
const still = (x: PressActor, t0: number, t1: number, al = 0.35) => {
  x.alive.go(t0, t1, al);
  x.bounce.go(t0, t1, 0.003);
  x.heels.go(t0, t1, 0.2);
  x.sway.go(t0, t1, 0.3);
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
const hitAt = (from: PressActor, to: PressActor, land: number, kind: "jab" | "cross" | "hook" | "upper", mag: number, slow = 1, power = 1.1, dir?: V2) => {
  from.punch(land - 0.19 * slow, kind, power, slow);
  const d = dir ?? unit(from.pos(), to.pos());
  to.push(land, d[0], d[1], mag, 0.5 + mag * 2.2);
};
/** the man who presses takes a step at `t`; the other gives ground and keeps `dist`, `deg` off the line */
const press = (rival: PressActor, hero: PressActor, t: number, deg = 0, step = 0.3, track = true, dist = 1.05, dur = 0.42) => {
  const h = rival.pos();
  const f = hero.pos();
  const u = unit(h, f);
  const h2: V2 = [h[0] + u[0] * step, h[1] + u[1] * step];
  const a1 = Math.atan2(f[1] - h2[1], f[0] - h2[0]) + (deg * PI) / 180;
  const f2: V2 = [h2[0] + dist * Math.cos(a1), h2[1] + dist * Math.sin(a1)];
  rival.moveTo(t, dur, h2[0], h2[1], track ? PressActor.look(h2[0], h2[1], f2) : undefined);
  // off the line he has to leave first; straight back he is pushed
  hero.moveTo(t + (deg ? 0.0 : 0.13), dur + 0.04, f2[0], f2[1], PressActor.look(f2[0], f2[1], h2));
};

/** the ropes on +x give when a back is on them: [time, depth] impulses, and a resting depth */
type Rope = { rest: Track; hits: [number, number][]; z: number };
const rope = (): Rope => ({ rest: new Track(0), hits: [], z: 0 });
/** lens knocks that are not blows (a back meeting the ropes) */
export const SHAKES: [number, number][] = [];
/** blows that land on the body, not the head: the spark goes on the chest */
export const BODY: number[] = [];

/* --------------------- A · the hook and the round you always lose (0–TC) -- */
// frame 0: he is already walking you down. You hit him, he keeps coming. Three steps, the ropes,
// the flurry. Then the room stops — and the lens goes up to show the straight line you walked.
export const WA = pair(-0.32, -1.37);
export const ROPE_A = rope();
export const DA = {
  cross: K.youHit + 0.12, // your shot lands — and changes nothing
  steps: [8.62, 9.0, 9.38] as [number, number, number], // «ثلاث خطوات»
  ropes: K.yourBack, // the back meets the ropes
  flurry: K.andHe - 0.05,
  bell: 12.95, // he lets you go
  stronger: K.stronger,
  stop: K.but, // the room stops
  not: K.not,
  lane: K.youOnly + 0.1, // the line is drawn
  laneTag: K.hisGame,
};
/** where your feet stood after each of the three steps (world x, on z = 0) */
export const A_MARKS: number[] = [];
{
  const { p: hero, a: rival } = WA;
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.005, 0.25, 0.6);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.03);
  const back = (t: number, d: number, dur = 0.42) => hero.stepAway(t, rival.pos(), d, dur);
  const come = (t: number, d: number, dur = 0.44) => rival.stepToward(t, hero.pos(), d, dur);
  // frame 0: already in it
  back(-0.3, 0.3);
  come(-0.12, 0.3);
  rival.punch(0.45, "jab", 1);
  hero.parry(0.52, "R", 1);
  hitAt(rival, hero, 1.1, "cross", 0.07);
  // «كل ما ترجع لورا…»
  back(K.goBack, 0.4);
  come(K.goBack + 0.28, 0.4);
  rival.punch(2.52, "jab", 1);
  hero.parry(2.59, "R", 1);
  // «…بتلاقيه داخل عليك أكثر»
  back(2.95, 0.34);
  come(K.onYou, 0.44);
  hero.cover.go(3.45, 3.62, 0.8);
  hitAt(rival, hero, 3.82, "hook", 0.08, 1, 1.15, [1, 0]);
  hero.cover.go(4.05, 4.3, 0);
  // «بتضربه…»: a real one, flush
  hitAt(hero, rival, DA.cross, "cross", 0.1, 1.1, 1.3);
  // «…بيكمّل جاي»: he walks through it
  come(K.keeps - 0.08, 0.34);
  back(K.keeps + 0.03, 0.34);
  rival.punch(5.98, "jab", 1);
  hero.parry(6.05, "R", 1);
  // «ترجع خطوة… بيلحقك»
  back(K.youStep + 0.02, 0.42);
  come(K.follows - 0.06, 0.42);
  rival.punch(8.04, "jab", 1);
  hero.parry(8.11, "R", 1);
  // «وبعد ثلاث خطوات»
  for (const t of DA.steps) {
    back(t, 0.3, 0.36);
    A_MARKS.push(hero.pos()[0]);
    come(t + 0.15, 0.3, 0.36);
  }
  // «بتلاقي ظهرك على الحبال»: the weight goes back — and there is nothing behind it
  hero.lean.go(DA.ropes - 0.14, DA.ropes + 0.04, -0.13);
  hero.lean.go(DA.ropes + 0.3, DA.ropes + 0.7, -0.05);
  ROPE_A.rest.go(DA.ropes - 0.08, DA.ropes + 0.06, 0.1);
  ROPE_A.hits.push([DA.ropes, 0.12]);
  SHAKES.push([DA.ropes, 0.1]);
  hero.cover.go(DA.ropes + 0.3, DA.ropes + 0.7, 1);
  // «وهو فاتح عليك ضرب»
  const FL: [number, "jab" | "cross" | "hook" | "upper", number][] = [
    [DA.flurry + 0.15, "jab", 0.06],
    [DA.flurry + 0.42, "cross", 0.12],
    [DA.flurry + 0.78, "hook", 0.09],
    [DA.flurry + 1.1, "cross", 0.13],
    [DA.flurry + 1.44, "upper", 0.08],
    [DA.flurry + 1.74, "hook", 0.11],
  ];
  for (const [t, k, m] of FL) {
    hitAt(rival, hero, t, k, m, 1, 1.2, [1, 0]);
    ROPE_A.hits.push([t, m * 0.9]);
  }
  // «وبتطلع من الجولة حاسس إنه أقوى منك»: he lets you go, and you have nothing left
  rival.alive.go(DA.bell, DA.bell + 0.4, 0.6);
  rival.stepAway(DA.bell + 0.1, hero.pos(), 0.5, 0.6);
  hero.cover.go(DA.bell, DA.bell + 0.5, 0);
  hero.alive.go(DA.bell, DA.bell + 0.5, 0.4);
  hero.bounce.go(DA.bell, DA.bell + 0.5, 0.002);
  hero.heels.go(DA.bell, DA.bell + 0.5, 0.1);
  hero.sag.go(DA.bell + 0.2, DA.bell + 1.0, 0.75);
  hero.lean.go(DA.bell + 0.2, DA.bell + 0.9, 0);
  ROPE_A.rest.go(DA.bell + 0.3, DA.bell + 1.0, 0.07);
  // «بس…»: the room stops; his head comes up
  still(rival, DA.stop - 0.2, DA.stop + 0.2, 0.25);
  hero.sag.go(DA.stop + 0.6, DA.not + 0.3, 0.3);
  hero.sag.go(DA.lane, DA.lane + 0.7, 0.12);
}

/* ---------- C · three things; the first: off the straight line (TC–TD) -- */
// he presses, you give ground on his line (wrong, twice) — then ONE step back and out at an
// angle: he lunges at where you were, stops, turns, sets his feet again. You are not there.
export const WC = pair(-0.55, -1.6);
export const DC = {
  three: K.three, // the three boxes
  one: K.first,
  wrongFrom: K.dontGoBack, // his line lights under you
  x1: K.straight,
  x2: K.back2,
  oneBack: K.stepBack,
  angle: K.exit,
  miss: 0, // his shot finds nobody (set below)
  chips: [K.stops, K.turns, K.resets] as [number, number, number],
  chipsOut: K.andYou + 0.1,
  over: K.andYou + 0.25, // the lens goes up
  tagYou: K.gotOut,
  tagPath: K.hisWay,
  /** where his line runs: from where he started the lunge, through where you stood */
  laneFrom: [0, 0] as V2,
  old: [0, 0] as V2, // where you stood
  off: [0, 0] as V2, // where you went
  his: [0, 0] as V2, // where he ended
};
{
  const { p: hero, a: rival } = WC;
  live(hero, -1, -0.9, 0.012, 0.55);
  live(rival, -1, -0.9, 0.005, 0.25, 0.6);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.03);
  const back = (t: number, d: number, dur = 0.42) => hero.stepAway(t, rival.pos(), d, dur);
  const come = (t: number, d: number, dur = 0.44) => rival.stepToward(t, hero.pos(), d, dur);
  // «ضغطه عالي وما بيوقف تقدّم»
  back(K.opponent + 0.12, 0.3);
  come(K.pressure - 0.02, 0.3);
  rival.punch(21.3, "jab", 1);
  hero.parry(21.37, "R", 1);
  back(K.neverStops - 0.14, 0.3);
  come(K.neverStops + 0.02, 0.3);
  hitAt(rival, hero, 22.5, "jab", 0.05);
  back(23.3, 0.25);
  come(23.45, 0.25);
  rival.punch(24.2, "jab", 1);
  hero.parry(24.27, "R", 1);
  // «لا ترجع بخط مستقيم»: you do — and he is still on you
  back(K.dontGoBack + 0.02, 0.38);
  come(K.dontGoBack + 0.2, 0.38);
  hitAt(rival, hero, 27.05, "cross", 0.11, 1, 1.2);
  // «بدل ما ترجع خطوة لورا»: and again
  back(K.goBack2 + 0.02, 0.36);
  come(K.goBack2 + 0.2, 0.36);
  rival.punch(28.52, "jab", 1);
  hero.parry(28.59, "R", 1);
  DC.laneFrom = [rival.pos()[0] - 0.6, 0];
  // «ارجع خطوة»: one
  back(K.stepBack + 0.02, 0.3, 0.4);
  const old = hero.pos();
  DC.old = [old[0], old[1]];
  // he commits down the line…
  const rEnd: V2 = [old[0] - 0.6, 0];
  rival.charge.go(29.3, 29.7, 0.8);
  rival.moveTo(DC.angle + 0.06, 0.5, rEnd[0], rEnd[1]);
  rival.charge.go(DC.angle + 0.1, DC.angle + 0.24, 0);
  rival.punch(DC.angle + 0.2, "cross", 1.3, 1.15);
  DC.miss = landOf(DC.angle + 0.2, 1.15);
  // «واطلع بزاوية»: …and you are gone, out to the side the lens is on
  const ang = (66 * PI) / 180;
  const nx = rEnd[0] + Math.cos(ang) * 1.04;
  const nz = Math.sin(ang) * 1.04;
  hero.moveTo(DC.angle + 0.02, 0.52, nx, nz, PressActor.look(nx, nz, rEnd));
  DC.off = [nx, nz];
  DC.his = rEnd;
  // «يوقف»: all his weight went where you were
  rival.alive.go(DC.miss, DC.miss + 0.3, 0.25);
  rival.bounce.go(DC.miss, DC.miss + 0.3, 0.001);
  rival.lean.go(DC.miss - 0.1, DC.miss + 0.2, 0.12);
  rival.lean.go(DC.chips[0], DC.chips[0] + 0.4, 0);
  // «يلف»
  rival.turnToward(DC.chips[1], 0.6, hero.pos());
  // «ويرجع يضبط وقفته»
  rival.setStance(DC.chips[2] - 0.05, DC.chips[2] + 0.6, STANCE.neutral);
  live(rival, DC.chips[2] + 0.5, DC.chips[2] + 0.9, 0.005, 0.25, 0.6);
}

/* -------------------- D · the second: every step costs him (TD–TE) -- */
// he steps in, you hit him as the foot lands, you take the range back. Six steps, six tolls:
// jab, straight, to the head, to the body. Then he is the one who is not sure.
export const WD = pair(0.6, -0.65);
export const TOLL: { step: number; land: number }[] = [];
export const DD = {
  two: K.second,
  hudIn: K.pay - 0.15,
  hudOut: K.letThink + 0.5,
  tagJab: K.jab,
  tagStraight: K.straightP,
  headAt: K.head,
  bodyAt: K.body,
  think1: K.think,
  think2: K.enterAgain,
  thinkOut: TE - 0.25,
};
{
  const { p: hero, a: rival } = WD;
  live(hero, -1, -0.9, 0.013, 0.6);
  live(rival, -1, -0.9, 0.005, 0.25, 0.6);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.03);
  type Kind = "jab" | "cross" | "body";
  const toll = (step: number, land: number, kind: Kind, d: number, giveBack: boolean) => {
    rival.stepToward(step, hero.pos(), d, 0.36);
    if (kind === "body") {
      hero.lowStraight(land - 0.19 * 1.1, "R", 1.1, 1.1);
      rival.push(land, -1, 0, 0.09, 0.6);
      BODY.push(land);
      rival.fold.go(land, land + 0.2, 0.45);
    } else {
      hitAt(hero, rival, land, kind, kind === "cross" ? 0.12 : 0.07, 1, kind === "cross" ? 1.25 : 1.1);
    }
    if (giveBack) hero.stepAway(land + 0.12, rival.pos(), d, 0.3);
    TOLL.push({ step: step + 0.36 * 0.58, land });
  };
  // «خليه يدفع ثمن كل خطوة بتقدّمها»
  toll(K.pay - 0.08, K.pay + 0.3, "jab", 0.25, true);
  toll(K.every + 0.16, K.step + 0.28, "jab", 0.25, true);
  // «أول ما يدخل عليك»: he measures; you wait for the foot
  rival.feint(K.enters + 0.02);
  hero.pull(K.enters + 0.07, 0.4);
  // «استقبله بجاب أو ستريت، على الراس أو على الجسم»
  toll(K.jab - 0.29, K.jab + 0.06, "jab", 0.22, true);
  toll(K.straightP - 0.23, K.straightP + 0.14, "cross", 0.22, true);
  toll(K.head - 0.27, K.head + 0.08, "jab", 0.22, true);
  toll(K.body - 0.27, K.body + 0.1, "body", 0.22, false);
  // «خليه يفكر مرتين»: he gives the ground back
  rival.fold.go(K.letThink, K.letThink + 0.4, 0);
  rival.stepAway(K.letThink + 0.15, hero.pos(), 0.28, 0.45);
  rival.alive.go(K.letThink, K.letThink + 0.4, 0.7);
  // «قبل ما يقرر يدخل عليك مرة ثانية»: he starts — and does not
  rival.stepToward(K.before + 0.02, hero.pos(), 0.13, 0.3);
  hero.feint(K.before + 0.18);
  rival.pull(K.before + 0.22, 0.7);
  rival.stepAway(K.before + 0.36, hero.pos(), 0.13, 0.3);
  rival.feint(K.enterAgain + 0.28);
  hero.feint(K.enterAgain + 0.44, 0.8);
  rival.pull(K.enterAgain + 0.48, 0.5);
}

/* --------------- the way off the ropes: clinch, turn him, walk out -- */
const escape = (hero: PressActor, rival: PressActor, R: Rope, tClinch: number, tTurn: number, tExit: number, tCentre: number) => {
  hero.cover.go(tClinch - 0.1, tClinch + 0.1, 0);
  hero.stepToward(tClinch, rival.pos(), 0.45, 0.38);
  hero.clinch.go(tClinch + 0.12, tClinch + 0.48, 1);
  rival.clinch.go(tClinch + 0.28, tClinch + 0.6, 0.75);
  for (const x of [hero, rival]) {
    x.alive.go(tClinch + 0.1, tClinch + 0.4, 0.3);
    x.bounce.go(tClinch + 0.1, tClinch + 0.4, 0.002);
  }
  R.rest.go(tClinch, tClinch + 0.4, 0);
  // the turn: both go round the point between them, you on the lens side
  const h = hero.pos();
  const r = rival.pos();
  const M: V2 = [(h[0] + r[0]) / 2, (h[1] + r[1]) / 2];
  const rad = Math.hypot(h[0] - r[0], h[1] - r[1]) / 2;
  const seg = (tExit - tTurn) / 3;
  for (let i = 1; i <= 3; i++) {
    const th = (i * 60 * PI) / 180;
    // the feet cut the corner of the circle, so the two of them open a little while they turn
    const k = i < 3 ? 1.14 : 1;
    const hp: V2 = [M[0] + rad * k * Math.cos(th), M[1] + rad * k * Math.sin(th)];
    const rp: V2 = [M[0] - rad * k * Math.cos(th), M[1] - rad * k * Math.sin(th)];
    const t = tTurn + (i - 1) * seg;
    hero.moveTo(t, seg, hp[0], hp[1], PressActor.look(hp[0], hp[1], rp));
    rival.moveTo(t + 0.03, seg, rp[0], rp[1], PressActor.look(rp[0], rp[1], hp));
  }
  // let go, and leave him where you were
  hero.clinch.go(tExit - 0.08, tExit + 0.16, 0);
  rival.clinch.go(tExit - 0.04, tExit + 0.2, 0);
  const rr: V2 = [2.34, 0];
  rival.moveTo(tExit + 0.05, 0.45, rr[0], rr[1]);
  rival.sag.go(tExit + 0.1, tExit + 0.5, 0.45);
  R.hits.push([tExit + 0.45, 0.11]);
  R.rest.go(tExit + 0.35, tExit + 0.55, 0.06);
  SHAKES.push([tExit + 0.45, 0.07]);
  const out1: V2 = [rr[0] - 1.3, 0.55];
  hero.moveTo(tExit, 0.5, out1[0], out1[1], PressActor.look(out1[0], out1[1], rr));
  live(hero, tExit + 0.2, tExit + 0.6, 0.013, 0.6);
  // back to the middle, eyes on him
  const c1: V2 = [0.5, 0.32];
  const c2: V2 = [0.05, 0.1];
  hero.moveTo(tCentre, 0.5, c1[0], c1[1], PressActor.look(c1[0], c1[1], rr));
  hero.moveTo(tCentre + 0.55, 0.5, c2[0], c2[1], PressActor.look(c2[0], c2[1], rr));
  rival.sag.go(tCentre + 0.2, tCentre + 0.7, 0);
  live(rival, tCentre + 0.5, tCentre + 0.9, 0.005, 0.25, 0.6);
  R.rest.go(tCentre + 0.3, tCentre + 0.8, 0.02);
};

/* --------------------------- E · the third: on the ropes (TE–TF) -- */
export const WE = pair(2.36, 1.4);
export const ROPE_E = rope();
export const DE = {
  threeAt: K.third,
  band: K.reachedYou, // the rope side lights
  warFrom: K.no + 0.12,
  x: K.war,
  xOut: K.doIt + 0.25,
  clinch: K.doIt + 0.1,
  tie: K.clinch,
  turn: K.turnHim,
  exit: K.andExit + 0.22,
  centre: K.andReturn,
  over: K.because - 0.15, // the lens goes up
  his: K.hisField,
  yours: K.yourField,
  chips: [K.clinch, K.turnHim, K.andExit + 0.2] as [number, number, number],
  chipsOut: K.andReturn + 0.9,
};
{
  const { p: hero, a: rival } = WE;
  live(hero, -1, -0.9, 0.004, 0.2, 0.5);
  live(rival, -1, -0.9, 0.005, 0.25, 0.6);
  hero.cover.go(-1, -0.9, 0.8);
  hero.lean.go(-1, -0.9, -0.06);
  ROPE_E.rest.go(-1, -0.9, 0.08);
  const hits: [number, "jab" | "cross" | "hook" | "upper", number][] = [
    [TE + 0.35, "jab", 0.05],
    [TE + 0.68, "cross", 0.1],
    [K.ifHe + 0.75, "jab", 0.06],
  ];
  hitAt(rival, hero, hits[0][0], hits[0][1], hits[0][2], 1, 1.1, [1, 0]);
  hitAt(rival, hero, hits[1][0], hits[1][1], hits[1][2], 1, 1.2, [1, 0]);
  rival.punch(K.ifHe + 0.2, "hook", 1.1);
  hero.roll(K.ifHe + 0.22, 1, 0.6);
  hitAt(rival, hero, hits[2][0], hits[2][1], hits[2][2], 1, 1.1, [1, 0]);
  for (const [t, , m] of hits) ROPE_E.hits.push([t, m * 0.9]);
  // «لا تدخل معه بحرب ضرب»: you answer — and lose the trade
  hero.cover.go(DE.warFrom - 0.1, DE.warFrom + 0.1, 0);
  hitAt(hero, rival, DE.warFrom + 0.22, "hook", 0.09, 1, 1.2, [-0.85, -0.45]);
  hitAt(rival, hero, DE.warFrom + 0.52, "cross", 0.13, 1, 1.3, [1, 0]);
  hitAt(hero, rival, DE.warFrom + 0.84, "cross", 0.1, 1, 1.2, [-1, 0]);
  hitAt(rival, hero, DE.warFrom + 1.12, "hook", 0.13, 1.05, 1.3, [1, 0.25]);
  hitAt(rival, hero, DE.warFrom + 1.42, "cross", 0.11, 1, 1.3, [1, 0]);
  for (const dt of [0.52, 1.12, 1.42]) ROPE_E.hits.push([DE.warFrom + dt, 0.12]);
  hero.lean.go(DE.clinch - 0.1, DE.clinch + 0.2, 0);
  // «اعمل كلينش، لفّه، واطلع من الزاوية، وارجع لنص الحلبة»
  escape(hero, rival, ROPE_E, DE.clinch, DE.turn, DE.exit, DE.centre);
  // «لأن الحبال ملعبه»: and here he comes again
  rival.stepToward(K.notYours + 0.3, hero.pos(), 0.3, 0.5);
}

/* ------------------- F · Mayweather v Hatton, 2007 (TF–TG) -- */
// p = Mayweather, a = Hatton. Hatton comes forward all night; Mayweather will not stand on his
// line. In the tenth Hatton lunges once more — Mayweather turns off it and the lead hook is there.
export const WF = pair(-0.1, -1.15, -1.3);
export const ROPE_F = rope();
export const DF = {
  card: K.watch,
  nameA: K.floyd,
  nameB: K.ricky,
  year: K.y2007,
  cardOut: K.hatton2 + 0.35,
  roundsIn: K.hatton2 + 0.5,
  roundsFrom: K.allFight - 0.1,
  roundsTo: K.advancing2 + 0.45,
  ten: K.tenth,
  load: K.onceMore + 0.5,
  pivot: K.turned,
  land: K.check - 0.1, // on the end of «وضربه», so the word «تشيك هوك» is heard clean
  slow: 1.8,
  label: K.check,
  tko: K.fight,
  u: [1, 0] as V2, // the line he lunged on
  from: [0, 0] as V2,
  aim: [0, 0] as V2,
};
{
  const { p: floyd, a: hat } = WF;
  live(floyd, -1, -0.9, 0.014, 0.6);
  live(hat, -1, -0.9, 0.004, 0.2, 0.5);
  hat.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.05);
  floyd.punch(TF + 0.45, "jab", 0.9);
  hat.slip(TF + 0.48, 1, 0.08);
  press(hat, floyd, 58.55, -16, 0.2);
  hat.punch(59.22, "jab", 1);
  floyd.pull(59.26, 0.7);
  // «هاتون كان طول المباراة بضغط وبتقدّم»
  press(hat, floyd, K.hatton2 + 0.08, 26, 0.3);
  hat.bodyHook(60.52, 1.05);
  press(hat, floyd, 60.74, 26, 0.3);
  hitAt(floyd, hat, 61.36, "jab", 0.035, 1, 0.8);
  press(hat, floyd, 61.5, 26, 0.3);
  hat.punch(62.02, "hook", 1.1);
  floyd.roll(62.04, 1, 0.7);
  press(hat, floyd, 62.26, 24, 0.3);
  hitAt(floyd, hat, 62.88, "jab", 0.035, 1, 0.8);
  // «بالراوند العاشر»
  press(hat, floyd, 63.02, -18, 0.25);
  hat.punch(63.62, "jab", 1);
  floyd.parry(63.69, "R", 1);
  // «دخل مرة ثانية»
  press(hat, floyd, K.cameIn + 0.05, -14, 0.3);
  hat.punch(64.62, "jab", 1);
  floyd.pull(64.66, 0.8);
  hat.charge.go(DF.load, DF.load + 0.6, 1);
  hat.crouch.go(DF.load, DF.load + 0.6, STANCE.neutral.crouch + 0.12);
  // the lunge, the turn, the hook
  const f = floyd.pos();
  const h = hat.pos();
  const u = unit(h, f);
  let n: V2 = [-u[1], u[0]];
  if (n[1] < 0) n = [-n[0], -n[1]]; // the side the lens is on
  const tl = DF.land;
  const hEnd: V2 = [f[0] - u[0] * 0.2, f[1] - u[1] * 0.2];
  const fNew: V2 = [hEnd[0] + n[0] * 0.8 + u[0] * 0.28, hEnd[1] + n[1] * 0.8 + u[1] * 0.28];
  DF.u = u;
  DF.from = [h[0], h[1]];
  DF.aim = [f[0], f[1]];
  // «مايويذر لف بزاوية»: the first look off the line…
  floyd.moveTo(DF.pivot, 0.4, f[0] + n[0] * 0.16, f[1] + n[1] * 0.16, PressActor.look(f[0] + n[0] * 0.16, f[1] + n[1] * 0.16, h));
  // …Hatton goes
  hat.charge.go(tl - 0.74, tl - 0.6, 0);
  hat.moveTo(tl - 0.72, 0.52, hEnd[0], hEnd[1]);
  hat.punch(tl - 0.5, "hook", 1.3, 1.2);
  // …and Mayweather is round the corner of him, the hook already on its way
  floyd.moveTo(tl - 0.78, 0.5, fNew[0], fNew[1], PressActor.look(fNew[0], fNew[1], hEnd));
  floyd.punch(tl - 0.19 * DF.slow, "hook", 1.35, DF.slow);
  const pd: V2 = [u[0] - n[0] * 0.7, u[1] - n[1] * 0.7];
  const pn = Math.hypot(pd[0], pd[1]);
  hat.push(tl, pd[0] / pn, pd[1] / pn, 0.3, 1.2);
  hat.alive.go(tl, tl + 0.1, 0);
  hat.bounce.go(tl, tl + 0.1, 0);
  hat.sag.go(tl + 0.05, tl + 0.5, 1);
  hat.crouch.go(tl + 0.05, tl + 0.7, STANCE.neutral.crouch + 0.2);
  // he keeps going the way he was going
  const hEnd2: V2 = [hEnd[0] + u[0] * 0.7 - n[0] * 0.25, hEnd[1] + u[1] * 0.7 - n[1] * 0.25];
  hat.moveTo(tl + 0.3, 0.8, hEnd2[0], hEnd2[1]);
  live(floyd, tl + 0.5, tl + 0.9, 0.012, 0.55);
}

/* ------------- G · the idea; and why you need a man to learn it (TG–TH) -- */
export const WG = pair(0.45, -0.6);
export const DG = {
  hard: K.hitHarder,
  land: K.harder + 0.02,
  x: K.thanHim,
  xOut: K.idea2 + 0.2,
  chips: [K.space, K.chances] as [number, number],
  chipsOut: K.butTo - 0.15,
  need: K.someone,
  needOut: TH - 0.2,
};
{
  const { p: hero, a: rival } = WG;
  live(hero, -1, -0.9, 0.013, 0.6);
  live(rival, -1, -0.9, 0.005, 0.25, 0.6);
  rival.crouch.go(-1, -0.9, STANCE.neutral.crouch + 0.03);
  // «مش إنك تضرب أقوى منه»: everything you have — on his gloves, and he walks through it
  hero.charge.go(69.3, 69.75, 1);
  rival.cover.go(69.7, 69.92, 1);
  hero.charge.go(DG.land - 0.19 * 1.15, DG.land - 0.1, 0);
  hitAt(hero, rival, DG.land, "cross", 0.11, 1.15, 1.4);
  rival.cover.go(DG.land + 0.2, DG.land + 0.45, 0);
  press(rival, hero, DG.land + 0.3, 0, 0.32);
  // «ما تعطيه المكان»: off his line
  press(rival, hero, 71.45, 58, 0.3, false);
  rival.turnToward(72.25, 0.45, hero.pos());
  // «والفرص»: and the step in costs him
  press(rival, hero, 72.82, 0, 0.26);
  hitAt(hero, rival, K.chances + 0.2, "jab", 0.07);
  rival.pull(73.7, 0.5);
  // «بس عشان تتعلم هالحركة»
  press(rival, hero, 74.5, -52, 0.3, false);
  rival.turnToward(75.2, 0.4, hero.pos());
  press(rival, hero, 75.62, 0, 0.26);
  hitAt(hero, rival, K.thisMove + 0.42, "jab", 0.07);
  // «بدك حدا يضغط عليك فعلياً»
  press(rival, hero, 76.38, 0, 0.32);
  rival.punch(76.92, "jab", 1);
  hero.parry(76.99, "R", 1);
  press(rival, hero, 77.2, 40, 0.3, false);
  rival.punch(77.72, "cross", 1.2);
}

/* --------------------------- H · the bag (TH–TI) -- */
// a heavy bag on the open floor. You hit it, you step back twice — and it stays where it hangs.
export const BAG: V2 = [-0.32, 0];
export const WH = { p: new PressActor(0.45, 0, PF, STANCE.neutral), a: null as PressActor | null };
export const BAG_HITS: [number, number][] = [];
export const DH = { back1: K.bag + 0.42, back2: K.wontWalk + 0.02, line: K.wontWalk };
{
  const hero = WH.p;
  live(hero, -1, -0.9, 0.013, 0.6);
  hero.punch(TH + 0.08, "jab", 1.05);
  BAG_HITS.push([landOf(TH + 0.08), 0.06]);
  hero.punch(TH + 0.3, "cross", 1.2);
  BAG_HITS.push([landOf(TH + 0.3), 0.13]);
  hero.stepAway(DH.back1, BAG, 0.4, 0.4);
  hero.stepAway(DH.back2, BAG, 0.4, 0.4);
  hero.alive.go(DH.back2 + 0.3, DH.back2 + 0.6, 0.5);
  hero.guardUp.go(DH.back2 + 0.35, DH.back2 + 0.7, -0.07);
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
  in: K.sparr + 0.52,
  pins: [K.find - 0.1, K.find + 0.05, K.find + 0.2] as [number, number, number],
  profile: K.player,
  what: K.agree,
  scroll: K.agree + 0.12,
  tap: K.level + 0.1,
  out: TJ + 0.02,
};

/* ------------- J · the one you send it to; and the way out (TJ–END) -- */
export const WJ = pair(2.36, 1.4);
export const ROPE_J = rope();
export const DJ = {
  sendIn: K.send,
  sendOut: K.endsUp + 0.1,
  clinch: K.ropesEnd + 0.2,
  turn: K.ropesEnd + 0.66,
  exit: K.ropesEnd + 1.42,
  centre: K.ropesEnd + 2.0,
  endIn: K.ropesEnd + 2.5,
  tagline: K.ropesEnd + 2.9,
};
{
  const { p: hero, a: rival } = WJ;
  live(hero, -1, -0.9, 0.004, 0.2, 0.5);
  live(rival, -1, -0.9, 0.005, 0.25, 0.6);
  hero.cover.go(-1, -0.9, 0.9);
  hero.lean.go(-1, -0.9, -0.06);
  ROPE_J.rest.go(-1, -0.9, 0.08);
  const fl: [number, "jab" | "cross" | "hook" | "upper", number][] = [
    [TJ + 0.3, "jab", 0.05],
    [TJ + 0.6, "cross", 0.11],
    [TJ + 1.02, "hook", 0.09],
    [TJ + 1.36, "cross", 0.12],
    [TJ + 1.72, "jab", 0.05],
  ];
  for (const [t, k, m] of fl) {
    hitAt(rival, hero, t, k, m, 1, 1.2, [1, 0]);
    ROPE_J.hits.push([t, m * 0.9]);
  }
  hero.lean.go(DJ.clinch - 0.1, DJ.clinch + 0.2, 0);
  // this time: clinch, turn him, walk out
  escape(hero, rival, ROPE_J, DJ.clinch, DJ.turn, DJ.exit, DJ.centre);
}

/* ------------------------------------------------------------- casting -- */
export const castOf = (w: WorldId): { p: PressActor | null; a: PressActor | null } => {
  switch (w) {
    case "A":
      return WA;
    case "C":
      return WC;
    case "D":
      return WD;
    case "E":
      return WE;
    case "F":
      return WF;
    case "G":
      return WG;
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
const ROPES: Partial<Record<WorldId, Rope>> = { A: ROPE_A, E: ROPE_E, F: ROPE_F, J: ROPE_J };
/** how far the +x ropes are pushed out at t, metres */
export const ropeDent = (w: WorldId, t: number) => {
  const R = ROPES[w];
  if (!R) return 0;
  let d = R.rest.at(t);
  for (const [t0, amp] of R.hits) {
    const dt = t - t0;
    if (dt < 0 || dt > 1.2) continue;
    d += amp * Math.exp(-dt * 4.5) * Math.cos(dt * 15) * Math.min(1, dt / 0.03);
  }
  return Math.max(0, d);
};

/* ------------------------------------------------- the things on screen -- */

/** the three things: when each is named, and what it is called on the tracker */
export const POINTS: { at: number; title: string }[] = [
  { at: K.first, title: "لا ترجع بخط مستقيم" },
  { at: K.second, title: "كل خطوة إلها ثمن" },
  { at: K.third, title: "على الحبال: كلينش ولفّه" },
];

/** when the little ring (the plan view) is on screen */
export const MINI: [number, number][] = [
  [K.youStep - 0.2, DA.bell + 0.25],
  [K.dontGoBack - 0.1, K.andYou + 0.15],
  [K.doIt, K.because - 0.25],
  [K.hatton2 + 0.4, DF.label - 0.5],
  [TJ + 0.25, DJ.endIn - 0.1],
];

/** Hatton's round counter: 1…9 while he presses, 10 on «العاشر» */
export const roundAt = (t: number) => {
  if (t >= DF.ten) return 10;
  const u = Math.min(1, Math.max(0, (t - DF.roundsFrom) / (DF.roundsTo - DF.roundsFrom)));
  return 1 + Math.floor(u * 8.999);
};

export const U = {
  hook: { pulse: K.onYou, out: K.youHit - 0.25 },
  sparr: K.sparr,
  phone: PHONE,
  endIn: DJ.endIn,
  tagline: DJ.tagline,
  end: END_SECONDS,
};

/** the cover: the moment the back meets the ropes */
export const COVER_T = DA.flurry + 0.45;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, PressActor, number, number, number][] = [
  ["Ap", WA.p, -1, TC, 2.62],
  ["Aa", WA.a, -1, TC, 2.35],
  ["Cp", WC.p, TC, TD, 2.35],
  ["Ca", WC.a, TC, TD, 2.35],
  ["Dp", WD.p, TD, TE, 2.35],
  ["Da", WD.a, TD, TE, 2.35],
  ["Ep", WE.p, TE, TF, 2.62],
  ["Ea", WE.a, TE, TF, 2.62],
  ["Fp", WF.p, TF, TG, 2.4],
  ["Fa", WF.a, TF, TG, 2.62],
  ["Gp", WG.p, TG, TH, 2.35],
  ["Ga", WG.a, TG, TH, 2.35],
  ["Jp", WJ.p, TJ, END_SECONDS, 2.62],
  ["Ja", WJ.a, TJ, END_SECONDS, 2.62],
];
export const PAIRS: [string, PressActor, PressActor, number, number, number?][] = [
  ["A", WA.p, WA.a, 0, TC, 0.82],
  ["C", WC.p, WC.a, TC, TD, 0.82],
  ["D", WD.p, WD.a, TD, TE, 0.82],
  ["E", WE.p, WE.a, TE, TF, 0.33],
  ["F", WF.p, WF.a, TF, TG, 0.74],
  ["G", WG.p, WG.a, TG, TH, 0.82],
  ["J", WJ.p, WJ.a, TJ, END_SECONDS, 0.33],
];
export const T_ = { TC, TD, TE, TF, TG, TH, TI, TJ };
