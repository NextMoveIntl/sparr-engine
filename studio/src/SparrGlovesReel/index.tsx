/**
 * SparrGlovesReel — «ثلاث معلومات عن كفوف الملاكمة», built 2026-10-14.
 *
 * One glove, one dark studio, real physics where the script makes a claim:
 *   ١ the ounce is weight → the glove drops onto a scale (g = 32 u/s², restitution 0.22), X-ray shows the padding grow
 *   ٢ bag ≠ sparring     → a damped-pendulum heavy bag; a slow-mo sparring hit; force-vs-time curves
 *   ٣ not armour         → a chrome shell shatters (ballistic shards that land on the floor); the lens takes a punch
 * The glove is J-Toastie's "Boxing Glove" (poly.pizza, CC-BY 3.0), loop-subdivided ×2 and Taubin-smoothed.
 */
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { Dust, Glow } from "../SparrStancesReel/Stage";
import { CHUNKS, FACTS, type Chunk } from "./captions";
import {
  BAG,
  BAG_HITS,
  END,
  FLOOR,
  G,
  HOOK_HIT,
  S,
  TAIL,
  bagAngle,
  bagSurfaceX,
  camAt,
  clamp01,
  dropY,
  foamOf,
  gramsOf,
  hookClock,
  landT,
  lerp,
  lerp3,
  ozAt,
  OZ_STEPS,
  rnd,
  shakeAt,
  spring,
  ss,
  sss,
  whipAt,
  win,
  type Cam,
  type V3,
} from "./timeline";

export { DURATION } from "./timeline";

/* ---------------------------------------------------------------- assets -- */

type Assets = { shell: THREE.BufferGeometry; cuff: THREE.BufferGeometry; armor: THREE.BufferGeometry };

const geoOf = (root: THREE.Object3D, name: string) => {
  let g: THREE.BufferGeometry | null = null;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && (o.name.includes(name) || o.parent?.name.includes(name))) g = m.geometry as THREE.BufferGeometry;
  });
  if (!g) throw new Error(`no mesh ${name}`);
  return g as THREE.BufferGeometry;
};

const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("glove assets"));
  useEffect(() => {
    const l = new GLTFLoader();
    Promise.all([l.loadAsync(staticFile("reel-gloves/glove.glb")), l.loadAsync(staticFile("reel-gloves/armor.glb"))])
      .then(([g, a]) => {
        const shell = geoOf(g.scene, "shell");
        const cuff = geoOf(g.scene, "cuff");
        shell.computeVertexNormals();
        cuff.computeVertexNormals();
        // the armour is the original low-poly hull, one shard per face
        const parts = [geoOf(a.scene, "shell"), geoOf(a.scene, "cuff")].map((x) => x.toNonIndexed());
        const n = parts.reduce((s, p) => s + p.getAttribute("position").count, 0);
        const arr = new Float32Array(n * 3);
        let o = 0;
        parts.forEach((p) => {
          arr.set(p.getAttribute("position").array as Float32Array, o);
          o += p.getAttribute("position").count * 3;
        });
        const armor = new THREE.BufferGeometry();
        armor.setAttribute("position", new THREE.BufferAttribute(arr, 3));
        setState({ shell, cuff, armor });
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return state;
};

/* ------------------------------------------------------------- helpers -- */

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const qE = (x: number, y: number, z: number, order: THREE.EulerOrder = "XYZ") =>
  new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, order));
const slerp = (a: THREE.Quaternion, b: THREE.Quaternion, k: number) => a.clone().slerp(b, clamp01(k));

const HALF_PI = Math.PI / 2;
/** upright, back of the hand to the lens, turned a little */
const hero = (yaw = 0, mirror = false, tilt = 0.06) =>
  mirror ? qE(tilt, -(HALF_PI - 0.38) + yaw, -0.1, "XYZ") : qE(tilt, HALF_PI - 0.38 + yaw, 0.1, "XYZ");
/** knuckles to the lens, palm down */
const atLens = (roll = 0) => qE(HALF_PI, 0, -HALF_PI + roll, "ZYX");
/** knuckles along +x, palm down */
const alongX = () => qE(0, 0, -HALF_PI, "XYZ");

const projector = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.05, 200);
  c.position.copy(cam.pos);
  c.lookAt(cam.target);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return (p: V3): [number, number] => {
    const v = new THREE.Vector3(...p).project(c);
    return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920];
  };
};

const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);

/* ------------------------------------------------------------ 3D parts -- */

const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(cam.target);
  camera.fov = cam.fov;
  camera.near = 0.05;
  camera.far = 200;
  camera.updateProjectionMatrix();
  return null;
};

/** a studio reflection map, so the clearcoat and the chrome have something to show */
const Env: React.FC<{ k: number }> = ({ k }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  scene.environment = tex;
  (scene as unknown as { environmentIntensity: number }).environmentIntensity = k;
  return null;
};

const Lights: React.FC<{ lv: number; rim: number }> = ({ lv, rim }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(0, 0, 0);
  tgt.updateMatrixWorld();
  return (
    <>
      <ambientLight intensity={0.12 * lv} color="#9AA0AC" />
      <hemisphereLight args={["#30333B", "#0D0D0E", 0.35 * lv]} />
      <primitive object={tgt} />
      <spotLight
        position={[1.6, 4.6, 2.6]}
        target={tgt}
        angle={0.5}
        penumbra={0.85}
        decay={0}
        intensity={3.1 * lv}
        color="#F4EEE4"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0003}
        shadow-normalBias={0.015}
        shadow-camera-near={1}
        shadow-camera-far={14}
      />
      {/* cool rim from behind-left, a warm red kiss from behind-right */}
      <directionalLight position={[-3, 2.4, -3.2]} intensity={2.2 * rim} color="#C9D6EC" />
      <directionalLight position={[3.2, 1.2, -2.8]} intensity={1.3 * rim} color="#E0283E" />
      <directionalLight position={[0.4, 0.6, 4]} intensity={0.35 * lv} color="#EDE7DC" />
    </>
  );
};

const ShadowFloor: React.FC<{ a?: number }> = ({ a = 0.6 }) => (
  <mesh position={[0, FLOOR, 0]} rotation={[-HALF_PI, 0, 0]} receiveShadow>
    <planeGeometry args={[40, 40]} />
    <shadowMaterial transparent opacity={a} />
  </mesh>
);

