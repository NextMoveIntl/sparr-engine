import React, { useMemo } from "react";
import * as THREE from "three";
import { Glow, FloorLine } from "./Stage";
import { RING } from "./timeline";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ss = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** window: 0→1 over [a,b], hold, 1→0 over [c,d] */
export const win = (t: number, a: number, b: number, c: number, d: number) => ss(a, b, t) * (1 - ss(c, d, t));

/* ------------------------------------------------------ vertical guide -- */

const Vert: React.FC<{ x: number; z: number; h: number; color: string; alpha: number; w?: number }> = ({
  x,
  z,
  h,
  color,
  alpha,
  w = 0.008,
}) =>
  alpha <= 0.01 ? null : (
    <mesh position={[x, h / 2, z]}>
      <boxGeometry args={[w, h, w]} />
      <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
    </mesh>
  );

/**
 * Width measurement, drawn in the world beside the hero in the low front view.
 * His lateral axis is world z (he faces -x). The steel lines mark the shoulders;
 * the red ones mark the outside of the feet. The viewer reads the comparison itself.
 */
export const WidthGuides: React.FC<{ hx: number; hz: number; lat: number; alpha: number; pulse?: number }> = ({
  hx,
  hz,
  lat,
  alpha,
  pulse = 0,
}) => {
  const sh = 0.21; // shoulder half-width
  const ft = lat / 2 + 0.075;
  const x = hx - 0.35; // in front of him so nothing hides behind the body
  return (
    <group>
      <Vert x={x} z={hz + sh} h={1.5} color="#BFC2C8" alpha={alpha * 0.8} />
      <Vert x={x} z={hz - sh} h={1.5} color="#BFC2C8" alpha={alpha * 0.8} />
      <FloorLine a={[x, hz - sh]} b={[x, hz + sh]} color="#BFC2C8" alpha={alpha * 0.9} width={0.014} y={0.012} />
      <Vert x={x} z={hz + ft} h={0.55 + 0.05 * pulse} color="#E0172F" alpha={alpha} w={0.011} />
      <Vert x={x} z={hz - ft} h={0.55 + 0.05 * pulse} color="#E0172F" alpha={alpha} w={0.011} />
      <FloorLine a={[x - 0.12, hz - ft]} b={[x - 0.12, hz + ft]} color="#E0172F" alpha={alpha} width={0.018} y={0.014} />
    </group>
  );
};

/* ------------------------------------------------------ kinetic chain -- */

export type ChainPts = { pts: THREE.Vector3[] };

/** A pulse of light climbing foot → knee → hip → shoulder → fist: "the punch comes from the ground". */
export const Chain: React.FC<{ chain: ChainPts; u: number; alpha: number }> = ({ chain, u, alpha }) => {
  const pts = chain.pts;
  if (pts.length < 2 || alpha <= 0.01) return null;
  const lens: number[] = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = lens[lens.length - 1];
  const at = (d: number) => {
    const dd = Math.min(total, Math.max(0, d));
    for (let i = 1; i < pts.length; i++) {
      if (dd <= lens[i]) {
        const k = (dd - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
        return pts[i - 1].clone().lerp(pts[i], k);
      }
    }
    return pts[pts.length - 1].clone();
  };
  const head = at(total * u);
  const trail = 6;
  const segs: React.ReactNode[] = [];
  for (let i = 0; i < trail; i++) {
    const a = at(total * Math.max(0, u - (i + 1) * 0.045));
    const p = at(total * Math.max(0, u - i * 0.045));
    const mid = a.clone().add(p).multiplyScalar(0.5);
    const len = a.distanceTo(p);
    if (len < 1e-4) continue;
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().sub(a).normalize());
    segs.push(
      <mesh key={i} position={mid} quaternion={q}>
        <cylinderGeometry args={[0.018 * (1 - i / trail), 0.018 * (1 - i / trail), len, 8]} />
        <meshBasicMaterial color="#FF4A5E" transparent opacity={alpha * (1 - i / trail) * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} depthTest={false} />
      </mesh>,
    );
  }
  // the whole chain, faintly, so the route is readable before the pulse arrives
  const faint: React.ReactNode[] = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const p = pts[i];
    const len = a.distanceTo(p);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().sub(a).normalize());
    faint.push(
      <mesh key={`f${i}`} position={a.clone().add(p).multiplyScalar(0.5)} quaternion={q}>
        <cylinderGeometry args={[0.006, 0.006, len, 6]} />
        <meshBasicMaterial color="#FF6B7C" transparent opacity={alpha * 0.28} depthWrite={false} depthTest={false} />
      </mesh>,
    );
  }
  return (
    <group renderOrder={20}>
      {faint}
      {segs}
      <Glow p={[head.x, head.y, head.z]} size={0.34} alpha={alpha * 0.8} />
      <Glow p={[head.x, head.y, head.z]} size={0.12} color="#FFFFFF" alpha={alpha} />
      {pts.map((p, i) => (
        <Glow key={i} p={[p.x, p.y, p.z]} size={0.12} color="#FF6B7C" alpha={alpha * 0.45} />
      ))}
    </group>
  );
};

