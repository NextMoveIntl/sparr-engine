import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Boxer } from "../src/SparrKickReel/rig";
import type { ActorOut } from "../src/SparrFiveReel/actor";
import { HeavyActor } from "../src/SparrHeavyReel/actor";
import { GuardActor } from "../src/SparrGuardReel/timeline";

/** SparrGuardReel: where a straight's glove ends (from a man at the origin facing +x), and where a normal man's eye is. */
const GS = 1.16;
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
  const bones = (out: ActorOut, s: number, w: number) => {
    holder.position.set(0, 0, 0); holder.rotation.set(0, 0, 0); holder.scale.set(1, 1, 1); holder.updateMatrixWorld(true);
    bx.apply(out.pose);
    holder.position.set(out.pos[0], 0, out.pos[1]); holder.rotation.set(0, out.facing, 0); holder.scale.set(s * w, s, s); holder.updateMatrixWorld(true);
    const wp = (n: string) => bx.b[n].getWorldPosition(new THREE.Vector3());
    const gl = bx.glove("L"); const gr = bx.glove("R");
    const k = GS * s; const head = wp("head");
    return { gL: gl.p.clone().addScaledVector(gl.dir, 0.06 * k + 0.064 * 1.3 * k), gR: gr.p.clone().addScaledVector(gr.dir, 0.06 * k + 0.064 * 1.3 * k), headC: new THREE.Vector3(head.x, head.y + 0.085 * s, head.z) };
  };
  const HIM = { lat: 0.3, st: 0.42, crouch: 0.07, weight: 0.52, blade: 0.28, bounce: 0.004 };
  const s = Number(process.argv[2] ?? 1.07);
  for (const hand of ["L", "R"] as const) for (const aimY of [-0.15, -0.09, 0, 0.09]) for (const rk of [1, 0.8, 0.7]) {
    const a = new HeavyActor(0, 0, Math.PI / 2, HIM);
    a.straight(1, hand, "turn", { aimY, rk });
    const b = bones(a.at(1.19), s, 1.04);
    const p = hand === "L" ? b.gL : b.gR;
    console.log(hand, "aimY", aimY, "rk", rk, "front", p.toArray().map((x) => x.toFixed(3)).join(" "));
  }
  const a0 = new HeavyActor(0, 0, Math.PI / 2, HIM);
  const b0 = bones(a0.at(0.5), s, 1.04);
  console.log("him at rest: head", b0.headC.toArray().map((x) => x.toFixed(3)).join(" "), "gloves", b0.gL.toArray().map((x) => x.toFixed(3)).join(" "));
  for (const [ty, tz, tx, lo] of [[0.3, 0.05, 0.1, 1], [0.35, 0.0, 0.12, 1], [0.4, -0.05, 0.12, 1], [0.3, -0.05, 0.14, 1], [0.25, 0.0, 0.16, 1]]) {
    const g = new GuardActor(0, 0, Math.PI / 2, HIM);
    g.loose.go(0, 0.1, lo);
    const o = g.at(1);
    o.pose.handR.y += ty; o.pose.handR.z += tz; o.pose.handR.x += tx;
    const b = bones(o, s, 1.04);
    console.log("tap", ty, tz, tx, "loose", lo, "gR", b.gR.toArray().map((x) => x.toFixed(2)).join(" "), "head", b.headC.toArray().map((x) => x.toFixed(2)).join(" "));
  }
  const y = new HeavyActor(0, 0, -Math.PI / 2, { lat: 0.28, st: 0.42, crouch: 0.085, weight: 0.55, blade: 0.32, bounce: 0.008 });
  const by = bones(y.at(0.5), 1, 1);
  console.log("you at rest (facing -x): head", by.headC.toArray().map((x) => x.toFixed(3)).join(" "));
})();
