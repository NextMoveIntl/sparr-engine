import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import type { Rig } from "../SparrFiveReel/fighter";
import { GuardFrame, FRAME_OFF } from "./guard";
import { buildGlove, gloveMats, setGlove } from "./glove";
import { BONE } from "./man";
import { Gym, Lamps, Motes, Rigged, Ring } from "./place";
import { type Mine, type Shot, shotOf } from "./scenes";
import * as T from "./timeline";
import { Overlay, CoverExtras, HookTitle, HALF, SEAM_H } from "./ui";

/**
 * «بالخوذة... ولا بدون؟» — an audience reel, no music. The frame is the headguard: its padding closes
 * the edges of the picture while it is on, and a hard shot swings the whole picture either way.
 */
export const DURATION = T.DURATION;

const useRig = () => {
  const [rig, set] = useState<Rig | null>(null);
  const [h] = useState(() => delayRender("guard rig"));
  useEffect(() => {
    new GLTFLoader()
      .loadAsync(staticFile("reel-fighter3d/AnimationLibrary_Godot_Standard.gltf"))
      .then((g) => {
        set({ scene: g.scene, clip: g.animations.find((a) => a.name === "Punch_Enter")! });
        continueRender(h);
      })
      .catch((e) => cancelRender(e));
  }, [h]);
  return rig;
};

const Lens: React.FC<{ s: Shot; aspect: number; t: number }> = ({ s, aspect, t }) => {
  const cam = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  const k = (s.shake ?? 0) * 0.016;
  cam.position.copy(s.pos).add(new THREE.Vector3(Math.sin(t * 171) * k, Math.cos(t * 143) * k, 0));
  cam.up.set(0, 1, 0);
  cam.lookAt(s.look);
  cam.rotateZ(s.roll ?? 0);
  cam.fov = s.fov;
  cam.aspect = aspect;
  cam.near = 0.03;
  cam.far = 60;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  return null;
};

/** what is fixed to your head: the padding, and your own gloves, with a small light that finds them */
const OnHead: React.FC<{ s: Shot; aspect: number; pads: boolean }> = ({ s, aspect, pads }) => {
  const G = useMemo(() => {
    const m = gloveMats(BONE.glove, BONE.strap, BONE.trim);
    return { L: buildGlove(m, false), R: buildGlove(m, false) };
  }, []);
  const c = new THREE.PerspectiveCamera();
  c.position.copy(s.pos);
  c.lookAt(s.look);
  c.rotateZ(s.roll ?? 0);
  const hh = Math.tan((s.fov * Math.PI) / 360);
  const hw = hh * aspect;
  // half as tall a frame is twice as wide: the gloves keep to the same part of it
  const wide = Math.min(1.45, aspect / 0.5625);
  const place = (g: THREE.Group, m: Mine["L"], inn: number) => {
    const lift = wide > 1.2 ? 0.012 : 0;
    setGlove(g, new THREE.Vector3(m.p.x * (wide > 1.2 ? 1.25 : 1), m.p.y + lift, -m.p.z), new THREE.Vector3(m.d.x, m.d.y, -m.d.z), new THREE.Vector3(inn, 0, 0.55), 0.98);
  };
  if (s.mine) {
    place(G.L, s.mine.L, 1);
    place(G.R, s.mine.R, -1);
  }
  return (
    <group position={s.pos} quaternion={c.quaternion}>
      {s.mine ? <primitive object={G.L} /> : null}
      {s.mine ? <primitive object={G.R} /> : null}
      {pads && s.frame ? <GuardFrame s={s.frame} hw={hw} hh={hh} /> : null}
    </group>
  );
};

/** The two small lights inside the padding. Always mounted, dark when not needed: a change in the number of
 *  lights makes three recompile every shader, which stalls the software renderer for minutes at a cut. */
const HeadLights: React.FC<{ s: Shot; on: boolean }> = ({ s, on }) => {
  const c = new THREE.PerspectiveCamera();
  c.position.copy(s.pos);
  c.lookAt(s.look);
  c.rotateZ(s.roll ?? 0);
  return (
    <group position={s.pos} quaternion={c.quaternion}>
      <pointLight position={[0, 0.12, -0.34]} intensity={on ? 0.16 : 0} distance={0.9} decay={1.6} color="#FFE7C6" />
      <pointLight position={[0.0, 0.3, -0.75]} intensity={on ? 0.22 : 0} distance={1.1} decay={1.8} color="#FFF0DA" />
    </group>
  );
};

const View: React.FC<{ t: number; id: T.Id; rig: Rig; top: number; height: number; pads?: boolean }> = ({ t, id, rig, top, height, pads = true }) => {
  const s = shotOf(rig, id, t);
  const aspect = 1080 / height;
  if (height < 1200) s.fov = 40;
  const L = s.light;
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height, overflow: "hidden", background: C.ink }}>
      <ThreeCanvas width={1080} height={height} shadows camera={{ fov: 50, near: 0.03, far: 60, position: [0, 1.5, 4] }} gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}>
        <color attach="background" args={["#0B0B0D"]} />
        <fog attach="fog" args={["#121216", 5, 17]} />
        <Lens s={s} aspect={aspect} t={t} />
        <Rigged L={L} />
        <Gym t={t} house={L.house} />
        <Ring hide={s.hide} hidePost={s.hidePost} />
        <Lamps on={Math.min(1, L.key)} haze={s.haze} warm={L.warm} />
        <Motes t={t} at={L.at} cam={s.pos} a={0.5} />
        {s.nodes}
        <HeadLights s={s} on={!!s.mine || (!!s.frame && s.frame !== FRAME_OFF)} />
        {s.mine || (s.frame && s.frame !== FRAME_OFF) ? <OnHead s={s} aspect={aspect} pads={pads} /> : null}
      </ThreeCanvas>
      {s.flash && s.flash > 0.01 ? <div style={{ position: "absolute", inset: 0, background: C.bone, opacity: s.flash * 0.34 }} /> : null}
    </div>
  );
};

export const Scene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const rig = useRig();
  if (!rig) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { id } = T.idAt(t);
  const split = id === "I";
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {split ? (
        <>
          <View key="top" t={t} id={id} rig={rig} top={0} height={HALF} />
          <View key="bot" t={t} id={id} rig={rig} top={HALF + SEAM_H} height={1920 - HALF - SEAM_H} pads={false} />
        </>
      ) : (
        <View key="top" t={t} id={id} rig={rig} top={0} height={1920} />
      )}
      {cover ? (
        <>
          <HookTitle t={1.6} />
          <CoverExtras />
        </>
      ) : (
        <Overlay t={t} id={id} />
      )}
      <Grain />
    </AbsoluteFill>
  );
};
/** `frames`: for proof stills only, the list of real frames a run of stills walks through */
export const SparrGuardReel: React.FC<{ frames?: number[] }> = ({ frames }) => {
  const f = useCurrentFrame();
  return <Scene t={(frames ? frames[f] : f) / T.FPS} />;
};
export const SparrGuardCover: React.FC = () => <Scene t={T.COVER_T} cover />;
