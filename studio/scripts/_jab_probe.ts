import * as THREE from "three";
import { loadRig } from "./_jab_rig";
import * as T from "../src/SparrJabReel/timeline";

/**
 * The distance check for SparrJabReel. For every straight punch in T.HITS: how far the glove is
 * from what it is meant to meet, at the instant it is fully out. Then, per world, the closest any
 * glove comes to the other man's head (a glove inside a head is a fail).
 * usage: npx esbuild scripts/_jab_probe.ts --bundle --platform=node --format=cjs --outfile=build/_jab_probe.cjs && node build/_jab_probe.cjs
 */
const GS = 1.16; // glove scale used by the looks in this reel
const GLOVE_LEN = 0.064 * 1.3 * GS; // glove half-length along the punch
const HEAD_R = 0.105;
(async () => {
  const { bones } = await loadRig();
  let bad = 0;
  const headC = (b: any) => new THREE.Vector3(b.head.x, b.head.y + 0.085, b.head.z);
  const gloveC = (b: any, hand: "L" | "R") => (hand === "L" ? b.gloveL : b.gloveR).clone().addScaledVector(hand === "L" ? b.dirL : b.dirR, 0.06 * (GS - 1));
  for (const h of T.HITS) {
    const S = T.sceneOf(h.w);
    const a = S.W.at(h.t);
    const from = (h.by === "p" ? S.p : S.a)!;
    const to = h.by === "p" ? S.a : S.p;
    const bf = bones(from.at(a, h.by === "p" ? 0.3 : 1.7));
    const g = gloveC(bf, h.hand);
    let msg = "";
    let ok = true;
    if (h.on === "bag") {
      const gap = g.x - GLOVE_LEN - (T.BAG[0] + 0.2);
      msg = `glove front to leather ${(gap * 100).toFixed(1)} cm`;
      ok = Math.abs(gap) < 0.04;
    } else if (to) {
      const bt = bones(to.at(a, h.by === "p" ? 1.7 : 0.3));
      const hc = headC(bt);
      const d = g.distanceTo(hc);
      const gap = d - GLOVE_LEN - HEAD_R;
      if (h.on === "head") {
        msg = `glove to face ${(gap * 100).toFixed(1)} cm (dy ${((g.y - hc.y) * 100).toFixed(0)})`;
        ok = gap > -0.05 && gap < 0.035;
      } else if (h.on === "air") {
        msg = `SHORT by ${(gap * 100).toFixed(1)} cm`;
        ok = gap > 0.1;
      } else if (h.on === "glove") {
        const dl = g.distanceTo(gloveC(bt, "L"));
        const dr = g.distanceTo(gloveC(bt, "R"));
        const dd = Math.min(dl, dr) - GLOVE_LEN - 0.074 * GS;
        msg = `glove to guard ${(dd * 100).toFixed(1)} cm; to face ${(gap * 100).toFixed(1)} cm`;
        ok = dd > -0.05 && dd < 0.05 && gap > 0.02;
      } else msg = `parried; to face ${(gap * 100).toFixed(1)} cm`;
    }
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${h.w} ${h.t.toFixed(2)}s ${h.by} ${h.hand} ${h.mode.padEnd(6)} ${h.on.padEnd(5)} ${msg}`);
  }
  // penetration sweep
  for (const [i, [t0, id]] of T.CUTS.entries()) {
    const S = T.sceneOf(id);
    if (!S.p || !S.a) continue;
    const t1 = T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
    let worst = 9;
    let at = 0;
    let who = "";
    for (let t = t0; t < t1; t += 1 / 60) {
      const a = S.W.at(t);
      const bp = bones(S.p.at(a, 0.3));
      const pg = { L: gloveC(bp, "L"), R: gloveC(bp, "R"), h: headC(bp) };
      const ba = bones(S.a.at(a, 1.7));
      const ag = { L: gloveC(ba, "L"), R: gloveC(ba, "R"), h: headC(ba) };
      for (const [n, g, hd] of [["pL>a", pg.L, ag.h], ["pR>a", pg.R, ag.h], ["aL>p", ag.L, pg.h], ["aR>p", ag.R, pg.h]] as [string, THREE.Vector3, THREE.Vector3][]) {
        const d = g.distanceTo(hd) - 0.074 * GS - HEAD_R;
        if (d < worst) { worst = d; at = t; who = n; }
      }
    }
    const ok = worst > -0.07;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} world ${id}: closest glove to head ${(worst * 100).toFixed(1)} cm (${who}) at ${at.toFixed(2)}s`);
  }
  process.exit(bad ? 1 : 0);
})();
