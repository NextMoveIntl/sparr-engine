import * as THREE from "three";
import { loadRig } from "./_kick_rig";
import { LevelActor } from "../src/SparrLevelReel/level";
import { BOXER } from "../src/SparrKickReel/timeline";
/** the shared lead hook (Five actor) to the head: glove-to-face gap at distance D, by time */
(async () => {
  const { bones } = await loadRig();
  for (const D of [0.7, 0.74, 0.78, 0.82, 0.86, 0.95]) {
    const p = new LevelActor(D / 2, 0, -Math.PI / 2, BOXER);
    const a = new LevelActor(-D / 2, 0, Math.PI / 2, BOXER);
    p.punch(2, "hook", 1);
    let best = 1e9, bt = 0, by = 0;
    for (let t = 2.1; t < 2.35; t += 0.01) {
      const b = bones(p.at(t)); const o = bones(a.at(t));
      const hc = new THREE.Vector3(o.head.x, o.head.y + 0.085, o.head.z);
      const g = b.gloveL.clone().addScaledVector(b.dirL, 0.06 * 0.16);
      const gap = g.distanceTo(hc) - 0.064 * 1.3 * 1.16 * 0.7 - 0.105;
      if (gap < best) { best = gap; bt = t; by = g.y - hc.y; }
    }
    console.log(`D ${D} closest glove-face ${(best * 100).toFixed(1)} cm at +${(bt - 2).toFixed(2)} s, dy ${(by * 100).toFixed(0)} cm`);
  }
})();
