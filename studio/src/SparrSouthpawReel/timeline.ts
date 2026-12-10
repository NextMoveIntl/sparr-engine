import { STANCE } from "../SparrFiveReel/actor";
import { LOOK, type Look } from "../SparrFiveReel/fighter";
import { SouthpawActor } from "./actor";

/**
 * SparrSouthpawReel — «بتلعب ضد ساوث باو؟». Built 2026-11-04 on Musab's ElevenLabs Mansour
 * take (75.0 s, raw; no written script existed — the words are the take, transcribed with
 * faster-whisper large-v3 and aligned by build/align.py). Every actor is authored in REAL
 * seconds against the VO.
 *
 * World: ring centred on the origin. The hero (bone body, red gloves, orthodox) stands on +x
 * facing -x; the southpaw on -x facing +x, drawn MIRRORED, so his rig "cross" is the straight
 * LEFT and his rig "jab" is a right jab. Camera az 0 = on +z: profile, hero screen-right —
 * and from there the southpaw's RIGHT flank (the liver side) is the near one.
 */

export const FPS = 30;
export const END_SECONDS = 76.6;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const HF = -PI / 2; // hero faces -x
export const OF = PI / 2; // the southpaw faces +x

/* ------------------------------------------------------------ the words -- */
// K: the onsets the picture is cut on (seconds on the VO). From build/aligned.json.
export const K = {
  play: 0.0, // «بتلعب»
  southpaw: 0.62, // «ساوث باو؟»
  three: 1.75, // «ثلاث شغلات»
  matter: 3.58, // «تفرق معك»
  next: 4.78, // «بالمواجهة الجاية»
  first: 6.25, // «أول إشي»
  leadFoot: 6.7, // «رجلك الأمامية»
  dontLet: 8.46, // «لا تخلي»
  lineUp: 9.72, // «تصطف»
  hisRight: 10.4, // «رجله اليمين»
  tryPut: 11.54, // «حاول تحط»
  outside: 13.12, // «برا»
  toLeft: 14.11, // «باتجاه يسارك»
  why: 15.47, // «ليش؟»
  opens: 16.84, // «بتفتح»
  angle: 17.42, // «زاوية»
  straightRight: 17.8, // «لليمين المستقيمة»
  headOff: 19.29, // «وبتبعد راسك»
  line: 20.24, // «خط»
  strongLeft: 20.54, // «اليسار القوية»
  second: 22.49, // «ثاني إشي»
  target: 23.42, // «استهدف»
  liver: 23.94, // «الكبد»
  liverSide: 25.84, // «الكبد بجهته»
  hisRightSide: 26.64, // «اليمين»
  nearest: 27.92, // «الأقرب»
  yourLeft: 28.8, // «لإيدك اليسار»
  careful: 29.67, // «بس انتبه»
  dontThrow: 30.55, // «لا ترمي»
  bodyHookWord: 30.98, // «هوك على الجسم»
  noSetup: 31.74, // «من غير تجهيز»
  level: 32.54, // «غيّر مستوى»
  jab: 35.06, // «جاب»
  feint: 36.4, // «فينت»
  raise: 37.3, // «يرفع إيده»
  then: 38.33, // «وبعدين»
  hookLiver: 39.38, // «هوك»
  liver2: 39.78, // «الكبد»
  third: 40.73, // «ثالث إشي»
  predictable: 42.1, // «متوقع»
  waits: 44.2, // «بيستنى»
  chance: 44.6, // «فرصة»
  leftStraight: 45.72, // «اليسار المستقيمة»
  useJab: 47.15, // «استخدم الجاب»
  busy: 47.92, // «لتشغله»
  moveHead: 48.74, // «حرّك راسك»
  attackLine: 49.54, // «خط الهجوم»
  extends: 50.8, // «يمد إيده»
  gap: 52.16, // «الفراغ»
  counter: 53.12, // «باليمين»
  afterEvery: 53.98, // «وبعد كل هجمة»
  exitAngle: 54.92, // «اطلع بزاوية»
  dontStand: 56.23, // «لا تظل واقف»
  remember: 57.84, // «واتذكر»
  notEvery: 58.67, // «مش كل ساوث باو»
  sameWay: 60.66, // «بنفس الطريقة»
  mustLearn: 61.82, // «لازم تتعلم»
  read: 62.62, // «تقرأ خصمك»
  question: 64.0, // «والسؤال»
  when: 64.97, // «متى آخر مرة»
  sparring: 65.94, // «سبارينغ»
  southpawQ: 66.46, // «ساوث باو؟»
  open: 67.47, // «افتح»
  sparr: 67.72, // «Sparr»
  find: 68.1, // «لاقي مقاتلين»
  near: 69.18, // «قريبين منك»
  arrange: 69.96, // «رتبوا جولة»
  tryIt: 70.94, // «وجرّب هالحركات»
  ring: 72.14, // «بالرنج»
  from: 72.6, // «من فايترز»
  endLine: 73.07, // «فايترز»
};

