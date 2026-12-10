import React, { useMemo } from "react";
import * as THREE from "three";
import { RING } from "../SparrFiveReel/env";
import { Glow } from "../SparrStancesReel/Stage";
import { TIERS } from "./timeline";

/**
 * What this reel draws that is not a man:
 *  - TierRing: a ring whose four ropes live. Each rope is strung or not, and between tight (1) and
 *    lying on the canvas (0) it hangs in a real sag between the posts; at 0 it is draped from the
 *    turnbuckle down to the canvas and lies flat along it. Coming tight it flashes and shudders.
 *    Ghost tiers (dashed) show where a rope should run and does not.
 *  - GroundRope: a rope lying across the city map from you toward a man, slack (it wanders) or
 *    pulled tight and lifted a little off the street.
 * Sizes: a real ring (posts at the corners of a 5.2 m canvas, ropes 46/76/107/137 cm, 4 cm round,
 * turnbuckle pads on the posts).
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const M = {
  canvas: new THREE.MeshStandardMaterial({ color: "#1C1D20", roughness: 0.9, metalness: 0 }),
  apron: new THREE.MeshStandardMaterial({ color: "#141517", roughness: 0.75, metalness: 0.05 }),
  post: new THREE.MeshStandardMaterial({ color: "#2A2B2E", roughness: 0.32, metalness: 0.85 }),
  pad: new THREE.MeshStandardMaterial({ color: "#1A1B1E", roughness: 0.55 }),
  padRed: new THREE.MeshStandardMaterial({ color: "#8E0D1C", roughness: 0.55 }),
  padBone: new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.55 }),
  buckle: new THREE.MeshStandardMaterial({ color: "#8A8C90", roughness: 0.25, metalness: 0.95 }),
};
const ropeGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
const knotGeo = new THREE.SphereGeometry(1, 12, 8);
const Y = new THREE.Vector3(0, 1, 0);

const SIDES: { n: [number, number]; a: [number, number]; b: [number, number] }[] = [
  { n: [0, 1], a: [-RING, RING], b: [RING, RING] },
  { n: [0, -1], a: [RING, -RING], b: [-RING, -RING] },
  { n: [1, 0], a: [RING, RING], b: [RING, -RING] },
  { n: [-1, 0], a: [-RING, -RING], b: [-RING, RING] },
];
const SEG = 16;
const LIE = 0.022; // a rope lying on the canvas: its centre is its radius above it

/** the path of one rope side: tight = straight (a hair of sag), 0 = draped to the canvas and lying on it */
export const ropePath = (a: [number, number], b: [number, number], y: number, tight: number, wob = 0, inward: [number, number] = [0, 0]) => {
  const pts: THREE.Vector3[] = [];
  const slack = 1 - clamp01(tight);
  // depth of the sag at the middle: at full slack it would hang far below the canvas, so it lies on it
  const D = 0.03 + slack * (y * 2.6) + wob;
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG;
    const s = 4 * u * (1 - u);
    let yy = y - D * s;
    if (yy < LIE) yy = LIE;
    // a fallen rope spreads in a little onto the canvas
    const spread = slack * slack * 0.22 * s;
    pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u - inward[0] * spread, yy, a[1] + (b[1] - a[1]) * u - inward[1] * spread));
  }
  return pts;
};

const Tube: React.FC<{ pts: THREE.Vector3[]; mat: THREE.Material; r?: number; dashed?: boolean }> = ({ pts, mat, r = 0.02, dashed = false }) => (
  <>
    {pts.slice(1).map((p1, i) => {
      if (dashed && i % 2 === 1) return null;
      const p0 = pts[i];
      const d = p1.clone().sub(p0);
      const len = d.length();
      if (len < 1e-4) return null;
      const q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize());
      return <mesh key={i} geometry={ropeGeo} material={mat} position={p0.clone().add(p1).multiplyScalar(0.5)} quaternion={q} scale={[r, len + (dashed ? 0 : r * 0.6), r]} castShadow={!dashed} />;
    })}
  </>
);

export type TierState = { tight: number[]; snap: number[]; strung: number[]; red?: number[]; ghost?: number[]; wob?: number[] };

