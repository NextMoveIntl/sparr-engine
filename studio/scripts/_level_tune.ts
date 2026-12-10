import * as THREE from "three";
import { loadRig } from "./_kick_rig";
import { LevelActor, HOOK, HHOOK, HOOK_OUT } from "../src/SparrLevelReel/level";
import { BOXER } from "../src/SparrKickReel/timeline";

/**
 * Tunes SparrLevelReel's rib hook: for each hand, the glove offset at full extension that puts the
 * front of the glove on the other man's ribs on his liver side (lead hand) or on his other side (rear
 * hand) at distance D. Prints the offsets to paste into level.ts.
 * usage: npx esbuild scripts/_level_tune.ts --bundle --platform=node --format=cjs --outfile=build/_level_tune.cjs && node build/_level_tune.cjs 0.95
 */
const GS = 1.16;
const GLOVE_LEN = 0.064 * 1.3 * GS;
(async () => {
  const { bones } = await loadRig();
  const D = Number(process.argv[2] ?? 0.95);
  const PF = -Math.PI / 2;
  const AF = Math.PI / 2;
  /** the rib point on `b` facing a man along +x (his right is +z) */
  const rib = (b: any, side: 1 | -1) => {
    const c = b.hips.clone().lerp(b.chest, 0.55);
    return c.add(new THREE.Vector3(0.12, 0.0, 0.1 * side));
  };
  const LV = (process.argv[3] ?? "rib") as "rib" | "head";
  const TAB = LV === "rib" ? HOOK : HHOOK;
  for (const hand of ["L"] as const) {
    const o = { ...TAB[hand] };
    for (let it = 0; it < 8; it++) {
      TAB[hand] = o;
      const p = new LevelActor(D / 2, 0, PF, BOXER);
      const a = new LevelActor(-D / 2, 0, AF, BOXER);
      const land = 2;
      if (LV === "rib") p.ribHook(land, hand); else p.headHook(land, hand);
      const bp = bones(p.at(land));
      const ba = bones(a.at(land));
      const g = (hand === "L" ? bp.gloveL : bp.gloveR).clone().addScaledVector(hand === "L" ? bp.dirL : bp.dirR, 0.06 * (GS - 1));
      const front = g.clone().addScaledVector(hand === "L" ? bp.dirL : bp.dirR, GLOVE_LEN * 0.55);
      // the lead hand goes to his right ribs (+z), the rear hand to his left ribs (-z)
      const hc = new THREE.Vector3(ba.head.x, ba.head.y + 0.085, ba.head.z);
      // the side of his jaw on his right (+z), where a lead hook meets it
      const tgt = LV === "rib" ? rib(ba, hand === "L" ? 1 : -1) : hc.clone().add(new THREE.Vector3(0.02, -0.04, 0.12));
      const d = tgt.clone().sub(front);
      // world -> the thrower's own frame (he faces -x): his +z forward is world -x, his +x (left) is world +z
      const local = { x: d.z, y: d.y, z: -d.x };
      console.log(`${hand} it${it} off ${o.x.toFixed(3)},${o.y.toFixed(3)},${o.z.toFixed(3)} miss ${(d.length() * 100).toFixed(1)} cm (dx ${(d.x * 100).toFixed(0)} dy ${(d.y * 100).toFixed(0)} dz ${(d.z * 100).toFixed(0)}) target y ${tgt.y.toFixed(2)}`);
      o.x += local.x * 0.9;
      o.y += local.y * 0.9;
      o.z += local.z * 0.9;
    }
  }
  void HOOK_OUT;
})();
