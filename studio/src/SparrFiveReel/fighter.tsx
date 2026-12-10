import React, { useMemo } from "react";
import * as THREE from "three";
import { Boxer } from "./rig";
import type { ActorOut } from "./actor";

/**
 * A fighter = the procedural boxer + gloves + real shadows. Every fighter is
 * placed in WORLD space (no parent transforms), so its anchor — the point
 * between the feet the weight sits over — is exactly `out.pos`. That is what
 * keeps a fighter centred on a floor ring at any scale.
 */

export type Look = {
  body: string;
  joint: string;
  glove: string;
  /** glove sheen: red leather is glossy, the clones' are matte */
  gloss?: number;
};

export const LOOK = {
  hero: { body: "#D9D7D0", joint: "#2A2B2E", glove: "#B3101F", gloss: 0.7 },
  clone: { body: "#3B3D42", joint: "#1E1F22", glove: "#232427", gloss: 0.2 },
  tall: { body: "#4A5468", joint: "#22262E", glove: "#E4E3DE", gloss: 0.4 },
  short: { body: "#6A5546", joint: "#2A221D", glove: "#1B1B1D", gloss: 0.4 },
  mover: { body: "#8E9094", joint: "#2C2D30", glove: "#2E3B55", gloss: 0.5 },
  rival: { body: "#2F3236", joint: "#151618", glove: "#E4E3DE", gloss: 0.5 },
} satisfies Record<string, Look>;

export type Rig = { scene: THREE.Group; clip: THREE.AnimationClip };

const mats = (look: Look, ghost: boolean) => {
  const m = (c: string, rough: number, metal = 0.05) => {
    const x = new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: rough, metalness: metal });
    if (ghost) {
      x.transparent = true;
      x.depthWrite = false;
    }
    return x;
  };
  const glove = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(look.glove),
    roughness: 0.42 - 0.2 * (look.gloss ?? 0.4),
    metalness: 0.0,
    clearcoat: look.gloss ?? 0.4,
    clearcoatRoughness: 0.35,
  });
  if (ghost) {
    glove.transparent = true;
    glove.depthWrite = false;
  }
  return { body: m(look.body, 0.58), joint: m(look.joint, 0.5, 0.2), glove, cuff: m("#151516", 0.6) };
};

const gloveGeo = new THREE.SphereGeometry(0.064, 28, 20);
const cuffGeo = new THREE.CylinderGeometry(0.047, 0.05, 0.1, 20);
const Z = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);

export const Fighter: React.FC<{
  rig: Rig;
  out: ActorOut;
  look: Look;
  scale?: number;
  mirror?: boolean;
  opacity?: number;
  /** override where the fighter stands / faces (instancing one actor many times) */
  at?: [number, number];
  facing?: number;
  shadows?: boolean;
  onBones?: (b: Boxer) => void;
}> = ({ rig, out, look, scale = 1, mirror = false, opacity = 1, at, facing, shadows = true, onBones }) => {
  const ghost = opacity < 0.999;
  const inst = useMemo(() => {
    const bx = new Boxer(rig.scene, rig.clip);
    const M = mats(look, ghost);
    bx.obj.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      const src = Array.isArray(m.material) ? m.material : [m.material];
      m.material = src.length > 1 ? [M.body, M.joint] : M.body;
      m.castShadow = true;
      m.receiveShadow = true;
    });
    const holder = new THREE.Group();
    holder.add(bx.obj);
    return { bx, holder, M };
  }, [rig, look, ghost]);
  const { bx, holder, M } = inst;
  const visible = opacity > 0.01;
  // a mirrored holder (southpaw) needs nothing else: three flips the winding for a negative determinant
  [M.body, M.joint, M.glove, M.cuff].forEach((m) => (m.opacity = opacity));
  holder.position.set(0, 0, 0);
  holder.rotation.set(0, 0, 0);
  holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  bx.apply(out.pose);
  const p = at ?? out.pos;
  holder.position.set(p[0], 0, p[1]);
  holder.rotation.set(0, facing ?? out.facing, 0);
  holder.scale.set(scale * (mirror ? -1 : 1), scale, scale);
  holder.visible = visible;
  holder.updateMatrixWorld(true);
  holder.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh) m.castShadow = shadows && !ghost;
  });
  onBones?.(bx);

  const gloves = (["L", "R"] as const).map((s) => {
    const g = bx.glove(s);
    const c = g.p.clone().addScaledVector(g.dir, 0.06 * scale);
    const q = new THREE.Quaternion().setFromUnitVectors(Z, g.dir);
    const cuffC = g.p.clone().addScaledVector(g.dir, -0.02 * scale);
    const cq = new THREE.Quaternion().setFromUnitVectors(Y, g.dir);
    return (
      <group key={s} visible={visible}>
        <mesh geometry={gloveGeo} material={M.glove} position={c} quaternion={q} scale={[1.02 * scale, 0.95 * scale, 1.3 * scale]} castShadow={shadows && !ghost} />
        <mesh geometry={cuffGeo} material={M.cuff} position={cuffC} quaternion={cq} scale={scale} castShadow={false} />
      </group>
    );
  });
  return (
    <>
      <primitive object={holder} />
      {gloves}
    </>
  );
};

/* ------------------------------------------------------------ the probe -- */

let probe: { bx: Boxer; holder: THREE.Group } | null = null;
/** where a posed fighter's gloves and head are this frame, without drawing him */
export const bonesOf = (
  rig: Rig,
  out: ActorOut,
  o: { at?: [number, number]; facing?: number; scale?: number; mirror?: boolean } = {},
) => {
  if (!probe) {
    const bx = new Boxer(rig.scene, rig.clip);
    const holder = new THREE.Group();
    holder.add(bx.obj);
    probe = { bx, holder };
  }
  const { bx, holder } = probe;
  const s = o.scale ?? 1;
  holder.position.set(0, 0, 0);
  holder.rotation.set(0, 0, 0);
  holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  bx.apply(out.pose);
  const p = o.at ?? out.pos;
  holder.position.set(p[0], 0, p[1]);
  holder.rotation.set(0, o.facing ?? out.facing, 0);
  holder.scale.set(s * (o.mirror ? -1 : 1), s, s);
  holder.updateMatrixWorld(true);
  const gl = bx.glove("L");
  const gr = bx.glove("R");
  return {
    gloveL: gl.p.clone().addScaledVector(gl.dir, 0.06 * s),
    gloveR: gr.p.clone().addScaledVector(gr.dir, 0.06 * s),
    head: bx.b["head"].getWorldPosition(new THREE.Vector3()),
  };
};
