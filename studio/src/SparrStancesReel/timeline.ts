import { Actor, STANCE, faceToward, type ActorOut } from "./actor";

/**
 * SparrStancesReel — the choreography. Every actor is authored in REAL seconds
 * against the VO (word onsets read off faster-whisper + silencedetect on the
 * take). World: ring centred on the origin, hero on +x facing -x, opponent on
 * -x facing +x, camera mostly on +z so the hero's lead (left) leg is near it.
 */

export const FPS = 30;
export const VO_SECONDS = 103.24;
export const END_SECONDS = 106.0;
export const DURATION = Math.round(END_SECONDS * FPS);
export const RING = 2.3; // half-size of the floor square, metres

const PI = Math.PI;
const HFACE = -PI / 2;
const OFACE = PI / 2;

/* ------------------------------------------------------------------ hero -- */

export const H = new Actor(0.85, 0, HFACE, STANCE.neutral);
export const O = new Actor(-3.4, 0, OFACE, STANCE.neutral); // opponent, enters in the wide chapter
export const O2 = new Actor(-0.9, 0, OFACE, STANCE.narrow); // the short one
export const O3 = new Actor(-0.9, 0, OFACE, STANCE.even); // the tall one

const op = (): [number, number] => O.pos();
const hp = (): [number, number] => H.pos();

// ---- S0 · hook (0–3.6): he stands, breathing. nothing moves but the weight.
H.bounce.go(0, 0.5, 0.003);

// ---- S1 · he can punch (3.94–6.2): a clean combination, legs first
H.punch(4.35, "jab");
H.punch(4.8, "cross");
H.punch(5.25, "jab");
H.punch(5.7, "cross", 1.1);

// ---- S1b · wrong stance for the job (6.6–10.1): too narrow for a big shot
H.setStance(6.6, 7.4, STANCE.narrow);
H.punch(8.05, "cross", 1.55);
H.push(8.12, -1, 0, 0.3, 0.9); // he overreaches: weight goes past the front foot
H.shuffle(8.45, [-1, 0], 0.32, 0.45);
H.setStance(9.3, 10.2, STANCE.neutral);

// ---- S2 · three stances (10.44–12.9): wide, narrow, even, one beat each
H.setStance(10.5, 11.15, STANCE.wide);
H.setStance(11.25, 11.85, STANCE.narrow);
H.setStance(11.95, 12.65, STANCE.even);

// ---- S3 · WIDE (12.99–35.8)
H.setStance(13.0, 13.95, STANCE.wide);
// the opponent walks in
O.shuffle(18.2, [1, 0], 0.6, 0.5);
O.shuffle(18.85, [1, 0], 0.6, 0.5);
O.shuffle(19.5, [1, 0], 0.55, 0.5);
O.setStance(19.55, 20.0, STANCE.even, { keepBounce: false });
// he is shoved (19.8–22.5) and barely moves
O.punch(20.55, "jab", 1.0);
H.push(20.62, 1, 0, 0.1, 0.8);
// the punch comes from the floor (22.7–25.2) — slowed so the chain is visible
H.punch(23.35, "cross", 1.25, 2.2);
O.push(23.7, -1, 0, 0.26, 0.9);
// pressure: he walks the opponent onto the ropes (25.4–28.5)
const press = (t: number, d: number) => {
  H.stepToward(t, op(), d, 0.55);
  O.stepAway(t + 0.12, hp(), d, 0.55);
};
press(25.45, 0.36);
press(26.05, 0.36);
press(26.65, 0.36);
press(27.25, 0.28);
// the cost (28.8–34.6): the opponent leaves the ropes; he follows, heavily
O.setStance(28.7, 29.2, STANCE.narrow);
O.shuffle(29.2, [0, 1], 0.55, 0.4);
H.turnToward(29.5, 0.9, [O.cx, O.cz]);
H.shuffle(30.55, [0.35, 1], 0.28, 0.8);
// he hits and leaves (31.2–33.2)
O.turnToward(30.9, 0.4, [H.cx, H.cz]);
O.stepToward(31.1, hp(), 0.35, 0.3);
O.punch(31.45, "jab", 1.0);
H.push(31.55, 1, 0, 0.12, 0.6);
O.stepAway(31.95, hp(), 0.45, 0.32);
O.stepAway(32.35, hp(), 0.45, 0.32);
O.stepAway(32.75, hp(), 0.45, 0.32);
H.stepToward(32.0, op(), 0.2, 0.75);
H.stepToward(32.8, op(), 0.2, 0.75);
// he changes the angle (33.4–35.6); the wide man turns late
O.shuffle(33.45, [0.2, -1], 0.7, 0.45);
O.shuffle(34.0, [0.4, -1], 0.7, 0.45);
H.turnToward(34.65, 0.85, [O.cx, O.cz]);

