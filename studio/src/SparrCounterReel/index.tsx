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
import { HeavyBag, Mark, RopeRing } from "../SparrPressReel/props";
import { Place, Stamp, Tag } from "../SparrPressReel/ui";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, CoverTitle, EndCard, Handle, HookTitle, PhoneScene, WordmarkHit } from "./ui";

/**
 * «خصمك بستناك تغلط؟» — an audience reel (knowledge first, Sparr once, late). No music.
 * Two IK boxers and one drawn idea: the LINE your first punch always takes, and his answer
 * already waiting on it. The fix is the same line started and not thrown.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("counter assets"));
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
/** a blow that is meant knocks the lens: short, decaying, pure in t */
const applyShake = (cam: Cam, men: PressActor[], t: number): Cam => {
  let sx = 0;
  let sy = 0;
  men.forEach((m, mi) =>
    m.pushes.forEach((p, i) => {
      const dt = t - p.t;
      if (p.mag < 0.1 || dt < 0 || dt > 0.5) return;
      const amp = p.mag * 0.24 * Math.exp(-dt / 0.11);
      sx += Math.sin(dt * 88 + (i + mi) * 1.7) * amp;
      sy += Math.cos(dt * 71 + (i + mi) * 2.3) * amp * 0.6;
    }),
  );
  if (!sx && !sy) return cam;
  const dir = cam.target.clone().sub(cam.pos).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  if (right.lengthSq() < 0.5) right.set(1, 0, 0);
  const off = right.multiplyScalar(sx).add(new THREE.Vector3(0, sy, 0));
  return { ...cam, pos: cam.pos.clone().add(off), target: cam.target.clone().add(off) };
};

/* ---------------------------------------------------------------- looks -- */

const HERO: Look = { ...LOOKS.proHero, gloveScale: 1.16 };
const RIVAL: Look = { ...LOOKS.proRival, gloveScale: 1.16 };

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look };

/** the line of a punch, drawn on the frame from the glove to where it is going */
const PunchLine: React.FC<{ a: [number, number]; b: [number, number]; reveal: number; alpha: number; dashed?: boolean }> = ({ a, b, reveal, alpha, dashed = false }) => {
  if (alpha <= 0.01 || reveal <= 0.01) return null;
  const x2 = a[0] + (b[0] - a[0]) * reveal;
  const y2 = a[1] + (b[1] - a[1]) * reveal;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: alpha }}>
      <line x1={a[0]} y1={a[1]} x2={x2} y2={y2} stroke={C.red} strokeWidth={26} strokeOpacity={0.28} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={x2} y2={y2} stroke={C.red} strokeWidth={8} strokeLinecap="round" strokeDasharray={dashed ? "22 18" : undefined} />
      <circle cx={x2} cy={y2} r={16} fill={C.red} />
    </svg>
  );
};

