import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { BlobShadow, Dust, FloorLine, Glow } from "../SparrStancesReel/Stage";
import { Reticle } from "../SparrStancesReel/Fx";
import { camAt, type Cam, type Focus } from "./camera";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import type { Actor, ActorOut } from "./actor";
import { Fighter, LOOK, bonesOf, type Look, type Rig } from "./fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Ring, Truss } from "./env";
import { BigNumeral, Captions, DayCounter, Outro, Tag, ThreeYears, Tracker, WordmarkHit, ar } from "./ui";

export const DURATION = T.DURATION;
const END = T.END_SECONDS;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture; pin: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("five assets"));
  useEffect(() => {
    const tl = new THREE.TextureLoader();
    Promise.all([
      new GLTFLoader().loadAsync(staticFile("reel-fighter3d/AnimationLibrary_Godot_Standard.gltf")),
      tl.loadAsync(staticFile("reel-five/map.jpg")),
      tl.loadAsync(staticFile("reel-ar/mark_white.png")),
      tl.loadAsync(staticFile("reel-five/pin.png")),
    ])
      .then(([g, map, logo, pin]) => {
        [map, logo, pin].forEach((x) => (x.colorSpace = THREE.SRGBColorSpace));
        map.anisotropy = 8;
        map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping;
        const clip = g.animations.find((a) => a.name === "Punch_Enter")!;
        setState({ rig: { scene: g.scene, clip }, map, logo, pin });
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return state;
};

/* ---------------------------------------------------------------- utils -- */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const win = (t: number, a: number, b: number, c: number, d: number) => ss(a, b, t) * (1 - ss(c, d, t));
const keys = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (t < k[i + 1][0]) return k[i][1] + (k[i + 1][1] - k[i][1]) * ss(k[i][0], k[i + 1][0], t);
  return k[k.length - 1][1];
};

/** upload the map on the first frame a tab draws, not 50 s into a long render when GPU memory is tight */
const Preload: React.FC<{ tex: THREE.Texture[] }> = ({ tex }) => {
  const gl = useThree((s) => s.gl);
  const [done] = useState(() => ({ v: false }));
  if (!done.v) {
    tex.forEach((x) => gl.initTexture(x));
    done.v = true;
  }
  return null;
};

const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(cam.target);
  camera.fov = cam.fov;
  camera.near = 0.05;
  camera.far = 240;
  camera.updateProjectionMatrix();
  return null;
};

const projector = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.05, 240);
  c.position.copy(cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(cam.target);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return (x: number, y: number, z: number): [number, number] => {
    const v = new THREE.Vector3(x, y, z).project(c);
    return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920];
  };
};

/* --------------------------------------------------------- transitions -- */

// whip pans at world cuts: the camera keeps turning the same way through the cut, under a blur
const WHIPS = T.CUTS.map(([t]) => t).filter((t) => t > 0 && t !== 25.18);
const whipAt = (t: number) => {
  for (const b of WHIPS) {
    const d = t - b;
    if (Math.abs(d) < 0.2) {
      const k = 1 - Math.abs(d) / 0.2;
      return { ang: (d < 0 ? 1 : -1) * k * k * 0.55, blur: k * k * 22 };
    }
  }
  return { ang: 0, blur: 0 };
};
const applyWhip = (cam: Cam, ang: number): Cam => {
  if (!ang) return cam;
  // pan: turn the look direction about the camera's own vertical
  const d = cam.target.clone().sub(cam.pos);
  d.applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
  return { ...cam, target: cam.pos.clone().add(d) };
};

/* -------------------------------------------------------------- scenes -- */

type Draw = {
  key: string;
  out: ActorOut;
  look: Look;
  scale?: number;
  mirror?: boolean;
  opacity?: number;
  at?: [number, number];
  facing?: number;
  shadow?: boolean;
};

const evalA = (a: Actor, t: number, ph = 0) => a.at(t, ph);

