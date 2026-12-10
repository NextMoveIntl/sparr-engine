import { STANCE } from "../SparrFiveReel/actor";
import { OUT, type StraightOpts } from "../SparrKickReel/actor";
import { BOXER, Warp } from "../SparrKickReel/timeline";
import { LevelActor } from "./level";

/**
 * SparrLevelReel — «راس ولا جسم؟» (head or body). Built 2026-12-10 by the engine on the ElevenLabs take
 * in work/2026-12-10-reel-head-or-body/vo48.wav (98.12 s, 210 words). Every onset below is from
 * aligned.json. NO MUSIC.
 *
 * World: ring centred on the origin, ropes at |x|,|z| = 2.6. The RED man (bone body, red gloves: the
 * viewer) is on +x facing -x; the OTHER man (bronze body, black gloves) on -x facing +x, so his right
 * side (his liver) is on +z. Camera az 0 = on +z (profile); az 40..75 = over the red man's left shoulder,
 * looking at the other man's front and his right ribs.
 *
 * The device is two sights on the other man (index.tsx): one on his head that arrives late, one on his
 * ribs that never loses him. The new thing is the LIFT: the lens rides up and down the same man (shots.ts).
 *
 * Distances are real (scripts/_level_probe.ts): a straight that lands touches the face at D_JAB; a hook
 * (to the ribs or the head) lands from D_BODY, so the red man steps in to throw it.
 */

export const FPS = 30;
export const END_SECONDS = 101.0;
export const DURATION = Math.round(END_SECONDS * FPS);
const PI = Math.PI;
export const PF = -PI / 2;
export const AF = PI / 2;

