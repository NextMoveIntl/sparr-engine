import * as T from "../src/SparrStancesReel/timeline";
import type { Actor } from "../src/SparrStancesReel/actor";
import * as fs from "node:fs";

const who: [string, Actor, number, number][] = [
  ["H", T.H, 0, 83.65], ["O", T.O, 18, 83.65],
  ["HB", T.HB, 83.65, 89.92], ["HC", T.HC, 89.9, 93.8], ["OC", T.OC, 89.9, 93.8],
  ["HD", T.HD, 93.8, 100.3], ["D1", T.D1, 93.8, 95.97], ["D2", T.D2, 95.97, 98.0], ["D3", T.D3, 98.0, 100.3],
  ["HE", T.HE, 100.3, 103],
];
const punches: any[] = [], steps: any[] = [], pushes: any[] = [];
for (const [n, a, t0, t1] of who) {
  for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t <= t1) punches.push({ who: n, t: p.t, kind: p.kind, power: p.power, slow: p.slow });
  for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 <= t1) steps.push({ who: n, t0: s.t0, t1: s.t1, h: s.h });
  for (const p of a.pushes) if (p.t >= t0 && p.t <= t1) pushes.push({ who: n, t: p.t, mag: p.mag });
}
fs.writeFileSync(process.argv[2], JSON.stringify({ punches, steps, pushes, bag: [] }, null, 1));
console.log(punches.length, steps.length, pushes.length);
