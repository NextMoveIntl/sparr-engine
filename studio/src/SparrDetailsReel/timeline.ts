import { STANCE } from "../SparrFiveReel/actor";
import { LOOK, type Look } from "../SparrFiveReel/fighter";
import { DetailActor } from "./actor";

/**
 * SparrDetailsReel — «خمس تفاصيل بالملاكمة». Built 2026-11-02 on Musab's script, word for
 * word, and his ElevenLabs Mansour take (128.8 s), raw. Every actor is authored in REAL
 * seconds against the VO (faster-whisper large-v3 onsets, moved to the silence ends).
 *
 * World: ring centred on the origin. The hero (bone body, red gloves) stands on +x facing
 * -x; the other man on -x facing +x. Camera az 0 = on +z, so in profile the hero is
 * screen-right, every scene. The southpaw in detail 3 is drawn mirrored.
 */

export const FPS = 30;
export const END_SECONDS = 128.84;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const HF = -PI / 2; // hero faces -x
export const OF = PI / 2; // the other man faces +x

/* ------------------------------------------------------------ the words -- */
// K: the onsets the picture is cut on (seconds on the VO). Filled from build/aligned.json.
export const K = {
  five: 0.1, // «خمس»
  years: 4.66, // «سنين»
  yearsOut: 6.640000000000001, // «إلها!» ends
  last: 6.94, // «والأخيرة»
  change: 8.58, // «تغيّر»
  first: 11.42, // «أولاً»
  jab: 13.02, // «جاب» (خصمك يرمي جاب)
  parry: 14.18, // «باري»
  push: 14.72, // «تبعد إيده»
  stop: 15.44, // «لا تكتفي»
  back: 17.3, // «رجّع»
  button: 20.46, // «زر»
  defend: 21.61, // «دفاعك»
  attack: 22.98, // «لهجوم»
  instant: 23.44, // «بنفس اللحظة»
  before: 24.26, // «قبل ما يلحق»
  hand: 25.18, // «يرجّع إيده»
  second: 26.5, // «ثانياً»
  open: 28.44, // «مكشوف»
  cross: 29.42, // «كروس؟»
  stand: 31.08, // «بتوقف»
  afterCross: 33.51, // «بعد ما ترمي الكروس»
  roll: 35.84, // «رول»
  leadHook: 39.06, // «بالليد هوك»
  dontThrow: 39.64, // «لا ترمي إيدك»
  samePlace: 41.9, // «بنفس المكان»
  cont: 43.48, // «تكملة»
  third: 44.63, // «ثالثاً»
  southpaw: 45.9, // «ساوث باو»
  feet: 47.6, // «رجليك»
  outside: 50.08, // «خارج»
  why: 53.55, // «ليش؟»
  angle: 55.48, // «زاوية»
  upper: 58.1, // «للأبركت»
  sameLine: 60.46, // «نفس الخط»
  angleBig: 61.56, // «أحياناً»
  fourth: 65.53, // «رابعاً»
  half: 70.54, // «نص التمرين»
  notEvery: 71.84, // «مش كل حركة»
  imagine: 74.15, // «تخيّل»
  pull: 75.96, // «اسحب»
  counterCross: 78.66, // «بكروس»
  repeat: 79.1, // «كرر»
  change2: 80.36, // «غيّر الكاونترات»
  program: 84.32, // «بتبرمج»
  fifth: 87.33, // «خامساً»
  nextTime: 89.93, // «بالمرة الجاي»
  dontWin: 91.72, // «لا تحاول تربح»
  pickOne: 93.88, // «اختار حركة واحدة»
  threeTimes: 98.0, // «ثلاث مرات»
  noGoal: 100.5, // «بدون هدف»
  tired: 102.3, // «تعبان»
  learned: 103.62, // «تعلّمت»
  sparr: 106.44, // «Sparr» (وهون بيجي دور)
  wait: 107.25, // «بدل ما تضل تستنى»
  openApp: 109.52, // «افتح Sparr»
  see: 110.74, // «شوف مين»
  publish: 112.14, // «وانشر»
  join: 113.36, // «انضم»
  different: 116.28, // «ناس مختلفة»
  problem: 118.66, // «مشكلة جديدة»
  send: 120.76, // «ابعت»
  choose: 123.34, // «يختار»
  endSparr: 125.84, // «Sparr...»
  tagline: 126.14, // «من المقاتلين»
};

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "W0" | "W1" | "W2" | "W3" | "W4" | "W5" | "W5b" | "W6a" | "W6b" | "W7" | "W8";
export const CUTS: [number, WorldId][] = [
  [0, "W0"],
  [K.first, "W1"],
  [K.second, "W2"],
  [K.third, "W3"],
  [K.fourth, "W4"],
  [K.fifth, "W5"],
  [K.tired - 0.1, "W5b"],
  [K.sparr, "W6a"],
  [K.openApp - 0.2, "W6b"],
  [K.different - 0.9, "W7"],
  [K.send - 0.3, "W8"],
];
/** boundaries that are not whip-pans */
export const SOFT_CUTS: number[] = [K.openApp - 0.2, K.send - 0.3, K.tired - 0.1];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "W0";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

