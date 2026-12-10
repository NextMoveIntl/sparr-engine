/**
 * SparrNightReel — «نزّلت سيشن وما حدا إجا؟», the hero reel of «نزّلها من الليلة» (2026-11-10).
 * See timeline.ts for the idea. Two canvases, cross-faded: the gym (the Five rig on the Wait
 * reel's six-bag floor) and the city (Amman from its real streets). The pin is the gym.
 *
 * Content Law note: this is a reel that carries the product on purpose (the host flow is the fix).
 */
import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C, mono } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { BlobShadow, Dust, FloorLine, Glow } from "../SparrStancesReel/Stage";
import { Bag } from "../SparrStancesReel/Fx";
import { camAt, type Cam, type Focus } from "../SparrFiveReel/camera";
import type { ActorOut } from "../SparrFiveReel/actor";
import { Fighter, LOOK, bonesOf, type Look, type Rig } from "../SparrFiveReel/fighter";
import { GymFloor, Lights, Pool, Ring, Truss } from "../SparrFiveReel/env";
import { CityScene, camFrom, camOf, projector as cityProjector, useRoads, type Roads } from "./city";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { Bubble, Captions, ClockHUD, Hook, CoverTitle, EndCard, Handle, PhoneApp, PhoneRow, Poll, SessionChip, Tag, WordmarkHit } from "./ui";

