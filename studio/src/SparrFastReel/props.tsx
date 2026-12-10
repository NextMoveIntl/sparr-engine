import React, { useMemo } from "react";
import * as THREE from "three";
import { Boxer } from "../SparrFiveReel/rig";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";

/**
 * What this reel draws that is not a man or the ring:
 *  - Tape: the device. A steel measuring blade (cupped, ticked every centimetre, a hook tab at
 *    its end) held a hand above the arm, from a pin over the shoulder to the glove, with the two
 *    thin extension lines of a drawing dimension dropping to the joint and to the fist.
 *  - Gap: the rest of the way, glove to chin, in red
 *  - Trail: where a glove has just been (a tube through its last positions)
 *  - GhostGlove: where the glove ended the last time
 *  - Plumb: a line dropped from the head to the canvas
 *  - Sweat: what leaves a head when a real one lands; BagDust: what leaves the leather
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

/* ------------------------------------------------------------ the clock -- */

let faceTex: THREE.CanvasTexture | null = null;
/** the dial: a dark face, sixty ticks, a thin chapter ring; the twelve round marks are meshes */
const getFace = () => {
  if (faceTex) return faceTex;
  const N = 1024;
  const c = document.createElement("canvas");
  c.width = N;
  c.height = N;
  const x = c.getContext("2d")!;
  const m = N / 2;
  const g = x.createRadialGradient(m, m * 0.9, 40, m, m, m);
  g.addColorStop(0, "#26272B");
  g.addColorStop(0.75, "#16171A");
  g.addColorStop(1, "#0E0F11");
  x.fillStyle = g;
  x.fillRect(0, 0, N, N);
  // a fine sunburst brushing, the way a real dial takes the light
  x.globalAlpha = 0.05;
  x.strokeStyle = "#FFFFFF";
  for (let i = 0; i < 360; i++) {
    const a = (i / 360) * Math.PI * 2;
    x.beginPath();
    x.moveTo(m + Math.cos(a) * 30, m + Math.sin(a) * 30);
    x.lineTo(m + Math.cos(a) * m, m + Math.sin(a) * m);
    x.lineWidth = i % 2 ? 1 : 2;
    x.stroke();
  }
  x.globalAlpha = 1;
  x.strokeStyle = "#E4E3DE";
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0) continue;
    const a = (i / 60) * Math.PI * 2;
    const r0 = m * 0.86;
    const r1 = m * 0.94;
    x.lineWidth = 5;
    x.globalAlpha = 0.75;
    x.beginPath();
    x.moveTo(m + Math.sin(a) * r0, m - Math.cos(a) * r0);
    x.lineTo(m + Math.sin(a) * r1, m - Math.cos(a) * r1);
    x.stroke();
  }
  x.globalAlpha = 0.5;
  x.lineWidth = 3;
  x.beginPath();
  x.arc(m, m, m * 0.955, 0, Math.PI * 2);
  x.stroke();
  x.beginPath();
  x.arc(m, m, m * 0.6, 0, Math.PI * 2);
  x.globalAlpha = 0.18;
  x.stroke();
  faceTex = new THREE.CanvasTexture(c);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 8;
  return faceTex;
};

const bezelMat = new THREE.MeshStandardMaterial({ color: "#B8BBC1", roughness: 0.26, metalness: 0.92 });
const caseMat = new THREE.MeshStandardMaterial({ color: "#2C2E33", roughness: 0.45, metalness: 0.7 });
const faceMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.15 });
const glassMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.1, depthWrite: false });
const redHandMat = new THREE.MeshStandardMaterial({ color: "#E3132D", roughness: 0.35, metalness: 0.3, emissive: new THREE.Color("#E3132D"), emissiveIntensity: 0.55 });
const boneHandMat = new THREE.MeshStandardMaterial({ color: "#E4E3DE", roughness: 0.4, metalness: 0.2, emissive: new THREE.Color("#E4E3DE"), emissiveIntensity: 0.3, transparent: true });
const roundHandMat = new THREE.MeshStandardMaterial({ color: "#E4E3DE", roughness: 0.3, metalness: 0.5, emissive: new THREE.Color("#E4E3DE"), emissiveIntensity: 0.4 });
const capMat = new THREE.MeshStandardMaterial({ color: "#E3132D", roughness: 0.3, metalness: 0.6 });
const wedgeMat = new THREE.MeshBasicMaterial({ color: "#E3132D", transparent: true, depthWrite: false, side: THREE.DoubleSide });
const ringFlashMat = new THREE.MeshBasicMaterial({ color: "#E3132D", transparent: true, depthWrite: false });