// ---- S4 · NARROW (35.85–57.3)
H.setStance(35.9, 36.8, STANCE.narrow);
O.setStance(35.9, 36.8, STANCE.neutral);
// move (42.4–49.7): bounce, circle, dip, angle, hit and leave
H.bounce.go(41.8, 42.4, 0.03);
H.shuffle(42.5, [0, 1], 0.4, 0.38);
H.shuffle(43.0, [0, 1], 0.4, 0.38);
H.shuffle(43.5, [-0.5, 1], 0.4, 0.38);
H.slip(44.7, 0.6, 0.11);
H.slip(45.4, -0.6, 0.11);
H.shuffle(45.9, [-1, -0.3], 0.5, 0.4);
H.shuffle(46.45, [-0.3, -1], 0.5, 0.4);
H.punch(47.15, "jab");
H.shuffle(47.45, [1, 0.2], 0.55, 0.38);
H.shuffle(47.95, [0.3, 1], 0.5, 0.38);
O.punch(48.35, "jab", 1.0);
O.shuffle(48.9, [0.2, 1], 0.5, 0.4);
// the cost: any hard push (50.7–52.4)
O.stepToward(50.55, hp(), 0.5, 0.35);
O.punch(51.15, "cross", 1.0);
H.push(51.2, 1, 0, 0.42, 1.0);
H.shuffle(51.55, [1, 0], 0.45, 0.4);
// lighter punches (53.1–55)
H.punch(53.7, "cross", 0.9);
O.push(53.85, -1, 0, 0.07, 0.6);
// stand still and he is a target (55.2–57.1)
H.bounce.go(54.8, 55.1, 0.0);
O.stepToward(55.1, hp(), 0.25, 0.35);
O.punch(56.35, "jab", 1.0);
H.push(56.42, 1, 0, 0.16, 0.7);

// ---- S5 · FIFTY-FIFTY (57.38–74.0)
H.setStance(57.4, 58.4, STANCE.even);
H.bounce.go(58.4, 58.6, 0.004);
O.shuffle(57.6, [-1, 0.3], 0.4, 0.5);
// decision: forward, back, left, right — nothing adjusted
H.shuffle(62.9, [-1, 0], 0.4, 0.45);
H.shuffle(63.7, [1, 0], 0.4, 0.45);
H.shuffle(64.7, [0, 1], 0.4, 0.45);
H.shuffle(65.5, [0, -1], 0.4, 0.45);
H.shuffle(66.5, [-1, 0], 0.4, 0.45);
H.shuffle(67.3, [1, 0], 0.4, 0.45);
// the opponent cannot read him (68.3–73.8)
O.slip(69.0, 0.5, 0.04);
O.shuffle(70.0, [0.3, 0.6], 0.25, 0.4);
O.shuffle(71.2, [-0.3, -0.6], 0.25, 0.4);
O.shuffle(72.3, [0.3, 0.5], 0.25, 0.4);

