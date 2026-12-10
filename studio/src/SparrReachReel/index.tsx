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
import { Bags, GymFloor, Lights, MapFloor, Pool, Ring, Truss } from "../SparrFiveReel/env";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import type { ReachActor } from "./heels";
import {
  BigQ,
  Bio,
  Captions,
  CommentCue,
  Crosshair,
  Handle,
  KO,
  Miss,
  Name,
  PhoneScene,
  Pick,
  ReachBars,
  RoundCard,
  ShareCue,
  Stats,
  Tag,
  Tracker,
  WordmarkHit,
  Year,
} from "./ui";

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("reach assets"));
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

/** Lomachenko is a southpaw: drawn mirrored about his own centre line. Floor marks have to follow. */
const mirrorPt = (out: ActorOut, p: [number, number]): [number, number] => {
  const f = [Math.sin(out.facing), Math.cos(out.facing)];
  const d = [p[0] - out.pos[0], p[1] - out.pos[1]];
  const k = d[0] * f[0] + d[1] * f[1];
  return [out.pos[0] + 2 * k * f[0] - d[0], out.pos[1] + 2 * k * f[1] - d[1]];
};

/* --------------------------------------------------------- transitions -- */

const WHIPS = T.CUTS.map(([t]) => t).filter((t) => t > 0 && t !== 67.75 && t !== 73.4 && t !== 57.4);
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

/* ------------------------------------------------------- reach on canvas -- */

/** a reach drawn flat on the canvas: a band from his feet toward the other man, round at the end */
const Reach: React.FC<{ x: number; z: number; facing: number; len: number; w?: number; color: string; a: number; y?: number }> = ({
  x,
  z,
  facing,
  len,
  w = 0.62,
  color,
  a,
  y = 0.011,
}) => {
  if (a <= 0.01 || len < 0.02) return null;
  const L = Math.max(0.01, len - w / 2);
  return (
    <group position={[x, y, z]} rotation={[0, facing, 0]}>
      <mesh position={[0, 0, L / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, L]} />
        <meshBasicMaterial color={color} transparent opacity={0.26 * a} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, L]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[w / 2, 40, Math.PI, Math.PI]} />
        <meshBasicMaterial color={color} transparent opacity={0.26 * a} depthWrite={false} />
      </mesh>
      {/* the edge of the reach: a bright arc */}
      <mesh position={[0, 0.001, L]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[w / 2 - 0.035, w / 2, 40, 1, Math.PI, Math.PI]} />
        <meshBasicMaterial color={color} transparent opacity={0.95 * a} depthWrite={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * w) / 2 - s * 0.0175, 0.001, L / 2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.035, L]} />
          <meshBasicMaterial color={color} transparent opacity={0.6 * a} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look; scale?: number; mirror?: boolean; opacity?: number };

const HERO = LOOK.hero;
const WALT = LOOK.tall;

/** which two men are in each world */
const cast = (w: Exclude<T.WorldId, "TAIL">): { h: ReachActor | null; o: ReachActor | null } => {
  switch (w) {
    case "W0":
      return T.W0;
    case "W1":
      return T.W1;
    case "W2":
      return T.W2;
    case "W3":
      return { h: T.W3.h, o: null };
    case "W4":
      return T.W4;
    case "W5":
      return T.W5;
    case "W6":
      return T.W6;
    case "W7":
      return T.W7;
    case "W8":
      return T.W8;
    case "W9":
      return T.W9;
    case "W10":
      return { h: T.W10.h, o: null };
    case "W11":
      return T.W11;
    case "W12":
      return { h: null, o: null };
    case "W13":
      return T.W13;
  }
};

/** misses worth stamping: (punch second + the time the fist takes to arrive) */
const MISSES: Partial<Record<T.WorldId, number[]>> = {
  W0: [2.3, 3.05],
  W4: [27.3],
  W5: [32.38],
  W6: [38.9, 40.85, 41.45],
  W7: [44.22, 45.82, 46.62],
  W11: [64.55, 65.4, 66.4],
};

