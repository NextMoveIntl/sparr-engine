import { STANCE } from "../SparrFiveReel/actor";
import { PressActor } from "../SparrPressReel/actor";
import { CHUNKS } from "./captions";
import type { FrameState } from "./guard";

/**
 * SparrGuardReel — «بالخوذة... ولا بدون؟» (with the headguard, or without). Every second below is a
 * word's onset in aligned.json, read through `K`; the rest is an offset from one of them.
 *
 * THE DEVICE: the frame is the headguard. While it is on, its padding closes the edges of the
 * picture and shots come out of the part you cannot see. When a hard one lands the whole picture
 * swings, padding or no padding.
 */
export const FPS = 30;
const W = CHUNKS.flatMap((c) => c.words.map((w) => w.t));
const at = (i: number) => W[i];
export const WORDS = W.length;

export const K = {
  with0: at(0), or0: at(1), without0: at(2),
  one: at(3), doesnt: at(4), unless: at(7), on: at(9), head0: at(10),
  second: at(11), takesOff: at(12), tells: at(13), cant: at(14), see: at(15), inIt: at(16),
  both: at(17), right: at(19),
  but: at(20), guard1: at(23), not1: at(24), do1: at(25), nobody: at(26), says: at(29), three: at(30), things: at(31),
  first: at(32), face: at(33), guard2: at(34), protects: at(35), cut: at(37), bruise: at(38), andFrom: at(39), headOf: at(40), when: at(42), knocks: at(43),
  round: at(45), hard1: at(46), orFight: at(47), near: at(49), wear: at(50),
  send: at(51), video: at(52), partner: at(53), who: at(54), argues: at(57),
  secondly: at(59), power: at(60), powerOf: at(61), youWear: at(62), youSay: at(63), now: at(65), more: at(67), eat: at(68), hook: at(69), onIt: at(70),
  yourFace: at(71), notCut: at(73), butHead: at(74), headWent: at(75), turned: at(76), withIt: at(77),
  guard3: at(79), wont: at(80), hit3: at(82), strong3: at(83), light3: at(84),
  level: at(85), agreed: at(87), onIt2: at(88), stays: at(89), same1: at(90), same2: at(91),
  third: at(92), eye: at(93), edge: at(94), closes: at(96), side1: at(99), andHook: at(100), where: at(102), comes: at(103), from2: at(104), side2: at(105),
  ifLoose: at(106), loose: at(107), slides: at(108), overEye: at(110), arrives: at(111), before: at(113), seeIt: at(115),
  beforeRound: at(116), tighten: at(118), shake: at(119), yourHead: at(120), rightW: at(121), leftW: at(122), moved: at(123), notYours: at(125), size: at(126),
  even: at(127), rules: at(130), didnt: at(131), agree0: at(132),
  year13: at(133), y2000: at(134), y13: at(135), removed: at(136), men: at(138),
  y26: at(142), y26b: at(144), vote: at(146), bringBack: at(147), andNot: at(148), returned: at(149),
  research: at(150), study: at(151), nine: at(153), thirty: at(154), studies: at(155),
  fromCuts: at(156), cuts2: at(157), protects2: at(158), well: at(159),
  fromHit: at(160), hit4: at(161), strong4: at(162), still: at(163), notSure: at(164), sure: at(165),
  whoWears: at(166), notScared: at(169), whoTakes: at(170), notBetter: at(173),
  butIf: at(174), ifOff: at(176), round2: at(177), light4: at(178), only: at(179),
  guard4: at(180), onHead: at(181), yourHead2: at(182), butPower: at(183), powerW: at(184), inHand: at(186), partner2: at(187),
  soSay: at(188), before2: at(189), onW: at(190), sparr: at(191), levelW: at(192), written: at(193), inSession: at(194), beforeAny: at(195), light5: at(199), orW: at(200), hard5: at(201),
  get: at(202), sparr2: at(203), with9: at(204), or9: at(205), without9: at(206), agree9: at(207), firstW: at(208),
};
export const VO_END = K.firstW + 0.48;
export const END_SECONDS = 97.2;
export const DURATION = Math.round(END_SECONDS * FPS);