const pair = (hx: number, ox: number, z = 0) => {
  const h = new DetailActor(hx, z, HF, STANCE.neutral);
  const o = new DetailActor(ox, z, OF, STANCE.neutral);
  o.phase = 1.4;
  return { h, o };
};
const live = (a: DetailActor, t0: number, t1: number, bounce = 0.014, heels = 0.6) => {
  a.alive.go(t0, t1, 1);
  a.bounce.go(t0, t1, bounce);
  a.guardUp.go(t0, t1, 0);
  a.heels.go(t0, t1, heels);
  a.sway.go(t0, t1, 1);
};
const wait = (a: DetailActor, t0: number, t1: number) => {
  a.alive.go(t0, t1, 0);
  a.bounce.go(t0, t1, 0);
  a.guardUp.go(t0, t1, -0.22);
  a.heels.go(t0, t1, 0);
  a.sway.go(t0, t1, 0.15);
};

export type BagHit = { t: number; k: number };
/** a man working his bag: a loose rhythm, every punch that reaches it is a hit */
const work = (hits: BagHit[], a: DetailActor, t0: number, t1: number, seed: number) => {
  const pat: ["jab" | "cross" | "hook", number][] = [
    ["jab", 0.6],
    ["cross", 1.0],
    ["jab", 0.6],
    ["jab", 0.6],
    ["cross", 1.0],
    ["hook", 0.9],
  ];
  let t = t0 + 0.13 * seed;
  let i = seed % pat.length;
  while (t < t1 - 0.3) {
    const [k, f] = pat[i % pat.length];
    a.punch(t, k, 1.0);
    hits.push({ t: t + 0.18, k: f });
    t += i % 3 === 2 ? 0.7 + 0.1 * ((seed + i) % 3) : 0.26 + 0.04 * ((seed * 7 + i) % 3);
    i++;
  }
};

/* ------------------------------------------------ W0 · the hook (0–first) -- */
// alone on a bag, working, the years counting over his head
export const BAG0 = { x: -0.33, z: 0, top: 2.35, len: 1.2, r: 0.2 };
export const BAG_HITS0: BagHit[] = [];
export const W0 = { h: new DetailActor(0.62, 0, HF, STANCE.neutral), o: null as DetailActor | null };
{
  const h = W0.h;
  live(h, -1, -0.9, 0.016, 0.6);
  work(BAG_HITS0, h, -0.6, K.last - 0.2, 1);
  // «والأخيرة بالذات»: he stops, a breath, hands on the bag — the pause before the fifth
  wait(h, K.last - 0.1, K.last + 0.5);
  h.lean.go(K.last, K.last + 0.6, 0.08);
  // «ممكن تغيّر طريقة تمرينك بالكامل»: back to it, harder
  live(h, K.change + 0.2, K.change + 0.6, 0.02, 0.7);
  h.lean.go(K.change + 0.2, K.change + 0.6, 0);
  work(BAG_HITS0, h, K.change + 0.7, K.first + 0.4, 4);
}

