import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { Caption } from "../SparrRingIQReel/parts";
import { CAPS, DURATION, FPS, PINS, T } from "./config";
import { BOX, CameraRig, Fighter, Floor, Lights, Pin, type Rig } from "./Scene";

export { DURATION };

const DIR = "reel-fighter3d";

const useAssets = () => {
  const [state, setState] = useState<{ rig: Rig; map: THREE.Texture } | null>(null);
  const [handle] = useState(() => delayRender("fighter3d assets"));
  useEffect(() => {
    const gltf = new GLTFLoader().loadAsync(staticFile(`${DIR}/AnimationLibrary_Godot_Standard.gltf`));
    const tex = new THREE.TextureLoader().loadAsync(staticFile(`${DIR}/map_clean.jpg`));
    Promise.all([gltf, tex])
      .then(([g, map]) => {
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 8;
        map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping;
        const clips = new Map<string, THREE.AnimationClip>();
        g.animations.forEach((a) => clips.set(a.name, a));
        setState({ rig: { scene: g.scene, clips }, map });
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return state;
};

const lin = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const SparrFighter3DReel: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map } = assets;

  // the floor becomes the map
  const ping = lin(frame, T.mapStart, T.mapEnd, 0, 60);
  const reveal = lin(frame, T.mapStart + 20, T.mapEnd, 0, 40);
  const ringOn = lin(frame, T.mapStart, T.mapStart + 6, 0, 1) * lin(frame, T.mapEnd - 30, T.mapEnd, 1, 0);
  const grid = lin(frame, T.mapStart, T.mapEnd, 1, 0.25);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ fov: 30, near: 0.1, far: 400, position: [0, 1, 4] }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      >
        <color attach="background" args={["#0D0D0E"]} />
        <fog attach="fog" args={["#0D0D0E", 14, 70]} />
        <CameraRig frame={frame} />
        <Lights />
        <Floor map={map} reveal={reveal} grid={grid} pool={1} ring={ringOn} ping={ping} fade={1} />
        <Fighter rig={rig} segs={BOX} frame={frame} />
        {PINS.map((p) => (
          <Pin key={p.seed} rig={rig} frame={frame} pin={p} />
        ))}
      </ThreeCanvas>

      {/* house scrim so type always has ground */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(to top, ${C.ia(0.88)} 0%, ${C.ia(0.55)} 22%, transparent 48%)`,
        }}
      />
      {CAPS.map((c) => (
        <Sequence key={c.from} from={c.from} durationInFrames={c.len} layout="none">
          <Caption cap={c} />
        </Sequence>
      ))}
      <Grain />
    </AbsoluteFill>
  );
};
