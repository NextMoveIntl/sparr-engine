import * as T from "../src/SparrDetailsReel/timeline";
import type { DetailActor } from "../src/SparrDetailsReel/actor";
import * as fs from "node:fs";

/** every punch, parry, planted step and landed blow in the picture, in real seconds */
const cut = (id: T.WorldId) => T.CUTS.find(([, w]) => w === id)![0];
const nextCut = (id: T.WorldId) => {
  const i = T.CUTS.findIndex(([, w]) => w === id);
  return T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
};
const who: [string, DetailActor, T.WorldId][] = [];
for (const [, id] of T.CUTS) {
  const c = T.castOf(id);
  if (c.h) who.push(["H", c.h, id]);
  if (c.o) who.push(["O", c.o, id]);
  if (id === "W7") T.W7.others.forEach((o, i) => who.push([`X${i}`, o.a, id]));
}
const punches: any[] = [], steps: any[] = [], pushes: any[] = [], parries: any[] = [], pulls: any[] = [], rolls: any[] = [];
for (const [n, a, w] of who) {
  const t0 = cut(w);
  const t1 = nextCut(w);
  for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ who: n, w, t: p.t, kind: p.kind, power: p.power, slow: p.slow, ghost: w === "W4" && n === "O" });
  for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ who: n, t1: s.t1 });
  for (const p of a.pushes) if (p.t >= t0 && p.t < t1) pushes.push({ who: n, t: p.t, mag: p.mag });
  for (const p of a.parries) if (p.t >= t0 && p.t < t1) parries.push({ who: n, t: p.t });
  for (const p of a.pulls) if (p.t >= t0 && p.t < t1) pulls.push({ who: n, t: p.t });
  for (const p of a.rolls) if (p.t >= t0 && p.t < t1) rolls.push({ who: n, t: p.t });
}
const out = {
  punches,
  steps,
  pushes,
  parries,
  pulls,
  rolls,
  bag: [...T.BAG_HITS0, ...T.BAG_HITS6],
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && !T.SOFT_CUTS.includes(t)),
  U: T.U,
  D1: T.D1,
  D2: T.D2,
  D3: T.D3,
  D4: T.D4,
  D5: T.D5,
  D7: T.D7,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(punches.length, steps.length, pushes.length, parries.length);
