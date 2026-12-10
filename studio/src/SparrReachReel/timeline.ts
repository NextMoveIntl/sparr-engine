import { STANCE } from "../SparrFiveReel/actor";
import { ReachActor } from "./heels";

/**
 * SparrReachReel — «خصمك إيديه أطول منك؟». Lomachenko vs Walters, 2016.
 * Every actor is authored in REAL seconds against the VO (faster-whisper large-v3
 * onsets on the Mazen take, 79.7 s, corrected to the silence ends in build/sil.txt).
 *
 * World: ring centred on the origin. The hero (Lomachenko, southpaw: drawn mirrored)
 * stands on +x facing -x; Walters (tall, ×1.1) on -x facing +x. Camera az 0 = on +z,
 * so in profile Lomachenko is screen-right and Walters screen-left, every scene.
 *
 * The reel loops: the tail shows the hook world at (t - END), so the last frame
 * flows into frame 0.
 */

export const FPS = 30;
export const END_SECONDS = 80.4;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const HF = -PI / 2; // hero faces -x
export const OF = PI / 2; // Walters faces +x

/** Walters is drawn 10% larger: longer arms, taller */
export const TALL = 1.1;

export type WorldId = "W0" | "W1" | "W2" | "W3" | "W4" | "W5" | "W6" | "W7" | "W8" | "W9" | "W10" | "W11" | "W12" | "W13" | "TAIL";
export const CUTS: [number, WorldId][] = [
  [0, "W0"],
  [6.1, "W1"],
  [14.05, "W2"],
  [18.7, "W3"],
  [21.1, "W4"],
  [28.95, "W5"],
  [35.2, "W6"],
  [42.8, "W7"],
  [47.65, "W8"],
  [53.4, "W9"],
  [57.4, "W10"],
  [63.95, "W11"],
  [67.75, "W12"],
  [73.4, "W13"],
  [79.65, "TAIL"],
];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "W0";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};
export const worldClock = (w: WorldId, t: number) => (w === "TAIL" ? t - END_SECONDS : t);

const pair = (hx: number, ox: number, z = 0) => {
  const h = new ReachActor(hx, z, HF, STANCE.neutral);
  const o = new ReachActor(ox, z, OF, STANCE.neutral);
  o.phase = 1.4;
  return { h, o };
};

/* --------------------------------------------- W0 · the hook (0–6.1) -- */
// top-down: his reach and yours drawn on the canvas. He jabs on «أطول», yours falls short.
// «ما بفوز لأنه إيديه أطول»: you stand outside it and his jabs die in the air.
// «بفوز لأنك واقف قدامه»: you step in, flat, and stand there. Now they land.
export const W0 = pair(0.9, -0.9);
{
  const { h, o } = W0;
  o.punch(0.72, "jab", 1.3);
  h.punch(1.05, "jab", 0.9);
  o.punch(2.3, "jab", 1.3);
  o.punch(3.05, "jab", 1.3);
  h.shuffle(4.05, [-1, 0], 0.4, 0.42);
  h.bounce.go(4.0, 4.3, 0);
  h.sway.go(4.2, 4.6, 0.2);
  o.punch(4.85, "jab", 1.3);
  h.push(5.04, 1, 0, 0.12, 0.5);
  o.punch(5.3, "cross", 1.25);
  h.push(5.5, 1, 0.2, 0.16, 0.6);
  h.sway.go(5.8, 6.1, 1);
}
/** the reach capsules, metres from the anchor toward the other man */
export const REACH = { his: 1.5, yours: 1.05 };

/* --------------------------------------- W1 · 2016, the matchup (6.1–14.05) -- */
export const W1 = pair(0.85, -0.85);
{
  const { h, o } = W1;
  h.heels.go(6.0, 6.2, 0.6);
  h.bounce.go(6.0, 6.2, 0.016);
  // «٢١ ضربة قاضية»: two heavy shots into the air
  o.punch(10.42, "cross", 1.3);
  o.punch(10.95, "hook", 1.2);
  // «وإيديه أطول»: both jabs out together and HELD so the arms can be compared
  h.bounce.go(11.6, 11.9, 0);
  h.punch(12.2, "jab", 1.0, 3.2);
  o.punch(12.2, "jab", 1.3, 3.2);
  h.bounce.go(13.5, 13.8, 0.016);
}

