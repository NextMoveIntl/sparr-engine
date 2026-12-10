import React, { useEffect, useMemo, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Glow } from "../SparrStancesReel/Stage";
import * as T from "./timeline";

/**
 * Amman at night from its real OpenStreetMap streets (the Near reel's road buffers, 1 unit = 1 km,
 * x east, z south). Every fighter is a light. The lights are illustrative and anonymous.
 */

const RED = "#E3243B";
const SPARR_RED = new THREE.Color("#E3243B");
const BONE = new THREE.Color("#E4E3DE");
const STEEL = new THREE.Color("#6E7076");

export type Roads = { maj: THREE.BufferGeometry; mid: THREE.BufferGeometry; min: THREE.BufferGeometry };

const roadGeo = (buf: ArrayBuffer) => {
  const f = new Float32Array(buf);
  const p = new Float32Array((f.length / 2) * 3);
  for (let i = 0, j = 0; i < f.length; i += 2, j += 3) {
    p[j] = f[i];
    p[j + 1] = 0;
    p[j + 2] = f[i + 1];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.computeBoundingSphere();
  return g;
};

export const useRoads = () => {
  const [state, setState] = useState<Roads | null>(null);
  const [handle] = useState(() => delayRender("amman roads"));
  useEffect(() => {
    Promise.all(["maj", "mid", "min"].map((k) => fetch(staticFile(`reel-near/roads_${k}.bin`)).then((r) => r.arrayBuffer())))
      .then(([a, b, c]) => {
        setState({ maj: roadGeo(a), mid: roadGeo(b), min: roadGeo(c) });
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return state;
};

/* ---------------------------------------------------------------- camera -- */

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number };
const D = Math.PI / 180;
export const camOf = (t: number): Cam => camFrom(T.cityCam(t));
export const camFrom = (c: T.CityCam): Cam => {
  const el = Math.min(89.2, c.el) * D;
  const az = c.az * D;
  const target = new THREE.Vector3(c.x, 0, c.z);
  const pos = new THREE.Vector3(c.x + c.d * Math.sin(az) * Math.cos(el), c.d * Math.sin(el), c.z + c.d * Math.cos(az) * Math.cos(el));
  // lift the subject a little so the lower third stays clear for the captions
  const shift = 0.07 * 2 * c.d * Math.tan((40 * D) / 2);
  const dir = target.clone().sub(pos).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const camUp = up.clone().addScaledVector(dir, -up.dot(dir)).normalize();
  pos.addScaledVector(camUp, -shift);
  target.addScaledVector(camUp, -shift);
  return { pos, target, fov: 40 };
};

export type Proj = (x: number, y: number, z: number) => { x: number; y: number; ok: boolean };
export const projector = (cam: Cam): Proj => {
  const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.02, 200);
  c.position.copy(cam.pos);
  c.lookAt(cam.target);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return (x, y, z) => {
    const v = new THREE.Vector3(x, y, z).project(c);
    return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920, ok: v.z < 1 };
  };
};

const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.up.set(0, 1, 0);
  camera.fov = cam.fov;
  camera.near = 0.02;
  camera.far = 200;
  camera.lookAt(cam.target);
  camera.updateProjectionMatrix();
  return null;
};

/* --------------------------------------------------------------- shaders -- */

const ROAD_VS = /* glsl */ `
  uniform vec2 uFocus;
  varying float vF;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    vF = distance(position.xz, uFocus);
    gl_Position = projectionMatrix * mv;
  }
`;
const ROAD_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uA;
  uniform float uFocusR;
  uniform float uFocusK;
  uniform float uFar;
  varying float vF;
  varying float vDepth;
  void main() {
    float fog = 1.0 - smoothstep(uFar * 0.5, uFar, vDepth);
    float foc = uFocusK * (1.0 - smoothstep(uFocusR - 0.25, uFocusR, vF));
    float front = uFocusK * exp(-pow((vF - uFocusR) / 0.2, 2.0));
    vec3 col = uColor * uA * (1.0 + foc * 0.9) + vec3(1.0, 0.28, 0.33) * front * 0.5 * uA + vec3(0.89, 0.14, 0.23) * foc * 0.08;
    gl_FragColor = vec4(col * fog, 1.0);
  }
`;
const roadMat = (color: string) =>
  new THREE.ShaderMaterial({
    vertexShader: ROAD_VS,
    fragmentShader: ROAD_FS,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uA: { value: 1 },
      uFocus: { value: new THREE.Vector2() },
      uFocusR: { value: 0 },
      uFocusK: { value: 0 },
      uFar: { value: 30 },
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });

const DOT_VS = /* glsl */ `
  attribute float aSize;
  attribute vec3 aCol;
  uniform float uScale;
  varying vec3 vCol;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uScale / -mv.z, 3.0, 220.0);
    vCol = aCol;
    gl_Position = projectionMatrix * mv;
  }
