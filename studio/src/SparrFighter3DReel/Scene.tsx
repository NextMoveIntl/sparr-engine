import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { interpolate, Easing } from "remotion";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { FPS, PINS, T } from "./config";

/* ------------------------------------------------------------ helpers -- */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Cinematic move: slow start, slow stop (a crane has mass). */
const inOut = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

/* -------------------------------------------------------------- camera -- */

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number; roll: number };

/**
 * One camera, three moves, all pure functions of the frame.
 *  1  low 3/4 push-in on the fighter (a slider, with a breath of hand sway)
 *  2  crane up and back while the lens tilts down — he shrinks to a figure
 *  3  keep rising to a near top-down so the floor reads as a map
 */
export const camAt = (f: number): Cam => {
  const sway = (k: number) => Math.sin(f * 0.045 * k) * 0.02 + Math.sin(f * 0.11 * k) * 0.006;

  // shot 1 — spherical orbit around his chest, pushing in
  const push = inOut(f, 0, T.hookEnd, 0, 1);
  const r1 = 5.0 - 1.5 * push;
  const az1 = (inOut(f, 0, T.hookEnd, 38, 22) * Math.PI) / 180;
  const y1 = 0.7 + 0.2 * push;
  const p1 = new THREE.Vector3(r1 * Math.sin(az1) + sway(1), y1, r1 * Math.cos(az1) + sway(1.3));
  const t1 = new THREE.Vector3(0, 1.12 + 0.06 * push, 0);

  // shot 2/3 — crane
  const k = inOut(f, T.hookEnd - 6, T.riseEnd + 120, 0, 1);
  const kEase = k * k * (3 - 2 * k);
  const h = 0.8 + 46 * kEase ** 1.6;
  const back = 2.8 + 30 * kEase;
  const az2 = ((22 - 22 * kEase) * Math.PI) / 180;
  const p2 = new THREE.Vector3(back * Math.sin(az2), h, back * Math.cos(az2));
  const t2 = new THREE.Vector3(0, (1.0 - 1.0 * kEase) , -0.6 * kEase);

  const mix = sstep(T.hookEnd - 6, T.hookEnd + 24, f);
  const pos = p1.clone().lerp(p2, mix);
  const target = t1.clone().lerp(t2, mix);
  const fov = 30 + 6 * mix;
  return { pos, target, fov, roll: 0 };
};

export const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const c = camAt(frame);
  camera.position.copy(c.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(c.target);
  camera.fov = c.fov;
  camera.updateProjectionMatrix();
  return null;
};

/* ---------------------------------------------------------------- floor -- */

const floorVert = /* glsl */ `
varying vec3 vW;
void main(){
  vec4 w = modelMatrix * vec4(position,1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const floorFrag = /* glsl */ `
precision highp float;
varying vec3 vW;
uniform sampler2D uMap;
uniform float uReveal;     // radius of the map disc, world units
uniform float uGrid;       // grid strength
uniform float uMapW;       // world width of the map photo
uniform float uMapH;
uniform float uPool;       // red pool of light under the fighter
uniform float uRing;       // 0..1 wavefront ring strength
uniform float uPing;       // radius of the travelling ring
uniform vec3 uInk;
uniform vec3 uRed;
uniform vec3 uSteel;
uniform float uFade;

float gridLine(vec2 p, float cell, float w){
  vec2 q = p / cell;
  vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
  return 1.0 - min(min(g.x, g.y) / w, 1.0);
}