/* --------------------------------------------------------------- worlds -- */

export type WorldId = "W0" | "W1" | "W2" | "W3" | "W4" | "W5" | "W6" | "W7";
export const CUTS: [number, WorldId][] = [
  [0, "W0"],
  [K.first, "W1"],
  [K.second, "W2"],
  [K.third, "W3"],
  [K.remember - 0.1, "W4"],
  [K.question - 0.05, "W5"],
  [K.open - 0.1, "W6"],
  [K.tryIt - 0.1, "W7"],
];
/** boundaries that are not whip-pans */
export const SOFT_CUTS: number[] = [K.question - 0.05, K.open - 0.1];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "W0";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

const pair = (hx: number, ox: number, z = 0) => {
  const h = new SouthpawActor(hx, z, HF, STANCE.neutral);
  const o = new SouthpawActor(ox, z, OF, STANCE.neutral);
  o.phase = 1.4;
  return { h, o };
};
const live = (a: SouthpawActor, t0: number, t1: number, bounce = 0.014, heels = 0.6) => {
  a.alive.go(t0, t1, 1);
  a.bounce.go(t0, t1, bounce);
  a.guardUp.go(t0, t1, 0);
  a.heels.go(t0, t1, heels);
  a.sway.go(t0, t1, 1);
};
const wait = (a: SouthpawActor, t0: number, t1: number) => {
  a.alive.go(t0, t1, 0);
  a.bounce.go(t0, t1, 0);
  a.guardUp.go(t0, t1, -0.22);
  a.heels.go(t0, t1, 0);
  a.sway.go(t0, t1, 0.15);
};
/** the southpaw's straight left: a mirrored "cross". Lands on the hero if `lands`. */
const left = (o: SouthpawActor, h: SouthpawActor, t: number, lands: boolean, slow = 1, mag = 0.12) => {
  o.punch(t, "cross", 1.25, slow);
  if (lands) h.push(t + 0.18 * slow, 1, 0, mag, 0.5);
};

/* ------------------------------------------------- W0 · the hook (0–first) -- */
// the two men squared off; on «ساوث باو» his left glove lights; on «بالمواجهة» the straight left lands
export const W0 = pair(0.72, -0.74);
export const D0 = {
  glow: K.southpaw, // his left glove lights
  glowOut: K.three + 0.4,
  jab: K.matter - 0.3,
  left: K.next - 0.05, // the straight left that finds the hero
  stamp: K.next + 0.2,
};
{
  const { h, o } = W0;
  live(h, -1, -0.9, 0.014, 0.6);
  live(o, -1, -0.9, 0.012, 0.5);
  o.charge.go(K.southpaw - 0.1, K.southpaw + 0.3, 0.8);
  o.charge.go(K.three + 0.2, K.three + 0.6, 0);
  // feeling out
  h.punch(K.play + 0.9, "jab", 1.0);
  o.punch(K.three + 0.5, "jab", 1.1);
  h.slip(K.three + 0.53, 1, 0.08);
  // «رح تفرق معك كثير»: his jab, then «بالمواجهة الجاية» the straight left lands
  o.punch(D0.jab, "jab", 1.15);
  h.parry(D0.jab + 0.07, "R", 1);
  h.punch(D0.jab + 0.45, "jab", 1.0);
  left(o, h, D0.left, true, 1.4, 0.14);
  h.alive.go(D0.left + 0.4, D0.left + 0.7, 0.5);
}

