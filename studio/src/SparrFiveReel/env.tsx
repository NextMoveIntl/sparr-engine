import React, { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * The room: a boxing ring under a lighting truss in a dark gym, hanging bags
 * standing in the black around it. Everything is lit, nothing is painted on.
 * World: ring centred on the origin, canvas at y = 0.
 */

export const RING = 2.6; // half-size of the canvas inside the ropes, metres

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/* ------------------------------------------------------------ textures -- */

let coneTex: THREE.Texture | null = null;
const getCone = () => {
  if (coneTex) return coneTex;
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.55, "rgba(255,255,255,0.3)");
  g.addColorStop(1, "rgba(255,255,255,1)");
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 256);
  coneTex = new THREE.CanvasTexture(c);
  return coneTex;
};

/** a soft radial pool for the canvas, so the centre reads lit even before light hits it */
let poolTex: THREE.Texture | null = null;
const getPool = () => {
  if (poolTex) return poolTex;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.6, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  poolTex = new THREE.CanvasTexture(c);
  return poolTex;
};

/* -------------------------------------------------------------- canvas -- */

const M = {
  canvas: new THREE.MeshStandardMaterial({ color: "#1C1D20", roughness: 0.92, metalness: 0 }),
  apron: new THREE.MeshStandardMaterial({ color: "#121315", roughness: 0.8, metalness: 0.05 }),
  floor: new THREE.MeshStandardMaterial({ color: "#0C0C0D", roughness: 0.42, metalness: 0.3 }),
  post: new THREE.MeshStandardMaterial({ color: "#2A2B2E", roughness: 0.35, metalness: 0.8 }),
  pad: new THREE.MeshStandardMaterial({ color: "#1A1B1E", roughness: 0.55 }),
  padBone: new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.55 }),
  truss: new THREE.MeshStandardMaterial({ color: "#1E1F22", roughness: 0.4, metalness: 0.85 }),
  lamp: new THREE.MeshBasicMaterial({ color: "#F4EFE6" }),
  bag: new THREE.MeshStandardMaterial({ color: "#1E1F22", roughness: 0.5, metalness: 0.1 }),
  chain: new THREE.MeshStandardMaterial({ color: "#5A5C60", roughness: 0.3, metalness: 0.9 }),
};

