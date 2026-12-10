import { Actor, STANCE } from "./actor";

/**
 * SparrFiveReel — «خمس أخطاء». Every actor is authored in REAL seconds against
 * the VO (faster-whisper large-v3 word onsets on the Mazen take, 61.8 s).
 * World: ring centred on the origin, the hero faces -x, the camera's az 0 is +z.
 *
 * The reel loops: the last 1.3 s show the hook world at (t - DURATION), so the
 * final frame flows into frame 0. Nothing in W0 happens before t = 0.
 */

export const FPS = 30;
export const VO_SECONDS = 61.81;
export const END_SECONDS = 62.9;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
const HF = -PI / 2; // hero faces -x
const OF = PI / 2; // opponent faces +x

/* ----------------------------------------------------- world boundaries -- */

export type WorldId = "W0" | "W1" | "W2" | "W3" | "W4" | "W5" | "W7a" | "W7b" | "W7c" | "W7d" | "W8" | "W9" | "TAIL";
export const CUTS: [number, WorldId][] = [
  [0, "W0"],
  [6.58, "W1"],
  [11.3, "W2"],
  [15.26, "W3"],
  [19.62, "W4"],
  [25.18, "W5"], // W5 runs through the expansion (39.9 – 42.98) in one take
  [42.98, "W7a"],
  [44.48, "W7b"],
  [46.38, "W7c"],
  [47.74, "W7d"],
  [51.0, "W8"],
  [57.2, "W9"],
  [61.62, "TAIL"],
];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "W0";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};
/** the clock a world is evaluated on (the tail replays the hook's lead-in) */
export const worldClock = (w: WorldId, t: number) => (w === "TAIL" ? t - END_SECONDS : t);

/* ---------------------------------------------------- W0 · hook (0–6.58) -- */
// he throws at the lens on «خمس», a full combination under «بتأخر تطورك», then settles for «وآخر واحد»
export const H0 = new Actor(0.45, 0, HF, STANCE.neutral);
H0.bounce.go(-3, -2.9, 0.012);
H0.punch(0.1, "jab", 1.05);
H0.punch(0.4, "cross", 1.2);
H0.punch(1.0, "hook");
H0.punch(1.42, "cross");
H0.shuffle(1.7, [-1, 0], 0.22, 0.4);
H0.punch(1.98, "jab");
H0.punch(2.22, "cross", 1.1);
H0.punch(2.55, "hook", 1.05);
H0.shuffle(2.9, [1, 0], 0.22, 0.42);
H0.bounce.go(3.3, 3.8, 0.004);
H0.guardUp.go(3.4, 3.9, 0.02);

/* --------------------------------------------- W1 · no goal (6.58–11.3) -- */
// busy, sweaty, going nowhere: punches in every direction, the target on the floor never visited
export const H1 = new Actor(0.7, 0.4, HF, STANCE.neutral);
export const TARGET: [number, number] = [-1.4, -1.25];
H1.bounce.go(6.4, 6.6, 0.016);
H1.punch(6.85, "jab");
H1.punch(7.08, "cross");
H1.shuffle(7.25, [0, 1], 0.32, 0.36);
H1.punch(7.7, "hook");
H1.pivot(7.95, 0.4, 0.75);
H1.punch(8.4, "jab");
H1.shuffle(8.55, [-1, 0.5], 0.38, 0.38);
H1.punch(8.95, "cross");
H1.punch(9.2, "upper");
H1.pivot(9.45, 0.42, -1.25);
H1.shuffle(9.9, [0.8, -0.6], 0.4, 0.38);
H1.punch(10.25, "jab");
H1.punch(10.48, "cross");
H1.pivot(10.7, 0.4, 0.5);
H1.punch(11.05, "hook");

/* ------------------------------------- W2 · the same mistake (11.3–15.26) -- */
// three identical rounds: he jabs, his right hand falls, the hook comes over it
export const H2 = new Actor(0.6, 0, HF, STANCE.neutral);
export const O2 = new Actor(-0.62, 0, OF, STANCE.neutral);
O2.phase = 1.3;
export const LOOPS = [11.62, 12.86, 14.1];
for (const c of LOOPS) {
  H2.punch(c, "jab");
  H2.drop(c + 0.04, c + 0.7, "R", 0.3);
  O2.punch(c + 0.18, "hook", 1.1);
  H2.push(c + 0.34, 1, 0.25, 0.15, 0.6);
}

