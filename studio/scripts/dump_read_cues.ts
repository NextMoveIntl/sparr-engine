import * as T from "../src/SparrReadReel/timeline";
import type { PressActor } from "../src/SparrPressReel/actor";
import * as fs from "node:fs";

/** every punch, planted step and landed blow in the picture, in real seconds */
type Ev = Record<string, unknown>;
const punches: Ev[] = [], steps: Ev[] = [], pushes: Ev[] = [], parries: Ev[] = [], pulls: Ev[] = [], rolls: Ev[] = [], feints: Ev[] = [], slips: Ev[] = [];
const add = (w: string, a: PressActor, t0: number, t1: number, pan: number, g: number) => {
  for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ w, pan, t: p.t, kind: p.kind, power: p.power, slow: p.slow, g });
  for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ w, pan, t1: s.t1, g });
  for (const p of a.pushes) if (p.t >= t0 && p.t < t1 && p.mag > 0) pushes.push({ w, pan, t: p.t, mag: p.mag, g });
  for (const p of a.parries) if (p.t >= t0 && p.t < t1) parries.push({ w, pan, t: p.t, g });
  for (const p of a.pulls) if (p.t >= t0 && p.t < t1) pulls.push({ w, pan, t: p.t, g });
  for (const p of a.rolls) if (p.t >= t0 && p.t < t1) rolls.push({ w, pan, t: p.t, g });
  for (const p of a.feints) if (p.t >= t0 && p.t < t1) feints.push({ w, pan, t: p.t, g });
  for (const p of a.slips) if (p.t >= t0 && p.t < t1) slips.push({ w, pan, t: p.t, g });
};
const HP = 0.18;
for (const id of ["A", "C", "F"] as T.WorldId[]) {
  const [a, b] = T.spanOf(id);
  const w = T.WORLDS[id];
  add(id, w.p, a, b, HP, 1);
  if (w.a) add(id, w.a, a, b, -HP, 1);
}
{
  const [a, b] = T.spanOf("D");
  add("D", T.D.p, a, b, HP, 1);
  T.D_PARTNERS.forEach((m, i) => add("D", m, Math.max(a, T.D_SPAN[i][0]), Math.min(b, T.D_SPAN[i][1]), -HP, 1));
}
{
  // the map: you, alone, close; the other man is a few streets away and is heard that way
  const [a, b] = T.spanOf("E");
  add("E", T.E.p, a, T.DE.crane + 0.6, HP, 1);
  add("E", T.E.a as PressActor, T.DE.farOn, b, -0.3, 0.22);
}
const ghosts: Ev[] = [];
for (const id of ["A", "C"] as T.WorldId[]) for (const g of T.WORLDS[id].ghosts) ghosts.push({ w: id, of: g.of, from: g.from, land: g.land, big: !!g.tag && id === "A" });

const out = {
  punches, steps, pushes, parries, pulls, rolls, feints, slips, ghosts,
  whips: T.WHIPS,
  T: T.T_, K: T.K,
  DA: T.DA, DC: T.DC, DD: T.DD, DE: T.DE, DF: T.DF, UI: T.UI, END: T.END,
  SWAPS: T.D_SWAPS, STEPS: T.STEPS.map((s) => s.at), STEP3: T.STEP3_OPEN, PAGES: T.PAGES,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(punches.length, "punches", pushes.length, "blows", steps.length, "steps", ghosts.length, "ghosts");
