import React from "react";
import * as THREE from "three";
import { Glow } from "../SparrStancesReel/Stage";

/**
 * What this reel draws in the world that is not a man or the ring:
 *  - AirLine: the line of a punch before it is thrown — a thin lit rod in the air from a glove to
 *    where it is going, with a target ring on the end. It can be drawn part-way (`reveal`), dashed,
 *    and BROKEN (`cut` + `fall`): the far part comes apart and drops.
 *  - Sweat: what leaves a head when a punch lands
 *  - FloorPulse: a ring that runs out over the canvas from under a man who has been hit hard
 *  - Trail: where a glove was a few hundredths of a second ago
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const rnd = (i: number, s = 0) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const rodGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
const tipGeo = new THREE.ConeGeometry(1, 2.6, 14);
const ringGeo = new THREE.TorusGeometry(1, 0.085, 10, 44);
const dropGeo = new THREE.SphereGeometry(1, 8, 6);
const Y = new THREE.Vector3(0, 1, 0);
const Zax = new THREE.Vector3(0, 0, 1);

export type V3 = [number, number, number];

/** a point on the line: a shallow arc from a to b (`arc` metres of rise at the middle) */
export const linePoint = (a: V3, b: V3, u: number, arc = 0): THREE.Vector3 =>
  new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + arc * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u);

export const AirLine: React.FC<{
  a: V3;
  b: V3;
  color?: string;
  alpha?: number;
  /** 0..1 how much of it is drawn, from a */
  reveal?: number;
  dashed?: boolean;
  arc?: number;
  /** the line is whole up to this fraction; past it, it has broken */
  cut?: number;
  /** seconds since it broke (the far part falls and fades) */
  fall?: number;
  /** show the target ring at b: 0..1 */
  target?: number;
  /** a pulse running down it, 0..1 (or -1 for none) */
  pulse?: number;
  thick?: number;
  seed?: number;
}> = ({ a, b, color = "#E9E6DD", alpha = 1, reveal = 1, dashed = false, arc = 0, cut = 1, fall = 0, target = 1, pulse = -1, thick = 0.015, seed = 0 }) => {
  if (alpha <= 0.01 || reveal <= 0.005) return null;
  const N = 26;
  const out: React.ReactNode[] = [];
  const shown = clamp01(reveal);
  for (let i = 0; i < N; i++) {
    const u0 = i / N;
    const u1 = (i + 1) / N;
    if (u0 >= shown) break;
    if (dashed && i % 2 === 1) continue;
    const p0 = linePoint(a, b, u0, arc);
    const p1 = linePoint(a, b, Math.min(u1, shown), arc);
    let op = alpha;
    const q = new THREE.Quaternion();
    if (u0 >= cut && fall > 0) {
      // broken: each piece drops on its own, turning as it goes
      const g = 0.5 * 5.2 * fall * fall * (0.6 + 0.8 * rnd(i, seed));
      const dx = (rnd(i, seed + 1) - 0.5) * 0.25 * fall;
      p0.y -= g;
      p1.y -= g;
      p0.x += dx;
      p1.x += dx;
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      const spin = (rnd(i, seed + 2) - 0.5) * 9 * fall;
      const d = p1.clone().sub(p0).applyAxisAngle(Zax, spin);
      p0.copy(mid).addScaledVector(d, -0.5);
      p1.copy(mid).addScaledVector(d, 0.5);
      op *= clamp01(1 - fall / 0.7);
      if (p0.y < 0.02) op = 0;
    }
    if (op <= 0.01) continue;
    const d = p1.clone().sub(p0);
    const len = d.length();
    if (len < 1e-4) continue;
    q.setFromUnitVectors(Y, d.clone().normalize());
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    out.push(
      <mesh key={`s${i}`} geometry={rodGeo} position={mid} quaternion={q} scale={[thick, len, thick]} renderOrder={6}>
        <meshBasicMaterial color={color} transparent opacity={op} depthWrite={false} />
      </mesh>,
    );
    // the light it gives off
    if (i % 2 === 0) out.push(<Glow key={`g${i}`} p={[mid.x, mid.y, mid.z]} size={0.2} color={color} alpha={0.2 * op} />);
  }
  // the head of the line: an arrow while it is being drawn or after it has been cut short
  const headU = Math.min(shown, cut < 1 && fall > 0 ? cut : 1);
  const hp = linePoint(a, b, headU, arc);
  const hd = linePoint(a, b, Math.min(1, headU + 0.02), arc).sub(linePoint(a, b, Math.max(0, headU - 0.02), arc)).normalize();
  if (headU < 0.985) {
    const q = new THREE.Quaternion().setFromUnitVectors(Y, hd);
    out.push(
      <mesh key="tip" geometry={tipGeo} position={hp} quaternion={q} scale={[thick * 3.2, thick * 3.2, thick * 3.2]} renderOrder={6}>
        <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
      </mesh>,
    );
  }
  // where it always goes
  const tg = target * (shown >= 0.98 && !(cut < 1 && fall > 0) ? 1 : 0);
  if (tg > 0.01) {
    const end = linePoint(a, b, 1, arc);
    const q = new THREE.Quaternion().setFromUnitVectors(Zax, hd);
    out.push(
      <mesh key="ring" geometry={ringGeo} position={end} quaternion={q} scale={[0.085, 0.085, 0.085]} renderOrder={6}>
        <meshBasicMaterial color={color} transparent opacity={alpha * tg} depthWrite={false} />
      </mesh>,
    );
    out.push(<Glow key="rg" p={[end.x, end.y, end.z]} size={0.34} color={color} alpha={0.35 * alpha * tg} />);
  }
  if (pulse >= 0 && pulse <= 1) {
    const pp = linePoint(a, b, Math.min(pulse, shown), arc);
    out.push(<Glow key="pl" p={[pp.x, pp.y, pp.z]} size={0.36} color="#FFFFFF" alpha={0.85 * alpha * Math.sin(Math.PI * clamp01(pulse))} />);
    out.push(<Glow key="pl2" p={[pp.x, pp.y, pp.z]} size={0.6} color={color} alpha={0.4 * alpha * Math.sin(Math.PI * clamp01(pulse))} />);
  }
  return <group>{out}</group>;
};

