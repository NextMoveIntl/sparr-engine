import { STANCE, Track } from "../SparrFiveReel/actor";
import { ReachActor } from "../SparrReachReel/heels";
import DOTS from "../SparrNearReel/dots";

/**
 * SparrNightReel — «نزّلت سيشن وما حدا إجا؟». Built 2026-11-10 on Musab's VO (ElevenLabs, Fahad take,
 * 45.5 s, raw). The hero reel of the «نزّلها من الليلة» campaign: hosts post two hours before the
 * session and the map looks empty; the decision to train is made the night before.
 *
 * Two worlds, one place. The GYM (the six-bag floor of the Wait reel): one man, five empty spots.
 * The CITY (Amman at night from its real streets, the Near reel's data): every fighter a light,
 * the session a pin, and one CLOCK that the whole reel turns on. The pin IS the gym: every move
 * between the worlds is a pull-out of the roof or a push into the pin.
 *
 * The story the picture tells: the clock runs through a day and the lights are pulled to
 * جامعة / شغل / التزامات; at night they come home and want to train (red). The session is dropped
 * two hours before and its ping crosses empty streets. Then the clock REWINDS, the same pin drops
 * at night, the ping finds the lights, five of them walk to it, and the first room is full.
 *
 * Every time is a second on the VO (build/aligned.json). Pure functions of t.
 */

export const FPS = 30;
export const VO_END = 45.2;
export const END_SECONDS = 48.0;
export const DURATION = Math.round(END_SECONDS * FPS);

const PI = Math.PI;
export const FX = -PI / 2; // faces -x
export const FPX = PI / 2;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ss = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
export const win = (t: number, a: number, b: number, c: number, d: number) => ss(a, b, t) * (1 - ss(c, d, t));
export const keys = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (t < k[i + 1][0]) return k[i][1] + (k[i + 1][1] - k[i][1]) * ss(k[i][0], k[i + 1][0], t);
  return k[k.length - 1][1];
};
export const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ----------------------------------------------------------- the words -- */
/** onsets from build/aligned.json */
export const K = {
  hook: 0.0,
  come: 1.78, // «إجا؟»
  ok: 2.8, // «طيب»
  you: 4.56, // «إنت لو بدك تتمرن بكرا»
  decide: 6.4, // «بتقرر قبلها بساعتين؟»
  or: 8.11, // «ولا بتكون مرتّب من قبل؟»
  exactly: 10.02, // «بالضبط»
  people: 11.02,
  uni: 11.58,
  work: 12.1,
  duties: 12.82,
  who: 13.56, // «واللي بده يتمرن بكرا»
  know: 16.38, // «يعرف من اليوم»
  today: 16.82,
  think: 17.75,
  maybe: 18.83,
  dozens: 19.4,
  but: 21.36,
  none: 21.9,
  saw: 22.9,
  session: 23.14,
  not: 24.48,
  noPeople: 24.88, // «ما في ناس»
  nas: 25.1,
  because: 25.5,
  time: 26.98, // «وقت»
  want: 27.86, // «بدك ناس تنضم لسيشنك؟»
  join0: 28.86,
  post: 30.1, // «نزّلها من اليوم»
  tomorrow: 30.98, // «لبكرا»
  after: 32.02, // «لبعد بكرا»
  let: 33.05, // «خلّي الناس تشوفها»
  see: 33.5,
  plan: 34.35, // «ترتّب وقتها»
  and: 35.4, // «وتقرر تنضم»
  join: 35.88,
  on: 36.71,
  sparr: 36.88,
  can: 37.62,
  host: 37.88, // «تنزّل سيشن»
  reach: 38.62, // «وتوصل لمقاتلين»
  fighters: 39.08,
  like: 40.5,
  have: 40.86, // «عندك سيشن بكرا؟»
  dont: 42.56, // «لا تستنى الناس تلاقيك»
  find: 43.36,
  cta: 44.25, // «نزّلها على Sparr»
  cta2: 44.76,
};

/* ------------------------------------------------------------ the cuts -- */

