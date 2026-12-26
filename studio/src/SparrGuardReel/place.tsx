import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { HeavyBag } from "../SparrPressReel/props";

/**
 * The place: a ring in a gym at night. A pale canvas that takes the light, three ropes with corner
 * pads, a brick wall with two rows of window light, heavy bags on chains round it, one square of
 * lamps over the middle with haze under it. Seeded, so every render machine draws the same wall.
 */
export const RING = 2.75;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const rnd = (() => {
  let s = 41;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
})();
const T: Record<string, THREE.Texture> = {};
const tex = (k: string, w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, color = true) => {
  if (T[k]) return T[k];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return (T[k] = t);
};
const canvasTex = () =>
  tex("canvas", 1024, 1024, (x) => {
    x.fillStyle = "#9C968A";
    x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 9000; i++) {
      const v = rnd();
      x.fillStyle = v > 0.5 ? `rgba(255,250,240,${rnd() * 0.06})` : `rgba(20,18,16,${rnd() * 0.07})`;
      x.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 3, 2);
    }
    // a used canvas: soft dark scuffs, a few boot marks
    for (let i = 0; i < 60; i++) {
      const px = 120 + rnd() * 784;
      const py = 120 + rnd() * 784;
      const r = 20 + rnd() * 90;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, "rgba(40,36,32,0.10)");
      g.addColorStop(1, "rgba(40,36,32,0)");
      x.fillStyle = g;
      x.fillRect(px - r, py - r, r * 2, r * 2);
    }
    x.strokeStyle = "rgba(30,28,26,0.22)";
    for (let i = 0; i < 40; i++) {
      x.lineWidth = 1 + rnd() * 3;
      const px = 150 + rnd() * 724;
      const py = 150 + rnd() * 724;
      x.beginPath();
      x.moveTo(px, py);
      x.quadraticCurveTo(px + rnd() * 30, py + rnd() * 30, px + (rnd() - 0.5) * 70, py + (rnd() - 0.5) * 70);
      x.stroke();
    }
    // the painted border
    x.strokeStyle = "#3A3834";
    x.lineWidth = 26;
    x.strokeRect(66, 66, 892, 892);
  });
const brick = () =>
  tex("brick", 512, 512, (x) => {
    x.fillStyle = "#1B1918";
    x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 16; r++)
      for (let c = -1; c < 8; c++) {
        const v = 44 + rnd() * 22;
        x.fillStyle = `rgb(${v + 10},${v + 3},${v})`;
        x.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28);
      }
    for (let i = 0; i < 2600; i++) {
      x.fillStyle = `rgba(0,0,0,${rnd() * 0.25})`;
      x.fillRect(rnd() * 512, rnd() * 512, 3, 2);
    }
  });
const cone = () =>
  tex("cone", 4, 128, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "rgb(255,255,255)");
    g.addColorStop(0.5, "rgb(90,90,90)");
    g.addColorStop(1, "rgb(0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 4, 128);
  }, false);
const soft = () =>
  tex("soft", 256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
  });

const std = (c: string, r: number, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const M = {
  floor: std("#141314", 0.5, 0.2),
  apron: std("#1B1B1D", 0.8),
  rope: std("#D9D5CB", 0.5),
  ropeMid: std("#8E1220", 0.5),
  wrap: std("#1C1C1E", 0.6),
  post: std("#33343A", 0.35, 0.8),
  pad: std("#3A3D44", 0.5),
  truss: std("#26272B", 0.4, 0.85),
  frame: std("#0E0E10", 0.6),
};
/** a corner pad: a square cushion turned to face the ring, flat on top, a seam down each side */
export const PAD_TOP = 1.44;
const padGeo = new RoundedBoxGeometry(0.3, 1.06, 0.2, 5, 0.035);
const padSeam = new RoundedBoxGeometry(0.306, 0.012, 0.206, 2, 0.004);

const Rope: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; m: THREE.Material; r?: number }> = ({ a, b, m, r = 0.02 }) => {
  const g = useMemo(() => {
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= 0.03;
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 24, r, 10);
  }, [a.x, a.y, a.z, b.x, b.y, b.z, r]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={g} material={m} castShadow />;
};

