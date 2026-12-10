import React, { useMemo } from "react";
import * as THREE from "three";
import { RING } from "../SparrFiveReel/env";

/**
 * The things in the room that are not men: the wall between the two worlds, the two canvases
 * (blue amateur, dark pro), an Olympic-style medal, a championship belt, the arena lights.
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const GOLD = new THREE.MeshStandardMaterial({ color: "#D9B445", metalness: 0.85, roughness: 0.28, emissive: "#3A2A05", emissiveIntensity: 0.55 });
const GOLD_DARK = new THREE.MeshStandardMaterial({ color: "#A8842A", metalness: 0.85, roughness: 0.38, emissive: "#2A1E05", emissiveIntensity: 0.4 });
const RIBBON_A = new THREE.MeshStandardMaterial({ color: "#2F4F94", roughness: 0.8, side: THREE.DoubleSide });
const RIBBON_B = new THREE.MeshStandardMaterial({ color: "#C21026", roughness: 0.8, side: THREE.DoubleSide });
const LEATHER = new THREE.MeshPhysicalMaterial({ color: "#6E0F1A", roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 });

/* ------------------------------------------------------------- the wall -- */

/** the line between the worlds: a hairline on the canvas, and — when `wall` > 0 — a translucent bone wall on x = 0 */
export const Wall: React.FC<{ line: number; wall: number }> = ({ line, wall }) => {
  const l = clamp01(line);
  const w = clamp01(wall);
  if (l <= 0.01 && w <= 0.01) return null;
  return (
    <group>
      {l > 0.01 ? (
        <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.035, RING * 2 + 0.6]} />
          <meshBasicMaterial color="#E4E3DE" transparent opacity={0.85 * l} depthWrite={false} />
        </mesh>
      ) : null}
      {w > 0.01 ? (
        <>
          <mesh position={[0, 1.3 * w, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, w, 1]}>
            <planeGeometry args={[RING * 2 + 0.6, 2.6]} />
            <meshBasicMaterial color="#E4E3DE" transparent opacity={0.17 * w} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh position={[0, 2.6 * w, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[RING * 2 + 0.6, 0.03]} />
            <meshBasicMaterial color="#E4E3DE" transparent opacity={0.9 * w} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

/* ----------------------------------------------------------- canvases -- */

/**
 * The amateur canvas is blue, the pro canvas is the dark one the Ring draws. `blueL` and `blueR`
 * are how blue each half is (0 = the dark canvas shows through).
 */
export const Canvases: React.FC<{ blueL: number; blueR: number }> = ({ blueL, blueR }) => {
  const mats = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ color: "#23407A", roughness: 0.9, transparent: true }),
      new THREE.MeshStandardMaterial({ color: "#23407A", roughness: 0.9, transparent: true }),
    ],
    [],
  );
  mats[0].opacity = clamp01(blueL);
  mats[1].opacity = clamp01(blueR);
  const W = RING + 0.35;
  return (
    <group>
      {mats[0].opacity > 0.01 ? (
        <mesh position={[-W / 2, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats[0]} receiveShadow>
          <planeGeometry args={[W, W * 2]} />
        </mesh>
      ) : null}
      {mats[1].opacity > 0.01 ? (
        <mesh position={[W / 2, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats[1]} receiveShadow>
          <planeGeometry args={[W, W * 2]} />
        </mesh>
      ) : null}
    </group>
  );
};

/* ------------------------------------------------------- arena lights -- */

/** the amateur hall: flat, cold, even — two wide cold spots over the canvas */
export const ArenaLights: React.FC<{ k: number; side?: "L" | "all"; target: [number, number] }> = ({ k, side = "all", target }) => {
  const t1 = useMemo(() => new THREE.Object3D(), []);
  const t2 = useMemo(() => new THREE.Object3D(), []);
  if (k <= 0.01) return null;
  const cx = side === "L" ? -1.1 : 0;
  t1.position.set(cx - 0.6, 0, target[1] - 0.4);
  t2.position.set(cx + (side === "L" ? 0.2 : 0.9), 0, target[1] + 0.5);
  t1.updateMatrixWorld();
  t2.updateMatrixWorld();
  return (
    <>
      <primitive object={t1} />
      <primitive object={t2} />
      <spotLight position={[cx - 1.4, 5.0, 2.2]} target={t1} angle={side === "L" ? 0.42 : 0.7} penumbra={0.6} decay={0} intensity={2.6 * k} color="#DCE4F2" />
      <spotLight position={[cx + 1.2, 5.2, -1.6]} target={t2} angle={side === "L" ? 0.4 : 0.7} penumbra={0.6} decay={0} intensity={2.0 * k} color="#E8ECF4" />
      <hemisphereLight args={["#AFC0DA", "#1A1C22", 0.55 * k]} />
    </>
  );
};

/* -------------------------------------------------------------- medal -- */

/** a gold medal on a two-colour ribbon, hanging in the air and turning */
export const Medal: React.FC<{ p: [number, number, number]; a: number; t: number; scale?: number }> = ({ p, a, t, scale = 1 }) => {
  if (a <= 0.01) return null;
  const spin = t * 1.4;
  const rise = (1 - a) * 0.5;
  return (
    <group position={[p[0], p[1] + rise, p[2]]} rotation={[0, spin, 0]} scale={scale * (0.7 + 0.3 * a)}>
      {/* the ribbon: two strips in a V, blue and red */}
      <mesh position={[-0.06, 0.26, 0]} rotation={[0, 0, 0.22]} material={RIBBON_A}>
        <planeGeometry args={[0.06, 0.5]} />
      </mesh>
      <mesh position={[0.06, 0.26, 0]} rotation={[0, 0, -0.22]} material={RIBBON_B}>
        <planeGeometry args={[0.06, 0.5]} />
      </mesh>
      {/* the medal */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={GOLD} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.016, 48]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.009]} material={GOLD_DARK}>
        <torusGeometry args={[0.1, 0.008, 8, 48]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.009]} material={GOLD_DARK}>
        <torusGeometry args={[0.1, 0.008, 8, 48]} />
      </mesh>
      <mesh position={[0, 0, 0.011]} material={GOLD_DARK}>
        <circleGeometry args={[0.045, 5]} />
      </mesh>
      <pointLight position={[0.3, 0.3, 0.5]} intensity={1.6 * a} distance={2} color="#FFE9B0" />
    </group>
  );
};