/* --------------------------------- W1 · first: the lead foot (first–second) -- */
export const W1 = { ...pair(0.8, -0.8), ghost: new SouthpawActor(0.8, 0, HF, STANCE.neutral) };
export const D1 = {
  feet: K.leadFoot - 0.05, // the rings on the lead feet
  feetOut: K.why - 0.2,
  line: K.dontLet, // the line both lead feet sit on
  lineOut: K.tryPut - 0.2,
  hit: K.lineUp + 0.35, // standing on the line: his left finds the hero
  step: K.tryPut + 0.55, // the lead foot steps outside
  outside: K.outside - 0.05,
  outsideOut: K.why + 0.5,
  arrow: K.toLeft - 0.05,
  arrowOut: K.why + 0.5,
  angle: K.opens - 0.1, // the cone for the straight right
  angleOut: K.headOff - 0.2,
  cross: K.straightRight + 0.25, // the straight right lands
  headLine: K.headOff + 0.05, // the line of his left, through where the head was
  headLineOut: K.second - 0.3,
  ghost: K.headOff, // where he would still be standing
  ghostOut: K.second - 0.3,
  miss: K.strongLeft + 0.3, // his left goes through the ghost
};
{
  const { h, o, ghost } = W1;
  live(h, -1, -0.9, 0.012, 0.6);
  live(o, -1, -0.9, 0.01, 0.5);
  live(ghost, -1, -0.9, 0.0, 0.3);
  ghost.alive.go(-1, -0.9, 0.3);
  // both men feeling each other out: light jabs, nothing lands
  o.punch(K.first + 0.5, "jab", 1.1);
  h.punch(K.leadFoot + 0.7, "jab", 1.0);
  // «لا تخلي رجلك اليسار تصطف مع رجله اليمين»: lined up, his left comes straight down the line
  left(o, h, D1.hit, true, 1.3, 0.13);
  // «حاول تحط رجلك الأمامية برا رجله، باتجاه يسارك»: lead foot out to his left, the rear follows
  live(h, D1.step - 0.5, D1.step - 0.2, 0.012, 0.6);
  h.lead.step(D1.step, D1.step + 0.42, h.lead.cur().x + 0.06, h.lead.cur().z + 0.38, HF + 0.2, 0.08);
  h.rear.step(D1.step + 0.5, D1.step + 0.85, h.rear.cur().x + 0.06, h.rear.cur().z + 0.24, HF - 0.5, 0.07);
  h.cx += 0.06;
  h.cz += 0.31;
  h.turnToward(D1.step + 0.95, 0.35, o.pos());
  // the southpaw squares up late
  o.turnToward(D1.step + 1.3, 0.4, h.pos());
  // «بتفتح زاوية لليمين المستقيمة»: the straight right lands
  h.punch(D1.cross, "cross", 1.2);
  o.push(D1.cross + 0.18, -0.8, -0.6, 0.14, 0.55);
  // «وبتبعد راسك عن خط اليسار القوية تبعته»: his left comes, and the head is not on its line
  o.punch(D1.miss - 0.45, "jab", 1.0);
  left(o, h, D1.miss, false, 2.2);
  h.slip(D1.miss + 0.1, 1, 0.05);
  h.punch(D1.miss + 0.9, "jab", 1.0);
}

/* ------------------------------------ W2 · second: the liver (second–third) -- */
export const W2 = pair(0.72, -0.74);
export const D2 = {
  target: K.target + 0.05, // the liver target
  targetOut: K.careful - 0.1,
  side: K.liverSide, // «بجهته اليمين»
  sideOut: K.nearest - 0.2,
  glove: K.nearest, // the hero's left glove, and the line to the liver
  gloveOut: K.careful - 0.1,
  naked: K.bodyHookWord - 0.1, // the naked body hook
  punished: K.bodyHookWord + 0.25, // his left answers it
  noSetup: K.noSetup, // the stamp
  levelIn: K.level - 0.1,
  levelOut: K.hookLiver + 0.2,
  jab: K.jab + 0.1,
  feint: K.feint + 0.05,
  raise: K.raise + 0.05, // his hands come up
  dip: K.then + 0.25, // the level change
  hook: K.hookLiver + 0.05, // the liver hook, slow
  land: K.hookLiver + 0.05 + 0.19 * 2.4, // where its fist arrives (slow 2.4)
  fold: K.hookLiver + 0.05 + 0.19 * 2.4 + 0.05,
  target2: K.then, // the target comes back for the real one
  target2Out: K.third - 0.2,
};
{
  const { h, o } = W2;
  live(h, -1, -0.9, 0.014, 0.6);
  live(o, -1, -0.9, 0.012, 0.5);
  // «استهدف الكبد»: easy exchanges while the target reads
  o.punch(K.second + 0.6, "jab", 1.1);
  h.parry(K.second + 0.67, "R", 1);
  h.punch(K.liver + 0.6, "jab", 1.0);
  o.punch(K.hisRightSide + 0.3, "jab", 1.1);
  h.slip(K.hisRightSide + 0.33, 1, 0.08);
  // «لا ترمي هوك على الجسم من غير تجهيز»: the naked hook, and the straight left that punishes it
  h.bodyHook(D2.naked, 1.0, 1.0);
  left(o, h, D2.punished, true, 1.3, 0.15);
  h.alive.go(D2.punished + 0.4, D2.punished + 0.7, 0.5);
  // «غيّر مستوى هجومك»: back live
  live(h, K.level + 0.3, K.level + 0.6, 0.014, 0.6);
  o.punch(K.level + 1.1, "jab", 1.05);
  h.parry(K.level + 1.17, "R", 1);
  // «العب جاب على الوجه»
  h.punch(D2.jab, "jab", 1.1);
  o.push(D2.jab + 0.18, -1, 0, 0.06, 0.4);
  // «اعمل فينت، خليه يرفع إيده»
  h.feint(D2.feint, 1);
  o.guardUp.go(D2.raise - 0.1, D2.raise + 0.25, 0.16);
  // «وبعدين اضرب هوك على الكبد»: the level change, then the hook — slow, and it lands
  h.bodyHook(D2.hook, 1.2, 2.4);
  o.push(D2.land, -0.75, 0.45, 0.16, 0.9);
  o.guardUp.go(D2.land, D2.land + 0.4, 0);
  o.fold.go(D2.fold, D2.fold + 0.45, 1);
  o.alive.go(D2.fold, D2.fold + 0.3, 0);
  o.bounce.go(D2.fold, D2.fold + 0.3, 0);
}

