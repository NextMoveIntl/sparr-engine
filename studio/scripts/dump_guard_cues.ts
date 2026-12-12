import * as T from "../src/SparrGuardReel/timeline";
import type { GuardActor } from "../src/SparrGuardReel/timeline";
import * as fs from "node:fs";

/**
 * SparrGuardReel: every punch, step, bell and marked beat in the picture, in REAL seconds (D is warped).
 * usage: npx esbuild scripts/dump_guard_cues.ts --bundle --platform=node --format=cjs --outfile=build/dump_guard_cues.cjs && node build/dump_guard_cues.cjs build/guard_cues.json
 */
type Ev = Record<string, unknown>;
const steps: Ev[] = [];
const HP = 0.18;
const ids = T.CUTS.map(([, w]) => w);
for (const id of ids) {
  const [t0, t1] = T.spans(id);
  const S = T.sceneOf(id);
  const add = (a: GuardActor | null, pan: number) => {
    if (!a) return;
    const real = (x: number) => S.W.inv(x);
    const inside = (x: number) => x >= t0 + 0.05 && x < t1;
    for (const f of [a.lead, a.rear]) for (const s of f.steps) { const r = real(s.t1); if (inside(r)) steps.push({ w: id, pan, t: r, pov: !!S.pov && a === S.p }); }
  };
  add(S.p, HP);
  add(S.a, -HP);
  add(S.e, -HP);
}
const inWorld = (w: T.WorldId, t: number) => { const [a, b] = T.spans(w); return t >= a && t < b; };
const hits = T.HITS.filter((h) => inWorld(h.w, h.t)).map((h) => {
  const S = T.sceneOf(h.w);
  return { ...h, pan: h.by === "p" ? HP : -HP, slow: (h.slow ?? 1) / Math.max(0.05, S.W.rate(h.t - 0.05)) };
});
const slows: [number, number, number][] = [];
for (const id of ids) for (const [s, e, r] of T.sceneOf(id).W.segs) slows.push([s, e, r]);
const out = {
  hits, steps, slows, bells: T.BELLS,
  cuts: T.CUTS, K: T.K,
  DG: T.DG, DG2: T.DG2, DD: T.DD, DE: T.DE, DF: T.DF, DI1: T.DI1, DI2: T.DI2, DI3: T.DI3, DJ: T.DJ, DK1b: T.DK1b, DKP: T.DKP, DL: T.DL, PHONE: T.PHONE, U: T.U,
  points: T.POINTS,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(hits.length, "punches,", steps.length, "steps,", T.BELLS.length, "bells,", slows.length, "slowed,", T.CUTS.length, "cuts");