/* ------------------------------------------------------------ the words -- */
export const K = {
  ras: 0, // «راس»
  wala: 0.48, // «ولا»
  jism: 0.88, // «جسم؟»
  kul: 1.6, // «كل»
  sparring: 2.48, // «سبارينغ،»
  aino: 3.4, // «عينه»
  ras1: 3.8, // «الراس.»
  bas: 4.56, // «بس»
  ras2: 4.8, // «الراس»
  jism2: 5.2, // «والجسم،»
  kul2: 6.04, // «كل»
  lu3ba: 6.84, // «لعبة»
  lahal: 7.16, // «لحاله.»
  awwal: 7.8, // «أول»
  ras3: 8.68, // «الراس.»
  sagheer: 9.52, // «صغير،»
  fo2: 10.2, // «فوق»
  ragaba: 10.44, // «رقبة،»
  bitharrak: 11.04, // «وبتحرّك.»
  bwatti: 12.04, // «بوطّي،»
  bimeel: 12.68, // «بِميل،»
  ideen: 13.36, // «والإيدين»
  bthamo: 14.32, // «بتحموه.»
  ahamm: 15.08, // «والأهم؟»
  jism3: 15.92, // «الجسم»
  ma: 16.64, // «ما»
  yowatti: 17.24, // «يوطّي.»
  dloo3: 17.84, // «الضلوع»
  bidallo: 18.4, // «بضلّوا»
  makanhom: 18.92, // «مكانهم.»
  ib3ath: 19.52, // «ابعثها»
  sparring2: 20.8, // «سبارينغ.»
  amma: 21.64, // «أما»
  jism4: 21.8, // «الجسم،»
  thani: 23.36, // «ثاني.»
  darba: 24.04, // «ضربة»
  aljism: 24.37, // «عالجسم»
  btbayyen: 25.04, // «بتبيّن.»
  dam: 26.16, // «دم،»
  wa23a: 27.08, // «وقعة،»
  khasmak: 27.56, // «وخصمك»
  bkammel: 28.08, // «بكمّل»
  shi: 29.4, // «إشي.»
  fabt7ess: 29.88, // «فبتحسّ»
  alfadi: 30.96, // «عالفاضي،»
  btirja3: 31.76, // «وبترجع»
  alras: 32.24, // «عالراس.»
  whon: 33.08, // «وهون»
  ghalat: 33.48, // «الغلط.»
  tayyeb: 34.44, // «طيب...»
  bayyanat: 35.28, // «بيّنت،»
  ween: 36.04, // «وين»
  rahat: 36.24, // «راحت؟»
  rahat2: 37.08, // «راحت»
  nafaso: 37.84, // «نَفَسه.»
  jawla: 38.56, // «الجولة»
  jaye: 39.0, // «الجاية،»
  btsir: 39.64, // «بصير»
  yitnaffas: 39.88, // «يتنفّس»
  min: 40.4, // «من»
  tummo: 40.68, // «تمّه،»
  rijleh: 41.08, // «ورِجليه»
  abta2: 41.76, // «أبطأ»
  bkhatwa: 42.16, // «بخطوة.»
  ko3o: 42.84, // «وكوعه»
  binzal: 43.44, // «بِنزل»
  lahalo: 43.88, // «لحاله،»
  yahmi: 44.44, // «يحمي»
  dloo3o: 44.8, // «ضلوعه.»
  whon2: 45.44, // «وهون»
  ras4: 45.92, // «الراس»
  binfate7: 46.36, // «بِنفتح.»
  wal3aks: 47.32, // «والعكس»
  kaman: 47.68, // «كمان.»
  btudrob: 48.24, // «بتضرب»
  fo2_2: 48.6, // «فوق،»
  birfa3: 49.2, // «برْفع»
  ideh: 49.63, // «إيديه...»
  wdloo3o: 50.2, // «وضلوعه»
  btbayyen2: 50.72, // «بتبيّن.»
  btudrob2: 51.44, // «بتضرب»
  ta7t: 51.88, // «تحت،»
  binazzel: 52.4, // «بنزّل»
  ko3o2: 52.88, // «كوعه...»
  wraso: 53.52, // «وراسه»
  maftoo7: 53.96, // «مفتوح.»
  whek: 54.68, // «وهيك»
  btsir2: 55.12, // «بتصير»
  enta: 55.6, // «إنت»
  btikhtar: 56.0, // «بتختار»
  ween2: 56.72, // «وين»
  yinfate7: 57.04, // «ينفتح.»
  wshoof: 57.88, // «وشوف»
  bernard: 58.24, // «برنارد»
  hopkins: 58.68, // «هوبكنز»
  oscar: 59.56, // «أوسكار»
  hoya: 60.16, // «هويا،»
  sana: 60.68, // «سنة»
  alfein: 60.88, // «ألفين»
  arb3a: 61.24, // «وأربعة.»
  dlh2: 61.88, // «دي»
  batal: 62.48, // «بَطل»
  sitt: 63.12, // «بستّ»
  awzan: 63.36, // «أوزان،»
  nizal: 64.0, // «والنزال»
  qareeb: 64.8, // «قريب.»
  bljawla: 65.44, // «بالجولة»
  tas3a: 65.84, // «التاسعة،»
  hopkins2: 66.52, // «هوبكنز»
  tarak: 67.12, // «ترك»
  ras5: 67.44, // «الراس.»
  hook: 68.2, // «هوك»
  yasar: 68.52, // «يسار،»
  ta7t2: 69.2, // «تحت»
  dloo3_2: 69.44, // «الضلوع،»
  kabed: 70.2, // «عالكبد.»
  darba2: 71.0, // «ضربة»
  mazboota: 71.24, // «مظبوطة...»
  khilis: 72.08, // «وخِلص»
  nizal2: 72.44, // «النزال.»
  fikra: 73.16, // «والفكرة»
  tinsa: 74.32, // «تنسى»
  ras6: 74.6, // «الراس،»
  wala2: 75.32, // «ولا»
  tdall: 75.84, // «تضلّ»
  ta7t3: 76.08, // «تحت.»
  jism5: 76.72, // «الجسم»
  btfta7: 77.28, // «بفتحلك»
  ras7: 77.88, // «الراس،»
  wras: 78.6, // «والراس»
  btfta7_2: 79.2, // «بفتحلك»
  jism6: 79.76, // «الجسم.»
  bas3: 80.48, // «بس»
  kees: 81.76, // «عالكيس.»
  kees2: 82.48, // «الكيس»
  ko3o3: 83.68, // «كوعه،»
  birfa3_2: 84.44, // «برْفع»
  ideh2: 84.76, // «إيديه،»
  bit3ab: 85.55, // «بِتعب.»
  bidak: 86.2, // «بدك»
  wahad: 86.48, // «واحد»
  quddamak: 86.8, // «قدّامك»
  bihmi: 87.44, // «بِحمي»
  fe3lian: 88.2, // «فعلياً.»
  ala: 88.96, // «على»
  sparr: 89.12, // «Sparr»
  btlaqi: 89.68, // «بتلاقي»
  qareebeen: 90.56, // «قريبين»
  minnak: 91.12, // «منك،»
  btittafqo: 91.6, // «وبتتّفقوا»
  quwwa: 92.48, // «قوّة»
  sparring3: 92.76, // «السبارينغ»
  tibda2o: 93.84, // «تبدأوا.»
  nazzel: 94.6, // «نزّل»
  sparr2: 94.88, // «Sparr.»
  awwal2: 95.52, // «وأول»
  jawla2: 95.92, // «جولة»
  ibda: 97.04, // «ابدأ»
  min2: 97.36, // «من»
  ta7t4: 97.56, // «تحت.»
  voEnd: 98.12,
};

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "Z" | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "X" | "J" | "KB" | "L" | "P" | "Q";
const TA = K.kul - 0.07;
const TB = K.awwal - 0.06;
const TC = K.ahamm - 0.06;
const TD = K.amma - 0.06;
const TE = K.tayyeb - 0.08;
const TF = K.rahat2 - 0.06;
const TG = K.wal3aks - 0.06;
const TH = K.wshoof - 0.08;
const TI = K.bljawla - 0.06;
const TX = K.khilis - 0.04;
const TJ = K.fikra - 0.06;
const TK = K.bas3 - 0.06;
const TL = K.bidak - 0.06;
const TP = K.ala - 0.08;
const TQ = K.nazzel - 0.06;
export const CUTS: [number, WorldId][] = [
  [0, "Z"],
  [TA, "A"],
  [TB, "B"],
  [TC, "C"],
  [TD, "D"],
  [TE, "E"],
  [TF, "F"],
  [TG, "G"],
  [TH, "H"],
  [TI, "I"],
  [TX, "X"],
  [TJ, "J"],
  [TK, "KB"],
  [TL, "L"],
  [TP, "P"],
  [TQ, "Q"],
];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "Z";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};
export const spans = (id: WorldId): [number, number] => {
  const i = CUTS.findIndex(([, w]) => w === id);
  return [CUTS[i][0], CUTS[i + 1]?.[0] ?? END_SECONDS];
};