export type ClockView = {
  a: number;
  red: number;
  bone: number;
  boneA: number;
  wedge: number;
  strain: number;
  ring: number;
  round: number;
  marks: string[];
  pulse: [number, number];
  redA: number;
};

/** a hand pointing at twelve (-z), built at the origin: a blade, a tail with a counterweight */
const Hand: React.FC<{ len: number; tail: number; w: number; th: number; y: number; angle: number; material: THREE.Material; weight?: boolean }> = ({ len, tail, w, th, y, angle, material, weight = false }) => (
  <group position={[0, y, 0]} rotation={[0, -angle, 0]}>
    <mesh position={[0, 0, -(len - tail) / 2]} material={material} castShadow>
      <boxGeometry args={[w, th, len + tail]} />
    </mesh>
    {/* a tapered tip */}
    <mesh position={[0, 0, -len - w * 0.9]} rotation={[Math.PI / 2, 0, 0]} material={material} castShadow>
      <coneGeometry args={[w * 0.72, w * 1.8, 4]} />
    </mesh>
    {weight ? (
      <mesh position={[0, 0, tail * 0.85]} material={material} castShadow>
        <cylinderGeometry args={[w * 1.6, w * 1.6, th, 20]} />
      </mesh>
    ) : null}
  </group>
);

/**
 * The device: a round clock inlaid in the canvas, R metres across the face. A steel case and a
 * bevelled bezel, a crown and a button at twelve, a dark dial with sixty ticks and twelve heavy
 * round marks, a glass that takes the spot. The red sweep hand is his, the bone hand is yours, the
 * short steel hand counts rounds. Twelve is toward -z (away from a lens at az 0). Pure in props.
 */
