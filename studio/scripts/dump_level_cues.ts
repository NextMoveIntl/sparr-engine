import * as T from "../src/SparrLevelReel/timeline";
import type { LevelActor } from "../src/SparrLevelReel/level";
import * as fs from "node:fs";

/** every punch, step, slip and duck in SparrLevelReel's picture, in REAL seconds (the actors' clocks are warped) */
type Ev = Record<string, unknown>;
const steps: Ev[] = [], slips: Ev[] = [], ducks: Ev[] = [];
const HP = 0.18;
const ids = T.CUTS.map(([, w]) => w);
for (const id of ids) {
  const [t0, t1] = T.spans(id);
  const S = T.sceneOf(id);
  const add = (a: LevelActor | null, pan: number) => {
    if (!a) return;
    const real = (x: number) => S.W.inv(x);
    const inside = (x: number) => x >= t0 + 0.05 && x < t1;
    for (const f of [a.lead, a.rear]) for (const s of f.steps) { const r = real(s.t1); if (inside(r)) steps.push({ w: id, pan, t: r }); }
    for (const p of a.slips) { const r = real(p.t + 0.27); if (inside(r)) slips.push({ w: id, pan, t: r }); }
    const dk = a.duck.keys;
    for (let i = 1; i < dk.length; i++) if (dk[i][1] > 0.5 && dk[i - 1][1] < 0.3) { const r = real(dk[i - 1][0]); if (inside(r)) ducks.push({ w: id, pan, t: r }); }
  };
  add(S.p, HP);
  add(S.a, -HP);
}
const hits = T.HITS.map((h) => {
  const S = T.sceneOf(h.w);
  return { ...h, pan: h.by === "p" ? HP : -HP, slow: (h.slow ?? 1) / Math.max(0.05, S.W.rate(h.t - 0.05)) };
});
const slows: [number, number, number][] = [];
for (const id of ids) for (const [s, e, r] of T.sceneOf(id).W.segs) slows.push([s, e, r]);
const out = { hits, steps, slips, ducks, slows, cuts: T.CUTS, T: T.T_, K: T.K, DZ: T.DZ, DA: T.DA, DC: T.DC, DD: T.DD, DE: T.DE, DF: T.DF, DG: T.DG, DH: T.DH, DI: T.DI, DQ: T.DQ, PHONE: T.PHONE, U: T.U, bag: T.BAG_HITS, end: T.END_SECONDS };
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(hits.length, "punches", hits.filter((h) => h.on === "rib").length, "on the ribs,", hits.filter((h) => h.on === "head").length, "on the head;", steps.length, "steps", slips.length, "slips", ducks.length, "ducks", slows.length, "slowed stretches");