/* ----------------------------- W3 · third: don't be predictable (third–remember) -- */
export const W3 = { ...pair(0.74, -0.74), ghost: new SouthpawActor(0.74, 0, HF, STANCE.neutral) };
export const D3 = {
  pattern: [K.third + 0.25, K.third + 1.0, K.third + 1.75], // three identical 1-2s
  patternOut: K.useJab - 0.2,
  stamp: K.predictable, // «متوقع»
  charge: K.waits - 0.2, // his left loads
  fire: K.leftStraight + 0.05, // and fires through the fourth 1-2
  useJab: [K.useJab + 0.2, K.useJab + 0.55, K.busy + 0.35], // the jabs that keep him busy
  slip: K.moveHead + 0.2,
  attackLine: K.attackLine - 0.05,
  attackLineOut: K.counter + 0.6,
  extend: K.extends + 0.0, // his left comes out, slow
  gap: K.gap - 0.1, // the gap over his arm
  gapOut: K.afterEvery,
  counter: K.counter - 0.1, // the right through the gap
  exit: K.exitAngle + 0.05, // the step out at an angle
  spot: K.exitAngle - 0.05,
  spotOut: K.remember - 0.3,
  ghost: K.dontStand - 0.1,
  ghostOut: K.remember - 0.2,
  miss: K.dontStand + 0.5, // his left through the ghost
};
{
  const { h, o, ghost } = W3;
  live(h, -1, -0.9, 0.016, 0.7);
  live(o, -1, -0.9, 0.012, 0.5);
  live(ghost, -1, -0.9, 0.0, 0.3);
  ghost.alive.go(-1, -0.9, 0.3);
  // «لا تصير متوقع»: the same 1-2, three times; he reads it
  D3.pattern.forEach((t) => {
    h.punch(t, "jab", 1.0);
    h.punch(t + 0.22, "cross", 1.05);
    o.slip(t + 0.03, -1, 0.08);
    o.push(t + 0.4, -1, 0, 0.04, 0.3);
  });
  // «غالباً بيستنى فرصة يرمي فيها اليسار المستقيمة»: he loads, and fires on the fourth
  o.charge.go(D3.charge, D3.charge + 0.5, 1);
  h.punch(D3.fire - 0.3, "jab", 1.0);
  left(o, h, D3.fire, true, 1.5, 0.15);
  o.charge.go(D3.fire + 0.1, D3.fire + 0.4, 0);
  h.alive.go(D3.fire + 0.4, D3.fire + 0.7, 0.5);
  // «استخدم الجاب لتشغله»: jabs, his hands busy
  live(h, K.useJab - 0.2, K.useJab + 0.1, 0.016, 0.7);
  D3.useJab.forEach((t, i) => {
    h.punch(t, "jab", 1.05);
    o.parry(t + 0.07, i % 2 ? "L" : "R", 0.9);
  });
  // «حرّك راسك عن خط الهجوم»: the head goes off the line
  h.slip(D3.slip, 1, 0.12);
  h.headOff.go(D3.slip, D3.slip + 0.3, 0.1);
  // «ولما يمد إيده»: the left comes out slow; «استغل الفراغ ورد باليمين»: the right through it
  left(o, h, D3.extend, false, 3.2);
  h.slip(D3.extend + 0.35, 1, 0.1);
  h.punch(D3.counter, "cross", 1.2);
  o.push(D3.counter + 0.18, -0.8, -0.5, 0.15, 0.6);
  h.headOff.go(D3.counter + 0.3, D3.counter + 0.6, 0);
  // «وبعد كل هجمة اطلع بزاوية»: out to his left at an angle, and he turns to face him
  h.shuffle(D3.exit, [0.25, 1], 0.8, 0.6);
  h.turnToward(D3.exit + 0.65, 0.35, o.pos());
  // «لا تظل واقف قدامه»: his left goes through where the hero was
  o.punch(D3.miss - 0.4, "jab", 1.0);
  left(o, h, D3.miss, false, 1.6);
  h.punch(D3.miss + 0.8, "jab", 1.0);
}

