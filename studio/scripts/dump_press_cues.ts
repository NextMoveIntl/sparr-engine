import * as T from "../src/SparrPressReel/timeline";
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
    for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ w, pan, t1: s.t1, d: Math.hypot(s.x, s.z) });
    for (const p of a.pushes) if (p.t >= t0 && p.t < t1) pushes.push({ w, pan, t: p.t, mag: p.mag, body: T.BODY.some((x) => Math.abs(x - p.t) < 0.02) });
    for (const p of a.parries) if (p.t >= t0 && p.t < t1) parries.push({ w, pan, t: p.t });
    for (const p of a.pulls) if (p.t >= t0 && p.t < t1) pulls.push({ w, pan, t: p.t });
    for (const p of a.rolls) if (p.t >= t0 && p.t < t1) rolls.push({ w, pan, t: p.t });
    for (const p of a.bodyHooks) if (p.t >= t0 && p.t < t1) bodyHooks.push({ w, pan, t: p.t, power: p.power, slow: p.slow });
    for (const p of a.feints) if (p.t >= t0 && p.t < t1) feints.push({ w, pan, t: p.t });
  });
}
const ropes: [number, number][] = [];
for (const R of [T.ROPE_A, T.ROPE_E, T.ROPE_F, T.ROPE_J]) for (const h of R.hits) ropes.push(h);
const rounds: [number, number][] = [];
let last = 0;
for (let t = T.DF.roundsIn; t <= T.DF.ten + 0.1; t += 1 / 120) {
  const r = T.roundAt(t);
  if (r !== last) rounds.push([+t.toFixed(3), r]);
  last = r;
}
const out = {
  punches, steps, pushes, parries, pulls, rolls, bodyHooks, feints, ropes, rounds,
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && !T.SOFT_CUTS.includes(t)),
  cuts: T.CUTS,
  U: T.U, K: T.K,
  DA: T.DA, DC: T.DC, DD: T.DD, DE: T.DE, DF: T.DF, DG: T.DG, DH: T.DH, DJ: T.DJ,
  TOLL: T.TOLL, BAG_HITS: T.BAG_HITS, POINTS: T.POINTS, MINI: T.MINI, SHAKES: T.SHAKES,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(punches.length, steps.length, pushes.length, parries.length, ropes.length, rounds.length);