/* ------------------------------------------------------------------ cuts -- */
export type Id = "A" | "B" | "C" | "C2" | "D" | "E" | "F" | "F2" | "G" | "S" | "H" | "H2" | "I" | "J" | "J2" | "KL" | "L1" | "L2" | "M" | "M2" | "M3" | "M4" | "N" | "N2" | "O" | "Q" | "R" | "U" | "W";
const e = 0.06;
export const CUTS: [number, Id][] = [
  [-9, "A"], [K.one - e, "B"], [K.second - e, "C"], [K.tells - e, "C2"], [K.both - e, "D"], [K.but - e, "E"],
  [K.first - 0.08, "F"], [K.andFrom - e, "F2"], [K.round - 0.08, "G"], [K.send - 0.08, "S"],
  [K.secondly - 0.08, "H"], [K.yourFace - e, "H2"], [K.guard3 - e, "I"],
  [K.third - 0.08, "J"], [K.andHook - e, "J2"], [K.ifLoose - e, "KL"], [K.beforeRound - e, "L1"], [K.moved - e, "L2"],
  [K.even - 0.08, "M"], [K.year13 - e, "M2"], [K.y26 - e, "M3"], [K.research - e, "M4"], [K.fromCuts - e, "N"], [K.fromHit - e, "N2"],
  [K.whoWears - e, "O"], [K.butIf - e, "Q"], [K.guard4 - 0.08, "R"], [K.soSay - e, "U"], [K.with9 - e, "W"],
];
export const idAt = (t: number): { id: Id; a: number; b: number } => {
  let i = CUTS.length - 1;
  while (i > 0 && t < CUTS[i][0]) i--;
  return { id: CUTS[i][1], a: Math.max(0, CUTS[i][0]), b: CUTS[i + 1]?.[0] ?? END_SECONDS };
};
export const spanOf = (id: Id): [number, number] => {
  const i = CUTS.findIndex((c) => c[1] === id);
  return [Math.max(0, CUTS[i][0]), CUTS[i + 1]?.[0] ?? END_SECONDS];
};

