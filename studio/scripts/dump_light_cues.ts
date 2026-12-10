import * as T from "../src/SparrLightReel/timeline";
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
    // pan: the hero is screen-right; in the two-worlds shot the Dog House is right, Thailand left
    const pan = w === "W2" ? (i < 2 ? 0.3 : -0.3) : i === 0 ? 0.18 : -0.18;
    const far = w === "W2" ? 0.55 : 1;
    for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ w, pan, far, t: p.t, kind: p.kind, power: p.power, slow: p.slow });
    for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ w, pan, far, t1: s.t1 });
    for (const p of a.pushes) if (p.t >= t0 && p.t < t1) pushes.push({ w, pan, far, t: p.t, mag: p.mag });
    for (const p of a.parries) if (p.t >= t0 && p.t < t1) parries.push({ w, pan, far, t: p.t });
    for (const p of a.pulls) if (p.t >= t0 && p.t < t1) pulls.push({ w, pan, far, t: p.t });
    for (const p of a.rolls) if (p.t >= t0 && p.t < t1) rolls.push({ w, pan, far, t: p.t });
    for (const p of a.bodyHooks) if (p.t >= t0 && p.t < t1) bodyHooks.push({ w, pan, far, t: p.t, power: p.power, slow: p.slow });
    for (const p of a.feints) if (p.t >= t0 && p.t < t1) feints.push({ w, pan, far, t: p.t });
  });
}
const clock: [number, number][] = [];
for (let t = T.U.clock.in; t <= T.U.clock.out; t += 1 / 240) clock.push([+t.toFixed(4), T.clockSec(t)]);
const out = {
  punches,
  steps,
  pushes,
  parries,
  pulls,
  rolls,
  bodyHooks,
  feints,
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && !T.SOFT_CUTS.includes(t)),
  cuts: T.CUTS,
  clock,
  U: T.U,
  D0: T.D0,
  D2: T.D2,
  D3: T.D3,
  D5: T.D5,
  D6: T.D6,
  D7: T.D7,
  D9: T.D9,
  K: T.K,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(punches.length, steps.length, pushes.length, parries.length);