export const HTS = [0.45, 0.85, 1.25];
export const Ring: React.FC<{ hide?: ("px" | "nx" | "pz" | "nz")[]; hidePost?: number[] }> = ({ hide = [], hidePost = [] }) => {
  const R = RING;
  const sides = [
    { k: "pz", a: [-R, R], b: [R, R] },
    { k: "nz", a: [R, -R], b: [-R, -R] },
    { k: "px", a: [R, R], b: [R, -R] },
    { k: "nx", a: [-R, -R], b: [-R, R] },
  ] as const;
  return (
    <group>
      <mesh position={[0, -0.03, 0]} receiveShadow castShadow={false}>
        <boxGeometry args={[R * 2 + 1.1, 0.06, R * 2 + 1.1]} />
        <meshStandardMaterial map={canvasTex()} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.55, 0]} material={M.apron}>
        <boxGeometry args={[R * 2 + 1.05, 0.96, R * 2 + 1.05]} />
      </mesh>
      {sides
        .filter((s) => !hide.includes(s.k))
        .map((s) => (
          <group key={s.k}>
            {HTS.map((y, i) => (
              <Rope key={y} a={new THREE.Vector3(s.a[0], y, s.a[1])} b={new THREE.Vector3(s.b[0], y, s.b[1])} m={i === 1 ? M.ropeMid : M.rope} />
            ))}
            {[0.3, 0.7].map((k) => {
              const x = s.a[0] + (s.b[0] - s.a[0]) * k;
              const z = s.a[1] + (s.b[1] - s.a[1]) * k;
              return (
                <mesh key={k} position={[x, 0.835, z]} material={M.wrap}>
                  <boxGeometry args={[s.k[1] === "z" ? 0.05 : 0.012, 0.82, s.k[1] === "z" ? 0.012 : 0.05]} />
                </mesh>
              );
            })}
          </group>
        ))}
      {([[R, R], [-R, R], [R, -R], [-R, -R]] as [number, number][]).map(([x, z], i) =>
        hidePost.includes(i) ? null : (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[Math.sign(x) * 0.12, 0.5, Math.sign(z) * 0.12]} material={M.post} castShadow>
              <cylinderGeometry args={[0.055, 0.055, 1.66, 20]} />
            </mesh>
            <group position={[-Math.sign(x) * 0.04, PAD_TOP - 0.53, -Math.sign(z) * 0.04]} rotation={[0, Math.atan2(-x, -z), 0]}>
              <mesh geometry={padGeo} material={M.pad} castShadow receiveShadow />
              {[-0.2, 0.2].map((y) => (
                <mesh key={y} geometry={padSeam} material={M.wrap} position={[0, y, 0]} />
              ))}
            </group>
          </group>
        ),
      )}
    </group>
  );
};

/** where the lamps hang: a square over the middle */
const TY = 3.55;
export const Lamps: React.FC<{ on: number; haze?: number; warm?: boolean }> = ({ on, haze = 1, warm = true }) => (
  <group>
    {[-2.2, 2.2].map((z) => (
      <mesh key={z} position={[0, TY + 0.16, z]} material={M.truss}>
        <boxGeometry args={[5, 0.12, 0.12]} />
      </mesh>
    ))}
    {[-1.5, 1.5].map((x) => (
      <mesh key={x} position={[x, TY + 0.16, 0]} material={M.truss}>
        <boxGeometry args={[0.12, 0.12, 5]} />
      </mesh>
    ))}
    {([[-1.6, -2.2], [1.6, -2.2], [-1.6, 2.2], [1.6, 2.2], [0, -2.2]] as const).map(([x, z], i) => (
      <group key={i} position={[x, TY, z]}>
        <mesh material={M.truss} castShadow={false}>
          <cylinderGeometry args={[0.1, 0.24, 0.24, 24, 1, true]} />
        </mesh>
        <mesh position={[0, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.2, 28]} />
          <meshBasicMaterial color={warm ? "#FFF3DC" : "#F2F6FF"} transparent opacity={0.15 + 0.85 * clamp01(on)} toneMapped={false} />
        </mesh>
        <sprite position={[0, -0.12, 0]} scale={[1.3, 1.3, 1]}>
          <spriteMaterial map={soft()} color={warm ? "#FFE6BE" : "#DDE8FF"} transparent opacity={0.4 * clamp01(on)} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <mesh position={[-x * 0.12, -TY / 2, -z * 0.12]} rotation={[z * 0.05, 0, -x * 0.05]}>
          <cylinderGeometry args={[0.2, 1.25, TY - 0.2, 40, 1, true]} />
          <meshBasicMaterial color={warm ? "#FFE9C8" : "#DCE6FF"} alphaMap={cone()} transparent opacity={0.075 * on * haze} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    ))}
  </group>
);