/* ---------------------------------------------------- shots at the lens -- */
/** a shot thrown at you: `t` lands; `mag` how far it takes your head; `to` what it lands on */
export type Blow = { t: number; hand: "L" | "R"; kind: "hook" | "straight"; to: "guard" | "pad" | "head"; mag: number; slow?: number; bot?: number };
export const SOFT = 0.07;
export const HARD = 1;
export const BLOWS: Partial<Record<Id, Blow[]>> = {
  A: [
    { t: 0.32, hand: "L", kind: "hook", to: "guard", mag: 0.34 },
    { t: 0.98, hand: "R", kind: "straight", to: "guard", mag: 0.16 },
    { t: 1.92, hand: "L", kind: "hook", to: "guard", mag: 0.2 },
  ],
  C2: [
    { t: K.cant - 0.1, hand: "R", kind: "straight", to: "guard", mag: 0.14 },
    { t: K.inIt + 0.02, hand: "L", kind: "hook", to: "pad", mag: 0.4 },
  ],
  G: [
    { t: K.round + 0.22, hand: "R", kind: "straight", to: "guard", mag: 0.24 },
    { t: K.hard1 + 0.2, hand: "L", kind: "hook", to: "guard", mag: 0.42 },
    { t: K.orFight + 0.12, hand: "R", kind: "straight", to: "guard", mag: 0.26 },
    { t: K.near + 0.12, hand: "L", kind: "hook", to: "guard", mag: 0.42 },
  ],
  H: [
    { t: K.power + 0.12, hand: "R", kind: "straight", to: "guard", mag: SOFT },
    { t: K.powerOf + 0.24, hand: "L", kind: "hook", to: "guard", mag: SOFT },
    { t: K.hook + 0.12, hand: "L", kind: "hook", to: "pad", mag: HARD },
  ],
  I: [
    { t: K.strong3 + 0.06, hand: "L", kind: "hook", to: "pad", mag: HARD * 0.9 },
    { t: K.onIt2 + 0.08, hand: "L", kind: "hook", to: "pad", mag: SOFT, slow: 1.3 },
    { t: K.same1 + 0.12, hand: "L", kind: "hook", to: "pad", mag: SOFT, slow: 1.3 },
  ],
  J2: [
    { t: K.where - 0.08, hand: "R", kind: "straight", to: "guard", mag: 0.1 },
    { t: K.side2 + 0.02, hand: "L", kind: "hook", to: "pad", mag: 0.5 },
  ],
  KL: [{ t: K.before + 0.02, hand: "L", kind: "hook", to: "pad", mag: 0.62 }],
  N2: [{ t: K.strong4 + 0.08, hand: "L", kind: "hook", to: "pad", mag: HARD }],
  Q: [
    { t: K.round2 + 0.2, hand: "R", kind: "straight", to: "guard", mag: SOFT, slow: 1.3 },
    { t: K.light4 + 0.16, hand: "L", kind: "hook", to: "guard", mag: SOFT, slow: 1.3 },
    { t: K.only + 0.18, hand: "R", kind: "straight", to: "guard", mag: SOFT, slow: 1.3 },
  ],
  W: [
    { t: K.with9 + 0.42, hand: "L", kind: "hook", to: "guard", mag: SOFT, slow: 1.25 },
    { t: K.without9 + 0.52, hand: "L", kind: "hook", to: "guard", mag: SOFT, slow: 1.25 },
  ],
};
/** what one of them does to your head, 0..1..0 with a little swing back */
export const swing = (dt: number, mag: number) => {
  if (dt < 0 || dt > 2.4) return 0;
  const tau = 0.16 + 0.3 * mag;
  return mag * (1 - Math.exp(-dt / 0.035)) * Math.exp(-dt / tau) * Math.cos(Math.min(dt * 4.2, 5));
};
export const headSwing = (id: Id, t: number) => {
  let yaw = 0;
  let shake = 0;
  for (const b of BLOWS[id] ?? []) {
    const s = swing(t - b.t, b.mag);
    yaw += (b.hand === "L" ? 1 : -1) * s * (b.kind === "hook" ? 1 : 0.25);
    const d = t - b.t;
    if (d >= 0 && d < 0.4) shake += b.mag * Math.exp(-d / 0.09);
  }
  return { yaw, shake };
};