/** sweat off a head: `age` seconds since the blow, thrown the way the punch was going */
export const Sweat: React.FC<{ p: V3; dir: [number, number]; age: number; mag: number; seed: number }> = ({ p, dir, age, mag, seed }) => {
  if (age < 0 || age > 0.6) return null;
  const n = Math.round(8 + mag * 50);
  const out: React.ReactNode[] = [];
  const fade = clamp01(1 - age / 0.6);
  for (let i = 0; i < n; i++) {
    const sp = 1.6 + 3.4 * rnd(i, seed);
    const up = 0.6 + 2.2 * rnd(i, seed + 1);
    const side = (rnd(i, seed + 2) - 0.5) * 2.2;
    const drag = 1 - Math.exp(-age * 5);
    const x = p[0] + ((dir[0] * sp - dir[1] * side) * drag) / 5;
    const z = p[2] + ((dir[1] * sp + dir[0] * side) * drag) / 5;
    const y = p[1] + 0.05 + (up * drag) / 5 - 0.5 * 9.8 * age * age * 0.55;
    if (y < 0.02) continue;
    const s = (0.006 + 0.007 * rnd(i, seed + 3)) * (0.6 + 0.4 * fade);
    out.push(
      <mesh key={i} geometry={dropGeo} position={[x, y, z]} scale={[s, s * 1.5, s]}>
        <meshBasicMaterial color="#F4F1EA" transparent opacity={0.85 * fade} depthWrite={false} />
      </mesh>,
    );
  }
  return <group>{out}</group>;
};

/** a ring running out over the canvas from (x, z): `age` seconds since the blow */
export const FloorPulse: React.FC<{ x: number; z: number; age: number; color?: string; reach?: number; dur?: number }> = ({ x, z, age, color = "#E9E6DD", reach = 1.5, dur = 0.6 }) => {
  if (age < 0 || age > dur) return null;
  const u = age / dur;
  const r = 0.25 + reach * (1 - (1 - u) * (1 - u));
  return (
    <mesh position={[x, 0.013, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r * 0.94, r, 56]} />
      <meshBasicMaterial color={color} transparent opacity={0.55 * (1 - u) * (1 - u)} depthWrite={false} />
    </mesh>
  );
};

/** where the glove was: a few fading lights behind a fast hand */
export const Trail: React.FC<{ pts: THREE.Vector3[]; color: string }> = ({ pts, color }) => {
  if (pts.length < 2) return null;
  const speed = pts[0].distanceTo(pts[1]);
  const k = clamp01((speed - 0.035) / 0.1);
  if (k <= 0.02) return null;
  return (
    <group>
      {pts.slice(1).map((p, i) => (
        <Glow key={i} p={[p.x, p.y, p.z]} size={0.3 - i * 0.05} color={color} alpha={k * (0.42 - i * 0.1)} />
      ))}
    </group>
  );
};