`;
const DOT_FS = /* glsl */ `
  varying vec3 vCol;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float core = smoothstep(0.34, 0.2, d);
    float halo = exp(-d * d * 6.0) * 0.55;
    gl_FragColor = vec4(vCol * (core + halo), 1.0);
  }
`;
const DISC_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uA;
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float a = (0.12 + 0.88 * pow(r, 4.0)) * uA * (1.0 - smoothstep(0.98, 1.0, r));
    gl_FragColor = vec4(uColor * a, 1.0);
  }
`;
const UV_VS = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const BEAM_VS = /* glsl */ `
  varying float vY;
  void main() { vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const BEAM_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uA;
  varying float vY;
  void main() { gl_FragColor = vec4(uColor * pow(1.0 - vY, 1.4) * uA, 1.0); }
`;

/* ----------------------------------------------------------------- parts -- */

/** the good ping, as a radius in km */
export const waveR = (t: number) => (t < T.PIN.wave0 ? 0 : (t - T.PIN.wave0) * T.PIN.waveV);

const Streets: React.FC<{ roads: Roads; t: number; cam: Cam }> = ({ roads, t, cam }) => {
  const mats = useMemo(() => ({ maj: roadMat("#D8D5CE"), mid: roadMat("#8E8C87"), min: roadMat("#56565A") }), []);
  const dist = cam.pos.distanceTo(cam.target);
  const day = T.dayAt(T.clockAt(t));
  // night is the look; the day lifts the streets and the night drops them again
  const lum = 0.78 + 0.5 * day;
  const A = { maj: 0.62, mid: 0.5, min: dist < 3 ? 0.62 : dist < 9 ? 0.48 : 0.34 };
  const fk = T.win(t, T.PIN.wave0, T.PIN.wave0 + 0.25, 36.9, 37.5) * 0.7;
  for (const key of ["maj", "mid", "min"] as const) {
    const u = mats[key].uniforms;
    u.uA.value = A[key] * lum;
    u.uFar.value = dist * 2.4 + 4;
    u.uFocus.value.set(T.YOU[0], T.YOU[1]);
    u.uFocusR.value = Math.min(7, waveR(t));
    u.uFocusK.value = fk;
  }
  return (
    <group>
      <lineSegments geometry={roads.min} material={mats.min} renderOrder={1} />
      <lineSegments geometry={roads.mid} material={mats.mid} renderOrder={2} />
      <lineSegments geometry={roads.maj} material={mats.maj} renderOrder={3} />
    </group>
  );
};

const Lights: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(T.NP * 3), 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(T.NP), 1));
    g.setAttribute("aCol", new THREE.BufferAttribute(new Float32Array(T.NP * 3), 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: DOT_VS,
      fragmentShader: DOT_FS,
      uniforms: { uScale: { value: 1 } },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo: g, mat: m };
  }, []);
  mat.uniforms.uScale.value = 1920 / (2 * Math.tan((cam.fov * Math.PI) / 360));
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const size = geo.getAttribute("aSize") as THREE.BufferAttribute;
  const col = geo.getAttribute("aCol") as THREE.BufferAttribute;
  const c = new THREE.Color();
  const dist = cam.pos.distanceTo(cam.target);
  // lights hold their size on screen a little as the lens pulls back
  const k = 0.118 * Math.pow(Math.max(1, dist / 8), 0.62);
  for (let i = 0; i < T.NP; i++) {
    const s = T.dotState(i, t);
    const [x, z] = T.dotPos(i, t);
    pos.setXYZ(i, x, 0.012, z);
    size.setX(i, k * s.size);
    c.copy(BONE).lerp(STEEL, s.c * 0.8).lerp(SPARR_RED, s.red).multiplyScalar(Math.max(0, s.b));
    col.setXYZ(i, c.r, c.g, c.b);
  }
  pos.needsUpdate = true;
  size.needsUpdate = true;
  col.needsUpdate = true;
  return <points geometry={geo} material={mat} renderOrder={10} frustumCulled={false} />;
};

