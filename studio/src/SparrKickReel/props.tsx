import React, { useMemo } from "react";
import * as THREE from "three";
import { Boxer } from "./rig";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";

/**
 * What this reel draws that is not a man or the ring:
 *  - FlipFloor: the thing never shown before. The ring's floor as tiles with boxing canvas on one
 *    face and kickboxing mat on the other; they turn over in a wave.
 *  - KickArc: the device. The line the shin travels, a red tube in the air with its shadow on the floor.
 *  - Footprints, WeightDisc, FloorAnnulus, ReachRing: the stance, the weight and the reaches, on the floor
 *  - Gap, Trail, Sweat, FloorPulse, HeadRing: from the Jab and Fast reels
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const UP = new THREE.Vector3(0, 1, 0);

/* ------------------------------------------------------------ the probe -- */

let probe: { bx: Boxer; holder: THREE.Group } | null = null;
export type Bones = {
  gloveL: THREE.Vector3;
  gloveR: THREE.Vector3;
  dirL: THREE.Vector3;
  dirR: THREE.Vector3;
  head: THREE.Vector3;
  /** the middle of the head */
  headC: THREE.Vector3;
  chest: THREE.Vector3;
  shL: THREE.Vector3;
  shR: THREE.Vector3;
  hips: THREE.Vector3;
  /** hip joint, knee and ankle of each leg */
  hipL: THREE.Vector3;
  hipR: THREE.Vector3;
  kneeL: THREE.Vector3;
  kneeR: THREE.Vector3;
  ankleL: THREE.Vector3;
  ankleR: THREE.Vector3;
};
/** where a posed fighter's gloves, shoulders and head are this frame, without drawing him */
export const probeOf = (rig: Rig, out: ActorOut, gs = 1): Bones => {
  if (!probe) {
    const bx = new Boxer(rig.scene, rig.clip);
    const holder = new THREE.Group();
    holder.add(bx.obj);
    probe = { bx, holder };
  }
  const { bx, holder } = probe;
  holder.position.set(0, 0, 0);
  holder.rotation.set(0, 0, 0);
  holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  bx.apply(out.pose);
  holder.position.set(out.pos[0], 0, out.pos[1]);
  holder.rotation.set(0, out.facing, 0);
  holder.updateMatrixWorld(true);
  const wp = (n: string) => bx.b[n].getWorldPosition(new THREE.Vector3());
  const gl = bx.glove("L");
  const gr = bx.glove("R");
  const head = wp("head");
  return {
    gloveL: gl.p.clone().addScaledVector(gl.dir, 0.06 * gs),
    gloveR: gr.p.clone().addScaledVector(gr.dir, 0.06 * gs),
    dirL: gl.dir,
    dirR: gr.dir,
    head,
    headC: new THREE.Vector3(head.x, head.y + 0.085, head.z),
    chest: wp("spine.003"),
    shL: wp("upper_arm.L"),
    shR: wp("upper_arm.R"),
    hips: wp("hips"),
    hipL: wp("thigh.L"),
    hipR: wp("thigh.R"),
    kneeL: wp("shin.L"),
    kneeR: wp("shin.R"),
    ankleL: wp("foot.L"),
    ankleR: wp("foot.R"),
  };
};

/* ------------------------------------------------------------- the tape -- */

let tapeTex: THREE.CanvasTexture | null = null;
/** ten centimetres of blade: a tick a centimetre, a longer one at five, the heavy one at ten */
const getTape = () => {
  if (tapeTex) return tapeTex;
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 96;
  const x = c.getContext("2d")!;
  x.fillStyle = "#ECE9DF";
  x.fillRect(0, 0, 400, 96);
  // the worn edges of a steel blade
  const g = x.createLinearGradient(0, 0, 0, 96);
  g.addColorStop(0, "rgba(0,0,0,0.28)");
  g.addColorStop(0.12, "rgba(0,0,0,0)");
  g.addColorStop(0.88, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.32)");
  x.fillStyle = g;
  x.fillRect(0, 0, 400, 96);
  x.fillStyle = "#101112";
  for (let i = 0; i < 10; i++) {
    const px = i * 40;
    const h = i === 0 ? 62 : i === 5 ? 44 : 26;
    const w = i === 0 ? 7 : 4;
    x.fillRect(px - (i === 0 ? 0 : w / 2), 0, w, h);
    if (i === 0) x.fillRect(400 - 3.5, 0, 3.5, 62);
  }
  x.fillStyle = "#C21026";
  x.fillRect(0, 84, 400, 5);
  tapeTex = new THREE.CanvasTexture(c);
  tapeTex.wrapS = THREE.RepeatWrapping;
  tapeTex.colorSpace = THREE.SRGBColorSpace;
  tapeTex.anisotropy = 8;
  return tapeTex;
};

