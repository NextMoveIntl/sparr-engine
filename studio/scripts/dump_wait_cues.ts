import * as T from "../src/SparrWaitReel/timeline";
import * as fs from "node:fs";

/** every punch, planted step and bag hit in the picture, in real seconds */
const casts: [T.WorldId, T.Cast, number, number][] = [
  ["W0", T.W0, 0, 2.26], ["W1", T.W1, 2.26, 5.23], ["W2", T.W2, 5.23, 7.65], ["W3", T.W3, 7.65, 11.4],
  ["W4", T.W4, 11.4, 16.33], ["W5", T.W5, 16.33, 21.6], ["W6", T.W6, 21.6, 25.9], ["W7", T.W7, 25.9, 33.71],
  ["W10", T.W10, 41.18, 43.83], ["W11", T.W11, 43.83, 48],
];
const punches: any[] = [], steps: any[] = [];
for (const [w, c, t0, t1] of casts) for (const who of T.WHO) {
  const a = c[who];
  for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ who, w, t: p.t, kind: p.kind, power: p.power, slow: p.slow });
  for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ who, t1: s.t1 });
}
const bag = [...T.HITS3, ...T.HITS5, ...T.HITS6].filter((h) => {
  const w = T.worldOf(h.t);
  return (w === "W3" && T.HITS3.includes(h)) || (w === "W5" && T.HITS5.includes(h)) || (w === "W6" && T.HITS6.includes(h));
});
const out = {
  punches, steps, bag,
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && t !== 33.71 && t !== 25.9),
  clocks0: [0.0], clocks6: T.CLOCKS6, stop: T.WHO_STARTS,
  touches: [T.STEP.touch + 0.42, T.INVITE.you, T.INVITE.them],
  near: T.NEAR, phone: T.PHONE, step: T.STEP, end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(punches.length, steps.length, bag.length);