/* ------------------------------------ W2 · how do you beat him (14.05–18.7) -- */
// behind Lomachenko's shoulder: the long jab keeps arriving at the lens
export const W2 = pair(0.75, -0.75);
{
  const { h, o } = W2;
  h.heels.go(14.0, 14.2, 0.4);
  for (const [t, k] of [
    [14.55, "jab"],
    [15.15, "jab"],
    [15.42, "cross"],
    [16.2, "jab"],
    [16.85, "jab"],
    [17.08, "cross"],
    [17.6, "hook"],
  ] as [number, "jab"][]) {
    o.punch(t, k, 1.3);
  }
  h.slip(15.3, 0.7, 0.1);
  h.slip(16.35, -0.6, 0.09);
  h.push(17.3, 1, 0, 0.1, 0.5);
}

/* ----------------------------------- W3 · three mistakes (18.7–21.1) -- */
export const W3 = pair(0.85, -0.85);
{
  const { h, o } = W3;
  h.heels.go(18.6, 18.8, 0.6);
  h.bounce.go(18.6, 18.8, 0.02);
  h.punch(19.0, "jab");
  h.slip(19.35, 0.7, 0.1);
  h.shuffle(19.6, [0.2, 1], 0.24, 0.3);
  h.turnToward(19.95, 0.3, o.pos());
  h.punch(20.35, "jab");
  h.punch(20.55, "cross");
}

/* ---------------------------------------- W4 · mistake 1: heels (21.1–28.95) -- */
export const W4 = pair(0.62, -0.62);
export const M1 = { heelsUp: 24.8, late: 23.78, miss: 27.55 };
{
  const { h, o } = W4;
  h.heels.go(21.0, 21.1, 0);
  h.bounce.go(21.0, 21.1, 0);
  h.alive.go(21.0, 21.1, 0.6);
  // «هيك حركتك بتصير أبطأ»: he sees it coming, his first step is late
  o.punch(23.55, "jab", 1.25);
  h.push(M1.late, 1, 0, 0.12, 0.5);
  h.shuffle(23.95, [1, 0], 0.18, 0.62);
  o.shuffle(24.0, [1, 0], 0.18, 0.4);
  o.punch(24.3, "cross", 1.25);
  h.push(24.5, 1, 0.2, 0.15, 0.6);
  // «خليك على مقدمة رجليك»: up on the balls of the feet, light
  h.heels.go(M1.heelsUp, M1.heelsUp + 0.5, 1);
  h.alive.go(24.8, 25.2, 1);
  h.bounce.go(25.1, 25.5, 0.024);
  // «وكون جاهز تتحرك بأي لحظة»: the same jab, and he's already gone
  o.shuffle(26.6, [1, 0], 0.2, 0.36);
  o.punch(27.3, "jab", 1.3);
  h.shuffle(27.26, [1, 0], 0.32, 0.26);
  h.shuffle(27.95, [-1, 0], 0.3, 0.26);
  h.punch(28.2, "jab", 1.05);
  h.punch(28.42, "cross", 1.1);
  o.push(28.42, -1, 0, 0.1, 0.5);
  o.push(28.66, -1, 0, 0.12, 0.5);
}