const tapeMat = new THREE.MeshStandardMaterial({ roughness: 0.36, metalness: 0.35, side: THREE.DoubleSide, emissive: new THREE.Color("#E4E3DE"), emissiveIntensity: 0.34, transparent: true });
const steelMat = new THREE.MeshStandardMaterial({ color: "#C9CBCF", roughness: 0.28, metalness: 0.9, transparent: true });
const pinMat = new THREE.MeshStandardMaterial({ color: "#C21026", roughness: 0.35, metalness: 0.2, emissive: new THREE.Color("#C21026"), emissiveIntensity: 0.5, transparent: true });
const extMat = new THREE.MeshBasicMaterial({ color: "#E4E3DE", transparent: true, depthWrite: false });
const W = 0.036; // blade width, metres

/** a cylinder between two points */
const Rod: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; material: THREE.Material }> = ({ a, b, r, material }) => {
  const d = b.clone().sub(a);
  const len = d.length();
  if (len < 1e-4) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  return (
    <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={material}>
      <cylinderGeometry args={[r, r, len, 8]} />
    </mesh>
  );
};

/**
 * The blade from over `a` (the shoulder joint) to over `b` (the glove), drawn out by `reveal`.
 * It rides `lift` above the arm with its face tipped to the lens, so the ticks read in profile.
 */
export const Tape: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; cam: THREE.Vector3; reveal?: number; lift?: number; alpha?: number; glow?: number }> = ({ a, b, cam, reveal = 1, lift = -0.14, alpha = 1, glow = 0 }) => {
  const k = clamp01(reveal);
  const full = b.clone().sub(a);
  const L = full.length();
  const d = full.clone().normalize();
  // the face of the blade: between straight up and the lens, square to the blade
  const mid = a.clone().addScaledVector(d, L / 2);
  const toCam = cam.clone().sub(mid).normalize();
  const n = UP.clone().multiplyScalar(0.3).addScaledVector(toCam, 0.7);
  n.addScaledVector(d, -n.dot(d)).normalize();
  const side = new THREE.Vector3().crossVectors(d, n).normalize();
  const A = a.clone().addScaledVector(UP, lift);
  const sg = Math.sign(lift) || 1;
  const len = L * k;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const NX = Math.max(2, Math.ceil(len / 0.05));
    const NY = 4;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= NX; i++) {
      const s = (i / NX) * len;
      for (let j = 0; j <= NY; j++) {
        const v = j / NY - 0.5;
        // a real blade is cupped: the edges sit 3 mm proud of the middle
        const cup = (v * v * 4 - 0.4) * 0.003;
        pos.push(s, v * W, cup);
        uv.push(s / 0.1, j / NY);
      }
    }
    for (let i = 0; i < NX; i++)
      for (let j = 0; j < NY; j++) {
        const p0 = i * (NY + 1) + j;
        const p1 = p0 + NY + 1;
        idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1);
      }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [Math.round(len * 500)]);
  if (alpha <= 0.01 || k <= 0.005 || L < 0.05) return null;
  tapeMat.map = getTape();
  tapeMat.emissiveMap = getTape();
  tapeMat.opacity = alpha;
  tapeMat.emissiveIntensity = 0.34 + 0.5 * glow;
  steelMat.opacity = alpha;
  pinMat.opacity = alpha;
  extMat.opacity = 0.75 * alpha;
  // local x = along the blade, y = across it, z = its face
  const m = new THREE.Matrix4().makeBasis(d, side.clone().negate(), n);
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  const tip = A.clone().addScaledVector(d, len);
  const done = k > 0.98;
  return (
    <group>
      <mesh geometry={geo} position={A} quaternion={q} material={tapeMat} castShadow />
      {/* the pin over the shoulder, and its extension line down to the joint */}
      <mesh position={A} material={pinMat}>
        <sphereGeometry args={[0.019, 16, 12]} />
      </mesh>
      <Rod a={a.clone().addScaledVector(UP, sg * 0.03)} b={A} r={0.004} material={extMat} />
      {/* the hook tab at the end of the blade: bent steel, a rivet */}
      <group position={tip} quaternion={q}>
        <mesh position={[0.002, 0, -0.012]} material={steelMat}>
          <boxGeometry args={[0.004, W * 1.08, 0.03]} />
        </mesh>
        <mesh position={[-0.012, 0, 0.0015]} material={steelMat}>
          <boxGeometry args={[0.026, W * 0.8, 0.003]} />
        </mesh>
        <mesh position={[-0.012, 0, 0.004]} material={pinMat}>
          <sphereGeometry args={[0.005, 10, 8]} />
        </mesh>
      </group>
      {done ? <Rod a={b.clone().addScaledVector(UP, sg * 0.075)} b={A.clone().addScaledVector(d, L)} r={0.004} material={extMat} /> : null}
    </group>
  );
};

