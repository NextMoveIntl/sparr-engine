import * as T from "../src/SparrReachReel/timeline";
import type { ReachActor } from "../src/SparrReachReel/heels";
import * as fs from "node:fs";

/** every punch, planted step and landed blow in the picture, in real seconds */
const cut = (id: T.WorldId) => T.CUTS.find(([, w]) => w === id)![0];
const nextCut = (id: T.WorldId) => {
  const i = T.CUTS.findIndex(([, w]) => w === id);
  return T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
};
const who: [string, ReachActor, T.WorldId][] = [
  ["H", T.W0.h, "W0"], ["O", T.W0.o, "W0"],
  ["H", T.W1.h, "W1"], ["O", T.W1.o, "W1"],
  ["H", T.W2.h, "W2"], ["O", T.W2.o, "W2"],
  ["H", T.W3.h, "W3"],
  ["H", T.W4.h, "W4"], ["O", T.W4.o, "W4"],
  ["H", T.W5.h, "W5"], ["O", T.W5.o, "W5"],
  ["H", T.W6.h, "W6"], ["O", T.W6.o, "W6"],
  ["H", T.W7.h, "W7"], ["O", T.W7.o, "W7"],
  ["H", T.W8.h, "W8"], ["O", T.W8.o, "W8"],
  ["H", T.W9.h, "W9"], ["O", T.W9.o, "W9"],
  ["H", T.W10.h, "W10"],
  ["H", T.W11.h, "W11"], ["O", T.W11.o, "W11"],
  ["H", T.W13.h, "W13"], ["O", T.W13.o, "W13"],
];
const punches: any[] = [], steps: any[] = [], pushes: any[] = [];
for (const [n, a, w] of who) {
  const t0 = cut(w);
  const t1 = nextCut(w);
  for (const p of a.punches) if (p.t >= t0 && p.t < t1) punches.push({ who: n, w, t: p.t, kind: p.kind, power: p.power, slow: p.slow });
  for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ who: n, t1: s.t1 });
  for (const p of a.pushes) if (p.t >= t0 && p.t < t1) pushes.push({ who: n, t: p.t, mag: p.mag });
}
const out = {
  punches,
  steps,
  pushes,
  bag: T.BAG_HITS,
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && t !== 67.75 && t !== 73.4 && t !== 57.4),
  bell1: T.BELL1,
  bell2: T.BELL2,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(punches.length, steps.length, pushes.length);