export const RoundClock: React.FC<{ x: number; z: number; R: number; s: ClockView; t: number }> = ({ x, z, R, s, t }) => {
  if (s.a <= 0.01) return null;
  faceMat.map = getFace();
  const k = s.a;
  // it opens out of the canvas: the case grows from the middle
  const sc = 0.55 + 0.45 * (1 - (1 - k) * (1 - k));
  const shake = s.strain * (0.045 * Math.sin(t * 61) + 0.03 * Math.sin(t * 97 + 1.3));
  const red = s.red + shake;
  boneHandMat.opacity = s.boneA;
  wedgeMat.opacity = 0.42 * s.wedge + 0.18 * Math.min(1, s.red / 0.3) * (1 - s.wedge) * (s.round ? 0 : 1);
  const marks: React.ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const counting = s.round > 0;
    const col = s.marks[i] || (counting ? "#3A3C42" : "#E4E3DE");
    const lit = !!s.marks[i];
    const p = s.pulse[0] === i + 1 ? s.pulse[1] : 0;
    const isTwelve = i === 0;
    const flash = isTwelve ? s.ring : 0;
    const r0 = R * 0.79;
    marks.push(
      <mesh key={i} position={[Math.sin(a) * r0, 0.021, -Math.cos(a) * r0]} rotation={[0, -a, 0]} castShadow>
        <boxGeometry args={[R * ((counting && lit ? 0.085 : 0.05) + 0.03 * p), 0.006 + 0.004 * p, R * ((counting && lit ? 0.2 : 0.16) + 0.05 * p)]} />
        <meshStandardMaterial color={flash > 0.05 ? "#E3132D" : col} roughness={0.35} metalness={0.3} emissive={flash > 0.05 ? "#E3132D" : col} emissiveIntensity={lit || flash > 0.05 ? 0.55 + 0.9 * Math.max(p, flash) : 0.12} />
      </mesh>,
    );
  }
  const wedgeLen = s.wedge > 0.01 ? Math.PI * 2 : Math.max(0.001, Math.min(Math.PI * 2, s.red));
  ringFlashMat.opacity = 0.9 * s.ring;
  return (
    <group position={[x, 0, z]} scale={[sc, 1, sc]}>
      {/* the case, sunk flush with the canvas: only its rim stands proud */}
      <mesh position={[0, 0.008, 0]} material={caseMat} receiveShadow castShadow>
        <cylinderGeometry args={[R * 1.075, R * 1.1, 0.016, 96]} />
      </mesh>
      {/* the bezel: a rounded steel ring, bevelled on its inner edge */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={bezelMat} castShadow receiveShadow>
        <torusGeometry args={[R * 1.035, R * 0.045, 18, 128]} />
      </mesh>
      <mesh position={[0, 0.023, 0]} rotation={[-Math.PI / 2, 0, 0]} material={caseMat}>
        <ringGeometry args={[R * 0.985, R * 1.0, 128]} />
      </mesh>
      {/* the dial */}
      <mesh position={[0, 0.0175, 0]} rotation={[-Math.PI / 2, 0, -Math.PI]} material={faceMat} receiveShadow>
        <circleGeometry args={[R * 0.995, 128]} />
      </mesh>
      {/* how far his hand has travelled: a red wedge from twelve */}
      {wedgeMat.opacity > 0.01 ? (
        <mesh position={[0, 0.0185, 0]} rotation={[-Math.PI / 2, 0, 0]} material={wedgeMat}>
          <circleGeometry args={[R * 0.74, 96, Math.PI / 2 - wedgeLen, wedgeLen]} />
        </mesh>
      ) : null}
      {marks}
      {/* the crown and the button at twelve, lying on the canvas */}
      <mesh position={[0, R * 0.06, -R * 1.16]} rotation={[Math.PI / 2, 0, 0]} material={bezelMat} castShadow>
        <cylinderGeometry args={[R * 0.06, R * 0.06, R * 0.1, 24]} />
      </mesh>
      <mesh position={[0, R * 0.06, -R * 1.24]} rotation={[Math.PI / 2, 0, 0]} material={bezelMat} castShadow>
        <cylinderGeometry args={[R * 0.085, R * 0.085, R * 0.07, 24]} />
      </mesh>
      <mesh position={[R * 0.62, R * 0.04, -R * 0.93]} rotation={[Math.PI / 2, 0, -0.6]} material={bezelMat} castShadow>
        <cylinderGeometry args={[R * 0.045, R * 0.045, R * 0.12, 16]} />
      </mesh>
      {/* the hands: round (short, steel), yours (bone), his (red, long), and the cap */}
      {s.round > 0 ? <Hand len={R * 0.5} tail={R * 0.08} w={R * 0.07} th={0.006} y={0.026} angle={((s.round - 1) / 12) * Math.PI * 2} material={roundHandMat} /> : null}
      {s.boneA > 0.01 ? <Hand len={R * 0.8} tail={R * 0.12} w={R * 0.035} th={0.005} y={0.031} angle={s.bone} material={boneHandMat} /> : null}
      {s.redA > 0.01 ? <Hand len={R * 0.9} tail={R * 0.2} w={R * 0.028} th={0.005} y={0.036} angle={red} material={redHandMat} weight /> : null}
      <mesh position={[0, 0.039, 0]} material={capMat} castShadow>
        <cylinderGeometry args={[R * 0.055, R * 0.06, 0.01, 24]} />
      </mesh>
      {/* the glass */}
      <mesh position={[0, 0.043, 0]} material={glassMat}>
        <cylinderGeometry args={[R * 0.995, R * 0.995, 0.003, 96]} />
      </mesh>
      {/* his lap rang: a red ring runs out over the canvas */}
      {s.ring > 0.02 ? (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={ringFlashMat}>
          <ringGeometry args={[R * (1.12 + 0.5 * (1 - s.ring)), R * (1.17 + 0.5 * (1 - s.ring)), 96]} />
        </mesh>
      ) : null}
    </group>
  );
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