type V2 = [number, number];
/** a straight that lands meets the face here (the Kick reel's boxer-to-boxer distance) */
export const D_JAB = 0.95;
/** where a straight meets the raised guard (or misses a head that moved): the usual sparring range */
export const D_GUARD = 1.16;
/** a hook (to the ribs or to the head) lands from here: the red man steps in to throw it */
export const D_BODY = 0.78;

/**
 * Every punch in the reel, in REAL seconds: who threw it, with which hand, and what it met.
 *   head = lands on the face   air = misses (a duck, a slip)   glove = on a guard
 *   rib = a hook on the ribs (the liver side)   bag = the heavy bag   parry = pushed off line
 */
export type Hit = { w: WorldId; t: number; by: "p" | "a"; hand: "L" | "R"; on: "head" | "air" | "glove" | "bag" | "parry" | "rib"; mag: number; kind: "straight" | "hook" | "low"; slow: number };
export const HITS: Hit[] = [];
/** ordinary steps, for the sound of feet: real second */
export const STEPS: { w: WorldId; t: number }[] = [];

type World = { id: WorldId; p: LevelActor | null; a: LevelActor | null; W: Warp };
const mk = (x: number, z: number, f: number) => new LevelActor(x, z, f, BOXER);
const pair = (d: number, cx = 0.1, z = 0) => {
  const p = mk(cx + d / 2, z, PF);
  const a = mk(cx - d / 2, z, AF);
  a.phase = 1.4;
  live(p);
  live(a);
  return { p, a };
};
const live = (x: LevelActor) => {
  x.alive.go(-1, -0.9, 1);
  x.bounce.go(-1, -0.9, 0.01);
  x.heels.go(-1, -0.9, 0.35);
};
const unit = (a: V2, b: V2): V2 => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};
const stepAt = (S: World, t: number) => STEPS.push({ w: S.id, t });

