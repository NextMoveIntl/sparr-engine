import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Boxer } from "../src/SparrKickReel/rig";
import type { ActorOut } from "../src/SparrFiveReel/actor";

/** Loads SparrKickReel's rig in node (no GL) so gloves, heads, knees and ankles can be measured. */
export const loadRig = async () => {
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
  const bones = (out: ActorOut) => {
    holder.position.set(0, 0, 0);
    holder.rotation.set(0, 0, 0);
    holder.updateMatrixWorld(true);
    bx.apply(out.pose);
    holder.position.set(out.pos[0], 0, out.pos[1]);
    holder.rotation.set(0, out.facing, 0);
    holder.updateMatrixWorld(true);
    const wp = (n: string) => bx.b[n].getWorldPosition(new THREE.Vector3());
    const gl = bx.glove("L");
    const gr = bx.glove("R");
    return {
      gloveL: gl.p.clone().addScaledVector(gl.dir, 0.06),
      gloveR: gr.p.clone().addScaledVector(gr.dir, 0.06),
      dirL: gl.dir,
      dirR: gr.dir,
      head: wp("head"),
      chest: wp("spine.003"),
      shL: wp("upper_arm.L"),
      shR: wp("upper_arm.R"),
      hips: wp("hips"),
      hipL: wp("thigh.L"), hipR: wp("thigh.R"), kneeL: wp("shin.L"), kneeR: wp("shin.R"), ankleL: wp("foot.L"), ankleR: wp("foot.R"), toeR: wp("toe.R"),
    };
  };
  return { bx, bones };
};
