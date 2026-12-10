import React, { useMemo } from "react";
import * as THREE from "three";
import { RING } from "../SparrFiveReel/env";

/**
 * What this reel draws that is not a man:
 *  - RopeRing: the Five reel's ring, with ropes on +x that GIVE when a back is on them
 *  - Lane: the line a pressure fighter walks you down — a soft red strip on the canvas
 *  - Arc: the step off that line, a dotted quarter-circle round him
 *  - Zones: the rope side (his) and the middle (yours)
 *  - HeavyBag: one bag on the open floor, swinging about its hook
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const M = {
  canvas: new THREE.MeshStandardMaterial({ color: "#1C1D20", roughness: 0.92, metalness: 0 }),
  post: new THREE.MeshStandardMaterial({ color: "#2A2B2E", roughness: 0.35, metalness: 0.8 }),
  pad: new THREE.MeshStandardMaterial({ color: "#1A1B1E", roughness: 0.55 }),
  padBone: new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.55 }),
  bag: new THREE.MeshPhysicalMaterial({ color: "#24201D", roughness: 0.46, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.5 }),
  strap: new THREE.MeshStandardMaterial({ color: "#141415", roughness: 0.6 }),
  chain: new THREE.MeshStandardMaterial({ color: "#6A6C70", roughness: 0.3, metalness: 0.9 }),
};

/* ----------------------------------------------------------------- ring -- */

/**
 * `open` 0..1 dissolves ropes and posts. `dent` is how far (m) the +x ropes are pushed out at
 * z = `dentZ`: each rope is two straight runs meeting at that point, so the give is a real V.
 */