type ThrowOpts = StraightOpts & { mag?: number; on?: Hit["on"]; hand?: "L" | "R" };
/** `by` throws a straight that is fully out at real second `land` */
const thrw = (S: World, by: "p" | "a", land: number, o: ThrowOpts = {}) => {
  const from = (by === "p" ? S.p : S.a) as LevelActor;
  const to = by === "p" ? S.a : S.p;
  const hand = o.hand ?? "L";
  const slow = o.slow ?? 1;
  const aL = S.W.at(land);
  const on = o.on ?? "air";
  from.straight(aL - OUT * slow, hand, "turn", o);
  const mag = o.mag ?? 0;
  if (on === "head" && to && mag > 0) {
    const d = unit(from.pos(), to.pos());
    to.push(aL, d[0], d[1], mag, 0.5 + mag * 2.2);
  }
  if (on === "glove" && to) {
    const d = unit(from.pos(), to.pos());
    to.push(aL, d[0], d[1], 0.04, 0.4);
  }
  HITS.push({ w: S.id, t: land, by, hand, on, mag, kind: "straight", slow });
  return aL;
};
/** `by` lands a lead hook on the other man's ribs (liver side) at real second `land`, from D_BODY */
const rib = (S: World, by: "p" | "a", land: number, mag = 0.16, o: { slow?: number; fold?: number } = {}) => {
  const from = (by === "p" ? S.p : S.a) as LevelActor;
  const to = (by === "p" ? S.a : S.p) as LevelActor;
  const slow = o.slow ?? 1;
  const aL = S.W.at(land);
  from.ribHook(aL, "L", { slow });
  const d = unit(from.pos(), to.pos());
  to.push(aL, d[0], d[1], mag * 0.5, 0.6 * slow);
  const f = o.fold ?? Math.min(0.4, mag * 1.6);
  if (f > 0) {
    to.fold.go(aL, aL + 0.12 * slow, f);
    to.fold.go(aL + 0.3 * slow, aL + 0.75 * slow, 0);
  }
  HITS.push({ w: S.id, t: land, by, hand: "L", on: "rib", mag, kind: "hook", slow });
  return aL;
};
/** a lead hook to the head from close, landing at real second `land` */
const hookHead = (S: World, by: "p" | "a", land: number, mag = 0.2, slow = 1) => {
  const from = (by === "p" ? S.p : S.a) as LevelActor;
  const to = (by === "p" ? S.a : S.p) as LevelActor;
  const aL = S.W.at(land);
  from.headHook(aL, "L", { slow });
  // a hook moves the head across as much as back: toward his left (-z when he faces +x)
  const d = unit(from.pos(), to.pos());
  const n = Math.hypot(d[0] - d[1] * 0.0, 1);
  to.push(aL, (d[0] * 0.6) / n, (d[1] * 0.6 - 0.8) / n, mag, (0.5 + mag * 2.2) * slow);
  HITS.push({ w: S.id, t: land, by, hand: "L", on: "head", mag, kind: "hook", slow });
  return aL;
};
/** the red man steps in to hook range (or back out to jab range) over [t, t+dur] real seconds */
const closeIn = (S: World, t: number, d: number, dur = 0.32) => {
  const p = S.p as LevelActor;
  const a = S.a as LevelActor;
  const cur = Math.hypot(p.pos()[0] - a.pos()[0], p.pos()[1] - a.pos()[1]);
  const delta = cur - d;
  if (Math.abs(delta) < 0.01) return;
  const aT = S.W.at(t);
  if (delta > 0) p.stepToward(aT, a.pos(), delta, S.W.at(t + dur) - aT);
  else p.stepAway(aT, a.pos(), -delta, S.W.at(t + dur) - aT);
  stepAt(S, t + dur * 0.6);
};

/* ----------------------------------------------- Z · frame 0, the hook (0–TA) -- */
// One man's torso and jaw, close. The red ring on his jaw on «راس», down to his ribs on «جسم»; the red
// man's hook lands there at 1.0 s.
export const WZ: World = { id: "Z", ...pair(D_BODY), W: new Warp() };
export const DZ = { slide0: K.wala - 0.02, slide1: K.jism + 0.05, land: K.jism + 0.12 };
{
  const S = WZ;
  const a = S.a as LevelActor;
  a.slip(0.2, -1, 0.05);
  rib(S, "p", DZ.land, 0.2, { fold: 0.3 });
}

/* -------------------------------- A · everyone in sparring aims at the head (TA–TB) -- */
export const WA: World = { id: "A", ...pair(D_GUARD), W: new Warp() };
export const DA = { ring2: K.jism2, liftDown: K.lu3ba - 0.15, liftUp: K.lahal + 0.3 };
{
  const S = WA;
  const p = S.p as LevelActor;
  const a = S.a as LevelActor;
  a.cover.go(K.kul + 0.3, K.kul + 0.5, 0.85);
  thrw(S, "p", K.sparring - 0.05, { on: "glove", mag: 0.05 });
  a.cover.go(K.sparring + 0.25, K.sparring + 0.45, 0);
  a.slip(K.aino - 0.05, 1, 0.13);
  thrw(S, "p", K.aino + 0.12, { hand: "R", on: "air", lean: 0.05 });
  a.cover.go(K.ras1 + 0.05, K.ras1 + 0.2, 0.85);
  thrw(S, "p", K.ras1 + 0.3, { on: "glove", mag: 0.05 });
  a.cover.go(K.ras1 + 0.65, K.ras1 + 0.85, 0);
  thrw(S, "a", K.jism2 + 0.4, { on: "parry" });
  p.parry(K.jism2 + 0.33, "R", 1);
  p.stepToward(K.kul2, a.pos(), 0.06, 0.3);
  stepAt(S, K.kul2 + 0.2);
  a.slip(K.lahal + 0.1, -1, 0.08);
}

