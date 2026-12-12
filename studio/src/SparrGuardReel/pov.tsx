import React, { useMemo } from "react";
import * as THREE from "three";
import { Track } from "../SparrFiveReel/actor";
import type { Cam } from "../SparrFiveReel/camera";

/**
 * SparrGuardReel — the camera inside the guard (the reel's new thing).
 *
 * The lens is the viewer's eyes. His own two gloves and forearms are drawn in the CAMERA's frame
 * (x right, y up, z back: -z is where he looks), so they stay where a boxer sees his own hands
 * whatever the lens does. `Guard` is the model of those hands, pure in t:
 *   shell   0..1  the gloves pulled tight over the face (hiding): close to the lens, together
 *   low     0..1  the right hand dropped from the chin (the mistake that gets punished)
 *   rest    0..1  after the bell: both hands down and out of the way
 *   jab(t, hand, reach)  a straight that is fully out at t, `reach` metres in front of the eye
 *   swing(t, hand)       a wide wild hook (trying to beat him)
 *   recoil(t, hand, mag) a shot of his landing on that glove: it is knocked back toward the face
 * The gloves are never apart at rest: every move ends back in the guard.
 */

export type Hand = "L" | "R";
type Move = { t: number; hand: Hand; reach: number; slow: number; wild: boolean };
type Recoil = { t: number; hand: Hand; mag: number };
type Block = { t: number; hand: Hand };
export type GlovePose = { p: THREE.Vector3; e: number; side: number };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const POV_OUT = 0.16;

/** camera-local rest positions (metres) */
const GUARD = { L: new THREE.Vector3(-0.125, -0.215, -0.37), R: new THREE.Vector3(0.13, -0.225, -0.32) };
const SHELL = { L: new THREE.Vector3(-0.086, -0.11, -0.25), R: new THREE.Vector3(0.09, -0.115, -0.24) };
const LOW = new THREE.Vector3(0.035, -0.17, 0.03);
const REST = new THREE.Vector3(0, -0.24, 0.06);
/** where a glove goes to catch his straight: in front of the face, toward the middle */
const BLOCK = { L: new THREE.Vector3(-0.055, -0.125, -0.31), R: new THREE.Vector3(0.06, -0.13, -0.3) };

/** where the right glove is held up to be shown (world I3's red ring): low right, inside the frame */
const SHOW_R = new THREE.Vector3(0.05, -0.15, -0.42);

export class Guard {
  /** 0..1: the right glove held up into view, to be ringed */
  show = new Track(0);
  shell = new Track(0);
  low = new Track(0);
  rest = new Track(0);
  moves: Move[] = [];
  recoils: Recoil[] = [];
  blocks: Block[] = [];
  /** his straight is caught on this glove at t: it goes out to meet it, then comes home */
  block(t: number, hand: Hand) {
    this.blocks.push({ t, hand });
  }
  jab(t: number, hand: Hand = "L", reach = 0.95, slow = 1) {
    this.moves.push({ t, hand, reach, slow, wild: false });
    return t;
  }
  swing(t: number, hand: Hand, slow = 1.3) {
    this.moves.push({ t, hand, reach: 0.8, slow, wild: true });
    return t;
  }
  recoil(t: number, hand: Hand, mag = 1) {
    this.recoils.push({ t, hand, mag });
  }
  /** extension of a move at t: 0 in the guard, 1 fully out */
  static env(m: Move, t: number) {
    const out = POV_OUT * m.slow;
    const dt = t - m.t;
    if (dt < -out || dt > 0.3 * m.slow) return 0;
    if (dt < 0) return sm(1 + dt / out);
    if (dt < 0.04) return 1;
    return 1 - sm((dt - 0.04) / (0.24 * m.slow));
  }
  /** how far the head goes in with a straight (the lens moves with it) */
  lunge(t: number) {
    let k = 0;
    for (const m of this.moves) if (!m.wild) k = Math.max(k, Guard.env(m, t));
    return 0.07 * k;
  }
  at(t: number): { L: GlovePose; R: GlovePose } {
    const sh = this.shell.at(t);
    const lo = this.low.at(t);
    const re = this.rest.at(t);
    const pose = (hand: Hand): GlovePose => {
      const side = hand === "L" ? -1 : 1;
      const p = GUARD[hand].clone().lerp(SHELL[hand], sh);
      if (hand === "R") p.addScaledVector(LOW, lo);
      if (hand === "R") p.lerp(SHOW_R, this.show.at(t));
      p.addScaledVector(REST, re);
      p.x += side * 0.04 * re;
      for (const b of this.blocks) {
        if (b.hand !== hand) continue;
        const dt = t - b.t;
        if (dt < -0.16 || dt > 0.45) continue;
        const k = dt < 0 ? sm(1 + dt / 0.14) : dt < 0.08 ? 1 : 1 - sm((dt - 0.08) / 0.32);
        p.lerp(BLOCK[hand], k);
      }
      // a slow breathing drift so the hands are alive
      p.y += 0.004 * Math.sin(t * 2.3 + side);
      p.x += 0.003 * Math.sin(t * 1.7 + 2 * side);
      let e = 0;
      for (const m of this.moves) {
        if (m.hand !== hand) continue;
        const k = Guard.env(m, t);
        if (k <= 0) continue;
        if (m.wild) {
          // a wide hook: out to the side and round
          const tgt = new THREE.Vector3(-side * 0.05, -0.02, -m.reach);
          const q = p.clone().lerp(tgt, k);
          q.x += side * 0.3 * Math.sin(Math.PI * k);
          q.y += 0.05 * Math.sin(Math.PI * k);
          p.copy(q);
          e = Math.max(e, k * 0.7);
        } else {
          const tgt = new THREE.Vector3(-side * 0.025, -0.05, -m.reach);
          p.lerp(tgt, k);
          e = Math.max(e, k);
        }
      }
      for (const r of this.recoils) {
        if (r.hand !== hand) continue;
        const dt = t - r.t;
        if (dt < 0 || dt > 0.5) continue;
        const k = r.mag * Math.exp(-dt / 0.09) * Math.min(1, dt / 0.02 + 0.3);
        p.z += 0.07 * k;
        p.y -= 0.012 * k;
      }
      return { p, e, side };
    };
    return { L: pose("L"), R: pose("R") };
  }
}