/* --------------------------------- W5 · mistake 2: staying in front (28.95–35.2) -- */
export const W5 = pair(0.75, -0.62);
export const M2 = { line0: 29.7, counter: 30.62, step: 32.0, miss: 32.58, eyes: 33.72 };
{
  const { h, o } = W5;
  h.heels.go(28.9, 29.0, 0.7);
  h.bounce.go(28.9, 29.0, 0.012);
  // «تضل قدامه بعد الكومبو»: one-two, then he stays on the line and eats the hook
  h.shuffle(29.55, [-1, 0], 0.14, 0.3);
  h.punch(29.92, "jab");
  h.punch(30.14, "cross");
  o.push(30.32, -1, 0, 0.06, 0.4);
  o.punch(30.44, "hook", 1.2);
  h.push(M2.counter, 1, 0.3, 0.16, 0.6);
  // «اضرب»
  h.punch(31.42, "jab");
  h.punch(31.64, "cross");
  o.push(31.82, -1, 0, 0.08, 0.45);
  // «اطلع عن خط الضرب بزاوية»: off the line to the outside, and turn back to him
  h.shuffle(M2.step, [0.35, 1], 0.5, 0.34);
  h.turnToward(32.4, 0.32, o.pos());
  o.punch(32.38, "cross", 1.3);
  // «وخلي عينك عليه»: he's facing Walters; Walters is still turning to find him
  o.turnToward(33.9, 0.5, h.pos());
  h.punch(34.25, "jab");
  h.punch(34.47, "cross");
  o.push(34.64, -0.8, -0.6, 0.12, 0.5);
}

/* ----------------------------------- W6 · mistake 3: a still head (35.2–42.8) -- */
export const W6 = pair(0.6, -0.62);
export const M3 = { still: 35.3, hit: 37.68, slip: 38.95, miss: 39.1, hunt: 40.2 };
{
  const { h, o } = W6;
  h.heels.go(35.1, 35.2, 0.7);
  h.sway.go(35.1, 35.2, 0);
  h.alive.go(35.1, 35.2, 0.5);
  // «حتى وإنت قدامه»: the jab finds the head that never moved
  o.punch(37.5, "jab", 1.25);
  h.push(M3.hit, 1, 0, 0.13, 0.55);
  // «حرك راسك عن خط الضربة»
  o.punch(38.9, "jab", 1.25);
  h.slip(M3.slip, 1, 0.12);
  h.headOff.go(38.95, 39.2, 0.06);
  // «لا تخليه يعرف وين يوجه ضربته الجاية»: the head never settles
  h.sway.go(40.0, 40.3, 1.4);
  h.alive.go(40.0, 40.3, 1);
  h.headOff.go(40.2, 40.45, -0.07);
  h.headOff.go(40.7, 40.95, 0.07);
  h.headOff.go(41.15, 41.35, -0.05);
  h.headOff.go(41.6, 41.85, 0.08);
  h.headOff.go(42.1, 42.4, 0);
  o.punch(40.85, "jab", 1.25);
  h.slip(40.88, 1, 0.08);
  o.punch(41.45, "cross", 1.25);
  h.slip(41.5, -1, 0.1);
  h.punch(42.1, "cross", 1.1);
  o.push(42.3, -1, 0, 0.12, 0.5);
}

/* ------------------------------------ W7 · Walters hunting (42.8–47.65) -- */
// top-down: Lomachenko circles at the edge of the reach, Walters keeps turning a beat late
export const W7 = { h: new ReachActor(1.35, 0, HF, STANCE.neutral), o: new ReachActor(0, 0, OF, STANCE.neutral) };
export const W7_MOVES = [43.2, 44.0, 44.8, 45.6, 46.4, 47.1];
{
  const { h, o } = W7;
  o.phase = 1.4;
  h.heels.go(42.7, 42.8, 0.8);
  h.bounce.go(42.7, 42.8, 0.02);
  W7_MOVES.forEach((t0, i) => {
    // a step around him (counter-clockwise from above), then square up again
    const [x, z] = h.pos();
    const a = Math.atan2(z, x) + 0.46;
    const R = 1.35;
    const tx = Math.cos(a) * R - x;
    const tz = Math.sin(a) * R - z;
    h.shuffle(t0, [tx, tz], Math.hypot(tx, tz), 0.32);
    h.turnToward(t0 + 0.3, 0.26, [0, 0]);
    // he turns after him, late
    o.turnToward(t0 + 0.42, 0.34, h.pos());
    if (i === 1 || i === 3 || i === 4) o.punch(t0 + 0.22, i === 3 ? "cross" : "jab", 1.3);
  });
}

