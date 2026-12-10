import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { BlobShadow, Dust, Glow } from "../SparrStancesReel/Stage";
import { camAt, type Cam, type Focus } from "../SparrFiveReel/camera";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Truss } from "../SparrFiveReel/env";
import { Fighter, LOOKS, bonesOf, type Look } from "../SparrProAmReel/fighter";
import type { PressActor } from "../SparrPressReel/actor";
import { Lane, RopeRing } from "../SparrPressReel/props";
import { Ladder, MissingRung, type Rung } from "./props";
import { Pin } from "../SparrBagReel/props";
import { SHOTS, craneCam } from "./shots";
import * as T from "./timeline";
import { K } from "./timeline";
import { AppWalk, Captions, CoverExtras, EndCard, JoinChip, HookTitle, Partners, Tag, Tracker, WordmarkHit, ar } from "./ui";

/**
 * «بتقرأه؟ ولا حافظه؟» — a reel ABOUT Sparr, in #13's shape (Content Rules, 2026-11-25): the
 * fighter's problem for 24 s, the app named at 25 s and shown in three numbered steps with real
 * screens, the empty map said out loud, a send that is also the activation. No music.
 * This breaks «Sparr once, late» on purpose: reach per sign-up went from ~90 to ~1,470 under it.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("read assets"));
  useEffect(() => {
    const tl = new THREE.TextureLoader();
    Promise.all([
      new GLTFLoader().loadAsync(staticFile("reel-fighter3d/AnimationLibrary_Godot_Standard.gltf")),
      tl.loadAsync(staticFile("reel-best/map.jpg")),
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
type V2 = [number, number];

const Preload: React.FC<{ tex: THREE.Texture[] }> = ({ tex }) => {
  const gl = useThree((s) => s.gl);
  const [done] = useState(() => ({ v: false }));
  if (!done.v) {
    tex.forEach((x) => gl.initTexture(x));
    done.v = true;
  }
  return null;
};

const CameraRig: React.FC<{ cam: Cam; aspect: number }> = ({ cam, aspect }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(cam.target);
  camera.fov = cam.fov;
  camera.aspect = aspect;
  camera.near = 0.05;
  camera.far = 240;
  camera.updateProjectionMatrix();
  return null;
};

const projector = (cam: Cam, w: number, h: number) => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.05, 240);
  c.position.copy(cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(cam.target);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return (x: number, y: number, z: number): V2 => {
    const v = new THREE.Vector3(x, y, z).project(c);
    return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
  };
};

/* --------------------------------------------------------- transitions -- */

