import * as T from "../src/SparrRangeReel/timeline";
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
    const g = (t: number) => +(1 - 0.7 * Math.min(1, (T.DIM[id]?.at(t) ?? 0) / 0.55)).toFixed(3);
    T.menOf(w).forEach((a) => {
      // pan: you are screen-left
      const pan = a === w.y ? -0.18 : 0.18;
      for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ w: id, pan, t: p.t, kind: p.kind, power: p.power, slow: p.slow, g: g(p.t) });
      for (const p of a.bodyHooks) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ w: id, pan, t: p.t, kind: "hook", power: p.power, slow: p.slow, g: g(p.t) });
      for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ w: id, pan, t1: s.t1, g: g(s.t1) });
      for (const p of a.pushes) if (p.t >= t0 && p.t < t1 && p.mag > 0) pushes.push({ w: id, pan: -pan, t: p.t, mag: p.mag, g: g(p.t), body: w.body.some(([b]) => Math.abs(b - p.t) < 1e-3) });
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
  hard: T.HARD_CUTS,
  cuts: T.LAYOUT.map((s) => [Math.max(0, s.a), s.top]),
  T: T.T_,
  U: T.U, K: T.K,
  D: { S: T.DS, P: T.DP, M: T.DM, A1: T.DA1, A2: T.DA2, A2c: T.DA2c, A3: T.DA3, A4: { clockFrom: T.DA4.clockFrom, clockTo: T.DA4.clockTo, stepAt: T.DA4.stepAt }, B: T.DB, BD: T.DBD, R: T.DR, RC: T.DRC, N: T.DN, X: T.DX, Y: T.DY, J: T.DJ, Z: T.DZ },
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(punches.length, "punches", bag.length, "bag hits", pushes.length, "blows", steps.length, "steps");
