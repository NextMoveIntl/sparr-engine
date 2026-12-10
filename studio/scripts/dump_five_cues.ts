import * as T from "../src/SparrFiveReel/timeline";
import type { Actor } from "../src/SparrFiveReel/actor";
import * as fs from "node:fs";

/** every punch, planted step and hit in the picture, in REAL seconds (W4's τ mapped back) */
const inv4 = (tau: number) => (tau < T.tau4(T.W4_STOP) ? 19.62 + (tau - 19.62) / T.W4_K : T.W4_STOP + (tau - T.tau4(T.W4_STOP)));
const who: [string, Actor, number, number, ((x: number) => number)?][] = [
  ["H", T.H0, 0, 6.58], ["H", T.H1, 6.58, 11.3], ["H", T.H2, 11.3, 15.26], ["O", T.O2, 11.3, 15.26],
  ["H", T.H3, 15.26, 19.62], ["O", T.O3, 15.26, 19.62], ["H", T.H4, 19.62, T.tau4(25.18), inv4],
  ["H", T.H5, 25.18, 42.98], ["O", T.O5, 25.18, 30.45], ["CL", T.CL, 30.45, 40.5],
  ["H", T.HA, 42.98, 44.48], ["O", T.PA, 42.98, 44.48], ["H", T.HB, 44.48, 46.38], ["O", T.PB, 44.48, 46.38],
  ["H", T.HC, 46.38, 47.74], ["O", T.PC, 46.38, 47.74], ["H", T.HD, 47.74, 51.0],
  ["H", T.HZ, 57.2, 61.62], ["O", T.RZ, 57.2, 61.62],
];
const punches: any[] = [], steps: any[] = [], pushes: any[] = [];
for (const [n, a, t0, t1, map] of who) {
  const m = map ?? ((x: number) => x);
  const sp = map ? 1 / T.W4_K : 1;
  for (const p of a.punches) if (p.t >= t0 && p.t < t1) punches.push({ who: n, t: m(p.t), kind: p.kind, power: p.power, slow: p.slow * (m(p.t) < T.W4_STOP && map ? sp : 1) });
  for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ who: n, t1: m(s.t1), h: s.h });
  for (const p of a.pushes) if (p.t >= t0 && p.t < t1) pushes.push({ who: n, t: m(p.t), mag: p.mag });
}
const out = {
  punches, steps, pushes,
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && t !== 25.18),
  loops: T.LOOPS, sync: T.SYNC, pins: T.PINS.map((p) => p.at), touch: T.TOUCH,
  clones: Array.from({ length: T.CLONES }, (_, i) => T.cloneAt(i).appear).filter((x) => x > 0),
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(punches.length, steps.length, pushes.length);
