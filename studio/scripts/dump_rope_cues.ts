import * as T from "../src/SparrRopeReel/timeline";
import type { PressActor } from "../src/SparrPressReel/actor";
import * as fs from "node:fs";

/** every punch, planted step and landed blow in the picture, in real seconds, plus the ropes and the bags */
type Ev = Record<string, unknown>;
const punches: Ev[] = [], steps: Ev[] = [], pushes: Ev[] = [], parries: Ev[] = [], slips: Ev[] = [];
const add = (w: string, a: PressActor, t0: number, t1: number, pan: number, g: number) => {
  for (const p of a.punches) if (p.t >= t0 - 0.3 && p.t < t1) punches.push({ w, pan, t: p.t, kind: p.kind, power: p.power, slow: p.slow, g });
  for (const f of [a.lead, a.rear]) for (const s of f.steps) if (s.t1 >= t0 && s.t1 < t1) steps.push({ w, pan, t1: s.t1, g });
  for (const p of a.pushes) if (p.t >= t0 && p.t < t1 && p.mag > 0) pushes.push({ w, pan, t: p.t, mag: p.mag, g });
  for (const p of a.parries) if (p.t >= t0 && p.t < t1) parries.push({ w, pan, t: p.t, g });
  for (const p of a.slips) if (p.t >= t0 && p.t < t1) slips.push({ w, pan, t: p.t, g });
};
const HP = 0.18;
const spans: [T.WorldId, number, number][] = (["A", "B", "C", "D", "E", "F", "H", "I", "J", "K", "L"] as T.WorldId[]).map((id) => {
  const [a, b] = T.spanOf(id);
  return [id, a, b];
});
for (const [id, a, b] of spans) {
  const w = T.WORLDS[id];
  const men = T.menOf(w, a + 0.01);
  // the J world loses one man on the cut and gains none: take everybody who is there at any point
  const all = id === "J" ? [w.p, w.a as PressActor, ...T.J_PAIR, T.J_WAIT] : men;
  all.forEach((m, i) => {
    const hero = m === w.p;
    const end = id === "J" && m === w.a ? T.T_.TJ2 : id === "F" && !hero ? b : b;
    add(id, m, a, end, hero ? HP : -HP + (i % 3) * 0.12, hero ? 1 : id === "F" ? 0.18 : id === "K" ? 0.45 : id === "H" ? 0.55 : 0.8);
  });
}
const bagHits: Ev[] = [];
const pushBag = (w: string, hits: [number, number][], t0: number, t1: number, pan: number, g: number) => {
  for (const [t, amp] of hits) if (t >= t0 && t < t1) bagHits.push({ w, t, amp: Math.abs(amp), pan, g });
};
pushBag("B", T.B_HITS, T.T_.TB, T.T_.TC, -0.15, 1);
T.CITY_HITS.forEach((h, i) => pushBag("F", h, T.CITY[i].at, T.T_.TUI, -0.4 + 0.2 * i, 0.15));
T.H_HITS.forEach((h, i) => pushBag("H", h, T.T_.TH, T.T_.TUI2, -0.1 + 0.12 * i, i === 0 ? 1 : 0.55));
T.K_HITS.forEach((h, i) => pushBag("K", h, T.T_.TK, T.T_.TEND, -0.4 + 0.16 * i, 0.4));
const out = {
  punches, steps, pushes, parries, slips, bagHits,
  ropes: T.ROPE_EVENTS(),
  whips: T.WHIPS,
  T: T.T_, K: T.K,
  DC: T.DC, DD: T.DD, DE: T.DE, DF: T.DF, DH: T.DH, DI: T.DI, DJ: T.DJ, DK: T.DK, UI: T.UI, END: T.END,
  CITY: T.CITY.map((c) => c.at),
  STEPS: T.STEPS.map((s) => s.at), STEP3: T.STEP3_OPEN, PAGES: T.PAGES,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(punches.length, "punches", pushes.length, "blows", steps.length, "steps", bagHits.length, "bag hits", out.ropes.length, "ropes");
