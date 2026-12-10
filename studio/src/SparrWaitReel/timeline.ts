import { STANCE, Track } from "../SparrFiveReel/actor";
import { ReachActor } from "../SparrReachReel/heels";

/**
 * SparrWaitReel — «مين رح يبدأ؟». Built 2026-10-29 on Musab's Jordanian VO (Mansour take, 46.4 s).
 *
 * The room is a gym floor at night, not a ring: six fighters, six heavy bags, every man at his own
 * bag. The idea the picture carries is the deadlock — everybody waiting for somebody else to ask —
 * so every waiting man gets a running clock over his head, the clocks stop dead on «مين رح يبدأ؟»,
 * and the only thing that ever changes the room is one man walking over and touching gloves.
 *
 * World: y up. A station is a man and his bag. The hero (bone body, red gloves) is at the origin
 * facing -x. Camera az 0 = on +z, +90 = on +x (behind the hero), -90 = in front of him.
 * Every actor is authored in REAL seconds against the VO.
 */

export const FPS = 30;
export const END_SECONDS = 48.0;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const FX = -PI / 2; // faces -x
export const FPX = PI / 2; // faces +x

export type WorldId = "W0" | "W1" | "W2" | "W3" | "W4" | "W5" | "W6" | "W7" | "W9" | "W10" | "W11";
export const CUTS: [number, WorldId][] = [
  [0, "W0"],
  [2.26, "W1"],
  [5.23, "W2"],
  [7.65, "W3"],
  [11.4, "W4"],
  [16.33, "W5"],
  [21.6, "W6"],
  [25.9, "W7"],
  [33.71, "W9"],
  [41.18, "W10"],
  [43.83, "W11"],
];
export const worldOf = (t: number): WorldId => {
  let w: WorldId = "W0";
  for (const [a, id] of CUTS) if (t >= a) w = id;
  return w;
};

/* ------------------------------------------------------------- stations -- */

export type Who = "H" | "A" | "B" | "C" | "D" | "E";
export const WHO: Who[] = ["H", "A", "B", "C", "D", "E"];
/** where each man stands and which way his bag is */
export const STATION: Record<Who, { x: number; z: number; f: number }> = {
  H: { x: 0, z: 0, f: FX },
  A: { x: 0, z: -2.1, f: FX }, // the neighbour: «لعب قريب منك»
  B: { x: 0, z: 2.1, f: FX }, // the new one: «لعب جديد»
  C: { x: 2.6, z: -1.2, f: FPX },
  D: { x: 2.6, z: 1.2, f: FPX },
  E: { x: -2.8, z: -1.2, f: FX },
};
export const BAG_D = 0.95; // bag centre is this far in front of the man
export const BAG = { top: 2.35, len: 1.2, r: 0.2 };
export const bagOf = (w: Who) => {
  const s = STATION[w];
  return { x: s.x + Math.sin(s.f) * BAG_D, z: s.z + Math.cos(s.f) * BAG_D, dir: Math.sin(s.f) };
};

export type Cast = Record<Who, ReachActor>;
export type BagHit = { who: Who; t: number; k: number };

const PHASE: Record<Who, number> = { H: 0, A: 1.4, B: 2.6, C: 0.7, D: 3.3, E: 1.9 };

/** six men at their stations, all alive, all in a guard */
const gym = (): Cast => {
  const c = {} as Cast;
  for (const w of WHO) {
    const s = STATION[w];
    const a = new ReachActor(s.x, s.z, s.f, STANCE.neutral);
    a.phase = PHASE[w];
    c[w] = a;
  }
  return c;
};

/** move a man to a new spot and heading before anything is authored (feet re-planted around it) */
const place = (a: ReachActor, x: number, z: number, f: number) => {
  a.cx = x;
  a.cz = z;
  a.fy = f;
  a.facing = new Track(f);
  const co = Math.cos(f);
  const si = Math.sin(f);
  a.lead.start = { x: x + 0.17 * co + 0.18 * si, z: z - 0.17 * si + 0.18 * co, yaw: f + 0.15 };
  a.rear.start = { x: x - 0.17 * co - 0.18 * si, z: z + 0.17 * si - 0.18 * co, yaw: f - 0.55 };
};