/* --------------------------------------------------------------- belt -- */

/** a championship belt: a red leather strap, one big gold plate and two side plates */
export const Belt: React.FC<{ p: [number, number, number]; a: number; t: number; dim?: number }> = ({ p, a, t, dim = 0 }) => {
  if (a <= 0.01) return null;
  const spin = Math.sin(t * 0.9) * 0.35;
  const k = 1 - 0.6 * clamp01(dim);
  return (
    <group position={[p[0], p[1] + (1 - a) * 0.4, p[2]]} rotation={[0.12, spin, 0]} scale={(0.8 + 0.2 * a) * 0.75}>
      {/* the strap: an arc of leather lying almost flat, the plate at its middle */}
      <mesh rotation={[Math.PI / 2 + 0.25, 0, 0]} position={[0, 0, -0.45]} material={LEATHER} castShadow>
        <torusGeometry args={[0.52, 0.055, 10, 60, Math.PI * 1.15]} />
      </mesh>
      <mesh rotation={[Math.PI / 2 + 0.25, 0, 0]} position={[0, 0, -0.45]} material={LEATHER}>
        <torusGeometry args={[0.52, 0.055, 10, 60, Math.PI * 1.15]} />
      </mesh>
      {/* the main plate */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.09]} material={GOLD} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.02, 56]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]} material={GOLD_DARK}>
        <torusGeometry args={[0.15, 0.01, 8, 56]} />
      </mesh>
      <mesh position={[0, 0.02, 0.102]} material={GOLD_DARK}>
        <circleGeometry args={[0.06, 5]} />
      </mesh>
      {/* two side plates */}
      {[-0.34, 0.34].map((x) => (
        <mesh key={x} rotation={[Math.PI / 2, 0, 0]} position={[x, 0, 0.0]} material={GOLD} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.018, 36]} />
        </mesh>
      ))}
      <pointLight position={[0.2, 0.5, 0.8]} intensity={2.4 * a * k} distance={2.6} color="#FFE2A0" />
      <pointLight position={[-0.4, 0.2, 0.6]} intensity={1.2 * a * k} distance={2} color="#FFF0D0" />
    </group>
  );
};
