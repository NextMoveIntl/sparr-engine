import React, { useMemo } from "react";
import * as THREE from "three";
import { Boxer } from "../SparrFiveReel/rig";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";
import { Headguard } from "./guard";
import { fitTrunks, makeTrunks } from "./trunks";
import { buildGlove, gloveMats, setGlove } from "./glove";

/**
 * The house fighter (the Five rig, with trunks as in SparrProAmReel/fighter), plus what this reel needs:
 *  - `reach`: a glove led to a point in the world (the hook that lands ON the pad, not near it)
 *  - `turn` / `tip`: the head taken round by a shot, the neck sharing it
 *  - the reel's own gloves and headguard
 */
export type Look = { body: string; joint: string; glove: string; strap: string; trim: string; trunks: string; band: string };
export const BONE: Look = { body: "#D9D7D0", joint: "#2A2B2E", glove: "#EAE7DF", strap: "#1C1C1E", trim: "#4A4640", trunks: "#17181B", band: "#D9D7D0" };
export const STEEL: Look = { body: "#5A6069", joint: "#1B1C20", glove: "#17181B", strap: "#DAD7CE", trim: "#5E6168", trunks: "#0F1012", band: "#8E9094" };

export type Reach = { p: THREE.Vector3; k: number; elbow?: number };
export type Extra = { L?: Reach; R?: Reach; turn?: number; tip?: number; nod?: number };
export type Frame = {
  gloveL: THREE.Vector3;
  gloveR: THREE.Vector3;
  dirL: THREE.Vector3;
  dirR: THREE.Vector3;
  /** the middle of the head and its turn (identity = facing +z) */
  headC: THREE.Vector3;
  headQ: THREE.Quaternion;
  chest: THREE.Vector3;
  shL: THREE.Vector3;
  shR: THREE.Vector3;
  fwd: THREE.Vector3;
  left: THREE.Vector3;
};

const GS = 1.24;
const FIST = 0.075 * GS; // wrist to the middle of the fist
const Y = new THREE.Vector3(0, 1, 0);
type Kit = { bx: Boxer; holder: THREE.Group; headRest: THREE.Quaternion };
const mkKit = (rig: Rig): Kit => {
  const bx = new Boxer(rig.scene, rig.clip);
  const holder = new THREE.Group();
  holder.add(bx.obj);
  holder.updateMatrixWorld(true);
  bx.captureRest();
  return { bx, holder, headRest: bx.b["head"].getWorldQuaternion(new THREE.Quaternion()) };
};
const spin = (b: THREE.Object3D, axis: THREE.Vector3, a: number) => {
  const wq = b.getWorldQuaternion(new THREE.Quaternion());
  const pq = b.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
  b.quaternion.copy(pq.multiply(new THREE.Quaternion().setFromAxisAngle(axis, a).multiply(wq)));
  b.updateMatrixWorld(true);
};
const fistOf = (bx: Boxer, s: "L" | "R") => {
  const g = bx.glove(s);
  return { p: g.p.clone().addScaledVector(g.dir, FIST), dir: g.dir };
};
const poseKit = (kit: Kit, out: ActorOut, x: Extra): Frame => {
  const { bx, holder } = kit;
  for (const n of ["hand.L", "hand.R"]) bx.b[n].scale.setScalar(1);
  holder.position.set(0, 0, 0);
  holder.rotation.set(0, 0, 0);
  holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  const co = Math.cos(out.facing);
  const si = Math.sin(out.facing);
  const toLocal = (p: THREE.Vector3) => {
    const dx = p.x - out.pos[0];
    const dz = p.z - out.pos[1];
    return new THREE.Vector3(dx * co - dz * si, p.y, dx * si + dz * co);
  };
  const pose = { ...out.pose, handL: { ...out.pose.handL }, handR: { ...out.pose.handR } };
  bx.apply(pose);
  for (const s of ["L", "R"] as const) {
    const r = x[s];
    if (!r || r.k <= 0.001) continue;
    const from = fistOf(bx, s).p;
    const goal = from.clone().lerp(toLocal(r.p), r.k);
    const h = s === "L" ? pose.handL : pose.handR;
    for (let i = 0; i < 4; i++) {
      const now = fistOf(bx, s).p;
      h.x += goal.x - now.x;
      h.y += goal.y - now.y;
      h.z += goal.z - now.z;
      bx.apply(pose);
    }
    if (r.elbow) {
      const a = bx.b[`upper_arm.${s}`].getWorldPosition(new THREE.Vector3());
      const w = bx.b[`hand.${s}`].getWorldPosition(new THREE.Vector3());
      spin(bx.b[`upper_arm.${s}`], w.sub(a).normalize(), (s === "L" ? 1 : -1) * r.elbow * r.k);
    }
  }
  if (x.turn || x.tip || x.nod) {
    const Zf = new THREE.Vector3(0, 0, 1);
    const X = new THREE.Vector3(1, 0, 0);
    for (const [n, k] of [["neck", 0.4], ["head", 0.6]] as const) {
      if (x.turn) spin(bx.b[n], Y, x.turn * k);
      if (x.tip) spin(bx.b[n], Zf, x.tip * k);
      if (x.nod) spin(bx.b[n], X, x.nod * k);
    }
  }
  holder.position.set(out.pos[0], 0, out.pos[1]);
  holder.rotation.set(0, out.facing, 0);
  holder.updateMatrixWorld(true);
  const wp = (n: string) => bx.b[n].getWorldPosition(new THREE.Vector3());
  const L = fistOf(bx, "L");
  const R = fistOf(bx, "R");
  const headQ = bx.b["head"].getWorldQuaternion(new THREE.Quaternion()).multiply(kit.headRest.clone().invert());
  const headC = wp("head").add(new THREE.Vector3(-0.02, 0.125, 0.05).applyQuaternion(headQ));
  return {
    gloveL: L.p,
    gloveR: R.p,
    dirL: L.dir,
    dirR: R.dir,
    headC,
    headQ,
    chest: wp("spine.003"),
    shL: wp("upper_arm.L"),
    shR: wp("upper_arm.R"),
    fwd: new THREE.Vector3(si, 0, co),
    left: new THREE.Vector3(co, 0, -si),
  };
};

