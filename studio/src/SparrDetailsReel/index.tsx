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
import { U } from "./timeline";
import { ahead } from "./actor";
import {
  Button,
  Captions,
  CounterList,
  CoverTitle,
  Crosshair,
  EndCard,
  HalfBar,
  Handle,
  Learned,
  PhoneScene,
  Picker,
  RoundClock,
  SameInstant,
  ShareCue,
  Stamp,
  Tag,
  Tracker,
  WordmarkHit,
  Years,
} from "./ui";

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("details assets"));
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

/** a point mirrored about a fighter's centre line (southpaws are drawn mirrored; floor marks follow) */
const mirrorPt = (out: ActorOut, p: [number, number]): [number, number] => {
  const f = [Math.sin(out.facing), Math.cos(out.facing)];
  const d = [p[0] - out.pos[0], p[1] - out.pos[1]];
  const k = d[0] * f[0] + d[1] * f[1];
  return [out.pos[0] + 2 * k * f[0] - d[0], out.pos[1] + 2 * k * f[1] - d[1]];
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

/** a ring on the canvas */
const FootRing: React.FC<{ p: [number, number]; a: number; color?: string; r?: number }> = ({ p, a, color = C.red, r = 0.1 }) =>
  a <= 0.01 ? null : (
    <mesh position={[p[0], 0.014, p[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r - 0.03, r, 40]} />
      <meshBasicMaterial color={color} transparent opacity={a} depthWrite={false} />
    </mesh>
  );

/** a cone on the canvas from a fighter toward a target: the angle a punch has */
const Cone: React.FC<{ from: [number, number]; to: [number, number]; w: number; a: number; color?: string }> = ({ from, to, w, a, color = C.red }) => {
  if (a <= 0.01) return null;
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const len = Math.hypot(dx, dz);
  const ang = Math.atan2(dx, dz);
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(-w / 2, len);
  shape.lineTo(w / 2, len);
  shape.lineTo(0, 0);
  return (
    <mesh position={[from[0], 0.012, from[1]]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial color={color} transparent opacity={0.3 * a} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/* -------------------------------------------------------------- scene -- */

/** a translucent bone man: where he would still be standing */
const GHOST: Look = { body: "#E4E3DE", joint: "#B8B6B0", glove: "#E4E3DE", gloss: 0.2 };

type Draw = { key: string; out: ActorOut; look: Look; scale?: number; mirror?: boolean; opacity?: number; shadows?: boolean };

export const SparrDetailsScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const tw = t;
  const cast = T.castOf(w);
  const hero = cast.h;
  const opp = cast.o;
  const isMap = w === "W6b";

  const sh = hero ? hero.at(tw, 0.3) : null;
  const so = opp ? opp.at(tw, 1.7) : null;
  const oppMirror = w === "W3";
  const oppScale = 1;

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
  const cam = applyWhip(camAt(SHOTS[w], tw, focus, span, 0.8), cover ? 0 : whip.ang);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- light */
  const level = w === "W5b" ? 0.62 : w === "W0" ? keys(tw, [[U.last - 0.2, 1], [U.last + 0.5, 0.8]]) : 1;
  const red = w === "W0" ? keys(tw, [[U.last - 0.2, 0.15], [U.last + 0.5, 0.75]]) : w === "W2" && tw < T.D2.cross2 ? 0.45 : w === "W5b" ? 0.55 : 0.15;
  const spot = w === "W5b" ? 1.4 : 1;
  const trussOn = cam.pos.y < 4.9 && !isMap;

  /* ---- fighters */
  const draws: Draw[] = [];
  if (sh) draws.push({ key: "h", out: sh, look: LOOK.hero });
  if (so) draws.push({ key: "o", out: so, look: oppMirror ? LOOK.rival : LOOK.rival, mirror: oppMirror, scale: oppScale, opacity: w === "W4" ? T.ghostA(tw) : 1 });
  // W7: three different opponents around him
  if (w === "W7") {
    T.W7.others.forEach((o, i) => {
      const out = o.a.at(tw, 0.9 * i);
      draws.push({ key: `x${i}`, out, look: o.look, scale: o.scale, mirror: o.mirror });
    });
  }

  const fx: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const HB = sh ? bonesOf(rig, sh) : null;
  const OB = so ? bonesOf(rig, so, { mirror: oppMirror, scale: oppScale }) : null;

  /* ---- every push is a blow landing: a flash on that man's head */
  for (const [a, b, k] of [
    [hero, HB, "h"],
    [opp, OB, "o"],
  ] as const) {
    if (!a || !b) continue;
    a.pushes.forEach((p, i) => {
      const kk = clamp01(1 - Math.abs(tw - p.t) / 0.12);
      if (kk <= 0.01) return;
      const hd = b.head;
      fx.push(<Glow key={`im${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.75 * kk} alpha={kk * 0.9} />);
      fx.push(<Glow key={`im2${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.22 * kk} color="#FFFFFF" alpha={kk} />);
    });
  }

  /* ---- W0 · the hook: the man on the bag, the years */
  let bagAngle = 0;
  if (w === "W0" || w === "W6a") {
    const hits = w === "W0" ? T.BAG_HITS0 : T.BAG_HITS6;
    for (const b of hits) {
      const d = tw - b.t;
      if (d < 0) continue;
      bagAngle -= b.k * 0.11 * Math.exp(-d * 0.9) * Math.sin(d * 2.9);
    }
    if (w === "W0" && HB) {
      const [x, y] = P(HB.head.x, HB.head.y + 0.55, HB.head.z);
      labels.push(<Years key="years" t={tw} x={x} y={y} />);
    }
  }

  /* ---- W1 · parry and return */
  if (w === "W1" && sh && so && HB && OB) {
    // the defence-only beat: a stamp over his head
    const [sx, sy] = P(HB.head.x, HB.head.y + 0.4, HB.head.z);
    labels.push(<Stamp key="defonly" x={sx} y={sy} t={tw} at={T.D1.stop} text="دفاع بس" red hold={1.2} />);
    // the button sits on his lead glove at the moment the parry lands
    const g = HB.gloveL;
    const [bx, by] = P(g.x, g.y + 0.1, g.z);
    labels.push(<Button key="btn" t={tw} x={bx} y={by} />);
    // «قبل ما يلحق يرجّع إيده»: his arm is still out there
    const og = OB.gloveL;
    const [tx, ty] = P(og.x, og.y + 0.28, og.z);
    labels.push(<Tag key="still" x={tx} y={ty} text="إيده لسا برا" a={win(tw, T.D1.still, T.D1.still + 0.2, T.D1.stillOut, T.D1.stillOut + 0.25)} red size={44} />);
    // the jab's line as it goes out, the parry pushing it off
    const pk = T.W1.h.parryK(tw);
    if (pk > 0.01) fx.push(<Glow key="pg" p={[HB.gloveR.x, HB.gloveR.y, HB.gloveR.z]} size={0.35 * pk} color="#E4E3DE" alpha={0.7 * pk} />);
  }

  /* ---- W2 · the cross, then the roll */
  let crosshair: React.ReactNode = null;
  if (w === "W2" && sh && so && HB) {
    const a = win(tw, T.D2.lock - 0.3, T.D2.lock, T.D2.lockOut, T.D2.lockOut + 0.3);
    if (a > 0.01) {
      const [x, y] = P(HB.head.x, HB.head.y + 0.03, HB.head.z);
      const lock = ss(T.D2.lock - 0.3, T.D2.lock, tw);
      crosshair = <Crosshair x={x} y={y} lock={lock} a={a} red />;
    }
    const [sx, sy] = P(HB.head.x, HB.head.y + 0.45, HB.head.z);
    labels.push(<Stamp key="open" x={sx} y={sy} t={tw} at={T.D2.hook1 + 0.2} text="مكشوف" red hold={0.9} />);
    // the hook that finds nothing
    const ob = bonesOf(rig, T.W2.o.at(T.D2.hook2 + 0.19, 1.7));
    const [mx, my] = P(ob.gloveL.x, ob.gloveL.y + 0.25, ob.gloveL.z);
    labels.push(<Stamp key="miss" x={mx} y={my} t={tw} at={T.D2.hook2 + 0.19} text="فاتت" hold={0.9} />);
    // «بنفس المكان»: the spot he keeps standing on, and the way out of it
    const spot = T.W2.h.at(T.D2.cross2 - 0.1).pos;
    const after = T.W2.h.at(T.D2.roll + 0.9).pos;
    const sa = win(tw, T.D2.place, T.D2.place + 0.25, T.D2.placeOut, T.D2.placeOut + 0.3);
    fx.push(<FootRing key="spot" p={spot} a={sa} r={0.42} />);
    const [px, py] = P(spot[0], 0, spot[1] + 0.55);
    labels.push(<Tag key="place" x={px} y={py} text="نفس المكان" a={sa} red />);
    const ca = win(tw, T.D2.cont, T.D2.cont + 0.25, T.D2.placeOut, T.D2.placeOut + 0.3);
    fx.push(<FloorLine key="cont" a={spot} b={after} color="#E4E3DE" alpha={ca} width={0.05} dashed y={0.02} />);
    const [cx, cy] = P(after[0], 0, after[1] + 0.5);
    labels.push(<Tag key="contt" x={cx} y={cy} text="تكملة" a={ca} solid />);
  }

  /* ---- W3 · the southpaw's feet */
  if (w === "W3" && sh && so) {
    const heroLead = sh.footL;
    const oppLead = mirrorPt(so, so.footL);
    const fa = win(tw, T.D3.feet, T.D3.feet + 0.25, T.D3.feetOut, T.D3.feetOut + 0.3);
    fx.push(<FootRing key="hl" p={heroLead} a={fa} color="#E4E3DE" />);
    fx.push(<FootRing key="ol" p={oppLead} a={fa} />);
    // the line both lead feet sit on
    const la = win(tw, T.D3.line, T.D3.line + 0.25, T.D3.lineOut, T.D3.lineOut + 0.3);
    const mid: [number, number] = [(heroLead[0] + oppLead[0]) / 2, (heroLead[1] + oppLead[1]) / 2];
    fx.push(<FloorLine key="sl" a={[mid[0], mid[1] - 1.4]} b={[mid[0], mid[1] + 1.4]} color="#C21026" alpha={la * 0.8} width={0.03} dashed y={0.018} />);
    const [lx, ly] = P(mid[0] + 0.5, 0, mid[1] + 1.1);
    labels.push(<Tag key="lt" x={lx} y={ly} text="نفس الخط" a={la} red />);
    // «خارج رجله»
    const oa = win(tw, T.D3.outside, T.D3.outside + 0.2, T.D3.outsideOut, T.D3.outsideOut + 0.3);
    const [ox, oy] = P(heroLead[0], 0, heroLead[1] + 0.35);
    labels.push(<Tag key="out" x={ox} y={oy} text="برا" a={oa} solid size={44} />);
    // the angle for the cross and the uppercut
    const ang = win(tw, T.D3.angle, T.D3.angle + 0.3, T.D3.angleOut, T.D3.angleOut + 0.3);
    const from = ahead(sh.pos, sh.facing, -0.18, 0.1);
    fx.push(<Cone key="cone" from={from} to={[so.pos[0], so.pos[1]]} w={0.9} a={ang} />);
    const [ax, ay] = P((from[0] + so.pos[0]) / 2 - 0.1, 0.02, (from[1] + so.pos[1]) / 2 + 0.6);
    labels.push(<Tag key="angt" x={ax} y={ay} text="زاوية" a={ang} red size={44} />);
    // the ghost: where he would still be standing, on the line
    const ga = win(tw, T.D3.ghost, T.D3.ghost + 0.3, T.D3.ghostOut, T.D3.ghostOut + 0.3);
    if (ga > 0.01) draws.push({ key: "g3", out: T.W3.ghost.at(tw, 0.3), look: GHOST, opacity: 0.4 * ga, shadows: false });
  }

  /* ---- W4 · the ghost opponent in the shadowboxing */
  // (opacity is in the draw list; the hits he takes flash like any other)

  /* ---- W5 · sparring with one goal */
  let roundClock: React.ReactNode = null;
  if (w === "W5" || w === "W5b") {
    roundClock = <RoundClock t={tw} from={T.D5.round} to={T.D5.learnedOut} start={T.D5.round} red={tw >= T.D5.tired ? 1 : 0} />;
    if (HB && w === "W5") {
      T.D5.reps.forEach((r, i) => {
        const [x, y] = P(HB.head.x, HB.head.y + 0.45, HB.head.z);
        labels.push(<Stamp key={`rep${i}`} x={x} y={y} t={tw} at={r} text={["١", "٢", "٣"][i]} red={i < 2} hold={0.5} />);
      });
    }
  }

  /* ---- W7 · different people */
  if (w === "W7") {
    T.W7.others.forEach((o, i) => {
      const out = o.a.at(tw, 0.9 * i);
      const b = bonesOf(rig, out, { mirror: o.mirror, scale: o.scale });
      const [x, y] = P(b.head.x, b.head.y + 0.5, b.head.z);
      labels.push(<Tag key={`who${i}`} x={x} y={y} text={o.name} a={win(tw, o.at, o.at + 0.25, T.D7.out, T.D7.out + 0.3)} red={i === 1} solid={i !== 1} size={44} />);
    });
  }

  const target: [number, number] = sh ? sh.pos : [0, 0];
  const dip = clamp01(1 - Math.abs(t - T.D5.tired) / 0.16);
  const bag = w === "W0" ? T.BAG0 : w === "W6a" ? T.BAG6 : null;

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
        {bag ? <Bag x={bag.x} z={bag.z} top={bag.top} len={bag.len} r={bag.r} angle={bagAngle} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            {(d.opacity ?? 1) > 0.6 ? <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62 * (d.scale ?? 1)} a={0.55 * (d.opacity ?? 1)} /> : null}
            <Fighter rig={rig} out={d.out} look={d.look} scale={d.scale} mirror={d.mirror} opacity={d.opacity} shadows={d.shadows} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          {labels}
          {crosshair}
          {roundClock}
          <Tracker t={t} />
          <SameInstant t={t} />
          <HalfBar t={t} />
          <CounterList t={t} />
          <Learned t={t} />
          <PhoneScene t={t} />
          <Handle t={t} />
          <ShareCue t={t} />
          <Picker t={t} />
          <Captions t={t} />
          <EndCard t={t} />
          <WordmarkHit t={t} />
        </>
      )}
      <Grain />
      {!cover && dip > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: dip * 0.7 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrDetailsReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrDetailsScene t={frame / T.FPS} />;
};

/** the cover: the two men mid-exchange in the first detail, the hook over them */
export const SparrDetailsCover: React.FC = () => <SparrDetailsScene t={T.COVER_T} cover />;