export type Stage = "gym" | "city";
/** which world is on, and the cross-fade between them (0 = gym, 1 = city) */
export const X = {
  out1: [10.58, 10.98] as [number, number], // the roof pulls out into the city
  in1: [27.5, 27.9] as [number, number], // push into the pin: the gym again
  whip: 30.0, // hard whip back to the city
  in2: [40.5, 40.9] as [number, number], // push into the pin: the full room
};
export const cityMix = (t: number) => {
  if (t < X.in1[0]) return ss(X.out1[0], X.out1[1], t);
  if (t < X.whip) return 1 - ss(X.in1[0], X.in1[1], t);
  return 1 - ss(X.in2[0], X.in2[1], t);
};
export type GymWorld = "G0" | "G6" | "G10";
export const gymWorld = (t: number): GymWorld => (t < 20 ? "G0" : t < 35 ? "G6" : "G10");

/* ----------------------------------------------------------- the clock -- */
/** hours since today 00:00. 21 = tonight 21:00, 41 = tomorrow 17:00, 43 = tomorrow 19:00 */
export const CLOCK: [number, number][] = [
  [10.8, 8],
  [13.3, 17],
  [13.56, 17],
  [15.2, 21],
  [K.but, 21],
  [22.8, 41],
  [X.whip + 0.05, 41],
  [30.9, 21], // the rewind
  [K.plan, 21],
  [36.3, 43],
];
export const SESSION_H = 43; // tomorrow 19:00
export const LATE_H = 41; // posted tomorrow 17:00: two hours before
export const NIGHT_H = 21; // posted tonight 21:00: twenty-two hours before
export const clockAt = (t: number) => (t < 10.2 ? 19 : keys(t, CLOCK));
/** how fast the clock is turning, hours per second (signed) */
export const clockSpeed = (t: number) => (clockAt(t + 0.02) - clockAt(t - 0.02)) / 0.04;
/** 0 = deep night, 1 = full day: lights the streets */
export const dayAt = (h: number) => {
  const d = ((h % 24) + 24) % 24;
  return ss(5.5, 8, d) * (1 - ss(17, 19.5, d));
};

/* ------------------------------------------------------------ the city -- */

export const YOU: [number, number] = DOTS.you as [number, number];
export const PTS: [number, number][] = DOTS.dots as [number, number][];
export const NP = PTS.length;
export const distYou = (i: number) => Math.hypot(PTS[i][0] - YOU[0], PTS[i][1] - YOU[1]);

const LAT0 = 31.9539;
const LON0 = 35.9106;
const KX = Math.cos((LAT0 * PI) / 180) * 111.32;
export const geo = (lat: number, lon: number): [number, number] => [(lon - LON0) * KX, -(lat - LAT0) * 110.57];

/** where a day pulls people: the university, the offices, everything else */
export const HUBS: { ar: string; at: [number, number]; t: number }[] = [
  { ar: "جامعة", at: [-3.2, -4.7], t: K.uni },
  { ar: "شغل", at: [-1.3, -2.0], t: K.work },
  { ar: "التزامات", at: [-5.9, 0.5], t: K.duties },
];
export const CTR: [number, number] = [-3.55, -2.0];

/** which hub a light goes to in the day */
export const hubOf = (i: number) => {
  // mostly the nearest, sometimes another: a city is not tidy
  let best = 0;
  let bd = 1e9;
  HUBS.forEach((h, k) => {
    const d = Math.hypot(PTS[i][0] - h.at[0], PTS[i][1] - h.at[1]) * (0.75 + 0.5 * rnd(i, 7 + k));
    if (d < bd) {
      bd = d;
      best = k;
    }
  });
  return best;
};
const HUB_OF = PTS.map((_, i) => hubOf(i));
const HUB_SPOT = PTS.map((_, i): [number, number] => {
  const h = HUBS[HUB_OF[i]].at;
  const a = rnd(i, 3) * PI * 2;
  const r = 0.08 + 0.42 * Math.sqrt(rnd(i, 4));
  return [h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r];
});

/** 0 = at home, 1 = at the hub */
export const commute = (i: number, t: number) => {
  const g = HUB_OF[i];
  const j = rnd(i, 5) * 0.25;
  const day1 = ss(HUBS[g].t - 0.05 + j, HUBS[g].t + 0.6 + j, t) * (1 - ss(13.7 + j * 2, 14.9 + j * 2, t));
  const day2 = ss(21.5 + g * 0.12 + j, 22.45 + g * 0.12 + j, t) * (1 - ss(X.whip + 0.05 + j, X.whip + 0.8 + j, t));
  return Math.max(day1, day2);
};