/* ---------------------------- W4 · remember: three southpaws (remember–question) -- */
export const W4 = {
  h: new SouthpawActor(0, 0, HF, STANCE.neutral),
  o: null as SouthpawActor | null,
  others: [] as { a: SouthpawActor; look: Look; scale: number; name: string; at: number }[],
};
export const D4 = { tags: [K.notEvery + 0.2, K.notEvery + 0.9, K.notEvery + 1.6], tagsOut: K.mustLearn - 0.2, scan: K.read - 0.2, scanOut: K.question - 0.2 };
{
  const h = W4.h;
  live(h, -1, -0.9, 0.014, 0.6);
  const R = 1.45;
  const spec: [number, Look, number, string][] = [
    [PI, LOOK.tall, 1.1, "طويل"],
    [PI - 2.1, LOOK.short, 0.92, "يضغط"],
    [PI + 2.1, LOOK.mover, 1.0, "يتحرّك"],
  ];
  spec.forEach(([ang, look, scale, name], i) => {
    const x = Math.sin(ang) * R;
    const z = Math.cos(ang) * R;
    const a = new SouthpawActor(x, z, Math.atan2(-x, -z), STANCE.neutral);
    a.phase = 0.9 * (i + 1);
    live(a, -1, -0.9, 0.012, 0.5);
    const at = D4.tags[i];
    // each one is a different problem: the tall one's long left, the short one pressing in, the mover circling
    if (i === 0) {
      a.punch(at + 0.3, "cross", 1.3, 1.2);
    } else if (i === 1) {
      a.stepToward(at + 0.1, [0, 0], 0.22, 0.4);
      a.punch(at + 0.55, "jab", 1.1);
      a.punch(at + 0.75, "cross", 1.1);
    } else {
      a.shuffle(at + 0.1, [Math.cos(ang), -Math.sin(ang)], 0.4, 0.5);
      a.punch(at + 0.7, "jab", 1.0);
    }
    h.turnToward(at - 0.05, 0.3, [x, z]);
    h.slip(at + 0.4, i % 2 ? -1 : 1, 0.1);
    W4.others.push({ a, look, scale, name, at });
  });
  // «لازم تتعلم تقرأ خصمك»: he settles, hands up, reading
  h.bounce.go(K.mustLearn, K.mustLearn + 0.4, 0.006);
}

/* ------------------------------------ W5 · the question (question–open) -- */
// the hero alone, hands down, in the empty ring — and the counter over him
export const W5 = { h: new SouthpawActor(0.3, 0, HF + 0.5, STANCE.neutral), o: null as SouthpawActor | null };
{
  const h = W5.h;
  wait(h, -1, -0.9);
  h.lean.go(-1, -0.9, 0.04);
  h.pivot(K.when + 0.5, 0.6, -0.6);
  h.pivot(K.sparring + 0.3, 0.6, 0.5);
}

/* ------------------------------------------- W6 · the app (open–tryIt) -- */
export const PHONE = {
  in: K.sparr + 0.25,
  pins: [K.find + 0.25, K.find + 0.45, K.find + 0.65, K.find + 0.85, K.find + 1.05],
  host: K.arrange + 0.1,
  published: K.arrange + 0.45,
  out: K.tryIt - 0.15,
};