/* --------------------------- W3 · punches, no defence, no feet (15.26–19.62) -- */
export const H3 = new Actor(0.6, 0, HF, STANCE.neutral);
export const O3 = new Actor(-0.65, 0, OF, STANCE.neutral);
O3.phase = 2.1;
H3.guardUp.go(15.3, 15.7, -0.13);
H3.alive.go(15.3, 15.6, 0.4);
[
  [15.55, "jab"],
  [15.8, "cross"],
  [16.1, "hook"],
  [16.42, "cross"],
  [16.72, "jab"],
  [16.95, "cross"],
  [17.25, "upper"],
  [17.52, "hook"],
].forEach(([t, k]) => H3.punch(t as number, k as "jab"));
O3.guardUp.go(15.4, 15.7, 0.05);
O3.slip(16.08, 0.7, 0.12);
O3.slip(16.9, -0.7, 0.12);
O3.punch(17.78, "cross", 1.25);
H3.push(17.95, 1, 0, 0.24, 0.85);
O3.punch(18.3, "hook", 1.15);
H3.push(18.47, 1, 0.35, 0.18, 0.8);

/* ------------------------------------ W4 · rushing (19.62–25.18), timelapse -- */
// authored on its own clock τ: 3× speed until «وتستنى» (22.02), then real time
export const W4_K = 3;
export const W4_STOP = 22.02;
export const tau4 = (t: number) => (t < W4_STOP ? 19.62 + (t - 19.62) * W4_K : 19.62 + (W4_STOP - 19.62) * W4_K + (t - W4_STOP));
export const H4 = new Actor(0.35, 0, HF, STANCE.neutral);
{
  let tt = 19.8;
  const combos: ("jab" | "cross" | "hook" | "upper")[][] = [
    ["jab", "cross"],
    ["jab", "cross", "hook"],
    ["jab", "jab", "cross"],
    ["cross", "hook", "cross"],
    ["jab", "upper", "hook"],
    ["jab", "cross"],
  ];
  let dir = -1;
  for (let i = 0; i < 6; i++) {
    for (const k of combos[i % combos.length]) {
      H4.punch(tt, k);
      tt += 0.27;
    }
    H4.shuffle(tt + 0.05, [dir, 0], 0.26, 0.38);
    dir = -dir;
    tt += 0.55;
  }
  // τ ≈ 26.8 at the stop: the hands come down and he waits
  const s = tau4(W4_STOP);
  H4.guardUp.go(s + 0.25, s + 0.9, -0.3);
  H4.alive.go(s + 0.2, s + 0.8, 0.25);
  H4.bounce.go(s, s + 0.4, 0.0);
  H4.blade.go(s + 0.8, s + 1.6, 0.45);
  H4.lean.go(s + 0.8, s + 1.6, 0.12);
  H4.blade.go(s + 2.6, s + 3.3, 0.22);
  H4.guardUp.go(s + 2.5, s + 3.0, 0);
  H4.alive.go(s + 2.5, s + 3.0, 1);
}

/* ------------------------- W5 · the same people (25.18–42.98), one long take -- */
export const H5 = new Actor(0.0, 0, HF, STANCE.neutral);
export const O5 = new Actor(-2.0, 0, OF, STANCE.neutral);
O5.phase = 0.6;
export const CIRCLE_R = 2.0;
export const CLONES = 10;
// the template every clone runs: the same guard, the same breath, the same combination, the same second
export const CL = new Actor(0, 0, 0, STANCE.neutral);
CL.phase = 0.6;
export const SYNC = [33.42, 34.56, 35.58];
for (const s of SYNC) {
  CL.punch(s, "jab");
  CL.punch(s + 0.28, "cross");
  H5.slip(s + 0.12, 0.7, 0.12);
}
H5.bounce.go(25.0, 25.2, 0.004);
// «إنك تضلك تواجه نفس الناس»: the same man walks in from the circle and they trade
O5.stepToward(26.9, [0, 0], 0.42, 0.42);
O5.stepToward(27.4, [0, 0], 0.4, 0.42);
O5.punch(28.15, "jab");
H5.slip(28.25, -0.7, 0.11);
H5.punch(28.62, "cross");
O5.push(28.8, -1, 0, 0.1, 0.5);
O5.punch(29.05, "jab");
H5.push(29.2, 1, 0, 0.08, 0.5);
// he goes back to his place on the circle; from 30.4 he IS a clone
O5.stepAway(29.55, [0, 0], 0.42, 0.42);
O5.stepAway(30.0, [0, 0], 0.4, 0.42);
export const O5_TO_CLONE = 30.45;
// «كيف بدك تتطور»: he turns, looking for a way out of the circle
H5.pivot(37.05, 0.75, 1.15);
H5.pivot(38.2, 0.75, 1.3);
H5.pivot(39.25, 0.6, -2.45 + 0.0);
/** clone i: angle on the circle (the one at 180° is O5's spot) and the second it appears */
export const cloneAt = (i: number) => {
  const a = PI + (i * 2 * PI) / CLONES;
  const x = Math.cos(a) * CIRCLE_R;
  const z = Math.sin(a) * CIRCLE_R;
  const appear = i === 0 ? 0 : 29.9 + (i - 1) * 0.3;
  return { x, z, facing: Math.atan2(-x, -z), appear };
};