/* ---------------------------------------- B · world one: the head (TB–TC) -- */
// The head is small, on a neck, and it moves: it ducks, it leans, and both hands guard it.
export const WB: World = { id: "B", ...pair(D_GUARD), W: new Warp() };
export const DB = { small: K.sagheer, moves: K.bitharrak, duck: K.bwatti, lean: K.bimeel, hands: K.ideen };
{
  const S = WB;
  const a = S.a as LevelActor;
  // «وبتحرّك»: the head never stays where it was
  a.slip(K.bitharrak - 0.05, 1, 0.07);
  a.slip(K.bitharrak + 0.45, -1, 0.07);
  // «بوطّي»: under the cross
  a.duck.go(K.bwatti - 0.12, K.bwatti + 0.08, 0.75);
  thrw(S, "p", K.bwatti + 0.12, { hand: "R", on: "air", aimY: 0.04 });
  a.duck.go(K.bwatti + 0.3, K.bwatti + 0.55, 0);
  // «بِميل»: off the line of the jab
  a.slip(K.bimeel - 0.04, 1, 0.15);
  thrw(S, "p", K.bimeel + 0.14, { on: "air" });
  // «والإيدين الثنتين بتحموه»
  a.cover.go(K.ideen - 0.05, K.ideen + 0.15, 0.95);
  thrw(S, "p", K.ideen + 0.55, { on: "glove", mag: 0.05 });
  thrw(S, "p", K.bthamo + 0.05, { hand: "R", on: "glove", mag: 0.07 });
  a.cover.go(K.bthamo + 0.4, K.bthamo + 0.6, 0);
}

/* ------------------------------ C · the turn: the body cannot duck (TC–TD) -- */
export const WC: World = { id: "C", ...pair(D_GUARD), W: new Warp() };
export const DC = { turn: K.ahamm, duck: K.ma - 0.05, h1: K.dloo3 + 0.14, h2: K.makanhom + 0.12, sendIn: K.ib3ath - 0.05, sendOut: TD - 0.1 };
{
  const S = WC;
  const p = S.p as LevelActor;
  const a = S.a as LevelActor;
  // «الجسم ما بقدر يوطّي»: he ducks the head away, and the body is still there
  a.duck.go(DC.duck, DC.duck + 0.2, 0.75);
  thrw(S, "p", DC.duck + 0.25, { hand: "R", on: "air", aimY: 0.04 });
  a.duck.go(K.yowatti - 0.05, K.yowatti + 0.2, 0);
  closeIn(S, K.yowatti + 0.12, D_BODY, 0.32);
  rib(S, "p", DC.h1, 0.14);
  a.slip(K.bidallo + 0.05, -1, 0.1);
  rib(S, "p", DC.h2, 0.15);
  // the send line: they go on working
  closeIn(S, K.ib3ath + 0.1, D_GUARD, 0.36);
  thrw(S, "p", K.sparring2 - 0.15, { on: "glove", mag: 0.04 });
  a.cover.go(K.sparring2 - 0.4, K.sparring2 - 0.25, 0.95);
  a.cover.go(K.sparring2 + 0.1, K.sparring2 + 0.3, 0);
  thrw(S, "a", K.sparring2 + 0.45, { on: "parry" });
  p.parry(K.sparring2 + 0.38, "R", 1);
}

/* ------------------------- D · world two: a body shot shows nothing (TD–TE) -- */
const D_SLOW: [number, number] = [K.whon - 0.6, K.ghalat + 0.6];
export const WD: World = { id: "D", ...pair(D_GUARD), W: new Warp([[D_SLOW[0], D_SLOW[1], 0.3]]) };
export const DD = { hit: K.aljism + 0.18, face: K.btbayyen - 0.1, feet: K.wa23a - 0.25, back: K.bkammel, grey: K.alfadi, head1: K.alras - 0.12, head2: K.whon - 0.25, mistake: K.ghalat };
{
  const S = WD;
  const p = S.p as LevelActor;
  const a = S.a as LevelActor;
  const at = (x: number) => S.W.at(x);
  closeIn(S, K.darba - 0.25, D_BODY, 0.3);
  rib(S, "p", DD.hit, 0.18, { fold: 0.22 });
  // «وخصمك بكمّل»: the red man steps out, he answers, and it meets the red man's gloves
  closeIn(S, K.khasmak - 0.2, D_GUARD, 0.34);
  p.cover.go(at(K.bkammel - 0.1), at(K.bkammel + 0.05), 0.95);
  thrw(S, "a", K.bkammel + 0.1, { on: "glove", mag: 0.05 });
  thrw(S, "a", K.bkammel + 0.5, { hand: "R", on: "glove", mag: 0.07 });
  p.cover.go(at(K.bkammel + 0.75), at(K.bkammel + 0.95), 0);
  // «وبترجع عالراس»: back to the head, into the gloves (the second one slowed: the mistake)
  a.cover.go(at(K.btirja3), at(K.btirja3 + 0.18), 0.95);
  thrw(S, "p", DD.head1, { on: "glove", mag: 0.05 });
  thrw(S, "p", DD.head2, { hand: "R", on: "glove", mag: 0.08 });
  a.cover.go(at(K.ghalat + 0.4), at(K.ghalat + 0.6), 0);
}

