import * as THREE from "three";
import { loadRig } from "./_jab_rig";
import { JabActor } from "../src/SparrJabReel/actor";
import { STANCE } from "../src/SparrFiveReel/actor";
const PF = -Math.PI / 2, AF = Math.PI / 2;
(async () => {
  const { bones } = await loadRig();
  const mk = (d: number) => {
    const p = new JabActor(d / 2, 0, PF, STANCE.neutral);
    const a = new JabActor(-d / 2, 0, AF, STANCE.neutral);
    return { p, a };
  };
  // body shots by p onto a, at the instant of full extension
  for (const d of [0.6, 0.65, 0.7, 0.75, 0.8, 0.9]) {
    for (const kind of ["low", "hook"]) {
      const { p, a } = mk(d);
      if (kind === "low") p.lowStraight(1, "R", 1, 1); else p.bodyHook(1, 1, 1);
      const t = 1.19;
      const bp = bones(p.at(t));
      const ba = bones(a.at(t));
      const g = kind === "low" ? bp.gloveR : bp.gloveL;
      const ch = ba.chest, hp = ba.hips;
      // the torso: a capsule from hips to chest, radius ~0.14
      const seg = ch.clone().sub(hp); const u = THREE.MathUtils.clamp(g.clone().sub(hp).dot(seg) / seg.lengthSq(), 0, 1);
      const near = hp.clone().addScaledVector(seg, u);
      console.log(`d ${d} ${kind}: glove to torso axis ${(g.distanceTo(near) * 100).toFixed(1)} cm, glove y ${g.y.toFixed(2)} chest y ${ch.y.toFixed(2)} hips y ${hp.y.toFixed(2)}`);
    }
  }
  // the slip: how far the head moves
  {
    const { p } = mk(0.9);
    const h0 = bones(p.at(0.5)).head;
    for (const [side, depth] of [[1, 0.1], [-1, 0.1], [1, 0.15], [-1, 0.15]]) {
      const q = mk(0.9).p; q.slip(1, side, depth);
      const h = bones(q.at(1.275)).head;
      console.log(`slip side ${side} depth ${depth}: dx ${((h.x - h0.x) * 100).toFixed(1)} dy ${((h.y - h0.y) * 100).toFixed(1)} dz ${((h.z - h0.z) * 100).toFixed(1)} cm`);
    }
    const q = mk(0.9).p; q.pull(1, 1);
    for (const dt of [0.1, 0.2, 0.3, 0.4]) { const h = bones(q.at(1 + dt)).head; console.log(`pull dt ${dt}: dx ${((h.x - h0.x) * 100).toFixed(1)} dy ${((h.y - h0.y) * 100).toFixed(1)}`); }
  }
  // torso radius: chest to hips distance and widths
  { const { a } = mk(0.9); const b = bones(a.at(0.5)); console.log("head", b.head.toArray().map(v=>v.toFixed(2)), "chest", b.chest.toArray().map(v=>v.toFixed(2)), "hips", b.hips.toArray().map(v=>v.toFixed(2)), "shL", b.shL.toArray().map(v=>v.toFixed(2))); }
  process.exit(0);
})();