const whipAt = (t: number) => {
  for (const b of T.WHIPS) {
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
/** a blow that is meant knocks the lens: short, decaying, pure in t */
const applyShake = (cam: Cam, men: PressActor[], extra: [number, number][], t: number): Cam => {
  let sx = 0;
  let sy = 0;
  const knock = (t0: number, mag: number, seed: number) => {
    const dt = t - t0;
    if (mag < 0.1 || dt < 0 || dt > 0.5) return;
    const amp = mag * 0.24 * Math.exp(-dt / 0.11);
    sx += Math.sin(dt * 88 + seed * 1.7) * amp;
    sy += Math.cos(dt * 71 + seed * 2.3) * amp * 0.6;
  };
  men.forEach((m, mi) => m.pushes.forEach((p, i) => knock(p.t, p.mag, i + mi)));
  extra.forEach(([t0, mag], i) => knock(t0, mag + 0.05, i));
  if (!sx && !sy) return cam;
  const dir = cam.target.clone().sub(cam.pos).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  if (right.lengthSq() < 0.5) right.set(1, 0, 0);
  const off = right.multiplyScalar(sx).add(new THREE.Vector3(0, sy, 0));
  return { ...cam, pos: cam.pos.clone().add(off), target: cam.target.clone().add(off) };
};

/* ---------------------------------------------------------------- looks -- */

const HERO: Look = { ...LOOKS.proHero, gloveScale: 1.16 };
/** the man you know: every one of the four looks like this */
const RIVAL: Look = { ...LOOKS.proRival, body: "#6B6E74", joint: "#2A2B2E", gloveScale: 1.16 };
/** a man you have never met: lighter, and his own gloves */
const NEW: Look = { body: "#8B8E93", joint: "#2A2B2E", glove: "#17181A", gloss: 0.6, gloveScale: 1.16 };
/** the three the pro brings in: [look, scale, drawn mirrored (a southpaw), headgear] */
const PARTNERS: [Look, number, boolean, number][] = [
  [{ body: "#3A3D42", joint: "#17181A", glove: "#E4E3DE", gloss: 0.5, gloveScale: 1.16 }, 1, true, 0],
  [{ body: "#8B8E93", joint: "#2A2B2E", glove: "#17181A", gloss: 0.6, gloveScale: 1.16 }, 1.1, false, 0],
  [{ body: "#5A5D63", joint: "#1E1F22", glove: "#E4E3DE", gloss: 0.5, gloveScale: 1.2, trim: "#E4E3DE" }, 0.93, false, 1],
];

/* ----------------------------------------------------------------- pane -- */

type Draw = { key: string; out: ActorOut; look: Look; opacity?: number; scale?: number; mirror?: boolean; gear?: number };


const Pane: React.FC<{ t: number; id: T.WorldId; assets: Assets; cover: boolean }> = ({ t, id, assets, cover }) => {
  const { rig, map, logo } = assets;
  const W = 1080;
  const H = 1920;
  const world = T.WORLDS[id];
  const hero = world.p;
  const isMap = world.kind === "map";

  /* ---- who stands opposite */
  const pi = id === "P" ? (t < T.D_SWAPS[0] ? 0 : t < T.D_SWAPS[1] ? 1 : 2) : -1;
  const mate: PressActor | null = id === "P" ? T.D_PARTNERS[pi] : world.a;
  const mateOpt = id === "P" ? { scale: PARTNERS[pi][1], mirror: PARTNERS[pi][2] } : {};
  const men = T.menOf(world);

  const sp = hero.at(t, 0.3);
  const sa = mate ? mate.at(t, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): V2 => {
    if (Array.isArray(f)) return f;
    const hp = hero.at(ts).pos;
    const op = mate ? mate.at(ts).pos : hp;
    if (f === "H") return hp as V2;
    if (f === "O") return op as V2;
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const whip = cover ? { ang: 0, blur: 0 } : whipAt(t);
  let cam = id === "G" ? craneCam(t) : camAt(SHOTS[id]!, t, focus, undefined, 0.8);
  if (cover) cam = { ...cam, pos: cam.pos.clone().add(new THREE.Vector3(0, 0, -0.9)), target: cam.target.clone().add(new THREE.Vector3(0, 0, -0.9)) };
  cam = applyWhip(cam, whip.ang);
  if (!cover) cam = applyShake(cam, men, world.shakes, t);
  const P = projector(cam, W, H);
  const camD = cam.pos.distanceTo(cam.target);
  const overhead = cam.pos.y > 6;

  /* ---- the room: one lamp and a red rim */
  let level = 0.6;
  let spot = 1.5;
  let red = 0.42;
  let vignette = 0.25;
  if (id === "A") {
    const ease_ = win(t, T.K.andYou, T.K.andYou + 0.6, T.T_.TB - 0.3, T.T_.TB);
    level = 0.6 + 0.06 * ease_;
    red = 0.42 - 0.2 * ease_;
  } else if (id === "B" || id === "C") {
    level = 0.55;
    spot = 1.3;
    red = 0.2;
    vignette = 0.3;
  } else if (id === "D") {
    level = 0.66;
    spot = 1.4;
    red = 0.3;
    vignette = 0.25;
  } else if (id === "G") {
    level = 0.5;
    spot = 1.5;
    red = 0.25;
    vignette = 0.3;
  } else if (id === "H") {
    const warm = ss(T.DH.joins[4] - 0.3, T.DH.joins[4] + 0.4, t);
    level = 0.7 + 0.2 * warm;
    spot = 1.3;
    red = 0.2 + 0.2 * warm;
    vignette = 0.2;
  }
  if (overhead) red = Math.min(red, 0);
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;
  let hitFlash = 0;
  let heavy = 0;
  for (const m of men)
    for (const p of m.pushes) {
      if (p.mag < 0.12) continue;
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - p.t) / 0.07) * Math.min(1, p.mag / 0.2));
      if (p.mag >= 0.19 && t >= p.t) heavy = Math.max(heavy, clamp01(1 - (t - p.t) / 1.3));
    }
  red += 0.6 * heavy * (1 - 0.7 * glare);
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const focusPt: V2 = sp.pos as V2;

  /* ---- the men */
  const draws: Draw[] = [{ key: "p", out: sp, look: HERO }];
  if (sa && id === "P") draws.push({ key: `d${pi}`, out: sa, look: PARTNERS[pi][0], scale: PARTNERS[pi][1], mirror: PARTNERS[pi][2], gear: PARTNERS[pi][3] });
  else if (sa && id === "G") draws.push({ key: "a", out: sa, look: NEW });
  else if (sa) draws.push({ key: "a", out: sa, look: RIVAL });
  if (id === "C") T.C_REST.forEach((m, i) => draws.push({ key: `c${i}`, out: m.at(t, 0.9 * i), look: RIVAL, opacity: undefined }));
  if (id === "H") T.H_REST.forEach((m, i) => draws.push({ key: `h${i}`, out: m.at(t, 0.9 * i), look: RIVAL }));
  if (id === "G") T.CITY.forEach((c, i) => {
      const o = ss(c.at, c.at + 0.5, t);
      if (c.man && o > 0.01) draws.push({ key: `y${i}`, out: T.CITY_MEN[i].at(t, 0.9 * i), look: NEW, opacity: o < 0.99 ? o : undefined });
    });

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const PB = bonesOf(rig, sp);
  const PBh = PB.head.clone();
  const AB = sa ? bonesOf(rig, sa, mateOpt) : null;
  const ABh = AB ? AB.head.clone() : null;
  const headPx = (v: THREE.Vector3, dy = 0.5) => P(v.x, v.y + dy, v.z);
  const Lz = T.LAD.rungs;

  /* ---- every landed blow */
  const menNow: [PressActor | null, THREE.Vector3 | null, string][] = [
    [hero, PBh, "p"],
    [mate, ABh, "a"],
  ];
  for (const [a, hd, k] of menNow) {
    if (!a || !hd) continue;
    a.pushes.forEach((p, i) => {
      const kk = clamp01(1 - Math.abs(t - p.t) / 0.12);
      if (kk <= 0.01 || p.mag <= 0) return;
      if (p.mag < 0.05) {
        fx.push(<Glow key={`t${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.3 * kk} color="#E4E3DE" alpha={0.7 * kk} />);
      } else {
        fx.push(<Glow key={`im${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.75 * kk * Math.min(1.5, p.mag * 7)} alpha={kk * 0.9} />);
        fx.push(<Glow key={`im2${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
      }
    });
  }

  /* ---- THE LADDER on the floor */
  let ladder: React.ReactNode = null;
  if (id === "B" || id === "C" || id === "D") {
    const lightSpan = T.DB.light;
    const rungs: Rung[] = Lz.map((z, i) => {
      let lit: number;
      if (id === "B") {
        const t0 = lightSpan[0] + ((4 - i) / 4) * (lightSpan[1] - lightSpan[0]);
        lit = ss(t0, t0 + 0.3, t);
      } else if (id === "C") {
        lit = i === 0 ? 1 : ss(T.DC.arrive[i - 1] - 0.15, T.DC.arrive[i - 1] + 0.2, t);
      } else lit = 1;
      return { z, lit, red: i === 0 && id !== "D" ? 1 : 0 };
    });
    const a = id === "B" ? ss(lightSpan[0], lightSpan[0] + 0.3, t) : 1;
    ladder = <Ladder rungs={rungs} rail={[Lz[0] - 0.4, Lz[4] + 0.5]} alpha={a} railLit={id === "B" ? a : 1} />;
    const miss = id === "B" ? win(t, T.DB.missing, T.DB.missing + 0.25, T.T_.TC - 0.3, T.T_.TC - 0.05) : id === "C" ? win(t, T.T_.TC + 0.1, T.T_.TC + 0.4, T.T_.TC + 1.6, T.T_.TC + 1.9) : 0;
    floor.push(<MissingRung key="miss" z={Lz[0] - 0.85} a={miss} />);
    if (id === "C") {
      // a bone pool under each of the four as they arrive, so each reads from above
      [-0.5, 0.4, 1.25, 2.05].forEach((z, k) => floor.push(<Pool key={`pp${k}`} x={0} z={z} a={0.28 * ss(T.DC.arrive[k] - 0.15, T.DC.arrive[k] + 0.25, t)} r={0.62} />));
    }
  }
  if (ladder) floor.push(React.cloneElement(ladder as React.ReactElement, { key: "ladder" }));

  /* ---- C · the same four, numbered */
  if (id === "C" && ABh) {
    const heads = [ABh, ...T.C_REST.map((m, i) => bonesOf(rig, m.at(t, 0.9 * i)).head.clone())];
    heads.forEach((h, i) => {
      const at = T.DC.nums[i];
      const [x, y] = headPx(h, 0.44);
      labels.push(<Tag key={`n${i}`} x={x + 150} y={y} text={ar(i + 1)} a={win(t, at, at + 0.16, T.DC.numsOut, T.DC.numsOut + 0.2)} solid size={52} />);
    });
  }

  /* ---- P · a different problem each time: «؟» over the new man */
  if (id === "P" && ABh) {
    const at = T.DP.q[pi];
    const [x, y] = headPx(ABh, 0.4 * PARTNERS[pi][1]);
    const out = T.DP.qOut[pi];
    labels.push(<Tag key={`q${pi}`} x={x} y={y} text="؟" a={win(t, at, at + 0.14, out, out + 0.15)} red size={64} />);
  }

  /* ---- G · the city under the ring, full of ladders, and the man a few streets away */
  let mapMix = 0;
  let reveal = 0;
  let ping = 0;
  let pingA = 0;
  if (id === "G") {
    const D = T.DG;
    mapMix = ss(D.reveal[0], D.reveal[0] + 0.8, t);
    reveal = 44 * ss(D.reveal[0], D.reveal[1], t);
    const joined = ss(D.connect, D.connect + 0.28, t);
    const farOn = ss(D.farOn, D.farOn + 0.5, t);
    const own = 0.35 + 0.65 * ss(D.ownLit, D.ownLit + 0.6, t);
    const ownRungs: Rung[] = [0, 1, 2, 3, 4].map((i) => ({ z: i * 0.85, lit: own, red: i === 0 ? 1 : 0 }));
    floor.push(<Ladder key="own" rungs={ownRungs} rail={[-0.4, 4.0]} alpha={1} railLit={own} />);
    // his ladder runs away behind him
    const farRungs: Rung[] = [0, 1, 2, 3, 4].map((i) => ({ z: T.FAR[1] - i * 0.85, lit: farOn, red: i === 0 && joined > 0.5 ? 1 : 0 }));
    floor.push(<Ladder key="far" x={T.FAR[0]} rungs={farRungs} rail={[T.FAR[1] + 0.4, T.FAR[1] - 4.0]} alpha={0.2 + 0.8 * farOn} railLit={farOn} />);
    T.CITY.forEach((c, i) => {
      const lit = ss(c.at, c.at + 0.5, t);
      const rs: Rung[] = [0, 1, 2, 3, 4].map((k) => ({ z: c.z + k * 0.85, lit }));
      floor.push(<Ladder key={`city${i}`} x={c.x} rungs={rs} rail={[c.z - 0.4, c.z + 4.0]} alpha={mapMix} railLit={lit} />);
    });
    floor.push(<Pool key="ph" x={0} z={0} a={0.5} r={2.0} />);
    floor.push(<Pool key="pf" x={T.FAR[0]} z={T.FAR[1]} a={0.75 * farOn} r={2.2} color={joined > 0.5 ? "#C21026" : "#E9E2D6"} />);
    const k = D.lineTo * ss(D.line[0], D.line[1], t) + (1 - D.lineTo) * joined;
    floor.push(<Lane key="ln" a={[0, -0.7]} b={[T.FAR[0], T.FAR[1] + 0.8]} width={0.5} alpha={0.9} color={joined > 0.5 ? "#C21026" : "#E4E3DE"} reveal={k} y={0.02} />);
    ping = (t - D.connect) * 11;
    pingA = t >= D.connect ? clamp01(1 - (t - D.connect) / 1.3) : 0;
    const at = (u: number): V2 => P(T.FAR[0] * u, 0.05, T.FAR[1] * u);
    const [qx, qy] = at(D.lineTo + 0.13);
    labels.push(<Tag key="q" x={qx} y={qy} text="؟" a={win(t, D.q, D.q + 0.16, D.connect - 0.05, D.connect + 0.05)} red size={72} />);
  }

  /* ---- H · one session: the ring on the floor, and each man steps into it */
  if (id === "H") {
    const D = T.DH;
    const on = ss(D.spot, D.spot + 0.3, t);
    const n = D.joins.filter((x) => t >= x).length;
    floor.push(<Pool key="sp" x={0} z={0} a={(0.2 + 0.06 * n) * on} r={1.9} color={n >= 5 ? "#C21026" : "#E9E2D6"} />);
    floor.push(<Pin key="spot" x={0} z={0} a={on * (1 - 0.7 * ss(D.joins[0], D.joins[0] + 0.3, t))} r={0.36} />);
    D.joins.forEach((jt) => {
      const kk = clamp01(1 - Math.abs(t - jt) / 0.14);
      if (kk > 0.01) fx.push(<Glow key={`j${jt}`} p={[0, 0.05, 0]} size={0.9 * kk} color="#E4E3DE" alpha={0.5 * kk} />);
    });
  }

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "hidden", backgroundColor: C.ink }}>
      <ThreeCanvas
        width={W}
        height={H}
        shadows
        camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        style={{ filter: whip.blur > 0.3 ? `blur(${whip.blur}px)` : undefined }}
      >
        <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 16 : 5), camD + (isMap ? 80 : 20)]} />
        <CameraRig cam={cam} aspect={W / H} />
        <Preload tex={[map, logo]} />
        <Lights level={level} spot={spot} red={red} target={focusPt} />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.55 * level + 0.15} color="#EDE7DC" />
        {isMap ? (
          <>
            <MapFloor mapW={15} map={map} focus={[0, 0]} ring={1 - 0.6 * mapMix} grid={0.7} reveal={reveal} mapMix={mapMix} ping={ping} pingA={pingA} fadeFar={150} />
            <pointLight position={[T.FAR[0] + 0.6, 2.6, T.FAR[1] + 1.4]} intensity={26 * ss(T.DG.farOn, T.DG.farOn + 0.5, t)} distance={9} decay={2} color="#F2E9DC" />
            {floor}
          </>
        ) : (
          <>
            <GymFloor />
            <RopeRing cam={cam.pos} look={cam.target} logo={logo} open={0} />
            {floor}
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level} r={2.4} /> : null}
        <Dust t={t} center={focusPt} n={110} />
        {draws.map((d) => (
          <React.Fragment key={d.key + (d.opacity !== undefined ? "g" : "")}>
            {d.opacity === undefined ? <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62 * (d.scale ?? 1)} a={0.55} /> : null}
            <Fighter rig={rig} out={d.out} look={d.look} opacity={d.opacity ?? 1} scale={d.scale ?? 1} mirror={d.mirror ?? false} gear={d.gear ?? 0} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {vignette > 0 ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${vignette}) 80%)` }} /> : null}
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? null : labels}
      {!cover && hitFlash > 0.01 ? <div style={{ position: "absolute", inset: 0, backgroundColor: C.bone, opacity: hitFlash * 0.27 }} /> : null}
    </div>
  );
};

/* ---------------------------------------------------------------- scene -- */

export const SparrBestScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  // the 3D frame is not drawn while the app covers it: it waits on its last frame
  const t3 = T.inUI(t) ? T.T_.TUI - 1 / T.FPS : Math.min(t, T.T_.TEND + 0.5);
  const id = T.inUI(t) ? "G" : T.worldAt(t);
  // «ثلاث خطوات»: the city goes down behind the three boxes
  const dim = ss(T.DG.boxes - 0.1, T.DG.boxes + 0.3, t) * (t < T.T_.TUI ? 1 : 0);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Pane t={t3} id={id} assets={assets} cover={cover} />
      {cover ? (
        <>
          <HookTitle t={0} cover />
          <CoverExtras />
        </>
      ) : (
        <>
          {dim > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.ink, opacity: 0.55 * dim }} /> : null}
          <HookTitle t={t} />
          <Partners t={t} />
          <JoinChip t={t} />
          <AppWalk t={t} />
          <Tracker t={t} />
          <Captions t={t} />
          <WordmarkHit t={t} at={T.DG.connect} out={T.DG.wordOut} />
          <EndCard t={t} />
        </>
      )}
      {/* the grain's vignette greys a light page: it stays on the dark frames only */}
      {T.inUI(t) && !cover ? null : <Grain />}
    </AbsoluteFill>
  );
};

export const SparrBestReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrBestScene t={frame / T.FPS} />;
};

/** the cover: the ghost has thrown, and he has not */
export const SparrBestCover: React.FC = () => <SparrBestScene t={T.COVER_T} cover />;

export { K };