const Ring: React.FC<{ x: number; z: number; r: number; w: number; a: number; color?: string }> = ({ x, z, r, w, a, color = RED }) =>
  a <= 0.005 || r <= 0.01 ? null : (
    <mesh position={[x, 0.008, z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={6}>
      <ringGeometry args={[Math.max(0.001, r - w / 2), r + w / 2, 160]} />
      <meshBasicMaterial color={color} transparent opacity={a} blending={THREE.AdditiveBlending} depthWrite={false} depthTest={false} side={THREE.DoubleSide} />
    </mesh>
  );

const Disc: React.FC<{ x: number; z: number; r: number; a: number; color?: string }> = ({ x, z, r, a, color = "#C21026" }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: UV_VS,
        fragmentShader: DISC_FS,
        uniforms: { uColor: { value: new THREE.Color(color) }, uA: { value: 0 } },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    [color],
  );
  mat.uniforms.uA.value = a;
  if (a <= 0.005 || r <= 0.01) return null;
  return (
    <mesh position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[r, r, 1]} material={mat} renderOrder={5}>
      <circleGeometry args={[1, 96]} />
    </mesh>
  );
};

const Beam: React.FC<{ x: number; z: number; h: number; a: number; r?: number }> = ({ x, z, h, a, r = 0.07 }) => {
  const mats = useMemo(
    () =>
      ["#E3243B", "#F4E9E6"].map(
        (c) =>
          new THREE.ShaderMaterial({
            vertexShader: BEAM_VS,
            fragmentShader: BEAM_FS,
            uniforms: { uColor: { value: new THREE.Color(c) }, uA: { value: 0 } },
            transparent: true,
            depthWrite: false,
            depthTest: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          }),
      ),
    [],
  );
  mats[0].uniforms.uA.value = a * 0.85;
  mats[1].uniforms.uA.value = a * 0.9;
  if (a <= 0.005 || h <= 0.01) return null;
  return (
    <group position={[x, 0, z]}>
      <mesh scale={[r * 2.4, h, r * 2.4]} position={[0, h / 2, 0]} material={mats[0]} renderOrder={9}>
        <cylinderGeometry args={[1, 1, 1, 24, 1, true]} />
      </mesh>
      <mesh scale={[r * 0.4, h * 1.02, r * 0.4]} position={[0, (h * 1.02) / 2, 0]} material={mats[1]} renderOrder={9}>
        <cylinderGeometry args={[1, 1, 1, 12, 1, true]} />
      </mesh>
      <Glow p={[0, 0.02, 0]} size={r * 16} color="#FF3B52" alpha={a * 0.55} />
      <Glow p={[0, h, 0]} size={r * 7} color="#FFB0B8" alpha={a * 0.5} />
    </group>
  );
};

/** the five on their way: a red ribbon from where each one lives to where he is now */
const Trails: React.FC<{ t: number; w: number }> = ({ t, w }) => (
  <>
    {T.JOIN.map((d, k) => {
      const from = T.PTS[d];
      const a = (k / T.JOIN.length) * Math.PI * 2 + 0.5;
      const to: [number, number] = [T.YOU[0] + Math.cos(a) * 0.16, T.YOU[1] + Math.sin(a) * 0.16];
      const prog = T.ss(T.joinT(k), T.arriveT(k), t);
      if (prog <= 0.002) return null;
      const cur: [number, number] = [T.lerp(from[0], to[0], prog), T.lerp(from[1], to[1], prog)];
      const dx = cur[0] - from[0];
      const dz = cur[1] - from[1];
      const len = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, dz);
      return (
        <React.Fragment key={k}>
          <mesh position={[(from[0] + cur[0]) / 2, 0.009, (from[1] + cur[1]) / 2]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]} renderOrder={8}>
            <planeGeometry args={[w, len]} />
            <meshBasicMaterial color={RED} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} depthTest={false} side={THREE.DoubleSide} />
          </mesh>
          {prog < 0.999 ? <Glow p={[cur[0], 0.03, cur[1]]} size={w * 22} color="#FFD0D6" alpha={0.9} /> : null}
        </React.Fragment>
      );
    })}
  </>
);

/* ------------------------------------------------------------- the scene -- */

