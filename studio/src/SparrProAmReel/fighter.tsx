import React, { useMemo } from "react";
import * as THREE from "three";
import { Boxer } from "../SparrFiveReel/rig";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";

/**
 * The Five rig's fighter, with the gear this reel is about:
 *  - `gloveScale`: amateur gloves are padded (1.22), pro gloves are small (0.9)
 *  - `gear` 0..1: the headgear on his head; `lift` 0..1 floats it off and fades it (the turn)
 *  - colours are set every frame, so a look can be LERPED (red corner → bone, blue corner → dark)
 * Every fighter is placed in WORLD space, anchor = `out.pos`, as in the Five reel.
 */

export type Look = {
  body: string;
  joint: string;
  glove: string;
  gloss?: number;
  gloveScale?: number;
  /** the headgear trim (the corner colour) */
  trim?: string;
  /** the trunks. Every fighter wears them (Musab 2026-12-19: the bare mannequin pelvis read as
   *  something else). Default: near-black satin with a band in the trim colour. */
  trunks?: string;
};

// boxing trunks: a waist piece over the pelvis and a loose leg on each thigh, so the mannequin's
// pelvis block is never the thing the eye lands on (HARD_RULES §6)
const waistGeo = new THREE.CylinderGeometry(0.158, 0.17, 0.2, 28, 1, false);
const bandGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.035, 28, 1, true);
const legGeo = new THREE.CylinderGeometry(0.098, 0.108, 1, 22, 1, true);

export const LOOKS = {
  amRed: { body: "#B4202C", joint: "#2A1416", glove: "#B4202C", gloss: 0.55, gloveScale: 1.22, trim: "#C21026" },
  amBlue: { body: "#2F4F94", joint: "#161C2A", glove: "#2F4F94", gloss: 0.55, gloveScale: 1.22, trim: "#2F4F94" },
  proHero: { body: "#D9D7D0", joint: "#2A2B2E", glove: "#B3101F", gloss: 0.7, gloveScale: 0.9 },
  proRival: { body: "#2F3236", joint: "#151618", glove: "#E4E3DE", gloss: 0.5, gloveScale: 0.9 },
  clone: { body: "#3B3D42", joint: "#1E1F22", glove: "#232427", gloss: 0.2, gloveScale: 0.95 },
} satisfies Record<string, Look>;

const lerpHex = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
/** a look between two looks */
export const mixLook = (a: Look, b: Look, k: number): Look => ({
  body: lerpHex(a.body, b.body, k),
  joint: lerpHex(a.joint, b.joint, k),
  glove: lerpHex(a.glove, b.glove, k),
  gloss: (a.gloss ?? 0.4) + ((b.gloss ?? 0.4) - (a.gloss ?? 0.4)) * k,
  gloveScale: (a.gloveScale ?? 1) + ((b.gloveScale ?? 1) - (a.gloveScale ?? 1)) * k,
  trim: a.trim ?? b.trim,
});

const gloveGeo = new THREE.SphereGeometry(0.064, 28, 20);
const cuffGeo = new THREE.CylinderGeometry(0.047, 0.05, 0.1, 20);
// the headgear: an open-face shell (the face at +z of the head), a brow pad, two cheek pads
const shellGeo = new THREE.SphereGeometry(0.132, 36, 22, Math.PI / 2 + 0.98, Math.PI * 2 - 1.96, 0.08 * Math.PI, 0.72 * Math.PI);
const browGeo = new THREE.TorusGeometry(0.132, 0.026, 10, 32, 1.7);
const cheekGeo = new THREE.BoxGeometry(0.05, 0.085, 0.035);
const chinGeo = new THREE.TorusGeometry(0.085, 0.007, 6, 24, Math.PI);
const Z = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);