/* --------------------------------------- W8 · the numbers (47.65–53.4) -- */
export const W8 = pair(0.6, -0.62);
{
  const { h, o } = W8;
  h.heels.go(47.6, 47.7, 0.8);
  h.bounce.go(47.6, 47.7, 0.018);
  const land = (t: number, k: "jab" | "cross" | "hook" | "upper", m = 0.1) => {
    h.punch(t, k, 1.05);
    o.push(t + 0.19, -1, k === "hook" ? 0.4 : 0, m, 0.45);
  };
  land(48.05, "jab");
  land(48.27, "cross", 0.13);
  o.punch(48.85, "jab", 1.25);
  h.slip(48.9, 1, 0.1);
  land(49.2, "cross", 0.12);
  land(49.45, "hook", 0.14);
  h.shuffle(49.8, [0.3, 1], 0.3, 0.3);
  h.turnToward(50.1, 0.25, o.pos());
  land(50.4, "jab");
  land(50.6, "cross", 0.14);
  land(50.85, "upper", 0.12);
  // «والترز؟ ثمان وعشرين بس»: he throws, mostly air
  o.punch(51.3, "jab", 1.25);
  h.slip(51.35, -1, 0.1);
  o.punch(51.85, "cross", 1.25);
  h.push(52.02, 1, 0, 0.07, 0.4);
  o.punch(52.5, "jab", 1.25);
  h.slip(52.5, 1, 0.1);
  land(52.9, "cross", 0.15);
}

/* ------------------------------------ W9 · after round seven (53.4–57.4) -- */
export const W9 = pair(0.7, -0.7);
export const BELL1 = 53.6;
export const BELL2 = 56.75;
{
  const { h, o } = W9;
  h.heels.go(53.3, 53.4, 0.6);
  // the bell: both back off
  h.shuffle(53.9, [1, 0], 0.3, 0.4);
  o.shuffle(53.95, [-1, 0], 0.25, 0.4);
  // Walters turns to his corner and walks
  o.pivot(54.5, 0.55, PI * 0.78);
  o.shuffle(55.0, [-1, -0.9], 0.34, 0.45);
  o.shuffle(55.5, [-1, -0.9], 0.34, 0.45);
  o.guardUp.go(55.4, 56.0, -0.42);
  o.alive.go(55.4, 56.0, 0);
  o.bounce.go(55.0, 55.2, 0);
  o.crouch.go(55.6, 56.4, 0.12);
  o.lean.go(56.0, 56.8, 0.18);
  // Lomachenko stays in his stance in the middle
  h.bounce.go(54.4, 54.8, 0.008);
  h.guardUp.go(56.6, 57.2, -0.12);
}

/* ------------------------------------------ W10 · the bag (57.4–63.95) -- */
export const W10 = { h: new ReachActor(0.62, 0, HF, STANCE.neutral) };
/** the bag hangs in front of him; every punch that reaches it is a hit */
export const BAG = { x: -0.32, z: 0, top: 2.35, len: 1.2, r: 0.2 };
export const BAG_HITS: { t: number; k: number }[] = [];
{
  const { h } = W10;
  h.heels.go(57.3, 57.4, 0.6);
  h.bounce.go(57.3, 57.4, 0.016);
  const hit = (t: number, k: "jab" | "cross" | "hook" | "upper", f = 1) => {
    h.punch(t, k, 1.0);
    BAG_HITS.push({ t: t + 0.18, k: f });
  };
  hit(57.55, "jab", 0.6);
  hit(57.78, "cross");
  hit(58.3, "jab", 0.6);
  hit(58.52, "cross");
  hit(58.85, "hook", 0.9);
  hit(59.65, "jab", 0.6);
  hit(59.88, "cross");
  hit(60.55, "cross", 1.2);
  // «الكيس ما إله إيدين طوال… وما بيرد عليك»: he waits for something to come back. Nothing does.
  hit(61.4, "jab", 0.5);
  h.guardUp.go(62.5, 62.9, 0.02);
  h.bounce.go(62.6, 63.0, 0.004);
  h.heels.go(62.8, 63.2, 0.3);
}

