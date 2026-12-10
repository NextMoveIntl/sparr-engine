import * as T from "../src/SparrFastReel/timeline";
import type { FastActor } from "../src/SparrFastReel/actor";
import * as fs from "node:fs";

/** every punch, step, slip and clock event in the picture, in REAL seconds (the actors' clocks are warped) */
type Ev = Record<string, unknown>;
const steps: Ev[] = [], parries: Ev[] = [], pulls: Ev[] = [], feints: Ev[] = [], slips: Ev[] = [];
const HP = 0.18;
const spans: Record<string, [number, number]> = {};
for (const [i, [t0, id]] of T.CUTS.entries()) {
  const t1 = T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
  spans[id] = [t0, t1];
  const S = T.sceneOf(id);
  const add = (a: FastActor | null, pan: number) => {
    if (!a) return;
    const real = (x: number) => S.W.inv(x);
    const inside = (x: number) => x >= t0 + 0.05 && x < t1;
    for (const f of [a.lead, a.rear]) for (const s of f.steps) { const r = real(s.t1); if (inside(r)) steps.push({ w: id, pan, t: r }); }
    for (const p of a.parries) { const r = real(p.t); if (inside(r)) parries.push({ w: id, pan, t: r }); }
    for (const p of a.pulls) { const r = real(p.t); if (inside(r)) pulls.push({ w: id, pan, t: r }); }
    for (const p of a.feints) { const r = real(p.t); if (inside(r)) feints.push({ w: id, pan, t: r }); }
    for (const p of a.slips) { const r = real(p.t + 0.27); if (inside(r)) slips.push({ w: id, pan, t: r }); }
  };
  add(S.p, HP);
  add(S.a, -HP);
}
const hits = T.HITS.map((h) => {
  const S = T.sceneOf(h.w);
  return { ...h, pan: h.by === "p" ? HP : -HP, slow: (h.slow ?? 1) / Math.max(0.05, S.W.rate(h.t - 0.05)) };
});
const slows: [number, number, number][] = [];
for (const id of Object.keys(spans)) for (const [s, e, r] of T.sceneOf(id as T.WorldId).W.segs) slows.push([s, e, r]);
// the clock: when it shows, when its red lap rings, when the red hand is stopped dead, each round mark
const clock: Ev[] = [];
let prev = T.clockAt(0);
for (let f = 1; f < T.DURATION; f++) {
  const t = f / T.FPS;
  const c = T.clockAt(t);
  if (c.a > 0.5 && prev.a <= 0.5) clock.push({ k: "in", t });
  if (c.ring > 0.6 && prev.ring <= 0.6) clock.push({ k: "ring", t: t - 0.12 });
  if (c.strain > 0.5 && prev.strain <= 0.5) clock.push({ k: "jam", t });
  if (c.round > 0 && Math.floor(c.round + 0.001) > Math.floor(prev.round + 0.001) && prev.round > 0) clock.push({ k: "round", t, n: Math.floor(c.round + 0.001) });
  prev = c;
}
const out = {
  hits, steps, parries, pulls, feints, slips, slows, clock,
  hops: T.HOPS,
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && !T.SOFT_CUTS.includes(t)),
  softs: T.SOFT_CUTS,
  cuts: T.CUTS, T: T.T_, K: T.K,
  DA: T.DA, DB: T.DB, DC: T.DC, DD: T.DD, DE: T.DE, DF: T.DF, DG: T.DG, DJ: T.DJ, PHONE: T.PHONE, U: T.U,
  race: [T.RACE_B, T.RACE_C],
  bag: T.BAG_HITS,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(hits.length, "punches", hits.filter((h) => h.on === "head").length, "on the face", steps.length, "steps", slips.length, "slips", clock.length, "clock events");