const FRESNEL_V = `
varying vec3 vN; varying vec3 vV;
void main(){
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const FRESNEL_F = `
uniform vec3 color; uniform float opacity;
varying vec3 vN; varying vec3 vV;
void main(){
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.4);
  gl_FragColor = vec4(color * (0.25 + 1.6 * f), (0.05 + 0.95 * f) * opacity);
}`;

export type GloveDraw = {
  key: string;
  pos: V3;
  q: THREE.Quaternion;
  scale?: number;
  /** squash along the knuckle axis (local y), volume kept */
  sq?: number;
  black?: boolean;
  xray?: number;
  foam?: number;
  glow?: number;
  mirror?: boolean;
  vis?: number;
};

const FOAM_C = new THREE.Vector3(0.015, 0.06, 0);

const Glove: React.FC<{ a: Assets; d: GloveDraw }> = ({ a, d }) => {
  const m = useMemo(
    () => ({
      solid: new THREE.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.35, sheenRoughness: 0.6 }),
      cuff: new THREE.MeshPhysicalMaterial({ color: "#141416", roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
      xr: new THREE.ShaderMaterial({
        vertexShader: FRESNEL_V,
        fragmentShader: FRESNEL_F,
        uniforms: { color: { value: new THREE.Color("#FF3B52") }, opacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
      foam: new THREE.MeshStandardMaterial({ color: "#E9D7A8", roughness: 0.95, emissive: new THREE.Color("#FF7A2E"), transparent: true }),
    }),
    [],
  );
  const xray = d.xray ?? 0;
  const vis = d.vis ?? 1;
  if (vis <= 0.001) return null;
  m.solid.color.set(d.black ? "#18181B" : "#B10F20");
  m.solid.sheenColor.set(d.black ? "#55585F" : "#FF6A7A");
  m.solid.roughness = d.black ? 0.5 : 0.38;
  const solidA = (1 - 0.88 * xray) * vis;
  m.solid.transparent = solidA < 0.999;
  m.solid.opacity = solidA;
  m.solid.depthWrite = solidA > 0.6;
  m.cuff.transparent = solidA < 0.999;
  m.cuff.opacity = solidA;
  m.cuff.depthWrite = solidA > 0.6;
  m.xr.uniforms.opacity.value = xray * vis;
  (m.xr.uniforms.color.value as THREE.Color).set(d.black ? "#C9D6EC" : "#FF3B52");
  m.foam.opacity = xray * 0.92 * vis;
  m.foam.emissiveIntensity = 0.05 + (d.glow ?? 0) * 0.9;
  const sq = d.sq ?? 0;
  const k = d.scale ?? 1;
  const f = d.foam ?? 0.7;
  return (
    <group position={d.pos} quaternion={d.q} scale={[k * (d.mirror ? -1 : 1), k, k]}>
      <group scale={[1 + sq * 0.5, 1 - sq, 1 + sq * 0.5]}>
        <mesh geometry={a.shell} material={m.solid} castShadow={solidA > 0.5} />
        <mesh geometry={a.cuff} material={m.cuff} castShadow={solidA > 0.5} />
        {xray > 0.01 ? (
          <>
            <mesh geometry={a.shell} material={m.xr} renderOrder={3} />
            <group position={FOAM_C.toArray()} scale={[f, f * 0.94, f]}>
              <mesh geometry={a.shell} material={m.foam} position={FOAM_C.clone().negate().toArray()} renderOrder={2} />
            </group>
          </>
        ) : null}
      </group>
    </group>
  );
};

/** the chrome hull, one shard per face: ballistic after the break, landing on the floor */
const Shards: React.FC<{ a: Assets; t: number; pos: V3; q: THREE.Quaternion; vis: number }> = ({ a, t, pos, q: qg, vis }) => {
  const data = useMemo(() => {
    const src = a.armor.getAttribute("position").array as Float32Array;
    const n = src.length / 9;
    const geo = new THREE.BufferGeometry();
    const out = new Float32Array(src.length);
    geo.setAttribute("position", new THREE.BufferAttribute(out, 3));
    const tri = Array.from({ length: n }, (_, i) => {
      const p = [0, 1, 2].map((k) => new THREE.Vector3(src[i * 9 + k * 3], src[i * 9 + k * 3 + 1], src[i * 9 + k * 3 + 2]));
      const c = p[0].clone().add(p[1]).add(p[2]).multiplyScalar(1 / 3);
      const nrm = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
      const out2 = c.clone().setY(0).normalize();
      const v = nrm.clone().multiplyScalar(1.4 + 2.4 * rnd(i, 1)).add(out2.multiplyScalar(0.6)).add(new THREE.Vector3(0, 0.6 + 1.6 * rnd(i, 2), 0.5 * rnd(i, 5)));
      const axis = new THREE.Vector3(rnd(i, 3) - 0.5, rnd(i, 4) - 0.5, rnd(i, 6) - 0.5).normalize();
      return { p: p.map((x) => x.sub(c)), c, v, axis, w: 6 + 14 * rnd(i, 7) };
    });
    const mat = new THREE.MeshStandardMaterial({ color: "#D6DAE0", metalness: 1, roughness: 0.16, flatShading: true, side: THREE.DoubleSide, transparent: true });
    return { geo, out, tri, mat };
  }, [a]);
  const tau = t - S.SHATTER;
  // the first half second in slow motion, then real time
  const te = tau <= 0 ? 0 : tau < 0.45 ? tau * 0.3 : 0.135 + (tau - 0.45);
  const floorY = FLOOR - pos[1] + 0.012;
  const q = new THREE.Quaternion();
  const tmp = new THREE.Vector3();
  const c0 = new THREE.Vector3();
  const v0 = new THREE.Vector3();
  data.tri.forEach((s0, i) => {
    // the hull sits exactly on the glove, so physics runs in world axes after the glove's turn
    c0.copy(s0.c).applyQuaternion(qg);
    v0.copy(s0.v).applyQuaternion(qg);
    const s = { c: c0, v: v0, axis: s0.axis, w: s0.w };
    let cx = s.c.x;
    let cy = s.c.y;
    let cz = s.c.z;
    let ang = 0;
    if (te > 0) {
      // y(t) = c + v t − ½ g t², until it meets the floor
      const A = 0.5 * G;
      const disc = s.v.y * s.v.y + 4 * A * (s.c.y - floorY);
      const tl = (s.v.y + Math.sqrt(Math.max(0, disc))) / (2 * A);
      if (te < tl) {
        cx += s.v.x * te;
        cz += s.v.z * te;
        cy += s.v.y * te - A * te * te;
        ang = s.w * te;
      } else {
        const slide = (1 - Math.exp(-5 * (te - tl))) / 5;
        cx += s.v.x * (tl + slide * 0.5);
        cz += s.v.z * (tl + slide * 0.5);
        cy = floorY;
        ang = s.w * tl;
      }
    }
    q.setFromAxisAngle(s.axis, ang);
    for (let k = 0; k < 3; k++) {
      tmp.copy(s0.p[k]).applyQuaternion(qg).applyQuaternion(q);
      data.out[i * 9 + k * 3] = cx + tmp.x;
      data.out[i * 9 + k * 3 + 1] = cy + tmp.y;
      data.out[i * 9 + k * 3 + 2] = cz + tmp.z;
    }
  });
  (data.geo.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  data.geo.computeBoundingSphere();
  data.mat.opacity = vis;
  if (vis <= 0.01) return null;
  return (
    <group position={pos}>
      <mesh geometry={data.geo} material={data.mat} castShadow />
    </group>
  );
};

/** a digital platform scale */
const Scale3D: React.FC<{ y: number; dip: number; k: number }> = ({ y, dip, k }) =>
  k <= 0.01 ? null : (
    <group position={[0, FLOOR + y, 0]} scale={[k, k, k]}>
      <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 0.09, 0.95]} />
        <meshPhysicalMaterial color="#1E1F22" roughness={0.45} metalness={0.3} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, 0.112 - dip, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.12, 0.035, 0.84]} />
        <meshPhysicalMaterial color="#9CA1A8" roughness={0.22} metalness={0.9} />
      </mesh>
      {/* the read-out window */}
      <mesh position={[0, 0.045, 0.476]}>
        <planeGeometry args={[0.46, 0.06]} />
        <meshBasicMaterial color="#060607" />
      </mesh>
    </group>
  );

const Rope: React.FC<{ a: V3; b: V3; r?: number; color?: string }> = ({ a, b, r = 0.008, color = "#2A2B2E" }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={mid.toArray()} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 6]} />
      <meshStandardMaterial color={color} roughness={0.7} metalness={0.4} />
    </mesh>
  );
};

/** the heavy bag on its chain: a pendulum about the ceiling hook */
const Bag3D: React.FC<{ t: number; lift: number }> = ({ t, lift }) => {
  const th = bagAngle(t);
  // the last hit dents the near face for a tenth of a second
  let dent = 0;
  for (const h of BAG_HITS) if (t >= h && t < h + 0.25) dent = Math.max(dent, Math.exp(-(t - h) * 18) * Math.sin(Math.min(Math.PI, (t - h) * 40) + 0.3));
  return (
    <group position={[BAG.x, BAG.pivotY + lift, 0]} rotation={[0, 0, th]}>
      <Rope a={[0, 0.2, 0]} b={[0, -0.95, 0]} r={0.012} color="#6B6E74" />
      {[0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        return <Rope key={i} a={[0, -0.95, 0]} b={[Math.cos(a) * BAG.r * 0.86, -BAG.L + BAG.half + BAG.r * 0.7, Math.sin(a) * BAG.r * 0.86]} r={0.007} color="#5A5D63" />;
      })}
      <group position={[0, -BAG.L, 0]} scale={[1 - dent * 0.07, 1, 1 + dent * 0.035]}>
        <mesh castShadow receiveShadow>
          <capsuleGeometry args={[BAG.r, BAG.half * 2, 10, 32]} />
          <meshPhysicalMaterial color="#141416" roughness={0.42} clearcoat={0.5} clearcoatRoughness={0.35} sheen={0.3} sheenColor="#5B5E66" />
        </mesh>
        {/* one band of red, the only red in the frame besides the words */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[BAG.r + 0.004, BAG.r + 0.004, 0.06, 40, 1, true]} />
          <meshStandardMaterial color="#B10F20" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

/** dust off the bag at each contact */
const BagDust: React.FC<{ t: number }> = ({ t }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(BAG_HITS.length * 40 * 3), 3));
    return g;
  }, []);
  const p = geo.getAttribute("position") as THREE.BufferAttribute;
  let alpha = 0;
  BAG_HITS.forEach((h, j) => {
    const tau = t - h;
    const cx = bagSurfaceX(h);
    for (let i = 0; i < 40; i++) {
      const n = j * 40 + i;
      if (tau < 0 || tau > 0.9) {
        p.setXYZ(n, 0, -50, 0);
        continue;
      }
      const vx = -(0.4 + 1.2 * rnd(n, 1));
      const vy = (rnd(n, 2) - 0.3) * 1.6;
      const vz = (rnd(n, 3) - 0.5) * 1.8;
      const d = (1 - Math.exp(-4 * tau)) / 4;
      p.setXYZ(n, cx + vx * d, 0.45 + vy * d - 0.6 * tau * tau, vz * d);
    }
    if (tau >= 0 && tau < 0.9) alpha = Math.max(alpha, 1 - tau / 0.9);
  });
  p.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial color="#E4E3DE" size={0.016} transparent opacity={0.55 * alpha} depthWrite={false} sizeAttenuation />
    </points>
  );
};

/** flat rings in a plane facing the lens */
const Ripple: React.FC<{ p: V3; r: number; a: number; w?: number; color?: string }> = ({ p, r, a, w = 0.025, color = "#FF3B52" }) =>
  a <= 0.01 ? null : (
    <mesh position={p}>
      <ringGeometry args={[Math.max(0.001, r - w), r, 72]} />
      <meshBasicMaterial color={color} transparent opacity={a} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );

/** the three things that actually protect: an orbit ring in three arcs */
const RING_R = 0.64;
const RING_TILT = 1.18;
const SEG = (Math.PI * 2) / 3;
const GAP = 0.16;
export const RING_LIT = [41.44, 42.38, 43.6];
export const RING_LABELS = ["التقنية", "الكف المناسب", "التحكم بالقوة"];
const ringSpin = (t: number) => (t - S.RING) * 0.35 + ss(45.18, 45.9, t) * Math.PI * 0.6;
const ringPoint = (t: number, ang: number, r = RING_R): V3 => {
  const p = new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r, 0);
  p.applyEuler(new THREE.Euler(RING_TILT, 0, 0));
  return [p.x, p.y - 0.02, p.z];
};
const Ring3D: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const spin = ringSpin(t);
  const done = ss(45.18, 45.4, t);
  if (a <= 0.01) return null;
  return (
    <group rotation={[RING_TILT, 0, 0]} position={[0, -0.02, 0]}>
      {[0, 1, 2].map((i) => {
        const fill = ss(RING_LIT[i], RING_LIT[i] + 0.45, t);
        const start = spin + i * SEG + GAP / 2;
        const len = SEG - GAP;
        return (
          <group key={i} rotation={[0, 0, start]}>
            <mesh>
              <torusGeometry args={[RING_R, 0.007, 6, 80, len]} />
              <meshBasicMaterial color="#8E9094" transparent opacity={0.35 * a} />
            </mesh>
            {fill > 0.01 ? (
              <mesh>
                <torusGeometry args={[RING_R, 0.016 + 0.008 * done, 8, 96, len * fill]} />
                <meshBasicMaterial color={done > 0.5 ? "#FF4A5E" : "#E0172F"} transparent opacity={a} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

/* --------------------------------------------------------- the scenes -- */

type Frame = {
  gloves: GloveDraw[];
  shards?: { pos: V3; q: THREE.Quaternion; vis: number };
  scale?: { y: number; dip: number; k: number };
  bag?: { lift: number };
  ripples: { p: V3; r: number; a: number; w?: number; color?: string }[];
  glows: { p: V3; size: number; alpha: number; color?: string }[];
  ring?: number;
  ropes: { a: V3; b: V3 }[];
  lv: number;
  rim: number;
};

const bob = (t: number, k = 0) => 0.025 * Math.sin(t * 1.4 + k);

const sceneAt = (t: number): Frame => {
  const f: Frame = { gloves: [], ripples: [], glows: [], ropes: [], lv: 1, rim: 1 };
  const h = hookClock(t);

  /* ---- HOOK: a glove punches the lens, then the pair */
  if (h < S.F1) {
    let pos: V3;
    let q: THREE.Quaternion;
    if (h < HOOK_HIT) {
      const u = clamp01((h + TAIL) / (TAIL + HOOK_HIT));
      const e = Math.pow(u, 2.3);
      pos = [lerp(0.7, 0.04, e), lerp(0.4, 0.02, e), lerp(-15, 2.05, e)];
      q = atLens((1 - u) * 1.4);
      f.lv = 0.75 + 0.25 * u;
    } else {
      const k = sss(HOOK_HIT + 0.05, 0.95, h);
      const x = spring(h, 0.84, 0, 0.31, 1.3, 0.42);
      pos = [lerp(0.04, x, k), lerp(0.02, bob(h), k), lerp(2.05, 0, sss(HOOK_HIT, 0.75, h))];
      q = slerp(atLens(0), hero(0.25 * Math.sin(h * 0.6)), k);
    }
    f.gloves.push({ key: "R", pos, q });
    if (h >= 0.84) {
      const x = spring(h, 0.84, -2.6, -0.31, 1.3, 0.42);
      f.gloves.push({ key: "L", pos: [x, bob(h, 2), 0], q: hero(-0.25 * Math.sin(h * 0.6), true), mirror: true });
    }
    const flash = clamp01(1 - Math.abs(h - HOOK_HIT) / 0.1);
    if (flash > 0) f.glows.push({ p: [0.04, 0.02, 2.5], size: 1.5 * flash, alpha: 0.7 * flash, color: "#FFE2E6" });
    return f;
  }

  /* ---- ١: the ounce is a weight */
  if (t < S.F2) {
    const xray = ss(S.XRAY, S.XRAY + 0.35, t) * (1 - ss(15.3, 15.7, t));
    const spin = spring(t, S.F1, -2.4, 0, 1.2, 0.38) + 0.06 * (t - S.F1);
    const yHold = lerp(0.12, 0.45, sss(8.0, S.DROP, t));
    const restY = FLOOR + 0.13 + 0.5;
    let y = t < S.DROP ? yHold + bob(t) * (1 - sss(8.0, S.DROP, t)) : dropY(t, S.DROP, 0.45, restY);
    const land = landT(S.DROP, 0.45, restY);
    // the landing squashes the leather for a few frames
    const sqLand = t > land ? 0.09 * Math.exp(-(t - land) * 14) * Math.cos((t - land) * 30) : 0;
    // foam grows with every step of «كل ما زاد الوزن»
    let foam = foamOf(8);
    for (let i = 1; i < OZ_STEPS.length; i++) foam += (foamOf(OZ_STEPS[i][1]) - foamOf(OZ_STEPS[i - 1][1])) * sss(OZ_STEPS[i][0], OZ_STEPS[i][0] + 0.28, t);
    const glow = win(t, 12.2, 12.4, 12.9, 13.4);
    const scaleK = t < S.SCALE ? 0 : t < S.PAIR ? spring(t, S.SCALE - 0.1, 0, 1, 2.4, 0.5) : 1 - sss(S.PAIR, S.PAIR + 0.35, t);
    if (scaleK > 0.01) {
      const dip = t > land ? 0.012 * Math.exp(-(t - land) * 8) * Math.abs(Math.cos((t - land) * 25)) + 0.004 : 0;
      f.scale = { y: 0, dip, k: scaleK };
    }
    if (t < S.PAIR) {
      f.gloves.push({ key: "R", pos: [0, y, 0], q: hero(spin), sq: sqLand, xray, foam, glow });
    } else {
      // two gloves, 12 oz and 16 oz, the same outside
      y = lerp(restY, 0.02 + bob(t), sss(S.PAIR, S.PAIR + 0.5, t));
      const xR = lerp(0, 0.36, sss(S.PAIR, S.PAIR + 0.55, t));
      const xL = spring(t, S.PAIR, 0, -0.36, 1.5, 0.5);
      f.gloves.push({ key: "R", pos: [xR, y, 0], q: hero(0.15), xray, foam: foamOf(16), glow: 0 });
      f.gloves.push({ key: "L", pos: [xL, y, 0], q: hero(-0.15, true), mirror: true, xray, foam: foamOf(12), vis: ss(S.PAIR, S.PAIR + 0.12, t) });
    }
    return f;
  }

  /* ---- ٢: bag gloves vs sparring gloves */
  if (t < S.BAG) {
    const sp = 0.05 * (t - S.F2);
    f.gloves.push({ key: "L", pos: [spring(t, S.F2, -1.6, -0.38, 1.4, 0.45), bob(t), 0], q: hero(-0.2 - sp, true), mirror: true, black: true, scale: 0.92 });
    f.gloves.push({ key: "R", pos: [spring(t, S.F2 + 0.06, 1.6, 0.4, 1.4, 0.45), bob(t, 1.7), 0], q: hero(0.2 + sp), scale: 1.07 });
    return f;
  }
  if (t < S.SPAR) {
    // the heavy bag: four contacts on the words
    const lift = spring(t, S.BAG - 0.05, 3.2, 0, 1.6, 0.42) + ss(22.3, 22.7, t) * 4;
    f.bag = { lift };
    const guard = -0.92;
    let x = guard;
    let sq = 0;
    for (const hh of BAG_HITS) {
      const contact = bagSurfaceX(hh) - 0.48;
      if (t >= hh - 0.12 && t < hh) x = lerp(guard, contact, Math.pow((t - (hh - 0.12)) / 0.12, 1.8));
      else if (t >= hh && t < hh + 0.26) {
        const u = (t - hh) / 0.26;
        x = lerp(contact, guard, 1 - Math.pow(1 - u, 2.2));
        sq = 0.12 * Math.exp(-(t - hh) * 22);
      }
    }
    f.gloves.push({ key: "B", pos: [x, 0.45 + bob(t) * 0.5, 0.02], q: alongX(), black: true, sq, scale: 0.95 });
    return f;
  }
  if (t < S.MATRIX) {
    // the sparring glove, slow motion into a soft target
    const hit = S.SPAR_HIT;
    const z = t < hit ? lerp(-1.5, 0.56, Math.pow(sss(22.75, hit, t), 1.25)) : lerp(0.56, 0.42, ss(hit, hit + 0.6, t));
    const sq = t >= hit ? 0.2 * Math.sin(Math.min(Math.PI, ((t - hit) / 0.75) * Math.PI)) * Math.exp(-(t - hit) * 0.8) : 0;
    const xray = ss(23.6, 23.95, t) * (1 - ss(27.7, 28.05, t));
    const toHero = sss(S.GRAPH, S.GRAPH + 0.7, t);
    const pos: V3 = lerp3([0.02, 0.12, z], [0, 0.3 + bob(t), 0], toHero);
    const q = slerp(atLens(0.1), hero(0.12 * (t - S.GRAPH)), toHero);
    f.gloves.push({ key: "R", pos, q, sq: sq * (1 - toHero), xray, foam: foamOf(16), glow: win(t, hit, hit + 0.1, hit + 0.6, hit + 1.2), scale: lerp(1.05, 0.6, toHero) });
    for (let k = 0; k < 3; k++) {
      const tau = (t - hit - k * 0.12) / 0.9;
      if (tau > 0 && tau < 1) f.ripples.push({ p: [0.02, 0.12, 1.05], r: 0.12 + tau * 1.1, a: (1 - tau) * 0.75 * (1 - toHero) });
    }
    return f;
  }
  if (t < S.F3) {
    const sp = 0.04 * (t - S.MATRIX);
    f.gloves.push({ key: "L", pos: [spring(t, S.MATRIX, -1.4, -0.3, 1.5, 0.45), 0.3 + bob(t), 0], q: hero(-0.2 - sp, true), mirror: true, black: true, scale: 0.56 });
    f.gloves.push({ key: "R", pos: [spring(t, S.MATRIX + 0.05, 1.4, 0.31, 1.5, 0.45), 0.3 + bob(t, 1.7), 0], q: hero(0.2 + sp), scale: 0.62 });
    return f;
  }

  /* ---- ٣: not armour */
  if (t < S.PUNCH) {
    f.lv = 0.08 + 0.92 * ss(31.45, 32.5, t);
    f.rim = 0.2 + 0.8 * ss(31.3, 32.2, t);
    const tf = Math.min(t, S.SHATTER);
    const pos: V3 = [0, 0.05 + bob(tf), 0];
    f.gloves.push({ key: "R", pos, q: hero(0.07 * (tf - S.F3)) });
    f.shards = { pos, q: hero(0.07 * (tf - S.F3)), vis: 1 - ss(35.3, 35.85, t) };
    const fl = win(t, S.SHATTER - 0.02, S.SHATTER + 0.02, S.SHATTER + 0.05, S.SHATTER + 0.4);
    if (fl > 0) f.glows.push({ p: [0, 0.1, 0.3], size: 2.6 * fl, alpha: fl, color: "#FFFFFF" });
    return f;
  }
  if (t < S.ABSORB) {
    // the lens is the person in front
    const back = sss(S.PUNCH, 36.55, t);
    const fwd = Math.pow(clamp01((t - 36.74) / (S.PUNCH_HIT - 36.74)), 2.2);
    const rec = sss(S.PUNCH_HIT + 0.05, 37.7, t);
    let pos: V3 = lerp3([0, 0.05, 0], [-0.06, 0.08, -1.25], back);
    pos = lerp3(pos, [0.02, 0.04, 2.25], fwd);
    pos = lerp3(pos, [0, 0.05 + bob(t), 0], rec);
    let q = slerp(hero(0.07 * (S.SHATTER - S.F3)), atLens(0.2), back);
    q = slerp(q, hero(0.1), rec);
    f.gloves.push({ key: "R", pos, q });
    return f;
  }
  if (t < S.RING) {
    const xray = ss(37.95, 38.3, t) * (1 - ss(40.85, 41.2, t));
    const glow = Math.max(win(t, 38.75, 38.95, 39.3, 39.6), win(t, 39.5, 39.7, 40.2, 40.7) * 0.9);
    f.gloves.push({ key: "R", pos: [0, 0.03 + bob(t), 0], q: hero(0.1 + 0.08 * (t - S.ABSORB)), xray, foam: foamOf(16), glow });
    // three blows arrive, each one smaller once the padding takes it
    [39.44, 39.98, 40.36].forEach((tb, k) => {
      const tau = (t - (tb - 0.45)) / 0.55;
      if (tau > 0 && tau < 1) f.ripples.push({ p: [0, 0.05, 0.2], r: lerp(1.5, 0.42, Math.pow(tau, 1.3)), a: Math.sin(tau * Math.PI) * (0.85 - k * 0.22), w: 0.035 });
    });
    return f;
  }
  if (t < S.CLOSE) {
    const xray = 1 - ss(40.85, 41.2, t);
    const done = win(t, 45.18, 45.3, 45.9, 46.3);
    f.gloves.push({ key: "R", pos: [0, 0.03 + bob(t), 0], q: hero(0.25 + 0.1 * (t - S.RING)), xray: xray * (t < 41.2 ? 1 : 0), foam: foamOf(16) });
    f.ring = ss(S.RING, S.RING + 0.4, t) * (1 - ss(46.1, 46.35, t));
    if (done > 0) f.glows.push({ p: [0, 0.02, 0], size: 2.2 * done, alpha: 0.5 * done });
    return f;
  }

  /* ---- the close: the pair hanging by the laces */
  const tau = t - S.CLOSE;
  const TAUT = 0.34;
  const restC = -0.08;
  [-1, 1].forEach((side, i) => {
    const px = side * 0.37;
    const pivot: V3 = [px, 2.75, 0];
    const Ls = pivot[1] - (restC + 0.5);
    let drop = 0;
    if (tau < TAUT) drop = 2.6 * (1 - Math.pow(tau / TAUT, 2));
    else drop = -0.09 * Math.exp(-4.5 * (tau - TAUT)) * Math.sin(13 * (tau - TAUT));
    const tt = Math.max(0, tau - TAUT);
    const phi = 0.09 * Math.exp(-0.45 * tt) * Math.sin(3.9 * tt + i * 0.9) * side;
    const twist = 0.5 * Math.exp(-0.22 * tt) * Math.sin(2.0 * tt + i * 1.3) + 0.32 * side;
    const top: V3 = [px + Math.sin(phi) * Ls, pivot[1] - Math.cos(phi) * Ls + drop, 0];
    const ctr: V3 = [top[0] + Math.sin(phi) * 0.5, top[1] - Math.cos(phi) * 0.5, 0];
    const base = side > 0 ? qE(0, -HALF_PI + twist, Math.PI, "YXZ") : qE(0, HALF_PI + twist, Math.PI, "YXZ");
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), phi).multiply(base);
    f.gloves.push({ key: side > 0 ? "R" : "L", pos: ctr, q, mirror: side < 0 });
    f.ropes.push({ a: [pivot[0], pivot[1] + 2, 0], b: top });
  });
  f.lv = 1 - 0.85 * ss(50.6, 50.8, t);
  return f;
};

/* ------------------------------------------------------------- overlays -- */

const ChunkView: React.FC<{ c: Chunk; t: number }> = ({ c, t }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 140 : c.words.length > 4 ? 82 : 92;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: `0 70px ${c.big ? 540 : 500}px` }}>
      <div
        style={{
          direction: "rtl",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: Math.round((c.big ? 140 : 90) * 0.3),
          maxWidth: 940,
          opacity: out,
          transform: `translateY(${(1 - out) * -12}px)`,
        }}
      >
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = w.hot ? ease(t, w.t, w.t + 0.22, 1.18, 1, Easing.out(Easing.back(2.2))) : 1;
          return (
            <span
              key={i}
              style={{
                fontFamily: ALEX,
                fontWeight: c.big ? 900 : 800,
                fontSize: size,
                lineHeight: 1.22,
                color: w.hot ? C.red : C.bone,
                opacity: p,
                display: "inline-block",
                whiteSpace: "nowrap",
                transform: `translateY(${(1 - p) * 18}px) scale(${(live && !c.big ? 1.04 : 1) * (p >= 1 ? pop : 1)})`,
                filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                textShadow: `0 3px 28px ${C.ia(0.85)}, 0 1px 3px ${C.ia(0.9)}`,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Captions: React.FC<{ t: number }> = ({ t }) => (
  <>
    {CHUNKS.map((c, i) => (
      <ChunkView key={i} c={c} t={t} />
    ))}
  </>
);

/** the open loop: three boxes, each a question until it is said; the third flagged as the one that matters */
const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const show = ease(t, 0.25, 0.6) * (1 - ease(t, 50.05, 50.3));
  if (show <= 0.01) return null;
  let active = -1;
  FACTS.forEach((m, i) => {
    if (t >= m.t - 0.02) active = i;
  });
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
  const label = active >= 0 && t < S.CLOSE ? FACTS[active] : null;
  const labIn = label ? ease(t, label.t + 0.05, label.t + 0.35) * (1 - ease(t, S.CLOSE - 0.3, S.CLOSE)) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: show }}>
      <div style={{ direction: "rtl", display: "flex", gap: 16 }}>
        {FACTS.map((m, i) => {
          const isOn = i === active && t < S.CLOSE;
          const done = i < active || t >= S.CLOSE;
          const q = t < m.t;
          const pop = ease(t, 0.25 + i * 0.08, 0.55 + i * 0.08);
          const hit = isOn ? 1 - ease(t, m.t, m.t + 0.3) : 0;
          const third = i === 2 && q && t > 2.0;
          return (
            <div
              key={i}
              style={{
                width: 100,
                height: 100,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: isOn ? C.red : done ? C.ba(0.1) : C.ia(0.55),
                border: `2px solid ${isOn ? C.red : third ? C.ra(0.45 + 0.55 * pulse) : done ? C.ba(0.22) : C.ba(0.2)}`,
                transform: `translateY(${(1 - pop) * -20}px) scale(${1 + hit * 0.2})`,
                opacity: pop,
                boxShadow: isOn ? `0 0 ${30 + 30 * hit}px ${C.ra(0.55)}` : third ? `0 0 ${22 * pulse}px ${C.ra(0.5)}` : "none",
              }}
            >
              <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 56, lineHeight: 1, color: isOn ? C.bone : done ? C.ba(0.55) : third ? C.red : C.steel }}>
                {q ? "؟" : m.n}
              </span>
            </div>
          );
        })}
      </div>
      {label ? (
        <div
          style={{
            marginTop: 20,
            direction: "rtl",
            fontFamily: ALEX,
            fontWeight: 700,
            fontSize: 40,
            color: C.bone,
            opacity: labIn,
            transform: `translateY(${(1 - labIn) * 10}px)`,
            textShadow: `0 2px 18px ${C.ia(0.9)}`,
          }}
        >
          {label.label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** a giant numeral BEHIND the glove */
const BigNumeral: React.FC<{ t: number }> = ({ t }) => {
  const spans: [number, number, string, boolean][] = [
    [S.F1, 5.6, "١", false],
    [S.F2, 17.6, "٢", false],
    [S.F3, 33.3, "٣", true],
  ];
  const s = spans.find(([a, b]) => t >= a && t < b);
  if (!s) return null;
  const [a, b, n, hot] = s;
  const k = ease(t, a, a + 0.45);
  const out = 1 - ease(t, b - 0.35, b);
  const flash = 1 - ease(t, a + 0.05, a + 0.9);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260 }}>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: hot ? 1250 : 1080,
          lineHeight: 1,
          color: hot ? C.ra(0.1 + 0.5 * flash) : "transparent",
          WebkitTextStroke: `4px ${C.ra(0.38 + 0.55 * flash)}`,
          opacity: k * out,
          transform: `scale(${1.12 - 0.12 * k})`,
        }}
      >
        {n}
      </div>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ x: number; y: number; a: number; children: React.ReactNode; red?: boolean; size?: number; style?: React.CSSProperties }> = ({
  x,
  y,
  a,
  children,
  red = false,
  size = 40,
  style,
}) =>
  a <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * a})`,
        opacity: a,
        fontFamily: ALEX,
        fontWeight: 700,
        fontSize: size,
        color: C.bone,
        direction: "rtl",
        whiteSpace: "nowrap",
        padding: "8px 20px",
        background: red ? C.red : C.ia(0.72),
        borderRight: red ? "none" : `4px solid ${C.red}`,
        ...style,
      }}
    >
      {children}
    </div>
  );

