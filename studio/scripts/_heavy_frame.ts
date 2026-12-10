import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Boxer } from "../src/SparrKickReel/rig";
import type { ActorOut } from "../src/SparrFiveReel/actor";
import { type Focus } from "../src/SparrFiveReel/camera";
import { camAt } from "../src/SparrHeavyReel/camera";
import * as T from "../src/SparrHeavyReel/timeline";
import { SHOTS } from "../src/SparrHeavyReel/shots";

/**
 * The framing check for SparrHeavyReel (fix round 1): where each head sits on screen, per world, from
 * the same rig and the same lenses as index.tsx (shake ignored). Reports the highest head top (min y)
 * and, for frame 0, each man's height and shoulder width in px.
 * usage: npx esbuild scripts/_heavy_frame.ts --bundle --platform=node --format=cjs --outfile=build/_heavy_frame.cjs && node build/_heavy_frame.cjs P2 P3
 */
(async () => {
  const G = globalThis as any;
  if (!G.ProgressEvent) G.ProgressEvent = class { constructor(public type: string, init: any) { Object.assign(this, init); } };
  if (!G.self) G.self = G;
  const dir = path.resolve("public/reel-fighter3d");
  const json = JSON.parse(fs.readFileSync(path.join(dir, "AnimationLibrary_Godot_Standard.gltf"), "utf8"));
  const bin = fs.readFileSync(path.join(dir, json.buffers[0].uri));
  json.buffers[0].uri = "data:application/octet-stream;base64," + bin.toString("base64");
  const g: any = await new Promise((res, rej) => new GLTFLoader().parse(JSON.stringify(json), "", res, rej));
  const clip = g.animations.find((a: THREE.AnimationClip) => a.name === "Punch_Enter")!;
  const bx = new Boxer(g.scene, clip);
  const holder = new THREE.Group();
  holder.add(bx.obj);
  const bones = (out: ActorOut, big: boolean) => {
    const s = big ? T.BIG.s : 1;
    const w = big ? T.BIG.wide : 1;
    holder.position.set(0, 0, 0); holder.rotation.set(0, 0, 0); holder.scale.set(1, 1, 1); holder.updateMatrixWorld(true);
    bx.apply(out.pose);
    holder.position.set(out.pos[0], 0, out.pos[1]); holder.rotation.set(0, out.facing, 0); holder.scale.set(s * w, s, s); holder.updateMatrixWorld(true);
    const wp = (n: string) => bx.b[n].getWorldPosition(new THREE.Vector3());
    const head = wp("head");
    return { top: new THREE.Vector3(head.x, head.y + 0.2 * s, head.z), headC: new THREE.Vector3(head.x, head.y + 0.085 * s, head.z), sl: wp("upper_arm.L"), sr: wp("upper_arm.R"), foot: new THREE.Vector3(out.pos[0], 0, out.pos[1]) };
  };
  const proj = (cam: { pos: THREE.Vector3; target: THREE.Vector3; fov: number }) => {
    const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.05, 100);
    c.position.copy(cam.pos); c.up.set(0, 1, 0); c.lookAt(cam.target); c.updateMatrixWorld(true); c.updateProjectionMatrix();
    return (p: THREE.Vector3) => { const v = p.clone().project(c); return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920]; };
  };
  const ids = process.argv.slice(2).filter((a) => !a.startsWith("-")) as T.WorldId[];
  const step = process.argv.includes("--fine") ? 0.1 : 0.5;
  const from = Number((process.argv.find((a) => a.startsWith("--from=")) ?? "--from=0").slice(7));
  const to = Number((process.argv.find((a) => a.startsWith("--to=")) ?? "--to=1e9").slice(5));
  for (const id of ids) {
    const S = T.sceneOf(id);
    let [t0, t1] = T.spans(id);
    t0 = Math.max(t0, from); t1 = Math.min(t1, to);
    if (id === "A" && process.argv.includes("--f0")) t1 = 1.6;
    let worst = 1e9, wt = 0;
    for (let t = t0; t < t1; t += step) {
      const A = (r: number) => S.W.at(r);
      const focus = (f: Focus, ts: number): [number, number] => {
        if (Array.isArray(f)) return f;
        const hp = S.p!.at(A(ts)).pos;
        const op = S.a!.at(A(ts)).pos;
        if (f === "H") return hp as [number, number];
        if (f === "O") return op as [number, number];
        return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
      };
      const cam = camAt(SHOTS[id], t, focus, undefined, 0.8);
      const P = proj(cam);
      const a = S.W.at(t);
      const bp = bones(S.p!.at(a, 0.3), false);
      const ba = bones(S.a!.at(a, 1.7), true);
      const yp = P(bp.top), ya = P(ba.top), hpC = P(bp.headC), haC = P(ba.headC);
      const fp = P(bp.foot), fa = P(ba.foot);
      const m = Math.min(yp[1], ya[1]);
      if (m < worst) { worst = m; wt = t; }
      const swp = Math.hypot(...[0, 1].map((i) => P(bp.sl)[i] - P(bp.sr)[i]) as [number, number]);
      const swa = Math.hypot(...[0, 1].map((i) => P(ba.sl)[i] - P(ba.sr)[i]) as [number, number]);
      console.log(`${id} ${t.toFixed(2)}s (f${Math.round(t * 30)}) cam ${cam.pos.x.toFixed(2)},${cam.pos.y.toFixed(2)},${cam.pos.z.toFixed(2)} you top y ${yp[1].toFixed(0)} head x ${hpC[0].toFixed(0)} foot y ${fp[1].toFixed(0)} h ${(fp[1] - yp[1]).toFixed(0)} sh ${swp.toFixed(0)} | him top y ${ya[1].toFixed(0)} head x ${haC[0].toFixed(0)} foot y ${fa[1].toFixed(0)} h ${(fa[1] - ya[1]).toFixed(0)} sh ${swa.toFixed(0)}`);
    }
    console.log(`== ${id}: highest head top y ${worst.toFixed(0)} at ${wt.toFixed(2)}s`);
  }
  process.exit(0);
})();