/* -------------------------------------- W1 · detail 1: parry and return (first–second) -- */
export const W1 = pair(0.72, -0.72);
export const D1 = {
  jab1: K.jab - 0.12, // his jab comes
  parry1: K.parry - 0.05, // the parry
  stop: K.stop, // «لا تكتفي بالدفاع»
  jab2: K.back - 0.2, // the jab again
  ret: K.back + 0.02, // «رجّع»: the answer
  still: K.before + 0.05, // «قبل ما يلحق يرجّع إيده»
  stillOut: K.second - 0.3,
};
{
  const { h, o } = W1;
  live(h, -1, -0.9, 0.014, 0.6);
  live(o, -1, -0.9, 0.012, 0.5);
  // «لما خصمك يرمي جاب، وإنت تعمل له باري أو تبعد إيده»
  o.punch(D1.jab1, "jab", 1.25);
  h.parry(D1.parry1, "R", 1);
  o.punch(K.push - 0.1, "jab", 1.25);
  h.parry(K.push - 0.03, "R", 1.1);
  // «لا تكتفي بالدفاع»: a third jab, parried, and he just stands there
  o.punch(D1.stop + 0.25, "jab", 1.25);
  h.parry(D1.stop + 0.32, "R", 1);
  h.alive.go(D1.stop + 0.6, D1.stop + 0.9, 0.4);
  h.bounce.go(D1.stop + 0.6, D1.stop + 0.9, 0.004);
  // «رجّع الجاب مباشرة بعد ما تبعد إيده»: parry, and the jab goes back on the same beat
  live(h, D1.jab2 - 0.3, D1.jab2 - 0.05, 0.014, 0.6);
  o.punch(D1.jab2, "jab", 1.25);
  h.parry(D1.jab2 + 0.07, "R", 1);
  h.punch(D1.ret + 0.1, "jab", 1.1);
  o.push(D1.ret + 0.28, -1, 0, 0.12, 0.5);
  // «كأنه في زر انضغط»: once more, for the button
  o.punch(K.button - 0.25, "jab", 1.25);
  h.parry(K.button - 0.18, "R", 1);
  h.punch(K.button - 0.02, "jab", 1.1);
  o.push(K.button + 0.16, -1, 0, 0.13, 0.5);
  // «دفاعك لازم يتحوّل لهجوم بنفس اللحظة»: parry-jab, parry-jab
  for (const t0 of [K.defend + 0.3, K.instant + 0.1]) {
    o.punch(t0, "jab", 1.25);
    h.parry(t0 + 0.07, "R", 1);
    h.punch(t0 + 0.17, "jab", 1.1);
    o.push(t0 + 0.35, -1, 0, 0.11, 0.5);
  }
  // «قبل ما يلحق يرجّع إيده»: slow motion — his jab hangs out there, the parry and the answer land on it
  o.punch(D1.still - 0.25, "jab", 1.3, 5.5);
  h.parry(D1.still + 0.35, "R", 1);
  h.punch(D1.still + 0.75, "jab", 1.1, 2.2);
  o.push(D1.still + 1.25, -1, 0, 0.12, 0.9);
}