/** ١ — «16 OZ», the size bracket struck out, the scale's read-out, the two gloves level */
const FactOne: React.FC<{ t: number; P: (p: V3) => [number, number]; fr: Frame }> = ({ t, P, fr }) => {
  if (t < S.OZ - 0.1 || t > S.F2) return null;
  const els: React.ReactNode[] = [];
  const g = fr.gloves[0];
  // «16 OZ» over the glove
  const ozA = win(t, 5.84, 6.05, 8.3, 8.55);
  if (ozA > 0.01 && g) {
    const [x, y] = P([g.pos[0], g.pos[1] + 0.62, 0]);
    const pulse = ease(t, 6.68, 6.95, 1.2, 1, Easing.out(Easing.back(2)));
    els.push(
      <div key="oz" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${(0.8 + 0.2 * ozA) * (t > 6.68 ? pulse : 1)})`, opacity: ozA, direction: "ltr", whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, color: C.bone, textShadow: `0 6px 40px ${C.ia(0.9)}` }}>16 </span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, color: C.red, textShadow: `0 6px 40px ${C.ia(0.9)}` }}>OZ</span>
      </div>,
    );
  }
  // the size bracket, then struck out on «مقاس»
  const brA = win(t, 7.2, 7.4, 8.35, 8.55);
  if (brA > 0.01 && g) {
    const [x0, yT] = P([g.pos[0] + 0.42, g.pos[1] + 0.5, 0]);
    const [, yB] = P([g.pos[0] + 0.42, g.pos[1] - 0.5, 0]);
    const draw = ease(t, 7.24, 7.6);
    const strike = ease(t, 7.64, 7.85, 0, 1, Easing.inOut(Easing.cubic));
    const col = strike > 0.5 ? C.steel : C.bone;
    const hgt = (yB - yT) * draw;
    els.push(
      <div key="br" style={{ position: "absolute", left: x0, top: yT, width: 30, height: hgt, borderTop: `3px solid ${col}`, borderBottom: draw > 0.98 ? `3px solid ${col}` : "none", borderRight: `3px solid ${col}`, opacity: brA }} />,
    );
    els.push(
      <div key="brl" style={{ position: "absolute", left: x0 + 15, top: yT - 58, transform: "translate(-50%, -50%)", opacity: brA * draw }}>
        <div style={{ position: "relative", fontFamily: ALEX, fontWeight: 800, fontSize: 54, color: col, direction: "rtl", whiteSpace: "nowrap" }}>
          مقاس؟
          <div style={{ position: "absolute", left: -8, right: -8, top: "52%", height: 9, background: C.red, transformOrigin: "right center", transform: `scaleX(${strike}) rotate(-6deg)` }} />
        </div>
      </div>,
    );
  }
  // the scale's read-out
  if (fr.scale && fr.scale.k > 0.3) {
    const land = landT(S.DROP, 0.45, FLOOR + 0.63);
    const oz = ozAt(t);
    let grams = 0;
    if (t >= land) {
      const target = gramsOf(oz);
      const tau = t - land;
      const step = OZ_STEPS.slice().reverse().find(([a]) => t >= a && a > S.XRAY);
      const prev = step ? gramsOf(OZ_STEPS[OZ_STEPS.indexOf(step) - 1][1]) : 0;
      const since = step ? t - step[0] : tau;
      const from = step ? prev : 0;
      const k = clamp01(since / 0.22);
      grams = Math.round(lerp(from, target, k) * (1 + (step ? 0.02 : 0.07) * Math.exp(-since * 7) * Math.sin(since * 26)));
      grams = Math.max(0, grams);
    }
    const [x, y] = P([0, FLOOR + 0.045, 0.48]);
    const a = ss(8.6, 8.8, t) * fr.scale.k;
    els.push(
      <div key="lcd" style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: a, direction: "ltr", textAlign: "center" }}>
        <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 62, color: "#FF4A5E", letterSpacing: "0.08em", textShadow: `0 0 18px ${C.ra(0.9)}`, background: "#060607", padding: "2px 18px", border: `2px solid ${C.ba(0.12)}` }}>
          {String(grams).padStart(3, " ")} g
        </div>
      </div>,
    );
    // the weight in ounces, as a big tag on «وزن» and each step after
    const tagA = ss(9.0, 9.25, t) * fr.scale.k;
    if (tagA > 0.01) {
      const [tx, ty] = [540, 430];
      const pop = ease(t, Math.max(9.0, OZ_STEPS.filter(([a]) => t >= a).slice(-1)[0]?.[0] ?? 9.0), (OZ_STEPS.filter(([a]) => t >= a).slice(-1)[0]?.[0] ?? 9.0) + 0.25, 1.25, 1, Easing.out(Easing.back(2)));
      els.push(
        <div key="ozt" style={{ position: "absolute", left: tx, top: ty, transform: `translate(-50%,-50%) scale(${pop})`, opacity: tagA, direction: "ltr", whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 110, color: C.bone, textShadow: `0 6px 40px ${C.ia(0.9)}` }}>{oz} </span>
          <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 110, color: C.red, textShadow: `0 6px 40px ${C.ia(0.9)}` }}>OZ</span>
        </div>,
      );
    }
  }
  // two gloves, level: same outside, different inside
  if (t >= S.PAIR) {
    const L = fr.gloves.find((d) => d.key === "L");
    const R = fr.gloves.find((d) => d.key === "R");
    if (L && R) {
      const la = win(t, 13.3, 13.55, 15.55, 15.8);
      const [lx, ly] = P([L.pos[0], L.pos[1] - 0.66, 0]);
      const [rx, ry] = P([R.pos[0], R.pos[1] - 0.66, 0]);
      els.push(<Chip key="l12" x={lx} y={ly} a={la} size={46}><span style={{ direction: "ltr", display: "inline-block" }}>12 OZ</span></Chip>);
      els.push(<Chip key="r16" x={rx} y={ry} a={la} size={46} red><span style={{ direction: "ltr", display: "inline-block" }}>16 OZ</span></Chip>);
      const lineA = win(t, 13.64, 13.9, 15.55, 15.8);
      const draw = ease(t, 13.64, 14.1, 0, 1, Easing.inOut(Easing.cubic));
      [0.5, -0.5].forEach((yy, i) => {
        const [x1, y1] = P([L.pos[0] - 0.4, L.pos[1] + yy, 0]);
        const [x2] = P([R.pos[0] + 0.4, R.pos[1] + yy, 0]);
        els.push(
          <div key={`lv${i}`} style={{ position: "absolute", left: x1, top: y1, width: (x2 - x1) * draw, height: 0, borderTop: `3px dashed ${C.ba(0.75)}`, opacity: lineA }} />,
        );
      });
      const [mx, my] = P([0, L.pos[1], 0]);
      els.push(
        <div key="eq" style={{ position: "absolute", left: mx, top: my, transform: `translate(-50%,-50%) scale(${ease(t, 14.0, 14.3, 0.6, 1, Easing.out(Easing.back(2)))})`, opacity: lineA * ss(14.0, 14.15, t), fontFamily: ALEX, fontWeight: 900, fontSize: 120, color: C.bone, textShadow: `0 4px 30px ${C.ia(0.9)}` }}>
          =
        </div>,
      );
    }
  }
  return <>{els}</>;
};

/** ٢ — the two names, the ≠, the force curves, the matrix */
const FactTwo: React.FC<{ t: number; P: (p: V3) => [number, number]; fr: Frame }> = ({ t, P, fr }) => {
  if (t < S.TYPES - 0.1 || t >= S.F3) return null;
  const els: React.ReactNode[] = [];
  if (t < S.BAG) {
    const L = fr.gloves.find((d) => d.key === "L")!;
    const R = fr.gloves.find((d) => d.key === "R")!;
    const [lx, ly] = P([L.pos[0], -0.66, 0]);
    const [rx, ry] = P([R.pos[0], -0.68, 0]);
    els.push(<Chip key="bag" x={lx} y={ly} a={win(t, 17.62, 17.85, 19.3, 19.55)} size={46}>كيس</Chip>);
    els.push(<Chip key="spar" x={rx} y={ry} a={win(t, 18.96, 19.15, 19.3, 19.55)} size={46} red>سبارينغ</Chip>);
    const [mx, my] = P([0, 0, 0]);
    const ne = win(t, 18.02, 18.2, 19.3, 19.55);
    els.push(
      <div key="ne" style={{ position: "absolute", left: mx, top: my, transform: `translate(-50%,-50%) scale(${ease(t, 18.02, 18.3, 1.5, 1, Easing.out(Easing.back(2)))})`, opacity: ne, fontFamily: ALEX, fontWeight: 900, fontSize: 130, color: C.red, textShadow: `0 4px 30px ${C.ia(0.9)}` }}>
        ≠
      </div>,
    );
  }
  if (t >= S.GRAPH && t < S.MATRIX) els.push(<ForceGraph key="fg" t={t} />);
  if (t >= S.MATRIX) els.push(<Matrix key="mx" t={t} P={P} fr={fr} />);
  return <>{els}</>;
};

/** same punch, two gloves: the softer padding stretches the contact and lowers the peak */
const ForceGraph: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, 24.85, 25.15, 27.8, 28.05);
  if (a <= 0.01) return null;
  const W = 820;
  const H = 360;
  const curve = (peak: number, width: number, t0: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = i / 120;
      const u = (x - t0) / width;
      const y = u < 0 || u > 1 ? 0 : peak * Math.pow(Math.sin(Math.PI * u), 2);
      pts.push(`${(x * W).toFixed(1)},${(H - y * H).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const dBag = ease(t, 25.22, 25.9, 0, 1, Easing.inOut(Easing.cubic));
  const dSpar = ease(t, 25.74, 26.6, 0, 1, Easing.inOut(Easing.cubic));
  const handA = ease(t, 26.78, 27.0);
  const partA = ease(t, 27.54, 27.76);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", left: 130, top: 800, width: W, height: H + 80 }}>
        <svg width={W} height={H + 10} style={{ overflow: "visible" }}>
          <line x1={0} y1={H} x2={W} y2={H} stroke={C.ba(0.35)} strokeWidth={3} />
          <line x1={W} y1={0} x2={W} y2={H} stroke={C.ba(0.35)} strokeWidth={3} />
          <polyline points={curve(0.95, 0.16, 0.2)} fill="none" stroke={C.steel} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dBag} />
          <polyline points={curve(0.5, 0.42, 0.2)} fill={C.ra(0.16 * dSpar)} stroke={C.red} strokeWidth={9} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dSpar} />
        </svg>
        <div style={{ position: "absolute", right: -14, top: -64, fontFamily: ALEX, fontWeight: 700, fontSize: 36, color: C.ba(0.7), direction: "rtl" }}>قوة الضربة</div>
        <div style={{ position: "absolute", left: 0, top: H + 18, fontFamily: ALEX, fontWeight: 700, fontSize: 32, color: C.ba(0.55), direction: "rtl" }}>← الوقت</div>
        <Chip x={W * 0.28} y={-34} a={dBag} size={36}>كيس</Chip>
        <Chip x={W * 0.82} y={H * 0.42} a={dSpar} size={36} red>سبارينغ</Chip>
      </div>
      <Chip x={380} y={1200} a={handA} size={40}>إيدك ✓</Chip>
      <Chip x={700} y={1200} a={partA} size={40}>شريكك ✓</Chip>
    </AbsoluteFill>
  );
};