/** the ones who want to train tomorrow */
export const WANTS = PTS.map((_, i) => rnd(i, 11) < 0.55 && distYou(i) < 9);
/** the five who join: wanters near the pin, not on top of it */
export const JOIN: number[] = PTS.map((_, i) => i)
  .filter((i) => WANTS[i] && distYou(i) > 0.7 && distYou(i) < 3.6 && PTS[i][1] < YOU[1] + 0.4 && PTS[i][1] > YOU[1] - 2.7 && Math.abs(PTS[i][0] - YOU[0]) < 1.55)
  .sort((a, b) => rnd(a, 21) - rnd(b, 21))
  .slice(0, 5)
  .sort((a, b) => distYou(a) - distYou(b));
const JOIN_AT = new Map(JOIN.map((d, k) => [d, k]));
/** the ones asking «بكرا؟» tonight */
export const ASK: number[] = PTS.map((_, i) => i)
  .filter((i) => WANTS[i] && distYou(i) > 1.2 && distYou(i) < 5.2 && !JOIN_AT.has(i) && PTS[i][1] < YOU[1] + 0.6 && PTS[i][1] > CTR[1] - 2.4 && Math.abs(PTS[i][0] - CTR[0]) < 2.6)
  .sort((a, b) => rnd(a, 31) - rnd(b, 31))
  .slice(0, 5);

export const PIN = {
  late: K.session, // lands
  lateOff: X.whip + 0.05,
  night: K.let,
  wave0: K.let + 0.15,
  waveV: 5.2, // km/s
  lateV: 3.0,
};
export const joinT = (k: number) => 35.2 + k * 0.15;
export const JOIN_D = 0.72;
export const arriveT = (k: number) => joinT(k) + JOIN_D;
export const joined = (t: number) => JOIN.filter((_, k) => t >= arriveT(k) - 0.04).length;
/** the late pings: one every 0.8 s, nobody under them */
export const LATE_PINGS = [0.12, 0.92, 1.72, 2.52, 3.32].map((d) => PIN.late + d);

export const dotPos = (i: number, t: number): [number, number] => {
  const [x, z] = PTS[i];
  const k = JOIN_AT.get(i);
  if (k !== undefined && t > joinT(k)) {
    const u = ss(joinT(k), arriveT(k), t);
    const a = (k / JOIN.length) * PI * 2 + 0.5;
    return [lerp(x, YOU[0] + Math.cos(a) * 0.16, u), lerp(z, YOU[1] + Math.sin(a) * 0.16, u)];
  }
  const c = commute(i, t);
  if (c <= 0) return [x, z];
  const [hx, hz] = HUB_SPOT[i];
  return [lerp(x, hx, c), lerp(z, hz, c)];
};

/** brightness, redness, size of light i at t */
export const dotState = (i: number, t: number) => {
  const c = commute(i, t);
  const dy = distYou(i);
  const tw = 0.85 + 0.15 * Math.sin(t * 2.1 + i * 1.7);
  // born as the roof pulls out
  const born = ss(10.7 + dy * 0.05, 11.1 + dy * 0.05, t);
  let b = (1 - 0.6 * c) * tw * born;
  let red = 0;
  let size = 1;
  if (WANTS[i]) {
    // «عشرات المقاتلين بدهم يلعبوا»: a wave from the centre turns them on
    const w = ss(K.dozens + dy * 0.13, K.dozens + dy * 0.13 + 0.35, t);
    const flash = Math.exp(-Math.pow((t - (K.dozens + dy * 0.13 + 0.2)) / 0.22, 2));
    red = w * (1 - c);
    size += 0.7 * red + 1.2 * flash;
    b += 0.5 * red + 1.4 * flash;
    // the good ping finds them
    const hit = PIN.wave0 + dy / PIN.waveV;
    const seen = Math.exp(-Math.pow((t - hit - 0.12) / 0.2, 2)) * (t > PIN.wave0 ? 1 : 0);
    const kept = ss(hit, hit + 0.2, t);
    size += 1.9 * seen + 0.25 * kept;
    b += 2.2 * seen + 0.25 * kept;
    red = Math.max(red, kept * (1 - c));
  }
  // «ما في ناس»: they are all there. Every light answers at once.
  const here = Math.exp(-Math.pow((t - (K.nas + 0.1)) / 0.3, 2));
  b += 1.5 * here;
  size += 0.9 * here;
  const jk = JOIN_AT.get(i);
  if (jk !== undefined && t > joinT(jk)) {
    size += 0.6;
    b += 0.6;
    red = 1;
  }
  return { b, red, size, c };
};