/* ---------------------------------------------------------------- frames -- */

/** the camera's basis: right, up, forward (world) */
export const camBasis = (cam: Cam) => {
  const f = cam.target.clone().sub(cam.pos).normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const u = new THREE.Vector3().crossVectors(r, f).normalize();
  return { f, r, u };
};
/** camera-local (x right, y up, -z forward) to world */
export const toWorld = (cam: Cam, v: THREE.Vector3) => {
  const { f, r, u } = camBasis(cam);
  return cam.pos.clone().addScaledVector(r, v.x).addScaledVector(u, v.y).addScaledVector(f, -v.z);
};
const toWorldDir = (cam: Cam, v: THREE.Vector3) => {
  const { f, r, u } = camBasis(cam);
  return new THREE.Vector3().addScaledVector(r, v.x).addScaledVector(u, v.y).addScaledVector(f, -v.z).normalize();
};

/** the front of a glove (its knuckles), world: where his shots meet it */
export const gloveFront = (cam: Cam, g: GlovePose) => {
  const ax = gloveAxes(g);
  return toWorld(cam, g.p.clone().addScaledVector(ax.z, 0.1));
};

/**
 * The glove's own axes, camera-local: z = the way the knuckles point, y = the back of the hand.
 * In the guard the knuckles point up and forward and the back of the hand faces him, so the
 * viewer sees the palm side and the thumb; out on a straight the knuckles point at him, palm down.
 */
const gloveAxes = (g: GlovePose) => {
  const zG = new THREE.Vector3(g.side * -0.06, 0.8, -0.6).normalize();
  const zP = new THREE.Vector3(g.side * -0.08, -0.04, -1).normalize();
  const z = zG.clone().lerp(zP, g.e).normalize();
  const yG = new THREE.Vector3(g.side * 0.42, 0.0, -1);
  const yP = new THREE.Vector3(g.side * -0.25, 1, 0);
  const y0 = yG.clone().lerp(yP, g.e);
  const y = y0.addScaledVector(z, -y0.dot(z)).normalize();
  const x = new THREE.Vector3().crossVectors(y, z).normalize();
  return { x, y, z };
};

/* ------------------------------------------------------------- drawing -- */

const SPH = new THREE.SphereGeometry(1, 48, 32);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 36, 1);
const CAP = new THREE.CapsuleGeometry(1, 1, 10, 24);
const RING = new THREE.TorusGeometry(1, 0.06, 12, 64);

/** a cylinder between two world points, radius r0 at a and r1 at b */
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r0: number; r1: number; m: THREE.Material }> = ({ a, b, r0, r1, m }) => {
  const d = b.clone().sub(a);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const geo = useMemo(() => new THREE.CylinderGeometry(r1, r0, 1, 32, 1), [r0, r1]);
  return (
    <group>
      <mesh geometry={geo} material={m} position={a.clone().lerp(b, 0.5)} quaternion={q} scale={[1, len, 1]} castShadow={false} />
      <mesh geometry={SPH} material={m} position={b} scale={r1 * 1.02} />
    </group>
  );
};

/** two-bone arm: shoulder -> elbow -> wrist, the elbow pointing down and out */
const elbowOf = (s: THREE.Vector3, w: THREE.Vector3, side: number, l1 = 0.29, l2 = 0.27) => {
  const d = w.clone().sub(s);
  const L = Math.min(d.length(), l1 + l2 - 1e-3);
  const u = d.clone().normalize();
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pole = new THREE.Vector3(side * 0.55, -1, 0.15);
  const pn = pole.addScaledVector(u, -pole.dot(u)).normalize();
  return s.clone().addScaledVector(u, a).addScaledVector(pn, h);
};

