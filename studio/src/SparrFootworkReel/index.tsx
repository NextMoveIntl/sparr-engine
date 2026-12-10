import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { BlobShadow, Dust, FloorLine, Glow, Support } from "../SparrStancesReel/Stage";
import { camAt, type Cam, type Focus } from "../SparrFiveReel/camera";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Ring, Truss } from "../SparrFiveReel/env";
import { Fighter, LOOKS, bonesOf, type Look } from "../SparrProAmReel/fighter";
import type { FootActor } from "./actor";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, CoverTitle, Cross, EndCard, Handle, HookWords, LomaCard, PhoneScene, Stamp, Tag, TallStrong, Tracker, WordmarkHit, ar } from "./ui";

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("footwork assets"));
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
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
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

const WHIPS = T.CUTS.map(([t]) => t).filter((t) => t > 0 && !T.SOFT_CUTS.includes(t));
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

/* ------------------------------------------------------------ floor marks -- */

/** a ring on the canvas */
const FootRing: React.FC<{ p: [number, number]; a: number; color?: string; r?: number; y?: number }> = ({ p, a, color = C.red, r = 0.1, y = 0.014 }) =>
  a <= 0.01 ? null : (
    <mesh position={[p[0], y, p[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r - 0.03, r, 40]} />
      <meshBasicMaterial color={color} transparent opacity={a} depthWrite={false} />
    </mesh>
  );
/** a filled band on the canvas between two radii */
const Band: React.FC<{ p: [number, number]; r0: number; r1: number; a: number; color?: string }> = ({ p, r0, r1, a, color = C.red }) =>
  a <= 0.01 ? null : (
    <mesh position={[p[0], 0.012, p[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r0, r1, 72]} />
      <meshBasicMaterial color={color} transparent opacity={a} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
/** a thin bar between two points in the air */
const Y = new THREE.Vector3(0, 1, 0);
const Link: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; alpha: number; color?: string; w?: number }> = ({ a, b, alpha, color = C.red, w = 0.012 }) => {
  if (alpha <= 0.01) return null;
  const d = b.clone().sub(a);
  const len = d.length();
  if (len < 1e-3) return null;
  const mid = a.clone().addScaledVector(d, 0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[w, w, len, 8]} />
      <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
    </mesh>
  );
};
/** the planted feet: every place a foot was set down since `from`, fading with age */
const Prints: React.FC<{ actor: FootActor; t: number; from: number; a: number; color?: string }> = ({ actor, t, from, a, color = "#E4E3DE" }) => {
  if (a <= 0.01) return null;
  const out: React.ReactNode[] = [];
  for (const [side, plan] of [
    ["L", actor.lead],
    ["R", actor.rear],
  ] as const) {
    let prev = plan.start;
    plan.steps.forEach((s, i) => {
      // the spot the foot LEFT, printed at the moment it left
      if (s.t0 >= from && s.t0 <= t) {
        const age = t - s.t0;
        const k = clamp01(1 - age / 5.5);
        out.push(<FootRing key={`${side}${i}`} p={[prev.x, prev.z]} a={a * 0.55 * k} color={color} r={0.085} y={0.013} />);
      }
      prev = s;
    });
  }
  return <>{out}</>;
};
/** the mirror: a sheet of glass standing on x = 0, framed */
const Mirror: React.FC<{ z: number; a: number }> = ({ z, a }) =>
  a <= 0.01 ? null : (
    <group position={[0, 0, z]}>
      <mesh position={[0, 1.08, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, a, 1]}>
        <planeGeometry args={[1.9, 2.16]} />
        <meshPhysicalMaterial color="#E4E3DE" transparent opacity={0.1 * a} roughness={0.08} metalness={0.7} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {[
        [0, 2.17, 1.96, 0.03],
        [0, 0.0, 1.96, 0.03],
      ].map(([y, , w, h], i) => (
        <mesh key={i} position={[0, y as number, 0]} scale={[1, a, 1]}>
          <boxGeometry args={[0.03, h as number, w as number]} />
          <meshStandardMaterial color="#2A2B2E" roughness={0.5} metalness={0.3} />
        </mesh>
      ))}
      {[-0.97, 0.97].map((dz) => (
        <mesh key={dz} position={[0, 1.08, dz]} scale={[1, a, 1]}>
          <boxGeometry args={[0.03, 2.2, 0.03]} />
          <meshStandardMaterial color="#2A2B2E" roughness={0.5} metalness={0.3} />
        </mesh>
      ))}
    </group>
  );

/* -------------------------------------------------------------- scene -- */

const GHOST: Look = { body: "#E4E3DE", joint: "#B8B6B0", glove: "#E4E3DE", gloss: 0.2, gloveScale: 0.9 };
const TALL_LOOK: Look = { ...LOOKS.proRival, body: "#26282C" };
type Draw = { key: string; out: ActorOut; look: Look; scale?: number; mirror?: boolean; opacity?: number; shadows?: boolean; at?: [number, number]; facing?: number };

export const SparrFootworkScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const tw = t;
  const cast = T.castOf(w);
  const hero = cast.h;
  const rival = cast.o;
  const isMap = w === "W8";
  const heroMirror = w === "W5";
  const rivalScale = w === "W6" ? T.TALL : 1;

  const sh = hero ? hero.at(tw, 0.3) : null;
  const so = rival ? rival.at(tw, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = hero ? hero.at(ts).pos : [0, 0];
    const op = rival ? rival.at(ts).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!hero || !rival) return 0;
    const a = hero.at(ts).pos;
    const b = rival.at(ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = whipAt(t);
  const cam = applyWhip(camAt(SHOTS[w], tw, focus, span, 0.8), cover ? 0 : whip.ang);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the room */
  let level = 0.95;
  let spot = 1.1;
  let red = 0.2;
  // «من النادي للعالم الحقيقي»: the ring opens and the floor becomes the city
  const open = w === "W9" ? ss(T.D9.open, T.D9.openDone, tw) : 0;
  const mapMix = w === "W9" ? ss(T.D9.map, T.D9.mapDone, tw) : isMap ? 1 : 0;
  if (w === "W2" || w === "W3" || w === "W4") {
    level = 1.05;
    spot = 1.2;
    red = 0.15;
  } else if (w === "W5" || w === "W6") {
    level = 0.6;
    spot = 1.5;
    red = 0.4;
  } else if (w === "W9") {
    level = lerp(0.42, 0.62, mapMix);
    spot = 1.6;
    red = 0.45;
  }
  // every landed blow: a flash
  const flashes: [number, number][] = [
    [T.D0.hitLand, 0.3],
    [T.D2.stumble, 0.15],
    [T.D3.jabLand, 0.3],
    [T.D4.hit1Land, 0.3],
    [T.D4.hit2Land, 0.35],
    [T.D5.landAt, 0.35],
    [T.D6.hookLand, 0.35],
  ];
  let hitFlash = 0;
  for (const [at, g] of flashes) hitFlash = Math.max(hitFlash, g * clamp01(1 - Math.abs(tw - at) / 0.09));
  red += 0.5 * Math.max(...flashes.map(([at]) => clamp01(1 - (tw - at) / 0.9) * (tw >= at ? 1 : 0)));
  const trussOn = cam.pos.y < 4.9 && !isMap && open < 0.7;
  const focusPt: [number, number] = sh ? sh.pos : so ? so.pos : [0, 0];

  /* ---- the men */
  const draws: Draw[] = [];
  if (sh && hero) draws.push({ key: "h", out: sh, look: LOOKS.proHero, mirror: heroMirror });
  if (so && rival) {
    const op = w === "W7" ? 1 - ss(T.D7.fade, T.D7.fadeDone, tw) : 1;
    if (op > 0.01) draws.push({ key: "o", out: so, look: w === "W6" ? TALL_LOOK : LOOKS.proRival, scale: rivalScale, opacity: op });
  }

  const fx: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const HB = sh ? bonesOf(rig, sh, { mirror: heroMirror }) : null;
  const OB = so ? bonesOf(rig, so, { scale: rivalScale }) : null;

  /* ---- every landed blow: a flash on that man's head; every full punch in the flurry: a spark */
  for (const [a, b, k] of [
    [hero, HB, "h"],
    [rival, OB, "o"],
  ] as const) {
    if (!a || !b) continue;
    a.pushes.forEach((p, i) => {
      const kk = clamp01(1 - Math.abs(tw - p.t) / 0.12);
      if (kk <= 0.01) return;
      const hd = b.head;
      fx.push(<Glow key={`im${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.75 * kk * Math.min(1.4, p.mag * 7)} alpha={kk * 0.9} />);
      fx.push(<Glow key={`im2${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.22 * kk} color="#FFFFFF" alpha={kk} />);
    });
  }
  if (w === "W0" && tw >= T.D0.flurry0 && tw <= T.D0.flurry1 + 0.4) {
    for (const [o, b, k] of [
      [sh, HB, "h"],
      [so, OB, "o"],
    ] as const) {
      if (!o || !b) continue;
      if (o.extL > 0.9) fx.push(<Glow key={`sp${k}L`} p={[b.gloveL.x, b.gloveL.y, b.gloveL.z]} size={0.3 * o.extL} color="#FFFFFF" alpha={0.7} />);
      if (o.extR > 0.9) fx.push(<Glow key={`sp${k}R`} p={[b.gloveR.x, b.gloveR.y, b.gloveR.z]} size={0.3 * o.extR} color="#FFFFFF" alpha={0.7} />);
    }
  }

  /* ---- W0 · the hook: the feet lit, the hands dark; the prints; attack / defend / the line */
  if (w === "W0" && sh && so && HB && OB) {
    const fa = win(tw, T.D0.feet, T.D0.feet + 0.25, T.D0.feetOut, T.D0.feetOut + 0.3);
    if (fa > 0.01) {
      fx.push(<FootRing key="fl" p={sh.footL} a={fa} r={0.17} />);
      fx.push(<FootRing key="fr" p={sh.footR} a={fa} r={0.17} />);
      fx.push(<Glow key="flg" p={[sh.footL[0], 0.08, sh.footL[1]]} size={0.5 * fa} alpha={0.5 * fa} />);
      fx.push(<Glow key="frg" p={[sh.footR[0], 0.08, sh.footR[1]]} size={0.5 * fa} alpha={0.5 * fa} />);
    }
    // «إيديك»: the gloves light and go dark
    const ha = win(tw, T.D0.handsGlow, T.D0.handsGlow + 0.15, T.D0.handsGlow + 0.35, T.D0.handsOut);
    if (ha > 0.01) {
      [HB.gloveL, HB.gloveR].forEach((g, i) => fx.push(<Glow key={`hg${i}`} p={[g.x, g.y, g.z]} size={0.45 * ha} color="#8E9094" alpha={0.6 * ha} />));
    }
    // the prints
    const pa = win(tw, T.D0.prints, T.D0.prints + 0.3, T.D0.printsOut, T.D0.printsOut + 0.4);
    if (pa > 0.01) {
      fx.push(<Prints key="ph" actor={hero as FootActor} t={tw} from={T.D0.prints - 0.3} a={pa} />);
      fx.push(<Prints key="po" actor={rival as FootActor} t={tw} from={T.D0.prints - 0.3} a={pa} color="#B8B6B0" />);
    }
    // «تهاجم» / «تدافع» on the hero, from above
    const [ax, ay] = P(sh.pos[0], 0.05, sh.pos[1] + 0.55);
    labels.push(<Tag key="atk" x={ax} y={ay} text="تهاجم" a={win(tw, T.D0.attackTag, T.D0.attackTag + 0.2, T.D0.defendTag - 0.1, T.D0.defendTag + 0.1)} red size={44} />);
    labels.push(<Tag key="def" x={ax} y={ay} text="تدافع" a={win(tw, T.D0.defendTag, T.D0.defendTag + 0.2, T.D0.tagsOut, T.D0.tagsOut + 0.25)} size={44} />);
    // «بالمسافة»: the dashed line between them
    const la = win(tw, T.D0.line, T.D0.line + 0.3, T.D0.lineOut, T.D0.lineOut + 0.3);
    if (la > 0.01) {
      fx.push(<FloorLine key="dl" a={sh.pos} b={so.pos} color="#C21026" alpha={la * 0.9} width={0.035} dashed y={0.02} />);
      const [lx, ly] = P((sh.pos[0] + so.pos[0]) / 2, 0.02, (sh.pos[1] + so.pos[1]) / 2 + 0.45);
      labels.push(<Tag key="dist" x={lx} y={ly} text="المسافة" a={la} red size={44} />);
    }
  }

  /* ---- W2 · first: the crossing — the base of support, the X, «أبطأ» */
  if (w === "W2" && sh && HB) {
    const sa = win(tw, T.D2.support, T.D2.support + 0.3, T.D2.supportOut, T.D2.supportOut + 0.3);
    if (sa > 0.01) fx.push(<Support key="sup" out={sh} alpha={sa} footYawL={sh.facing + sh.pose.footL.yaw} footYawR={sh.facing + sh.pose.footR.yaw} plumb={false} />);
    T.D2.xAt.forEach((x, i) => {
      const a = win(tw, x - 0.05, x + 0.1, x + 0.75, x + 1.0);
      if (a <= 0.01) return;
      const [px, py] = P((sh.footL[0] + sh.footR[0]) / 2, 0.08, (sh.footL[1] + sh.footR[1]) / 2);
      labels.push(<Cross key={`x${i}`} x={px} y={py} a={a} size={170} />);
    });
    const [sx, sy] = P(sh.pos[0], 0.05, sh.pos[1] + 0.6);
    labels.push(<Tag key="slow" x={sx} y={sy} text="أبطأ" a={win(tw, T.D2.slowTag, T.D2.slowTag + 0.2, T.D2.slowTagOut, T.D2.slowTagOut + 0.25)} red size={46} />);
    // the rival's foot, the right way: a bone ring on the foot that moves first
    if (so) {
      const ra = win(tw, T.D2.rivalStep, T.D2.rivalStep + 0.2, T.D2.rivalStep + 0.9, T.D2.rivalStep + 1.2);
      fx.push(<FootRing key="rr" p={so.footL} a={ra} color="#E4E3DE" r={0.14} />);
    }
  }

  /* ---- W3 · second: the wrong foot first — rings and names on the feet, the base, «مكشوف» */
  if (w === "W3" && sh && HB) {
    const sa = win(tw, T.D3.support, T.D3.support + 0.3, T.D3.supportOut, T.D3.supportOut + 0.3);
    if (sa > 0.01) fx.push(<Support key="sup3" out={sh} alpha={sa} footYawL={sh.facing + sh.pose.footL.yaw} footYawR={sh.facing + sh.pose.footR.yaw} plumb={false} />);
    const ra = win(tw, T.D3.rearTag, T.D3.rearTag + 0.2, T.D3.rearTagOut, T.D3.rearTagOut + 0.3);
    if (ra > 0.01) {
      fx.push(<FootRing key="rf" p={sh.footR} a={ra} r={0.16} />);
      const [rx, ry] = P(sh.footR[0], 0.62, sh.footR[1]);
      labels.push(<Tag key="rft" x={rx} y={ry} text="الخلفية" a={ra} red size={40} />);
    }
    const fa = win(tw, T.D3.frontTag, T.D3.frontTag + 0.2, T.D3.frontTagOut, T.D3.frontTagOut + 0.3);
    if (fa > 0.01) {
      fx.push(<FootRing key="ff" p={sh.footL} a={fa} r={0.16} />);
      const [lx, ly] = P(sh.footL[0], 0.62, sh.footL[1]);
      labels.push(<Tag key="fft" x={lx} y={ly} text="الأمامية" a={fa} red size={40} />);
    }
    const [hx, hy] = P(HB.head.x, HB.head.y + 0.45, HB.head.z);
    labels.push(<Stamp key="exp" x={hx} y={hy} t={tw} at={T.D3.exposedStamp} text="مكشوف" red hold={T.D3.stampsOut - T.D3.exposedStamp} size={64} />);
  }

  /* ---- W4 · third: the bands, the jab that falls short, «قريب زيادة» */
  if (w === "W4" && sh && so && HB && OB) {
    const ba = win(tw, T.D4.bands, T.D4.bands + 0.4, T.D4.bandsOut, T.D4.bandsOut + 0.3);
    const farK = 0.35 + 0.65 * win(tw, T.D4.farTag, T.D4.farTag + 0.2, T.D4.farTagOut, T.D4.farTagOut + 0.3);
    const closeK = 0.35 + 0.65 * ss(T.D4.closeTag, T.D4.closeTag + 0.2, tw);
    if (ba > 0.01) {
      fx.push(<Band key="b1" p={so.pos} r0={1.02} r1={1.22} a={0.32 * ba} color="#E4E3DE" />);
      fx.push(<Band key="b0" p={so.pos} r0={0.0} r1={0.86} a={0.16 * ba * closeK} />);
      fx.push(<Band key="b2" p={so.pos} r0={1.5} r1={2.4} a={0.13 * ba * farK} />);
    }
    // «بعيد»: the jab ends in air — the gap from the glove to the head
    const ga = win(tw, T.D4.gapLine, T.D4.gapLine + 0.25, T.D4.gapOut, T.D4.gapOut + 0.3);
    if (ga > 0.01) {
      fx.push(<Link key="gap" a={HB.gloveL} b={OB.head} alpha={0.85 * ga} />);
      const m = HB.gloveL.clone().lerp(OB.head, 0.5);
      const [gx, gy] = P(m.x, m.y + 0.3, m.z);
      labels.push(<Tag key="far" x={gx} y={gy} text="بعيد" a={ga} red size={46} />);
    }
    const [cx2, cy2] = P(HB.head.x, HB.head.y + 0.45, HB.head.z);
    labels.push(<Tag key="close" x={cx2} y={cy2} text="قريب زيادة" a={win(tw, T.D4.closeTag, T.D4.closeTag + 0.2, T.D4.closeTagOut, T.D4.closeTagOut + 0.3)} red size={44} />);
  }

  /* ---- W5 · Lomachenko: the two lines from the rival, the ghost where he was, the stamp */
  if (w === "W5" && sh && so && HB && OB) {
    const aa = win(tw, T.D5.arc, T.D5.arc + 0.3, T.D5.arcOut, T.D5.arcOut + 0.3);
    const ghostPos: [number, number] = [0.85, 0];
    if (aa > 0.01) {
      fx.push(<FloorLine key="l0" a={so.pos} b={ghostPos} color="#E4E3DE" alpha={0.5 * aa} width={0.025} dashed y={0.018} />);
      fx.push(<FloorLine key="l1" a={so.pos} b={sh.pos} color="#C21026" alpha={0.9 * aa} width={0.035} y={0.02} />);
      const [lx, ly] = P((so.pos[0] + sh.pos[0]) / 2, 0.02, (so.pos[1] + sh.pos[1]) / 2 + 0.4);
      labels.push(<Tag key="ang" x={lx} y={ly} text="الزاوية" a={aa * ss(T.D5.step1 + 0.4, T.D5.step1 + 0.7, tw)} red size={42} />);
    }
    const ga = win(tw, T.D5.ghost, T.D5.ghost + 0.3, T.D5.ghostOut, T.D5.ghostOut + 0.3);
    if (ga > 0.01) draws.push({ key: "g5", out: T.W5ghost.at(tw, 0.3), look: GHOST, opacity: 0.38 * ga, shadows: false, mirror: true });
    const [sx, sy] = P(OB.head.x, OB.head.y + 0.5, OB.head.z);
    labels.push(<Stamp key="unx" x={sx} y={sy} t={tw} at={T.D5.stamp} text="من مكان ما بتتوقعه" red hold={T.D5.stampOut - T.D5.stamp} size={50} />);
  }

  /* ---- W7 · real people: the tag, the glass, the reflection */
  if (w === "W7" && sh && HB) {
    if (OB) {
      const [ox, oy] = P(OB.head.x, OB.head.y + 0.45, OB.head.z);
      labels.push(<Tag key="real" x={ox} y={oy} text="ناس حقيقيين" a={win(tw, T.D7.realTag, T.D7.realTag + 0.2, T.D7.realTagOut, T.D7.realTagOut + 0.3)} size={44} />);
    }
    const ma = ss(T.D7.mirror, T.D7.mirror + 0.5, tw);
    if (ma > 0.01) {
      fx.push(<Mirror key="glass" z={sh.pos[1]} a={ma} />);
      draws.push({ key: "refl", out: sh, look: LOOKS.proHero, at: [-sh.pos[0], sh.pos[1]], facing: -sh.facing, mirror: true, opacity: 0.55 * ma, shadows: false });
      const [mx, my] = P(0, 2.35, sh.pos[1]);
      labels.push(<Tag key="mir" x={mx} y={my} text="المراية" a={win(tw, T.D7.mirrorTag, T.D7.mirrorTag + 0.2, T.D7.mirrorTagOut, T.D7.mirrorTagOut + 0.3)} size={44} />);
    }
  }

  /* ---- W9 · alone: «لحالك» on the man; the pings on the city */
  let ping = 0;
  let pingA = 0;
  if (w === "W9" && sh && HB) {
    const [hx, hy] = P(HB.head.x, HB.head.y + 0.45, HB.head.z);
    labels.push(<Tag key="alone" x={hx} y={hy} text="لحالك" a={win(tw, U.alone.at, U.alone.at + 0.2, U.alone.out, U.alone.out + 0.3)} size={44} />);
    for (const tp of T.D9.pings) {
      const k = (tw - tp) / 1.1;
      if (k >= 0 && k < 1) {
        ping = 0.4 + k * 7;
        pingA = (1 - k) * 0.9;
      }
    }
  }

  const floorIsMap = isMap || w === "W9";
  const ringOpen = isMap ? 1 : open;

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        style={{ filter: whip.blur > 0.3 && !cover ? `blur(${whip.blur}px)` : undefined }}
      >
        <fog attach="fog" args={["#0D0D0E", camD + (floorIsMap ? 14 : 5), camD + (floorIsMap ? 70 : 20)]} />
        <CameraRig cam={cam} />
        <Preload tex={[map, logo]} />
        <Lights level={level} spot={spot} red={red} target={focusPt} />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.55 * level + 0.15} color="#EDE7DC" />
        {floorIsMap ? (
          <MapFloor mapW={15} map={map} focus={focusPt} ring={isMap ? 0 : 1 - 0.4 * mapMix} grid={0.6} reveal={isMap ? 40 : mapMix * 45} mapMix={mapMix} ping={ping} pingA={pingA} fadeFar={140} />
        ) : (
          <GymFloor />
        )}
        {!isMap ? <Ring cam={cam.pos} logo={logo} open={ringOpen} canvas={1 - ringOpen} /> : null}
        {trussOn ? <Truss level={level} /> : null}
        {!floorIsMap || (w === "W9" && open < 0.95) ? <Bags t={t} alpha={w === "W9" ? 1 - open : 1} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level * (1 - mapMix)} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={110} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            {(d.opacity ?? 1) > 0.6 ? <BlobShadow x={(d.at ?? d.out.pos)[0]} z={(d.at ?? d.out.pos)[1]} r={0.62 * (d.scale ?? 1)} a={0.55 * (d.opacity ?? 1)} /> : null}
            <Fighter rig={rig} out={d.out} look={d.look} scale={d.scale} mirror={d.mirror} opacity={d.opacity} shadows={d.shadows} at={d.at} facing={d.facing} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
      {w === "W5" ? <AbsoluteFill style={{ background: C.ia(0.55 * win(t, U.loma.in - 0.1, U.loma.in + 0.3, U.loma.out, U.loma.out + 0.4)) }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          {labels}
          <HookWords t={t} />
          <Tracker t={t} />
          <LomaCard t={t} />
          <TallStrong t={t} />
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} />
          <EndCard t={t} />
          <WordmarkHit t={t} at={U.sparr} />
          <WordmarkHit t={t} at={U.wordmark2} />
        </>
      )}
      <Grain />
      {!cover && hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: hitFlash } } /> : null}
    </AbsoluteFill>
  );
};

export const SparrFootworkReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrFootworkScene t={frame / T.FPS} />;
};

/** the cover: the feet lit, the hands dark */
export const SparrFootworkCover: React.FC = () => <SparrFootworkScene t={T.COVER_T} cover />;

export { ar, K };
