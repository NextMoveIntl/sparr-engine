import * as T from "../src/SparrFeintReel/timeline";
import * as fs from "node:fs";

/** every punch, parry, planted step and landed blow in the picture, in REAL seconds (bent time undone) */
const punches: any[] = [], steps: any[] = [], pushes: any[] = [], parries: any[] = [], pulls: any[] = [], rolls: any[] = [], feints: any[] = [];
for (const [t0, w] of T.CUTS) {
  const t1 = T.endOf(w);
  const R = (ta: number) => T.realOf(w, ta);
  const pov = (t: number) => w === "F" && t >= T.DF.povIn - 0.02 && t < T.DF.povOut;
  T.menOf(w).forEach((a, i) => {
    const pan = i === 0 ? 0.18 : -0.18; // the hero is screen-right
    const inW = (t: number) => t >= t0 - 0.25 && t < t1;
    for (const p of a.punches) {
      const t = R(p.t);
      if (!inW(t)) continue;
      const land = R(p.t + 0.19 * p.slow);
      punches.push({ w, pan, t, land, kind: p.kind, power: p.power, slow: Math.max(1, (land - t) / 0.19) });
    }
    for (const f of [a.lead, a.rear]) for (const s of f.steps) { const t = R(s.t1); if (t >= t0 && t < t1 && !pov(t)) steps.push({ w, pan, t1: t }); }
    for (const p of a.pushes) { const t = R(p.t); if (t >= t0 && t < t1) pushes.push({ w, pan, t, mag: p.mag }); }
    for (const p of a.parries) { const t = R(p.t); if (t >= t0 && t < t1) parries.push({ w, pan, t }); }
    for (const p of a.pulls) { const t = R(p.t); if (t >= t0 && t < t1) pulls.push({ w, pan, t }); }
    for (const p of a.rolls) { const t = R(p.t); if (t >= t0 && t < t1) rolls.push({ w, pan, t }); }
    for (const p of a.feints) { const t = R(p.t); if (t >= t0 && t < t1) feints.push({ w, pan, t, amt: p.amt }); }
  });
}
const out = {
  punches, steps, pushes, parries, pulls, rolls, feints,
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && !T.SOFT_CUTS.includes(t)),
  cuts: T.CUTS,
  U: T.U, K: T.K, T: T.T_,
  DA: T.DA, DT: T.DT, DB: T.DB, DC: T.DC, DD: T.DD, DE: T.DE, DF: T.DF, DG: T.DG, DH: T.DH, DJ: T.DJ,
  BEATS: T.BEATS, LANDED: T.LANDED, POINTS: T.POINTS,
  BAG_HITS: T.BAG_HITS,
  MISSES: T.MISSES.map(([w, ta]) => ({ w, t: T.realOf(w, ta) })),
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(punches.length, "punches", steps.length, "steps", pushes.length, "blows", parries.length, "parries", feints.length, "feints");
