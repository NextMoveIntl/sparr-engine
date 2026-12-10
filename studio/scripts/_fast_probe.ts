import * as THREE from "three";
import { loadRig } from "./_jab_rig";
import * as T from "../src/SparrFastReel/timeline";

/**
 * The distance check for SparrFastReel. For every punch in T.HITS, how far the glove is from what
 * it is meant to meet at full extension; then per world the closest any glove comes to the other
 * man's head and torso (a glove inside either is a fail).
 * usage: npx esbuild scripts/_fast_probe.ts --bundle --platform=node --format=cjs --outfile=build/_fast_probe.cjs && node build/_fast_probe.cjs
 */
const GS = 1.16;
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;
/** the belly's front is ~0.19 m ahead of the spine line (hips to chest bones) */
const TORSO_R = 0.19;
(async () => {
  const { bones } = await loadRig();
  let bad = 0;
  const headC = (b: any) => new THREE.Vector3(b.head.x, b.head.y + 0.085, b.head.z);
  const gloveC = (b: any, hand: "L" | "R") => (hand === "L" ? b.gloveL : b.gloveR).clone().addScaledVector(hand === "L" ? b.dirL : b.dirR, 0.06 * (GS - 1));
  const torsoD = (b: any, g: THREE.Vector3) => {
    const hp = b.hips, ch = b.chest;
    const seg = ch.clone().sub(hp);
    const u = THREE.MathUtils.clamp(g.clone().sub(hp).dot(seg) / seg.lengthSq(), 0, 1);
    return g.distanceTo(hp.clone().addScaledVector(seg, u));
  };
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
      ok = Math.abs(gap) < 0.05;
    } else if (to) {
      const bt = bones(to.at(a, h.by === "p" ? 1.7 : 0.3));
      const hc = headC(bt);
      const gap = g.distanceTo(hc) - GLOVE_LEN - HEAD_R;
      const tg = torsoD(bt, g) - 0.07 * GS - TORSO_R;
      if (h.on === "head") {
        msg = `glove to face ${(gap * 100).toFixed(1)} cm (dy ${((g.y - hc.y) * 100).toFixed(0)})`;
        ok = gap > -0.05 && gap < 0.04;
      } else if (h.on === "air") {
        msg = `misses the face by ${(gap * 100).toFixed(1)} cm`;
        ok = gap > 0.04;
      } else if (h.on === "glove") {
        const dl = g.distanceTo(gloveC(bt, "L"));
        const dr = g.distanceTo(gloveC(bt, "R"));
        const dd = Math.min(dl, dr) - GLOVE_LEN - 0.074 * GS;
        msg = `glove to guard ${(dd * 100).toFixed(1)} cm; to face ${(gap * 100).toFixed(1)} cm`;
        ok = dd > -0.06 && dd < 0.06 && gap > 0.0;
      } else if (h.on === "body") {
        msg = `glove to belly surface ${(tg * 100).toFixed(1)} cm (glove y ${g.y.toFixed(2)})`;
        ok = tg > -0.05 && tg < 0.05;
      } else {
        msg = `parried; to face ${(gap * 100).toFixed(1)} cm`;
        ok = gap > -0.02;
      }
    }
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${h.w} ${h.t.toFixed(2)}s ${h.by} ${h.hand} ${h.mode.padEnd(6)} ${h.on.padEnd(5)} ${msg}`);
  }
  for (const [i, [t0, id]] of T.CUTS.entries()) {
    const S = T.sceneOf(id);
    if (!S.p || !S.a) continue;
    const t1 = T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
    let worst = 9, at = 0, who = "";
    let worstT = 9, atT = 0, whoT = "";
    for (let t = t0; t < t1; t += 1 / 60) {
      const a = S.W.at(t);
      const bp = bones(S.p.at(a, 0.3));
      const ba = bones(S.a.at(a, 1.7));
      const P = { L: gloveC(bp, "L"), R: gloveC(bp, "R") };
      const A = { L: gloveC(ba, "L"), R: gloveC(ba, "R") };
      for (const [n, g, b] of [["pL>a", P.L, ba], ["pR>a", P.R, ba], ["aL>p", A.L, bp], ["aR>p", A.R, bp]] as [string, THREE.Vector3, any][]) {
        const d = g.distanceTo(headC(b)) - 0.074 * GS - HEAD_R;
        if (d < worst) { worst = d; at = t; who = n; }
        const dt = torsoD(b, g) - 0.07 * GS - TORSO_R;
        if (dt < worstT) { worstT = dt; atT = t; whoT = n; }
      }
    }
    const ok = worst > -0.07 && worstT > -0.08;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} world ${id}: closest glove to head ${(worst * 100).toFixed(1)} cm (${who}) at ${at.toFixed(2)}s; to torso ${(worstT * 100).toFixed(1)} cm (${whoT}) at ${atT.toFixed(2)}s`);
  }
  console.log(bad ? `${bad} FAIL` : "all pass");
  process.exit(bad ? 1 : 0);
})();
