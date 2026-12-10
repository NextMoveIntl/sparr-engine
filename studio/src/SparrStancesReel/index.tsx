import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { CAPS, CHAPTERS } from "./config";
import { camAt, type Cam, type Focus, type Shot } from "./camera";
import { SHOTS_A, SHOTS_B, SHOTS_C, SHOTS_D, SHOTS_E } from "./shots";
import {
  BAG,
  D1,
  D2,
  D3,
  DURATION,
  FPS,
  H,
  HB,
  HC,
  HD,
  HE,
  O,
  OC,
  PARTNER_SCALE,
  PE,
  PINS,
  bagAngle,
} from "./timeline";
import type { Actor, ActorOut } from "./actor";
import { BlobShadow, Dust, Fighter, Floor, FloorLine, Lights, Support, supportDanger, type Rig } from "./Stage";
import { Arrows, Bag, Chain, Pillars, Reticle, Ropes, Spot, ViewCone, WidthGuides, win, ss, type ChainPts } from "./Fx";
import { Caption, ChapterCard, Tag } from "./text";
import { Dip, EndCard, Matrix, NeverChips, SwitchLegend } from "./Overlays";

export { DURATION };

const DIR = "reel-fighter3d";

const useAssets = () => {
  const [state, setState] = useState<{ rig: Rig; map: THREE.Texture } | null>(null);
  const [handle] = useState(() => delayRender("stances assets"));
  useEffect(() => {
    const gltf = new GLTFLoader().loadAsync(staticFile(`${DIR}/AnimationLibrary_Godot_Standard.gltf`));
    const tex = new THREE.TextureLoader().loadAsync(staticFile("reel-stances/map_lift.jpg"));
    Promise.all([gltf, tex])
      .then(([g, map]) => {
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 8;
        map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping;
        const clip = g.animations.find((a) => a.name === "Punch_Enter")!;
        setState({ rig: { scene: g.scene, clip }, map });
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return state;
};

const lin = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const CameraRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(cam.target);
  camera.fov = cam.fov;
  camera.updateProjectionMatrix();
  return null;
};

const projector = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.1, 200);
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

/* ----------------------------------------------------------- world switch */

type WorldId = "A" | "B" | "C" | "D" | "E";
const worldOf = (t: number): WorldId =>
  t < 83.65 ? "A" : t < 89.92 ? "B" : t < 93.8 ? "C" : t < 100.3 ? "D" : "E";
const DIPS = [83.65, 89.92, 93.8, 95.97, 98.0, 100.3];

const partnerAt = (t: number): [Actor, number] => (t < 95.97 ? [D1, PARTNER_SCALE[0]] : t < 98.0 ? [D2, PARTNER_SCALE[1]] : [D3, PARTNER_SCALE[2]]);

const pairFor = (w: WorldId, t: number): { h: Actor; o: Actor | null; oScale: number } => {
  switch (w) {
    case "A":
      return { h: H, o: O, oScale: 1 };
    case "B":
      return { h: HB, o: null, oScale: 1 };
    case "C":
      return { h: HC, o: OC, oScale: 1 };
    case "D": {
      const [o, s] = partnerAt(t);
      return { h: HD, o, oScale: s };
    }
    default:
      return { h: HE, o: null, oScale: 1 };
  }
};

const shotsFor = (w: WorldId): Shot[] => (w === "A" ? SHOTS_A : w === "B" ? SHOTS_B : w === "C" ? SHOTS_C : w === "D" ? SHOTS_D : SHOTS_E);

/** hero base-of-support: how strongly it is drawn, by time */
const SUPPORT_KEYS: [number, number][] = [
  [2.0, 0],
  [2.8, 0.7],
  [3.7, 0],
  [7.0, 0],
  [7.6, 0.85],
  [10.2, 0.85],
  [10.5, 0.7],
  [12.9, 0.7],
  [13.4, 0.8],
  [19.8, 0.8],
  [22.6, 0.5],
  [28.6, 0.15],
  [29.2, 0.55],
  [35.0, 0.55],
  [36.5, 0.7],
  [42.0, 0.7],
  [42.6, 0.25],
  [49.7, 0.25],
  [50.4, 0.8],
  [57.3, 0.8],
  [58.0, 0.7],
  [73.8, 0.7],
  [74.4, 0.2],
  [83.65, 0.2],
  [89.95, 0],
  [90.3, 0.6],
  [93.8, 0.6],
  [94.2, 0.75],
  [100.2, 0.75],
  [100.4, 0.0],
];
const supportAlpha = (t: number) => {
  if (t <= SUPPORT_KEYS[0][0]) return 0;
  for (let i = 0; i < SUPPORT_KEYS.length - 1; i++) {
    const [a, va] = SUPPORT_KEYS[i];
    const [b, vb] = SUPPORT_KEYS[i + 1];
    if (t >= a && t < b) return lin(t, a, b, va, vb);
  }
  return 0;
};

export const SparrStancesReel: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map } = assets;
  const t = frame / FPS;
  const tt = Math.min(t, 102.95);
  const w = worldOf(tt);
  const { h: HA, o: OA, oScale } = pairFor(w, tt);

  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = HA.at(ts).pos;
    const op: [number, number] = OA ? OA.at(ts).pos : w === "B" ? [BAG.x, BAG.z] : hp;
    if (f === "H") return hp;
    if (f === "O") return op;
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!OA && w !== "B") return 0;
    const a = HA.at(ts).pos;
    const b: [number, number] = OA ? OA.at(ts).pos : [BAG.x, BAG.z];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  const cam = camAt(shotsFor(w), tt, focus, span);
  const P = projector(cam);

  const sh = HA.at(tt, 0.3);
  const so: ActorOut | null = OA ? OA.at(tt, 1.7) : null;
  const hyL = sh.facing + sh.pose.footL.yaw;
  const hyR = sh.facing + sh.pose.footR.yaw;
  const danger = supportDanger(sh, hyL, hyR);
  const sa = supportAlpha(tt);

  // ---- effects (all by time)
  const aW = w === "A";
  const widthA = aW ? Math.max(win(tt, 14.6, 15.0, 16.3, 16.8), win(tt, 37.45, 37.85, 40.3, 40.8)) : 0;
  const latNow = Math.abs(sh.pose.footL.x - sh.pose.footR.x);
  const chainA = aW ? win(tt, 22.9, 23.3, 24.9, 25.3) : 0;
  const ropesA = aW ? win(tt, 25.0, 25.5, 28.9, 29.5) : 0;
  const distA = aW ? win(tt, 31.0, 31.4, 33.1, 33.6) : 0;
  const coneA = aW ? win(tt, 33.6, 34.0, 35.3, 35.8) : 0;
  const padsA = aW ? win(tt, 59.3, 59.7, 61.4, 61.9) : 0;
  const arrowsA = aW ? win(tt, 62.0, 62.4, 67.9, 68.4) : 0;
  const reticleA = aW ? win(tt, 55.2, 55.6, 56.5, 56.9) : 0;
  const afterA = aW ? win(tt, 46.9, 47.3, 49.2, 49.9) : 0;
  const altA = aW ? win(tt, 68.4, 68.9, 73.2, 73.8) : 0;
  const lit = [0, 0, 0, 0];
  if (aW) {
    const mv: [number, number][] = [
      [0, 62.9],
      [1, 63.7],
      [2, 64.7],
      [3, 65.5],
      [0, 66.5],
      [1, 67.3],
    ];
    for (const [i, st] of mv) lit[i] = Math.max(lit[i], win(tt, st - 0.05, st + 0.12, st + 0.45, st + 0.9));
  }

  // kinetic chain points, captured from the posed hero
  const chainPts: ChainPts = { pts: [] };
  const grabChain = (bx: { b: Record<string, THREE.Object3D> }) => {
    if (chainA <= 0.01) return;
    const names = ["foot.R", "shin.R", "thigh.R", "hips", "spine.002", "upper_arm.R", "forearm.R", "hand.R"];
    chainPts.pts = names.map((n) => bx.b[n].getWorldPosition(new THREE.Vector3()));
  };
  const chainU = lin(tt, 23.3, 23.85, 0, 1);

  const bagA = w === "B" ? bagAngle(tt) : 0;

  // pins
  const eK = w === "E" ? lin(tt, 100.3, 102.6, 0, 1) : 0;
  const reveal = w === "E" ? lin(tt, 100.45, 102.4, 0, 40) : 0;
  const ping = w === "E" ? lin(tt, 100.3, 102.4, 0, 60) : 0;
  const pingA = w === "E" ? lin(tt, 100.3, 100.5, 0, 1) * lin(tt, 101.9, 102.4, 1, 0) : 0;

  // labels
  const shoulderLbl = P(sh.pos[0] - 0.35, 1.2, sh.pos[1] + 0.21 + 0.06);
  const feetLbl = P(sh.pos[0] - 0.35, 0.3, sh.pos[1] + latNow / 2 + 0.14);
  const padL = P(sh.footL[0], 0.5, sh.footL[1]);
  const padR = P(sh.footR[0], 0.5, sh.footR[1]);
  const distLbl = O && so ? P((sh.pos[0] + so.pos[0]) / 2, 0.2, (sh.pos[1] + so.pos[1]) / 2) : [0, 0];
  const distM = so ? Math.hypot(sh.pos[0] - so.pos[0], sh.pos[1] - so.pos[1]) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ fov: 34, near: 0.1, far: 220, position: [0, 1, 6] }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <color attach="background" args={["#0D0D0E"]} />
        <fog attach="fog" args={["#0D0D0E", 14, 60]} />
        <CameraRig cam={cam} />
        <Lights />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.2, cam.pos.z]} intensity={1.0} color="#EDE7DC" />
        <Floor
          map={map}
          focus={sh.pos}
          ring={w === "E" ? Math.max(0, 1 - eK * 2.2) : 1}
          grid={w === "E" ? 1 - eK : 0.8}
          reveal={reveal}
          mapMix={w === "E" ? 1 : 0}
          ping={ping}
          pingA={pingA}
          fadeFar={w === "E" ? 140 : 48}
        />
        <Pillars />
        <Spot x={sh.pos[0]} z={sh.pos[1]} alpha={w === "E" ? 1 - eK : 1} />
        <Dust t={t} center={sh.pos} />

        {/* hero */}
        <BlobShadow x={sh.pos[0]} z={sh.pos[1]} r={0.9} a={0.75} />
        <Fighter rig={rig} out={sh} role="hero" tint={danger} onBones={grabChain} />
        {/* the other man */}
        {so && OA ? (
          <>
            <BlobShadow x={so.pos[0]} z={so.pos[1]} r={0.9 * oScale} a={0.75} />
            <Fighter rig={rig} out={so} role="opp" scale={oScale} opacity={w === "A" ? (tt >= 18.0 ? 1 : 0) : 1} />
          </>
        ) : null}

        {/* ghosts: the afterimage that he leaves, and the four things he might do */}
        {aW && afterA > 0.01
          ? [0.2, 0.4, 0.6].map((d, i) => (
              <Fighter key={`af${i}`} rig={rig} out={H.at(tt - d, 0.3)} role="ghost" opacity={afterA * (0.34 - i * 0.1)} />
            ))
          : null}
        {aW && altA > 0.01
          ? ([[-1, 0], [1, 0], [0, 1], [0, -1]] as [number, number][]).map(([dx, dz], i) => {
              const pulse = 0.5 + 0.5 * Math.sin(tt * 2.6 + i * 1.7);
              return (
                <Fighter
                  key={`alt${i}`}
                  rig={rig}
                  out={sh}
                  role="ghost"
                  opacity={altA * 0.26 * pulse}
                  offset={[dx * 0.6 * (0.4 + 0.6 * pulse), 0, dz * 0.6 * (0.4 + 0.6 * pulse)]}
                />
              );
            })
          : null}

        {sa > 0.01 ? <Support out={sh} alpha={sa} footYawL={hyL} footYawR={hyR} /> : null}
        {widthA > 0.01 ? <WidthGuides hx={sh.pos[0]} hz={sh.pos[1]} lat={latNow} alpha={widthA} /> : null}
        {chainA > 0.01 ? <Chain chain={chainPts} u={chainU} alpha={chainA} /> : null}
        <Ropes alpha={ropesA} />
        {distA > 0.01 && so ? (
          <FloorLine a={[sh.pos[0], sh.pos[1]]} b={[so.pos[0], so.pos[1]]} color="#E0172F" alpha={distA * 0.85} width={0.02} dashed />
        ) : null}
        {coneA > 0.01 ? <ViewCone x={sh.pos[0]} z={sh.pos[1]} facing={sh.facing} alpha={coneA} /> : null}
        {coneA > 0.01 && so ? <FloorLine a={[sh.pos[0], sh.pos[1]]} b={[so.pos[0], so.pos[1]]} color="#E0172F" alpha={coneA * 0.7} width={0.018} dashed /> : null}
        {padsA > 0.01
          ? [sh.footL, sh.footR].map((f, i) => (
              <mesh key={i} position={[f[0], 0.022, f[1]]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.2, 40]} />
                <meshBasicMaterial color="#C21026" transparent opacity={padsA * 0.5} depthWrite={false} />
              </mesh>
            ))
          : null}
        <Arrows x={sh.pos[0]} z={sh.pos[1]} lit={lit} alpha={arrowsA} />
        <Reticle x={sh.pos[0]} z={sh.pos[1]} k={lin(tt, 55.4, 56.3, 0, 1)} alpha={reticleA} />
        {w === "B" ? <Bag x={BAG.x} z={BAG.z} top={BAG.top} len={BAG.len} r={BAG.r} angle={-bagA} /> : null}

        {/* the map scene */}
        {w === "E"
          ? PINS.map((p, i) => {
              const k = ss(p.at, p.at + 0.35, tt);
              const pe = PE[i].at(tt, i);
              const ring = 1.5 * k;
              return (
                <group key={i}>
                  <mesh position={[p.x, 0.04, p.z]} rotation={[-Math.PI / 2, 0, 0]} visible={k > 0.01}>
                    <ringGeometry args={[Math.max(0.01, ring - 0.22), Math.max(0.02, ring), 56]} />
                    <meshBasicMaterial color="#E0172F" transparent opacity={k} depthWrite={false} />
                  </mesh>
                  <mesh position={[p.x, 0.03, p.z]} rotation={[-Math.PI / 2, 0, 0]} visible={k > 0.01}>
                    <circleGeometry args={[ring, 56]} />
                    <meshBasicMaterial color="#C21026" transparent opacity={0.4 * k} depthWrite={false} />
                  </mesh>
                  <group position={[p.x, 0, p.z]} scale={[2.3 * k, 2.3 * k, 2.3 * k]}>
                    <Fighter rig={rig} out={{ ...pe, pos: [0, 0] }} role="opp" opacity={k > 0.02 ? 1 : 0} />
                  </group>
                </group>
              );
            })
          : null}
      </ThreeCanvas>

      {/* house scrim so type always has ground */}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.82)} 0%, ${C.ia(0.45)} 24%, transparent 46%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.4)} 0%, transparent 16%)` }} />

      {/* world-anchored labels */}
      {widthA > 0.01 ? (
        <>
          <Tag x={shoulderLbl[0]} y={shoulderLbl[1]} text="الكتفين" a={widthA} color={C.steel} align="r" />
          <Tag x={feetLbl[0]} y={feetLbl[1]} text="القدمين" a={widthA} color={C.bone} align="r" />
        </>
      ) : null}
      {padsA > 0.01 ? (
        <>
          <Tag x={padL[0]} y={padL[1]} text="٥٠٪" a={padsA} />
          <Tag x={padR[0]} y={padR[1]} text="٥٠٪" a={padsA} />
        </>
      ) : null}
      {distA > 0.01 ? <Tag x={distLbl[0]} y={distLbl[1]} text="المسافة" a={distA} /> : null}
      {distA > 0.01 ? null : null}
      {distM < -1 ? null : null}
      {w === "E"
        ? PINS.map((p, i) => {
            const a = ss(p.at + 0.2, p.at + 0.6, tt) * (1 - ss(102.5, 102.85, tt));
            const [x, y] = P(p.x, 4.4, p.z);
            return <Tag key={i} x={x} y={y} text={`${p.km} كم`} a={a} />;
          })
        : null}

      <NeverChips t={t} />
      <Matrix t={t} />
      <SwitchLegend t={t} />
      {CHAPTERS.map((c) => (
        <ChapterCard key={c.n} ch={c} t={t} />
      ))}
      {CAPS.map((c) => (
        <Caption key={c.t0} cap={c} t={t} />
      ))}
      <Grain />
      <Dip t={t} at={DIPS} />
      <EndCard t={t} />
    </AbsoluteFill>
  );
};

/** Reels-tab cover: the wide stance with its base drawn, and the promise in three words. */
export const SparrStancesCover: React.FC = () => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map } = assets;
  const t = 17.4;
  const sh = H.at(t, 0.3);
  const yl = sh.facing + sh.pose.footL.yaw;
  const yr = sh.facing + sh.pose.footR.yaw;
  const cam = camAt(
    [{ a: 0, b: 1, f: "H", az: [-78, -78], el: [5, 5], r: [6.6, 6.6], h: [0.82, 0.82], fov: [32, 32], up: 0.2, sway: 0 }],
    0.5,
    (_f, ts) => H.at(ts).pos,
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas width={1080} height={1920} camera={{ fov: 32, near: 0.1, far: 220, position: [0, 1, 6] }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
        <color attach="background" args={["#0D0D0E"]} />
        <fog attach="fog" args={["#0D0D0E", 14, 60]} />
        <CameraRig cam={cam} />
        <Lights />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.2, cam.pos.z]} intensity={1.0} color="#EDE7DC" />
        <Floor map={map} focus={sh.pos} ring={1} grid={0.8} />
        <Spot x={sh.pos[0]} z={sh.pos[1]} />
        <BlobShadow x={sh.pos[0]} z={sh.pos[1]} r={0.9} a={0.8} />
        <Fighter rig={rig} out={sh} role="hero" />
        <Support out={sh} alpha={1} footYawL={yl} footYawR={yr} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.9)} 0%, ${C.ia(0.55)} 26%, transparent 50%)` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 560 }}>
        <div style={{ direction: "rtl", textAlign: "center" }}>
          <div style={{ fontFamily: "AlexandriaSparr", fontWeight: 900, fontSize: 168, lineHeight: 1.05, color: C.bone, whiteSpace: "nowrap" }}>ثلاث وقفات</div>
          <div style={{ width: 240, height: 6, backgroundColor: C.red, margin: "18px auto 22px" }} />
          <div style={{ fontFamily: "AlexandriaSparr", fontWeight: 800, fontSize: 96, lineHeight: 1.1, color: C.red, whiteSpace: "nowrap" }}>اختار واحدة</div>
        </div>
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
};