/* -------------------------------------------------------------- ropes -- */

const ropeCol = "#E4E3DE";
export const Ropes: React.FC<{ alpha: number }> = ({ alpha }) => {
  if (alpha <= 0.01) return null;
  const R = RING;
  const hts = [0.55, 0.95, 1.35];
  const bar = (a: [number, number], b: [number, number], y: number, key: string, col: string) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
    return (
      <mesh key={key} position={[(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2]} rotation={[0, ang, 0]}>
        <boxGeometry args={[0.022, 0.022, len]} />
        <meshBasicMaterial color={col} transparent opacity={alpha * 0.55} depthWrite={false} />
      </mesh>
    );
  };
  const out: React.ReactNode[] = [];
  hts.forEach((y, i) => {
    const col = i === 1 ? "#C21026" : ropeCol;
    out.push(bar([-R, -R], [R, -R], y, `n${i}`, col)); // far side only: the near one would block the lens
    out.push(bar([-R, -R], [-R, R], y, `w${i}`, col));
    out.push(bar([R, -R], [R, R], y, `e${i}`, col));
  });
  const post = (x: number, z: number, k: string) => (
    <mesh key={k} position={[x, 0.8, z]}>
      <boxGeometry args={[0.07, 1.6, 0.07]} />
      <meshBasicMaterial color="#8E9094" transparent opacity={alpha * 0.5} depthWrite={false} />
    </mesh>
  );
  out.push(post(-R, -R, "p1"), post(R, -R, "p2"), post(-R, R, "p3"), post(R, R, "p4"));
  return <group>{out}</group>;
};

/* --------------------------------------------------------- cone / arc -- */