/** canvas + apron. `open` 0..1 dissolves the ring (ropes, posts, apron) for the wide worlds. */
export const Ring: React.FC<{ cam: THREE.Vector3; open?: number; logo?: THREE.Texture; canvas?: number }> = ({ cam, open = 0, logo, canvas = 1 }) => {
  const vis = 1 - clamp01(open);
  M.canvas.transparent = canvas < 0.999;
  M.canvas.opacity = canvas;
  const ropeMats = useMemo(
    () =>
      [0, 1, 2, 3].map(() => [
        new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.45, transparent: true }),
        new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.45, transparent: true }),
        new THREE.MeshStandardMaterial({ color: "#D9D7D0", roughness: 0.45, transparent: true }),
      ]),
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
  return (
    <group>
      {/* the canvas, a hair above the floor so its edge catches light */}
      <mesh position={[0, -0.019, 0]} receiveShadow material={M.canvas}>
        <boxGeometry args={[R * 2 + 0.7, 0.05, R * 2 + 0.7]} />
      </mesh>
      {vis > 0.01 && logo ? (
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.5, 1.5 * (2233 / 2000)]} />
          <meshBasicMaterial map={logo} transparent opacity={0.05 * vis} depthWrite={false} />
        </mesh>
      ) : null}
      {vis > 0.01 && sides.map((s, si) => {
        // the side between the lens and the fighters goes nearly clear, so we shoot through it
        const toCam = s.n[0] * cam.x + s.n[1] * cam.z - R;
        // inside the ring: solid. Outside: gone while the lens is close (a rope at 10 cm fills the frame), a ghost when far
        const inside = 1 - clamp01((toCam + 0.2) / 0.4);
        const far = clamp01((toCam - 1.4) / 0.8) * 0.16;
        const op = vis * Math.max(inside, far);
        return hts.map((y, hi) => {
          const m = ropeMats[si][hi];
          m.opacity = op;
          m.depthWrite = op > 0.95;
          m.color.set(hi === 1 ? "#8E9094" : "#D9D7D0");
          // ropes sag a touch: two segments meeting 2.5 cm low in the middle
          const A = new THREE.Vector3(s.a[0], y, s.a[1]);
          const B = new THREE.Vector3(s.b[0], y, s.b[1]);
          const Mid = A.clone().lerp(B, 0.5);
          Mid.y -= 0.025;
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
        const toCam = Math.max(Math.sign(x) * cam.x - R, Math.sign(z) * cam.z - R);
        const near = clamp01(toCam / 0.8) * clamp01((Math.min(Math.sign(x) * cam.x, Math.sign(z) * cam.z) - R + 0.4) / 0.8);
        if (near > 0.6 || vis <= 0.01) return null;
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

/** the gym floor beyond the ring: dark, a little glossy so lights streak in it */
export const GymFloor: React.FC = () => (
  <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.floor}>
    <planeGeometry args={[160, 160]} />
  </mesh>
);

/* --------------------------------------------------------------- truss -- */

const LAMPS: [number, number][] = [
  [-1.6, -1.6],
  [1.6, -1.6],
  [-1.6, 1.6],
  [1.6, 1.6],
];
export const TRUSS_Y = 5.4;

/** the square truss and its four lamps; haze cones hang from them */
export const Truss: React.FC<{ level: number; haze?: number }> = ({ level, haze = 1 }) => {
  const H = TRUSS_Y;
  const S = 2.1;
  const beam = (a: [number, number], b: [number, number], k: string) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
    return (
      <mesh key={k} position={[(a[0] + b[0]) / 2, H + 0.2, (a[1] + b[1]) / 2]} rotation={[0, ang, 0]} material={M.truss}>
        <boxGeometry args={[0.16, 0.16, len + 0.16]} />
      </mesh>
    );
  };
  return (
    <group>
      {beam([-S, -S], [S, -S], "a")}
      {beam([-S, S], [S, S], "b")}
      {beam([-S, -S], [-S, S], "c")}
      {beam([S, -S], [S, S], "d")}
      {[-S, S].flatMap((x) =>
        [-S, S].map((z) => (
          <mesh key={`${x}${z}`} position={[x, H + 4, z]} material={M.chain}>
            <cylinderGeometry args={[0.012, 0.012, 7.6, 6]} />
          </mesh>
        )),
      )}
      {LAMPS.map(([x, z], i) => (
        <group key={i} position={[x, H, z]}>
          <mesh material={M.truss} position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.16, 0.2, 0.28, 18]} />
          </mesh>
          <mesh position={[0, -0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.17, 24]} />
            <meshBasicMaterial color="#F6F1E7" transparent opacity={clamp01(level)} side={THREE.DoubleSide} />
          </mesh>
          {/* haze: a cone of lit air down to the canvas */}
          <mesh position={[-x * 0.25, -H / 2, -z * 0.25]} rotation={[Math.atan2(z * 0.5, H) * 1, 0, -Math.atan2(x * 0.5, H)]}>
            <cylinderGeometry args={[0.17, 1.55, H, 40, 1, true]} />
            <meshBasicMaterial
              color="#EDE6DA"
              alphaMap={getCone()}
              transparent
              opacity={0.035 * level * haze}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* --------------------------------------------------------- hanging bags -- */

const BAGS: { x: number; z: number; len: number; ph: number }[] = [
  { x: -6.2, z: -4.4, len: 1.25, ph: 0.2 },
  { x: -7.4, z: 0.6, len: 1.4, ph: 1.4 },
  { x: -5.6, z: 5.2, len: 1.2, ph: 2.1 },
  { x: 6.0, z: -5.0, len: 1.35, ph: 0.9 },
  { x: 7.6, z: 0.2, len: 1.25, ph: 2.7 },
  { x: 5.2, z: 6.0, len: 1.4, ph: 1.8 },
  { x: 0.4, z: -8.2, len: 1.3, ph: 0.5 },
  { x: -2.6, z: -7.6, len: 1.2, ph: 2.4 },
  { x: 3.2, z: -7.8, len: 1.35, ph: 1.1 },
];

/** heavy bags in the dark around the ring, each swaying a little on its chain */
export const Bags: React.FC<{ t: number; alpha?: number }> = ({ t, alpha = 1 }) => {
  if (alpha <= 0.01) return null;
  return (
    <group>
      {BAGS.map((b, i) => {
        const sw = 0.025 * Math.sin(t * 1.4 + b.ph) + 0.012 * Math.sin(t * 2.3 + b.ph * 2);
        const top = 3.0;
        return (
          <group key={i} position={[b.x, top, b.z]} rotation={[sw, 0, sw * 0.6]}>
            <mesh position={[0, 2, 0]} material={M.chain}>
              <cylinderGeometry args={[0.01, 0.01, 4, 5]} />
            </mesh>
            <mesh position={[0, -b.len / 2 - 0.25, 0]} material={M.bag} castShadow>
              <cylinderGeometry args={[0.19, 0.18, b.len, 24]} />
            </mesh>
            <mesh position={[0, -0.25 + 0.02, 0]} material={M.truss}>
              <cylinderGeometry args={[0.15, 0.19, 0.08, 24]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------- lights -- */

/**
 * Three-point light kept from the stances reel (warm key, red rim, cold edge),
 * plus a real shadow-casting spot from the truss. `level` dims the house,
 * `spot` the truss, `red` lifts the red rim for the dramatic beats.
 */
export const Lights: React.FC<{ level: number; spot: number; red: number; target: [number, number] }> = ({
  level,
  spot,
  red,
  target,
}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(target[0], 0, target[1]);
  tgt.updateMatrixWorld();
  return (
    <>
      <ambientLight intensity={0.16 * level} color="#9AA0AC" />
      <hemisphereLight args={["#2A2D35", "#0D0D0E", 0.3 * level]} />
      <directionalLight position={[-3.5, 5.5, 4.5]} intensity={1.35 * level} color="#EFE9DF" />
      <directionalLight position={[3.4, 3.0, -4.6]} intensity={1.1 + 1.6 * red} color="#D8142C" />
      <directionalLight position={[-4.2, 2.6, -3.6]} intensity={1.45 * level} color="#B8C6E0" />
      <primitive object={tgt} />
      <spotLight
        position={[target[0] * 0.4, TRUSS_Y - 0.1, target[1] * 0.4 + 0.6]}
        target={tgt}
        angle={0.62}
        penumbra={0.75}
        decay={0}
        intensity={2.4 * spot}
        color="#F3EDE2"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={12}
      />
    </>
  );
};

/** a faint lit pool under the fighters */
export const Pool: React.FC<{ x: number; z: number; a: number; r?: number; color?: string }> = ({ x, z, a, r = 2.4, color = "#E9E2D6" }) =>
  a <= 0.01 ? null : (
    <mesh position={[x, 0.003, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[r * 2, r * 2]} />
      <meshBasicMaterial map={getPool()} color={color} transparent opacity={a} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );

/* ------------------------------------------------- the map floor (W8) -- */
// the stances reel's floor shader, with the map's world size as a prop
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

export const MapFloor: React.FC<{
  mapW: number;
  map: THREE.Texture;
  focus: [number, number];
  ring: number;
  grid: number;
  reveal?: number;
  mapMix?: number;
  ping?: number;
  pingA?: number;
  fadeFar?: number;
}> = ({ mapW, map, focus, ring, grid, reveal = 0, mapMix = 0, ping = 0, pingA = 0, fadeFar = 48 }) => {
  const u = useMemo(
    () => ({
      uMap: { value: map },
      uFocus: { value: new THREE.Vector2() },
      uReveal: { value: 0 },
      uMapW: { value: 42 },
      uMapH: { value: 42 },
      uRing: { value: 1 },
      uGrid: { value: 1 },
      uPing: { value: 0 },
      uPingA: { value: 0 },
      uMapMix: { value: 0 },
      uHalf: { value: 2.6 },
      uFadeFar: { value: 48 },
      uInk: { value: new THREE.Color("#0D0D0E") },
      uRed: { value: new THREE.Color("#C21026") },
      uSteel: { value: new THREE.Color("#8E9094") },
      uBone: { value: new THREE.Color("#E4E3DE") },
    }),
    [map],
  );
  // R3F copies `uniforms` into the material's own objects on mount, so writes to `u` after that
  // never reach the GPU: the floor froze at its first frame. Write into the live material too.
  const mat = useRef<THREE.ShaderMaterial>(null);
  for (const t of [u, mat.current?.uniforms as typeof u | undefined]) {
    if (!t) continue;
    t.uMapW.value = mapW;
    t.uMapH.value = mapW * (840 / 739);
    t.uFocus.value.set(focus[0], focus[1]);
    t.uRing.value = ring;
    t.uGrid.value = grid;
    t.uReveal.value = reveal;
    t.uMapMix.value = mapMix;
    t.uPing.value = ping;
    t.uPingA.value = pingA;
    t.uFadeFar.value = fadeFar;
  }
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[120, 120]} />
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={u} extensions={{ derivatives: true } as never} />
    </mesh>
  );
};