// «الحل إنك توسع دائرة الناس»: the circle grows, the clones go, new people take its edge
export const EXPAND = { open0: 40.0, open1: 41.2, r0: 40.45, r1: 42.1, R1: 5.4 };
export const circleR = (t: number) => {
  const u = Math.min(1, Math.max(0, (t - EXPAND.r0) / (EXPAND.r1 - EXPAND.r0)));
  const e = u * u * (3 - 2 * u);
  return CIRCLE_R + (EXPAND.R1 - CIRCLE_R) * e;
};
export type Partner = { a: Actor; look: "tall" | "short" | "mover" | "rival" | "hero"; scale: number; mirror: boolean; appear: number; x: number; z: number };
const LOOKS: Partner["look"][] = ["tall", "short", "mover", "rival", "tall", "mover", "short", "rival", "mover", "tall", "rival", "short"];
const STYLES = [STANCE.wide, STANCE.narrow, STANCE.even, STANCE.neutral];
export const CROWD: Partner[] = LOOKS.map((look, i) => {
  const n = LOOKS.length;
  const ang = PI + 0.26 + (i * 2 * PI) / n;
  const x = Math.cos(ang) * EXPAND.R1;
  const z = Math.sin(ang) * EXPAND.R1;
  const st = STYLES[i % STYLES.length];
  const a = new Actor(x, z, Math.atan2(-x, -z), st);
  a.phase = i * 1.7;
  a.bounce.go(0, 0.1, i % 3 === 0 ? 0.024 : i % 3 === 1 ? 0.008 : 0.016);
  // each moves on his own time: no two the same
  for (let k = 0; k < 12; k++) {
    const t0 = 41.6 + ((i * 0.37 + k * 0.83) % 9.4);
    a.punch(t0, (["jab", "cross", "hook", "jab", "upper"] as const)[(i + k) % 5], 0.9 + ((i * k) % 3) * 0.08);
  }
  return {
    a,
    look,
    scale: [1.12, 0.9, 1.0, 1.05, 0.95, 1.08][i % 6],
    mirror: i % 3 === 1,
    appear: 41.55 + ((i * 5) % LOOKS.length) * 0.1,
    x,
    z,
  };
});

/* ------------------------------- W7 · new styles, quick rounds (42.98–47.74) -- */
// a · the tall southpaw: a jab from the wrong side; he slips outside it and counters
export const HA = new Actor(0.6, 0.0, HF, STANCE.neutral);
export const PA = new Actor(-0.72, 0.0, OF, STANCE.neutral);
PA.phase = 0.4;
PA.punch(43.15, "jab", 1.1);
HA.slip(43.2, 0.7, 0.13);
HA.punch(43.55, "cross", 1.1);
PA.push(43.72, -1, 0, 0.12, 0.5);
PA.punch(43.95, "jab");
HA.slip(44.0, 0.6, 0.1);
HA.punch(44.2, "hook");
// b · the short pressure fighter: walks in throwing; he turns him and lands the uppercut
export const HB = new Actor(0.7, 0.0, HF, STANCE.neutral);
export const PB = new Actor(-0.9, 0.0, OF, STANCE.wide);
PB.phase = 2.2;
PB.stepToward(44.55, [0.7, 0], 0.32, 0.32);
PB.punch(44.95, "hook", 1.15);
HB.slip(45.0, -0.7, 0.14);
PB.punch(45.25, "cross");
HB.pivot(45.25, 0.42, -0.7);
HB.shuffle(45.45, [0, -1], 0.24, 0.32);
HB.turnToward(45.75, 0.3, [-0.55, 0]);
HB.punch(45.95, "upper", 1.1);
PB.push(46.12, -1, 0.2, 0.12, 0.5);
// c · the mover: circles, in and out; he cuts the ring and catches him
export const HC = new Actor(0.7, 0.0, HF, STANCE.neutral);
export const PC = new Actor(-0.75, 0.0, OF, STANCE.narrow);
PC.phase = 3.3;
PC.bounce.go(46.0, 46.2, 0.03);
PC.shuffle(46.5, [0, 1], 0.35, 0.3);
PC.shuffle(46.9, [0.2, 1], 0.3, 0.3);
HC.shuffle(46.55, [-0.6, 0.8], 0.3, 0.35);
HC.turnToward(46.95, 0.3, [-0.7, 0.65]);
HC.punch(47.2, "jab");
HC.punch(47.42, "cross");
PC.push(47.6, -0.7, -0.6, 0.11, 0.5);
// d · alone again, in the wide world: he walks toward the new people
export const HD = new Actor(0.0, 0.0, HF, STANCE.neutral);
HD.shuffle(48.3, [-1, 0], 0.3, 0.45);
HD.shuffle(49.1, [-1, 0], 0.3, 0.45);
HD.shuffle(49.9, [-1, 0], 0.3, 0.45);
HD.punch(50.45, "jab");
HD.punch(50.68, "cross");

