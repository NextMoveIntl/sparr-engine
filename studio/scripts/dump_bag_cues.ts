import * as T from "../src/SparrBagReel/timeline";
import * as fs from "node:fs";

/** every punch, bag hit, planted step and landed blow in the picture, in real seconds */
type Ev = Record<string, unknown>;
const punches: Ev[] = [], steps: Ev[] = [], pushes: Ev[] = [], parries: Ev[] = [], pulls: Ev[] = [], rolls: Ev[] = [], feints: Ev[] = [], slips: Ev[] = [], bag: Ev[] = [];
for (const seg of T.LAYOUT) {
  const t0 = Math.max(seg.a, -0.3);
  const t1 = Math.min(seg.b, T.END_SECONDS);
  const ids: T.WorldId[] = seg.bot ? [seg.top, seg.bot] : [seg.top];
  for (const id of ids) {
    const w = T.WORLDS[id];
    /** a half that is turned down is heard turned down */
    const g = (t: number) => +(1 - 0.7 * Math.min(1, (T.DIM[id]?.at(t) ?? 0) / 0.62)).toFixed(3);
    T.menOf(w).forEach((a, i) => {
      if (id === "G" && i === 1) return;
      // pan: the hero is screen-right
      const pan = i === 0 ? 0.18 : -0.18;
      for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ w: id, pan, t: p.t, kind: p.kind, power: p.power, slow: p.slow, g: g(p.t) });
      for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ w: id, pan, t1: s.t1, g: g(s.t1) });
      for (const p of a.pushes) if (p.t >= t0 && p.t < t1 && p.mag > 0) pushes.push({ w: id, pan, t: p.t, mag: p.mag, g: g(p.t) });
      for (const p of a.parries) if (p.t >= t0 && p.t < t1) parries.push({ w: id, pan, t: p.t, g: g(p.t) });
      for (const p of a.pulls) if (p.t >= t0 && p.t < t1) pulls.push({ w: id, pan, t: p.t, g: g(p.t) });
      for (const p of a.rolls) if (p.t >= t0 && p.t < t1) rolls.push({ w: id, pan, t: p.t, g: g(p.t) });
      for (const p of a.feints) if (p.t >= t0 && p.t < t1) feints.push({ w: id, pan, t: p.t, g: g(p.t) });
      for (const p of a.slips) if (p.t >= t0 && p.t < t1) slips.push({ w: id, pan, t: p.t, g: g(p.t) });
    });
    for (const [t, amp] of w.hits) if (t >= t0 && t < t1) bag.push({ w: id, t, amp, g: g(t) });
  }
}
const out = {
  punches, steps, pushes, parries, pulls, rolls, feints, slips, bag,
  whips: T.WHIPS,
  cuts: T.LAYOUT.map((s) => [Math.max(0, s.a), s.top]),
  T: T.T_,
  U: T.U, K: T.K,
  D: { B1: T.DB1, R1: T.DR1, D2: T.D2, B3: T.DB3, R3: T.DR3, D4: T.D4, D5: T.D5, R6: T.DR6, D7: T.D7, G: T.DG, J: T.DJ, Z: T.DZ },
  LOW: T.LOW, POINTS: T.POINTS,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(punches.length, "punches", bag.length, "bag hits", pushes.length, "blows", steps.length, "steps");