/* ---------------------------------- E · the open question (TE–TF) -- */
// The body hook again, from the ribs' side, at a quarter speed. On impact a red pulse goes into him.
export const WE: World = { id: "E", ...pair(D_BODY), W: new Warp([[TE, TF + 0.5, 0.3]]) };
export const DE = { hit: K.ween - 0.1 };
rib(WE, "p", DE.hit, 0.2, { fold: 0.28 });

/* ------------------------------------------- F · next round (TF–TG) -- */
const F_SLOW: [number, number] = [K.binfate7 - 0.25, K.binfate7 + 0.75];
export const WF: World = { id: "F", ...pair(D_JAB), W: new Warp([[F_SLOW[0], F_SLOW[1], 0.35]]) };
export const DF = {
  chest: K.nafaso,
  round: K.jawla,
  mouth: K.min - 0.1,
  feet: K.rijleh - 0.1,
  step: K.rijleh - 0.05,
  late: K.abta2 + 0.05,
  elbow: K.ko3o + 0.2,
  open: K.whon2,
  land: K.binfate7 + 0.12,
};
{
  const S = WF;
  const p = S.p as LevelActor;
  const a = S.a as LevelActor;
  const at = (x: number) => S.W.at(x);
  // «الجولة الجاية»: he is breathing through his mouth, twice as fast
  a.heave.go(at(DF.round + 0.2), at(DF.round + 0.7), 1);
  a.breathHz.go(at(DF.round + 0.2), at(DF.round + 0.7), 0.95);
  a.bounce.go(at(DF.round), at(DF.round + 0.5), 0.003);
  // «ورِجليه أبطأ بخطوة»: the red man moves round; the other man's feet come half a second late
  const side = (dz: number, t: number, who: LevelActor) => {
    who.shuffle(at(t), [0, dz], Math.abs(dz), at(t + 0.34) - at(t));
    stepAt(S, t + 0.2);
  };
  side(0.3, DF.step, p);
  side(0.3, DF.late, a);
  // «وكوعه بِنزل لحاله، يحمي ضلوعه»
  a.drop(at(DF.elbow), at(TG + 1), "R", 0.24);
  // «وهون الراس بِنفتح»: in, and the hook lands where his right hand used to be
  closeIn(S, K.whon2 + 0.05, D_BODY, 0.32);
  hookHead(S, "p", DF.land, 0.26);
}

/* ------------------------------------------- G · the reverse (TG–TH) -- */
export const WG: World = { id: "G", ...pair(D_GUARD), W: new Warp() };
export const DG = { up: K.btudrob + 0.35, hands: K.birfa3, ribsShow: K.wdloo3o, low: K.ta7t + 0.15, elbow: K.binazzel, headOpen: K.wraso, you: K.enta, c1: K.enta + 0.1, c2: K.btikhtar + 0.55, c3: K.yinfate7 + 0.3 };
{
  const S = WG;
  const a = S.a as LevelActor;
  // «بتضرب فوق، برْفع إيديه»
  thrw(S, "p", DG.up, { on: "glove", mag: 0.05, aimY: 0.04 });
  a.cover.go(DG.up - 0.3, DG.up - 0.1, 0.95);
  a.guardUp.go(K.birfa3 - 0.05, K.birfa3 + 0.25, 0.08);
  // «بتضرب تحت»: in, and the hook to the open ribs
  closeIn(S, K.btudrob2 - 0.1, D_BODY, 0.3);
  rib(S, "p", DG.low, 0.15, { fold: 0.15 });
  // «بنزّل كوعه...»: the guard comes down off the head to cover them
  a.guardUp.go(K.binazzel - 0.1, K.binazzel + 0.15, 0);
  a.cover.go(K.binazzel - 0.1, K.binazzel + 0.15, 0);
  a.drop(K.binazzel, K.whek + 0.2, "R", 0.24);
  // «وهيك بتصير إنت اللي بتختار وين ينفتح»: head, ribs, head, all from close
  hookHead(S, "p", DG.c1, 0.16);
  rib(S, "p", DG.c2, 0.15, { fold: 0.15 });
  a.drop(DG.c2 + 0.1, DG.c3 + 0.5, "R", 0.24);
  hookHead(S, "p", DG.c3, 0.2);
}

