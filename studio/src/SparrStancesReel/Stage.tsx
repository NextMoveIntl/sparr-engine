import React, { useMemo } from "react";
import * as THREE from "three";
import { Boxer, type Pose } from "./rig";
import type { ActorOut } from "./actor";
import { RING } from "./timeline";

/* ------------------------------------------------------------ materials -- */

const mk = (c: string, rough: number, metal = 0.05) =>
  new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: rough, metalness: metal });

export type Role = "hero" | "opp" | "ghost";

const matsFor = (role: Role, opacity: number): [THREE.Material, THREE.Material] => {
  if (role === "hero") return [mk("#D8D6CF", 0.6), mk("#2A2B2E", 0.5, 0.2)];
  if (role === "opp") return [mk("#3C3E44", 0.5, 0.2), mk("#5A1520", 0.55, 0.1)];
  const g = (c: string) => {
    const m = mk(c, 0.7);
    m.transparent = true;
    m.opacity = opacity;
    m.depthWrite = false;
    return m;
  };
  return [g("#E4E3DE"), g("#C21026")];
};

/* -------------------------------------------------------------- fighter -- */

export type Rig = { scene: THREE.Group; clip: THREE.AnimationClip };

export const Fighter: React.FC<{
  rig: Rig;
  out: ActorOut;
  role: Role;
  scale?: number;
  opacity?: number;
  offset?: [number, number, number];
  tint?: number; // 0..1 toward red (hero losing balance)
  onBones?: (b: Boxer) => void;
}> = ({ rig, out, role, scale = 1, opacity = 1, offset = [0, 0, 0], tint = 0, onBones }) => {
  const inst = useMemo(() => {
    const bx = new Boxer(rig.scene, rig.clip);
    const [m0, m1] = matsFor(role, 0.3);
    bx.obj.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      const src = Array.isArray(m.material) ? m.material : [m.material];
      m.material = src.length > 1 ? [m0, m1] : m0;
      m.castShadow = false;
      m.receiveShadow = false;
    });
    const holder = new THREE.Group();
    holder.add(bx.obj);
    return { bx, holder, m0, m1 };
  }, [rig, role]);
  const { bx, holder } = inst;
  holder.position.set(0, 0, 0);
  holder.rotation.set(0, 0, 0);
  holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  bx.apply(out.pose);
  holder.position.set(out.pos[0] + offset[0], offset[1], out.pos[1] + offset[2]);
  holder.rotation.set(0, out.facing, 0);
  holder.scale.setScalar(scale);
  if (role === "ghost") {
    (inst.m0 as THREE.MeshStandardMaterial).opacity = opacity;
    (inst.m1 as THREE.MeshStandardMaterial).opacity = opacity;
  }
  holder.visible = opacity > 0.01;
  holder.updateMatrixWorld(true);
  if (role === "hero") {
    const m = inst.m0 as THREE.MeshStandardMaterial;
    m.color.set("#D8D6CF").lerp(new THREE.Color("#C8505C"), Math.min(1, tint) * 0.12);
  }
  onBones?.(bx);
  return <primitive object={holder} />;
};

/* ---------------------------------------------------------------- floor -- */

const vert = /* glsl */ `
varying vec3 vW;
void main(){
  vec4 w = modelMatrix * vec4(position,1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const frag = /* glsl */ `
precision highp float;
varying vec3 vW;
uniform sampler2D uMap;
uniform vec2  uFocus;     // light pool centre (world xz)
uniform float uReveal;    // radius of the map disc
uniform float uMapW;
uniform float uMapH;
uniform float uRing;      // ring square strength 0..1
uniform float uGrid;
uniform float uPing;
uniform float uPingA;
uniform float uMapMix;
uniform float uHalf;
uniform float uFadeFar;
uniform vec3 uInk;
uniform vec3 uRed;
uniform vec3 uSteel;
uniform vec3 uBone;

float gridLine(vec2 p, float cell, float w){
  vec2 q = p / cell;
  vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
  return 1.0 - min(min(g.x, g.y) / w, 1.0);
}
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d,0.0)) + min(max(d.x,d.y),0.0); }