let probe: Kit | null = null;
/** where he is this frame, without drawing him */
export const frameOf = (rig: Rig, out: ActorOut, x: Extra = {}): Frame => poseKit((probe ??= mkKit(rig)), out, x);


export type GuardOn = { on: true; /** turned on the head by this much (a loose one) */ slip?: number; tilt?: number; /** its strap hangs open, out of sight */ undone?: boolean } | { on: false; p: THREE.Vector3; q: THREE.Quaternion } | null;

export const Man: React.FC<{ rig: Rig; out: ActorOut; look: Look; x?: Extra; guard?: GuardOn }> = ({ rig, out, look, x = {}, guard = null }) => {
  const I = useMemo(() => {
    const kit = mkKit(rig);
    const std = (c: string, r: number, m = 0.05) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const body = std(look.body, 0.56);
    const joint = std(look.joint, 0.5, 0.2);
    const shorts = std(look.trunks, 0.38, 0.08);
    shorts.side = THREE.DoubleSide;
    const band = std(look.band, 0.5);
    band.side = THREE.DoubleSide;
    kit.bx.obj.traverse((o) => {
      const sm = o as THREE.SkinnedMesh;
      if (!sm.isSkinnedMesh) return;
      const src = Array.isArray(sm.material) ? sm.material : [sm.material];
      sm.material = src.length > 1 ? [body, joint] : body;
      sm.castShadow = true;
      sm.receiveShadow = true;
    });
    const G = gloveMats(look.glove, look.strap, look.trim);
    return { kit, shorts, band, tr: makeTrunks(kit.bx), gl: buildGlove(G), gr: buildGlove(G) };
  }, [rig, look]);
  const F = poseKit(I.kit, out, x);
  // the rig's own fist is folded away inside the glove: on a bent wrist the thumb came out through the leather
  for (const n of ["hand.L", "hand.R"]) I.kit.bx.b[n].scale.setScalar(0.3);
  I.kit.holder.updateMatrixWorld(true);
  const inL = F.left.clone().multiplyScalar(-1).add(new THREE.Vector3(0, 0.25, 0));
  const inR = F.left.clone().add(new THREE.Vector3(0, 0.25, 0));
  setGlove(I.gl, F.gloveL, F.dirL, inL, GS);
  setGlove(I.gr, F.gloveR, F.dirR, inR, GS);
  const b = I.kit.bx.b;
  const hipP = b["hips"].getWorldPosition(new THREE.Vector3());
  const hipQ = b["hips"].getWorldQuaternion(new THREE.Quaternion());
  const legOf = (s: "L" | "R") => {
    const p = b[`thigh${s}`].getWorldPosition(new THREE.Vector3());
    const up = p.clone().sub(b[`shin${s}`].getWorldPosition(new THREE.Vector3())).normalize();
    return { p, q: new THREE.Quaternion().setFromUnitVectors(Y, up) };
  };
  const lL = legOf("L");
  const lR = legOf("R");
  fitTrunks(I.tr, { p: hipP, q: hipQ }, lL, lR);
  let g: React.ReactNode = null;
  if (guard?.on) {
    const q = F.headQ.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, guard.slip ?? 0, guard.tilt ?? 0)));
    g = <Headguard p={F.headC} q={q} undone={guard.undone} />;
  } else if (guard) g = <Headguard p={guard.p} q={guard.q} undone />;
  return (
    <>
      <primitive object={I.kit.holder} />
      <primitive object={I.gl} />
      <primitive object={I.gr} />
      <mesh geometry={I.tr.cloth} material={I.shorts} position={hipP} quaternion={hipQ} castShadow frustumCulled={false} />
      <mesh geometry={I.tr.band} material={I.band} position={hipP} quaternion={hipQ} frustumCulled={false} />
      <mesh geometry={I.tr.L} material={I.shorts} position={lL.p} quaternion={lL.q} castShadow frustumCulled={false} />
      <mesh geometry={I.tr.R} material={I.shorts} position={lR.p} quaternion={lR.q} castShadow frustumCulled={false} />
      {g}
    </>
  );
};