export const RopeRing: React.FC<{ cam: THREE.Vector3; look: THREE.Vector3; open?: number; logo?: THREE.Texture; dent?: number; dentZ?: number }> = ({ cam, look, open = 0, logo, dent = 0, dentZ = 0 }) => {
  const vis = 1 - clamp01(open);
  const ropeMats = useMemo(
    () =>
      [0, 1, 2, 3].map(() => [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.45, transparent: true }))),
    [],
  );
  const R = RING;
  const sides: { n: [number, number]; a: [number, number]; b: [number, number] }[] = [
    { n: [0, 1], a: [-R, R], b: [R, R] },
    { n: [0, -1], a: [R, -R], b: [-R, -R] },
    { n: [1, 0], a: [R, R], b: [R, -R] },
    { n: [-1, 0], a: [-R, -R], b: [-R, R] },
  ];
  const hts = [0.48, 0.88, 1.28];
  const give = [0.55, 1, 0.9];
  return (
    <group>
      <mesh position={[0, -0.019, 0]} receiveShadow material={M.canvas}>
        <boxGeometry args={[R * 2 + 0.7, 0.05, R * 2 + 0.7]} />
      </mesh>
      {vis > 0.01 && logo ? (
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.5, 1.5 * (2233 / 2000)]} />
          <meshBasicMaterial map={logo} transparent opacity={0.05 * vis} depthWrite={false} />
        </mesh>
      ) : null}
      {vis > 0.01 &&
        sides.map((s, si) => {
          const toCam = s.n[0] * cam.x + s.n[1] * cam.z - R;
          const inside = 1 - clamp01((toCam + 0.2) / 0.4);
          const far = clamp01((toCam - 1.4) / 0.8) * 0.16;
          const op = vis * Math.max(inside, far);
          return hts.map((y, hi) => {
            const m = ropeMats[si][hi];
            m.opacity = op;
            m.depthWrite = op > 0.95;
            m.color.set(hi === 1 ? "#8E9094" : "#D9D7D0");
            const A = new THREE.Vector3(s.a[0], y, s.a[1]);
            const B = new THREE.Vector3(s.b[0], y, s.b[1]);
            const Mid = A.clone().lerp(B, 0.5);
            Mid.y -= 0.025;
            if (si === 2 && dent > 0.001) {
              Mid.x += dent * give[hi];
              Mid.z = Math.max(-R + 0.6, Math.min(R - 0.6, dentZ));
            }
            return [
              [A, Mid],
              [Mid, B],
            ].map(([p0, p1], k) => {
              const d = p1.clone().sub(p0);
              const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
              return (
                <mesh key={`${si}-${hi}-${k}`} position={p0.clone().add(p1).multiplyScalar(0.5)} quaternion={q} material={m}>
                  <cylinderGeometry args={[0.019, 0.019, d.length() + 0.01, 10]} />
                </mesh>
              );
            });
          });
        })}
      {(
        [
          [R, R],
          [-R, R],
          [R, -R],
          [-R, -R],
        ] as [number, number][]
      ).map(([x, z], i) => {
        // a post between a low lens and the men is not drawn. The test is 17 degrees either side
        // of the view axis, wider than the frame (10), so it comes and goes off screen.
        const vx = x - cam.x;
        const vz = z - cam.z;
        const dx = look.x - cam.x;
        const dz = look.z - cam.z;
        const dl = Math.hypot(dx, dz) || 1;
        const depth = (vx * dx + vz * dz) / dl;
        const side = Math.abs(vx * dz - vz * dx) / dl;
        const blocking = cam.y < 5 && depth > 0 && depth < dl - 0.2 && Math.atan2(side, depth) < 0.3;
        if (blocking || vis <= 0.01) return null;
        return (
          <group key={i} position={[x, 0, z]} scale={[1, vis, 1]}>
            <mesh position={[0, 0.72, 0]} material={M.post} castShadow>
              <cylinderGeometry args={[0.045, 0.05, 1.5, 14]} />
            </mesh>
            <mesh position={[-Math.sign(x) * 0.07, 0.88, -Math.sign(z) * 0.07]} material={i === 3 ? M.padBone : M.pad}>
              <boxGeometry args={[0.16, 0.95, 0.16]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------- the lane -- */

let laneTex: THREE.Texture | null = null;
const getLane = () => {
  if (laneTex) return laneTex;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 4;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.22, "rgba(255,255,255,0.75)");
  g.addColorStop(0.5, "rgba(255,255,255,1)");
  g.addColorStop(0.78, "rgba(255,255,255,0.75)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 4);
  laneTex = new THREE.CanvasTexture(c);
  return laneTex;
};

/** a soft strip on the canvas from `a` toward `b`; `reveal` 0..1 draws it out from `a` */
export const Lane: React.FC<{ a: [number, number]; b: [number, number]; width?: number; alpha?: number; color?: string; reveal?: number; y?: number }> = ({ a, b, width = 0.62, alpha = 0.5, color = "#C21026", reveal = 1, y = 0.012 }) => {
  const k = clamp01(reveal);
  if (alpha <= 0.005 || k <= 0.005) return null;
  const bx = a[0] + (b[0] - a[0]) * k;
  const bz = a[1] + (b[1] - a[1]) * k;
  const dx = bx - a[0];
  const dz = bz - a[1];
  const len = Math.hypot(dx, dz);
  if (len < 1e-3) return null;
  const ang = Math.atan2(dx, dz);
  return (
    <group>
      <mesh position={[(a[0] + bx) / 2, y, (a[1] + bz) / 2]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]}>
        <planeGeometry args={[width, len]} />
        <meshBasicMaterial map={getLane()} color={color} transparent opacity={alpha} depthWrite={false} />
      </mesh>
      {/* the centre line, a hair brighter, so it reads as a LINE from above */}
      <mesh position={[(a[0] + bx) / 2, y + 0.002, (a[1] + bz) / 2]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]}>
        <planeGeometry args={[0.03, len]} />
        <meshBasicMaterial color={color} transparent opacity={Math.min(1, alpha * 1.7)} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** an arrowhead lying on the canvas at `p`, pointing along `dir` */
export const FloorArrow: React.FC<{ p: [number, number]; dir: [number, number]; size?: number; color?: string; alpha?: number; y?: number }> = ({ p, dir, size = 0.3, color = "#C21026", alpha = 1, y = 0.016 }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.6);
    s.lineTo(0.5, -0.4);
    s.lineTo(0, -0.15);
    s.lineTo(-0.5, -0.4);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  if (alpha <= 0.005) return null;
  const ang = Math.atan2(dir[0], dir[1]);
  return (
    <mesh geometry={geo} position={[p[0], y, p[1]]} rotation={[-Math.PI / 2, 0, Math.PI - ang, "YXZ"]} scale={[size, size, size]}>
      <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/* -------------------------------------------------------------- the arc -- */

/** dots along a circle round `c` from angle a0 to a1 (radians, atan2(z, x)), drawn out by `reveal` */
export const Arc: React.FC<{ c: [number, number]; r: number; a0: number; a1: number; reveal: number; alpha?: number; color?: string; y?: number }> = ({ c, r, a0, a1, reveal, alpha = 1, color = "#E4E3DE", y = 0.016 }) => {
  const k = clamp01(reveal);
  if (alpha <= 0.005 || k <= 0.005) return null;
  const len = Math.abs(a1 - a0) * r;
  const n = Math.max(3, Math.round(len / 0.11));
  const dots: React.ReactNode[] = [];
  const shown = Math.floor(n * k);
  for (let i = 0; i <= shown; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    dots.push(
      <mesh key={i} position={[c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.034, 12]} />
        <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
      </mesh>,
    );
  }
  const ae = a0 + (a1 - a0) * k;
  const s = Math.sign(a1 - a0);
  const tip: [number, number] = [c[0] + r * Math.cos(ae), c[1] + r * Math.sin(ae)];
  const dir: [number, number] = [-Math.sin(ae) * s, Math.cos(ae) * s];
  return (
    <group>
      {dots}
      <FloorArrow p={tip} dir={dir} size={0.26} color={color} alpha={alpha} y={y + 0.001} />
    </group>
  );
};

/** a foot mark: a ring and a dot on the canvas */
export const Mark: React.FC<{ x: number; z: number; a: number; color?: string; r?: number }> = ({ x, z, a, color = "#E4E3DE", r = 0.15 }) =>
  a <= 0.005 ? null : (
    <group position={[x, 0.014, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[r * 0.82, r, 36]} />
        <meshBasicMaterial color={color} transparent opacity={a} depthWrite={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[r * 0.34, 20]} />
        <meshBasicMaterial color={color} transparent opacity={a * 0.9} depthWrite={false} />
      </mesh>
    </group>
  );

/* ------------------------------------------------------------ the zones -- */

/** the rope side of the ring (`his`, red) and the middle of it (`yours`, bone) */
export const Zones: React.FC<{ his: number; yours: number; depth?: number }> = ({ his, yours, depth = 0.95 }) => {
  const R = RING;
  const bands: { p: [number, number]; s: [number, number] }[] = [
    { p: [R - depth / 2, 0], s: [depth, R * 2] },
    { p: [-R + depth / 2, 0], s: [depth, R * 2] },
    { p: [0, R - depth / 2], s: [R * 2 - depth * 2, depth] },
    { p: [0, -R + depth / 2], s: [R * 2 - depth * 2, depth] },
  ];
  return (
    <group>
      {his > 0.005
        ? bands.map((b, i) => (
            <mesh key={i} position={[b.p[0], 0.011, b.p[1]]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[b.s[0], b.s[1]]} />
              <meshBasicMaterial color="#C21026" transparent opacity={0.34 * his} depthWrite={false} />
            </mesh>
          ))
        : null}
      {yours > 0.005 ? (
        <group position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <circleGeometry args={[1.25, 48]} />
            <meshBasicMaterial color="#E4E3DE" transparent opacity={0.16 * yours} depthWrite={false} />
          </mesh>
          <mesh>
            <ringGeometry args={[1.22, 1.27, 64]} />
            <meshBasicMaterial color="#E4E3DE" transparent opacity={0.85 * yours} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/* -------------------------------------------------------------- the bag -- */

/** a heavy bag hanging from a hook at `hookY`; `angle` swings it about z (the bottom goes to -x for +) */
export const HeavyBag: React.FC<{ x: number; z: number; angle: number; hookY?: number }> = ({ x, z, angle, hookY = 3.02 }) => {
  const LEN = 1.22;
  const DROP = 1.18; // hook to the top of the bag
  return (
    <group position={[x, hookY, z]}>
      {/* the hook's own chain, up into the dark */}
      <mesh position={[0, 3, 0]} material={M.chain}>
        <cylinderGeometry args={[0.012, 0.012, 6, 6]} />
      </mesh>
      <group rotation={[0, 0, -angle]}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const top = new THREE.Vector3(0, 0, 0);
          const bot = new THREE.Vector3(Math.cos(a) * 0.17, -DROP, Math.sin(a) * 0.17);
          const d = bot.clone().sub(top);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
          return (
            <mesh key={i} position={top.clone().add(bot).multiplyScalar(0.5)} quaternion={q} material={M.chain}>
              <cylinderGeometry args={[0.008, 0.008, d.length(), 5]} />
            </mesh>
          );
        })}
        <mesh position={[0, -DROP - LEN / 2, 0]} material={M.bag} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.19, LEN, 32]} />
        </mesh>
        <mesh position={[0, -DROP - 0.02, 0]} material={M.strap}>
          <cylinderGeometry args={[0.205, 0.205, 0.07, 32]} />
        </mesh>
        <mesh position={[0, -DROP - LEN + 0.02, 0]} material={M.strap}>
          <cylinderGeometry args={[0.196, 0.185, 0.06, 32]} />
        </mesh>
        <mesh position={[0, -DROP - LEN * 0.42, 0]} material={M.strap}>
          <cylinderGeometry args={[0.203, 0.203, 0.035, 32]} />
        </mesh>
      </group>
    </group>
  );
};
