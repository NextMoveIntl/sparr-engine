import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { BlobShadow, Dust, FloorLine, Glow } from "../SparrStancesReel/Stage";
import { Bag } from "../SparrStancesReel/Fx";
import { camAt, type Cam, type Focus } from "../SparrFiveReel/camera";
import type { ActorOut } from "../SparrFiveReel/actor";
import { Fighter, LOOK, bonesOf, type Look, type Rig } from "../SparrFiveReel/fighter";
import { GymFloor, Lights, MapFloor, Pool, Ring, Truss } from "../SparrFiveReel/env";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { BigQ, Captions, Clock, CoverTitle, EndCard, Handle, PhoneScene, Speech, Tag, WordmarkHit } from "./ui";

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("wait assets"));
  useEffect(() => {
    const tl = new THREE.TextureLoader();
    Promise.all([
      new GLTFLoader().loadAsync(staticFile("reel-fighter3d/AnimationLibrary_Godot_Standard.gltf")),
      tl.loadAsync(staticFile("reel-five/map.jpg")),
      tl.loadAsync(staticFile("reel-ar/mark_white.png")),
    ])
      .then(([g, map, logo]) => {
        [map, logo].forEach((x) => (x.colorSpace = THREE.SRGBColorSpace));
        map.anisotropy = 8;
        map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping;
        const clip = g.animations.find((a) => a.name === "Punch_Enter")!;
        setState({ rig: { scene: g.scene, clip }, map, logo });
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

const WHIPS = T.CUTS.map(([t]) => t).filter((t) => t > 0 && t !== 33.71 && t !== 25.9);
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
  const d = cam.target.clone().sub(cam.pos);
  d.applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
  return { ...cam, target: cam.pos.clone().add(d) };
};

/* ----------------------------------------------------------------- room -- */

const LOOKS: Record<T.Who, Look> = { H: LOOK.hero, A: LOOK.mover, B: LOOK.rival, C: LOOK.tall, D: LOOK.short, E: LOOK.clone };
/** how long each man had been waiting at frame 0 (seconds) */
const WAITED: Record<T.Who, number> = { H: 12 * 60 + 40, A: 3 * 60 + 15, B: 47 * 60 + 2, C: 8 * 60 + 58, D: 21 * 60 + 11, E: 33 };

/** the six bags, each swinging from the hits it took */
const Bags: React.FC<{ t: number; hits: T.BagHit[]; skip?: T.Who[] }> = ({ t, hits, skip = [] }) => (
  <>
    {T.WHO.filter((w) => !skip.includes(w)).map((w) => {
      const b = T.bagOf(w);
      let ang = 0;
      for (const h of hits) {
        if (h.who !== w) continue;
        const d = t - h.t;
        if (d < 0 || d > 6) continue;
        ang += b.dir * h.k * 0.11 * Math.exp(-d * 0.9) * Math.sin(d * 2.9);
      }
      return <Bag key={w} x={b.x} z={b.z} top={T.BAG.top} len={T.BAG.len} r={T.BAG.r} angle={ang} />;
    })}
  </>
);

const RING_AT = new THREE.Vector3(8.6, 0, 0);

/** the men of a world and where their heads are, drawn in world space */
const castOf = (w: T.WorldId): T.Cast | null => {
  switch (w) {
    case "W0":
      return T.W0;
    case "W1":
      return T.W1;
    case "W2":
      return T.W2;
    case "W3":
      return T.W3;
    case "W4":
      return T.W4;
    case "W5":
      return T.W5;
    case "W6":
      return T.W6;
    case "W7":
      return T.W7;
    case "W10":
      return T.W10;
    case "W11":
      return T.W11;
    default:
      return null;
  }
};
const hitsOf = (w: T.WorldId): T.BagHit[] => (w === "W3" ? T.HITS3 : w === "W5" ? T.HITS5 : w === "W6" ? T.HITS6 : []);

/** who the camera's H / O / M focus means in each world */
const FOCUS: Record<T.WorldId, [T.Who, T.Who]> = {
  W0: ["H", "A"],
  W1: ["H", "A"],
  W2: ["H", "A"],
  W3: ["H", "A"],
  W4: ["H", "B"],
  W5: ["H", "A"],
  W6: ["H", "A"],
  W7: ["H", "A"],
  W9: ["H", "A"],
  W10: ["H", "A"],
  W11: ["H", "A"],
};

/* ---------------------------------------------------------------- scene -- */

export const SparrWaitScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const cast = castOf(w);
  const isMap = w === "W9";
  const hits = hitsOf(w);

  // W10: the second invitation is B, so the pair the lens frames changes mid-world
  const [fh, fo0] = FOCUS[w];
  const fo: T.Who = w === "W10" && t >= 42.5 ? "B" : fo0;
  const outs: Partial<Record<T.Who, ActorOut>> = {};
  if (cast) for (const who of T.WHO) outs[who] = cast[who].at(t, 0.3 * T.WHO.indexOf(who));

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    if (!cast) return [0, 0];
    const hp = cast[fh].at(ts).pos;
    const op = cast[fo].at(ts).pos;
    if (f === "H") return hp;
    if (f === "O") return op;
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!cast) return 0;
    const a = cast[fh].at(ts).pos;
    const b = cast[fo].at(ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = cover ? { ang: 0, blur: 0 } : whipAt(t);
  const cam = applyWhip(camAt(SHOTS[w], t, focus, span, 0.8), whip.ang);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);
  const top = cam.pos.y > 7;

  /* ---- light: the room goes cold and red on the question, warm again when it talks */
  const level = w === "W6" ? keys(t, [[21.6, 1], [23.5, 1.5], [T.WHO_STARTS, 1.4], [T.WHO_STARTS + 0.3, 0.8]]) : w === "W7" ? keys(t, [[25.9, 0.75], [T.NEAR.you, 0.75], [T.NEAR.you + 0.3, 0.6]]) : w === "W0" ? 1.5 : w === "W11" ? 1.6 : 1;
  const red = w === "W6" ? keys(t, [[T.WHO_STARTS, 0.15], [T.WHO_STARTS + 0.3, 0.8]]) : w === "W7" ? keys(t, [[T.NEAR.you, 0.2], [T.NEAR.you + 0.3, 0.75]]) : w === "W0" ? 0.45 : 0.15;
  const spot = w === "W7" && t > T.NEAR.you ? 1.35 : 1;
  const trussOn = !isMap && !top;

  const target: [number, number] = cast ? cast[fh].at(t).pos : [0, 0];

  /* ---- fx and labels */
  const fx: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const headOf = (who: T.Who) => bonesOf(rig, outs[who]!).head;
  const clock = (who: T.Who, a: number, stopped = 0, small = false, key = who) => {
    if (a <= 0.01 || !outs[who]) return;
    if (cover && who === "H") return; // the title owns the centre of the cover
    const h = headOf(who);
    const [x, y] = P(h.x, h.y + 0.42, h.z);
    const secs = WAITED[who] + Math.min(t, w === "W6" ? T.WHO_STARTS : 1e9);
    labels.push(<Clock key={`c${key}`} x={x} y={y} a={a} secs={secs} stopped={stopped} small={small} t={t} />);
  };

  if (w === "W0") {
    // the hook: a clock over every head, all running
    T.WHO.forEach((who, i) => clock(who, ss(0.0, 0.25, t + 0.5 - i * 0.04), 0, true));
  }
  if (w === "W1") clock("H", win(t, 2.3, 2.55, 5.05, 5.23));
  if (w === "W2") clock("A", win(t, 5.3, 5.55, 7.5, 7.65));
  if (w === "W3" && outs.H) {
    const h = headOf("H");
    const [x, y] = P(h.x, h.y + 0.3, h.z);
    labels.push(<Speech key="sp" x={x + 40} y={y} t={t} />);
  }
  if (w === "W4" && outs.H) {
    // «الخطوة الأولى»: the step marked on the floor where he left the bag
    const a = win(t, T.STEP.ring, T.STEP.ring + 0.25, 16.1, 16.33);
    const [x, y] = P(0.0, 0.0, 0.45);
    const [mx, my] = P(0.0, 0.0, 0.95);
    fx.push(
      <mesh key="stepring" position={[0, 0.012, 0.45]} rotation={[-Math.PI / 2, 0, 0]} visible={a > 0.01}>
        <ringGeometry args={[0.3, 0.34, 48]} />
        <meshBasicMaterial color="#E0172F" transparent opacity={a * 0.9} depthWrite={false} />
      </mesh>,
    );
    fx.push(<FloorLine key="stepline" a={[0, 0.45]} b={outs.H.pos} color="#E0172F" alpha={a * 0.7} width={0.04} dashed y={0.014} />);
    labels.push(<Tag key="step" x={mx} y={my + 70} text="الخطوة الأولى" a={a} red size={38} />);
    void x;
    void y;
  }
  if (w === "W5") {
    const [x, y] = P(-0.1, 2.4, 0);
    labels.push(<Tag key="ok" x={x} y={y - 160} text="مش غلط" a={win(t, 19.72, 19.95, 21.3, 21.55)} solid size={48} />);
  }
  if (w === "W6") {
    // the clocks come back one by one, then stop dead
    const stopped = ss(T.WHO_STARTS, T.WHO_STARTS + 0.12, t);
    T.WHO.forEach((who, i) => clock(who, ss(T.CLOCKS6[i], T.CLOCKS6[i] + 0.25, t), stopped, true));
    // «ظل يستنى الثاني»: every man is waiting on the man next to him
    const la = win(t, 23.1, 23.9, 25.75, 25.9);
    const links: [T.Who, T.Who][] = [
      ["H", "A"],
      ["H", "B"],
      ["A", "E"],
      ["A", "C"],
      ["B", "D"],
      ["C", "D"],
      ["E", "B"],
    ];
    links.forEach(([p, q], i) => {
      if (!outs[p] || !outs[q]) return;
      const k = la * ss(23.1 + i * 0.08, 23.4 + i * 0.08, t);
      fx.push(<FloorLine key={`lk${i}`} a={outs[p]!.pos} b={outs[q]!.pos} color={stopped > 0.5 ? "#E0172F" : "#E4E3DE"} alpha={k * 0.55} width={0.035} dashed y={0.014} />);
    });
  }
  if (w === "W7" && outs.A && outs.H) {
    // «قريب منك»: a ring under the neighbour, and the distance to the hero
    const na = win(t, T.NEAR.on, T.NEAR.on + 0.3, T.NEAR.you - 0.2, T.NEAR.you);
    fx.push(
      <mesh key="nearring" position={[outs.A.pos[0], 0.012, outs.A.pos[1]]} rotation={[-Math.PI / 2, 0, 0]} visible={na > 0.01}>
        <ringGeometry args={[0.7, 0.75, 64]} />
        <meshBasicMaterial color="#E4E3DE" transparent opacity={na * 0.85} depthWrite={false} />
      </mesh>,
    );
    fx.push(<FloorLine key="nearline" a={outs.A.pos} b={outs.H.pos} color="#E4E3DE" alpha={na * 0.5} width={0.03} dashed y={0.014} />);
    {
      const [x, y] = P(outs.A.pos[0], 0, outs.A.pos[1] + 0.95);
      labels.push(<Tag key="near" x={x} y={y} text="قريب منك" a={win(t, T.NEAR.tag, T.NEAR.tag + 0.25, T.NEAR.you - 0.2, T.NEAR.you)} solid size={44} />);
    }
    clock("A", win(t, T.NEAR.stop + 0.1, T.NEAR.stop + 0.35, T.NEAR.you - 0.15, T.NEAR.you));
    // «هو أنت»: the red ring under the hero; his own clock, and then it goes
    const ya = ss(T.NEAR.you + 0.1, T.NEAR.you + 0.4, t);
    fx.push(
      <mesh key="youring" position={[outs.H.pos[0], 0.012, outs.H.pos[1]]} rotation={[-Math.PI / 2, 0, 0]} visible={ya > 0.01}>
        <ringGeometry args={[0.7, 0.76, 64]} />
        <meshBasicMaterial color="#E0172F" transparent opacity={ya * 0.95} depthWrite={false} />
      </mesh>,
    );
    fx.push(<Glow key="youglow" p={[outs.H.pos[0], 0.05, outs.H.pos[1]]} size={2.2} alpha={ya * 0.35} />);
    clock("H", win(t, T.NEAR.you + 0.25, T.NEAR.you + 0.5, T.NEAR.rise, T.NEAR.rise + 0.25));
    {
      const h = headOf("H");
      const [x, y] = P(h.x, h.y + 0.45, h.z);
      labels.push(<Tag key="you" x={x} y={y} text="أنت" a={win(t, T.NEAR.youTag, T.NEAR.youTag + 0.2, 32.75, 32.92)} red size={60} />);
    }
  }
  if (w === "W10" && outs.H && outs.A && outs.B) {
    const a1 = win(t, T.INVITE.you + 0.05, T.INVITE.you + 0.3, 42.4, 42.55);
    const a2 = win(t, T.INVITE.them + 0.05, T.INVITE.them + 0.3, 43.7, 43.83);
    const m1 = P((outs.H.pos[0] + outs.A.pos[0]) / 2, 1.95, (outs.H.pos[1] + outs.A.pos[1]) / 2);
    const m2 = P((outs.H.pos[0] + outs.B.pos[0]) / 2, 1.95, (outs.H.pos[1] + outs.B.pos[1]) / 2);
    labels.push(<Tag key="inv1" x={m1[0]} y={m1[1]} text="أنت بتعزم" a={a1} red size={48} />);
    labels.push(<Tag key="inv2" x={m2[0]} y={m2[1]} text="حدا بعزمك" a={a2} solid size={48} />);
    // the glove touch flashes
    for (const [tt, k] of [
      [T.INVITE.you, "f1"],
      [T.INVITE.them, "f2"],
    ] as [number, string][]) {
      const kk = clamp01(1 - Math.abs(t - tt) / 0.18);
      if (kk <= 0.01) continue;
      const g = bonesOf(rig, outs.H).gloveL;
      fx.push(<Glow key={k} p={[g.x, g.y, g.z]} size={0.9 * kk} alpha={kk * 0.9} />);
      fx.push(<Glow key={`${k}w`} p={[g.x, g.y, g.z]} size={0.3 * kk} color="#FFFFFF" alpha={kk} />);
    }
  }
  if (w === "W11") {
    // the room in pairs: solid lines, no clocks
    T.PAIRS11.forEach(([p, q], i) => {
      if (!outs[p] || !outs[q]) return;
      const k = ss(44.0 + i * 0.12, 44.4 + i * 0.12, t);
      fx.push(<FloorLine key={`pr${i}`} a={outs[p]!.pos} b={outs[q]!.pos} color="#E4E3DE" alpha={k * 0.7} width={0.04} y={0.014} />);
      fx.push(<Glow key={`pg${i}`} p={[(outs[p]!.pos[0] + outs[q]!.pos[0]) / 2, 0.05, (outs[p]!.pos[1] + outs[q]!.pos[1]) / 2]} size={1.6} alpha={k * 0.22} />);
    });
  }

  /* ---- the map world: fighters as lights, pings from the hero's pin */
  const mapDots: React.ReactNode[] = [];
  let ping = 0;
  let pingA = 0;
  if (isMap) {
    const seed = (i: number, k: number) => {
      const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let i = 0; i < 46; i++) {
      const r = 1.2 + seed(i, 1) * 9.5;
      const a = seed(i, 2) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r * 1.4;
      const on = ss(34.71 + seed(i, 3) * 1.2, 35.0 + seed(i, 3) * 1.2, t);
      mapDots.push(<Glow key={`d${i}`} p={[x, 0.08, z]} size={0.55 + seed(i, 4) * 0.35} color="#E4E3DE" alpha={on * (0.5 + 0.5 * seed(i, 5))} />);
    }
    mapDots.push(<Glow key="me" p={[0, 0.1, 0]} size={1.3} alpha={0.95} />);
    mapDots.push(<Glow key="me2" p={[0, 0.1, 0]} size={0.45} color="#FFFFFF" alpha={0.95} />);
    // the session goes out: rings from the pin on «ينضم إلك»
    for (const t0 of [39.25, 39.65, 40.05]) {
      const d = t - t0;
      if (d > 0 && d < 1.4) {
        ping = d * 6.5;
        pingA = Math.max(pingA, (1 - d / 1.4) * 0.9);
      }
    }
  }

  const dipQ = w === "W6" ? clamp01(1 - Math.abs(t - T.WHO_STARTS) / 0.1) * 0.6 : 0;
  const dipS = clamp01(1 - Math.abs(t - 32.92) / 0.12);
  const inkIn = w === "W7" && t > 32.92 ? ss(32.92, 33.1, t) * 0.75 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        style={{ filter: whip.blur > 0.3 ? `blur(${whip.blur}px)` : undefined }}
      >
        <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 14 : 6), camD + (isMap ? 70 : 24)]} />
        <CameraRig cam={cam} />
        <Preload tex={[map, logo]} />
        <Lights level={level} spot={spot} red={red} target={target} />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.5 * level + 0.15} color="#EDE7DC" />
        {top ? <directionalLight position={[2, 9, 3]} intensity={2.6} color="#EDE7DC" /> : null}
        {top ? <directionalLight position={[-3, 8, -3]} intensity={1.4} color="#C9D2E6" /> : null}
        {isMap ? (
          <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={ping} pingA={pingA} fadeFar={140} />
        ) : (
          <>
            <GymFloor />
            <group position={RING_AT}>
              <Ring cam={cam.pos.clone().sub(RING_AT)} logo={logo} />
            </group>
            <Bags t={t} hits={hits} skip={w === "W10" ? ["H", "A", "B", "E"] : []} />
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Pool x={target[0]} z={target[1]} a={0.06 * level} r={2.6} /> : null}
        {!isMap ? <Dust t={t} center={target} n={110} /> : null}
        {cast
          ? T.WHO.map((who) => (
              <React.Fragment key={who}>
                <BlobShadow x={outs[who]!.pos[0]} z={outs[who]!.pos[1]} r={0.62} a={0.55} />
                <Fighter rig={rig} out={outs[who]!} look={LOOKS[who]} />
              </React.Fragment>
            ))
          : null}
        {fx}
        {mapDots}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.4) }} /> : null}
      {cover ? null : <BigQ t={t} />}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {labels}
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} />
          <EndCard t={t} />
          {inkIn > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.ink, opacity: inkIn }} /> : null}
          <WordmarkHit t={t} />
        </>
      )}
      <Grain />
      {dipQ > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: dipQ }} /> : null}
      {!cover && dipS > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: dipS * 0.6 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrWaitReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrWaitScene t={frame / T.FPS} />;
};

/** the cover: the question over the frozen room (W6 just after the clocks stop) */
export const SparrWaitCover: React.FC = () => <SparrWaitScene t={25.3} cover />;
