import * as T from "../src/SparrJabReel/timeline";
import type { JabActor } from "../src/SparrJabReel/actor";
import * as fs from "node:fs";

/** every punch, step and landed blow in the picture, in REAL seconds (the actors' clocks are warped) */
type Ev = Record<string, unknown>;
const steps: Ev[] = [], parries: Ev[] = [], pulls: Ev[] = [], feints: Ev[] = [], slips: Ev[] = [];
const HP = 0.18;
/** actor second -> real second, inside [t0, t1] */
const inv = (W: T.Warp, a: number, t0: number, t1: number) => {
  let lo = t0 - 1, hi = t1 + 1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (W.at(m) < a) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
};
const spans: Record<string, [number, number]> = {};
for (const [i, [t0, id]] of T.CUTS.entries()) {
  const t1 = T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
  spans[id] = [t0, t1];
  const S = T.sceneOf(id);
  const add = (a: JabActor | null, pan: number) => {
    if (!a) return;
    const real = (x: number) => inv(S.W, x, t0, t1);
    const inside = (x: number) => x >= t0 + 0.05 && x < t1;
    for (const f of [a.lead, a.rear]) for (const s of f.steps) { const r = real(s.t1); if (inside(r)) steps.push({ w: id, pan, t: r }); }
    for (const p of a.parries) { const r = real(p.t); if (inside(r)) parries.push({ w: id, pan, t: r }); }
    for (const p of a.pulls) { const r = real(p.t); if (inside(r)) pulls.push({ w: id, pan, t: r }); }
    for (const p of a.feints) { const r = real(p.t); if (inside(r)) feints.push({ w: id, pan, t: r }); }
    for (const p of a.slips) { const r = real(p.t); if (inside(r)) slips.push({ w: id, pan, t: r }); }
  };
  add(S.p, HP);
  add(S.a, -HP);
}
const hits = T.HITS.map((h) => {
  const S = T.sceneOf(h.w);
  const by = (h.by === "p" ? S.p : S.a)!;
  const aL = S.W.at(h.t);
  const st = by.straights.reduce((b, s) => (Math.abs(s.t + 0.19 * s.slow - aL) < Math.abs(b.t + 0.19 * b.slow - aL) ? s : b));
  return { ...h, pan: h.by === "p" ? HP : -HP, slow: st.slow / Math.max(0.05, S.W.rate(h.t - 0.05)), frozenAfter: S.W.rate(h.t + 0.08) < 0.1 };
});
const freezes: [number, number][] = [];
const slows: [number, number][] = [];
for (const id of Object.keys(spans)) for (const [s, e, r] of T.sceneOf(id as T.WorldId).W.segs) (r < 0.1 ? freezes : slows).push([s, e]);
const out = {
  hits, steps, parries, pulls, feints, slips,
  plants: T.PLANTS, freezes, slows,
  whips: T.CUTS.map(([t]) => t).filter((t) => t > 0 && !T.SOFT_CUTS.includes(t)),
  cuts: T.CUTS, T: T.T_, K: T.K,
  DA: T.DA, DB: T.DB, DC: T.DC, DD: T.DD, DE: T.DE, DF: T.DF, DG: T.DG, DM: T.DM, DJ: T.DJ, PHONE: T.PHONE, U: T.U,
  bag: T.BAG_HITS, ejabs: T.E_JABS,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(hits.length, "punches", hits.filter((h) => h.on === "head").length, "on the face", steps.length, "steps", T.PLANTS.length, "plants");
