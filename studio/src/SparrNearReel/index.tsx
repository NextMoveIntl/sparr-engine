/**
 * SparrNearReel — «إذا إنت بتتمرّن بعمّان، اسمع هالمعلومة», built 2026-10-19.
 *
 * Amman at night, drawn from its real streets (OpenStreetMap, 260k segments), lights up from
 * where you stand. Every fighter is a light on a street. The camera flies to the three areas
 * the VO names and a 3 km ring counts them; then it comes back to you and your same three
 * people, and the circle widens: follow (the real profile screen), host (the real map → published
 * screens), the nearby push goes out as a shockwave, four people walk to your pin, the follow
 * graph spreads over the city, the ten areas rise as beams, the list, the like, and the reel
 * ends on one light 0.6 km from you. Script and VO are Musab's, word for word.
 */
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { Glow } from "../SparrStancesReel/Stage";
import { CHUNKS, type Chunk } from "./captions";
import {
  CREW,
  EDGES,
  END,
  FOLLOW,
  JOIN,
  NP,
  PARTNER,
  PTS,
  REST,
  S,
  TOP,
  YOU,
  camAt,
  camSpeed,
  clamp01,
  distYou,
  lerp,
  rnd,
  spring,
  ss,
  win,
  type Area,
  type Cam,
} from "./timeline";

export { DURATION } from "./timeline";

const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const RED = "#E3243B";
const SPARR_RED = new THREE.Color("#E3243B");
const BONE = new THREE.Color("#E4E3DE");

/* ---------------------------------------------------------------- assets -- */

type Roads = { maj: THREE.BufferGeometry; mid: THREE.BufferGeometry; min: THREE.BufferGeometry };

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

