import React, { useMemo } from "react";
import * as THREE from "three";
import { Boxer } from "../SparrKickReel/rig";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";

/**
 * SparrHeavyReel: the Kick reel's fighter with `wide` (the heavier man is broader). The ProAm reel's fighter on the Kick reel's rig (the one whose legs can kick), without the headgear,
 * and with what tells the two sports apart at a glance: `shin` puts sleeve shin guards and instep
 * pads on a man (the kicker). Every fighter is placed in WORLD space, anchor = `out.pos`.
 */

export type Look = {
  body: string;
  joint: string;
  glove: string;
  gloss?: number;
  gloveScale?: number;
  /** shin guards (and instep pads) in this colour: the man who kicks */
  shin?: string;
};

const gloveGeo = new THREE.SphereGeometry(0.064, 28, 20);
const cuffGeo = new THREE.CylinderGeometry(0.047, 0.05, 0.1, 20);
const shinGeo = new THREE.CylinderGeometry(0.062, 0.05, 1, 20, 1);
const capGeo = new THREE.SphereGeometry(0.062, 20, 12);
const instepGeo = new THREE.SphereGeometry(0.05, 18, 12);
const Z = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);

export const Fighter: React.FC<{
  rig: Rig;
  out: ActorOut;
  look: Look;
  scale?: number;
  mirror?: boolean;
  opacity?: number;
  at?: [number, number];
  facing?: number;
  shadows?: boolean;
  onBones?: (b: Boxer) => void;
  /** across his own shoulders and hips (the heavier man) */
  wide?: number;
}> = ({ rig, out, look, scale = 1, mirror = false, opacity = 1, at, facing, shadows = true, onBones, wide = 1 }) => {
  const ghost = opacity < 0.999;
  const inst = useMemo(() => {
    const bx = new Boxer(rig.scene, rig.clip);
    const m = (rough: number, metal = 0.05) => {
      const x = new THREE.MeshStandardMaterial({ roughness: rough, metalness: metal });
      if (ghost) {
        x.transparent = true;
        x.depthWrite = false;
      }
      return x;
    };
    const glove = new THREE.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.35 });
    if (ghost) {
      glove.transparent = true;
      glove.depthWrite = false;
    }
    const M = { body: m(0.58), joint: m(0.5, 0.2), glove, cuff: m(0.6) };
    M.cuff.color.set("#151516");
    const pad = new THREE.MeshPhysicalMaterial({ color: "#E4E3DE", roughness: 0.5, metalness: 0.02, clearcoat: 0.35, clearcoatRoughness: 0.45 });
    bx.obj.traverse((o) => {
      const sm = o as THREE.SkinnedMesh;
      if (!sm.isSkinnedMesh) return;
      const src = Array.isArray(sm.material) ? sm.material : [sm.material];
      sm.material = src.length > 1 ? [M.body, M.joint] : M.body;
      sm.castShadow = true;
      sm.receiveShadow = true;
    });
    const holder = new THREE.Group();
    holder.add(bx.obj);
    return { bx, holder, M, pad };
  }, [rig, ghost]);
  const { bx, holder, M, pad } = inst;
  const visible = opacity > 0.01;
  M.body.color.set(look.body);
  M.joint.color.set(look.joint);
  M.glove.color.set(look.glove);
  M.glove.roughness = 0.42 - 0.2 * (look.gloss ?? 0.4);
  M.glove.clearcoat = look.gloss ?? 0.4;
  if (look.shin) pad.color.set(look.shin);
  [M.body, M.joint, M.glove, M.cuff].forEach((x) => (x.opacity = opacity));
  holder.position.set(0, 0, 0);
  holder.rotation.set(0, 0, 0);
  holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  bx.apply(out.pose);
  const p = at ?? out.pos;
  const fy = facing ?? out.facing;
  holder.position.set(p[0], 0, p[1]);
  holder.rotation.set(0, fy, 0);
  holder.scale.set(scale * wide * (mirror ? -1 : 1), scale, scale);
  holder.visible = visible;
  holder.updateMatrixWorld(true);
  holder.traverse((o) => {
    const sm = o as THREE.SkinnedMesh;
    if (sm.isSkinnedMesh) sm.castShadow = shadows && !ghost;
  });
  onBones?.(bx);

  const gs = (look.gloveScale ?? 1) * scale;
  const gloves = (["L", "R"] as const).map((s) => {
    const g = bx.glove(s);
    const c = g.p.clone().addScaledVector(g.dir, 0.06 * gs);
    const q = new THREE.Quaternion().setFromUnitVectors(Z, g.dir);
    const cuffC = g.p.clone().addScaledVector(g.dir, -0.02 * scale);
    const cq = new THREE.Quaternion().setFromUnitVectors(Y, g.dir);
    return (
      <group key={s} visible={visible}>
        <mesh geometry={gloveGeo} material={M.glove} position={c} quaternion={q} scale={[1.02 * gs, 0.95 * gs, 1.3 * gs]} castShadow={shadows && !ghost} />
        <mesh geometry={cuffGeo} material={M.cuff} position={cuffC} quaternion={cq} scale={scale} castShadow={false} />
      </group>
    );
  });

  // shin guards: a padded sleeve from under the knee to the ankle, and a pad over the instep
  let pads: React.ReactNode = null;
  if (look.shin && visible) {
    pads = (["L", "R"] as const).map((sd) => {
      const knee = bx.b[`shin.${sd}`].getWorldPosition(new THREE.Vector3());
      const ankle = bx.b[`foot.${sd}`].getWorldPosition(new THREE.Vector3());
      const toe = bx.b[`toe.${sd}`].getWorldPosition(new THREE.Vector3());
      const d = ankle.clone().sub(knee);
      const len = d.length();
      const u = d.clone().normalize();
      const a0 = knee.clone().addScaledVector(u, len * 0.13);
      const a1 = knee.clone().addScaledVector(u, len * 0.93);
      const q = new THREE.Quaternion().setFromUnitVectors(Y, u.clone().negate());
      const ft = toe.clone().sub(ankle);
      const fq = new THREE.Quaternion().setFromUnitVectors(Z, ft.clone().normalize());
      return (
        <group key={sd}>
          <mesh geometry={shinGeo} material={pad} position={a0.clone().lerp(a1, 0.5)} quaternion={q} scale={[scale, a0.distanceTo(a1), scale]} castShadow={shadows && !ghost} />
          <mesh geometry={capGeo} material={pad} position={a0} quaternion={q} scale={[scale, scale * 0.55, scale]} />
          <mesh geometry={instepGeo} material={pad} position={ankle.clone().lerp(toe, 0.5).add(new THREE.Vector3(0, 0.012, 0))} quaternion={fq} scale={[0.95 * scale, 0.62 * scale, 1.75 * scale]} castShadow={false} />
        </group>
      );
    });
  }
  return (
    <>
      <primitive object={holder} />
      {gloves}
      {pads}
    </>
  );
};