/* ---------------------------------------- W11 · sparring (63.95–67.75) -- */
export const W11 = pair(0.72, -0.75);
export const SPAR = { feet: 64.62, head: 65.45, angle: 66.42 };
{
  const { h, o } = W11;
  h.heels.go(63.9, 64.0, 1);
  h.bounce.go(63.9, 64.0, 0.024);
  // feet: the jab arrives, he's already out of range
  o.punch(64.55, "jab", 1.3);
  h.shuffle(64.52, [1, 0], 0.28, 0.26);
  h.shuffle(65.0, [-1, 0], 0.26, 0.26);
  // head: off the line, and it misses
  o.punch(65.4, "jab", 1.3);
  h.slip(SPAR.head, 1, 0.12);
  h.punch(65.75, "jab");
  h.punch(65.95, "cross");
  o.push(66.13, -1, 0, 0.12, 0.5);
  // angle: off the line, turn, and land
  h.shuffle(66.22, [0.35, 1], 0.42, 0.3);
  h.turnToward(66.55, 0.28, o.pos());
  o.punch(66.4, "cross", 1.3);
  h.punch(66.98, "hook");
  o.push(67.16, -0.6, -0.8, 0.14, 0.55);
}

/* ------------------------------------ W13 · tall or short (73.4–79.65) -- */
// the same two, square to each other in profile, trading easy jabs
export const W13 = pair(0.72, -0.78);
{
  const { h, o } = W13;
  h.heels.go(73.3, 73.4, 0.7);
  h.bounce.go(73.3, 73.4, 0.016);
  o.punch(74.3, "jab", 1.25);
  h.slip(74.32, 1, 0.1);
  h.punch(74.9, "jab");
  o.punch(75.9, "jab", 1.25);
  h.shuffle(75.88, [1, 0], 0.24, 0.26);
  h.shuffle(76.4, [-1, 0], 0.24, 0.26);
  h.punch(77.0, "jab");
  h.punch(77.22, "cross");
  o.punch(78.1, "jab", 1.25);
  h.slip(78.12, -1, 0.1);
}

/* ------------------------------------------------- bounds -- */
export const BOUNDED: [string, ReachActor, number, number, number][] = [
  ["W0h", W0.h, -1, 6.1, 2.35],
  ["W0o", W0.o, -1, 6.1, 2.35],
  ["W1h", W1.h, 6.1, 14.05, 2.35],
  ["W1o", W1.o, 6.1, 14.05, 2.35],
  ["W4h", W4.h, 21.1, 28.95, 2.35],
  ["W4o", W4.o, 21.1, 28.95, 2.35],
  ["W5h", W5.h, 28.95, 35.2, 2.35],
  ["W5o", W5.o, 28.95, 35.2, 2.35],
  ["W7h", W7.h, 42.8, 47.65, 2.35],
  ["W8h", W8.h, 47.65, 53.4, 2.35],
  ["W8o", W8.o, 47.65, 53.4, 2.35],
  ["W9o", W9.o, 53.4, 57.4, 2.35],
  ["W11h", W11.h, 63.95, 67.75, 2.35],
  ["W11o", W11.o, 63.95, 67.75, 2.35],
  ["W13h", W13.h, 73.4, 79.7, 2.35],
];
export const PAIRS: [string, ReachActor, ReachActor, number, number][] = [
  ["W0", W0.h, W0.o, 0, 6.1],
  ["W4", W4.h, W4.o, 21.1, 28.95],
  ["W5", W5.h, W5.o, 28.95, 35.2],
  ["W6", W6.h, W6.o, 35.2, 42.8],
  ["W7", W7.h, W7.o, 42.8, 47.65],
  ["W8", W8.h, W8.o, 47.65, 53.4],
  ["W11", W11.h, W11.o, 63.95, 67.75],
  ["W13", W13.h, W13.o, 73.4, 79.7],
];