/** waiting: hands come down, feet flat, the body stops working */
const wait = (a: ReachActor, t0: number, t1: number) => {
  a.alive.go(t0, t1, 0);
  a.bounce.go(t0, t1, 0);
  a.guardUp.go(t0, t1, -0.22);
  a.heels.go(t0, t1, 0);
  a.sway.go(t0, t1, 0.15);
};
/** back to work */
const live = (a: ReachActor, t0: number, t1: number, bounce = 0.014) => {
  a.alive.go(t0, t1, 1);
  a.bounce.go(t0, t1, bounce);
  a.guardUp.go(t0, t1, 0);
  a.heels.go(t0, t1, 0.5);
  a.sway.go(t0, t1, 1);
};

/** a man working his bag: a loose rhythm, every punch that reaches it is a hit */
const work = (hits: BagHit[], who: Who, a: ReachActor, t0: number, t1: number, seed: number) => {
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
    hits.push({ who, t: t + 0.18, k: f });
    // a pair comes fast, then a breath
    t += i % 3 === 2 ? 0.7 + 0.1 * ((seed + i) % 3) : 0.26 + 0.04 * ((seed * 7 + i) % 3);
    i++;
  }
};

/** two men facing each other touch gloves: both lead hands out together and held */
const touch = (a: ReachActor, b: ReachActor, t: number) => {
  a.punch(t, "jab", 0.55, 2.2);
  b.punch(t, "jab", 0.55, 2.2);
};

/* ------------------------------------------------- W0 · the hook (0–2.4) -- */
// top-down: six men, six bags, nobody moving, a clock over every head
export const W0 = gym();
{
  for (const w of WHO) wait(W0[w], -1, -0.9);
}

/* ------------------------------ W1 · «كم مرة استنيت حدا يعزمك» (2.4–5.24) -- */
// the hero at his bag, waiting; he looks over to the neighbour's side and back
export const W1 = gym();
{
  const h = W1.H;
  wait(h, -1, -0.9);
  h.pivot(3.0, 0.55, -0.85); // toward -z, where A is
  h.lean.go(3.0, 3.5, 0.05);
  h.pivot(4.35, 0.5, 0.85);
  h.lean.go(4.3, 4.8, 0);
  for (const w of WHO) if (w !== "H") wait(W1[w], -1, -0.9);
}

/* ------------------------------------- W2 · «أنت سألت حدا؟» (5.24–7.68) -- */
// the neighbour, doing the exact same thing
export const W2 = gym();
{
  const a = W2.A;
  for (const w of WHO) wait(W2[w], -1, -0.9);
  a.pivot(5.7, 0.5, 0.85); // toward +z, where the hero is
  a.lean.go(5.7, 6.2, 0.05);
  a.pivot(6.9, 0.5, -0.85);
  a.lean.go(6.9, 7.4, 0);
}

/* ------------------------ W3 · «حكيت لواحد بتتمرن معه؟» (7.68–11.4) -- */
// two bags side by side: both men working, a metre apart, never a word
export const W3 = gym();
export const HITS3: BagHit[] = [];
{
  for (const w of WHO) wait(W3[w], -1, -0.9);
  live(W3.H, 7.5, 7.6);
  live(W3.A, 7.5, 7.6, 0.012);
  work(HITS3, "H", W3.H, 7.75, 9.7, 0);
  work(HITS3, "A", W3.A, 7.9, 11.3, 2);
  // «يلا نلعب راونز؟» he stops, glances at the neighbour, says nothing, goes back to the bag
  W3.H.guardUp.go(9.8, 10.1, -0.1);
  W3.H.pivot(9.85, 0.45, -0.7);
  W3.H.pivot(10.75, 0.45, 0.7);
  W3.H.guardUp.go(10.8, 11.1, 0);
  W3.H.punch(11.15, "jab", 1);
  HITS3.push({ who: "H", t: 11.33, k: 0.6 });
}