export const POV_MAT = {
  glove: new THREE.MeshPhysicalMaterial({ color: "#A30E1C", roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.45, sheen: 0.3, sheenColor: new THREE.Color("#FF6B6B") }),
  strap: new THREE.MeshPhysicalMaterial({ color: "#E4E3DE", roughness: 0.45, clearcoat: 0.3 }),
  palm: new THREE.MeshPhysicalMaterial({ color: "#7E0A16", roughness: 0.55, metalness: 0, clearcoat: 0.2 }),
  seam: new THREE.MeshStandardMaterial({ color: "#B8A493", roughness: 0.7 }),
  skin: new THREE.MeshStandardMaterial({ color: "#C9A07A", roughness: 0.62, metalness: 0 }),
  wrap: new THREE.MeshStandardMaterial({ color: "#D9D4C8", roughness: 0.85 }),
  mark: new THREE.MeshBasicMaterial({ color: "#E3132D", transparent: true, depthWrite: false, depthTest: false, toneMapped: false }),
};

const Glove: React.FC<{ cam: Cam; g: GlovePose }> = ({ cam, g }) => {
  const ax = gloveAxes(g);
  const X = toWorldDir(cam, ax.x);
  const Y = toWorldDir(cam, ax.y);
  const Zw = toWorldDir(cam, ax.z);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Zw));
  const c = toWorld(cam, g.p);
  const inner = -g.side; // toward the other hand, along local x (sign depends on the hand)
  const thumbX = inner * (ax.x.x >= 0 ? 1 : -1);
  // the forearm: from the wrist (behind the cuff) to the elbow, then up to the shoulder
  const wrist = c.clone().addScaledVector(Zw, -0.13);
  const sh = toWorld(cam, new THREE.Vector3(g.side * 0.2, -0.25, 0.08));
  const el = elbowOf(sh, wrist, g.side);
  return (
    <group>
      <group position={c} quaternion={q} scale={0.86}>
        {/* the padded fist and the knuckle roll */}
        <mesh geometry={SPH} material={POV_MAT.glove} position={[0, 0, 0.02]} scale={[0.06 + 0.008 * g.e, 0.054 + 0.008 * g.e, 0.088]} />
        <mesh geometry={SPH} material={POV_MAT.glove} position={[0, 0.014, 0.078]} scale={[0.057, 0.044, 0.05]} />
        {/* the palm: a darker, flatter leather panel */}
        <mesh geometry={SPH} material={POV_MAT.palm} position={[0, -0.04, 0.012]} scale={[0.047, 0.016, 0.07]} />
        {/* the thumb, along the inside edge, palm side */}
        <mesh geometry={CAP} material={POV_MAT.glove} position={[thumbX * 0.05, -0.02, 0.03]} rotation={[Math.PI / 2 - 0.25, 0, thumbX * 0.22]} scale={[0.021, 0.03, 0.021]} />
        {/* the cuff, the white strap round it */}
        <mesh geometry={CYL} material={POV_MAT.glove} position={[0, -0.004, -0.085]} rotation={[Math.PI / 2, 0, 0]} scale={[0.049 - 0.009 * g.e, 0.12, 0.046 - 0.009 * g.e]} />
        <mesh geometry={CYL} material={POV_MAT.strap} position={[0, -0.004, -0.095]} rotation={[Math.PI / 2, 0, 0]} scale={[0.0515 - 0.009 * g.e, 0.048, 0.0485 - 0.009 * g.e]} />
        <mesh geometry={CYL} material={POV_MAT.glove} position={[0, -0.004, -0.148]} rotation={[Math.PI / 2, 0, 0]} scale={[0.047 - 0.009 * g.e, 0.012, 0.044 - 0.009 * g.e]} />
      </group>
      <Limb a={wrist} b={el} r0={0.036 - 0.008 * g.e} r1={0.045 - 0.006 * g.e} m={POV_MAT.skin} />
      <Limb a={el} b={sh} r0={0.046} r1={0.058} m={POV_MAT.skin} />
    </group>
  );
};

/** the viewer's own hands, in the camera's frame; `mark` rings the right glove red (his mistake) */
export const PovArms: React.FC<{ cam: Cam; pose: { L: GlovePose; R: GlovePose }; mark?: number }> = ({ cam, pose, mark = 0 }) => {
  const c = toWorld(cam, pose.R.p.clone().add(new THREE.Vector3(0, 0.01, 0.0)));
  const qf = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(c, cam.pos, new THREE.Vector3(0, 1, 0)));
  POV_MAT.mark.opacity = mark;
  return (
    <group>
      <Glove cam={cam} g={pose.L} />
      <Glove cam={cam} g={pose.R} />
      {mark > 0.01 ? <mesh renderOrder={20} geometry={RING} material={POV_MAT.mark} position={c} quaternion={qf} scale={0.07 * (1 + 0.04 * Math.sin(mark * 20))} /> : null}
    </group>
  );
};