/* -------------------------------------------------------------- the gap -- */

/** the rest of the way: a red dashed bar from `a` (the front of the glove) to `b` (his chin) */
export const Gap: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; alpha?: number; reveal?: number; color?: string; r?: number }> = ({ a, b, alpha = 1, reveal = 1, color = "#E3132D", r = 0.011 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false }), []);
  const d = b.clone().sub(a);
  const L = d.length();
  if (alpha <= 0.01 || L < 0.02 || reveal <= 0.01) return null;
  mat.color.set(color);
  mat.opacity = alpha;
  d.normalize();
  const end = L * clamp01(reveal);
  const dash = 0.045;
  const gap = 0.028;
  const parts: React.ReactNode[] = [];
  for (let s = 0, i = 0; s < end; s += dash + gap, i++) {
    const e = Math.min(end, s + dash);
    parts.push(<Rod key={i} a={a.clone().addScaledVector(d, s)} b={a.clone().addScaledVector(d, e)} r={r} material={mat} />);
  }
  // the two end ticks of a dimension
  const tick = (p: THREE.Vector3, key: string) => <Rod key={key} a={p.clone().addScaledVector(UP, -0.055)} b={p.clone().addScaledVector(UP, 0.055)} r={r * 0.8} material={mat} />;
  return (
    <group renderOrder={20}>
      {parts}
      {tick(a, "t0")}
      {reveal > 0.97 ? tick(b, "t1") : null}
    </group>
  );
};

/* ------------------------------------------------------------ the trail -- */

