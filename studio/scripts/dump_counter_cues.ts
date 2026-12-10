import * as T from "../src/SparrCounterReel/timeline";
import * as fs from "node:fs";

/** every punch, parry, planted step and landed blow in the picture, in real seconds */
const nextCut = (id: T.WorldId) => {
  const i = T.CUTS.findIndex(([, w]) => w === id);
  return T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
};
const punches: any[] = [], steps: any[] = [], pushes: any[] = [], parries: any[] = [], pulls: any[] = [], rolls: any[] = [], bodyHooks: any[] = [], feints: any[] = [];
for (const [t0, w] of T.CUTS) {
  const t1 = nextCut(w);
  T.menOf(w).forEach((a, i) => {
    // pan: the hero is screen-right
    const pan = i === 0 ? 0.18 : -0.18;
    for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ w, pan, t: p.t, kind: p.kind, power: p.power, slow: p.slow });
    for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ w, pan, t1: s.t1 });
    for (const p of a.pushes) if (p.t >= t0 && p.t < t1) pushes.push({ w, pan, t: p.t, mag: p.mag, body: false });
    for (const p of a.parries) if (p.t >= t0 && p.t < t1) parries.push({ w, pan, t: p.t });
    for (const p of a.pulls) if (p.t >= t0 && p.t < t1) pulls.push({ w, pan, t: p.t });
    for (const p of a.rolls) if (p.t >= t0 && p.t < t1) rolls.push({ w, pan, t: p.t });
    for (const p of a.feints) if (p.t >= t0 && p.t < t1) feints.push({ w, pan, t: p.t });
  });
}
const out = {
  punches, steps, pushes, parries, pulls, rolls, bodyHooks, feints, ropes: [],
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && !T.SOFT_CUTS.includes(t)),
  cuts: T.CUTS,
  U: T.U, K: T.K,
  DA: T.DA, DB: T.DB, DJ: T.DJ,
  BAG_HITS: T.BAG_HITS, MISSES: T.MISSES,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(punches.length, steps.length, pushes.length, parries.length, feints.length);