/* ------------------------------------- W2 · detail 2: cross, then roll (second–third) -- */
export const W2 = pair(0.72, -0.74);
export const D2 = {
  cross1: K.open - 0.35, // he throws the cross and stays
  lock: K.open + 0.05, // the crosshair finds his head
  lockOut: K.afterCross - 0.4,
  hook1: K.stand + 0.25, // the lead hook that finds him
  cross2: K.afterCross + 0.6, // the cross again
  roll: K.roll - 0.05, // the roll to his right
  hook2: K.roll + 0.02, // the hook that finds nothing
  place: K.samePlace - 0.1,
  placeOut: K.third - 0.3,
  cont: K.cont - 0.05,
};
{
  const { h, o } = W2;
  live(h, -1, -0.9, 0.014, 0.6);
  live(o, -1, -0.9, 0.012, 0.5);
  // «بتحس حالك مكشوف كل ما ترمي كروس؟»: jab-cross, and he stands there in front of him
  h.punch(D2.cross1 - 0.22, "jab", 1.0);
  h.punch(D2.cross1, "cross", 1.1);
  o.push(D2.cross1 + 0.18, -1, 0, 0.08, 0.45);
  h.alive.go(D2.cross1 + 0.4, D2.cross1 + 0.7, 0.3);
  h.bounce.go(D2.cross1 + 0.4, D2.cross1 + 0.7, 0.003);
  h.sway.go(D2.cross1 + 0.4, D2.cross1 + 0.7, 0.1);
  // «لأنك غالباً بتوقف قدّام خصمك بعد الضربة»: the lead hook lands
  o.punch(D2.hook1 - 0.19, "hook", 1.2);
  h.push(D2.hook1, 1, 0.3, 0.17, 0.6);
  // «بعد ما ترمي الكروس، خليك جاهز تعمل رول لليمين»
  live(h, D2.cross2 - 0.8, D2.cross2 - 0.4, 0.014, 0.6);
  h.punch(D2.cross2 - 0.22, "jab", 1.0);
  h.punch(D2.cross2, "cross", 1.1);
  o.push(D2.cross2 + 0.18, -1, 0, 0.08, 0.45);
  h.roll(D2.roll, -1, 1); // to his right
  h.shuffle(D2.roll + 0.15, [0.3, -1], 0.34, 0.5); // and a step with it, to his right
  // «خصوصاً إذا خصمك متعوّد يرد عليك بالليد هوك»: the hook passes over the head
  o.punch(D2.hook2 - 0.19, "hook", 1.25);
  h.turnToward(D2.roll + 0.8, 0.3, o.pos());
  // and he answers from the new angle
  h.punch(D2.roll + 1.25, "cross", 1.1);
  o.push(D2.roll + 1.43, -0.7, -0.7, 0.13, 0.5);
  // «لا ترمي إيدك وترجع توقف بنفس المكان»: once more, slowly: cross, roll, step out
  h.shuffle(K.dontThrow - 0.6, [0, 1], 0.34, 0.4);
  h.turnToward(K.dontThrow - 0.2, 0.3, o.pos());
  h.punch(K.dontThrow + 0.35, "cross", 1.05);
  o.push(K.dontThrow + 0.53, -1, 0, 0.07, 0.4);
  h.roll(K.samePlace + 0.2, -1, 0.9);
  h.shuffle(K.samePlace + 0.35, [0.3, -1], 0.34, 0.5);
  o.punch(K.samePlace + 0.25, "hook", 1.2);
  h.turnToward(K.cont - 0.1, 0.3, o.pos());
  h.punch(K.cont + 0.35, "cross", 1.1);
  o.push(K.cont + 0.53, -0.7, -0.7, 0.13, 0.5);
}

/* -------------------------------------- W3 · detail 3: the southpaw's feet (third–fourth) -- */
export const W3 = { ...pair(0.78, -0.78), ghost: new DetailActor(0.78, 0, HF, STANCE.neutral) };
export const D3 = {
  feet: K.feet - 0.1, // the rings on the lead feet
  feetOut: K.angle - 0.2,
  line: K.feet + 0.6, // the line they share
  lineOut: K.outside - 0.2,
  step: K.outside - 0.15, // the lead foot steps outside
  outside: K.outside + 0.25,
  outsideOut: K.why + 0.6,
  angle: K.angle - 0.1,
  angleOut: K.sameLine - 0.3,
  cross: K.angle + 0.55,
  upper: K.upper + 0.1,
  ghost: K.sameLine - 0.55,
  ghostOut: K.angleBig + 1.6,
};
{
  const { h, o, ghost } = W3;
  live(h, -1, -0.9, 0.012, 0.6);
  live(o, -1, -0.9, 0.01, 0.5);
  live(ghost, -1, -0.9, 0.0, 0.3);
  ghost.alive.go(-1, -0.9, 0.3);
  // both men feeling each other out: light jabs, nothing lands
  o.punch(K.southpaw - 0.4, "jab", 1.1);
  h.punch(K.southpaw + 0.4, "jab", 1.0);
  o.punch(K.feet + 0.3, "jab", 1.1);
  // «حاول تحط رجلك الأمامية خارج رجله الأمامية»: lead foot out to the left, then the rear follows
  h.lead.step(D3.step, D3.step + 0.4, h.lead.cur().x + 0.05, h.lead.cur().z + 0.36, HF + 0.2, 0.08);
  h.rear.step(D3.step + 0.5, D3.step + 0.85, h.rear.cur().x + 0.05, h.rear.cur().z + 0.22, HF - 0.5, 0.07);
  h.cx += 0.05;
  h.cz += 0.29;
  h.turnToward(D3.step + 0.95, 0.35, o.pos());
  // the southpaw squares up late
  o.turnToward(D3.step + 1.3, 0.4, h.pos());
  // «بتفتح زاوية للكروس الخلفي»: the cross lands; «وبتسهّل عليك توصل للأبركت»: and the uppercut
  h.punch(D3.cross, "cross", 1.2);
  o.push(D3.cross + 0.18, -0.8, -0.6, 0.14, 0.55);
  h.punch(D3.upper, "upper", 1.1);
  o.push(D3.upper + 0.18, -0.6, -0.5, 0.13, 0.55);
  o.punch(D3.upper + 0.8, "jab", 1.0);
  h.slip(D3.upper + 0.82, 1, 0.08);
  // «أحياناً زاوية رجلك بتفرق أكثر من قوة ضربتك»: once more, the same sequence, easy
  h.punch(K.angleBig + 1.0, "cross", 1.1);
  o.push(K.angleBig + 1.18, -0.8, -0.6, 0.1, 0.5);
  h.punch(K.angleBig + 1.35, "upper", 1.0);
  o.push(K.angleBig + 1.53, -0.6, -0.5, 0.1, 0.5);
}