export const DURATION = T.DURATION;
const { ss, win, keys, clamp01 } = T;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("night assets"));
  useEffect(() => {
    const tl = new THREE.TextureLoader();
    Promise.all([new GLTFLoader().loadAsync(staticFile("reel-fighter3d/AnimationLibrary_Godot_Standard.gltf")), tl.loadAsync(staticFile("reel-ar/mark_white.png"))])
      .then(([g, logo]) => {
        logo.colorSpace = THREE.SRGBColorSpace;
        const clip = g.animations.find((a) => a.name === "Punch_Enter")!;
        setState({ rig: { scene: g.scene, clip }, logo });
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return state;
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

/** hard cuts that whip: inside the gym, and the one back to the city */
const WHIPS = [2.72, 4.5, T.X.whip, 42.45, 45.0];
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
const RING_AT = new THREE.Vector3(8.6, 0, 0);

/** an empty spot: a dashed circle on the floor where a man would stand */
const Spot: React.FC<{ x: number; z: number; a: number; r?: number; color?: string }> = ({ x, z, a, r = 0.46, color = "#E4E3DE" }) => {
  if (a <= 0.01) return null;
  const n = 14;
  return (
    <group position={[x, 0.013, z]} rotation={[-Math.PI / 2, 0, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i}>
          <ringGeometry args={[r - 0.022, r + 0.022, 8, 1, (i / n) * Math.PI * 2, (Math.PI * 2 * 0.56) / n]} />
          <meshBasicMaterial color={color} transparent opacity={a} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------------------------------------------------------------- scene -- */

const GymCanvas: React.FC<{ assets: Assets; t: number; cam: Cam; w: T.GymWorld; outs: Partial<Record<T.Who, ActorOut>>; blur: number; opacity: number }> = ({ assets, t, cam, w, outs, blur, opacity }) => {
  const { rig, logo } = assets;
  const camD = cam.pos.distanceTo(cam.target);
  const top = cam.pos.y > 7;
  const who = T.present(w);
  const target: [number, number] = outs.H ? outs.H.pos : [0, 0];
  // the light: cold and red while he is alone, lifting on the decision, warm when the room is full
  const level = w === "G0" ? 0.95 : w === "G6" ? keys(t, [[T.RISE, 0.8], [T.RISE + 0.6, 1.4]]) : keys(t, [[41.0, 1.3], [T.TOUCH, 1.5], [T.TOUCH + 0.3, 1.75]]);
  const red = w === "G0" ? 0.3 : w === "G6" ? keys(t, [[T.RISE, 0.5], [T.RISE + 0.6, 0.22]]) : 0.14;
  const spot = w === "G6" ? keys(t, [[T.RISE, 1], [T.RISE + 0.5, 1.35]]) : 1;
  const live = opacity > 0.004;

  const fx: React.ReactNode[] = [];
  if (w !== "G10") {
    // five empty spots
    for (const k of T.WHO) {
      if (k === "H") continue;
      const s = T.STATION[k];
      fx.push(<Spot key={`sp${k}`} x={s.x} z={s.z} a={0.55} />);
    }
    if (outs.H) fx.push(<Spot key="spH" x={outs.H.pos[0]} z={outs.H.pos[1]} a={0.9} color="#E0172F" r={0.52} />);
  } else {
    T.PAIRS10.forEach(([p, q], i) => {
      if (!outs[p] || !outs[q]) return;
      const k = p === "H" ? ss(T.TOUCH - 0.1, T.TOUCH + 0.3, t) : 1;
      fx.push(<FloorLine key={`pr${i}`} a={outs[p]!.pos} b={outs[q]!.pos} color="#E4E3DE" alpha={k * 0.6} width={0.04} y={0.014} />);
      fx.push(<Glow key={`pg${i}`} p={[(outs[p]!.pos[0] + outs[q]!.pos[0]) / 2, 0.05, (outs[p]!.pos[1] + outs[q]!.pos[1]) / 2]} size={1.6} alpha={k * 0.2} />);
    });
    // the gloves meet
    const kk = clamp01(1 - Math.abs(t - T.TOUCH) / 0.2);
    if (kk > 0.01 && outs.H) {
      const g = bonesOf(rig, outs.H).gloveL;
      fx.push(<Glow key="tf" p={[g.x, g.y, g.z]} size={1.1 * kk} alpha={kk * 0.9} />);
      fx.push(<Glow key="tfw" p={[g.x, g.y, g.z]} size={0.36 * kk} color="#FFFFFF" alpha={kk} />);
    }
  }

  return (
    <ThreeCanvas
      width={1080}
      height={1920}
      shadows
      camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
      style={{ position: "absolute", inset: 0, opacity, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }}
    >
      <fog attach="fog" args={["#0D0D0E", camD + 6, camD + 24]} />
      <CameraRig cam={cam} />
      <Preload tex={[logo]} />
      {live ? (
        <>
          <Lights level={level} spot={spot} red={red} target={target} />
          <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.5 * level + 0.15} color="#EDE7DC" />
          {top ? <directionalLight position={[2, 9, 3]} intensity={2.6} color="#EDE7DC" /> : null}
          {top ? <directionalLight position={[-3, 8, -3]} intensity={1.4} color="#C9D2E6" /> : null}
          <GymFloor />
          <group position={RING_AT}>
            <Ring cam={cam.pos.clone().sub(RING_AT)} logo={logo} />
          </group>
          {T.WHO.filter((k) => w !== "G10" || t < 42.45 || t >= 45.0 || k === "C" || k === "D").map((k) => {
            const b = T.bagOf(k);
            return <Bag key={k} x={b.x} z={b.z} top={T.BAG.top} len={T.BAG.len} r={T.BAG.r} angle={0} />;
          })}
          {!top ? <Truss level={level} /> : null}
          <Pool x={target[0]} z={target[1]} a={0.06 * level} r={2.6} />
          <Dust t={t} center={target} n={110} />
          {who.map((k) => (
            <React.Fragment key={k}>
              <BlobShadow x={outs[k]!.pos[0]} z={outs[k]!.pos[1]} r={0.62} a={0.55} />
              <Fighter rig={rig} out={outs[k]!} look={LOOKS[k]} />
            </React.Fragment>
          ))}
          {fx}
        </>
      ) : null}
    </ThreeCanvas>
  );
};

export const SparrNightScene: React.FC<{ t: number; roads: Roads; assets: Assets }> = ({ t, roads, assets }) => {
  const mix = T.cityMix(t);
  const whip = whipAt(t);
  // the cross between the worlds is soft in the middle: a rack of focus, not a fade
  const rack = 4 * mix * (1 - mix) * 18;

  /* ---- gym */
  const w = T.gymWorld(t);
  const cast = T.castOf(w);
  const outs: Partial<Record<T.Who, ActorOut>> = {};
  for (const k of T.present(w)) outs[k] = cast[k].at(t, 0.3 * T.WHO.indexOf(k));
  const focus = (f: Focus, ts: number): [number, number] => (Array.isArray(f) ? f : cast.H.at(ts).pos);
  const groups = SHOTS[w];
  const group = groups.find((g) => t >= g[0].a && t < g[g.length - 1].b) ?? (t < groups[0][0].a ? groups[0] : groups[groups.length - 1]);
  const gcam = applyWhip(camAt(group, t, focus, undefined, 0.8), mix < 0.5 ? whip.ang : 0);
  const GP = projector(gcam);
  const gymOn = 1 - mix;

  /* ---- city */
  const ccam = camOf(t);
  const CP = cityProjector(ccam);
  const h = T.clockAt(t);
  const day = T.dayAt(h);

  /* ---- labels in the gym */
  const labels: React.ReactNode[] = [];
  if (gymOn > 0.02 && outs.H) {
    const head = bonesOf(assets.rig, outs.H).head;
    const [x, y] = GP(head.x, head.y + 0.4, head.z);
    const a = w === "G0" ? 1 - ss(4.25, 4.5, t) : w === "G6" ? win(t, 28.0, 28.3, 29.8, 29.98) : win(t, 41.35, 41.65, 45.3, 45.6);
    const n = w === "G10" ? (t < T.TOUCH ? 4 : 5) : 0;
    labels.push(<SessionChip key="gc" x={x} y={Math.max(400, y)} a={a * gymOn} n={n} popAt={w === "G10" ? T.TOUCH : -9} t={t} />);
  }

  /* ---- labels in the city */
  const marks: React.ReactNode[] = [];
  if (mix > 0.02) {
    const dist = ccam.pos.distanceTo(ccam.target);
    T.HUBS.forEach((hub, i) => {
      const p = CP(hub.at[0], 0, hub.at[1]);
      const a = win(t, hub.t, hub.t + 0.2, T.U.hubsOut, T.U.hubsOut + 0.5) + win(t, 21.75 + i * 0.12, 22.05 + i * 0.12, 24.3, 24.6);
      const lift = (0.75 / dist) * 1900;
      marks.push(<Tag key={`h${i}`} x={Math.min(950, Math.max(130, p.x))} y={p.y - lift - 34} text={hub.ar} a={a * mix} size={46} />);
    });
    T.ASK.forEach((d, i) => {
      const p = CP(T.PTS[d][0], 0, T.PTS[d][1]);
      const t0 = T.U.ask.in + i * 0.13;
      marks.push(
        <Bubble key={`a${i}`} x={Math.min(990, Math.max(90, p.x))} y={p.y} a={win(t, t0, t0 + 0.25, T.U.ask.out, T.U.ask.out + 0.2) * mix}>
          بكرا؟
        </Bubble>,
      );
    });
    // the session's chip sits over its pin; a bubble never lands on it
    const chip = CP(T.YOU[0], 1.25, T.YOU[1]);
    const chipY = Math.max(640, chip.y - 8);
    T.JOIN.forEach((d, i) => {
      const p = CP(T.PTS[d][0], 0, T.PTS[d][1]);
      const t0 = T.K.plan + i * 0.1;
      let bx = Math.min(940, Math.max(140, p.x));
      if (Math.abs(bx - chip.x) < 290 && p.y - 26 > chipY - 110 && p.y - 90 < chipY + 20) bx = Math.min(940, Math.max(140, chip.x + (p.x >= chip.x ? 300 : -300)));
      marks.push(
        <Bubble key={`j${i}`} x={bx} y={p.y} a={win(t, t0, t0 + 0.25, T.joinT(i) - 0.05, T.joinT(i) + 0.12) * mix} red>
          بكرا <span style={{ fontFamily: mono, fontWeight: 500, direction: "ltr", unicodeBidi: "isolate", display: "inline-block" }}>19:00</span> ✓
        </Bubble>,
      );
    });
    // the session over its pin
    const pin = CP(T.YOU[0], 1.25, T.YOU[1]);
    const lateA = win(t, T.PIN.late + 0.12, T.PIN.late + 0.4, 27.3, 27.5);
    const nightA = win(t, T.PIN.night + 0.12, T.PIN.night + 0.4, 36.72, 36.9);
    const n = T.joined(t);
    marks.push(<SessionChip key="cl" x={pin.x} y={Math.max(640, pin.y - 8)} a={lateA * mix} n={0} t={t} />);
    marks.push(<SessionChip key="cn" x={pin.x} y={Math.max(640, pin.y - 8)} a={nightA * mix} n={n} popAt={n > 0 ? T.arriveT(n - 1) : -9} t={t} />);
  }

  /* ---- the clock: on in the hook, in the city, and over the full room */
  const phones = win(t, T.U.phone1.in - 0.05, T.U.phone1.in + 0.15, T.U.phone1.out, T.U.phone1.out + 0.2) + ss(T.U.wordmark.in - 0.1, T.U.wordmark.in, t) * (1 - ss(40.9, 41.3, t));
  const hudA = Math.max((1 - ss(4.2, 4.45, t)) * gymOn, mix, win(t, 41.3, 41.6, 45.3, 45.6)) * (1 - clamp01(phones));
  const trackA = mix * (1 - clamp01(phones));
  const phoneDim = win(t, T.U.phone1.in, T.U.phone1.in + 0.3, T.U.phone1.out - 0.1, T.U.phone1.out + 0.15) * 0.5 + win(t, T.U.phone2.in, T.U.phone2.in + 0.3, T.U.phone2.out - 0.2, T.U.phone2.out + 0.1) * 0.62;
  // the rewind: one bone flash as time turns back
  const rew = Math.exp(-Math.pow((t - T.X.whip - 0.06) / 0.07, 2)) * 0.35;
  const full = Math.exp(-Math.pow((t - T.arriveT(4) - 0.04) / 0.09, 2)) * 0.22 + Math.exp(-Math.pow((t - T.TOUCH - 0.02) / 0.07, 2)) * 0.16;

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {/* the city */}
      <AbsoluteFill style={{ opacity: mix }}>
        <ThreeCanvas
          width={1080}
          height={1920}
          camera={{ fov: 40, near: 0.02, far: 200, position: [0, 5, 5] }}
          gl={{ antialias: true, alpha: false }}
          style={{ filter: rack + whip.blur > 0.3 ? `blur(${(rack + (mix >= 0.5 ? whip.blur : 0)).toFixed(1)}px)` : undefined }}
        >
          {mix > 0.004 ? <CityScene roads={roads} t={t} cam={ccam} /> : <color attach="background" args={["#0E0F11"]} />}
        </ThreeCanvas>
        {/* day and night: the street light warms and lifts, then goes cold again */}
        <AbsoluteFill style={{ background: `rgba(255, 206, 150, ${0.09 * day})`, mixBlendMode: "screen" }} />
        <AbsoluteFill style={{ background: `rgba(30, 52, 110, ${0.16 * (1 - day)})`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
      {/* the gym */}
      <GymCanvas assets={assets} t={t} cam={gcam} w={w} outs={outs} blur={rack + (mix < 0.5 ? whip.blur : 0)} opacity={gymOn} />

      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.88)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.66)} 0%, transparent 22%)` }} />
      {marks}
      {labels}
      {phoneDim > 0.01 ? <AbsoluteFill style={{ background: C.ia(Math.min(0.7, phoneDim)) }} /> : null}
      <Hook t={t} />
      <Poll t={t} />
      <ClockHUD t={t} a={hudA} track={trackA} />
      <PhoneRow t={t} />
      <WordmarkHit t={t} />
      <PhoneApp t={t} />
      <Handle t={t} />
      <EndCard t={t} />
      <Captions t={t} />
      <Grain />
      {rew + full > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: rew + full }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrNightReel: React.FC = () => {
  const frame = useCurrentFrame();
  const roads = useRoads();
  const assets = useAssets();
  if (!roads || !assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  return <SparrNightScene t={frame / T.FPS} roads={roads} assets={assets} />;
};

/** the grid cover: the city at night, the pin, the five lines in, and the line */
export const SparrNightCover: React.FC = () => {
  const roads = useRoads();
  if (!roads) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const t = 36.62;
  const cam = camFrom({ x: T.YOU[0] + 0.1, z: T.YOU[1] - 3.75, d: 10.5, el: 47, az: 4 });
  const P = cityProjector(cam);
  const pin = P(T.YOU[0], 1.6, T.YOU[1]);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.02, far: 200, position: [0, 5, 5] }} gl={{ antialias: true, alpha: false }}>
        <CityScene roads={roads} t={t} cam={cam} cover />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: `rgba(30, 52, 110, 0.14)`, mixBlendMode: "screen" }} />
      <CoverTitle />
      <SessionChip x={pin.x} y={pin.y - 6} a={1} n={5} t={0} />
      <Grain />
    </AbsoluteFill>
  );
};