const useRoads = () => {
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

/* ------------------------------------------------------------ the story -- */

/** radius of the first ignition wave, from where you stand */
const igniteR = (t: number) => (t <= 0 ? 0.05 : 0.05 + 24 * Math.pow(ease(t, 0, 2.7, 0, 1, Easing.inOut(Easing.cubic)), 1.5));

/** the one area the camera is on in the opening, and how far its ring has drawn */
const ACTIVE = [
  { a: TOP[0], t0: S.UMU, n: S.UMU_N, t1: 5.85 },
  { a: TOP[1], t0: S.TLA, n: S.TLA_N, t1: 8.08 },
  { a: TOP[2], t0: S.HUS, n: S.HUS_N, t1: 10.7 },
];

const crewR = (t: number) => {
  if (t < S.WIDEN) return 0.85;
  return spring(t, S.WIDEN, 0.85, 3.0, 0.9, 0.55);
};

const scanR = (t: number) => (t < S.KNOW + 0.1 ? 0 : (t - S.KNOW - 0.1) * 2.0);

const arcT = (i: number) => {
  let x = S.ARCS;
  for (let k = 0; k < i; k++) x += 0.42 * Math.pow(0.8, k);
  return x;
};
const shockR = (t: number, k: number) => {
  const t0 = S.PIN + 0.25 + k * 0.4;
  return t < t0 ? -1 : (t - t0) * 2.6;
};
const joinT = (k: number) => S.JOINT - 0.3 + k * 0.22;
const JOIN_D = 1.0;
const edgeT = (j: number) => S.NET + 0.25 + Math.pow(j / EDGES.length, 0.85) * 3.7;

const inside = (i: number, x: number, z: number, r: number) => Math.hypot(PTS[i][0] - x, PTS[i][1] - z) <= r;
const FOLLOW_SET = new Map(FOLLOW.map((d, i) => [d, i]));
const CREW_SET = new Set(CREW);
const JOIN_SET = new Map(JOIN.map((d, i) => [d, i]));

/** brightness, redness and size of fighter i at t */
const dotState = (i: number, t: number) => {
  const [x, z] = PTS[i];
  const dy = distYou(i);
  // born when the ignition wave passes over it
  const born = clamp01((igniteR(t) - dy) / 0.6);
  const flash = Math.exp(-Math.pow((igniteR(t) - dy) / 0.35, 2)) * (t < 3 ? 1 : 0);
  let b = 0.55;
  let red = 0;
  let size = 1;

  // the three named areas: the ring draws, everyone inside it lights red
  for (const s of ACTIVE) {
    const w = win(t, s.t0, s.t0 + 0.2, s.t1 - 0.25, s.t1);
    if (w > 0 && inside(i, s.a.x, s.a.z, 3)) {
      const reach = clamp01((t - s.t0 - 0.15) / 0.55) * 3 - Math.hypot(x - s.a.x, z - s.a.z);
      const on = clamp01(reach / 0.3) * w;
      red = Math.max(red, on);
      b = lerp(b, 1.1, on);
      size = lerp(size, 1.5, on);
    } else if (w > 0) b = lerp(b, 0.3, w);
  }
  // "dozens around you"
  const dz = win(t, S.DOZENS - 0.05, S.DOZENS + 0.1, 13.5, 13.9);
  if (dz > 0 && dy < 2.6) {
    const on = clamp01(((t - S.DOZENS) * 6 - dy) / 0.4) * dz;
    b = lerp(b, 1.15, on);
    size = lerp(size, 1.45, on);
  }
  // the same three, everyone else goes dark
  const same = win(t, 13.75, 14.15, S.GYM_OUT, S.KNOW + 0.3);
  if (same > 0) {
    if (CREW_SET.has(i)) {
      b = lerp(b, 1.3, same);
      size = lerp(size, 1.8, same);
    } else b = lerp(b, 0.1, same);
  }
  // the scan: everything it passes answers
  const scan = win(t, S.KNOW, S.KNOW + 0.1, S.PHONE1 - 0.2, S.PHONE1 + 0.3);
  if (scan > 0) {
    const passed = scanR(t) - dy;
    const ping = Math.exp(-Math.pow(passed / 0.18, 2));
    if (passed > -0.1) b = lerp(b, 0.85 + ping * 0.9, scan);
    size *= 1 + ping * 0.9 * scan;
  }
  // the circle widens: inside it is yours
  const wide = win(t, S.WIDEN, S.WIDEN + 0.2, S.PHONE1, S.PHONE1 + 0.4);
  if (wide > 0 && dy <= crewR(t)) {
    red = Math.max(red, wide * 0.9);
    b = lerp(b, 1.15, wide);
  }
  // following
  const fi = FOLLOW_SET.get(i);
  const fol = fi === undefined ? 0 : ss(arcT(fi) + 0.25, arcT(fi) + 0.45, t) * (1 - ss(S.TOP - 0.6, S.TOP, t)) + (fi === undefined ? 0 : ss(S.FOLLOW2, S.FOLLOW2 + 0.4, t));
  const folA = Math.min(1, fol);
  if (folA > 0) {
    red = Math.max(red, folA);
    b = lerp(b, 1.2, folA);
    size = lerp(size, 1.5, folA);
  }
  const followDim = win(t, S.ARCS, S.ARCS + 0.3, S.WAIT - 0.2, S.WAIT + 0.2);
  if (followDim > 0 && fi === undefined) b = lerp(b, 0.4, followDim);
  // waiting: the city goes quiet
  const wait = win(t, S.WAIT, S.WAIT + 0.4, S.PIN - 0.1, S.PIN + 0.2);
  if (wait > 0 && fi === undefined) b = lerp(b, 0.18, wait);
  // the push: every shockwave that passes lights it
  if (t > S.PIN && t < S.NET + 0.5 && dy < 3.2) {
    let hit = 0;
    for (let k = 0; k < 3; k++) {
      const r = shockR(t, k);
      if (r > 0) hit = Math.max(hit, Math.exp(-Math.pow((r - dy) / 0.25, 2)) * (1 - k * 0.25));
    }
    const lit = shockR(t, 0) > dy ? 1 : 0;
    b = Math.max(b, 0.85 * lit + hit * 1.2);
    size *= 1 + hit * 0.8;
  }
  // the four who join
  const ji = JOIN_SET.get(i);
  if (ji !== undefined) {
    const j = ss(S.PUSH, S.PUSH + 0.3, t) * (1 - ss(S.NET + 0.3, S.NET + 0.8, t));
    red = Math.max(red, j);
    b = lerp(b, 1.3, j);
    size = lerp(size, 1.7, j);
  }
  // the network
  const net = win(t, S.NET, S.NET + 0.5, S.TOP - 0.5, S.TOP);
  if (net > 0) b = lerp(b, 0.8, net);
  // the beams: the city steps back
  const beams = win(t, S.TOP - 0.4, S.TOP + 0.2, S.CARD_OUT, S.CARD_OUT + 0.4);
  if (beams > 0) b = lerp(b, 0.42, beams);
  // more from the same area
  const sw = TOP[4];
  const more = win(t, S.MORE - 0.3, S.MORE, S.FOLLOW2, S.FOLLOW2 + 0.4);
  if (more > 0 && inside(i, sw.x, sw.z, 3)) {
    const k = clamp01((t - S.MORE + 0.3 - rnd(i, 9) * 1.4) / 0.25);
    red = Math.max(red, k * more);
    b = lerp(b, 1.2, k * more);
    size *= 1 + 0.6 * k * more * Math.exp(-(t - S.MORE + 0.3 - rnd(i, 9) * 1.4) * 2);
  }
  // the partner
  if (i === PARTNER) {
    const p = ss(S.PARTNER, S.PARTNER + 0.4, t);
    b = lerp(b, 1.6, p);
    size = lerp(size, 2.6 + 0.4 * Math.sin(t * 5), p);
    red = Math.max(red, p);
  } else if (t > S.PARTNER) b = lerp(b, Math.min(b, 0.35), ss(S.PARTNER, S.PARTNER + 0.5, t));

  return { b: b * born + flash * 1.6, red: red * born, size: size * (0.6 + 0.4 * born) + flash * 0.8 };
};

/** where fighter i stands at t (the four who join walk to your pin) */
const dotPos = (i: number, t: number): [number, number] => {
  const ji = JOIN_SET.get(i);
  if (ji === undefined) return PTS[i];
  const k = ease(t, joinT(ji), joinT(ji) + JOIN_D, 0, 1, Easing.inOut(Easing.cubic)) * (1 - ss(S.NET - 0.1, S.NET + 0.6, t));
  const [x, z] = PTS[i];
  // stop a few metres short of the pin, around it
  const a = (ji / JOIN.length) * Math.PI * 2 + 0.6;
  return [lerp(x, YOU[0] + Math.cos(a) * 0.07, k), lerp(z, YOU[1] + Math.sin(a) * 0.07, k)];
};

/* ---------------------------------------------------------------- shaders -- */

const ROAD_VS = /* glsl */ `
  uniform vec2 uYou;
  uniform vec2 uFocus;
  varying float vD;
  varying float vF;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    vD = distance(position.xz, uYou);
    vF = distance(position.xz, uFocus);
    gl_Position = projectionMatrix * mv;
  }
`;
const ROAD_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uA;
  uniform float uR;
  uniform float uFocusR;
  uniform float uFocusK;
  uniform float uFar;
  varying float vD;
  varying float vF;
  varying float vDepth;
  void main() {
    float rev = 1.0 - smoothstep(uR - 0.9, uR, vD);
    float front = exp(-pow((vD - uR) / 0.22, 2.0)) * step(0.02, uR) * step(uR, 26.0);
    float fog = 1.0 - smoothstep(uFar * 0.5, uFar, vDepth);
    float foc = uFocusK * (1.0 - smoothstep(uFocusR - 0.12, uFocusR, vF));
    vec3 col = uColor * uA * rev * (1.0 + foc * 1.3) + vec3(1.0, 0.28, 0.33) * front * 0.55 * uA + vec3(0.89, 0.14, 0.23) * foc * 0.12;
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
      uR: { value: 0 },
      uYou: { value: new THREE.Vector2(...YOU) },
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

const BEAM_VS = /* glsl */ `
  varying float vY;
  void main() {
    vY = uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const BEAM_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uA;
  varying float vY;
  void main() {
    float a = pow(1.0 - vY, 1.4) * uA;
    gl_FragColor = vec4(uColor * a, 1.0);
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

/* ------------------------------------------------------------- 3D parts -- */

const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.fov = cam.fov;
  camera.near = 0.02;
  camera.far = 200;
  camera.lookAt(cam.target);
  camera.updateProjectionMatrix();
  return null;
};

const City: React.FC<{ roads: Roads; t: number; cam: Cam; focus: { x: number; z: number; r: number; k: number } }> = ({ roads, t, cam, focus }) => {
  const mats = useMemo(() => ({ maj: roadMat("#D8D5CE"), mid: roadMat("#8E8C87"), min: roadMat("#56565A") }), []);
  const dist = cam.pos.distanceTo(cam.target);
  const R = igniteR(t);
  // the city steps back for the moments that are about a few people
  const quiet =
    1 -
    0.55 * win(t, 13.75, 14.2, S.GYM_OUT, S.KNOW + 0.3) -
    0.5 * win(t, S.WAIT, S.WAIT + 0.4, S.PIN - 0.1, S.PIN + 0.3) -
    0.35 * win(t, S.PARTNER, S.PARTNER + 0.5, END, END + 1);
  const A = { maj: 0.62, mid: 0.5, min: dist < 3 ? 0.62 : dist < 9 ? 0.48 : 0.34 };
  for (const key of ["maj", "mid", "min"] as const) {
    const u = mats[key].uniforms;
    u.uR.value = R;
    u.uA.value = A[key] * quiet;
    u.uFar.value = dist * 2.4 + 4;
    u.uFocus.value.set(focus.x, focus.z);
    u.uFocusR.value = focus.r;
    u.uFocusK.value = focus.k;
  }
  return (
    <group>
      <lineSegments geometry={roads.min} material={mats.min} renderOrder={1} />
      <lineSegments geometry={roads.mid} material={mats.mid} renderOrder={2} />
      <lineSegments geometry={roads.maj} material={mats.maj} renderOrder={3} />
    </group>
  );
};

const Fighters: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(NP), 1));
    g.setAttribute("aCol", new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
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
  for (let i = 0; i < NP; i++) {
    const s = dotState(i, t);
    const [x, z] = dotPos(i, t);
    pos.setXYZ(i, x, 0.012, z);
    size.setX(i, 0.05 * s.size);
    c.copy(BONE).lerp(SPARR_RED, s.red).multiplyScalar(Math.max(0, s.b));
    col.setXYZ(i, c.r, c.g, c.b);
  }
  pos.needsUpdate = true;
  size.needsUpdate = true;
  col.needsUpdate = true;
  return <points geometry={geo} material={mat} renderOrder={10} frustumCulled={false} />;
};

/** a set of line segments whose colour (= visibility, additive) is set per frame */
const useLines = (n: number) =>
  useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    const m = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    return { g, m };
  }, [n]);

const ARC_SEG = 28;
/** follow arcs: from you to each person you follow, drawn as they fly */
const Arcs: React.FC<{ t: number }> = ({ t }) => {
  const n = FOLLOW.length * ARC_SEG + ARC_SEG;
  const { g, m } = useLines(n);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const col = g.getAttribute("color") as THREE.BufferAttribute;
  const c = new THREE.Color();
  const arc = (k: number, from: [number, number], to: [number, number], prog: number, alpha: number, pulse: number) => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const lift = 0.12 + len * 0.28;
    const P = (u: number) => [lerp(from[0], to[0], u), 0.012 + 4 * u * (1 - u) * lift, lerp(from[1], to[1], u)] as const;
    for (let s = 0; s < ARC_SEG; s++) {
      const u0 = s / ARC_SEG;
      const u1 = (s + 1) / ARC_SEG;
      const a = P(u0);
      const b = P(u1);
      const v = (k * ARC_SEG + s) * 2;
      pos.setXYZ(v, a[0], a[1], a[2]);
      pos.setXYZ(v + 1, b[0], b[1], b[2]);
      const shown = u1 <= prog ? 1 : 0;
      const head = prog > 0.001 && prog < 1 ? Math.exp(-Math.pow((u1 - prog) / 0.08, 2)) : 0;
      const pl = pulse > 0 ? Math.exp(-Math.pow((u1 - pulse) / 0.1, 2)) : 0;
      c.copy(SPARR_RED).lerp(BONE, head * 0.7 + pl * 0.6).multiplyScalar(alpha * (shown * 0.85 + head * 1.4 + pl * 1.6));
      col.setXYZ(v, c.r, c.g, c.b);
      col.setXYZ(v + 1, c.r, c.g, c.b);
    }
  };
  const vis = (1 - ss(S.WAIT - 0.2, S.WAIT + 0.3, t)) + win(t, S.PIN, S.PIN + 0.4, S.TOP - 0.6, S.TOP) * 0.4 + ss(S.FOLLOW2, S.FOLLOW2 + 0.3, t) * (1 - 0.6 * ss(S.PARTNER, S.PARTNER + 0.5, t));
  FOLLOW.forEach((d, i) => {
    const prog = ease(t, arcT(i), arcT(i) + 0.38, 0, 1, Easing.out(Easing.quad));
    const pulse = t > S.FOLLOW2 ? clamp01((t - S.FOLLOW2 - i * 0.07) / 0.6) : 0;
    arc(i, YOU, PTS[d], prog, Math.min(1, vis), pulse > 0 && pulse < 1 ? pulse : 0);
  });
  // you and the partner, at the end
  const pp = ease(t, S.PARTNER + 0.3, S.CLOSER, 0, 1, Easing.inOut(Easing.cubic));
  arc(FOLLOW.length, YOU, PTS[PARTNER], pp, 1.3 * (1 - ss(S.CTA, S.CTA + 0.5, t)), 0);
  pos.needsUpdate = true;
  col.needsUpdate = true;
  return <lineSegments geometry={g} material={m} renderOrder={8} frustumCulled={false} />;
};

/** the follow graph spreading over the city */
const Network: React.FC<{ t: number }> = ({ t }) => {
  const { g, m } = useLines(EDGES.length);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const col = g.getAttribute("color") as THREE.BufferAttribute;
  const c = new THREE.Color();
  const fade = win(t, S.NET, S.NET + 0.2, S.CARD_OUT, S.CARD_OUT + 0.5);
  const dimmed = 1 - 0.55 * ss(S.TOP - 0.4, S.TOP + 0.2, t);
  EDGES.forEach(([a, b], j) => {
    const v = j * 2;
    pos.setXYZ(v, PTS[a][0], 0.01, PTS[a][1]);
    pos.setXYZ(v + 1, PTS[b][0], 0.01, PTS[b][1]);
    const age = t - edgeT(j);
    const on = clamp01(age / 0.18);
    const hot = Math.exp(-Math.max(0, age) * 3) * on;
    c.copy(SPARR_RED).lerp(BONE, 0.2 + hot * 0.6).multiplyScalar((0.5 * on + hot * 1.2) * fade * dimmed);
    col.setXYZ(v, c.r, c.g, c.b);
    col.setXYZ(v + 1, c.r, c.g, c.b);
  });
  pos.needsUpdate = true;
  col.needsUpdate = true;
  return <lineSegments geometry={g} material={m} renderOrder={7} frustumCulled={false} />;
};

/** the same three: you and them, a closed loop with a light going round it */
const Crew: React.FC<{ t: number }> = ({ t }) => {
  const loop: [number, number][] = [YOU, PTS[CREW[0]], PTS[CREW[1]], PTS[CREW[2]]];
  const { g, m } = useLines(4);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const col = g.getAttribute("color") as THREE.BufferAttribute;
  const a = win(t, 14.0, 14.4, S.GYM_OUT, S.KNOW + 0.2) + 0.5 * win(t, S.STUCK, S.STUCK + 0.2, 46.2, 46.7);
  const c = SPARR_RED.clone().multiplyScalar(a * 0.9);
  for (let s = 0; s < 4; s++) {
    const p = loop[s];
    const q = loop[(s + 1) % 4];
    pos.setXYZ(s * 2, p[0], 0.012, p[1]);
    pos.setXYZ(s * 2 + 1, q[0], 0.012, q[1]);
    col.setXYZ(s * 2, c.r, c.g, c.b);
    col.setXYZ(s * 2 + 1, c.r, c.g, c.b);
  }
  pos.needsUpdate = true;
  col.needsUpdate = true;
  // the light runs the loop, one lap per «كل مرة»
  const lap = ((t - 14.0) / 0.7) % 1;
  const seg = Math.floor(lap * 4);
  const f = lap * 4 - seg;
  const p = loop[seg % 4];
  const q = loop[(seg + 1) % 4];
  return (
    <>
      <lineSegments geometry={g} material={m} renderOrder={8} frustumCulled={false} />
      {a > 0.02 ? <Glow p={[lerp(p[0], q[0], f), 0.03, lerp(p[1], q[1], f)]} size={0.35} color="#FF6070" alpha={a * 0.9} /> : null}
    </>
  );
};

const Ring: React.FC<{ x: number; z: number; r: number; w: number; a: number; color?: string; theta?: number }> = ({ x, z, r, w, a, color = RED, theta = Math.PI * 2 }) =>
  a <= 0.005 || r <= 0.01 ? null : (
    <mesh position={[x, 0.008, z]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} renderOrder={6}>
      <ringGeometry args={[Math.max(0.001, r - w / 2), r + w / 2, 160, 1, 0, theta]} />
      <meshBasicMaterial color={color} transparent opacity={a} blending={THREE.AdditiveBlending} depthWrite={false} depthTest={false} side={THREE.DoubleSide} />
    </mesh>
  );

const Disc: React.FC<{ x: number; z: number; r: number; a: number }> = ({ x, z, r, a }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: UV_VS,
        fragmentShader: DISC_FS,
        uniforms: { uColor: { value: new THREE.Color("#C21026") }, uA: { value: 0 } },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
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
      <mesh scale={[r * 0.6, h * 1.02, r * 0.6]} position={[0, (h * 1.02) / 2, 0]} material={mats[1]} renderOrder={9}>
        <cylinderGeometry args={[1, 1, 1, 12, 1, true]} />
      </mesh>
      <Glow p={[0, 0.02, 0]} size={r * 16} color="#FF3B52" alpha={a * 0.55} />
      <Glow p={[0, h, 0]} size={r * 7} color="#FFB0B8" alpha={a * 0.5} />
    </group>
  );
};

/** heights in the beam overview: 34 fighters ≈ 2.6 km of light */
const BEAM_K = 2.6 / 34;
const topBeam = (i: number, t: number) => {
  const s = ACTIVE[i];
  let h = 0;
  let a = 0;
  if (s) {
    const w = win(t, s.n - 0.35, s.n - 0.1, s.t1 - 0.3, s.t1);
    h = Math.max(h, spring(t, s.n - 0.35, 0, TOP[i].n * BEAM_K * 0.55, 1.6, 0.5) * (w > 0 ? 1 : 0));
    a = Math.max(a, w);
  }
  const t0 = S.TOP + i * 0.26;
  const wo = win(t, t0 - 0.05, t0 + 0.1, S.CARD_OUT - 0.1, S.CARD_OUT + 0.3);
  if (wo > 0) {
    h = Math.max(h, spring(t, t0, 0, TOP[i].n * BEAM_K, 1.4, 0.5));
    a = Math.max(a, wo);
  }
  if (i === 4) {
    const wm = win(t, S.MORE - 0.6, S.MORE - 0.2, S.FOLLOW2, S.FOLLOW2 + 0.4);
    if (wm > 0) {
      h = Math.max(h, TOP[i].n * BEAM_K * 0.5 + ease(t, S.MORE - 0.2, S.MORE + 1.6, 0, 0.9, Easing.out(Easing.cubic)));
      a = Math.max(a, wm);
    }
  }
  return { h, a };
};
const restBeam = (i: number, t: number) => {
  const t0 = S.REST + i * 0.12;
  const w = win(t, t0, t0 + 0.15, S.CARD_OUT - 0.1, S.CARD_OUT + 0.3);
  return { h: spring(t, t0, 0, 0.75, 1.6, 0.5), a: w * 0.7 };
};

/* -------------------------------------------------------------- overlays -- */

type Proj = (x: number, y: number, z: number) => { x: number; y: number; ok: boolean };
const projector =
  (cam: Cam): Proj =>
  (x, y, z) => {
    const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.02, 200);
    c.position.copy(cam.pos);
    c.lookAt(cam.target);
    c.updateMatrixWorld();
    const v = new THREE.Vector3(x, y, z).project(c);
    return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920, ok: v.z < 1 };
  };

const ChunkView: React.FC<{ c: Chunk; t: number; lift: number }> = ({ c, t, lift }) => {
  const t0 = c.words[0].t;
  if (t < t0 - 0.05 || t > c.end + 0.01) return null;
  const out = 1 - ease(t, c.end - 0.12, c.end, 0, 1, Easing.in(Easing.quad));
  const size = c.big ? 150 : c.words.length > 4 ? 76 : 86;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: `0 70px ${lift}px` }}>
      <div
        style={{
          direction: "rtl",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: Math.round(size * 0.28),
          maxWidth: 940,
          opacity: out,
          transform: `translateY(${(1 - out) * -12}px)`,
        }}
      >
        {c.words.map((w, i) => {
          const p = ease(t, w.t - 0.03, w.t + 0.11);
          const live = t >= w.t && (i === c.words.length - 1 || t < c.words[i + 1].t);
          const pop = w.hot ? ease(t, w.t, w.t + 0.22, 1.2, 1, Easing.out(Easing.back(2.2))) : 1;
          return (
            <span
              key={i}
              style={{
                fontFamily: ALEX,
                fontWeight: c.big ? 900 : 800,
                fontSize: size,
                lineHeight: 1.22,
                color: w.hot ? RED : C.bone,
                opacity: p,
                display: "inline-block",
                whiteSpace: "nowrap",
                transform: `translateY(${(1 - p) * 18}px) scale(${(live && !c.big ? 1.04 : 1) * (p >= 1 ? pop : 1)})`,
                filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                textShadow: `0 3px 28px ${C.ia(0.95)}, 0 1px 3px ${C.ia(0.95)}`,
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

const Pill: React.FC<{ x: number; y: number; a: number; children: React.ReactNode; red?: boolean; size?: number; tail?: boolean; style?: React.CSSProperties }> = ({
  x,
  y,
  a,
  children,
  red = false,
  size = 40,
  tail = false,
  style,
}) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${0.8 + 0.2 * a})`, transformOrigin: "50% 100%", opacity: Math.min(1, a) }}>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 800,
          fontSize: size,
          color: C.bone,
          direction: "rtl",
          whiteSpace: "nowrap",
          padding: `${size * 0.22}px ${size * 0.6}px`,
          borderRadius: 999,
          background: red ? "#C8102E" : "#111112",
          border: `2px solid ${red ? "rgba(255,255,255,0.18)" : C.ba(0.22)}`,
          boxShadow: red ? `0 10px 40px ${C.ra(0.55)}` : `0 10px 30px ${C.ia(0.7)}`,
          display: "flex",
          alignItems: "center",
          gap: size * 0.3,
          ...style,
        }}
      >
        {children}
      </div>
      {tail ? (
        <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "12px solid transparent", borderRight: "12px solid transparent", borderTop: `14px solid ${red ? "#C8102E" : "#111112"}` }} />
      ) : null}
    </div>
  );

