import React, { useMemo } from "react";
import * as THREE from "three";

/**
 * What this reel draws on the floor that the Heavy reel's props do not have:
 *  - CampFloor: the two camps as two halves of the gym floor, the better man's lit red (far, z < 0),
 *    the man your size's lit bone (near, z > 0), a bright line between them under your feet.
 */

const glowTex = (() => {
  let tex: THREE.Texture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 256;
    const x = c.getContext("2d")!;
    // bright at the line (bottom of the texture), fading away from it
    const g = x.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.25, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0.0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 256);
    tex = new THREE.CanvasTexture(c);
    return tex;
  };
})();

export const CampFloor: React.FC<{ a: number; b: number; e: number; w?: number; d?: number }> = ({ a, b, e, w = 3.4, d = 2.3 }) => {
  const tex = glowTex();
  const mats = useMemo(
    () => ({
      red: new THREE.MeshBasicMaterial({ color: "#E3132D", map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      bone: new THREE.MeshBasicMaterial({ color: "#E4E3DE", map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      line: new THREE.MeshBasicMaterial({ color: "#F4F2EC", transparent: true, depthWrite: false }),
    }),
    [tex],
  );
  if (a <= 0.01) return null;
  mats.red.opacity = a * (0.28 + 0.5 * b);
  mats.bone.opacity = a * (0.18 + 0.4 * e);
  mats.line.opacity = a * 0.85;
  return (
    <group position={[0, 0.011, 0]}>
      {/* far half: the texture's bright edge sits on the line (z = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -d / 2]} material={mats.red}>
        <planeGeometry args={[w, d]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI]} position={[0, 0.001, d / 2]} material={mats.bone}>
        <planeGeometry args={[w, d]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} material={mats.line}>
        <planeGeometry args={[w, 0.035]} />
      </mesh>
    </group>
  );
};