/** everything inside the city's canvas */
export const CityScene: React.FC<{ roads: Roads; t: number; cam: Cam; cover?: boolean }> = ({ roads, t, cam, cover = false }) => {
  const [yx, yz] = T.YOU;
  const dist = cam.pos.distanceTo(cam.target);
  const wk = 0.0026 * dist; // line widths that hold on screen

  // the late pin: it lands, it calls, nothing is under the call
  const lateOn = T.win(t, T.PIN.late - 0.18, T.PIN.late, T.PIN.lateOff, T.PIN.lateOff + 0.25);
  const lateH = T.ss(T.PIN.late - 0.18, T.PIN.late + 0.05, t) * 1.1 * (1 + 2.2 * T.ss(T.PIN.lateOff, T.PIN.lateOff + 0.25, t));
  // the night pin
  const nightOn = cover ? 1 : T.ss(T.PIN.night - 0.18, T.PIN.night, t);
  const nightH = cover ? 1.5 : T.ss(T.PIN.night - 0.18, T.PIN.night + 0.05, t) * (1.1 + 0.5 * T.ss(T.arriveT(4) - 0.1, T.arriveT(4) + 0.3, t));
  const full = Math.exp(-Math.pow((t - T.arriveT(4) - 0.05) / 0.3, 2));
  const wr = waveR(t);

  return (
    <>
      <color attach="background" args={["#0E0F11"]} />
      <CameraRig cam={cam} />
      <Streets roads={roads} t={t} cam={cam} />

      {/* where the day pulls people */}
      {T.HUBS.map((h, i) => {
        const a = T.win(t, h.t - 0.05, h.t + 0.25, T.U.hubsOut, T.U.hubsOut + 0.9) + 0.8 * T.win(t, 21.6 + i * 0.12, 22.0 + i * 0.12, T.X.whip, T.X.whip + 0.5);
        const r = 0.62 * (0.6 + 0.4 * T.ss(h.t - 0.05, h.t + 0.4, t));
        return (
          <React.Fragment key={i}>
            <Ring x={h.at[0]} z={h.at[1]} r={r} w={wk * 1.8} a={a * 0.8} color="#E4E3DE" />
            <Disc x={h.at[0]} z={h.at[1]} r={r} a={a * 0.2} color="#8E9094" />
          </React.Fragment>
        );
      })}

      {/* tonight: who is asking what is on tomorrow */}
      {T.ASK.map((d, i) => {
        const t0 = T.U.ask.in + i * 0.13;
        const [x, z] = T.PTS[d];
        return [0, 0.55].map((o) => {
          const u = (t - t0 - o) / 0.9;
          if (u <= 0 || u >= 1 || t > T.U.ask.out) return null;
          return <Ring key={`${i}-${o}`} x={x} z={z} r={0.1 + u * 0.5} w={wk * 1.6} a={(1 - u) * 0.8} color="#E4E3DE" />;
        });
      })}

      {/* the late pings: pale, slow, crossing empty streets */}
      {T.LATE_PINGS.map((t0, i) => {
        const u = (t - t0) / 2.2;
        if (u <= 0 || u >= 1 || t > T.PIN.lateOff) return null;
        return <Ring key={i} x={yx} z={yz} r={0.1 + u * 2.2 * T.PIN.lateV} w={wk * 2.2} a={(1 - u) * 0.55} color="#B9B7B0" />;
      })}

      {/* the night ping: red, fast, and it finds them */}
      {[0, 0.42, 0.84].map((o, i) => {
        const r = wr - o * T.PIN.waveV;
        if (cover || r <= 0 || r > 9) return null;
        return <Ring key={i} x={yx} z={yz} r={r} w={wk * (4.2 - i * 1.0)} a={Math.max(0, 1 - r / 9) * (1 - i * 0.28)} />;
      })}
      <Disc x={yx} z={yz} r={Math.min(7, wr)} a={cover ? 0 : T.win(t, T.PIN.wave0, T.PIN.wave0 + 0.2, 34.6, 35.6) * 0.16} />
      {/* where the ping reached: it stays */}
      <Ring x={yx} z={yz} r={cover ? 3.2 : 3.4} w={wk} a={cover ? 0.5 : T.win(t, T.PIN.wave0 + 0.7, T.PIN.wave0 + 1.1, 40.4, 40.8) * 0.4} />
      {cover ? <Disc x={yx} z={yz} r={3.2} a={0.2} /> : null}

      <Trails t={cover ? 99 : t} w={wk * 1.25} />
      <Lights t={t} cam={cam} />

      {/* the session */}
      <Beam x={yx} z={yz} h={lateH} a={lateOn * 0.75} r={0.0085 * dist ** 0.8} />
      <Beam x={yx} z={yz} h={nightH} a={nightOn} r={0.0095 * dist ** 0.8} />
      <Glow p={[yx, 0.02, yz]} size={0.5 + 2.4 * full} color="#FF3B52" alpha={0.5 * Math.max(lateOn * 0.7, nightOn) + 0.5 * full} />
      {/* the landings */}
      {[T.PIN.late, T.PIN.night].map((t0, i) => {
        const u = (t - t0) / 0.5;
        if (u <= 0 || u >= 1) return null;
        return <Glow key={i} p={[yx, 0.05, yz]} size={0.6 + u * 3} color="#FFFFFF" alpha={(1 - u) * 0.8} />;
      })}
    </>
  );
};