const BAGS: [number, number, number][] = [
  [-5.6, -5.0, 0.2], [-3.4, -5.5, 1.3], [-1.25, -5.2, 2.2], [1.35, -5.5, 0.9], [3.5, -5.1, 2.9], [5.7, -4.6, 1.7],
  [-5.9, -1.7, 0.4], [-5.7, 1.5, 2.6], [5.9, -1.4, 1.1], [5.8, 1.8, 0.6], [-3.4, 5.4, 1.9], [1.2, 5.6, 0.1], [3.8, 5.3, 2.4],
];
/** the gym round the ring. `house` 0..1 is the light in its windows and on its bags. */
export const Gym: React.FC<{ t: number; house: number; hit?: number }> = ({ t, house, hit = 0 }) => {
  const b = brick();
  const wall = useMemo(() => {
    const x = b.clone();
    x.repeat.set(5, 2);
    x.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: x, roughness: 0.9, color: "#C9BFB4" });
  }, [b]);
  const W = 7.4;
  return (
    <group>
      <mesh position={[0, -1.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow>
        <planeGeometry args={[60, 60]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
          <mesh position={[0, 2, -W]} material={wall}>
            <planeGeometry args={[W * 2, 6]} />
          </mesh>
          {/* high windows with the street's light in them */}
          {[-4.2, -1.4, 1.4, 4.2].map((x, j) => (
            <group key={x} position={[x, 3.35, -W + 0.03]}>
              <mesh>
                <planeGeometry args={[1.7, 1.0]} />
                <meshBasicMaterial color={j % 2 ? "#6F86A6" : "#5B7090"} transparent opacity={0.05 + 0.6 * house} />
              </mesh>
              {[-0.85, -0.28, 0.28, 0.85].map((q) => (
                <mesh key={q} position={[q, 0, 0.02]} material={M.frame}>
                  <boxGeometry args={[0.05, 1.05, 0.04]} />
                </mesh>
              ))}
              <mesh position={[0, 0, 0.02]} material={M.frame}>
                <boxGeometry args={[1.75, 0.05, 0.04]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {/* shaded lamps over the bags, each with its own cone of dusty light */}
      {([[-4.3, -5.3], [0, -5.4], [4.3, -5.3], [-5.8, 0], [5.8, 0]] as const).map(([x, z], i) => (
        <group key={`l${i}`} position={[x, 2.95, z]}>
          <mesh position={[0, 1.2, 0]} material={M.frame}>
            <cylinderGeometry args={[0.008, 0.008, 2.4, 6]} />
          </mesh>
          <mesh material={M.truss}>
            <cylinderGeometry args={[0.05, 0.3, 0.22, 26, 1, true]} />
          </mesh>
          <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.25, 26]} />
            <meshBasicMaterial color="#FFE3B4" transparent opacity={Math.min(1, house * 1.5)} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
          <sprite position={[0, -0.14, 0]} scale={[1.7, 1.7, 1]}>
            <spriteMaterial map={soft()} color="#FFCF92" transparent opacity={0.62 * Math.min(1, house * 1.4)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
          <mesh position={[0, -1.75, 0]}>
            <cylinderGeometry args={[0.26, 1.15, 3.4, 36, 1, true]} />
            <meshBasicMaterial color="#FFD9A3" alphaMap={cone()} transparent opacity={0.17 * house} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {BAGS.map(([x, z, ph], i) => (
        <HeavyBag key={i} x={x} z={z} hookY={3.2} angle={0.05 * Math.sin(t * 1.35 + ph) + 0.02 * Math.sin(t * 2.3 + ph * 2) + hit * 0.1 * Math.sin(ph * 5)} />
      ))}
    </group>
  );
};

export type Rigging = { key: number; house: number; rim: number; red: number; fill: number; warm: boolean; at: [number, number]; keyPos?: [number, number, number]; angle?: number };
export const Rigged: React.FC<{ L: Rigging }> = ({ L }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(L.at[0], 1.0, L.at[1]);
  tgt.updateMatrixWorld();
  const kp = L.keyPos ?? [L.at[0] - 0.9, 4.4, L.at[1] + 1.3];
  return (
    <>
      <ambientLight intensity={0.32 * L.fill} color="#A7ADBA" />
      <hemisphereLight args={["#5A606C", "#2A2521", 0.7 * L.fill]} />
      <primitive object={tgt} />
      <spotLight position={kp} target={tgt} angle={L.angle ?? 0.75} penumbra={0.7} decay={0} intensity={3.1 * L.key} color={L.warm ? "#FFE9CB" : "#EEF3FF"} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-near={0.5} shadow-camera-far={14} />
      <directionalLight position={[-4.5, 3.4, -4]} intensity={1.7 * L.rim} color="#AFC4EA" />
      <directionalLight position={[4.6, 2.6, -3.4]} intensity={2.0 * L.red} color="#E0243A" />
      {[-3.6, 3.6].map((x) => (
        <pointLight key={x} position={[x, 2.7, -5.4]} intensity={9 * L.house} distance={7} decay={1.6} color="#FFD9A8" />
      ))}
      <pointLight position={[-6, 3, 1]} intensity={7 * L.house} distance={7} decay={1.6} color="#FFD9A8" />
      <pointLight position={[6, 3, 1]} intensity={7 * L.house} distance={7} decay={1.6} color="#9DB6DD" />
    </>
  );
};

/** dust in the light, kept clear of the lens so no speck becomes a square */
const spots = Array.from({ length: 130 }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
export const Motes: React.FC<{ t: number; at: [number, number]; cam: THREE.Vector3; a?: number }> = ({ t, at, cam, a = 0.5 }) => (
  <group>
    {spots.map((s, i) => {
      const p = new THREE.Vector3(at[0] + (s[0] - 0.5) * 5 + Math.sin(t * 0.3 + i) * 0.15, 0.5 + ((s[1] * 3 + t * 0.05 * (0.4 + s[3])) % 3), at[1] + (s[2] - 0.5) * 5);
      const d = p.distanceTo(cam);
      if (d < 1.6) return null;
      return (
        <sprite key={i} position={p} scale={0.012 + 0.014 * s[4]}>
          <spriteMaterial map={soft()} color="#FFF1DA" transparent opacity={a * (0.3 + 0.7 * s[3])} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);

export const Glow: React.FC<{ p: THREE.Vector3; size: number; a: number; color?: string }> = ({ p, size, a, color = "#FFF3DF" }) =>
  a <= 0.01 ? null : (
    <sprite position={p} scale={[size * 2, size * 2, 1]}>
      <spriteMaterial map={soft()} color={color} transparent opacity={a} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
/** sweat off a hard one: fine streaks along the way they fly */
const dropG = new THREE.CapsuleGeometry(0.0013, 0.009, 3, 6);
export const Spray: React.FC<{ p: THREE.Vector3; dir: THREE.Vector3; dt: number; n?: number; speed?: number }> = ({ p, dir, dt, n = 26, speed = 1 }) => {
  if (dt < 0 || dt > 0.6) return null;
  return (
    <group>
      {spots.slice(0, n).map((s, i) => {
        const w = dir.clone().multiplyScalar((0.7 + 1.9 * s[0]) * speed).add(new THREE.Vector3((s[1] - 0.5) * 1.5, 0.2 + 1.5 * s[2], (s[3] - 0.5) * 1.5).multiplyScalar(speed));
        const now = w.clone().add(new THREE.Vector3(0, -9.8 * dt, 0));
        const q = p.clone().addScaledVector(w, dt).add(new THREE.Vector3(0, -4.9 * dt * dt, 0));
        return (
          <mesh key={i} geometry={dropG} position={q} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), now.normalize())} scale={0.6 + s[4]}>
            <meshBasicMaterial color="#F6F1E8" transparent opacity={0.8 * (1 - dt / 0.6)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
/** a contact shadow under a man */
export const Under: React.FC<{ x: number; z: number; r?: number; a?: number }> = ({ x, z, r = 0.6, a = 0.55 }) => (
  <mesh position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[r * 2, r * 2]} />
    <meshBasicMaterial map={soft()} color="#000000" transparent opacity={a} depthWrite={false} />
  </mesh>
);