void main(){
  vec2 p = vW.xz;
  float d = length(p);

  // grid: a 1m cell with a bolder 5m cell, fading into the dark
  float g = max(gridLine(p, 1.0, 1.1) * 0.35, gridLine(p, 5.0, 1.4) * 0.9);
  float gfade = 1.0 - smoothstep(5.0, 46.0, d);
  vec3 col = uInk;
  col = mix(col, uSteel * 0.55, g * uGrid * gfade);

  // the real map, revealed outward from his feet
  vec2 uv = vec2(p.x / uMapW + 0.5, 0.5 - p.y / uMapH);
  vec3 m = texture2D(uMap, uv).rgb;
  m = pow(m, vec3(0.62)) * 2.1;               // the photo is very dark: lift the streets
  float inside = 1.0;
  float edge = smoothstep(uReveal, uReveal - 3.0, d);
  float rim = 1.0 - smoothstep(18.0, 60.0, d);
  col = mix(col, m * rim * 0.95 + uInk * 0.4, edge * inside * uFade);

  // the red wavefront leaving his feet
  float ring = exp(-pow((d - uPing) / 0.55, 2.0)) * uRing;
  col += uRed * ring * 1.15;
  float ring2 = exp(-pow((d - uReveal) / 0.35, 2.0)) * step(0.5, uReveal) * 0.5 * uFade;
  col += uRed * ring2;

  // red pool of light on the floor around him
  float pool = exp(-d * d / 5.0) * uPool;
  col += uRed * 0.5 * pool;

  gl_FragColor = vec4(col, 1.0);
}`;

export const Floor: React.FC<{
  map: THREE.Texture;
  reveal: number;
  grid: number;
  pool: number;
  ring: number;
  ping: number;
  fade: number;
}> = ({ map, reveal, grid, pool, ring, ping, fade }) => {
  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uReveal: { value: 0 },
      uGrid: { value: 1 },
      uMapW: { value: 42 },
      uMapH: { value: 42 * (840 / 739) },
      uPool: { value: 1 },
      uRing: { value: 0 },
      uPing: { value: 0 },
      uFade: { value: 1 },
      uInk: { value: new THREE.Color("#0D0D0E") },
      uRed: { value: new THREE.Color("#C21026") },
      uSteel: { value: new THREE.Color("#8E9094") },
    }),
    [map],
  );
  uniforms.uReveal.value = reveal;
  uniforms.uGrid.value = grid;
  uniforms.uPool.value = pool;
  uniforms.uRing.value = ring;
  uniforms.uPing.value = ping;
  uniforms.uFade.value = fade;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[400, 400]} />
      <shaderMaterial vertexShader={floorVert} fragmentShader={floorFrag} uniforms={uniforms} />
    </mesh>
  );
};

/* -------------------------------------------------------------- fighter -- */

export type Seg = { clip: string; at: number; loop?: boolean; rate?: number };

export type Rig = { scene: THREE.Group; clips: Map<string, THREE.AnimationClip> };

const FADE = 4; // frames of crossfade between clips

/** Poses a cloned rig at a frame, deterministically: weights and times are set,
 *  the mixer is stepped by zero. No clock, so out-of-order renders match. */
const poseFighter = (
  mixer: THREE.AnimationMixer,
  actions: Map<string, THREE.AnimationAction>,
  clips: Map<string, THREE.AnimationClip>,
  segs: Seg[],
  frame: number,
) => {
  const weights = new Map<string, { w: number; t: number }>();
  segs.forEach((s, i) => {
    const clip = clips.get(s.clip)!;
    const rate = s.rate ?? 1;
    const durF = (clip.duration / rate) * FPS;
    const next = segs[i + 1];
    const endF = next ? next.at + FADE : s.at + durF; // overlap with the next
    const local = frame - s.at;
    if (local < 0 && i > 0) return;
    if (!s.loop && frame > endF && next) return;
    const tin = i === 0 ? 1 : sstep(0, FADE, local);
    const tout = next ? 1 - sstep(next.at, next.at + FADE, frame) : 1;
    const w = tin * tout;
    if (w <= 0.0001) return;
    let t = (Math.max(0, local) / FPS) * rate;
    t = s.loop ? t % clip.duration : Math.min(t, clip.duration - 0.001);
    const prev = weights.get(s.clip);
    weights.set(s.clip, prev && prev.w > w ? prev : { w, t });
  });
  let sum = 0;
  weights.forEach((v) => (sum += v.w));
  actions.forEach((a, name) => {
    const v = weights.get(name);
    if (v && sum > 0) {
      a.enabled = true;
      a.paused = false;
      a.setEffectiveWeight(v.w / sum);
      a.time = v.t;
    } else {
      a.setEffectiveWeight(0);
    }
  });
  mixer.update(0);
};

const BLACK = new THREE.MeshStandardMaterial({
  color: new THREE.Color("#09090A"),
  roughness: 0.42,
  metalness: 0.15,
});

export const Fighter: React.FC<{
  rig: Rig;
  segs: Seg[];
  frame: number;
  position?: [number, number, number];
  yaw?: number;
  scale?: number;
  opacity?: number;
}> = ({ rig, segs, frame, position = [0, 0, 0], yaw = 0, scale = 1, opacity = 1 }) => {
  const inst = useMemo(() => {
    const obj = cloneSkinned(rig.scene) as THREE.Group;
    obj.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh) {
        m.material = BLACK;
        m.frustumCulled = false;
      }
    });
    const mixer = new THREE.AnimationMixer(obj);
    const actions = new Map<string, THREE.AnimationAction>();
    rig.clips.forEach((clip, name) => {
      const a = mixer.clipAction(clip);
      a.play();
      a.setEffectiveWeight(0);
      actions.set(name, a);
    });
    return { obj, mixer, actions };
  }, [rig]);
  poseFighter(inst.mixer, inst.actions, rig.clips, segs, frame);
  inst.obj.visible = opacity > 0.01;
  return <primitive object={inst.obj} position={position} rotation={[0, yaw, 0]} scale={scale} />;
};

/** Shadowboxing: guard, then jab-cross pairs with a breath between. */
export const BOX: Seg[] = (() => {
  const s: Seg[] = [{ clip: "Punch_Enter", at: 0 }];
  let at = 20;
  for (let i = 0; i < 12; i++) {
    s.push({ clip: "Punch_Jab", at });
    at += 20;
    s.push({ clip: "Punch_Cross", at });
    at += 24;
    if (i % 2 === 1) {
      s.push({ clip: "Punch_Enter", at });
      at += 14;
    }
  }
  return s;
})();

export const offsetSegs = (segs: Seg[], by: number): Seg[] => segs.map((s) => ({ ...s, at: s.at - by }));

/* ------------------------------------------------------------- pin beam -- */

export const Pin: React.FC<{ rig: Rig; frame: number; pin: (typeof PINS)[number] }> = ({ rig, frame, pin }) => {
  const k = sstep(pin.at, pin.at + 10, frame);
  const pop = 1 + 0.35 * Math.exp(-Math.max(0, frame - pin.at) / 5) * (frame >= pin.at ? 1 : 0);
  const pulse = 0.5 + 0.5 * Math.sin((frame - pin.at) * 0.11);
  const ringR = 2.3 * k * pop;
  const segs = useMemo(() => offsetSegs(BOX, pin.seed * 13), [pin.seed]);
  return (
    <group position={[pin.x, 0.03, pin.z]}>
      {/* ground ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} visible={k > 0.01}>
        <ringGeometry args={[Math.max(0.01, ringR - 0.22), Math.max(0.02, ringR), 56]} />
        <meshBasicMaterial color="#E0172F" fog={false} toneMapped={false} transparent opacity={k} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} visible={k > 0.01}>
        <circleGeometry args={[ringR, 56]} />
        <meshBasicMaterial color="#C21026" fog={false} toneMapped={false} transparent opacity={0.4 * k + 0.15 * pulse * k} />
      </mesh>
      {/* light column */}
      <mesh position={[0, 4.4, 0]} visible={false}>
        <cylinderGeometry args={[0.14, 0.14, 8.8 * k, 10, 1, true]} />
        <meshBasicMaterial color="#E63A4F" transparent opacity={0.55 * k} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
      <Fighter rig={rig} segs={segs} frame={frame} yaw={pin.yaw} scale={3.2 * k} opacity={k} />
    </group>
  );
};

/* ---------------------------------------------------------------- lights -- */

export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.1} color="#9BA0AA" />
    {/* the red rim: behind and to his right, hot */}
    <directionalLight position={[3.2, 3.2, -4.5]} intensity={9} color="#E0172F" />
    {/* a cold second rim, much weaker, opposite side — keeps the left edge alive */}
    <directionalLight position={[-4, 2.4, -3.5]} intensity={2.6} color="#B8C6E0" />
    {/* a whisper of front fill so the form doesn't vanish between the rims */}
    <directionalLight position={[1.5, 2, 5]} intensity={0.55} color="#E4E3DE" />
    <pointLight position={[0, 0.25, 0]} intensity={1.6} distance={5} color="#C21026" />
  </>
);