/* -------------------------------------- H · the proof: the names (TH–TI) -- */
export const WH: World = { id: "H", p: null, a: null, W: new Warp() };
export const DH = { hop: K.bernard, odlh: K.oscar, year: K.sana, champ: K.batal, close: K.nizal };

/* -------------------------- I · the proof: the shot, re-enacted (TI–TX) -- */
// Two figures with no names on them. Round nine. He leaves the head; the left hook goes under the
// ribs, onto the liver, slowed. The frame cuts to black on «وخِلص»: nobody is shown going down.
const I_SLOW: [number, number] = [K.hook - 0.25, TX];
export const WI: World = { id: "I", ...pair(D_GUARD), W: new Warp([[I_SLOW[0], I_SLOW[1], 0.3]]) };
export const DI = { round: K.bljawla, leave: K.tarak, liver: K.ta7t2, land: K.kabed + 0.06 };
{
  const S = WI;
  const p = S.p as LevelActor;
  const a = S.a as LevelActor;
  const at = (x: number) => S.W.at(x);
  a.cover.go(K.bljawla + 0.2, K.bljawla + 0.4, 0.95);
  thrw(S, "p", K.tas3a + 0.3, { on: "glove", mag: 0.05 });
  thrw(S, "p", K.hopkins2 + 0.35, { hand: "R", on: "glove", mag: 0.06 });
  thrw(S, "a", K.tarak + 0.15, { on: "parry" });
  p.parry(K.tarak + 0.08, "R", 1);
  closeIn(S, K.ras5 + 0.1, D_BODY, 0.36);
  rib(S, "p", DI.land, 0.3, { slow: 1, fold: 0 });
  a.fold.go(at(DI.land), at(DI.land) + 0.16, 0.38);
  a.cover.go(at(DI.land), at(DI.land) + 0.2, 0.2);
}

/* ------------------------------------ J · one opens the other (TJ–TK) -- */
export const WJ: World = { id: "J", ...pair(D_JAB), W: new Warp() };
export const DJ = { head0: K.ras6 + 0.1, low0: K.ta7t3 + 0.12, b1: K.jism5 + 0.12, h1: K.ras7 + 0.12, h2: K.wras + 0.15, b2: K.jism6 + 0.1 };
{
  const S = WJ;
  const a = S.a as LevelActor;
  thrw(S, "p", DJ.head0, { on: "head", mag: 0.1 });
  closeIn(S, K.tdall - 0.2, D_BODY, 0.3);
  rib(S, "p", DJ.low0, 0.12, { fold: 0.12 });
  // «الجسم بفتحلك الراس»: ribs → the elbow comes down → the hook to the head
  rib(S, "p", DJ.b1, 0.15, { fold: 0.15 });
  a.drop(DJ.b1 + 0.1, DJ.h1 + 0.45, "R", 0.24);
  hookHead(S, "p", DJ.h1, 0.2);
  // «والراس بفتحلك الجسم»: head → the hands come up → the ribs
  hookHead(S, "p", DJ.h2, 0.1);
  a.guardUp.go(DJ.h2 + 0.1, DJ.h2 + 0.3, 0.08);
  a.cover.go(DJ.h2 + 0.1, DJ.h2 + 0.3, 0.7);
  rib(S, "p", DJ.b2, 0.16, { fold: 0.16 });
  a.guardUp.go(DJ.b2 + 0.3, DJ.b2 + 0.5, 0);
  a.cover.go(DJ.b2 + 0.3, DJ.b2 + 0.5, 0);
}