// ---- S6 · switch (74.06–83.55): wide to press, narrow to move, even to decide
H.setStance(76.4, 77.3, STANCE.wide);
H.stepToward(78.8, op(), 0.4, 0.55);
O.stepAway(78.9, hp(), 0.4, 0.55);
H.stepToward(79.5, op(), 0.4, 0.55);
O.stepAway(79.6, hp(), 0.4, 0.55);
H.setStance(80.1, 80.7, STANCE.narrow);
H.shuffle(80.95, [0, 1], 0.4, 0.38);
H.shuffle(81.45, [0, 1], 0.4, 0.38);
H.setStance(82.2, 82.9, STANCE.even);
H.punch(83.15, "jab");

// ====================================================================
// World B · the bag (83.65–89.9): it does not push, circle, or change stance
// ====================================================================
export const BAG = { x: -0.78, z: 0, top: 2.5, len: 1.45, r: 0.2 };
export const HB = new Actor(0.18, 0, HFACE, STANCE.even);
HB.bounce.go(83.0, 83.5, 0.004);
const bagHits: { t: number; power: number }[] = [];
const hb = (t: number, kind: "jab" | "cross", p = 1) => {
  HB.punch(t, kind, p);
  bagHits.push({ t: t + 0.19, power: kind === "jab" ? 0.55 : 1.0 });
};
hb(84.4, "jab");
hb(84.85, "cross");
hb(85.3, "jab");
hb(85.78, "cross");
hb(86.55, "jab");
hb(87.0, "cross");
hb(87.45, "jab");
hb(87.9, "cross", 1.1);
hb(88.5, "jab");
hb(88.95, "cross");

/** Pendulum angle (rad, + = away from the hero) as a sum of damped swings, one per hit. */
export const bagAngle = (t: number) => {
  let a = 0;
  for (const h of bagHits) {
    const dt = t - h.t;
    if (dt < 0) continue;
    a += 0.2 * h.power * Math.exp(-dt / 1.3) * Math.sin(2.35 * dt) * (dt < 0.05 ? dt / 0.05 : 1);
  }
  return a;
};

// ====================================================================
// World C · pressure (89.9–93.8): the stance shows when a person comes at you
// ====================================================================
export const HC = new Actor(0.6, 0, HFACE, STANCE.even);
export const OC = new Actor(-1.6, 0, OFACE, STANCE.neutral);
HC.guardUp.go(90.3, 90.8, 0.04);
OC.stepToward(90.1, HC.pos(), 0.5, 0.45);
OC.stepToward(90.7, HC.pos(), 0.35, 0.4);
OC.punch(91.05, "jab");
HC.push(91.15, 1, 0, 0.1, 0.5);
HC.stepAway(91.4, OC.pos(), 0.38, 0.36);
OC.stepToward(91.35, HC.pos(), 0.38, 0.36);
OC.punch(91.8, "cross");
HC.push(91.9, 1, 0, 0.14, 0.5);
HC.stepAway(92.1, OC.pos(), 0.4, 0.36);
OC.stepToward(92.05, HC.pos(), 0.4, 0.36);
OC.punch(92.55, "jab");
OC.punch(92.95, "cross", 1.1);
HC.push(92.65, 1, 0, 0.12, 0.5);
HC.push(93.05, 1, 0, 0.16, 0.6);
HC.stepAway(93.15, OC.pos(), 0.4, 0.36);
OC.stepToward(93.1, HC.pos(), 0.4, 0.36);