/* ------------------------------ W4 · detail 4: counters in the shadowboxing (fourth–fifth) -- */
export const W4 = pair(0.5, -0.8);
export const D4 = {
  ghostIn: K.imagine + 0.2,
  gjab: K.imagine + 0.9, // the imagined jab
  pull: K.pull + 0.05,
  cross: K.counterCross - 0.05,
  counters: [K.repeat + 0.1, K.change2 + 0.7, K.change2 + 2.1],
};
/** the ghost: nothing, then a translucent man on «تخيّل خصمك», gone at the end */
export const ghostA = (t: number) => {
  const ss = (a: number, b: number) => {
    const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  return 0.38 * ss(D4.ghostIn, D4.ghostIn + 0.5) * (1 - ss(K.fifth - 0.6, K.fifth - 0.2));
};
{
  const { h, o } = W4;
  live(h, -1, -0.9, 0.018, 0.7);
  live(o, -1, -0.9, 0.01, 0.5);
  // «إذا إنت بتلعب شادو بوكسينغ»: attack, attack, attack — never a counter
  for (const [t, k] of [
    [K.fourth + 0.4, "jab"],
    [K.fourth + 0.62, "cross"],
    [K.fourth + 1.2, "jab"],
    [K.fourth + 1.42, "jab"],
    [K.fourth + 1.64, "cross"],
    [K.fourth + 2.0, "hook"],
    [K.fourth + 2.7, "jab"],
    [K.fourth + 2.92, "cross"],
    [K.fourth + 3.5, "jab"],
    [K.fourth + 3.72, "cross"],
    [K.fourth + 4.1, "upper"],
  ] as [number, "jab"][])
    h.punch(t, k, 1.0);
  // «إنت بتضيّع نص التمرين»: he keeps going, slower
  h.punch(K.half + 0.6, "jab", 0.9);
  h.punch(K.half + 0.82, "cross", 0.9);
  // «مش كل حركة لازم تبدأ بهجوم»: he stops, hands up, waits
  h.bounce.go(K.notEvery, K.notEvery + 0.4, 0.008);
  // «تخيّل خصمك رمى عليك جاب»: the ghost jabs
  o.punch(D4.gjab, "jab", 1.2);
  // «اسحب راسك لورا، وبنفس اللحظة ارجع عليه بكروس»
  h.pull(D4.pull, 1);
  h.punch(D4.cross, "cross", 1.15);
  o.push(D4.cross + 0.18, -1, 0, 0.12, 0.5);
  // «كرر الحركة»: the same again
  o.punch(D4.counters[0] + 0.15, "jab", 1.2);
  h.pull(D4.counters[0] + 0.22, 1);
  h.punch(D4.counters[0] + 0.55, "cross", 1.15);
  o.push(D4.counters[0] + 0.73, -1, 0, 0.12, 0.5);
  // «وغيّر الكاونترات»: slip and hook; parry and jab
  o.punch(D4.counters[1] + 0.15, "jab", 1.2);
  h.slip(D4.counters[1] + 0.2, 1, 0.12);
  h.punch(D4.counters[1] + 0.5, "hook", 1.15);
  o.push(D4.counters[1] + 0.68, -0.6, 0.6, 0.13, 0.5);
  o.punch(D4.counters[2] + 0.15, "cross", 1.2);
  h.parry(D4.counters[2] + 0.22, "L", 1);
  h.punch(D4.counters[2] + 0.45, "jab", 1.1);
  o.push(D4.counters[2] + 0.63, -1, 0, 0.11, 0.5);
  // «إنت بتبرمج جسمك كيف يردّ بعد الدفاع»: three more, fast, the body answering on its own
  for (const [t, d, k] of [
    [K.program - 0.3, "pull", "cross"],
    [K.program + 0.6, "slip", "hook"],
    [K.program + 1.5, "parry", "jab"],
    [K.program + 2.4, "pull", "cross"],
  ] as [number, string, "cross" | "hook" | "jab"][]) {
    o.punch(t, d === "parry" ? "cross" : "jab", 1.2);
    if (d === "pull") h.pull(t + 0.07, 1);
    else if (d === "slip") h.slip(t + 0.05, 1, 0.12);
    else h.parry(t + 0.07, "L", 1);
    h.punch(t + 0.32, k, 1.15);
    o.push(t + 0.5, k === "hook" ? -0.6 : -1, k === "hook" ? 0.6 : 0, 0.12, 0.5);
  }
}

/* ------------------------------------- W5 · detail 5: one move, three times (fifth–sparr) -- */
export const W5 = pair(0.72, -0.72);
export const D5 = {
  round: K.fifth + 0.1, // the bell
  reps: [K.threeTimes + 0.7, K.threeTimes + 1.75, K.threeTimes + 2.8], // the three parry-jabs
  tired: K.tired - 0.1, // the cut to the corner
  learnedOut: K.sparr - 0.1,
};
{
  const { h, o } = W5;
  live(h, -1, -0.9, 0.016, 0.7);
  live(o, -1, -0.9, 0.014, 0.6);
  // «لا تحاول تربح الجولة كلها»: a wild round, both men throwing everything
  const trade = (t0: number, t1: number, seed: number) => {
    let t = t0;
    let i = seed;
    while (t < t1) {
      const who = i % 2 === 0 ? h : o;
      const other = who === h ? o : h;
      const kinds: ("jab" | "cross" | "hook")[] = ["jab", "cross", "jab", "hook", "cross"];
      who.punch(t, kinds[i % 5], 1.1);
      if (i % 3 === 0) other.push(t + 0.18, who === h ? -1 : 1, 0, 0.08, 0.4);
      else if (i % 3 === 1) other.slip(t + 0.03, i % 2 ? 1 : -1, 0.1);
      t += 0.28 + 0.07 * ((seed * 3 + i) % 3);
      i++;
    }
  };
  trade(K.fifth + 0.6, K.pickOne - 0.4, 0);
  // «اختار حركة واحدة»: the round quietens: he waits for the jab
  h.bounce.go(K.pickOne - 0.3, K.pickOne, 0.012);
  o.punch(K.pickOne + 0.4, "jab", 1.2);
  h.slip(K.pickOne + 0.42, 1, 0.1);
  o.punch(K.pickOne + 1.3, "cross", 1.2);
  h.slip(K.pickOne + 1.32, -1, 0.1);
  h.punch(K.pickOne + 2.0, "jab", 1.0);
  // «تنجح تطبّقها ثلاث مرات»: parry-jab, three times, each one landing
  D5.reps.forEach((r) => {
    o.punch(r - 0.3, "jab", 1.25);
    h.parry(r - 0.23, "R", 1);
    h.punch(r - 0.13, "jab", 1.1);
    o.push(r + 0.05, -1, 0, 0.12, 0.5);
  });
}
// the corner is its own moment: the bodies before it must not bleed in
export const W5b = { h: new DetailActor(1.75, 1.4, HF + 0.6, STANCE.neutral), o: null as DetailActor | null };
{
  const h = W5b.h;
  wait(h, -1, -0.9);
  h.sag.go(-1, -0.9, 0.85);
  h.crouch.go(-1, -0.9, 0.14);
  h.lean.go(-1, -0.9, 0.05);
  // a breath that heaves
  h.sag.go(D5.tired + 0.8, D5.tired + 1.5, 1);
  h.sag.go(D5.tired + 1.5, D5.tired + 2.3, 0.8);
  h.sag.go(D5.tired + 2.3, D5.tired + 3.1, 1);
}

/* --------------------------------------------- W6 · the app (sparr–different) -- */
// «بدل ما تضلّ تستنى حدا يعزمك على تمرين»: alone at a bag, hands down, waiting
export const BAG6 = { x: -0.33, z: 0, top: 2.35, len: 1.2, r: 0.2 };
export const BAG_HITS6: BagHit[] = [];
export const W6 = { h: new DetailActor(0.62, 0, HF, STANCE.neutral), o: null as DetailActor | null };
{
  const h = W6.h;
  wait(h, -1, -0.9);
  h.pivot(K.wait + 0.6, 0.5, -0.8);
  h.lean.go(K.wait + 0.6, K.wait + 1.1, 0.05);
  h.pivot(K.wait + 1.9, 0.5, 0.8);
  h.lean.go(K.wait + 1.9, K.wait + 2.4, 0);
}
/** the phone over the map floor */
export const PHONE = {
  in: K.openApp - 0.1,
  pins: [K.see + 0.3, K.see + 0.5, K.see + 0.7, K.see + 0.9, K.see + 1.1],
  host: K.publish + 0.15,
  published: K.publish + 0.45,
  session: K.join - 0.1,
  join: K.join + 0.35,
  out: K.different - 1.0,
};

/* ----------------------------------- W7 · different people (different–send) -- */
// top-down: the hero in the middle, three different men around him
export const W7 = {
  h: new DetailActor(0, 0, HF, STANCE.neutral),
  o: null as DetailActor | null,
  others: [] as { a: DetailActor; look: Look; scale: number; mirror: boolean; name: string; at: number }[],
};
export const D7 = { tags: [K.different + 0.1, K.different + 0.6, K.different + 1.1], out: K.send - 0.5 };
{
  const h = W7.h;
  live(h, -1, -0.9, 0.014, 0.6);
  const R = 1.42;
  const spec: [number, Look, number, boolean, string][] = [
    [PI, LOOK.tall, 1.1, false, "طويل"],
    [PI - 2.1, LOOK.short, 0.92, true, "ساوث باو"],
    [PI + 2.1, LOOK.mover, 1.0, false, "سريع"],
  ];
  spec.forEach(([ang, look, scale, mirror, name], i) => {
    const x = Math.sin(ang) * R;
    const z = Math.cos(ang) * R;
    const a = new DetailActor(x, z, Math.atan2(-x, -z), STANCE.neutral);
    a.phase = 0.9 * (i + 1);
    live(a, -1, -0.9, 0.012, 0.5);
    // each one jabs as he is named; the hero turns to meet him and answers
    const at = D7.tags[i];
    a.punch(at + 0.35, i === 2 ? "jab" : "jab", 1.2);
    h.turnToward(at - 0.05, 0.3, [x, z]);
    h.slip(at + 0.37, i % 2 ? -1 : 1, 0.1);
    h.punch(at + 0.65, "cross", 1.05);
    a.push(at + 0.83, -Math.sin(ang), -Math.cos(ang), 0.1, 0.45);
    W7.others.push({ a, look, scale, mirror, name, at });
  });
}

/* ------------------------------------------- W8 · the share, the end (send–END) -- */
export const W8 = pair(0.72, -0.74);
{
  const { h, o } = W8;
  live(h, -1, -0.9, 0.014, 0.6);
  live(o, -1, -0.9, 0.012, 0.5);
  o.punch(K.send + 0.5, "jab", 1.2);
  h.parry(K.send + 0.57, "R", 1);
  h.punch(K.send + 0.67, "jab", 1.1);
  o.push(K.send + 0.85, -1, 0, 0.1, 0.5);
  h.punch(K.choose + 0.6, "cross", 1.0);
  h.roll(K.choose + 0.95, -1, 0.9);
  o.punch(K.choose + 1.05, "hook", 1.1);
  h.shuffle(K.choose + 1.1, [0.3, -1], 0.3, 0.5);
  h.turnToward(K.choose + 1.7, 0.3, o.pos());
  o.punch(K.endSparr + 0.8, "jab", 1.1);
  h.slip(K.endSparr + 0.82, 1, 0.1);
}

/* ------------------------------------------------------------- casting -- */
export const castOf = (w: WorldId): { h: DetailActor | null; o: DetailActor | null } => {
  switch (w) {
    case "W0":
      return W0;
    case "W1":
      return W1;
    case "W2":
      return W2;
    case "W3":
      return { h: W3.h, o: W3.o };
    case "W4":
      return W4;
    case "W5":
      return W5;
    case "W5b":
      return W5b;
    case "W6a":
      return W6;
    case "W6b":
      return { h: null, o: null };
    case "W7":
      return { h: W7.h, o: null };
    case "W8":
      return W8;
  }
};

/* ------------------------------------------------------- the UI cues -- */
export const U = {
  five: K.five,
  starts: [K.first, K.second, K.third, K.fourth, K.fifth],
  trackerOut: K.pickOne - 0.4,
  years: K.years,
  yearsOut: K.yearsOut,
  last: K.last,
  change: K.change,
  button: K.button,
  defend: K.defend,
  attack: K.attack,
  instant: K.instant,
  instantOut: K.before - 0.2,
  angleBig: K.angleBig,
  half: K.half,
  halfOut: K.notEvery - 0.2,
  counters: D4.counters,
  countersOut: K.fifth - 0.4,
  pickIn: K.pickOne - 0.1,
  pickOne: K.pickOne + 0.3,
  pickIdx: 0,
  threeTimes: K.threeTimes,
  reps: D5.reps.map((r) => r + 0.05),
  pickOut: K.noGoal - 0.3,
  tired: K.tired,
  learned: K.learned,
  learnedOut: K.sparr - 0.1,
  sparr: K.sparr,
  phone: PHONE,
  send: K.send,
  sendOut: K.choose - 0.1,
  choose: K.choose,
  chooseOut: K.endSparr - 0.1,
  endIn: K.endSparr,
  tagline: K.tagline,
  end: END_SECONDS,
};

/** the cover: detail 1, the parry landing */
export const COVER_T = K.button - 0.05;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, DetailActor, number, number, number][] = [
  ["W0h", W0.h, -1, K.first, 2.35],
  ["W1h", W1.h, K.first, K.second, 2.35],
  ["W1o", W1.o, K.first, K.second, 2.35],
  ["W2h", W2.h, K.second, K.third, 2.35],
  ["W2o", W2.o, K.second, K.third, 2.35],
  ["W3h", W3.h, K.third, K.fourth, 2.35],
  ["W3o", W3.o, K.third, K.fourth, 2.35],
  ["W4h", W4.h, K.fourth, K.fifth, 2.35],
  ["W5h", W5.h, K.fifth, D5.tired, 2.35],
  ["W5o", W5.o, K.fifth, D5.tired, 2.35],
  ["W7h", W7.h, K.different - 1, K.send, 2.35],
  ["W8h", W8.h, K.send - 0.3, END_SECONDS, 2.35],
  ["W8o", W8.o, K.send - 0.3, END_SECONDS, 2.35],
];
export const PAIRS: [string, DetailActor, DetailActor, number, number, number?][] = [
  ["W1", W1.h, W1.o, K.first, K.second],
  ["W2", W2.h, W2.o, K.second, K.third],
  ["W3", W3.h, W3.o, K.third, K.fourth],
  ["W4", W4.h, W4.o, K.fourth, K.fifth],
  ["W5", W5.h, W5.o, K.fifth, D5.tired],
  ["W8", W8.h, W8.o, K.send - 0.3, END_SECONDS],
  ...W7.others.map((o, i) => [`W7x${i}`, W7.h, o.a, K.different - 1, K.send, 0.9] as [string, DetailActor, DetailActor, number, number, number]),
];