/* ------------------------------------------- the padding round the lens -- */
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ss = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const pull = (t: number, a: number, d = 0.46) => {
  const u = clamp01((t - a) / d);
  return u * u * (1.6 - 0.6 * u); // a tug, then it goes
};
/** yes and no: the head shaken to test the fit, radians */
export const shakeYaw = (t: number) => {
  const r = -0.42 * ss(K.rightW - 0.2, K.rightW + 0.08, t);
  const l = 0.84 * ss(K.leftW - 0.12, K.leftW + 0.18, t);
  const b = -0.42 * ss(K.leftW + 0.34, K.leftW + 0.6, t);
  return r + l + b;
};
export const PADS_OFF: Partial<Record<Id, number>> = { A: K.without0 - 0.12, Q: K.ifOff - 0.02, W: K.without9 - 0.16 };
export const PADS_ON: Partial<Record<Id, number>> = { G: K.wear - 0.02, H: K.youWear - 0.02 };
export const frameState = (id: Id, t: number): FrameState => {
  const h = headSwing(id, t);
  const h0 = headSwing(id, t - 0.05);
  const s: FrameState = { on: 1, slide: 0, close: 0, lagX: (h0.yaw - h.yaw) * 0.25 + Math.sin(t * 1.7) * 0.006, lagY: Math.sin(t * 2.1) * 0.004, roll: (h.yaw - h0.yaw) * 0.12 };
  const off = PADS_OFF[id];
  if (off !== undefined) s.on = 1 - pull(t, off);
  const on = PADS_ON[id];
  if (on !== undefined) {
    s.on = ss(on - 0.12, on + 0.24, t);
    s.lagY -= 0.03 * Math.exp(-Math.pow((t - on - 0.27) / 0.07, 2));
  }
  if (id === "C2") s.close = 0.75;
  if (id === "J2") s.close = 0.55 + 0.45 * ss(K.where - 0.2, K.from2, t);
  if (id === "KL") {
    const w = ss(K.loose - 0.05, K.loose + 0.3, t);
    s.slide = 0.12 * w * Math.sin((t - K.loose) * 5) + 0.92 * ss(K.slides, K.overEye + 0.1, t);
    s.roll -= 0.1 * ss(K.slides, K.overEye, t);
  }
  if (id === "L1") {
    const p = ss(K.tighten - 0.02, K.tighten + 0.3, t);
    s.slide = 0.55 * (1 - p);
    s.roll = -0.08 * (1 - p);
    s.close = 0.14 * p + 0.22 * Math.exp(-Math.pow((t - K.tighten - 0.3) / 0.09, 2)) + 0.16 * Math.exp(-Math.pow((t - K.tighten - 0.02) / 0.06, 2));
  }
  return s;
};

/* -------------------------------------------------------------- the men -- */
const PF = -Math.PI / 2;
const AF = Math.PI / 2;
export type Pair = { p: PressActor; a: PressActor };
const live = (x: PressActor, b = 0.012) => {
  x.bounce.go(-3, -2.9, b);
  x.heels.go(-3, -2.9, 0.5);
  x.sway.go(-3, -2.9, 0.8);
};
/** `p` the bone man on +x, `a` the steel man on −x, `gap` metres apart */
export const pair = (gap = 1.08, z = 0): Pair => {
  const p = new PressActor(gap / 2, z, PF, STANCE.neutral);
  const a = new PressActor(-gap / 2, z, AF, STANCE.neutral);
  a.phase = 1.4;
  live(p);
  live(a);
  return { p, a };
};
/** the partner in front of the lens: he faces +z */
export const facing = (z = -0.62): PressActor => {
  const a = new PressActor(0, z, 0, STANCE.neutral);
  a.phase = 0.7;
  live(a, 0.012);
  return a;
};
type PK = "jab" | "cross" | "hook";
/** every glove that lands in the third-person worlds, for the sound */
export type Hit = { t: number; kind: string; mag: number; pan: number };
export const HITS: Hit[] = [];
const land = (from: PressActor, to: PressActor, t: number, k: PK, mag: number, parry = false) => {
  from.punch(t - 0.19, k, mag > 0.1 ? 1.12 : 0.92);
  if (parry) to.parry(t - 0.12, "R", 1);
  else {
    const d = Math.sign(to.cx - from.cx) || 1;
    to.push(t, d, 0, mag, 0.5 + mag * 2);
  }
  HITS.push({ t, kind: parry ? "parry" : k, mag, pan: Math.sign(to.cx) * 0.2 });
};

export const D = pair(1.1);
export const DD = { touch: K.right + 0.06 };
{
  land(D.a, D.p, K.both + 0.3, "jab", 0.05, true);
  land(D.p, D.a, K.both + 0.68, "jab", 0.05);
}
export const S = pair(1.34);