/** The way he is looking, as a wedge on the floor. */
export const ViewCone: React.FC<{ x: number; z: number; facing: number; alpha: number; len?: number; half?: number }> = ({
  x,
  z,
  facing,
  alpha,
  len = 3.2,
  half = 0.52,
}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const a = -half + (2 * half * i) / n;
      s.lineTo(Math.sin(a) * len, Math.cos(a) * len);
    }
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, [len, half]);
  if (alpha <= 0.01) return null;
  return (
    <group position={[x, 0.02, z]} rotation={[0, facing, 0]}>
      <mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#E4E3DE" transparent opacity={alpha * 0.1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/* -------------------------------------------------------------- arrows -- */

/** Four floor arrows around him; the one he is using lights red. */
export const Arrows: React.FC<{ x: number; z: number; lit: number[]; alpha: number; dist?: number }> = ({
  x,
  z,
  lit,
  alpha,
  dist = 0.92,
}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.3);
    s.lineTo(0.17, 0.0);
    s.lineTo(0.06, 0.0);
    s.lineTo(0.06, -0.26);
    s.lineTo(-0.06, -0.26);
    s.lineTo(-0.06, 0.0);
    s.lineTo(-0.17, 0.0);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  if (alpha <= 0.01) return null;
  // directions in world: -x forward (his front), +x back, +z his left, -z his right
  const dirs: [number, number, number][] = [
    [-1, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
  ];
  return (
    <group>
      {dirs.map(([dx, dz], i) => {
        const l = lit[i] ?? 0;
        const rot = Math.atan2(dx, dz);
        return (
          <group key={i} position={[x + dx * dist, 0.02, z + dz * dist]} rotation={[0, rot, 0]}>
            <mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]} scale={0.8 + 0.25 * l}>
              <meshBasicMaterial color={l > 0.05 ? "#E0172F" : "#E4E3DE"} transparent opacity={alpha * (0.2 + 0.7 * l)} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------- reticle -- */

export const Reticle: React.FC<{ x: number; z: number; k: number; alpha: number }> = ({ x, z, k, alpha }) => {
  if (alpha <= 0.01) return null;
  const r = 1.1 - 0.5 * k;
  return (
    <group position={[x, 0.025, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r - 0.025, r, 64]} />
        <meshBasicMaterial color="#E0172F" transparent opacity={alpha} depthWrite={false} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, (i * Math.PI) / 2]} position={[0, 0, 0]}>
          <planeGeometry args={[0.03, r * 2 + 0.3]} />
          <meshBasicMaterial color="#E0172F" transparent opacity={alpha * 0.55} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------------------------------------------------------------- bag -- */

export const Bag: React.FC<{ x: number; z: number; top: number; len: number; r: number; angle: number }> = ({
  x,
  z,
  top,
  len,
  r,
  angle,
}) => (
  <group position={[x, top, z]} rotation={[0, 0, angle]}>
    {/* rotation about z swings the bag along x: + angle moves the bottom toward -x? use sign in caller */}
    <mesh position={[0, -len / 2 - 0.35, 0]}>
      <cylinderGeometry args={[r, r * 0.96, len, 36]} />
      <meshStandardMaterial color="#26272A" roughness={0.55} metalness={0.15} />
    </mesh>
    {/* the red band: the only red surface on the bag */}
    <mesh position={[0, -len / 2 - 0.35 + len * 0.18, 0]}>
      <cylinderGeometry args={[r * 1.008, r * 1.008, 0.06, 36]} />
      <meshStandardMaterial color="#C21026" roughness={0.5} />
    </mesh>
    <mesh position={[0, -0.18, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.35 * 2, 6]} />
      <meshStandardMaterial color="#8E9094" />
    </mesh>
    <mesh position={[0, -0.35, 0]}>
      <cylinderGeometry args={[r * 0.9, r, 0.16, 36]} />
      <meshStandardMaterial color="#1A1B1D" roughness={0.6} />
    </mesh>
  </group>
);

/* --------------------------------------------------------------- spot -- */

let coneTex: THREE.Texture | null = null;
const getCone = () => {
  if (coneTex) return coneTex;
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.6, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,1)");
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 128);
  coneTex = new THREE.CanvasTexture(c);
  return coneTex;
};

/** A soft cone of haze from above: the one piece of atmosphere that sells the dark room. */
export const Spot: React.FC<{ x: number; z: number; alpha?: number }> = ({ x, z, alpha = 1 }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 4.2, 0]}>
      <cylinderGeometry args={[0.35, 2.7, 8.4, 40, 1, true]} />
      <meshBasicMaterial
        color="#E9E4DA"
        alphaMap={getCone()}
        transparent
        opacity={0.02 * alpha}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  </group>
);

/** Faint vertical light strips far out in the dark: parallax when the camera orbits. */
export const Pillars: React.FC = () => {
  const items = useMemo(() => {
    const out: { x: number; z: number; red: boolean; h: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.2;
      const r = 19 + (i % 3) * 4;
      out.push({ x: Math.sin(a) * r, z: Math.cos(a) * r, red: i % 4 === 0, h: 5 + (i % 5) });
    }
    return out;
  }, []);
  return (
    <group>
      {items.map((p, i) => (
        <mesh key={i} position={[p.x, p.h / 2, p.z]}>
          <boxGeometry args={[0.05, p.h, 0.05]} />
          <meshBasicMaterial color={p.red ? "#C21026" : "#BFC2C8"} transparent opacity={p.red ? 0.3 : 0.09} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