export const TierRing: React.FC<{ cam: THREE.Vector3; look: THREE.Vector3; s: TierState; logo?: THREE.Texture; level?: number }> = ({ cam, look, s, logo, level = 1 }) => {
  const mats = useMemo(
    () =>
      [0, 1, 2, 3].map(() =>
        [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.48, metalness: 0.02, transparent: true, emissive: "#C21026", emissiveIntensity: 0 })),
      ),
    [],
  );
  const ghostMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#E4E3DE", transparent: true, depthWrite: false }), []);
  const R = RING;
  const out: React.ReactNode[] = [];
  SIDES.forEach((side, si) => {
    // the side between a low lens and the men goes clear, so we shoot through it (as the Press ring)
    const toCam = side.n[0] * cam.x + side.n[1] * cam.z - R;
    const inside = 1 - clamp01((toCam + 0.2) / 0.4);
    const far = clamp01((toCam - 1.4) / 0.8) * (cam.y > 4 ? 1 : 0.16);
    const op = Math.max(inside, far);
    TIERS.forEach((y, ti) => {
      const strung = s.strung[ti];
      const g = s.ghost?.[ti] ?? 0;
      if (g > 0.01) {
        ghostMat.opacity = 0.55 * g;
        out.push(
          <group key={`g${si}${ti}`}>
            <Tube pts={ropePath(side.a, side.b, y, 1)} mat={ghostMat} r={0.009} dashed />
          </group>,
        );
      }
      if (strung < 0.01 || op < 0.01) return;
      const tight = s.tight[ti];
      const red = s.red?.[ti] ?? 0;
      const snap = s.snap[ti];
      const m = mats[si][ti];
      // a rope lying on the canvas does not block the lens: keep the near one when it is down
      const lying = 1 - clamp01(tight / 0.3);
      const o = Math.max(op, lying * (toCam > 0 ? 0.9 : 0));
      m.opacity = o;
      m.depthWrite = o > 0.95;
      m.color.set(ti === 1 || ti === 2 ? "#BFC0C2" : "#D9D7D0").lerp(new THREE.Color("#C21026"), red);
      m.emissive.set(red > 0.01 ? "#C21026" : "#F1EEE6");
      m.emissiveIntensity = 0.45 * red + 0.9 * snap;
      const pts = ropePath(side.a, side.b, y, tight, s.wob?.[ti] ?? 0, side.n);
      out.push(
        <group key={`r${si}${ti}`}>
          <Tube pts={pts} mat={m} r={0.02} />
        </group>,
      );
      if (snap > 0.05 && o > 0.5) {
        const mid = pts[SEG / 2];
        out.push(<Glow key={`s${si}${ti}`} p={[mid.x, mid.y, mid.z]} size={1.1 * snap} color="#F4EFE6" alpha={0.5 * snap} />);
      }
      if (red > 0.05) {
        [4, 8, 12].forEach((k) => {
          const p = pts[k];
          out.push(<Glow key={`rg${si}${ti}${k}`} p={[p.x, p.y + 0.02, p.z]} size={0.7} color="#C21026" alpha={0.35 * red} />);
        });
      }
    });
  });
  return (
    <group>
      {/* the canvas, a hair above the floor so its edge catches light, and the apron under it */}
      <mesh position={[0, -0.019, 0]} receiveShadow material={M.canvas}>
        <boxGeometry args={[R * 2 + 0.7, 0.05, R * 2 + 0.7]} />
      </mesh>
      <mesh position={[0, -0.2, 0]} material={M.apron}>
        <boxGeometry args={[R * 2 + 0.76, 0.32, R * 2 + 0.76]} />
      </mesh>
      {logo ? (
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.5, 1.5 * (2233 / 2000)]} />
          <meshBasicMaterial map={logo} transparent opacity={0.05 * level} depthWrite={false} />
        </mesh>
      ) : null}
      {out}
      {(
        [
          [R, R],
          [-R, R],
          [R, -R],
          [-R, -R],
        ] as [number, number][]
      ).map(([x, z], i) => {
        // a post between a low lens and the men is not drawn (the Press ring's test)
        const vx = x - cam.x;
        const vz = z - cam.z;
        const dx = look.x - cam.x;
        const dz = look.z - cam.z;
        const dl = Math.hypot(dx, dz) || 1;
        const depth = (vx * dx + vz * dz) / dl;
        const side = Math.abs(vx * dz - vz * dx) / dl;
        const blocking = cam.y < 5 && depth > 0 && depth < dl - 0.2 && Math.atan2(side, depth) < 0.3;
        if (blocking) return null;
        const ix = -Math.sign(x);
        const iz = -Math.sign(z);
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.75, 0]} material={M.post} castShadow>
              <cylinderGeometry args={[0.045, 0.05, 1.56, 16]} />
            </mesh>
            {/* the corner pad, bevelled */}
            <mesh position={[ix * 0.075, 0.9, iz * 0.075]} rotation={[0, Math.PI / 4, 0]} material={i === 3 ? M.padRed : i === 0 ? M.padBone : M.pad} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 1.08, 4, 1]} />
            </mesh>
            {/* a turnbuckle and a knot where each rope meets the post */}
            {TIERS.map((y, ti) => (
              <group key={ti}>
                <mesh position={[ix * 0.03, y, iz * 0.03]} geometry={knotGeo} scale={[0.032, 0.026, 0.032]} material={M.buckle} />
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** a rope across the map from a toward b. `reveal` draws it out from a; `tight` pulls it straight. */
export const GroundRope: React.FC<{ a: [number, number]; b: [number, number]; reveal: number; tight: number; color: string; seed: number; alpha?: number }> = ({ a, b, reveal, tight, color, seed, alpha = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.5, transparent: true, emissive: "#C21026", emissiveIntensity: 0 }), []);
  if (reveal <= 0.01 || alpha <= 0.01) return null;
  mat.color.set(color);
  mat.emissive.set(color);
  mat.emissiveIntensity = 0.25 + 0.35 * tight;
  mat.opacity = alpha;
  const N = 40;
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const L = Math.hypot(dx, dz) || 1;
  const nx = -dz / L;
  const nz = dx / L;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * reveal;
    const env = Math.sin(Math.PI * Math.min(1, u / Math.max(0.3, reveal))) ;
    const wander = (1 - tight) * (0.35 * Math.sin(u * 9.0 + seed) + 0.18 * Math.sin(u * 23 + seed * 2.1)) * env;
    pts.push(new THREE.Vector3(a[0] + dx * u + nx * wander, 0.04 + 0.1 * tight * Math.sin(Math.PI * u), a[1] + dz * u + nz * wander));
  }
  return (
    <group>
      <Tube pts={pts} mat={mat} r={0.05} />
      {tight > 0.5 ? pts.filter((_, i) => i % 6 === 3).map((p, i) => <Glow key={i} p={[p.x, p.y + 0.05, p.z]} size={0.9} color={color} alpha={0.22 * tight} />) : null}
    </group>
  );
};