const Matrix: React.FC<{ t: number; P: (p: V3) => [number, number]; fr: Frame }> = ({ t, P, fr }) => {
  const a = win(t, S.MATRIX + 0.2, S.MATRIX + 0.45, 30.75, 30.98);
  if (a <= 0.01) return null;
  const L = fr.gloves.find((d) => d.key === "L")!;
  const R = fr.gloves.find((d) => d.key === "R")!;
  const [lx] = P([L.pos[0], 0, 0]);
  const [rx] = P([R.pos[0], 0, 0]);
  const cells: { x: number; y: number; at: number; ok: boolean; text: string }[] = [
    { x: lx, y: 1000, at: 29.34, ok: true, text: "كيس" },
    { x: rx, y: 1000, at: 29.58, ok: true, text: "سبارينغ" },
    { x: lx, y: 1110, at: 29.94, ok: false, text: "سبارينغ" },
    { x: rx, y: 1110, at: 30.28, ok: false, text: "كيس" },
  ];
  return (
    <AbsoluteFill style={{ opacity: a }}>
      {cells.map((c, i) => {
        const k = ease(t, c.at, c.at + 0.22);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.x,
              top: c.y,
              transform: `translate(-50%,-50%) scale(${ease(t, c.at, c.at + 0.25, 1.3, 1, Easing.out(Easing.back(2)))})`,
              opacity: k,
              display: "flex",
              direction: "rtl",
              alignItems: "center",
              gap: 14,
              padding: "8px 22px",
              background: c.ok ? C.ia(0.72) : C.ra(0.18),
              border: `2px solid ${c.ok ? C.ba(0.25) : C.red}`,
              fontFamily: ALEX,
              fontWeight: 800,
              fontSize: 42,
              color: C.bone,
              whiteSpace: "nowrap",
            }}
          >
            <span>{c.text}</span>
            <span style={{ color: c.ok ? C.bone : C.red, fontWeight: 900 }}>{c.ok ? "✓" : "✕"}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** ٣ — the lens cracks under the punch; the ring's three labels */
const FactThree: React.FC<{ t: number; P: (p: V3) => [number, number] }> = ({ t, P }) => {
  const els: React.ReactNode[] = [];
  const ca = win(t, S.PUNCH_HIT - 0.01, S.PUNCH_HIT + 0.01, 37.35, 37.8);
  if (ca > 0.01) {
    const cx = 548;
    const cy = 850;
    const grow = ease(t, S.PUNCH_HIT, S.PUNCH_HIT + 0.09);
    const lines: React.ReactNode[] = [];
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + rnd(i, 1) * 0.35;
      let x = cx;
      let y = cy;
      const pts = [`${x},${y}`];
      const len = (260 + 520 * rnd(i, 2)) * grow;
      const n = 5;
      for (let k = 1; k <= n; k++) {
        const a2 = ang + (rnd(i, k + 3) - 0.5) * 0.5;
        x += Math.cos(a2) * (len / n);
        y += Math.sin(a2) * (len / n);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      lines.push(<polyline key={i} points={pts.join(" ")} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={2.2 + rnd(i, 9) * 2} />);
    }
    // a ring of fine cracks around the point of impact
    for (let r = 0; r < 2; r++) {
      const rad = (70 + r * 90) * grow;
      lines.push(<circle key={`c${r}`} cx={cx} cy={cy} r={rad} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={1.6} strokeDasharray="18 12 6 20" />);
    }
    els.push(
      <AbsoluteFill key="crack" style={{ opacity: ca }}>
        <svg width={1080} height={1920}>{lines}</svg>
      </AbsoluteFill>,
    );
  }
  const red = win(t, S.PUNCH_HIT - 0.01, S.PUNCH_HIT + 0.02, S.PUNCH_HIT + 0.08, S.PUNCH_HIT + 0.7);
  if (red > 0.01) els.push(<AbsoluteFill key="redv" style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(255,255,255,${0.55 * red}) 0%, ${C.ra(0.45 * red)} 35%, ${C.ra(0.6 * red)} 100%)` }} />);
  if (t >= S.RING && t < S.CLOSE) {
    const spin = ringSpin(t);
    RING_LIT.forEach((at, i) => {
      const mid = spin + i * SEG + SEG / 2;
      const p = ringPoint(t, mid, RING_R + 0.18);
      const [x, y] = P(p);
      const a = ease(t, at + 0.15, at + 0.4) * (1 - ease(t, 46.0, 46.25));
      els.push(<Chip key={`rl${i}`} x={Math.min(900, Math.max(180, x))} y={y} a={a} size={42} red={t > 45.18}>{RING_LABELS[i]}</Chip>);
    });
  }
  return <>{els}</>;
};

const Wordmark: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(t, S.MARK, S.MARK + 0.15) * (1 - ease(t, 50.68, 50.82));
  if (a <= 0.01) return null;
  const s = ease(t, S.MARK, S.MARK + 0.4, 1.15, 1, Easing.out(Easing.exp));
  const rule = ease(t, S.MARK + 0.12, S.MARK + 0.45, 0, 260);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 70% 32% at 50% 50%, ${C.ia(0.85)}, transparent 75%)` }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ width: 560, transform: `scale(${s})`, filter: `drop-shadow(0 6px 40px ${C.ia(0.8)})` }} />
      <div style={{ width: rule, height: 6, background: C.red, marginTop: 30 }} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- reel -- */

const Stage: React.FC<{ a: Assets; t: number; cover?: boolean }> = ({ a, t, cover = false }) => {
  const fr = sceneAt(t);
  const whip = cover ? { ang: 0, blur: 0 } : whipAt(t);
  const camBase = camAt(hookClock(t));
  const shake = cover ? { x: 0, y: 0 } : shakeAt(t);
  const cam: Cam = { ...camBase, pos: camBase.pos.clone().add(new THREE.Vector3(shake.x, shake.y, 0)), target: camBase.target.clone().add(new THREE.Vector3(shake.x * 0.5, shake.y * 0.5, 0)) };
  if (whip.ang) {
    const d = cam.target.clone().sub(cam.pos).applyAxisAngle(new THREE.Vector3(0, 1, 0), whip.ang);
    cam.target = cam.pos.clone().add(d);
  }
  const P = projector(cam);
  // the dip into ٣ and the hand-off into the loop
  const dip = cover ? 0 : Math.max(clamp01(1 - Math.abs(t - S.F3) / 0.14), clamp01(1 - Math.abs(t - (END - TAIL)) / 0.1));
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 55% at 50% 44%, rgba(38,39,42,${0.95 * fr.lv}) 0%, ${C.ink} 70%)` }} />
      {!cover ? <BigNumeral t={t} /> : null}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ fov: 34, near: 0.05, far: 200, position: [0, 0, 4] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
        style={{ filter: whip.blur > 0.3 ? `blur(${whip.blur}px)` : undefined }}
      >
        <CameraRig cam={cam} />
        <Env k={0.5 * fr.lv} />
        <Lights lv={fr.lv} rim={fr.rim} />
        <ShadowFloor a={0.55} />
        <Dust t={t} center={[0, 0]} n={80} />
        {fr.gloves.map((d) => (
          <Glove key={d.key} a={a} d={d} />
        ))}
        {fr.shards ? <Shards a={a} t={t} pos={fr.shards.pos} q={fr.shards.q} vis={fr.shards.vis} /> : null}
        {fr.scale ? <Scale3D y={0} dip={fr.scale.dip} k={fr.scale.k} /> : null}
        {fr.bag ? (
          <>
            <Bag3D t={t} lift={fr.bag.lift} />
            <BagDust t={t} />
          </>
        ) : null}
        {fr.ring ? <Ring3D t={t} a={fr.ring} /> : null}
        {fr.ropes.map((r, i) => (
          <Rope key={i} a={r.a} b={r.b} r={0.006} color="#C9C7C0" />
        ))}
        {fr.ripples.map((r, i) => (
          <Ripple key={i} {...r} />
        ))}
        {fr.glows.map((g, i) => (
          <Glow key={i} p={g.p} size={g.size} alpha={g.alpha} color={g.color} />
        ))}
      </ThreeCanvas>
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.45)} 22%, transparent 40%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.55)} 0%, transparent 18%)` }} />
      {!cover ? (
        <>
          <FactOne t={t} P={P} fr={fr} />
          <FactTwo t={t} P={P} fr={fr} />
          <FactThree t={t} P={P} />
          <Tracker t={t} />
          <Captions t={t} />
          <Wordmark t={t} />
        </>
      ) : null}
      <Grain />
      {dip > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: dip }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrGlovesReel: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useAssets();
  if (!a) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  return <Stage a={a} t={frame / 30} />;
};

/** Reels-tab cover: the chrome breaking off the glove, and the promise */
export const SparrGlovesCover: React.FC = () => {
  const a = useAssets();
  if (!a) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  return (
    <AbsoluteFill>
      <Stage a={a} t={33.5} cover />
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.9)} 0%, ${C.ia(0.55)} 24%, transparent 44%)` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 430 }}>
        <div style={{ direction: "rtl", textAlign: "center" }}>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 150, lineHeight: 1.1, color: C.bone, whiteSpace: "nowrap" }}>
            ٣ <span style={{ color: C.red }}>معلومات</span>
          </div>
          <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 84, lineHeight: 1.25, color: C.bone, whiteSpace: "nowrap" }}>عن كفوف الملاكمة</div>
          <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 62, lineHeight: 1.3, color: C.bone, marginTop: 18 }}>أغلب الناس فاهمينها غلط</div>
          <div style={{ width: 200, height: 6, backgroundColor: C.red, margin: "30px auto 0" }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export { ar };