/* -------------------------------------------- W8 · Sparr, the map (51.0–57.2) -- */
export const HM = new Actor(0, 0, HF, STANCE.neutral);
HM.bounce.go(50.8, 51.0, 0.01);
/** pins: x,z in metres on the map, `at` = ignition second, km on the label */
export const PINS = [
  { x: 2.2, z: -2.0, at: 53.7, km: "١٫٢", look: "rival" as const },
  { x: -2.6, z: -3.6, at: 53.95, km: "٢٫٠", look: "tall" as const },
  { x: 2.5, z: 3.2, at: 54.2, km: "٢٫٩", look: "mover" as const },
  { x: -2.3, z: 4.9, at: 54.45, km: "٤٫١", look: "short" as const },
  { x: 0.9, z: -5.8, at: 54.7, km: "٥٫٣", look: "tall" as const },
];
export const PE = PINS.map((p, i) => {
  const a = new Actor(p.x, p.z, Math.atan2(-p.x, -p.z), i % 2 ? STANCE.narrow : STANCE.neutral);
  a.phase = i * 1.3;
  a.bounce.go(0, 0.1, 0.014);
  a.punch(p.at + 0.35, "jab");
  a.punch(p.at + 0.6, "cross");
  a.punch(p.at + 1.4, "jab");
  a.punch(p.at + 1.62, "hook");
  return a;
});
// «وبتقدر ترتبوا تمرينة سوا»: the nearest one and he turn to each other
HM.turnToward(55.6, 0.6, [PINS[0].x, PINS[0].z]);
PE[0].turnToward(55.7, 0.6, [0, 0]);

/* ------------------------------------------- W9 · the ending (57.2–61.62) -- */
// alone, training more; then a man steps out of the dark and they touch gloves on «تواجه»
export const HZ = new Actor(0.55, 0, HF, STANCE.neutral);
export const RZ = new Actor(-1.6, 0, OF, STANCE.neutral);
RZ.phase = 0.9;
HZ.punch(57.45, "jab");
HZ.punch(57.68, "cross");
HZ.punch(58.05, "hook");
HZ.punch(58.5, "jab");
HZ.punch(58.72, "cross");
HZ.punch(59.1, "upper");
RZ.stepToward(59.6, [0.55, 0], 0.4, 0.38);
RZ.stepToward(60.0, [0.55, 0], 0.32, 0.36);
HZ.punch(60.42, "jab", 0.95, 1.6);
RZ.punch(60.42, "jab", 0.95, 1.6);
HZ.guardUp.go(60.9, 61.3, 0.02);
export const TOUCH = 60.42 + 0.19 * 1.6;

/* ----------------------------------------------------------- bounds check -- */
/** every (actor, window, limit) that must keep both feet inside — scripts/check_five_bounds.ts runs it */
export const BOUNDED: [string, Actor, number, number, number][] = [
  ["H0", H0, -1.5, 6.6, 2.35],
  ["H1", H1, 6.5, 11.4, 2.35],
  ["H2", H2, 11.2, 15.3, 2.35],
  ["O2", O2, 11.2, 15.3, 2.35],
  ["H3", H3, 15.2, 19.7, 2.35],
  ["O3", O3, 15.2, 19.7, 2.35],
  ["H4", H4, 19.6, tau4(25.3), 2.35],
  ["H5", H5, 25.1, 43.0, 2.35],
  ["O5", O5, 25.1, 30.5, 2.35],
  ["HA", HA, 42.9, 44.5, 2.35],
  ["PA", PA, 42.9, 44.5, 2.35],
  ["HB", HB, 44.4, 46.4, 2.35],
  ["PB", PB, 44.4, 46.4, 2.35],
  ["HC", HC, 46.3, 47.8, 2.35],
  ["PC", PC, 46.3, 47.8, 2.35],
  ["HD", HD, 47.7, 51.0, 4.0],
  ["HZ", HZ, 57.1, 61.7, 2.35],
  ["RZ", RZ, 57.1, 61.7, 2.6],
];

/** pairs that must never overlap (anchor distance, metres) */
export const PAIRS: [string, Actor, Actor, number, number][] = [
  ["W2", H2, O2, 11.3, 15.26],
  ["W3", H3, O3, 15.26, 19.62],
  ["W5", H5, O5, 25.18, 30.45],
  ["W7a", HA, PA, 42.98, 44.48],
  ["W7b", HB, PB, 44.48, 46.38],
  ["W7c", HC, PC, 46.38, 47.74],
  ["W9", HZ, RZ, 57.2, 61.62],
];