/* ----------------------------- W4 · «أخذت الخطوة الأولى» (11.4–16.34) -- */
// he turns from the bag, walks three steps to the new man, and they touch gloves
export const W4 = gym();
export const STEP = { turn: 12.4, s1: 13.3, s2: 13.8, s3: 14.3, touch: 14.95, ring: 15.26 };
{
  for (const w of WHO) wait(W4[w], -1, -0.9);
  live(W4.H, 11.3, 11.4, 0.01);
  work([], "H", W4.H, 11.45, 12.2, 1);
  const h = W4.H;
  h.turnToward(STEP.turn, 0.45, [0, 2.1]);
  h.shuffle(STEP.s1, [0, 1], 0.42, 0.42);
  h.shuffle(STEP.s2, [0, 1], 0.42, 0.42);
  h.shuffle(STEP.s3, [0, 1], 0.28, 0.4);
  // the new man: waiting with his back half turned, then he sees him coming
  const b = W4.B;
  b.turnToward(14.3, 0.45, h.pos());
  live(b, 14.4, 14.9, 0.01);
  touch(h, b, STEP.touch);
  h.bounce.go(15.6, 16.0, 0.012);
  b.bounce.go(15.6, 16.0, 0.012);
}

/* ------------------------------ W5 · «مش غلط تستنى» (16.34–21.5) -- */
// the whole room working, calm, a normal night
export const W5 = gym();
export const HITS5: BagHit[] = [];
{
  const seeds: Record<Who, number> = { H: 0, A: 3, B: 5, C: 1, D: 4, E: 2 };
  for (const w of WHO) {
    live(W5[w], -1, -0.9, 0.012);
    work(HITS5, w, W5[w], 16.2, 21.4, seeds[w]);
  }
}

/* ----------------------------- W6 · «مين رح يبدأ؟» (21.5–25.92) -- */
// the camera cranes up as every man stops; the clocks come back one by one, then all stop at once
export const W6 = gym();
export const HITS6: BagHit[] = [];
export const FREEZE = 21.9;
export const CLOCKS6 = [22.3, 22.5, 22.7, 22.9, 23.1, 23.3]; // one per man, in WHO order
export const WHO_STARTS = 24.64; // «مين رح يبدأ؟»
{
  const seeds: Record<Who, number> = { H: 0, A: 3, B: 5, C: 1, D: 4, E: 2 };
  for (const w of WHO) {
    live(W6[w], -1, -0.9, 0.012);
    work(HITS6, w, W6[w], 21.3, FREEZE - 0.1, seeds[w]);
    wait(W6[w], FREEZE, FREEZE + 0.55);
  }
}

/* -------------------------- W7 · «في لعب قريب منك… هو أنت» (25.92–33.5) -- */
// down to the neighbour: he is shadowboxing on his own, then he stops and waits.
// «ويمكن هالحدا هو أنت»: whip to the hero, who lifts his hands — the decision.
export const W7 = gym();
export const NEAR = { on: 26.3, tag: 26.62, stop: 28.66, you: 30.21, youTag: 31.5, rise: 31.45, sparr: 32.92 };
{
  for (const w of WHO) wait(W7[w], -1, -0.9);
  const a = W7.A;
  live(a, 25.8, 25.9, 0.02);
  a.heels.go(25.8, 25.9, 0.8);
  for (const [t, k] of [
    [26.05, "jab"],
    [26.27, "cross"],
    [26.8, "jab"],
    [27.0, "jab"],
    [27.22, "cross"],
    [27.55, "hook"],
    [28.05, "jab"],
    [28.27, "cross"],
  ] as [number, "jab" | "cross" | "hook"][])
    a.punch(t, k, 0.9);
  a.slip(27.75, 1, 0.08);
  wait(a, NEAR.stop, NEAR.stop + 0.5);
  // the hero: hands down, still; then on «أنت» the hands come up and the feet go light
  const h = W7.H;
  h.guardUp.go(NEAR.rise, NEAR.rise + 0.7, 0);
  h.heels.go(NEAR.rise + 0.2, NEAR.rise + 0.8, 0.7);
  h.alive.go(NEAR.rise + 0.3, NEAR.rise + 0.9, 1);
  h.bounce.go(NEAR.rise + 0.4, NEAR.rise + 1.0, 0.016);
  h.sway.go(NEAR.rise + 0.3, NEAR.rise + 0.9, 1);
  h.lean.go(NEAR.rise, NEAR.rise + 0.6, 0.04);
}