/** the round that is boxed all the way through the proof */
export const M = pair(1.08);
{
  const { p, a } = M;
  const seq: [number, "p" | "a", PK, number][] = [];
  let t = K.even + 0.16;
  const kinds: [PK, number][] = [["jab", 0.05], ["jab", 0.06], ["cross", 0.12], ["jab", 0.05], ["hook", 0.1], ["jab", 0.05], ["cross", 0.11]];
  let i = 0;
  while (t < K.fromCuts - 0.2) {
    const [k, m] = kinds[i % kinds.length];
    seq.push([t, Math.floor(i / 2) % 2 ? "p" : "a", k, m]);
    t += [0.34, 0.62, 0.44, 0.7][i % 4];
    i++;
  }
  seq.forEach(([q, w, k, m], j) => land(w === "p" ? p : a, w === "p" ? a : p, q, k, m, j % 3 === 0 && k === "jab"));
}
/** a man alone, for the close work; his feet are out of the frame */
export const solo = (x: number, z: number, f: number, ph = 0): PressActor => {
  const m = new PressActor(x, z, f, STANCE.neutral);
  m.phase = ph;
  live(m, 0.008);
  return m;
};

/* ------------------------------------------------- the moments, by name -- */
export const DB = { tap: K.head0 + 0.06, jab: K.doesnt + 0.1 };
export const DC = { up: K.takesOff - 0.06, off: K.takesOff + 0.3, down: K.tells - 0.12 };
export const DE = { dark: K.but - e, hit: K.do1 + 0.04, tracker: K.three - 0.04 };
export const DF = { on: K.protects + 0.02, off: K.cut + 0.5, knock: K.knocks + 0.1 };
export const DS = { shake: [K.who - 0.02, K.argues + 0.05], tap: K.argues + 0.42 };
export const DH = { wave: [K.now, K.more + 0.42], slowLand: K.notCut - 0.02, slowFrom: K.yourFace - e };
export const DL2 = { r: K.moved + 0.18, l: K.moved + 0.56, r2: K.notYours - 0.02 };
export const DM = { lift: K.removed - 0.04, down: K.y26b - 0.15, stop: K.bringBack - 0.05, up: K.andNot - 0.02, from39: K.nine - 0.06, to39: K.studies + 0.1 };
export const DN = { on: K.cuts2 + 0.3, off: K.protects2 + 0.1, tick: K.well - 0.04, q: K.still - 0.02 };
export const DR = { go: K.butPower + 0.1, land: K.partner2 + 0.18 };
export const DU = { touch: K.before2 - 0.02, mark: K.sparr, plate: K.levelW - 0.2, light: K.light5, hard: K.hard5, out: K.get - 0.12, store: K.get, last: K.with9 - e };
export const DW = { touch: K.firstW - 0.02, end: VO_END + 0.1 };
export const TRACK = { from: K.three - 0.04, to: K.even - 0.12 };
export const POINTS = [
  { at: K.first, title: "وجهك" },
  { at: K.secondly, title: "قوّة الضربة" },
  { at: K.third, title: "عينك" },
];
HITS.push(
  { t: DB.jab + 0.19, kind: "air", mag: 0.05, pan: 0 },
  { t: DB.tap, kind: "pat", mag: 0.06, pan: 0 },
  { t: DD.touch, kind: "touch", mag: 0.03, pan: 0 },
  { t: DE.hit, kind: "cross", mag: 0.2, pan: 0.1 },
  { t: DF.on, kind: "scrape", mag: 0.08, pan: 0.1 },
  { t: DF.knock, kind: "knock", mag: 0.1, pan: 0 },
  { t: DS.tap, kind: "pat", mag: 0.06, pan: 0.2 },
  { t: DH.slowLand, kind: "slow", mag: 0.3, pan: 0 },
  { t: DN.on, kind: "scrape", mag: 0.08, pan: -0.1 },
  { t: DR.land, kind: "touch", mag: 0.04, pan: 0 },
  { t: DU.touch, kind: "touch", mag: 0.04, pan: 0 },
  { t: DW.touch, kind: "touch", mag: 0.05, pan: 0 },
);
export const COVER_T = 0.24;
