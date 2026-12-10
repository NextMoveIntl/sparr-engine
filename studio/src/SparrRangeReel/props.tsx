import React from "react";
import * as THREE from "three";
import { BANDS, type BandsOn } from "./timeline";

/**
 * What this reel draws on the canvas:
 *  - Bands: the device. Three arcs of the ring floor round the man you face, opening toward you:
 *    CLOSE and FAR in bone, the MIDDLE in red. Each has a soft fill and a hard lit edge, laid on the
 *    canvas like tape, so the spot and the shadows fall across them.
 *  - Spans: «كم شبر» — a row of hand-span ticks on the canvas between two men.
 *  - ReachArc: how far a man's lead hand goes, as an arc on the floor in front of him.
 *  - FloorLine: a straight painted line (the line behind his heels: «وولا خطوة لورا»).
 */

const Y = 0.011;
/** world (dx, dz) direction → the ringGeometry's local angle once it is laid flat */
const flatAngle = (dx: number, dz: number) => Math.atan2(-dz, dx);

const Sector: React.FC<{ r0: number; r1: number; a0: number; len: number; color: string; fill: number; edge: number; y?: number }> = ({ r0, r1, a0, len, color, fill, edge, y = Y }) => (
  <group rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    {fill > 0.005 ? (
      <mesh>
        <ringGeometry args={[r0, r1, 72, 1, a0, len]} />
        <meshBasicMaterial color={color} transparent opacity={fill} depthWrite={false} />
      </mesh>
    ) : null}
    {edge > 0.005
      ? [r0, r1].map((r, i) => (
          <mesh key={i} position={[0, 0, 0.0005]}>
            <ringGeometry args={[r - 0.012, r + 0.012, 96, 1, a0, len]} />
            <meshBasicMaterial color={color} transparent opacity={edge} depthWrite={false} />
          </mesh>
        ))
      : null}
  </group>
);

/**
 * The three bands round `c` (the centre of the man you face), opening toward `to` (you).
 * `on` gives each band's strength 0..1; `pulse` 0..1 flares the middle one.
 */
export const Bands: React.FC<{ c: [number, number]; to: [number, number]; on: BandsOn; half?: number }> = ({ c, to, on, half = 0.95 }) => {
  if (on.all <= 0.01) return null;
  const mid = flatAngle(to[0] - c[0], to[1] - c[1]);
  const a0 = mid - half;
  const len = half * 2;
  const p = on.pulse ?? 0;
  const k = on.all;
  return (
    <group position={[c[0], 0, c[1]]}>
      <Sector r0={BANDS.close[0]} r1={BANDS.close[1]} a0={a0} len={len} color="#E4E3DE" fill={0.1 * on.close * k} edge={0.75 * on.close * k} />
      <Sector r0={BANDS.mid[0]} r1={BANDS.mid[1]} a0={a0} len={len} color="#D0142C" fill={(0.26 + 0.34 * p) * on.mid * k} edge={(0.85 + 0.15 * p) * on.mid * k} y={Y + 0.001} />
      <Sector r0={BANDS.far[0]} r1={BANDS.far[1]} a0={a0} len={len} color="#E4E3DE" fill={0.08 * on.far * k} edge={0.7 * on.far * k} />
    </group>
  );
};

/** hand-span ticks on the canvas from a to b, one every 0.2 m; `reveal` 0..1 draws them from a */
export const Spans: React.FC<{ a: [number, number]; b: [number, number]; alpha: number; reveal?: number }> = ({ a, b, alpha, reveal = 1 }) => {
  if (alpha <= 0.01) return null;
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  const ang = Math.atan2(dx, dz);
  const n = Math.floor(len / 0.2);
  const shown = Math.floor(n * reveal + 1e-6);
  return (
    <group position={[a[0], Y, a[1]]} rotation={[0, ang, 0]}>
      <mesh position={[0, 0, (len * reveal) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.035, len * reveal]} />
        <meshBasicMaterial color="#E4E3DE" transparent opacity={0.8 * alpha} depthWrite={false} />
      </mesh>
      {Array.from({ length: shown + 1 }, (_, i) => (
        <mesh key={i} position={[0, 0, i * 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[i % 5 === 0 ? 0.3 : 0.2, 0.045]} />
          <meshBasicMaterial color={i % 5 === 0 ? "#D0142C" : "#E4E3DE"} transparent opacity={alpha} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** how far a man's hand goes: an arc on the floor at `r` from his centre, facing `dir` */
export const ReachArc: React.FC<{ c: [number, number]; to: [number, number]; r: number; alpha: number; color?: string; reveal?: number }> = ({ c, to, r, alpha, color = "#E4E3DE", reveal = 1 }) => {
  if (alpha <= 0.01) return null;
  const mid = flatAngle(to[0] - c[0], to[1] - c[1]);
  const half = 0.6 * reveal;
  const dir = Math.atan2(to[0] - c[0], to[1] - c[1]);
  return (
    <group position={[c[0], 0, c[1]]}>
      <group rotation={[-Math.PI / 2, 0, 0]} position={[0, Y + 0.002, 0]}>
        <mesh>
          <ringGeometry args={[r - 0.03, r + 0.03, 64, 1, mid - half, half * 2]} />
          <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.02, r, 64, 1, mid - half, half * 2]} />
          <meshBasicMaterial color={color} transparent opacity={0.12 * alpha} depthWrite={false} />
        </mesh>
      </group>
      {/* the spoke out to the arc */}
      <mesh position={[(Math.sin(dir) * r * reveal) / 2, Y + 0.003, (Math.cos(dir) * r * reveal) / 2]} rotation={[-Math.PI / 2, 0, dir]}>
        <planeGeometry args={[0.025, r * reveal]} />
        <meshBasicMaterial color={color} transparent opacity={0.8 * alpha} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** a straight painted line on the canvas, centred on `c`, across `dir`, `len` long */
export const FloorLine: React.FC<{ c: [number, number]; dir: [number, number]; len: number; alpha: number; color?: string; width?: number }> = ({ c, dir, len, alpha, color = "#D0142C", width = 0.05 }) => {
  if (alpha <= 0.01) return null;
  const ang = Math.atan2(dir[0], dir[1]);
  return (
    <mesh position={[c[0], Y + 0.003, c[1]]} rotation={[-Math.PI / 2, 0, ang]}>
      <planeGeometry args={[len, width]} />
      <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
    </mesh>
  );
};

export const _three = THREE;