export const SparrCounterScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const cast = T.castOf(w);
  const hero = cast.p;
  const mate = cast.a;
  const men = T.menOf(w);
  const isMap = w === "I";
  const isBag = w === "H";

  const sp = hero ? hero.at(t, 0.3) : null;
  const sa = mate ? mate.at(t, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = hero ? hero.at(ts).pos : [0, 0];
    const op = mate ? mate.at(ts).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!hero || !mate) return 0;
    const a = hero.at(ts).pos;
    const b = mate.at(ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = whipAt(t);
  let cam = camAt(SHOTS[w], t, focus, span, 0.8);
  cam = applyWhip(cam, cover ? 0 : whip.ang);
  if (!cover) cam = applyShake(cam, men, t);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the room */
  let level = 0.85;
  let spot = 1.1;
  let red = 0.25;
  if (w === "A") {
    // «بس…»: the house goes down and one lamp stays on you; it comes back for the line
    const stop = ss(T.DA.stop - 0.1, T.DA.stop + 0.5, t) * (1 - ss(T.DA.back - 0.4, T.DA.back + 0.2, t));
    level = 0.85 - 0.5 * stop;
    spot = 1.1 + 0.6 * stop;
    red = 0.25 - 0.4 * stop;
  } else if (w === "H") {
    level = 0.8;
    spot = 1.0;
    red = 0.1;
  } else if (w === "J") {
    level = 0.78;
    spot = 1.2;
    red = 0.35;
  }
  // the red rim sits behind the ring on +x: a lens on the other side sees it as a red sheet
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;
  let hitFlash = 0;
  let heavy = 0;
  for (const m of men)
    for (const p of m.pushes) {
      if (p.mag < 0.12) continue;
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - p.t) / 0.07) * Math.min(1, p.mag / 0.2));
      if (p.mag >= 0.2 && t >= p.t) heavy = Math.max(heavy, clamp01(1 - (t - p.t) / 1.3));
    }
  red += 0.6 * heavy * (1 - 0.7 * glare);
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const focusPt: [number, number] = sp ? sp.pos : sa ? sa.pos : [0, 0];

  /* ---- the men */
  const draws: Draw[] = [];
  if (sp) draws.push({ key: "p", out: sp, look: HERO });
  if (sa) draws.push({ key: "a", out: sa, look: RIVAL });

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const PB = sp ? bonesOf(rig, sp) : null;
  const AB = sa ? bonesOf(rig, sa) : null;

  /* ---- every landed blow */
  const menNow: [PressActor | null, ActorOut | null, string][] = [
    [hero, sp, "p"],
    [mate, sa, "a"],
  ];
  for (const [a, out, k] of menNow) {
    if (!a || !out) continue;
    a.pushes.forEach((p, i) => {
      const kk = clamp01(1 - Math.abs(t - p.t) / 0.12);
      if (kk <= 0.01) return;
      const hd = bonesOf(rig, out).head;
      if (p.mag < 0.05) {
        fx.push(<Glow key={`t${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.3 * kk} color="#E4E3DE" alpha={0.7 * kk} />);
      } else {
        fx.push(<Glow key={`im${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.75 * kk * Math.min(1.5, p.mag * 7)} alpha={kk * 0.9} />);
        fx.push(<Glow key={`im2${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
      }
    });
  }
  // a straight that finds nobody: pale air where your head was
  if (w === "B" || w === "J")
    T.MISSES.forEach(([tm, x, z], i) => {
      const k = clamp01(1 - Math.abs(t - tm) / 0.16);
      if (k > 0.01) fx.push(<Glow key={`miss${i}`} p={[x, 1.5, z]} size={0.5 * k} color="#E4E3DE" alpha={0.5 * k} />);
    });
  const over = (b: { head: THREE.Vector3 }, dy = 0.5) => P(b.head.x, b.head.y + dy, b.head.z);

  /* ---- A · the punch you always start with, and the answer waiting on it */
  if (w === "A" && PB && AB && hero && mate) {
    const D = T.DA;
    const [rx, ry] = over(AB, 0.46);
    labels.push(<Tag key="fast" x={rx} y={ry} text="أسرع منك؟" a={win(t, D.faster, D.faster + 0.18, D.stop + 0.45, D.stop + 0.7)} size={46} />);
    labels.push(<Stamp key="no" x={540} y={400} t={t} at={D.not} text="مش أسرع منك" red hold={D.back - D.not - 0.35} size={92} rot={-3} />);
    // the line: from your lead glove at rest to his chin. It is the same line every time.
    const rest = bonesOf(rig, hero.at(D.line - 0.3, 0.3));
    const chin = bonesOf(rig, mate.at(D.line - 0.3, 1.7));
    const a = P(rest.gloveL.x, rest.gloveL.y, rest.gloveL.z);
    const b = P(chin.head.x, chin.head.y - 0.06, chin.head.z);
    const lineA = win(t, D.line - 0.1, D.line + 0.1, T.T_.TB - 0.3, T.T_.TB - 0.12);
    labels.push(<PunchLine key="line" a={a} b={b} reveal={ss(D.line - 0.1, D.line + 0.4, t)} alpha={lineA * 0.9} />);
    labels.push(<Tag key="alw" x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 - 78} text="دايماً" a={win(t, D.always, D.always + 0.18, D.load + 0.1, D.load + 0.3)} solid size={46} />);
    // his right hand: loaded before you have moved
    const ch = mate.charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="load" p={[AB.gloveR.x, AB.gloveR.y, AB.gloveR.z]} size={0.5 * ch} alpha={0.55 * ch} />);
    labels.push(<Tag key="wait" x={rx} y={ry} text="بستناها" a={win(t, D.waiting, D.waiting + 0.18, D.third + 0.5, D.third + 0.7)} red size={50} />);
  }

  /* ---- B · the feint */
  if (w === "B" && PB && AB && hero && mate) {
    const D = T.DB;
    const [hx, hy] = over(PB, 0.46);
    labels.push(<Stamp key="feint" x={hx} y={hy} t={t} at={D.feint} text="فينت" hold={1.1} size={70} rot={3} />);
    // the shoulder that goes
    const sh = win(t, D.shoulder - 0.1, D.shoulder + 0.08, K.letHim - 0.2, K.letHim);
    if (sh > 0.01) {
      const [sx, sy] = P(PB.chest.x - 0.1, PB.chest.y + 0.1, PB.chest.z + 0.16);
      labels.push(<div key="shr" style={{ position: "absolute", left: sx, top: sy, width: 150, height: 150, marginLeft: -75, marginTop: -75, borderRadius: 99, border: `6px solid ${C.bone}`, opacity: sh, transform: `scale(${1.5 - 0.5 * ss(D.shoulder - 0.1, D.shoulder + 0.12, t)})` }} />);
    }
    // the line again: started, and not thrown
    const rest = bonesOf(rig, hero.at(K.hit - 0.4, 0.3));
    const chin = bonesOf(rig, mate.at(K.hit - 0.4, 1.7));
    const a = P(rest.gloveL.x, rest.gloveL.y, rest.gloveL.z);
    const b = P(chin.head.x, chin.head.y - 0.06, chin.head.z);
    const la = win(t, K.asIf, K.asIf + 0.15, D.bite + 0.1, D.bite + 0.3);
    labels.push(<PunchLine key="line" a={a} b={b} reveal={0.34 * ss(K.asIf, K.hit + 0.1, t)} alpha={la * 0.9} dashed />);
    // where you were when he let it go
    const was = T.MISSES[0];
    floor.push(<Mark key="was" x={was[1] + 0.05} z={was[2]} a={win(t, D.miss - 0.1, D.miss + 0.1, K.then, K.then + 0.4) * 0.9} color="#C21026" r={0.2} />);
    const [rx, ry] = over(AB, 0.46);
    labels.push(<Tag key="air" x={rx} y={ry} text="ضربة ما إجت" a={win(t, K.never, K.never + 0.18, K.then - 0.1, K.then + 0.1)} size={46} />);
  }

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
        <Lights level={level} spot={spot} red={red} target={focusPt} />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.55 * level + 0.15} color="#EDE7DC" />
        {isMap ? (
          <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
        ) : (
          <>
            <GymFloor />
            <RopeRing cam={cam.pos} look={cam.target} logo={logo} open={isBag ? 1 : 0} dent={0} dentZ={0} />
            {floor}
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {isBag ? <HeavyBag x={T.BAG[0]} z={T.BAG[1]} angle={T.bagAngle(t)} /> : null}
        {isBag ? <BlobShadow x={T.BAG[0]} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={110} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62} a={0.55} />
            <Fighter rig={rig} out={d.out} look={d.look} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
      {w === "A" ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${0.35 * ss(T.DA.stop, T.DA.stop + 0.5, t) * (1 - ss(T.DA.back - 0.4, T.DA.back + 0.1, t))}) 80%)` }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          {labels}
          <HookTitle t={t} />
          <Place t={t} tIn={T.DJ.sendIn} tOut={T.DJ.sendOut} title="ابعتها له" red />
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} />
          <EndCard t={t} />
          <WordmarkHit t={t} />
        </>
      )}
      <Grain />
      {!cover && hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: hitFlash * 0.27 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrCounterReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrCounterScene t={frame / T.FPS} />;
};

/** the cover: his straight coming back over your jab */
export const SparrCounterCover: React.FC = () => <SparrCounterScene t={T.COVER_T} cover />;

export { K, U };