export const Fighter: React.FC<{
  rig: Rig;
  out: ActorOut;
  look: Look;
  scale?: number;
  mirror?: boolean;
  opacity?: number;
  gear?: number;
  lift?: number;
  at?: [number, number];
  facing?: number;
  shadows?: boolean;
  onBones?: (b: Boxer) => void;
}> = ({ rig, out, look, scale = 1, mirror = false, opacity = 1, gear = 0, lift = 0, at, facing, shadows = true, onBones }) => {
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
    const leather = new THREE.MeshPhysicalMaterial({ color: "#141416", roughness: 0.48, metalness: 0.02, clearcoat: 0.45, clearcoatRoughness: 0.4, transparent: true });
    const trim = new THREE.MeshStandardMaterial({ color: "#C21026", roughness: 0.55, transparent: true });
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
    const shorts = new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.08, side: THREE.DoubleSide });
    const band = new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide });
    if (ghost) [shorts, band].forEach((x) => { x.transparent = true; x.depthWrite = false; });
    return { bx, holder, M, leather, trim, shorts, band };
  }, [rig, ghost]);
  const { bx, holder, M, leather, trim, shorts, band } = inst;
  const visible = opacity > 0.01;
  M.body.color.set(look.body);
  M.joint.color.set(look.joint);
  M.glove.color.set(look.glove);
  M.glove.roughness = 0.42 - 0.2 * (look.gloss ?? 0.4);
  M.glove.clearcoat = look.gloss ?? 0.4;
  trim.color.set(look.trim ?? "#C21026");
  [M.body, M.joint, M.glove, M.cuff].forEach((x) => (x.opacity = opacity));
  shorts.color.set(look.trunks ?? "#141417");
  band.color.set(look.trim ?? "#C21026");
  shorts.opacity = opacity;
  band.opacity = opacity;
  holder.position.set(0, 0, 0);
  holder.rotation.set(0, 0, 0);
  holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  bx.apply(out.pose);
  const p = at ?? out.pos;
  const fy = facing ?? out.facing;
  holder.position.set(p[0], 0, p[1]);
  holder.rotation.set(0, fy, 0);
  holder.scale.set(scale * (mirror ? -1 : 1), scale, scale);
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

  // the trunks: the waist rides the hips bone, each leg runs from the hip joint a little over a third
  // of the way down the thigh, so they follow every stance and kick
  const hipP = bx.b["hips"].getWorldPosition(new THREE.Vector3());
  const hipQ = bx.b["hips"].getWorldQuaternion(new THREE.Quaternion());
  const hipUp = new THREE.Vector3(0, 1, 0).applyQuaternion(hipQ);
  const waistC = hipP.clone().addScaledVector(hipUp, 0.02 * scale);
  const bandC = hipP.clone().addScaledVector(hipUp, 0.105 * scale);
  const legs = (["L", "R"] as const).map((s) => {
    const a = bx.b[`thigh${s}`].getWorldPosition(new THREE.Vector3());
    const b = bx.b[`shin${s}`].getWorldPosition(new THREE.Vector3());
    const d = b.clone().sub(a);
    const len = d.length();
    d.normalize();
    const h = len * 0.42;
    const c = a.clone().addScaledVector(d, h / 2 - 0.03 * scale);
    const q = new THREE.Quaternion().setFromUnitVectors(Y, d);
    return <mesh key={`leg${s}`} geometry={legGeo} material={shorts} position={c} quaternion={q} scale={[scale, h + 0.03 * scale, scale]} castShadow={shadows && !ghost} />;
  });
  const trunks = (
    <group visible={visible}>
      <mesh geometry={waistGeo} material={shorts} position={waistC} quaternion={hipQ} scale={scale} castShadow={shadows && !ghost} />
      <mesh geometry={bandGeo} material={band} position={bandC} quaternion={hipQ} scale={[scale * 1.01, scale, scale * 1.01]} />
      {legs}
    </group>
  );

  // the headgear: on the head bone, turned the way the man faces, nodding with him
  let head: React.ReactNode = null;
  const ga = gear * (1 - lift) * opacity;
  if (ga > 0.01) {
    const hp = bx.b["head"].getWorldPosition(new THREE.Vector3());
    const hq = bx.b["head"].getWorldQuaternion(new THREE.Quaternion());
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(hq);
    const centre = hp.clone().addScaledVector(up, 0.095 * scale);
    centre.y += lift * 0.7;
    leather.opacity = ga;
    trim.opacity = ga;
    const nod = out.pose.headNod;
    head = (
      <group position={centre} rotation={[nod, fy, 0, "YXZ"]} scale={scale * (1 + lift * 0.1)} visible={visible}>
        <mesh geometry={shellGeo} material={leather} scale={[1, 1.07, 1]} castShadow={shadows && !ghost && lift < 0.3} />
        <mesh geometry={browGeo} material={trim} position={[0, 0.035, 0]} rotation={[-Math.PI / 2, -Math.PI / 2 - 0.85, 0, "YXZ"]} />
        <mesh geometry={cheekGeo} material={leather} position={[0.1, -0.035, 0.075]} rotation={[0, 0.7, 0]} />
        <mesh geometry={cheekGeo} material={leather} position={[-0.1, -0.035, 0.075]} rotation={[0, -0.7, 0]} />
        <mesh geometry={chinGeo} material={leather} position={[0, -0.105, 0.02]} rotation={[Math.PI / 2, 0, Math.PI, "YXZ"]} />
      </group>
    );
  }
  return (
    <>
      <primitive object={holder} />
      {gloves}
      {trunks}
      {head}
    </>
  );
};

/* ------------------------------------------------------------ the probe -- */

let probe: { bx: Boxer; holder: THREE.Group } | null = null;
/** where a posed fighter's gloves and head are this frame, without drawing him */
export const bonesOf = (rig: Rig, out: ActorOut, o: { at?: [number, number]; facing?: number; scale?: number; mirror?: boolean } = {}) => {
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
    chest: bx.b["spine003"].getWorldPosition(new THREE.Vector3()),
  };
};
