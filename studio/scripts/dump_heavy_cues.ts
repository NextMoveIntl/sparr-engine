import * as T from "../src/SparrHeavyReel/timeline";
import type { HeavyActor } from "../src/SparrHeavyReel/actor";
import * as fs from "node:fs";

/** every punch, step, landing and marked beat in the picture, in REAL seconds (G's actors are warped) */
type Ev = Record<string, unknown>;
const steps: Ev[] = [];
const HP = 0.18;
const ids = T.CUTS.map(([, w]) => w);
for (const id of ids) {
  const [t0, t1] = T.spans(id);
  const S = T.sceneOf(id);
  const add = (a: HeavyActor | null, pan: number) => {
    if (!a) return;
    const real = (x: number) => S.W.inv(x);
    const inside = (x: number) => x >= t0 + 0.05 && x < t1;
    for (const f of [a.lead, a.rear]) for (const s of f.steps) { const r = real(s.t1); if (inside(r)) steps.push({ w: id, pan, t: r }); }
  };
  add(S.p, HP);
  add(S.a, -HP);
}
const inWorld = (w: T.WorldId, t: number) => { const [a, b] = T.spans(w); return t >= a && t < b; };
const hits = T.HITS.filter((h) => inWorld(h.w, h.t)).map((h) => {
  const S = T.sceneOf(h.w);
  return { ...h, pan: h.by === "p" ? HP : -HP, slow: (h.slow ?? 1) / Math.max(0.05, S.W.rate(h.t - 0.05)) };
});
const lands = T.LANDS.filter((l) => inWorld(l.w, l.t));
const slows: [number, number, number][] = [];
for (const id of ids) for (const [s, e, r] of T.sceneOf(id).W.segs) slows.push([s, e, r]);
const out = {
  hits, steps, lands, slows,
  cuts: T.CUTS, T: T.T_, K: T.K,
  DA: T.DA, DD: T.DD, DP1: T.DP1, DP2: T.DP2, DP3: T.DP3, DF: T.DF, DG: T.DG, DH: T.DH, DA2: T.DA2, DJ: T.DJ, PHONE: T.PHONE, U: T.U,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(hits.length, "punches", hits.filter((h) => h.on === "head").length, "on the face;", steps.length, "steps", lands.length, "landings", slows.length, "slowed stretches", T.CUTS.length, "cuts");
