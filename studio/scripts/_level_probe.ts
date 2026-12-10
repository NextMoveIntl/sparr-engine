import * as THREE from "three";
import { loadRig } from "./_kick_rig";
import * as T from "../src/SparrLevelReel/timeline";

/**
 * The distance check for SparrLevelReel: every punch in T.HITS against what it is meant to meet.
 *   head (straight): glove front on the face; head (hook): glove on the side of the jaw
 *   rib: glove front on the ribs, liver side; glove: on the guard, face clear; air: clear of the face
 * usage: npx esbuild scripts/_level_probe.ts --bundle --platform=node --format=cjs --outfile=build/_level_probe.cjs && node build/_level_probe.cjs [-v]
 */
const GS = 1.16;
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;
(async () => {
  const { bones } = await loadRig();
  let bad = 0;
  const verbose = process.argv.includes("-v");
  const headC = (b: any) => new THREE.Vector3(b.head.x, b.head.y + 0.085, b.head.z);
  const gloveC = (b: any, hand: "L" | "R") => (hand === "L" ? b.gloveL : b.gloveR).clone().addScaledVector(hand === "L" ? b.dirL : b.dirR, 0.06 * (GS - 1));
  for (const h of T.HITS) {
    const S = T.sceneOf(h.w);
    const a = S.W.at(h.t);
    const from = (h.by === "p" ? S.p : S.a)!;
    const to = h.by === "p" ? S.a : S.p;
    const bf: any = bones(from.at(a, h.by === "p" ? 0.3 : 1.7));
    const g = gloveC(bf, h.hand);
    const dir = h.hand === "L" ? bf.dirL : bf.dirR;
    let msg = "";
    let ok = true;
    if (h.on === "bag") {
      const gap = g.x - GLOVE_LEN - (T.BAG[0] + 0.2);
      msg = `glove front to leather ${(gap * 100).toFixed(1)} cm (y ${g.y.toFixed(2)})`;
      ok = Math.abs(gap) < 0.05;
    } else if (to) {
      const bt: any = bones(to.at(a, h.by === "p" ? 1.7 : 0.3));
      const hc = headC(bt);
      const gap = g.distanceTo(hc) - GLOVE_LEN - HEAD_R;
      if (h.on === "rib") {
        const side = h.by === "p" ? 1 : -1;
        const r = bt.hips.clone().lerp(bt.chest, 0.55).add(new THREE.Vector3(0.12 * side, 0, 0.1 * side));
        const front = g.clone().addScaledVector(dir, GLOVE_LEN * 0.55);
        const d = front.distanceTo(r);
        msg = `glove front to ribs ${(d * 100).toFixed(1)} cm (glove y ${front.y.toFixed(2)})`;
        ok = d < 0.065;
      } else if (h.on === "head" && h.kind === "hook") {
        const tg = hc.clone().add(new THREE.Vector3(0.02, -0.04, 0.12));
        const front = g.clone().addScaledVector(dir, GLOVE_LEN * 0.55);
        const d = front.distanceTo(tg);
        msg = `hook glove to jaw ${(d * 100).toFixed(1)} cm`;
        ok = d < 0.07;
      } else if (h.on === "head") {
        msg = `glove to face ${(gap * 100).toFixed(1)} cm`;
        ok = gap > -0.05 && gap < 0.04;
      } else if (h.on === "air") {
        msg = `misses the face by ${(gap * 100).toFixed(1)} cm`;
        ok = gap > 0.04;
      } else if (h.on === "glove") {
        const dd = Math.min(g.distanceTo(gloveC(bt, "L")), g.distanceTo(gloveC(bt, "R"))) - GLOVE_LEN - 0.074 * GS;
        msg = `glove to guard ${(dd * 100).toFixed(1)} cm; to face ${(gap * 100).toFixed(1)} cm`;
        ok = dd > -0.06 && dd < 0.08 && gap > -0.01;
      } else {
        msg = `parried; to face ${(gap * 100).toFixed(1)} cm`;
        ok = gap > -0.02;
      }
    }
    if (!ok) bad++;
    if (!ok || verbose) console.log(`${ok ? "ok  " : "FAIL"} ${h.w.padEnd(2)} ${h.t.toFixed(2)}s ${h.by} ${h.hand} ${h.kind.padEnd(8)} ${h.on.padEnd(5)} ${msg}`);
  }
  console.log(`${T.HITS.length} punches, ${bad} off`);
  process.exit(bad ? 1 : 0);
})();
