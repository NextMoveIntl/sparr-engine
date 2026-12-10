import React from "react";
import * as THREE from "three";

/**
 * What this reel draws that is not a man and is not already in the Press reel's props:
 *  - Bag: the heavy bag. It swings about its hook, shudders when it is hit, and can be drawn as
 *    a GHOST: a pale outline of the bag standing where a man used to be.
 *  - Pin: the mark on the floor under the bag («ما بتحرك»).
 */

const M = {
  bag: new THREE.MeshPhysicalMaterial({ color: "#26221F", roughness: 0.44, metalness: 0.05, clearcoat: 0.4, clearcoatRoughness: 0.5 }),
  strap: new THREE.MeshStandardMaterial({ color: "#131314", roughness: 0.6 }),
  band: new THREE.MeshStandardMaterial({ color: "#B3101F", roughness: 0.5 }),
  chain: new THREE.MeshStandardMaterial({ color: "#74767A", roughness: 0.3, metalness: 0.9 }),
};

const LEN = 1.24;
const DROP = 1.16; // hook to the top of the bag
const RAD = 0.2;
export const BAG_RADIUS = RAD;
export const BAG_HOOK_Y = 3.02;
/** the height of the middle of the bag at rest */
export const BAG_MID_Y = BAG_HOOK_Y - DROP - LEN / 2;

/**
 * `angle` swings it about z (the bottom goes to -x for +). `jolt` 0..1 is the shudder of a shot
 * going through it. `ghost` 0..1 draws the outline instead of the leather.
 */
export const Bag: React.FC<{ x: number; z: number; angle: number; jolt?: number; ghost?: number; t?: number }> = ({ x, z, angle, jolt = 0, ghost, t = 0 }) => {
  const isGhost = ghost !== undefined;
  const ga = ghost ?? 0;
  if (isGhost && ga <= 0.01) return null;
  const sq = 1 + 0.035 * jolt;
  const wob = jolt * 0.012 * Math.sin(t * 190);
  const gm = (o: number) => <meshBasicMaterial color="#E4E3DE" transparent opacity={o * ga} depthWrite={false} side={THREE.DoubleSide} />;
  return (
    <group position={[x, BAG_HOOK_Y, z]}>
      {!isGhost ? (
        <mesh position={[0, 3, 0]} material={M.chain}>
          <cylinderGeometry args={[0.012, 0.012, 6, 6]} />
        </mesh>
      ) : null}
      <group rotation={[wob, 0, -angle]}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const bot = new THREE.Vector3(Math.cos(a) * 0.17, -DROP, Math.sin(a) * 0.17);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bot.clone().normalize());
          return isGhost ? (
            <mesh key={i} position={bot.clone().multiplyScalar(0.5)} quaternion={q}>
              <cylinderGeometry args={[0.006, 0.006, bot.length(), 5]} />
              {gm(0.5)}
            </mesh>
          ) : (
            <mesh key={i} position={bot.clone().multiplyScalar(0.5)} quaternion={q} material={M.chain}>
              <cylinderGeometry args={[0.008, 0.008, bot.length(), 5]} />
            </mesh>
          );
        })}
        {isGhost ? (
          <>
            <mesh position={[0, -DROP - LEN / 2, 0]}>
              <cylinderGeometry args={[RAD, RAD * 0.95, LEN, 40, 1, true]} />
              {gm(0.16)}
            </mesh>
            {[0, 0.5, 1].map((k) => (
              <mesh key={k} position={[0, -DROP - LEN * k, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[RAD * (1 - 0.05 * k), 0.008, 6, 48]} />
                {gm(0.85)}
              </mesh>
            ))}
          </>
        ) : (
          <>
            <mesh position={[0, -DROP - LEN / 2, 0]} scale={[sq, 1, sq]} material={M.bag} castShadow receiveShadow>
              <cylinderGeometry args={[RAD, RAD * 0.95, LEN, 40]} />
            </mesh>
            <mesh position={[0, -DROP - 0.02, 0]} material={M.strap}>
              <cylinderGeometry args={[RAD + 0.005, RAD + 0.005, 0.07, 40]} />
            </mesh>
            <mesh position={[0, -DROP - LEN + 0.02, 0]} material={M.strap}>
              <cylinderGeometry args={[RAD * 0.98, RAD * 0.92, 0.06, 40]} />
            </mesh>
            <mesh position={[0, -DROP - LEN * 0.3, 0]} scale={[sq, 1, sq]} material={M.band}>
              <cylinderGeometry args={[RAD + 0.003, RAD + 0.003, 0.05, 40]} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
};

/** the mark under the bag: a ring, a cross through it, four ticks. It does not move. */
export const Pin: React.FC<{ x: number; z: number; a: number; r?: number }> = ({ x, z, a, r = 0.34 }) => {
  if (a <= 0.005) return null;
  const mat = (o: number) => <meshBasicMaterial color="#E4E3DE" transparent opacity={o * a} depthWrite={false} />;
  return (
    <group position={[x, 0.014, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[r * 0.94, r, 56]} />
        {mat(0.9)}
      </mesh>
      <mesh>
        <ringGeometry args={[r * 1.35, r * 1.37, 56]} />
        {mat(0.35)}
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
          <planeGeometry args={[r * 2.9, 0.012]} />
          {mat(0.55)}
        </mesh>
      ))}
    </group>
  );
};