/* ------------------------------------------- KB · not on the bag (TK–TL) -- */
export const BAG: V2 = [-0.4, 0];
const BAG_GAP = 0.2 + 0.865;
export const WKB: World = { id: "KB", p: mk(BAG[0] + BAG_GAP, 0, PF), a: null, W: new Warp() };
export const BAG_HITS: [number, number][] = [];
{
  const S = WKB;
  live(S.p as LevelActor);
  const hit = (T: number, amp: number, hand: "L" | "R" = "L") => {
    thrw(S, "p", T, { on: "bag", mag: amp, hand, lean: hand === "R" ? 0.1 : 0 });
    BAG_HITS.push([T, amp]);
  };
  hit(K.bas3 + 0.3, 0.05);
  hit(K.kees + 0.15, 0.09, "R");
  hit(K.ko3o3 + 0.05, 0.06);
  hit(K.ideh2 + 0.1, 0.1, "R");
  hit(K.bit3ab + 0.2, 0.06);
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

/* ---------------------------------- L · someone who guards himself (TL–TP) -- */
export const WL: World = { id: "L", ...pair(D_GUARD), W: new Warp() };
{
  const S = WL;
  const p = S.p as LevelActor;
  const a = S.a as LevelActor;
  a.slip(K.wahad - 0.05, 1, 0.14);
  thrw(S, "p", K.wahad + 0.12, { on: "air" });
  a.cover.go(K.quddamak, K.quddamak + 0.15, 0.95);
  thrw(S, "p", K.quddamak + 0.5, { hand: "R", on: "glove", mag: 0.07 });
  a.cover.go(K.bihmi + 0.1, K.bihmi + 0.3, 0);
  thrw(S, "a", K.fe3lian - 0.1, { on: "parry" });
  p.parry(K.fe3lian - 0.17, "R", 1);
  a.slip(K.fe3lian + 0.35, -1, 0.12);
}

/* --------------------------------------------- P · the app (TP–TQ) -- */
export const PHONE = { in: K.sparr + 0.42, map: K.btlaqi, pins: [K.qareebeen - 0.05, K.minnak, K.minnak + 0.35] as [number, number, number], sheet: K.btittafqo - 0.1, box: K.quwwa - 0.05, out: TQ - 0.02 };

/* ---------------------------------------------- Q · the end (TQ–END) -- */
// Frame 0's world again: the close torso. «ابدأ من تحت»: the hook lands on the ribs, his elbow comes
// down onto them, and the ring slides UP to the jaw he has just left open.
export const WQ: World = { id: "Q", ...pair(D_BODY), W: new Warp() };
export const DQ = { mark: K.nazzel, markOut: K.awwal2 - 0.1, land: K.ta7t4 + 0.15, elbow: K.ta7t4 + 0.4, up0: K.ta7t4 + 0.5, up1: K.ta7t4 + 0.95, endIn: K.voEnd + 0.5, tagline: K.voEnd + 0.8 };
{
  const S = WQ;
  const a = S.a as LevelActor;
  a.slip(K.jawla2, 1, 0.06);
  rib(S, "p", DQ.land, 0.2, { fold: 0.22 });
  a.drop(DQ.elbow, END_SECONDS + 1, "R", 0.26);
}

/* ------------------------------------------------------------- casting -- */
const WP: World = { id: "P", p: null, a: null, W: new Warp() };
const WX: World = { id: "X", p: null, a: null, W: new Warp() };
const WORLDS: Record<WorldId, World> = { Z: WZ, A: WA, B: WB, C: WC, D: WD, E: WE, F: WF, G: WG, H: WH, I: WI, X: WX, J: WJ, KB: WKB, L: WL, P: WP, Q: WQ };
export const sceneOf = (w: WorldId): World => WORLDS[w];

/* ------------------------------------------------- the things on screen -- */

export const U = {
  hook: { out: TA },
  /** the level rail: from world one to the last «one opens the other» */
  railIn: TB,
  railOut: TK - 0.1,
  sendIn: DC.sendIn,
  sendOut: DC.sendOut,
  round1: TD + 0.25,
  round2: K.jawla,
  roundOut: TG - 0.1,
  proof: { hop: DH.hop, odlh: DH.odlh, year: DH.year, champ: DH.champ, close: DH.close, out: TI },
  round9: K.bljawla,
  sparr: K.sparr,
  phone: PHONE,
  mark2: DQ.mark,
  mark2Out: DQ.markOut,
  endIn: DQ.endIn,
  tagline: DQ.tagline,
  end: END_SECONDS,
};

/** the cover: frame 0's hook on the ribs */
export const COVER_T = DZ.land + 0.03;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, LevelActor, number, number, number][] = [];
export const PAIRS: [string, LevelActor, LevelActor, number, number, number?][] = [];
for (const id of Object.keys(WORLDS) as WorldId[]) {
  const S = WORLDS[id];
  const [t0, t1] = spans(id);
  if (S.p) BOUNDED.push([id + "p", S.p, S.W.at(t0), S.W.at(t1), 2.35]);
  if (S.a) BOUNDED.push([id + "a", S.a, S.W.at(t0), S.W.at(t1), 2.35]);
  if (S.p && S.a) PAIRS.push([id, S.p, S.a, S.W.at(t0), S.W.at(t1), 0.6]);
}
export const T_ = { TA, TB, TC, TD, TE, TF, TG, TH, TI, TX, TJ, TK, TL, TP, TQ };
void STANCE;
