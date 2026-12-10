import * as T from "../src/SparrKickReel/timeline";
import type { KickActor } from "../src/SparrKickReel/kick";
import * as fs from "node:fs";

/** every punch, kick, step, slip and floor event in the picture, in REAL seconds (the actors' clocks are warped) */
type Ev = Record<string, unknown>;
const steps: Ev[] = [], feints: Ev[] = [], slips: Ev[] = [], ducks: Ev[] = [];
const HP = 0.18;
const ids = Object.keys(T.T_).map((k) => k.slice(1)).concat(["A", "Z"]) as T.WorldId[];
for (const id of ids) {
  const [t0, t1] = T.spans(id);
  const S = T.sceneOf(id);
  const add = (a: KickActor | null, pan: number) => {
    if (!a) return;
    const real = (x: number) => S.W.inv(x);
    const inside = (x: number) => x >= t0 + 0.05 && x < t1;
    for (const f of [a.lead, a.rear]) for (const s of f.steps) { const r = real(s.t1); if (inside(r)) steps.push({ w: id, pan, t: r }); }
    for (const p of a.feints) { const r = real(p.t); if (inside(r)) feints.push({ w: id, pan, t: r }); }
    for (const p of a.slips) { const r = real(p.t + 0.27); if (inside(r)) slips.push({ w: id, pan, t: r }); }
    const dk = a.duck.keys;
    for (let i = 1; i < dk.length; i++) if (dk[i][1] > 0.9 && dk[i - 1][1] < 0.5) { const r = real(dk[i - 1][0]); if (inside(r)) ducks.push({ w: id, pan, t: r }); }
  };
  add(S.p, HP);
  add(S.a, -HP);
}
const hits = T.HITS.map((h) => {
  const S = T.sceneOf(h.w);
  return { ...h, pan: h.by === "p" ? HP : -HP, slow: (h.slow ?? 1) / Math.max(0.05, S.W.rate(h.t - 0.05)) };
});
const kicks = T.KICKS.map((k) => {
  const S = T.sceneOf(k.w);
  return { w: k.w, t: k.t, on: k.on, mag: k.mag, pan: k.by === "p" ? HP : -HP, slow: k.slow / Math.max(0.05, S.W.rate(k.t - 0.05)) };
});
const slows: [number, number, number][] = [];
for (const id of ids) for (const [s, e, r] of T.sceneOf(id).W.segs) slows.push([s, e, r]);
// the floor: when it starts to turn over in each world, how long, and which way
const flips: Ev[] = [];
for (const id of ids) {
  if (id === "Z") continue;
  const [t0, t1] = T.spans(id);
  let start = -1;
  let prev = T.floorAt(id, t0).k;
  const k0 = prev;
  for (let t = t0; t < t1; t += 1 / 60) {
    const k = T.floorAt(id, t).k;
    if (start < 0 && Math.abs(k - k0) > 0.002) start = t;
    if (start >= 0 && Math.abs(k - prev) < 1e-6 && Math.abs(k - k0) > 0.9) { flips.push({ w: id, t: start, d: t - start, to: k > 0.5 ? "mats" : "canvas" }); break; }
    prev = k;
  }
}
const out = {
  hits, kicks, steps, feints, slips, ducks, slows, flips,
  cuts: T.CUTS, T: T.T_, K: T.K, split: T.SPLIT_END,
  DC: T.DC, DD: T.DD, DS1: T.DS1, DS2: T.DS2, DT1: T.DT1, DT2: T.DT2, DU1: T.DU1, DU2: T.DU2, DF: T.DF, DG: T.DG, DJ: T.DJ, PHONE: T.PHONE, U: T.U,
  bag: T.BAG_HITS,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(hits.length, "punches", hits.filter((h) => h.on === "head").length, "on the face;", kicks.length, "kicks", kicks.filter((k) => k.on === "thigh").length, "on the thigh;", steps.length, "steps", flips.length, "floor turns", slows.length, "slowed stretches");