export const SparrFiveReel: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo, pin } = assets;
  const t = frame / T.FPS;
  const w = T.worldOf(t);
  const tw = T.worldClock(w, t); // the tail replays the hook's lead-in
  const sw = w === "TAIL" ? "W0" : w;

  /* ---- who is in this world */
  let hero: Actor = T.H0;
  let opp: Actor | null = null;
  let heroT = tw;
  switch (sw) {
    case "W1":
      hero = T.H1;
      break;
    case "W2":
      hero = T.H2;
      opp = T.O2;
      break;
    case "W3":
      hero = T.H3;
      opp = T.O3;
      break;
    case "W4":
      hero = T.H4;
      heroT = T.tau4(tw);
      break;
    case "W5":
      hero = T.H5;
      opp = tw < T.O5_TO_CLONE ? T.O5 : null;
      break;
    case "W7a":
      hero = T.HA;
      opp = T.PA;
      break;
    case "W7b":
      hero = T.HB;
      opp = T.PB;
      break;
    case "W7c":
      hero = T.HC;
      opp = T.PC;
      break;
    case "W7d":
      hero = T.HD;
      break;
    case "W8":
      hero = T.HM;
      break;
    case "W9":
      hero = T.HZ;
      opp = T.RZ;
      break;
    default:
      break;
  }
  const sh = evalA(hero, heroT, 0.3);
  const so = opp ? evalA(opp, tw, 1.7) : null;
  const oppLook: Look =
    sw === "W7a" ? LOOK.tall : sw === "W7b" ? LOOK.short : sw === "W7c" ? LOOK.mover : sw === "W9" ? LOOK.rival : LOOK.clone;
  const oppScale = sw === "W7a" ? 1.1 : sw === "W7b" ? 0.9 : 1;
  const oppMirror = sw === "W7a";

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = evalA(hero, sw === "W4" ? T.tau4(ts) : ts).pos;
    const op = opp ? evalA(opp, ts).pos : hp;
    if (f === "H") return hp;
    if (f === "O") return op;
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!opp) return 0;
    const a = evalA(hero, ts).pos;
    const b = evalA(opp, ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  const whip = whipAt(t);
  const cam = applyWhip(camAt(SHOTS[sw], tw, focus, span, 0.8), whip.ang);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- light, by beat */
  const level =
    sw === "W0"
      ? keys(tw, [
          [3.3, 1],
          [4.0, 0.62],
        ])
      : sw === "W5"
        ? keys(tw, [
            [25.18, 0.12],
            [26.9, 0.2],
            [27.4, 0.8],
            [29.6, 0.8],
            [30.6, 0.62],
            [39.9, 0.62],
            [41.0, 1.15],
          ])
        : sw === "W9"
          ? keys(tw, [
              [57.2, 0.35],
              [59.5, 0.35],
              [60.3, 1.05],
            ])
          : sw === "W7d"
            ? 1.1
            : 1;
  const red = sw === "W5" ? keys(tw, [[25.18, 0.9], [27.2, 0.9], [27.8, 0.25], [39.9, 0.25], [41.0, 0]]) : sw === "W9" ? keys(tw, [[57.2, 0.5], [59.6, 0.5], [60.4, 0.1]]) : 0;
  const spot = sw === "W5" ? keys(tw, [[25.18, 1.5], [27.4, 1.0]]) : sw === "W9" ? keys(tw, [[57.2, 1.4], [60.3, 1.0]]) : 1;

  /* ---- world look */
  const isMap = sw === "W8";
  const wide = sw === "W5" || sw === "W7d";
  const ringOpen = sw === "W5" ? ss(T.EXPAND.open0, T.EXPAND.open1, tw) : sw === "W7d" ? 1 : 0;
  const trussOn = cam.pos.y < 4.9 && !isMap;

  /* ---- fighters to draw */
  const draws: Draw[] = [];
  draws.push({
    key: "hero",
    out: sh,
    look: LOOK.hero,
  });
  if (so && opp) draws.push({ key: "opp", out: so, look: oppLook, scale: oppScale, mirror: oppMirror });

  // W4 timelapse ghosts
  if (sw === "W4" && tw < T.W4_STOP) {
    [0.12, 0.24, 0.36].forEach((d, i) =>
      draws.push({ key: `g${i}`, out: evalA(T.H4, T.tau4(tw) - d, 0.3), look: LOOK.hero, opacity: 0.26 - i * 0.07, shadow: false }),
    );
  }

  // W5 clones: one template, ten places, the same second
  if (sw === "W5") {
    const cl = evalA(T.CL, tw, 1.7);
    const r = T.circleR(tw);
    const gone = 1 - ss(T.EXPAND.r0, T.EXPAND.r0 + 0.55, tw);
    for (let i = 0; i < T.CLONES; i++) {
      const c = T.cloneAt(i);
      if (i === 0 && tw < T.O5_TO_CLONE) continue;
      const a = (i === 0 ? 1 : ss(c.appear, c.appear + 0.28, tw)) * gone;
      if (a <= 0.01) continue;
      const k = r / T.CIRCLE_R;
      draws.push({ key: `c${i}`, out: cl, look: LOOK.clone, at: [c.x * k, c.z * k], facing: c.facing, opacity: a > 0.98 ? 1 : a });
    }
  }
  // the new people on the wide circle (W5 expansion and W7d)
  if (wide) {
    T.CROWD.forEach((p, i) => {
      const a = sw === "W7d" ? 1 : ss(p.appear, p.appear + 0.35, tw);
      if (a <= 0.01) return;
      draws.push({
        key: `p${i}`,
        out: evalA(p.a, tw, i),
        look: LOOK[p.look],
        scale: p.scale,
        mirror: p.mirror,
        opacity: a > 0.98 ? 1 : a,
      });
    });
  }
  // W8 pins
  const pinK = T.PINS.map((p) => (isMap ? ss(p.at, p.at + 0.4, tw) : 0));
  if (isMap) {
    T.PINS.forEach((p, i) => {
      if (pinK[i] <= 0.01) return;
      draws.push({ key: `pin${i}`, out: evalA(T.PE[i], tw, i), look: LOOK[p.look], scale: 0.7 + 0.3 * pinK[i], opacity: pinK[i] > 0.98 ? 1 : pinK[i] });
    });
  }

  /* ---- effects */
  const fx: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const HB = bonesOf(rig, sh);
  const OB = so ? bonesOf(rig, so, { scale: oppScale, mirror: oppMirror }) : null;
  const gloveW = (b: typeof HB | null, s: "L" | "R") => (b ? (s === "L" ? b.gloveL : b.gloveR) : new THREE.Vector3());
  const headW = (b: typeof HB | null) => (b ? b.head : new THREE.Vector3());

  // contact flashes: the frame a punch lands
  const impacts: { t: number; who: "hero" | "opp" }[] = [];
  if (sw === "W2") T.LOOPS.forEach((c) => impacts.push({ t: c + 0.37, who: "hero" }));
  if (sw === "W3") impacts.push({ t: 17.97, who: "hero" }, { t: 18.49, who: "hero" });
  if (sw === "W5") impacts.push({ t: 28.82, who: "opp" }, { t: 29.22, who: "hero" });
  if (sw === "W7a") impacts.push({ t: 43.74, who: "opp" });
  if (sw === "W7b") impacts.push({ t: 46.14, who: "opp" });
  if (sw === "W7c") impacts.push({ t: 47.62, who: "opp" });

  /* ---- W1: the wandering path and the goal nobody goes to */
  if (sw === "W1") {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 30; k++) pts.push(evalA(T.H1, Math.max(6.58, tw - 3 + k * 0.1)).pos);
    for (let k = 1; k < pts.length; k++) {
      fx.push(<FloorLine key={`tr${k}`} a={pts[k - 1]} b={pts[k]} color="#E0172F" alpha={0.75 * (k / pts.length)} width={0.028} y={0.012} />);
    }
    const ra = win(tw, 9.6, 9.95, 11.0, 11.3);
    fx.push(<Reticle key="ret" x={T.TARGET[0]} z={T.TARGET[1]} k={ss(9.7, 10.4, tw)} alpha={ra} />);
    const [x, y] = P(T.TARGET[0], 0.0, T.TARGET[1] + 0.9);
    labels.push(<Tag key="goal" x={x} y={y} text="الهدف" a={ra} />);
  }
  /* ---- W2: the hand that falls, counted */
  if (sw === "W2") {
    T.LOOPS.forEach((c, i) => {
      const a = win(tw, c + 0.06, c + 0.16, c + 0.62, c + 0.8);
      if (a > 0.01) {
        const g = gloveW(HB, "R");
        fx.push(<Glow key={`dr${i}`} p={[g.x, g.y, g.z]} size={0.5} alpha={a * 0.85} />);
      }
      const la = win(tw, c + 0.36, c + 0.5, c + 1.05, c + 1.2);
      const hp = sh.pos;
      const [x, y] = P(hp[0] + 0.1, 2.15, hp[1]);
      labels.push(<Tag key={`lp${i}`} x={x} y={y} text={`×${ar(i + 1)}`} a={la} red size={46} />);
    });
  }
  /* ---- W3: the guard, the feet */
  if (sw === "W3") {
    const ga = win(tw, 18.1, 18.3, 19.3, 19.6);
    const fa = win(tw, 18.56, 18.8, 19.4, 19.62);
    if (ga > 0.01) {
      (["L", "R"] as const).forEach((s) => {
        const g = gloveW(HB, s);
        fx.push(<Glow key={`gg${s}`} p={[g.x, g.y, g.z]} size={0.42} alpha={ga * 0.8} />);
      });
    }
    [sh.footL, sh.footR].forEach((f, i) =>
      fx.push(
        <mesh key={`fr${i}`} position={[f[0], 0.014, f[1]]} rotation={[-Math.PI / 2, 0, 0]} visible={fa > 0.01}>
          <ringGeometry args={[0.15, 0.19, 40]} />
          <meshBasicMaterial color="#E0172F" transparent opacity={fa} depthWrite={false} />
        </mesh>,
      ),
    );
    const hp = sh.pos;
    const [gx, gy] = P(hp[0] - 0.1, 1.95, hp[1]);
    labels.push(<Tag key="def" x={gx} y={gy} text="الدفاع" a={ga} />);
  }
  /* ---- W4: the ring of progress around his feet */
  let prog = 0;
  if (sw === "W4") {
    prog = tw < T.W4_STOP ? 0.04 * ss(19.62, T.W4_STOP, tw) : 0.04 + 0.002 * (tw - T.W4_STOP);
    const a = ss(19.7, 20.1, tw) * (1 - ss(24.95, 25.18, tw));
    const c = sh.pos;
    fx.push(
      <group key="prog" position={[c[0], 0.012, c[1]]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[1.02, 1.07, 96]} />
          <meshBasicMaterial color="#E4E3DE" transparent opacity={0.16 * a} depthWrite={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[1.0, 1.09, 96, 1, Math.PI / 2, Math.max(0.001, prog * Math.PI * 2)]} />
          <meshBasicMaterial color="#E0172F" transparent opacity={a} depthWrite={false} />
        </mesh>
      </group>,
    );
    const [x, y] = P(c[0], 0, c[1] - 1.05);
    labels.push(<Tag key="pc" x={x} y={y - 40} text={`${ar(Math.round(prog * 100))}٪`} a={a} />);
  }
  /* ---- W5: the closed circle, then it grows */
  if (sw === "W5") {
    const r = T.circleR(tw);
    const a = ss(32.4, 33.0, tw);
    if (a > 0.01) {
      const n = 36;
      const rot = tw > 36.6 ? (tw - 36.6) * 0.35 : 0;
      for (let k = 0; k < n; k++) {
        fx.push(
          <mesh key={`cd${k}`} position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r - 0.035, r + 0.035, 6, 1, rot + (k * 2 * Math.PI) / n, (Math.PI / n) * 1.1]} />
            <meshBasicMaterial color="#E0172F" transparent opacity={a * 0.9} depthWrite={false} />
          </mesh>,
        );
      }
    }
  }
  /* ---- W8: the map, the pins, the line to the nearest one */
  if (isMap) {
    T.PINS.forEach((p, i) => {
      const k = pinK[i];
      if (k <= 0.01) return;
      const rr = 0.85 * (0.6 + 0.4 * k);
      fx.push(
        <group key={`pr${i}`} position={[p.x, 0.02, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[rr - 0.06, rr, 64]} />
            <meshBasicMaterial color="#E0172F" transparent opacity={k} depthWrite={false} />
          </mesh>
          <mesh>
            <circleGeometry args={[rr - 0.06, 64]} />
            <meshBasicMaterial color="#C21026" transparent opacity={0.28 * k} depthWrite={false} />
          </mesh>
        </group>,
      );
      // ping as it lands
      const pa = clamp01(1 - (tw - p.at) / 0.8);
      if (tw > p.at && pa > 0) {
        const pr = 0.6 + (1 - pa) * 1.4;
        fx.push(
          <mesh key={`pp${i}`} position={[p.x, 0.018, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[pr - 0.03, pr, 64]} />
            <meshBasicMaterial color="#E0172F" transparent opacity={pa * 0.8} depthWrite={false} />
          </mesh>,
        );
      }
      // the app's own pin badge, floating over the fighter
      fx.push(
        <sprite key={`pb${i}`} position={[p.x, 2.4, p.z]} scale={[0.95 * k, 0.95 * k, 1]}>
          <spriteMaterial map={pin} transparent opacity={k} depthTest={false} />
        </sprite>,
      );
      const [x, y] = P(p.x + 1.35, 0, p.z);
      labels.push(<Tag key={`km${i}`} x={x} y={y} text={`${p.km} كم`} a={ss(p.at + 0.2, p.at + 0.55, tw) * (1 - ss(56.9, 57.15, tw))} size={38} />);
    });
    const la = win(tw, 55.45, 55.85, 56.95, 57.2);
    if (la > 0.01) fx.push(<FloorLine key="link" a={sh.pos} b={[T.PINS[0].x, T.PINS[0].z]} color="#E0172F" alpha={la} width={0.05} dashed y={0.022} />);
  }
  /* ---- W0 + W9: the fist at full extension catches the light */
  if (sw === "W0" || sw === "W9" || sw === "W1") {
    (["L", "R"] as const).forEach((s) => {
      const e = s === "L" ? sh.extL : sh.extR;
      if (e > 0.85) {
        const g = gloveW(HB, s);
        fx.push(<Glow key={`fx${s}`} p={[g.x, g.y, g.z]} size={0.3} color="#FFD9DE" alpha={(e - 0.85) * 3.5 * 0.5} />);
      }
    });
  }
  if (sw === "W9") {
    const k = clamp01(1 - Math.abs(tw - T.TOUCH) / 0.18);
    if (k > 0.01 && HB && OB) {
      const a = gloveW(HB, "L");
      const b = gloveW(OB, "L");
      const m = a.clone().lerp(b, 0.5);
      fx.push(<Glow key="touch" p={[m.x, m.y, m.z]} size={0.9 * k} alpha={k} />);
      fx.push(<Glow key="touch2" p={[m.x, m.y, m.z]} size={0.3 * k} color="#FFFFFF" alpha={k} />);
    }
  }
  impacts.forEach((im, i) => {
    const k = clamp01(1 - Math.abs(tw - im.t) / 0.12);
    if (k <= 0.01) return;
    const hd = headW(im.who === "hero" ? HB : OB);
    fx.push(<Glow key={`im${i}`} p={[hd.x, hd.y, hd.z]} size={0.7 * k} alpha={k * 0.9} />);
    fx.push(<Glow key={`im2${i}`} p={[hd.x, hd.y, hd.z]} size={0.22 * k} color="#FFFFFF" alpha={k} />);
  });

  // the dramatic cut into five: a hard dip to black on «والخامس»
  const dip = clamp01(1 - Math.abs(t - 25.18) / 0.16);

  const target: [number, number] = isMap ? [0, 0] : sh.pos;

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <BigNumeral t={t} />
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        style={{ filter: whip.blur > 0.3 ? `blur(${whip.blur}px)` : undefined }}
      >
        <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 14 : 5), camD + (isMap ? 70 : 20)]} />
        <CameraRig cam={cam} />
        <Preload tex={[map, pin, logo]} />
        <Lights level={level} spot={spot} red={red} target={target} />
        {/* a soft fill that rides with the lens, so faces never go to mud */}
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.55 * level + 0.15} color="#EDE7DC" />

        {isMap ? (
          <MapFloor
            mapW={15}
            map={map}
            focus={[0, 0]}
            ring={0}
            grid={0.7}
            reveal={ss(51.7, 53.8, tw) * 40}
            mapMix={1}
            ping={ss(51.6, 53.6, tw) * 50}
            pingA={win(tw, 51.6, 51.8, 53.2, 53.6)}
            fadeFar={140}
          />
        ) : (
          <>
            <GymFloor />
            <Ring cam={cam.pos} open={ringOpen} logo={logo} />
          </>
        )}
        {trussOn ? <Truss level={level} haze={sw === "W5" && tw < 27.2 ? 2.4 : 1} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {!isMap ? <Pool x={sh.pos[0]} z={sh.pos[1]} a={0.05 * level + 0.05 * red} r={wide ? 3.2 : 2.4} /> : null}
        <Dust t={t} center={sh.pos} n={110} />

        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={(d.at ?? d.out.pos)[0]} z={(d.at ?? d.out.pos)[1]} r={0.62 * (d.scale ?? 1)} a={0.55 * (d.opacity ?? 1)} />
            <Fighter
              rig={rig}
              out={d.out}
              look={d.look}
              scale={d.scale}
              mirror={d.mirror}
              opacity={d.opacity}
              at={d.at}
              facing={d.facing}
              shadows={d.shadow !== false}
            />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {/* scrims: the top for the tracker, the bottom for the words */}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.55)} 0%, transparent 18%)` }} />
      {labels}
      <Tracker t={t} />
      <DayCounter t={t} />
      <ThreeYears t={t} />
      <Captions t={t} />
      <WordmarkHit t={t} />
      <Outro t={t} end={END} />
      <Grain />
      {dip > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: dip }} /> : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cover -- */

/** Reels-tab cover: the closed circle of the same ten, and the promise. */
export const SparrFiveCover: React.FC = () => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  return <CoverInner assets={assets} />;
};

const CoverInner: React.FC<{ assets: Assets }> = ({ assets }) => {
  const { rig, logo } = assets;
  const t = 33.62; // the clones mid-jab, the hero slipping
  const cam = camAt(
    [{ a: 0, b: 1, f: [-0.2, 0], az: [62, 62], el: [30, 30], r: [6.2, 6.2], h: [1.0, 1.0], fov: [40, 40], up: 0.2, sway: 0 }],
    0.5,
    (f) => f as [number, number],
  );
  const sh = T.H5.at(t, 0.3);
  const cl = T.CL.at(t, 1.7);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ fov: 40, near: 0.05, far: 240, position: [0, 1, 6] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
      >
        <fog attach="fog" args={["#0D0D0E", 9, 26]} />
        <CameraRig cam={cam} />
        <Lights level={0.8} spot={1.2} red={0.5} target={[0, 0]} />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1, cam.pos.z]} intensity={0.6} color="#EDE7DC" />
        <GymFloor />
        <Ring cam={cam.pos} logo={logo} />
        <Bags t={t} />
        <Pool x={0} z={0} a={0.1} r={3.2} />
        {Array.from({ length: T.CLONES }, (_, i) => {
          const c = T.cloneAt(i);
          return (
            <React.Fragment key={i}>
              <BlobShadow x={c.x} z={c.z} r={0.62} a={0.55} />
              <Fighter rig={rig} out={cl} look={LOOK.clone} at={[c.x, c.z]} facing={c.facing} />
            </React.Fragment>
          );
        })}
        {Array.from({ length: 36 }, (_, k) => (
          <mesh key={k} position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[T.CIRCLE_R - 0.035, T.CIRCLE_R + 0.035, 6, 1, (k * 2 * Math.PI) / 36, (Math.PI / 36) * 1.1]} />
            <meshBasicMaterial color="#E0172F" transparent opacity={0.9} depthWrite={false} />
          </mesh>
        ))}
        <BlobShadow x={sh.pos[0]} z={sh.pos[1]} r={0.62} a={0.6} />
        <Fighter rig={rig} out={sh} look={LOOK.hero} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.92)} 0%, ${C.ia(0.6)} 26%, transparent 48%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.7)} 0%, transparent 24%)` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 470 }}>
        <div style={{ direction: "rtl", textAlign: "center" }}>
          <div style={{ fontFamily: "AlexandriaSparr", fontWeight: 900, fontSize: 150, lineHeight: 1.08, color: C.bone, whiteSpace: "nowrap" }}>
            خمس <span style={{ color: C.red }}>أخطاء</span>
          </div>
          <div style={{ fontFamily: "AlexandriaSparr", fontWeight: 700, fontSize: 64, lineHeight: 1.3, color: C.bone, marginTop: 14 }}>
            بتأخر تطورك
          </div>
          <div style={{ width: 200, height: 6, backgroundColor: C.red, margin: "30px auto 0" }} />
        </div>
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
};