/** a tube through `pts` (newest first), fading to nothing at the old end */
export const Trail: React.FC<{ pts: THREE.Vector3[]; color: string; colors?: string[]; alpha?: number; r?: number }> = ({ pts, color, colors, alpha = 1, r = 0.014 }) => {
  if (pts.length < 2 || alpha <= 0.01) return null;
  return (
    <group renderOrder={18}>
      {pts.slice(0, -1).map((p, i) => {
        const q = pts[i + 1];
        if (p.distanceTo(q) < 0.004) return null;
        const o = alpha * (1 - i / (pts.length - 1));
        const d = q.clone().sub(p);
        const quat = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
        return (
          <mesh key={i} position={p.clone().add(q).multiplyScalar(0.5)} quaternion={quat}>
            <cylinderGeometry args={[r, r, d.length() * 1.05, 6]} />
            <meshBasicMaterial color={colors?.[i] ?? color} transparent opacity={o} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------ the ghost glove -- */

const ghostGeo = new THREE.SphereGeometry(0.064, 24, 16);
const Z = new THREE.Vector3(0, 0, 1);
/** a pale glove where a glove was (or should be) */
export const GhostGlove: React.FC<{ p: THREE.Vector3; dir: THREE.Vector3; gs?: number; alpha: number; color?: string }> = ({ p, dir, gs = 1, alpha, color = "#E4E3DE" }) => {
  if (alpha <= 0.01) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(Z, dir.clone().normalize());
  return (
    <mesh geometry={ghostGeo} position={p} quaternion={q} scale={[1.02 * gs, 0.95 * gs, 1.3 * gs]}>
      <meshStandardMaterial color={color} transparent opacity={alpha * 0.5} depthWrite={false} roughness={0.5} emissive={color} emissiveIntensity={0.25} />
    </mesh>
  );
};

/* ------------------------------------------------------------ the plumb -- */

/** a dashed line straight down from `from` to the canvas, and where it lands */
export const Plumb: React.FC<{ from: THREE.Vector3; alpha: number; color: string }> = ({ from, alpha, color }) => {
  // drawn over the man: the line runs down through him, and it is the line that matters
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false }), []);
  if (alpha <= 0.01) return null;
  mat.color.set(color);
  mat.opacity = alpha;
  const parts: React.ReactNode[] = [];
  for (let y = from.y - 0.16, i = 0; y > 0.05; y -= 0.11, i++) {
    parts.push(<Rod key={i} a={new THREE.Vector3(from.x, y, from.z)} b={new THREE.Vector3(from.x, Math.max(0.03, y - 0.065), from.z)} r={0.007} material={mat} />);
  }
  return (
    <group renderOrder={19}>
      {parts}
      <group position={[from.x, 0.016, from.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh material={mat}>
          <ringGeometry args={[0.07, 0.095, 32]} />
        </mesh>
        <mesh material={mat}>
          <circleGeometry args={[0.03, 16]} />
        </mesh>
      </group>
    </group>
  );
};

/* ---------------------------------------------------------- the pulses -- */

/** a ring opening on the canvas (a foot set down on purpose) */
export const FloorPulse: React.FC<{ x: number; z: number; k: number; color?: string; r?: number }> = ({ x, z, k, color = "#E4E3DE", r = 0.55 }) => {
  if (k <= 0 || k >= 1) return null;
  const rr = 0.1 + r * (1 - (1 - k) * (1 - k));
  return (
    <mesh position={[x, 0.017, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[rr * 0.9, rr, 48]} />
      <meshBasicMaterial color={color} transparent opacity={(1 - k) * 0.95} depthWrite={false} />
    </mesh>
  );
};

/* ------------------------------------------------------------ the sweat -- */

const dropGeo = new THREE.SphereGeometry(0.009, 6, 5);
const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s: number) => frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453);
/** drops thrown off a head the way the punch was travelling: ballistic, pure in `dt` */
export const Sweat: React.FC<{ p: THREE.Vector3; dir: THREE.Vector3; dt: number; n?: number; seed?: number; color?: string; speed?: number }> = ({ p, dir, dt, n = 16, seed = 1, color = "#F2EEE6", speed = 1 }) => {
  if (dt < 0 || dt > 0.7) return null;
  const side = new THREE.Vector3().crossVectors(dir, UP).normalize();
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const v = dir
      .clone()
      .multiplyScalar((1.2 + 2.2 * rnd(i, seed)) * speed)
      .addScaledVector(side, (rnd(i, seed + 1) - 0.5) * 2.4 * speed)
      .addScaledVector(UP, (0.4 + 1.9 * rnd(i, seed + 2)) * speed);
    const q = p.clone().addScaledVector(v, dt);
    q.y -= 4.9 * dt * dt;
    if (q.y < 0.02) continue;
    const s = 0.6 + rnd(i, seed + 3);
    drops.push(
      <mesh key={i} geometry={dropGeo} position={q} scale={s}>
        <meshBasicMaterial color={color} transparent opacity={0.85 * (1 - dt / 0.7)} depthWrite={false} />
      </mesh>,
    );
  }
  return <group>{drops}</group>;
};

/* ------------------------------------------------------- the reach ring -- */

/** a ring on the canvas round (x, z): how far his hand goes */
export const ReachRing: React.FC<{ x: number; z: number; r: number; a: number; reveal?: number; pulse?: number; color?: string }> = ({ x, z, r, a, reveal = 1, pulse = 0, color = "#E3132D" }) => {
  if (a <= 0.01) return null;
  const w = 0.025 + 0.02 * pulse;
  const len = Math.PI * 2 * clamp01(reveal);
  return (
    <group position={[x, 0.017, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[r - w, r + w, 160, 1, Math.PI / 2, len]} />
        <meshBasicMaterial color={color} transparent opacity={0.9 * a} depthWrite={false} />
      </mesh>
      {/* a soft band inside it: the ground his hand owns */}
      <mesh>
        <ringGeometry args={[r * 0.2, r - w, 96, 1, Math.PI / 2, len]} />
        <meshBasicMaterial color={color} transparent opacity={0.1 * a} depthWrite={false} />
      </mesh>
    </group>
  );
};

/* -------------------------------------------------------- the head ring -- */

/** a ring standing in the air where a head is; it stays put when the head leaves it */
export const HeadRing: React.FC<{ p: THREE.Vector3; a: number; empty: number; r?: number; cam: THREE.Vector3 }> = ({ p, a, empty, r = 0.17, cam }) => {
  if (a <= 0.01) return null;
  const col = empty > 0.5 ? "#E4E3DE" : "#E3132D";
  // it stands where the head is and turns its face to the lens, so it reads as a ring, not a line
  const yaw = Math.atan2(cam.x - p.x, cam.z - p.z);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh renderOrder={21}>
        <torusGeometry args={[r * (1 + 0.15 * empty), 0.009, 10, 64]} />
        <meshBasicMaterial color={col} transparent opacity={a * (1 - 0.35 * empty)} depthWrite={false} depthTest={false} />
      </mesh>
      {/* four ticks: a sight */}
      {[0, 1, 2, 3].map((i) => {
        const an = (i * Math.PI) / 2;
        const rr = r * (1 + 0.15 * empty);
        return (
          <mesh key={i} position={[Math.cos(an) * (rr + 0.035), Math.sin(an) * (rr + 0.035), 0]} rotation={[0, 0, an + Math.PI / 2]} renderOrder={21}>
            <boxGeometry args={[0.012, 0.06, 0.004]} />
            <meshBasicMaterial color={col} transparent opacity={a * (1 - 0.35 * empty)} depthWrite={false} depthTest={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------------------------------------------------------- a floor band -- */

/** a flat band on the canvas from a to b (the room his hand travels in), with a bar at each end */
export const FloorBand: React.FC<{ a: [number, number]; b: [number, number]; width: number; alpha: number; reveal?: number; color?: string }> = ({ a, b, width, alpha, reveal = 1, color = "#E3132D" }) => {
  const k = clamp01(reveal);
  if (alpha <= 0.01 || k <= 0.01) return null;
  const bx = a[0] + (b[0] - a[0]) * k;
  const bz = a[1] + (b[1] - a[1]) * k;
  const len = Math.hypot(bx - a[0], bz - a[1]);
  if (len < 1e-3) return null;
  const ang = Math.atan2(bx - a[0], bz - a[1]);
  const bar = (x: number, z: number, key: string) => (
    <mesh key={key} position={[x, 0.019, z]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]}>
      <planeGeometry args={[width * 1.5, 0.035]} />
      <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
    </mesh>
  );
  return (
    <group>
      <mesh position={[(a[0] + bx) / 2, 0.017, (a[1] + bz) / 2]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]}>
        <planeGeometry args={[width, len]} />
        <meshBasicMaterial color={color} transparent opacity={0.3 * alpha} depthWrite={false} />
      </mesh>
      {bar(a[0], a[1], "b0")}
      {k > 0.97 ? bar(bx, bz, "b1") : null}
    </group>
  );
};


/* ---------------------------------------------------------- the floor -- */

const TILES = 8;
const TILE = 5.2 / TILES;
const canvasMat = new THREE.MeshStandardMaterial({ color: "#A9A498", roughness: 0.94, metalness: 0 });
const canvasEdge = new THREE.MeshStandardMaterial({ color: "#8E897E", roughness: 0.9 });
const matA = new THREE.MeshStandardMaterial({ color: "#24262B", roughness: 0.78, metalness: 0.02 });
const matB = new THREE.MeshStandardMaterial({ color: "#2E3036", roughness: 0.78, metalness: 0.02 });
const matRed = new THREE.MeshStandardMaterial({ color: "#33465F", roughness: 0.8, metalness: 0.02 });
const tileGeo = new THREE.BoxGeometry(TILE - 0.012, 0.018, TILE - 0.012);
const flatGeo = new THREE.BoxGeometry(5.2, 0.006, 5.2);
const hash = (i: number, j: number) => {
  const x = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** how far tile (i, j) has turned, 0 = canvas up, 1 = mat up */
export const tileK = (f: { k: number; from: 1 | -1; split: number }, i: number, j: number) => {
  const x = -2.6 + (i + 0.5) * TILE;
  if (f.split > 0.5) return x < 0 ? 1 : 0;
  const d = (f.from < 0 ? x + 2.6 : 2.6 - x) / 5.2 + (hash(i, j) - 0.5) * 0.1;
  const spread = 0.38;
  return clamp01((f.k * (1 + spread + 0.1) - d - 0.05) / spread);
};
/**
 * The floor inside the ropes. Pale boxing canvas, or dark jigsaw mats with a steel-blue border row; in
 * between, each tile lifts, turns over about its own axis and lands. Tiles stand a few millimetres
 * above the ring's own canvas.
 */
export const FlipFloor: React.FC<{ f: { k: number; from: 1 | -1; split: number } }> = ({ f }) => {
  const allCanvas = f.split < 0.5 && f.k <= 0.0005;
  const tiles: React.ReactNode[] = [];
  let anyCanvas = false;
  for (let i = 0; i < TILES; i++) {
    for (let j = 0; j < TILES; j++) {
      const k = allCanvas ? 0 : tileK(f, i, j);
      if (k <= 0.0005) {
        anyCanvas = true;
        continue;
      }
      const x = -2.6 + (i + 0.5) * TILE;
      const z = -2.6 + (j + 0.5) * TILE;
      const e = k * k * (3 - 2 * k);
      const border = i === 0 || j === 0 || i === TILES - 1 || j === TILES - 1;
      const mat = border ? matRed : (i + j) % 2 ? matA : matB;
      tiles.push(
        <mesh key={`${i}-${j}`} geometry={tileGeo} position={[x, 0.0005 + Math.sin(Math.PI * e) * 0.2, z]} scale={[1 - 0.55 * Math.sin(Math.PI * e), 1, 1 - 0.55 * Math.sin(Math.PI * e)]} rotation={[0, 0, (f.from < 0 ? -1 : 1) * Math.PI * e]} material={[canvasEdge, canvasEdge, canvasMat, mat, canvasEdge, canvasEdge]} castShadow={e > 0.02 && e < 0.98} receiveShadow />,
      );
    }
  }
  return (
    <group>
      {/* the canvas itself: one sheet, laced tight (shown wherever a tile has not turned) */}
      {anyCanvas || allCanvas ? <mesh geometry={flatGeo} position={[0, 0.0045, 0]} material={canvasMat} receiveShadow /> : null}
      {tiles}
    </group>
  );
};

/* ------------------------------------------------------------ the arc -- */

/** the line his shin travels: a tube through `pts` (oldest first) drawn as far as `reveal`, a head at its end, its shadow on the floor */
export const KickArc: React.FC<{ pts: THREE.Vector3[]; reveal: number; alpha: number; color?: string; r?: number }> = ({ pts, reveal, alpha, color = "#E3132D", r = 0.013 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }), []);
  const sh = useMemo(() => new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, depthWrite: false }), []);
  if (alpha <= 0.01 || reveal <= 0.01 || pts.length < 3) return null;
  mat.color.set(color);
  mat.opacity = alpha;
  sh.opacity = 0.34 * alpha;
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const N = 44;
  const n = Math.max(2, Math.round(N * clamp01(reveal)));
  const P = Array.from({ length: n + 1 }, (_, i) => curve.getPoint((i / N)));
  const segs: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = P[i];
    const b = P[i + 1];
    const d = b.clone().sub(a);
    const L = d.length();
    if (L < 1e-4) continue;
    const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
    segs.push(
      <mesh key={i} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={mat}>
        <cylinderGeometry args={[r, r, L * 1.08, 8]} />
      </mesh>,
    );
    const yaw = Math.atan2(d.x, d.z);
    const fl = Math.hypot(d.x, d.z);
    if (fl > 1e-4)
      segs.push(
        <mesh key={`s${i}`} position={[(a.x + b.x) / 2, 0.021, (a.z + b.z) / 2]} rotation={[-Math.PI / 2, 0, yaw, "YXZ"]} material={sh}>
          <planeGeometry args={[0.03, fl * 1.1]} />
        </mesh>,
      );
  }
  const end = P[n];
  const dir = end.clone().sub(P[n - 1]).normalize();
  const hq = new THREE.Quaternion().setFromUnitVectors(UP, dir);
  return (
    <group renderOrder={17}>
      {segs}
      <mesh position={P[0]} material={mat}>
        <sphereGeometry args={[r * 2.1, 14, 10]} />
      </mesh>
      <mesh position={end.clone().addScaledVector(dir, 0.03)} quaternion={hq} material={mat}>
        <coneGeometry args={[r * 3.2, 0.11, 14]} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------ feet on the floor -- */

const soleShape = (() => {
  const s = new THREE.Shape();
  const w = 0.052;
  const l = 0.135;
  s.absellipse(0, 0, w, l, 0, Math.PI * 2, false, 0);
  const h = new THREE.Path();
  h.absellipse(0, 0, w - 0.012, l - 0.012, 0, Math.PI * 2, true, 0);
  s.holes.push(h);
  return new THREE.ShapeGeometry(s, 28);
})();
const soleFill = (() => {
  const s = new THREE.Shape();
  s.absellipse(0, 0, 0.04, 0.123, 0, Math.PI * 2, false, 0);
  return new THREE.ShapeGeometry(s, 28);
})();
/** a man's two footprints where his feet are, and the line between them: how he stands */
export const Footprints: React.FC<{ out: ActorOut; alpha: number; color?: string; line?: number }> = ({ out, alpha, color = "#E4E3DE", line = 1 }) => {
  if (alpha <= 0.01) return null;
  const feet: [[number, number], number][] = [
    [out.footL, out.facing + 0.15],
    [out.footR, out.facing - 0.55],
  ];
  const c = feet.map(([f, yaw]) => [f[0] + Math.sin(yaw) * 0.065, f[1] + Math.cos(yaw) * 0.065] as [number, number]);
  const dx = c[1][0] - c[0][0];
  const dz = c[1][1] - c[0][1];
  const L = Math.hypot(dx, dz);
  return (
    <group>
      {feet.map(([, yaw], i) => (
        <group key={i} position={[c[i][0], 0.019, c[i][1]]} rotation={[-Math.PI / 2, 0, -yaw + Math.PI, "YXZ"]}>
          <mesh geometry={soleShape}>
            <meshBasicMaterial color={color} transparent opacity={0.95 * alpha} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={soleFill}>
            <meshBasicMaterial color={color} transparent opacity={0.22 * alpha} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {line > 0.01 && L > 0.05 ? (
        <mesh position={[(c[0][0] + c[1][0]) / 2, 0.018, (c[0][1] + c[1][1]) / 2]} rotation={[-Math.PI / 2, 0, Math.atan2(dx, dz), "YXZ"]}>
          <planeGeometry args={[0.014, L * clamp01(line)]} />
          <meshBasicMaterial color={color} transparent opacity={0.7 * alpha} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
};

/** the weight on a foot: a ring under it that fills */
export const WeightDisc: React.FC<{ x: number; z: number; k: number; alpha: number; color?: string; r?: number }> = ({ x, z, k, alpha, color = "#E4E3DE", r = 0.23 }) => {
  if (alpha <= 0.01) return null;
  return (
    <group position={[x, 0.0175, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[r - 0.014, r, 56]} />
        <meshBasicMaterial color={color} transparent opacity={0.9 * alpha} depthWrite={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[Math.max(0.001, (r - 0.014) * Math.sqrt(clamp01(k))), 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.5 * alpha} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** the ground between two radii round (x, z): the leg's ground */
export const FloorAnnulus: React.FC<{ x: number; z: number; r0: number; r1: number; a: number; reveal?: number; color?: string; from?: number }> = ({ x, z, r0, r1, a, reveal = 1, color = "#E3132D", from = 0 }) => {
  if (a <= 0.01 || reveal <= 0.01) return null;
  const len = Math.PI * 2 * clamp01(reveal);
  const st = from - len / 2;
  return (
    <group position={[x, 0.0172, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[r0, r1, 128, 1, st, len]} />
        <meshBasicMaterial color={color} transparent opacity={0.36 * a} depthWrite={false} />
      </mesh>
      {[r0, r1].map((r, i) => (
        <mesh key={i}>
          <ringGeometry args={[r - 0.012, r + 0.012, 128, 1, st, len]} />
          <meshBasicMaterial color={color} transparent opacity={0.95 * a} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