// ====================================================================
// World D · different partners (93.8–100.3)
// ====================================================================
export const PARTNER_SCALE = [1.13, 0.9, 1.0];
export const HD = new Actor(0.9, 0, HFACE, STANCE.wide);
export const D1 = new Actor(-1.5, 0, OFACE, STANCE.narrow);
export const D2 = new Actor(-1.5, 0, OFACE, STANCE.neutral);
export const D3 = new Actor(-1.5, 0, OFACE, STANCE.even);
// 1 · the tall one: jabs from the edge of reach; the wide stance cannot close it
HD.bounce.go(93.7, 94.0, 0.0);
D1.bounce.go(93.7, 94.0, 0.02);
D1.punch(94.45, "jab");
D1.stepAway(94.75, HD.pos(), 0.3, 0.3);
D1.punch(95.05, "jab");
D1.shuffle(95.3, [0, 1], 0.3, 0.3);
D1.punch(95.55, "jab");
HD.push(94.55, 1, 0, 0.06, 0.5);
HD.push(95.15, 1, 0, 0.07, 0.5);
HD.push(95.65, 1, 0, 0.08, 0.5);
HD.stepToward(94.7, D1.pos(), 0.28, 0.7);
HD.stepToward(95.45, D1.pos(), 0.28, 0.7);
// 2 · the short one: rushes in; the narrow stance is knocked off its base
HD.setStance(96.0, 96.6, STANCE.narrow);
D2.stepToward(96.5, HD.pos(), 0.6, 0.35);
D2.stepToward(96.9, HD.pos(), 0.6, 0.35);
D2.punch(97.2, "cross", 1.3);
HD.push(97.28, 1, 0, 0.34, 0.9);
D2.punch(97.55, "jab");
// 3 · the even stance meets a measured one and holds
HD.setStance(98.0, 98.7, STANCE.even);
D3.stepToward(98.6, HD.pos(), 0.4, 0.4);
D3.punch(99.0, "jab");
D3.punch(99.45, "cross", 1.25);
HD.push(99.55, 1, 0, 0.26, 0.8);
HD.stepAway(99.7, D3.pos(), 0.3, 0.4);

// ====================================================================
// World E · the map (100.3–103): he stands, the floor becomes the city
// ====================================================================
export const HE = new Actor(0, 0, HFACE, STANCE.even);
HE.bounce.go(100.0, 100.4, 0.006);
HE.punch(100.8, "jab");
HE.punch(101.25, "cross");

/* ----------------------------------------------------------------- world -- */

export type Snapshot = { h: ActorOut; o: ActorOut };
export const snap = (t: number): Snapshot => ({ h: H.at(t, 0.3), o: O.at(t, 1.7) });

/** All the moments sound needs: punch onsets (by actor) and planted steps. */
export const cues = () => {
  const punches = [
    ...H.punches.map((p) => ({ who: "H", t: p.t + 0.15 * p.slow, kind: p.kind, power: p.power })),
    ...O.punches.map((p) => ({ who: "O", t: p.t + 0.15 * p.slow, kind: p.kind, power: p.power })),
  ];
  const steps = (who: string, a: Actor) =>
    [...a.lead.steps, ...a.rear.steps].map((s) => ({ who, t: s.t1, h: s.h }));
  return { punches, steps: [...steps("H", H), ...steps("O", O)] };
};

/* ---------------------------------------------------------------- pins -- */

/** Nearest first, world metres from the fighter; `at` is the second each one ignites. */
export const PINS = [
  { x: 3.4, z: -2.6, at: 100.95, km: "١٫٢" },
  { x: -4.8, z: -3.2, at: 101.25, km: "٢٫٠" },
  { x: 4.8, z: 5.0, at: 101.55, km: "٢٫٩" },
  { x: -3.8, z: 8.6, at: 101.85, km: "٤٫١" },
  { x: 5.4, z: -9.6, at: 102.15, km: "٥٫٣" },
];
export const PE = PINS.map((p, i) => {
  const a = new Actor(p.x, p.z, faceToward([p.x, p.z], [0, 0]), STANCE.neutral);
  a.bounce.go(0, 0.1, 0.016);
  a.punch(p.at + 0.3 + i * 0.05, "jab");
  a.punch(p.at + 0.75, "cross");
  a.punch(p.at + 1.2, "jab");
  a.punch(p.at + 1.6, "cross");
  return a;
});