export const SparrReachReel: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const t = frame / T.FPS;
  const w = T.worldOf(t);
  const tw = T.worldClock(w, t);
  const sw = (w === "TAIL" ? "W0" : w) as Exclude<T.WorldId, "TAIL">;
  const { h: hero, o: opp } = cast(sw);
  const isMap = sw === "W12";

  const sh = hero ? hero.at(tw, 0.3) : null;
  const so = opp ? opp.at(tw, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = hero ? hero.at(ts).pos : [0, 0];
    const op = opp ? opp.at(ts).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!hero || !opp) return 0;
    const a = hero.at(ts).pos;
    const b = opp.at(ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = whipAt(t);
  const cam = applyWhip(camAt(SHOTS[sw], tw, focus, span, 0.8), whip.ang);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- light */
  const level =
    sw === "W9" ? keys(tw, [[53.4, 1], [55.4, 1], [56.4, 0.62]]) : sw === "W10" ? keys(tw, [[57.4, 0.75], [62.8, 0.75], [63.4, 0.55]]) : sw === "W2" ? 0.9 : 1;
  const red = sw === "W2" ? 0.7 : sw === "W9" ? keys(tw, [[55.4, 0.1], [56.4, 0.6]]) : sw === "W6" && tw < 39 ? 0.35 : 0.15;
  const spot = sw === "W9" ? keys(tw, [[55.4, 1.0], [56.4, 1.45]]) : sw === "W10" ? 1.3 : 1;
  const trussOn = cam.pos.y < 4.9 && !isMap;

  /* ---- fighters */
  const draws: Draw[] = [];
  if (sh) draws.push({ key: "h", out: sh, look: HERO, mirror: true });
  if (so) draws.push({ key: "o", out: so, look: WALT, scale: T.TALL });

  const fx: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const HB = sh ? bonesOf(rig, sh, { mirror: true }) : null;
  const OB = so ? bonesOf(rig, so, { scale: T.TALL }) : null;

  /* ---- every push is a blow landing: a flash on that man's head */
  for (const [a, b] of [
    [hero, HB],
    [opp, OB],
  ] as const) {
    if (!a || !b) continue;
    a.pushes.forEach((p, i) => {
      const k = clamp01(1 - Math.abs(tw - p.t) / 0.12);
      if (k <= 0.01) return;
      const hd = b.head;
      fx.push(<Glow key={`im${a === hero ? "h" : "o"}${i}`} p={[hd.x, hd.y, hd.z]} size={0.75 * k} alpha={k * 0.9} />);
      fx.push(<Glow key={`im2${a === hero ? "h" : "o"}${i}`} p={[hd.x, hd.y, hd.z]} size={0.22 * k} color="#FFFFFF" alpha={k} />);
    });
  }

  /* ---- misses: stamp «فاتت» where his fist ended */
  (MISSES[sw] ?? []).forEach((pt, i) => {
    const at = pt + 0.19;
    if (!opp || tw < at - 0.05 || tw > at + 1.1) return;
    const ob = bonesOf(rig, opp.at(at, 1.7), { scale: T.TALL });
    const g = ob.gloveL.distanceTo(ob.head) > ob.gloveR.distanceTo(ob.head) ? ob.gloveL : ob.gloveR;
    const [x, y] = P(g.x, g.y + 0.25, g.z);
    labels.push(<Miss key={`miss${i}`} x={x} y={y} t={tw} at={at} />);
  });

  /* ---- reach on the canvas */
  const reachOf = (out: ActorOut, len: number, color: string, a: number, k = "r") =>
    fx.push(<Reach key={k} x={out.pos[0]} z={out.pos[1]} facing={out.facing} len={len} color={color} a={a} />);
  if (sw === "W0" && sh && so) {
    const ga = ss(0.4, 0.95, tw);
    const ya = ss(0.85, 1.3, tw);
    const pulse = tw > 5.0 ? 0.25 * (0.5 + 0.5 * Math.sin((tw - 5.0) * 14)) * (1 - ss(5.7, 6.1, tw)) : 0;
    reachOf(so, T.REACH.his * T.TALL * ss(0.4, 1.0, tw) * 0.92, "#E0172F", ga * (1 + pulse * 2) * (1 - ss(5.85, 6.1, tw)), "rh");
    reachOf(sh, T.REACH.yours * ss(0.85, 1.35, tw), "#E4E3DE", ya * 0.8 * (1 - ss(5.85, 6.1, tw)), "ry");
    const ta = win(tw, 0.9, 1.15, 3.8, 4.1);
    const endO = [so.pos[0] + Math.sin(so.facing) * T.REACH.his * T.TALL * 0.92, so.pos[1] + Math.cos(so.facing) * T.REACH.his * T.TALL * 0.92];
    const endH = [sh.pos[0] + Math.sin(sh.facing) * T.REACH.yours, sh.pos[1] + Math.cos(sh.facing) * T.REACH.yours];
    {
      // beside each band, at its middle, so neither sits on a fighter
      const mo = P((so.pos[0] + endO[0]) / 2, 0, (so.pos[1] + endO[1]) / 2);
      const mh = P((sh.pos[0] + endH[0]) / 2, 0, (sh.pos[1] + endH[1]) / 2);
      labels.push(<Tag key="his" x={mo[0] - 190} y={mo[1]} text="مداه" a={ta} red size={46} />);
      labels.push(<Tag key="yours" x={mh[0] + 190} y={mh[1]} text="مداك" a={win(tw, 1.3, 1.55, 3.8, 4.1)} solid size={46} />);
    }
    // «واقف قدامه»: he is standing in it
    const [ix, iy] = P(sh.pos[0], 2.05, sh.pos[1]);
    labels.push(<Tag key="in" x={ix} y={iy} text="جوّا مداه" a={win(tw, 5.0, 5.2, 5.85, 6.05)} red size={44} />);
  }
  if (sw === "W2" && so) reachOf(so, T.REACH.his * T.TALL * 0.92, "#E0172F", win(tw, 14.1, 14.5, 18.3, 18.65) * 0.8);
  if (sw === "W7" && so && sh) {
    reachOf(so, T.REACH.his * T.TALL * 0.92, "#E0172F", win(tw, 42.85, 43.2, 47.3, 47.6));
    // his path around Walters
    const pts: [number, number][] = [];
    for (let k = 0; k <= 30; k++) pts.push(T.W7.h.at(Math.max(42.8, tw - 2.4 + k * 0.08)).pos);
    for (let k = 1; k < pts.length; k++) fx.push(<FloorLine key={`tr${k}`} a={pts[k - 1]} b={pts[k]} color="#E4E3DE" alpha={0.7 * (k / pts.length)} width={0.03} y={0.014} />);
    const [qx, qy] = P(so.pos[0], 2.2, so.pos[1]);
    labels.push(<Tag key="q" x={qx} y={qy} text="وين؟" a={win(tw, 45.7, 45.9, 47.3, 47.6)} red size={44} />);
  }
  if (sw === "W13" && sh && so) {
    const a = win(tw, 77.5, 77.9, 79.4, 79.65);
    reachOf(so, T.REACH.his * T.TALL * 0.92, "#E0172F", a * ss(77.5, 77.9, tw), "rh");
    reachOf(sh, T.REACH.yours, "#E4E3DE", a * ss(78.4, 78.8, tw) * 0.8, "ry");
  }

  /* ---- W1: who's who */
  if (sw === "W1" && sh && so) {
    // names over the heads: the lower third belongs to the captions
    const [hx, hy] = P(sh.pos[0], 2.05, sh.pos[1]);
    const [ox, oy] = P(so.pos[0], 2.05 * T.TALL, so.pos[1]);
    labels.push(<Name key="nh" x={hx} y={hy - 70} text="لوماتشينكو" a={win(tw, 6.86, 7.15, 10.2, 10.4) + win(tw, 11.0, 11.2, 11.72, 11.9)} red />);
    labels.push(<Name key="no" x={ox} y={oy - 70} text="والترز" a={win(tw, 8.75, 9.0, 10.15, 10.3)} />);
    labels.push(<KO key="ko" t={tw} x={ox} y={Math.max(430, oy)} />);
  }
  /* ---- W4: the heels */
  if (sw === "W4" && sh) {
    const up = T.W4.h.heels.at(tw);
    const a = win(tw, 21.7, 21.95, 28.6, 28.9);
    const col = up > 0.5 ? "#E4E3DE" : "#E0172F";
    const back = [-Math.sin(sh.facing) * 0.08, -Math.cos(sh.facing) * 0.08];
    [sh.footL, sh.footR].forEach((f, i) => {
      const m = mirrorPt(sh, f);
      const p: [number, number] = up > 0.5 ? [m[0] - back[0] * 1.6, m[1] - back[1] * 1.6] : [m[0] + back[0], m[1] + back[1]];
      fx.push(
        <mesh key={`hl${i}`} position={[p[0], 0.014, p[1]]} rotation={[-Math.PI / 2, 0, 0]} visible={a > 0.01}>
          <ringGeometry args={[0.07, 0.1, 40]} />
          <meshBasicMaterial color={col} transparent opacity={a} depthWrite={false} />
        </mesh>,
      );
      if (up <= 0.5) fx.push(<Glow key={`hg${i}`} p={[p[0], 0.05, p[1]]} size={0.3} alpha={a * 0.7} />);
    });
    labels.push(<Tag key="late" x={P(sh.pos[0], 2.1, sh.pos[1])[0]} y={P(sh.pos[0], 2.1, sh.pos[1])[1]} text="متأخر" a={win(tw, 23.8, 23.95, 24.55, 24.75)} red size={44} />);
  }
  /* ---- W5: the line of attack, the way off it, the eyes */
  if (sw === "W5" && sh && so) {
    const start = T.W5.h.at(29.9).pos;
    const la = win(tw, 29.75, 30.0, 33.5, 33.75);
    const dir = [start[0] - so.pos[0], start[1] - so.pos[1]];
    const n = Math.hypot(dir[0], dir[1]);
    const end: [number, number] = [so.pos[0] + (dir[0] / n) * 2.2, so.pos[1] + (dir[1] / n) * 2.2];
    fx.push(<FloorLine key="line" a={so.pos} b={end} color="#E0172F" alpha={la} width={0.09} y={0.016} />);
    const [lx, ly] = P(end[0] - 0.25, 0, end[1] + 0.35);
    labels.push(<Tag key="lt" x={lx} y={ly} text="خط الضرب" a={la} red />);
    const pa = win(tw, 32.0, 32.2, 34.6, 34.9);
    const p0 = T.W5.h.at(31.95).pos;
    const p1 = T.W5.h.at(32.5).pos;
    fx.push(<FloorLine key="off" a={p0} b={p1} color="#E4E3DE" alpha={pa} width={0.05} dashed y={0.02} />);
    const [ax, ay] = P(p1[0], 0, p1[1] + 0.4);
    labels.push(<Tag key="ang" x={ax} y={ay} text="بزاوية" a={pa} solid />);
  }
  /* ---- W6: the head on the centre line */
  let crosshair: React.ReactNode = null;
  if (sw === "W6" && sh && HB) {
    const hunting = tw > T.M3.hunt;
    const lagT = hunting ? tw - 0.3 : tw;
    const hb = hunting ? bonesOf(rig, T.W6.h.at(lagT, 0.3), { mirror: true }).head : HB.head;
    const [x, y] = P(hb.x, hb.y + 0.03, hb.z);
    const lock = tw < T.M3.slip ? ss(36.0, 36.6, tw) : hunting ? 0.35 + 0.15 * Math.sin(tw * 9) : 1 - ss(T.M3.slip, T.M3.slip + 0.3, tw) * 0.7;
    const a = win(tw, 35.9, 36.1, 42.45, 42.75);
    crosshair = <Crosshair x={x} y={y} lock={lock} a={a} red={tw < T.M3.slip + 0.1} />;
    const ca = win(tw, 36.1, 36.4, 38.9, 39.2);
    if (ca > 0.01) {
      const [fx0, fy0] = P(HB.head.x, 0, HB.head.z);
      crosshair = (
        <>
          {crosshair}
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
            <line x1={x} y1={y - 260} x2={fx0} y2={fy0} stroke={C.red} strokeWidth={4} strokeDasharray="18 14" opacity={ca * 0.85} />
          </svg>
        </>
      );
    }
  }
  /* ---- W10: the bag swings, and never comes back */
  let bagAngle = 0;
  if (sw === "W10") {
    for (const b of T.BAG_HITS) {
      const d = tw - b.t;
      if (d < 0) continue;
      bagAngle -= b.k * 0.11 * Math.exp(-d * 0.9) * Math.sin(d * 2.9);
    }
    const [x, y] = P(T.BAG.x, T.BAG.top - 0.15, T.BAG.z);
    labels.push(<Tag key="bag" x={x} y={y} text="ما إله إيدين" a={win(tw, 61.75, 61.95, 62.85, 63.05)} red />);
    labels.push(<Tag key="bag2" x={x} y={y} text="ما بيرد" a={win(tw, 63.3, 63.45, 63.8, 63.95)} red />);
  }
  /* ---- W13: the two answers */
  let pick: React.ReactNode = null;
  let share: React.ReactNode = null;
  if (sw === "W13" && OB && HB) {
    const tp = P(OB.head.x, OB.head.y + 0.42, OB.head.z);
    const hp = P(HB.head.x, HB.head.y + 0.42, HB.head.z);
    pick = <Pick t={tw} tall={tp} short={hp} />;
    share = <ShareCue t={tw} x={tp[0]} y={tp[1] - 40} />;
  }

  const target: [number, number] = sh ? sh.pos : [0, 0];
  // «بس في مشكلة»: a hard dip into the bag scene
  const dip = clamp01(1 - Math.abs(t - 57.4) / 0.16);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Year t={t} />
      <BigQ t={t} />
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
        <Preload tex={[map, logo]} />
        <Lights level={level} spot={spot} red={red} target={target} />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.55 * level + 0.15} color="#EDE7DC" />
        {isMap ? (
          <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
        ) : (
          <>
            <GymFloor />
            <Ring cam={cam.pos} logo={logo} />
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {!isMap ? <Pool x={target[0]} z={target[1]} a={0.06 * level} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={target} n={110} /> : null}
        {sw === "W10" ? <Bag x={T.BAG.x} z={T.BAG.z} top={T.BAG.top} len={T.BAG.len} r={T.BAG.r} angle={bagAngle} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62 * (d.scale ?? 1)} a={0.55} />
            <Fighter rig={rig} out={d.out} look={d.look} scale={d.scale} mirror={d.mirror} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {labels}
      {crosshair}
      {pick}
      {share}
      <ReachBars t={t} />
      <Tracker t={t} />
      <Stats t={t} />
      <RoundCard t={t} />
      <PhoneScene t={t} />
      <Bio t={t} />
      <CommentCue t={t} />
      <Handle t={t} />
      <Captions t={t} />
      <WordmarkHit t={t} />
      <Grain />
      {dip > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: dip }} /> : null}
    </AbsoluteFill>
  );
};