/* -------------------------------------------------------- city camera -- */
export type CityCam = { x: number; z: number; d: number; el: number; az: number };
const CAMK: [number, CityCam][] = [
  [10.55, { x: YOU[0], z: YOU[1], d: 0.7, el: 88, az: 0 }],
  [11.7, { x: CTR[0], z: CTR[1], d: 19, el: 64, az: 0 }],
  [17.75, { x: CTR[0], z: CTR[1], d: 18, el: 62, az: 6 }],
  [21.36, { x: -3.7, z: -1.9, d: 16.5, el: 60, az: 9 }],
  [24.4, { x: -3.95, z: -2.2, d: 11, el: 55, az: 13 }],
  [27.35, { x: YOU[0] + 0.1, z: YOU[1] - 0.95, d: 7, el: 54, az: 16 }],
  [27.9, { x: YOU[0], z: YOU[1], d: 0.6, el: 87, az: 16 }],
  [29.99, { x: YOU[0], z: YOU[1], d: 0.6, el: 87, az: 16 }],
  [30.0, { x: CTR[0], z: CTR[1] + 0.3, d: 17, el: 62, az: -8 }],
  [33.0, { x: -3.8, z: -1.6, d: 13, el: 58, az: -4 }],
  [36.4, { x: YOU[0] + 0.2, z: YOU[1] - 1.1, d: 8.2, el: 54, az: 3 }],
  [40.35, { x: YOU[0] + 0.1, z: YOU[1] - 1.0, d: 7.4, el: 54, az: 7 }],
  [40.9, { x: YOU[0], z: YOU[1], d: 0.6, el: 87, az: 7 }],
];
export const cityCam = (t: number): CityCam => {
  const f = (pick: (c: CityCam) => number) => keys(t, CAMK.map(([tt, c]) => [tt, pick(c)] as [number, number]));
  // distance eases in log space so a push-in keeps its speed to the end
  const d = Math.exp(keys(t, CAMK.map(([tt, c]) => [tt, Math.log(c.d)] as [number, number])));
  return { x: f((c) => c.x), z: f((c) => c.z), d, el: f((c) => c.el), az: f((c) => c.az) + Math.sin(t * 0.5) * 0.6 };
};

/* ------------------------------------------------------------- the gym -- */

export type Who = "H" | "A" | "B" | "C" | "D" | "E";
export const WHO: Who[] = ["H", "A", "B", "C", "D", "E"];
export const STATION: Record<Who, { x: number; z: number; f: number }> = {
  H: { x: 0, z: 0, f: FX },
  A: { x: 0, z: -2.1, f: FX },
  B: { x: 0, z: 2.1, f: FX },
  C: { x: 2.6, z: -1.2, f: FPX },
  D: { x: 2.6, z: 1.2, f: FPX },
  E: { x: -2.8, z: -1.2, f: FX },
};
export const BAG_D = 0.95;
export const BAG = { top: 2.35, len: 1.2, r: 0.2 };
export const bagOf = (w: Who) => {
  const s = STATION[w];
  return { x: s.x + Math.sin(s.f) * BAG_D, z: s.z + Math.cos(s.f) * BAG_D, dir: Math.sin(s.f) };
};
export type Cast = Record<Who, ReachActor>;
export type BagHit = { who: Who; t: number; k: number };
const PHASE: Record<Who, number> = { H: 0, A: 1.4, B: 2.6, C: 0.7, D: 3.3, E: 1.9 };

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
const wait = (a: ReachActor, t0: number, t1: number) => {
  a.alive.go(t0, t1, 0);
  a.bounce.go(t0, t1, 0);
  a.guardUp.go(t0, t1, -0.22);
  a.heels.go(t0, t1, 0);
  a.sway.go(t0, t1, 0.15);
};
const live = (a: ReachActor, t0: number, t1: number, bounce = 0.014) => {
  a.alive.go(t0, t1, 1);
  a.bounce.go(t0, t1, bounce);
  a.guardUp.go(t0, t1, 0);
  a.heels.go(t0, t1, 0.5);
  a.sway.go(t0, t1, 1);
};
const touch = (a: ReachActor, b: ReachActor, t: number) => {
  a.punch(t, "jab", 0.55, 2.2);
  b.punch(t, "jab", 0.55, 2.2);
};