/* --------------------------- W9 · the app over the map (33.5–41.02) -- */
// no fighters: the floor is the map, the phone sits over it (see index.tsx)
export const PHONE = { in: 33.71, near: 34.71, pins: [34.95, 35.15, 35.35, 35.55, 35.75], host: 37.95, published: 38.3, send: 40.15, out: 41.05 };

/* --------------------- W10 · «مرة أنت بتعزم ومرة حدا بعزمك» (41.02–44.06) -- */
// he walks to the neighbour and they touch; then the new man walks to him
export const W10 = gym();
export const INVITE = { you: 41.85, them: 43.4 };
{
  for (const w of WHO) wait(W10[w], -1, -0.9);
  const h = W10.H;
  const a = W10.A;
  const b = W10.B;
  // B starts closer in this world so his walk fits the line
  place(b, 0, 1.5, FX);
  live(h, 40.9, 41.0, 0.012);
  h.turnToward(41.0, 0.35, [0, -2.1]);
  h.shuffle(41.1, [0, -1], 0.45, 0.32);
  h.shuffle(41.42, [0, -1], 0.45, 0.32);
  a.turnToward(41.25, 0.4, [0, 0]);
  live(a, 41.3, 41.7, 0.012);
  a.shuffle(41.6, [0, 1], 0.2, 0.3);
  touch(h, a, INVITE.you - 0.42);
  // «ومرة حدا بعزمك»: the new man comes over; the hero turns to meet him
  b.turnToward(42.3, 0.35, [0, -0.9]);
  live(b, 42.3, 42.7, 0.012);
  b.shuffle(42.55, [0, -1], 0.5, 0.3);
  b.shuffle(42.85, [0, -1], 0.5, 0.3);
  b.shuffle(43.15, [0, -1], 0.45, 0.3);
  h.pivot(42.75, 0.45, PI);
  touch(h, b, INVITE.them - 0.42);
}

/* ---------------------------- W11 · «ما تظلوا تستنوا بعض» (44.06–48) -- */
// the same top-down room, but now in pairs: every man has turned to another
export const W11 = gym();
export const PAIRS11: [Who, Who][] = [
  ["H", "A"],
  ["B", "E"],
  ["C", "D"],
];
{
  const pl = (w: Who, x: number, z: number, f: number) => place(W11[w], x, z, f);
  pl("H", 0.0, -0.55, PI);
  pl("A", 0.0, -1.7, 0);
  pl("B", -1.0, 1.7, FX);
  pl("E", -2.15, 1.7, FPX);
  pl("C", 2.6, -0.55, 0);
  pl("D", 2.6, 0.6, PI);
  for (const w of WHO) live(W11[w], -1, -0.9, 0.012);
  // light pawing between the pairs, all slow: the room is talking now
  const paw = (a: ReachActor, b: ReachActor, t0: number) => {
    for (let k = 0; k < 4; k++) {
      a.punch(t0 + k * 1.1, "jab", 0.45, 1.6);
      b.punch(t0 + 0.55 + k * 1.1, "jab", 0.45, 1.6);
    }
  };
  paw(W11.H, W11.A, 44.2);
  paw(W11.B, W11.E, 44.5);
  paw(W11.C, W11.D, 44.35);
}

/* ------------------------------------------------------------ bounds -- */
/** world, actors to keep apart, with the time range */
export const PAIRS: [string, ReachActor, ReachActor, number, number][] = [
  ["W4", W4.H, W4.B, 11.4, 16.33],
  ["W10ha", W10.H, W10.A, 41.18, 43.83],
  ["W10hb", W10.H, W10.B, 41.18, 43.83],
  ["W11ha", W11.H, W11.A, 43.83, 48],
  ["W11be", W11.B, W11.E, 43.83, 48],
  ["W11cd", W11.C, W11.D, 43.83, 48],
];