void main(){
  vec2 p = vW.xz;
  float d0 = length(p);
  // base: ink with a very soft cool floor sheen toward the pool
  vec3 col = uInk;
  float dp = length(p - uFocus);
  float pool = exp(-dp*dp/9.0);
  col += uBone * 0.035 * pool;
  col += uRed * 0.07 * exp(-dp*dp/2.4);

  // 1 m grid, very quiet, fading into the dark
  float g = gridLine(p, 1.0, 1.0) * 0.5 + gridLine(p, 5.0, 1.2) * 0.4;
  col = mix(col, uSteel * 0.5, g * uGrid * (1.0 - smoothstep(4.0, 24.0, d0)) * 0.55);

  // the ring: a square drawn on the floor, hairline, corners a touch stronger
  float sd = sdBox(p, vec2(uHalf));
  float line = 1.0 - smoothstep(0.0, 0.028, abs(sd));
  float inner = 1.0 - smoothstep(0.0, 0.05, abs(sd + 0.18));
  col = mix(col, uBone * 0.7, line * uRing * 0.55);
  col = mix(col, uBone * 0.7, inner * uRing * 0.12);
  // the canvas inside the ring is a hair lighter than outside

  // the real map, revealed outward
  vec2 uv = vec2(p.x / uMapW + 0.5, 0.5 - p.y / uMapH);
  vec3 m = texture2D(uMap, uv).rgb;
  m = pow(m, vec3(0.8)) * 1.25;
  float edge = smoothstep(uReveal, uReveal - 3.0, d0);
  float rim = 1.0 - smoothstep(18.0, 60.0, d0);
  col = mix(col, m * rim * 0.95 + uInk * 0.4, edge * uMapMix);
  col += uRed * exp(-pow((d0 - uPing) / 0.55, 2.0)) * uPingA * 1.1;
  col += uRed * exp(-pow((d0 - uReveal) / 0.35, 2.0)) * step(0.5, uReveal) * 0.5 * uMapMix;

  float cd = distance(vW, cameraPosition);
  col = mix(col, uInk, smoothstep(uFadeFar * 0.33, uFadeFar, cd));
  gl_FragColor = vec4(col, 1.0);
}`;

export const Floor: React.FC<{
  map: THREE.Texture;
  focus: [number, number];
  ring: number;
  grid: number;
  reveal?: number;
  mapMix?: number;
  ping?: number;
  pingA?: number;
  fadeFar?: number;
}> = ({ map, focus, ring, grid, reveal = 0, mapMix = 0, ping = 0, pingA = 0, fadeFar = 48 }) => {
  const u = useMemo(
    () => ({
      uMap: { value: map },
      uFocus: { value: new THREE.Vector2() },
      uReveal: { value: 0 },
      uMapW: { value: 42 },
      uMapH: { value: 42 * (840 / 739) },
      uRing: { value: 1 },
      uGrid: { value: 1 },
      uPing: { value: 0 },
      uPingA: { value: 0 },
      uMapMix: { value: 0 },
      uHalf: { value: RING },
      uFadeFar: { value: 48 },
      uInk: { value: new THREE.Color("#0D0D0E") },
      uRed: { value: new THREE.Color("#C21026") },
      uSteel: { value: new THREE.Color("#8E9094") },
      uBone: { value: new THREE.Color("#E4E3DE") },
    }),
    [map],
  );
  u.uFocus.value.set(focus[0], focus[1]);
  u.uRing.value = ring;
  u.uGrid.value = grid;
  u.uReveal.value = reveal;
  u.uMapMix.value = mapMix;
  u.uPing.value = ping;
  u.uPingA.value = pingA;
  u.uFadeFar.value = fadeFar;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[120, 120]} />
      <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={u} extensions={{ derivatives: true } as never} />
    </mesh>
  );
};

/* --------------------------------------------------------------- lights -- */

export const Lights: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => (
  <>
    <ambientLight intensity={0.22 * intensity} color="#9AA0AC" />
    {/* soft warm key from the front-left, high */}
    <directionalLight position={[-3.5, 5.5, 4.5]} intensity={1.9 * intensity} color="#EFE9DF" />
    {/* the red rim, behind and to the right: Sparr's one hot light */}
    <directionalLight position={[3.4, 3.0, -4.6]} intensity={1.15 * intensity} color="#D8142C" />
    {/* a cold edge from the other side keeps the silhouette whole */}
    <directionalLight position={[-4.2, 2.6, -3.6]} intensity={1.7 * intensity} color="#B8C6E0" />
    <hemisphereLight args={["#2A2D35", "#0D0D0E", 0.35 * intensity]} />
  </>
);

/* ----------------------------------------------------------------- dust -- */

const rnd = (i: number, s: number) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Dust: React.FC<{ t: number; center: [number, number]; n?: number }> = ({ t, center, n = 90 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    const bx = (rnd(i, 1) - 0.5) * 9;
    const bz = (rnd(i, 2) - 0.5) * 9;
    const by = rnd(i, 3) * 3.6;
    const sp = 0.05 + rnd(i, 4) * 0.08;
    pos.setXYZ(
      i,
      center[0] + bx + Math.sin(t * sp * 3 + i) * 0.25,
      (by + t * sp) % 3.6,
      center[1] + bz + Math.cos(t * sp * 2.4 + i * 1.3) * 0.25,
    );
  }
  pos.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial color="#E4E3DE" size={0.018} transparent opacity={0.22} depthWrite={false} sizeAttenuation />
    </points>
  );
};

/* --------------------------------------------------------- blob shadow -- */

let shadowTex: THREE.Texture | null = null;
const getShadowTex = () => {
  if (shadowTex) return shadowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.9)");
  g.addColorStop(0.5, "rgba(0,0,0,0.38)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
};

export const BlobShadow: React.FC<{ x: number; z: number; r?: number; a?: number }> = ({ x, z, r = 0.8, a = 0.8 }) => (
  <mesh position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[r * 2, r * 2]} />
    <meshBasicMaterial map={getShadowTex()} transparent opacity={a} depthWrite={false} />
  </mesh>
);

/* ---------------------------------------------------- support polygon -- */

type P2 = [number, number];
const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
export const hull = (pts: P2[]): P2[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lo: P2[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: P2[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
};

const footRect = (x: number, z: number, yaw: number): P2[] => {
  const hw = 0.055;
  const fl = 0.15;
  const bl = 0.05;
  const s = Math.sin(yaw);
  const c = Math.cos(yaw);
  // forward = (s, c); right = (c, -s)
  const corner = (a: number, b: number): P2 => [x + s * a + c * b, z + c * a - s * b];
  return [corner(fl, hw), corner(fl, -hw), corner(-bl, hw), corner(-bl, -hw)];
};

export const supportPoints = (out: ActorOut, fyL: number, fyR: number): P2[] =>
  hull([...footRect(out.footL[0], out.footL[1], fyL), ...footRect(out.footR[0], out.footR[1], fyR)]);

const insidePoly = (p: P2, poly: P2[]) => {
  let inside = true;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (cross(a, b, p) < -0.0) inside = false;
  }
  return inside;
};
const distToPoly = (p: P2, poly: P2[]) => {
  let best = 1e9;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const abx = b[0] - a[0];
    const abz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * abx + (p[1] - a[1]) * abz) / (abx * abx + abz * abz || 1)));
    const dx = p[0] - (a[0] + abx * t);
    const dz = p[1] - (a[1] + abz * t);
    best = Math.min(best, Math.hypot(dx, dz));
  }
  return best;
};

/** The base of support and the projection of the centre of mass: the physics of the whole reel. */
export const Support: React.FC<{ out: ActorOut; alpha: number; footYawL: number; footYawR: number; plumb?: boolean }> = ({
  out,
  alpha,
  footYawL,
  footYawR,
  plumb = true,
}) => {
  const poly = useMemo(() => supportPoints(out, footYawL, footYawR), [out, footYawL, footYawR]);
  const com: P2 = out.com;
  const inside = insidePoly(com, poly);
  const margin = (inside ? 1 : -1) * distToPoly(com, poly);
  // 0 = stable (bone), 1 = off the base (red)
  const danger = Math.min(1, Math.max(0, 1 - (margin + 0.02) / 0.1));
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    poly.forEach((p, i) => (i === 0 ? s.moveTo(p[0], p[1]) : s.lineTo(p[0], p[1])));
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, [poly]);
  const lineGeo = useMemo(() => {
    const pts = poly.map((p) => new THREE.Vector3(p[0], 0.014, p[1]));
    pts.push(pts[0].clone());
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [poly]);
  const col = new THREE.Color("#E4E3DE").lerp(new THREE.Color("#E0172F"), danger);
  return (
    <group>
      <mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <meshBasicMaterial color="#C21026" transparent opacity={alpha * (0.15 + 0.2 * danger)} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* ShapeGeometry lies in xy; rotating +90° about x lays (x,y) onto (x,z) */}
      <line>
        <primitive object={lineGeo} attach="geometry" />
        <lineBasicMaterial color={col} transparent opacity={alpha * 0.9} />
      </line>
      <mesh position={[com[0], 0.02, com[1]]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.05 + 0.02 * danger, 28]} />
        <meshBasicMaterial color={col} transparent opacity={alpha} depthWrite={false} />
      </mesh>
      {plumb ? (
        <mesh position={[com[0], 0.45, com[1]]}>
          <cylinderGeometry args={[0.004, 0.004, 0.9, 6]} />
          <meshBasicMaterial color={col} transparent opacity={alpha * 0.35} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};
export const supportDanger = (out: ActorOut, yl: number, yr: number) => {
  const poly = supportPoints(out, yl, yr);
  const inside = insidePoly(out.com, poly);
  const margin = (inside ? 1 : -1) * distToPoly(out.com, poly);
  return Math.min(1, Math.max(0, 1 - (margin + 0.02) / 0.1));
};

/* ----------------------------------------------------------- floor line -- */

export const FloorLine: React.FC<{
  a: [number, number];
  b: [number, number];
  color?: string;
  alpha?: number;
  width?: number;
  y?: number;
  dashed?: boolean;
}> = ({ a, b, color = "#E4E3DE", alpha = 1, width = 0.012, y = 0.016, dashed = false }) => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  if (len < 1e-4 || alpha <= 0.001) return null;
  const ang = Math.atan2(dx, dz); // rotation about y so +z runs along the line
  const cx = (a[0] + b[0]) / 2;
  const cz = (a[1] + b[1]) / 2;
  if (!dashed) {
    return (
      <mesh position={[cx, y, cz]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]}>
        <planeGeometry args={[width, len]} />
        <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
      </mesh>
    );
  }
  const n = Math.max(1, Math.floor(len / 0.1));
  const segs = [];
  for (let i = 0; i < n; i += 2) {
    const t0 = i / n;
    const t1 = Math.min(1, (i + 1) / n);
    const m = (t0 + t1) / 2;
    segs.push(
      <mesh key={i} position={[a[0] + dx * m, y, a[1] + dz * m]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]}>
        <planeGeometry args={[width, len * (t1 - t0)]} />
        <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
      </mesh>,
    );
  }
  return <group>{segs}</group>;
};

/* ------------------------------------------------------------ glow dot -- */

let glowTex: THREE.Texture | null = null;
const getGlow = () => {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
};
export const Glow: React.FC<{ p: [number, number, number]; size: number; color?: string; alpha?: number }> = ({
  p,
  size,
  color = "#FF3B52",
  alpha = 1,
}) => (
  <sprite position={p} scale={[size, size, 1]}>
    <spriteMaterial map={getGlow()} color={color} transparent opacity={alpha} blending={THREE.AdditiveBlending} depthWrite={false} depthTest={false} />
  </sprite>
);

export type { Pose };