/** the area cards in the opening: name, then the number counting up to the measured count */
const AreaCard: React.FC<{ t: number; P: Proj }> = ({ t, P }) => (
  <>
    {ACTIVE.map((s, i) => {
      const a = win(t, s.n - 0.25, s.n, s.t1 - 0.25, s.t1);
      if (a <= 0.01) return null;
      const b = topBeam(i, t);
      const p = P(s.a.x, b.h + 0.1, s.a.z);
      const n = Math.round(ease(t, s.n - 0.1, s.n + 0.45, 0, s.a.n, Easing.out(Easing.cubic)));
      const pop = spring(t, s.n, 0.6, 1, 2.2, 0.35);
      return (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%, -100%) scale(${pop})`, transformOrigin: "50% 100%", opacity: a, textAlign: "center", direction: "rtl" }}>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 190, lineHeight: 0.95, color: C.bone, textShadow: `0 6px 40px ${C.ia(0.9)}` }}>{n}</div>
          <div style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 50, color: C.bone, marginTop: 4, whiteSpace: "nowrap", textShadow: `0 3px 20px ${C.ia(0.95)}` }}>
            {s.a.ar}
          </div>
          <div style={{ fontFamily: ALEX, fontWeight: 600, fontSize: 32, color: C.steel, marginTop: 4, whiteSpace: "nowrap" }}>مقاتل على سبار · ضمن 3 كم</div>
        </div>
      );
    })}
  </>
);

/** the overview labels: the ten with their numbers, the rest by name */
const BeamLabels: React.FC<{ t: number; P: Proj }> = ({ t, P }) => (
  <>
    {TOP.map((ar, i) => {
      const b = topBeam(i, t);
      const t0 = S.TOP + i * 0.26;
      const a = win(t, t0 + 0.15, t0 + 0.35, S.CARD - 0.2, S.CARD + 0.1);
      if (a <= 0.01) return null;
      const p = P(ar.x, b.h, ar.z);
      return (
        <Pill key={i} x={p.x} y={p.y - 6} a={a} size={i < 3 ? 34 : 28} red={i === 0}>
          <span style={{ fontWeight: 900 }}>{ar.n}</span>
          <span style={{ fontWeight: 700, opacity: 0.9 }}>{ar.ar}</span>
        </Pill>
      );
    })}
    {REST.map((ar, i) => {
      const b = restBeam(i, t);
      const a = b.a * (1 - ss(S.CARD - 0.2, S.CARD + 0.1, t));
      if (a <= 0.01) return null;
      const p = P(ar.x, b.h, ar.z);
      return (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y - 8, transform: "translate(-50%,-100%)", opacity: a * 0.85, fontFamily: ALEX, fontWeight: 600, fontSize: 24, color: C.steel, whiteSpace: "nowrap", textShadow: `0 2px 10px ${C.ia(1)}` }}>
          {ar.ar}
        </div>
      );
    })}
  </>
);

const Avatar: React.FC<{ n: number; size: number; ring?: string }> = ({ n, size, ring = C.bone }) => (
  <Img
    src={staticFile(`reel-compete/av_a${n}.jpg`)}
    style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: `${Math.max(3, size * 0.06)}px solid ${ring}`, boxShadow: `0 8px 24px ${C.ia(0.7)}`, flex: "none" }}
  />
);

/** you, your three, the gyms you already know about, the session pin, the joiners, the partner */
const MapMarks: React.FC<{ t: number; P: Proj }> = ({ t, P }) => {
  const you = P(YOU[0], 0.01, YOU[1]);
  const youA = win(t, 0.9, 1.3, END - 0.6, END) * (1 - win(t, S.TOP - 0.4, S.TOP, S.MORE + 1.6, S.FOLLOW2 + 0.2) * 0.9);
  const youChip = win(t, 1.0, 1.4, 2.5, 2.8) + win(t, S.AROUND, S.AROUND + 0.3, 13.6, 13.9) + win(t, S.WAIT + 0.1, S.WAIT + 0.4, S.PHONE2 - 0.15, S.PHONE2);
  const crewA = win(t, 14.25, 14.6, S.GYM - 0.1, S.GYM + 0.2);
  // days flip, the people don't
  const DAYS = ["السبت", "الاثنين", "الأربعاء", "السبت", "الاثنين"];
  const day = DAYS[Math.min(DAYS.length - 1, Math.max(0, Math.floor((t - 14.4) / 0.42)))];
  const gyms = [
    { d: [0.9, -0.55], l: "A" },
    { d: [-1.1, -0.2], l: "K" },
    { d: [0.2, 0.95], l: "I" },
  ];
  const pin = win(t, S.PIN, S.PIN + 0.1, S.NET - 0.2, S.NET + 0.2);
  const pinY = spring(t, S.PIN, -120, 0, 1.6, 0.4);
  const joined = JOIN.filter((_, k) => t > joinT(k) + JOIN_D).length;
  const waitDots = win(t, S.WAIT + 0.3, S.WAIT + 0.6, S.PHONE2 - 0.15, S.PHONE2);
  const partner = P(PTS[PARTNER][0], 0.01, PTS[PARTNER][1]);
  const pa = win(t, S.PARTNER + 0.2, S.PARTNER + 0.5, S.CTA, S.CTA + 0.3);
  const km = interpolate(t, [S.PARTNER + 0.3, S.CLOSER + 0.2], [3.0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const near = t > S.CLOSER + 0.2;
  return (
    <>
      {/* you */}
      {youA > 0.01 ? (
        <div style={{ position: "absolute", left: you.x, top: you.y, transform: "translate(-50%,-50%)", opacity: youA }}>
          <div style={{ position: "absolute", left: -60, top: -60, width: 120, height: 120, borderRadius: "50%", background: C.ra(0.18 + 0.1 * Math.sin(t * 4)), border: `2px solid ${C.ra(0.4)}` }} />
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: RED, border: "5px solid #fff", boxShadow: `0 0 30px ${C.ra(0.9)}` }} />
        </div>
      ) : null}
      <Pill x={you.x} y={you.y - 46} a={Math.min(1, youChip)} size={38} red tail>
        إنت
      </Pill>
      {waitDots > 0.01 ? (
        <Pill x={you.x} y={you.y - 46} a={waitDots} size={40} tail>
          <span style={{ letterSpacing: 6 }}>{".".repeat(1 + (Math.floor(t * 3) % 3))}</span>
        </Pill>
      ) : null}
      {/* the same three */}
      {CREW.map((d, k) => {
        const p = P(PTS[d][0], 0.01, PTS[d][1]);
        const a = crewA * ss(14.25 + k * 0.1, 14.45 + k * 0.1, t);
        return a > 0.01 ? (
          <div key={k} style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-115%) scale(${0.7 + 0.3 * a})`, opacity: a }}>
            <Avatar n={[2, 5, 8][k]} size={92} ring={C.bone} />
          </div>
        ) : null;
      })}
      {crewA > 0.01 ? (
        <Pill x={540} y={330} a={crewA} size={44}>
          <span style={{ color: C.steel, fontWeight: 600 }}>{day}</span>
          <span>·</span>
          <span>نفس الشباب</span>
        </Pill>
      ) : null}
      {/* the gyms — the idea is not another one */}
      {gyms.map((g, k) => {
        const p = P(YOU[0] + g.d[0], 0.01, YOU[1] + g.d[1]);
        const a = win(t, S.GYM + 0.25 + k * 0.12, S.GYM + 0.45 + k * 0.12, S.GYM_OUT, S.GYM_OUT + 0.35);
        if (a <= 0.01) return null;
        const sink = ease(t, S.GYM_OUT, S.GYM_OUT + 0.35, 0, 40);
        return (
          <div key={k} style={{ position: "absolute", left: p.x, top: p.y + sink, transform: `translate(-50%,-100%) scale(${0.6 + 0.4 * a})`, opacity: a, filter: t > S.GYM_OUT ? "grayscale(1)" : undefined }}>
            <div style={{ width: 96, height: 96, borderRadius: 22, background: "#1A1A1C", border: `3px solid ${C.ba(0.5)}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ALEX, fontWeight: 600, fontSize: 52, color: C.bone, boxShadow: `inset -14px -14px 0 -10px ${RED}` }}>
              {g.l}
            </div>
          </div>
        );
      })}
      {/* your session */}
      {pin > 0.01 ? (
        <div style={{ position: "absolute", left: you.x, top: you.y - 40 + pinY, transform: "translate(-50%,-100%)", opacity: pin, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#C8102E", padding: "12px 26px", borderRadius: 999, boxShadow: `0 0 0 8px ${C.ra(0.25)}, 0 14px 40px ${C.ra(0.5)}`, direction: "rtl" }}>
            <span style={{ width: 14, height: 14, borderRadius: "50%", background: "#fff" }} />
            <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: "#fff", whiteSpace: "nowrap" }}>سبارينغ · 19:30</span>
          </div>
          <div style={{ width: 0, height: 0, borderLeft: "13px solid transparent", borderRight: "13px solid transparent", borderTop: "15px solid #C8102E" }} />
          {joined > 0 ? (
            <div style={{ position: "absolute", top: "100%", marginTop: 26, display: "flex", alignItems: "center", gap: 12, direction: "rtl" }}>
              <div style={{ display: "flex" }}>
                {JOIN.slice(0, joined).map((_, k) => (
                  <div key={k} style={{ marginLeft: k ? -22 : 0, transform: `scale(${spring(t, joinT(k) + JOIN_D, 0.4, 1, 2.4, 0.35)})` }}>
                    <Avatar n={[1, 3, 6, 9][k]} size={70} ring="#111" />
                  </div>
                ))}
              </div>
              <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 36, color: C.bone, background: "#111112", padding: "6px 18px", borderRadius: 999, whiteSpace: "nowrap" }}>
                انضم {joined}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
      {/* the partner */}
      <Pill x={partner.x} y={partner.y - 40} a={pa} size={44} red={near} tail>
        <span style={{ direction: "ltr", fontWeight: 900 }}>{km.toFixed(1)}</span>
        <span>كم منك</span>
      </Pill>
    </>
  );
};

/** the three timer pills: the people you follow, hosting near you */
const FollowSessions: React.FC<{ t: number; P: Proj }> = ({ t, P }) => {
  const L = [
    { d: FOLLOW[1], s: "18:30" },
    { d: FOLLOW[4], s: "19:00" },
    { d: FOLLOW[2], s: "الأحد 18:00" },
  ];
  return (
    <>
      {L.map((l, k) => {
        const a = win(t, S.EASIER + 0.1 + k * 0.25, S.EASIER + 0.3 + k * 0.25, S.WAIT - 0.2, S.WAIT + 0.1);
        const p = P(PTS[l.d][0], 0.01, PTS[l.d][1]);
        return (
          <Pill key={k} x={p.x} y={p.y - 22} a={a} size={36} tail>
            <span style={{ direction: "ltr" }}>{l.s}</span>
          </Pill>
        );
      })}
    </>
  );
};

const Counter: React.FC<{ t: number }> = ({ t }) => {
  const n = FOLLOW.filter((_, i) => t > arcT(i) + 0.3).length;
  const a = win(t, S.ARCS + 0.25, S.ARCS + 0.45, S.WAIT - 0.2, S.WAIT + 0.1);
  if (a <= 0.01) return null;
  const bump = n ? spring(t, arcT(n - 1) + 0.3, 1.15, 1, 3, 0.35) : 1;
  return (
    <div style={{ position: "absolute", top: 250, width: "100%", display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, direction: "rtl", background: C.ia(0.8), border: `2px solid ${C.ba(0.16)}`, padding: "14px 40px", borderRadius: 999, transform: `scale(${bump})` }}>
        <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 44, color: C.steel }}>تتابع</span>
        <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 70, color: C.bone, minWidth: 80, textAlign: "center" }}>{n}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------- the phone -- */

const SCREEN_W = 552;
const SCREEN_H = Math.round((SCREEN_W * 2532) / 1170);

const Tap: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const a = win(t, at - 0.35, at - 0.2, at + 0.3, at + 0.5);
  if (a <= 0.01) return null;
  const press = 1 - 0.18 * win(t, at - 0.06, at, at + 0.06, at + 0.16);
  const rip = clamp01((t - at) / 0.45);
  return (
    <>
      {t > at ? (
        <div style={{ position: "absolute", left: x * SCREEN_W, top: y * SCREEN_H, width: 200 * rip, height: 200 * rip, transform: "translate(-50%,-50%)", borderRadius: "50%", border: `4px solid rgba(255,255,255,${0.9 * (1 - rip)})` }} />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: x * SCREEN_W,
          top: y * SCREEN_H,
          width: 74,
          height: 74,
          transform: `translate(-50%,-50%) scale(${press})`,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.55)",
          border: "3px solid rgba(255,255,255,0.95)",
          boxShadow: "0 6px 24px rgba(0,0,0,0.35)",
          opacity: a,
        }}
      />
    </>
  );
};

const Phone: React.FC<{ t: number; t0: number; t1: number; children: React.ReactNode }> = ({ t, t0, t1, children }) => {
  const a = win(t, t0, t0 + 0.2, t1 - 0.2, t1);
  if (a <= 0.01) return null;
  const y = spring(t, t0, 1400, 0, 1.3, 0.62);
  const out = ease(t, t1 - 0.3, t1, 0, 1, Easing.in(Easing.cubic));
  const ry = lerp(-16, -4, ease(t, t0, t0 + 1.2)) + noiseless(t) - out * 30;
  return (
    <AbsoluteFill style={{ perspective: 2600, alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 120,
          width: SCREEN_W + 30,
          height: SCREEN_H + 30,
          borderRadius: 86,
          background: "#0B0B0C",
          border: "3px solid #3A3A3D",
          boxShadow: `0 60px 120px ${C.ia(0.9)}, 0 0 0 1px #000`,
          transform: `translateY(${y + out * -200}px) rotateY(${ry}deg) rotateX(${lerp(8, 3, ease(t, t0, t0 + 1.2))}deg) scale(${1 - out * 0.15})`,
          opacity: Math.min(1, a * 1.2),
          padding: 15,
        }}
      >
        <div style={{ position: "relative", width: SCREEN_W, height: SCREEN_H, borderRadius: 72, overflow: "hidden", background: "#F2F1EE" }}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};
const noiseless = (t: number) => Math.sin(t * 0.9) * 1.5;

const Screen: React.FC<{ src: string; a?: number; y?: number }> = ({ src, a = 1, y = 0 }) =>
  a <= 0.01 ? null : <Img src={staticFile(`reel-near/${src}`)} style={{ position: "absolute", left: 0, top: y, width: SCREEN_W, height: SCREEN_H, opacity: a }} />;

const FollowPhone: React.FC<{ t: number }> = ({ t }) => {
  const done = t > S.TAP_FOLLOW;
  const pop = spring(t, S.TAP_FOLLOW, 0.85, 1, 2.6, 0.4);
  return (
    <Phone t={t} t0={S.PHONE1} t1={S.PHONE1_OUT}>
      <Screen src="ar_28-profile-other.jpg" />
      {done ? (
        <div
          style={{
            position: "absolute",
            left: (541 / 924) * SCREEN_W,
            top: (820 / 2000) * SCREEN_H,
            width: (335 / 924) * SCREEN_W,
            height: (94 / 2000) * SCREEN_H,
            borderRadius: 14,
            background: "#F2F1EE",
            border: "2.5px solid #141414",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            direction: "rtl",
            transform: `scale(${pop})`,
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24">
            <path d="M4 12.5l5 5L20 6.5" stroke="#141414" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 25, color: "#141414" }}>تتابعه</span>
        </div>
      ) : null}
      <Tap t={t} at={S.TAP_FOLLOW} x={0.765} y={0.433} />
    </Phone>
  );
};

const HostPhone: React.FC<{ t: number }> = ({ t }) => {
  const up = ease(t, S.PUBLISHED, S.PUBLISHED + 0.35, SCREEN_H, 0, Easing.out(Easing.cubic));
  return (
    <Phone t={t} t0={S.PHONE2} t1={S.PHONE2_OUT}>
      <Screen src="ar_08-map.jpg" />
      {t > S.PUBLISHED ? <Screen src="ar_17-host-invite.jpg" y={up} /> : null}
      <Tap t={t} at={S.TAP_HOST} x={0.205} y={0.793} />
    </Phone>
  );
};

/** the lock-screen banner the people near you get (SESSION_NEARBY's Arabic title) */
const Notification: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S.PUSH, S.PUSH + 0.15, 39.0, 39.3);
  if (a <= 0.01) return null;
  const y = spring(t, S.PUSH, -260, 0, 1.6, 0.55);
  const out = ease(t, 39.0, 39.3, 0, -260, Easing.in(Easing.cubic));
  return (
    <div style={{ position: "absolute", top: 110 + y + out, left: 50, right: 50, opacity: a }}>
      <div
        style={{
          direction: "rtl",
          display: "flex",
          gap: 26,
          alignItems: "center",
          padding: "28px 32px",
          borderRadius: 46,
          background: "rgba(38,38,40,0.94)",
          border: `1.5px solid ${C.ba(0.12)}`,
          boxShadow: `0 30px 80px ${C.ia(0.85)}`,
        }}
      >
        <Img src={staticFile("reel-compete/appicon.png")} style={{ width: 96, height: 96, borderRadius: 22, flex: "none" }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 38, color: C.bone }}>جلسة قريبة منك</span>
            <span style={{ fontFamily: ALEX, fontWeight: 500, fontSize: 28, color: C.steel }}>الآن</span>
          </div>
          <div style={{ fontFamily: ALEX, fontWeight: 500, fontSize: 33, color: "#CFCDC8", marginTop: 6, lineHeight: 1.35 }}>
            سبارينغ على بُعد <span style={{ direction: "ltr", unicodeBidi: "isolate" }}>1.2</span> كم منك. اليوم، <span style={{ direction: "ltr", unicodeBidi: "isolate" }}>7:30</span> م.
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------- the post -- */

const PostCard: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S.CARD - 0.1, S.CARD + 0.1, S.CARD_OUT - 0.2, S.CARD_OUT);
  if (a <= 0.01) return null;
  const y = spring(t, S.CARD - 0.1, 1500, 0, 1.3, 0.62) + ease(t, S.CARD_OUT - 0.3, S.CARD_OUT, 0, 1400, Easing.in(Easing.cubic));
  // the highlight scans down and settles on one area — «شوف منطقتك»
  const scan = interpolate(t, [54.3, 54.95, 55.25], [0, 6.3, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const ROW = 88;
  const heart = clamp01((t - S.LIKE) / 0.5);
  const hs = t < S.LIKE ? 0 : spring(t, S.LIKE, 0, 1, 2.0, 0.32);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 170 + y,
          width: 900,
          borderRadius: 48,
          background: "#141416",
          border: `2px solid ${C.ba(0.12)}`,
          boxShadow: `0 50px 120px ${C.ia(0.9)}`,
          padding: "44px 48px 40px",
          direction: "rtl",
          opacity: Math.min(1, a * 1.3),
        }}
      >
        <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 52, color: C.bone, lineHeight: 1.15, whiteSpace: "nowrap" }}>مقاتلين سبار حسب المنطقة</div>
        <div style={{ fontFamily: ALEX, fontWeight: 600, fontSize: 30, color: C.steel, marginTop: 10 }}>عمّان · ضمن 3 كم من كل منطقة</div>
        <div style={{ position: "relative", marginTop: 30 }}>
          <div style={{ position: "absolute", left: -18, right: -18, top: scan * ROW, height: ROW, borderRadius: 22, background: C.ra(0.22), border: `2px solid ${C.ra(0.7)}`, opacity: ss(54.25, 54.4, t) }} />
          {TOP.map((r, i) => (
            <div key={i} style={{ position: "relative", height: ROW, display: "flex", alignItems: "center", gap: 22 }}>
              <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 32, color: C.steel, width: 44, textAlign: "center" }}>{i + 1}</span>
              <span style={{ fontFamily: ALEX, fontWeight: 800, fontSize: 40, color: C.bone, width: 330, whiteSpace: "nowrap" }}>{r.ar}</span>
              <div style={{ flex: 1, height: 14, borderRadius: 7, background: "#232326" }}>
                <div style={{ width: `${(r.n / 34) * 100 * ease(t, S.CARD + 0.1 + i * 0.05, S.CARD + 0.6 + i * 0.05)}%`, height: "100%", borderRadius: 7, background: i === 0 ? RED : "#5A5A5E" }} />
              </div>
              <span style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 42, color: C.bone, width: 70, textAlign: "left" }}>{r.n}</span>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: ALEX, fontWeight: 600, fontSize: 30, color: C.steel, marginTop: 22 }}>وباقي المناطق بالكابشن</div>
        {/* the like */}
        <div style={{ position: "absolute", left: 40, bottom: 34, display: "flex", alignItems: "center", gap: 14 }}>
          <svg width="74" height="74" viewBox="0 0 24 24" style={{ transform: `scale(${t > S.LIKE ? spring(t, S.LIKE, 1.5, 1, 3, 0.3) : 1})` }}>
            <path
              d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
              fill={t > S.LIKE ? RED : "none"}
              stroke={t > S.LIKE ? RED : C.bone}
              strokeWidth="1.8"
            />
          </svg>
        </div>
      </div>
      {/* the big heart */}
      {t > S.LIKE && heart < 1 ? (
        <div style={{ position: "absolute", top: 700, left: 540, transform: `translate(-50%,-50%) scale(${hs * 1.0})`, opacity: 1 - ss(0.55, 1, heart) }}>
          <svg width="420" height="420" viewBox="0 0 24 24" style={{ filter: `drop-shadow(0 20px 60px ${C.ra(0.7)})` }}>
            <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill={RED} />
          </svg>
          {Array.from({ length: 14 }).map((_, i) => {
            const ang = (i / 14) * Math.PI * 2 + rnd(i, 3);
            const r = 120 + ease(t, S.LIKE, S.LIKE + 0.6, 0, 260 + rnd(i, 4) * 120);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 210 + Math.cos(ang) * r,
                  top: 210 + Math.sin(ang) * r,
                  width: 22 - i % 3 * 5,
                  height: 22 - i % 3 * 5,
                  borderRadius: "50%",
                  background: i % 2 ? RED : C.bone,
                  transform: "translate(-50%,-50%)",
                  opacity: 1 - heart,
                }}
              />
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- the close -- */

const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ss(S.CTA - 0.1, S.CTA + 0.35, t);
  if (a <= 0.01) return null;
  const drop = spring(t, S.CTA + 0.1, -380, 0, 1.4, 0.4);
  const mark = ease(t, S.CTA + 0.5, S.CTA + 0.8);
  const stores = ease(t, S.CTA + 0.8, S.CTA + 1.1);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <AbsoluteFill style={{ background: C.ia(0.72 * a) }} />
      <Img src={staticFile("reel-compete/appicon.png")} style={{ position: "absolute", top: 560 + drop, width: 300, height: 300, borderRadius: 68, boxShadow: `0 30px 90px ${C.ia(0.85)}`, opacity: a }} />
      <Img src={staticFile("reel-ar/wordmark_white.png")} style={{ position: "absolute", top: 920, width: 440, opacity: mark, transform: `translateY(${(1 - mark) * 20}px)` }} />
      <div style={{ position: "absolute", top: 1050, fontFamily: ALEX, fontWeight: 600, fontSize: 34, color: C.steel, opacity: stores, direction: "ltr" }}>App Store · Google Play</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ reel -- */

const focusAt = (t: number) => {
  for (const s of ACTIVE) {
    const w = win(t, s.t0, s.t0 + 0.2, s.t1 - 0.25, s.t1);
    if (w > 0) return { x: s.a.x, z: s.a.z, r: 3 * clamp01((t - s.t0 - 0.15) / 0.55), k: w };
  }
  const wide = win(t, S.WIDEN, S.WIDEN + 0.2, S.PHONE1, S.PHONE1 + 0.4);
  if (wide > 0) return { x: YOU[0], z: YOU[1], r: crewR(t), k: wide * 0.8 };
  const push = win(t, S.PIN + 0.2, S.PIN + 0.5, S.NET - 0.3, S.NET + 0.2);
  if (push > 0) return { x: YOU[0], z: YOU[1], r: Math.min(3.2, shockR(t, 0)), k: push * 0.7 };
  const sw = TOP[4];
  const more = win(t, S.MORE - 0.4, S.MORE, S.FOLLOW2, S.FOLLOW2 + 0.4);
  if (more > 0) return { x: sw.x, z: sw.z, r: 3, k: more * 0.7 };
  return { x: 0, z: 0, r: 0, k: 0 };
};

const Stage: React.FC<{ roads: Roads; t: number; cover?: boolean }> = ({ roads, t, cover = false }) => {
  const cam = camAt(t);
  const P = projector(cam);
  const blur = cover ? 0 : Math.min(7, Math.max(0, camSpeed(t) - 0.8) * 2.2);
  const focus = focusAt(t);
  const phoneDim = win(t, S.PHONE1, S.PHONE1 + 0.3, S.PHONE1_OUT - 0.25, S.PHONE1_OUT) + win(t, S.PHONE2, S.PHONE2 + 0.3, S.PHONE2_OUT - 0.25, S.PHONE2_OUT) + win(t, S.CARD - 0.1, S.CARD + 0.2, S.CARD_OUT - 0.25, S.CARD_OUT);
  // a black dip on the cold open, so the first light is the first thing
  const open = cover ? 0 : 1 - ss(0, 0.12, t);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% 45%, #17181B 0%, ${C.ink} 75%)` }} />
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ fov: 40, near: 0.02, far: 200, position: [0, 5, 5] }}
        gl={{ antialias: true, alpha: false }}
        style={{ filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined }}
      >
        <color attach="background" args={["#0E0F11"]} />
        <CameraRig cam={cam} />
        <City roads={roads} t={t} cam={cam} focus={focus} />
        {/* the named areas' rings */}
        {ACTIVE.map((s, i) => {
          const w = win(t, s.t0, s.t0 + 0.2, s.t1 - 0.25, s.t1);
          const r = 3 * ease(t, s.t0 + 0.15, s.t0 + 0.7, 0, 1, Easing.out(Easing.cubic));
          return (
            <React.Fragment key={i}>
              <Ring x={s.a.x} z={s.a.z} r={r} w={0.05} a={w * 0.95} />
              <Disc x={s.a.x} z={s.a.z} r={r} a={w * 0.32} />
            </React.Fragment>
          );
        })}
        {/* your circle: the same three, then wider */}
        <Ring x={YOU[0]} z={YOU[1]} r={crewR(t)} w={t < S.WIDEN ? 0.025 : 0.05} a={win(t, 14.0, 14.4, S.PHONE1, S.PHONE1 + 0.4) * (t < S.WIDEN ? 0.7 : 0.95)} />
        <Disc x={YOU[0]} z={YOU[1]} r={crewR(t)} a={win(t, S.WIDEN, S.WIDEN + 0.2, S.PHONE1, S.PHONE1 + 0.4) * 0.3} />
        {/* the scan */}
        <Ring x={YOU[0]} z={YOU[1]} r={scanR(t)} w={0.06} a={win(t, S.KNOW + 0.05, S.KNOW + 0.2, S.WIDEN - 0.3, S.WIDEN) * 0.9} color="#F4E9E6" />
        <Disc x={YOU[0]} z={YOU[1]} r={scanR(t)} a={win(t, S.KNOW + 0.05, S.KNOW + 0.2, S.WIDEN - 0.3, S.WIDEN) * 0.12} />
        {/* the push */}
        {[0, 1, 2].map((k) => {
          const r = shockR(t, k);
          return <Ring key={k} x={YOU[0]} z={YOU[1]} r={r} w={0.06} a={r > 0 ? Math.max(0, 1 - r / 3.4) * (1 - k * 0.25) : 0} />;
        })}
        <Ring x={YOU[0]} z={YOU[1]} r={3.2} w={0.03} a={win(t, S.PIN + 1.4, S.PIN + 1.8, S.NET - 0.3, S.NET + 0.2) * 0.55} />
        <Network t={t} />
        <Crew t={t} />
        <Arcs t={t} />
        <Fighters t={t} cam={cam} />
        {/* beams */}
        {TOP.map((ar: Area, i) => {
          const b = topBeam(i, t);
          return <Beam key={i} x={ar.x} z={ar.z} h={b.h} a={b.a} r={0.06 + 0.05 * clamp01(cam.pos.distanceTo(cam.target) / 20)} />;
        })}
        {REST.map((ar, i) => {
          const b = restBeam(i, t);
          return <Beam key={i} x={ar.x} z={ar.z} h={b.h} a={b.a} r={0.07} />;
        })}
        <Glow p={[YOU[0], 0.02, YOU[1]]} size={0.5 + 0.3 * win(t, S.PIN, S.PIN + 0.2, S.PIN + 0.4, S.PIN + 1.2)} color="#FF3B52" alpha={0.6 * ss(0.8, 1.2, t)} />
      </ThreeCanvas>
      {/* grade: lift the top for the cards, floor the bottom for the captions */}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.45)} 24%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 16%)` }} />
      {phoneDim > 0.01 ? <AbsoluteFill style={{ background: C.ia(0.62 * Math.min(1, phoneDim)) }} /> : null}
      {!cover ? (
        <>
          <AreaCard t={t} P={P} />
          <BeamLabels t={t} P={P} />
          <MapMarks t={t} P={P} />
          <FollowSessions t={t} P={P} />
          <Counter t={t} />
          <FollowPhone t={t} />
          <HostPhone t={t} />
          <Notification t={t} />
          <PostCard t={t} />
          <EndCard t={t} />
          {CHUNKS.map((c, i) => (
            <ChunkView key={i} c={c} t={t} lift={c.big ? 470 : 400} />
          ))}
        </>
      ) : null}
      <Grain />
      {open > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: open }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrNearReel: React.FC = () => {
  const frame = useCurrentFrame();
  const roads = useRoads();
  if (!roads) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  return <Stage roads={roads} t={frame / 30} />;
};

/** Reels-tab cover: the city with its ten beams, and the hook */
export const SparrNearCover: React.FC = () => {
  const roads = useRoads();
  if (!roads) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  return (
    <AbsoluteFill>
      <Stage roads={roads} t={50.6} cover />
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.95)} 0%, ${C.ia(0.6)} 30%, transparent 50%)` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 1180 }}>
        <div style={{ direction: "rtl", textAlign: "center" }}>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.15, color: C.bone, whiteSpace: "nowrap" }}>
            كم مقاتل <span style={{ color: RED }}>حواليك</span>
          </div>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 104, lineHeight: 1.15, color: C.bone, whiteSpace: "nowrap" }}>بعمّان؟</div>
          <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: 42, lineHeight: 1.4, color: C.steel, marginTop: 18 }}>الأرقام حسب المنطقة · من سبار</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