/* ------------------------------ W7 · in the ring: the move, and the end (tryIt–END) -- */
export const W7 = pair(0.72, -0.74);
export const D7 = {
  jab: K.tryIt + 0.3,
  feint: K.tryIt + 0.62,
  hook: K.ring - 0.1,
  land: K.ring - 0.1 + 0.19 * 1.6,
};
{
  const { h, o } = W7;
  live(h, -1, -0.9, 0.014, 0.6);
  live(o, -1, -0.9, 0.012, 0.5);
  o.punch(K.tryIt + 0.05, "jab", 1.1);
  h.parry(K.tryIt + 0.12, "R", 1);
  h.punch(D7.jab, "jab", 1.1);
  h.feint(D7.feint, 1);
  o.guardUp.go(D7.feint + 0.05, D7.feint + 0.3, 0.16);
  h.bodyHook(D7.hook, 1.2, 1.6);
  o.push(D7.land, -0.75, 0.45, 0.15, 0.9);
  o.guardUp.go(D7.land, D7.land + 0.4, 0);
  o.fold.go(D7.land + 0.05, D7.land + 0.5, 1);
  o.alive.go(D7.land, D7.land + 0.3, 0);
  o.bounce.go(D7.land, D7.land + 0.3, 0);
  h.alive.go(K.endLine + 0.6, K.endLine + 1.0, 0.4);
}

/* ------------------------------------------------------------- casting -- */
export const castOf = (w: WorldId): { h: SouthpawActor | null; o: SouthpawActor | null } => {
  switch (w) {
    case "W0":
      return W0;
    case "W1":
      return { h: W1.h, o: W1.o };
    case "W2":
      return W2;
    case "W3":
      return { h: W3.h, o: W3.o };
    case "W4":
      return { h: W4.h, o: null };
    case "W5":
      return W5;
    case "W6":
      return { h: null, o: null };
    case "W7":
      return W7;
  }
};

/* ------------------------------------------------------- the UI cues -- */
export const U = {
  three: K.three,
  starts: [K.first, K.second, K.third],
  trackerOut: K.remember - 0.3,
  southpawTag: K.southpaw,
  southpawTagOut: K.three + 0.3,
  stamp0: D0.stamp,
  why: K.why,
  level: D2.levelIn,
  levelOut: D2.levelOut,
  levelHigh: D2.jab,
  levelFeint: D2.feint,
  levelLow: D2.dip,
  pattern: D3.pattern,
  patternOut: D3.patternOut,
  predictable: D3.stamp,
  question: K.question,
  questionOut: K.open - 0.15,
  when: K.when,
  counterRun: K.sparring,
  sparr: K.sparr,
  phone: PHONE,
  endIn: K.from - 0.1,
  tagline: K.endLine,
  end: END_SECONDS,
};

/** the cover: the liver target on the southpaw, the hero's glove lined up */
export const COVER_T = K.nearest + 0.5;

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, SouthpawActor, number, number, number][] = [
  ["W0h", W0.h, -1, K.first, 2.35],
  ["W0o", W0.o, -1, K.first, 2.35],
  ["W1h", W1.h, K.first, K.second, 2.35],
  ["W1o", W1.o, K.first, K.second, 2.35],
  ["W2h", W2.h, K.second, K.third, 2.35],
  ["W2o", W2.o, K.second, K.third, 2.35],
  ["W3h", W3.h, K.third, K.remember, 2.35],
  ["W3o", W3.o, K.third, K.remember, 2.35],
  ["W4h", W4.h, K.remember - 0.1, K.question, 2.35],
  ...W4.others.map((o, i) => [`W4x${i}`, o.a, K.remember - 0.1, K.question, 2.35] as [string, SouthpawActor, number, number, number]),
  ["W5h", W5.h, K.question, K.open, 2.35],
  ["W7h", W7.h, K.tryIt - 0.1, END_SECONDS, 2.35],
  ["W7o", W7.o, K.tryIt - 0.1, END_SECONDS, 2.35],
];
export const PAIRS: [string, SouthpawActor, SouthpawActor, number, number, number?][] = [
  ["W0", W0.h, W0.o, 0, K.first],
  ["W1", W1.h, W1.o, K.first, K.second],
  ["W2", W2.h, W2.o, K.second, K.third],
  ["W3", W3.h, W3.o, K.third, K.remember],
  ["W7", W7.h, W7.o, K.tryIt - 0.1, END_SECONDS],
  ...W4.others.map((o, i) => [`W4x${i}`, W4.h, o.a, K.remember - 0.1, K.question, 0.9] as [string, SouthpawActor, SouthpawActor, number, number, number]),
];