/* G0 · 0–10.6: one man, five empty spots. He waits; he looks to the door; he looks at you. */
export const G0 = gym();
{
  const h = G0.H;
  wait(h, -1, -0.9);
  // «وما حدا إجا؟» a look over the shoulder, toward where they would come from
  h.pivot(0.75, 0.5, 0.8);
  h.lean.go(0.75, 1.2, 0.04);
  h.pivot(2.0, 0.5, -0.8);
  h.lean.go(2.0, 2.5, 0);
  // the question is to you: a small breath of life
  h.sway.go(2.6, 3.2, 0.6);
  h.alive.go(2.6, 3.4, 0.5);
}

/* G6 · 27.6–30: «بدك ناس تنضم لسيشنك؟» the hands come up. The decision. */
export const G6 = gym();
export const RISE = K.join0 - 0.25;
{
  const h = G6.H;
  wait(h, -1, -0.9);
  h.guardUp.go(RISE, RISE + 0.6, 0);
  h.heels.go(RISE + 0.15, RISE + 0.7, 0.7);
  h.alive.go(RISE + 0.2, RISE + 0.8, 1);
  h.bounce.go(RISE + 0.3, RISE + 0.9, 0.016);
  h.sway.go(RISE + 0.2, RISE + 0.8, 1);
  h.lean.go(RISE, RISE + 0.5, 0.04);
}

/* G10 · 40.6–end: the same room, full. Pairs working; a new man walks over and they touch. */
export const G10 = gym();
export const HITS10: BagHit[] = [];
export const TOUCH = K.find - 0.1; // gloves meet on «تلاقيك»
export const PAIRS10: [Who, Who][] = [
  ["H", "A"],
  ["B", "E"],
  ["C", "D"],
];
{
  const pl = (w: Who, x: number, z: number, f: number) => place(G10[w], x, z, f);
  // the hero stays at his spot; the others have come to the room
  pl("H", 0.0, 0.0, PI); // faces -z, toward A
  pl("A", 0.0, -2.0, 0); // will walk in
  pl("B", -1.0, 1.9, FX);
  pl("E", -2.15, 1.9, FPX);
  pl("C", 2.6, -0.75, 0);
  pl("D", 2.6, 0.4, PI);
  for (const w of WHO) live(G10[w], -1, -0.9, 0.012);
  const paw = (a: ReachActor, b: ReachActor, t0: number, n: number) => {
    for (let k = 0; k < n; k++) {
      a.punch(t0 + k * 1.05, "jab", 0.5, 1.5);
      b.punch(t0 + 0.52 + k * 1.05, k % 2 ? "cross" : "jab", 0.5, 1.5);
    }
  };
  paw(G10.B, G10.E, 40.7, 7);
  paw(G10.C, G10.D, 40.95, 6);
  // A walks to the hero: three steps, then the gloves
  const a = G10.A;
  a.shuffle(41.9, [0, 1], 0.36, 0.34);
  a.shuffle(42.3, [0, 1], 0.36, 0.34);
  a.shuffle(42.7, [0, 1], 0.2, 0.3);
  touch(G10.H, a, TOUCH - 0.42);
  // and they start
  paw(G10.H, a, TOUCH + 0.75, 3);
}

export const castOf = (w: GymWorld): Cast => (w === "G0" ? G0 : w === "G6" ? G6 : G10);
/** who is in the room */
export const present = (w: GymWorld): Who[] => (w === "G10" ? WHO : ["H"]);

/* ------------------------------------------------------------- the UI -- */
export const U = {
  poll: { in: 4.4, title: K.you, a: K.decide, b: K.or, pick: K.exactly, out: 10.55 },
  hubsOut: 13.75,
  ask: { in: K.know - 0.15, out: 17.9 },
  bar: { lateIn: K.because, lateOut: 27.45, nightIn: 33.25, nightOut: 36.45 },
  phone1: { in: 30.88, row: K.tomorrow + 0.2, row2: K.after + 0.02, back: 32.64, out: 32.8 },
  wordmark: { in: K.sparr, out: 37.45 },
  phone2: { in: 37.3, host: K.host, publish: K.reach, invites: K.reach + 0.12, send: 39.74, out: 40.5 },
  endIn: 45.72,
};

/* bounds: actors that must not overlap */
export const PAIRS: [string, ReachActor, ReachActor, number, number][] = [["G10ha", G10.H, G10.A, 40.6, END_SECONDS]];
