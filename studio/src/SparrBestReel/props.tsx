import React from "react";
import * as THREE from "three";

/**
 * THE LADDER: two rails and round rungs lying on the canvas, lit from within. Rungs are given by
 * the caller (z, lit 0..1, red 0..1, alpha) so the same ladder can fill up, light rung by rung,
 * or slide under a man's feet. Real size: 1.24 m between the rails, rung 6 cm round, rails 7 cm.
 */
const BONE = "#D9D7D0";
const DARK = "#4A4C50";
const RED = "#C21026";
export type Rung = { z: number; lit: number; red?: number; a?: number };

export const Ladder: React.FC<{ x?: number; rungs: Rung[]; rail: [number, number]; hw?: number; alpha?: number; railLit?: number }> = ({ x = 0, rungs, rail, hw = 0.62, alpha = 1, railLit = 0.3 }) => {
  const len = Math.abs(rail[1] - rail[0]);
  const mid = (rail[0] + rail[1]) / 2;
  const col = (lit: number, red: number) => new THREE.Color(DARK).lerp(new THREE.Color(BONE), lit).lerp(new THREE.Color(RED), red);
  return (
    <group position={[x, 0, 0]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * hw, 0.035, mid]} castShadow receiveShadow>
            <boxGeometry args={[0.07, 0.07, len]} />
            <meshStandardMaterial color={col(railLit, 0)} roughness={0.42} metalness={0.15} emissive={BONE} emissiveIntensity={0.1 * railLit} transparent opacity={alpha} />
          </mesh>
          {[rail[0], rail[1]].map((z, i) => (
            <mesh key={i} position={[s * hw, 0.035, z]}>
              <sphereGeometry args={[0.04, 14, 10]} />
              <meshStandardMaterial color={col(railLit, 0)} roughness={0.42} transparent opacity={alpha} />
            </mesh>
          ))}
        </group>
      ))}
      {rungs.map((r, i) => {
        const a = (r.a ?? 1) * alpha;
        if (a <= 0.01) return null;
        const red = r.red ?? 0;
        const c = col(r.lit, red);
        return (
          <group key={i}>
            <mesh position={[0, 0.04, r.z]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.03, hw * 2, 4, 12]} />
              <meshStandardMaterial color={c} roughness={0.4} metalness={0.1} emissive={red > 0.5 ? RED : BONE} emissiveIntensity={0.55 * r.lit} transparent opacity={a} />
            </mesh>
            <mesh position={[0, 0.012, r.z]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[hw * 2 + 0.12, 0.5]} />
              <meshBasicMaterial color={red > 0.5 ? RED : "#EDE7DC"} transparent opacity={(red > 0.5 ? 0.05 : 0.13) * r.lit * a} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** the rung that is not there: seven dashes where the next rung would be */
export const MissingRung: React.FC<{ x?: number; z: number; a: number; hw?: number }> = ({ x = 0, z, a, hw = 0.62 }) =>
  a <= 0.01 ? null : (
    <group position={[x, 0.02, z]}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <mesh key={i} position={[-hw + (i * 2 * hw) / 6, 0, 0]}>
          <boxGeometry args={[0.1, 0.012, 0.045]} />
          <meshBasicMaterial color="#E4E3DE" transparent opacity={0.6 * a} />
        </mesh>
      ))}
    </group>
  );
