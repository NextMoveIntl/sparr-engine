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
import { Bags, GymFloor, Lights, MapFloor, Pool, Ring, Truss } from "../SparrFiveReel/env";
import { Fighter, LOOKS, bonesOf, mixLook, type Look } from "./fighter";
import { ArenaLights, Belt, Canvases, Medal, Wall } from "./props";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { AmateurRecord, Captions, Cards, CoverTitle, EndCard, Footage, Handle, Knockout, Ledger, NoMoney, PhoneScene, ProRecord, PunchCounter, Purse, Rounds, Stamp, Tag, Tape, WordmarkHit, ar } from "./ui";

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("proam assets"));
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

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look; gear?: number; lift?: number; scale?: number; opacity?: number };

/** the pro world's light: dark house, one hot spot, the red rim */
const PRO = { level: 0.36, spot: 1.7, red: 0.45 };

export const SparrProAmScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const tw = t;
  const cast = T.castOf(w);
  const pro = cast.p;
  const am = cast.a;
  const isMap = w === "W6";

  const sp = pro ? pro.at(tw, 0.3) : null;
  const sa = am ? am.at(tw, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = pro ? pro.at(ts).pos : [0, 0];
    const op = am ? am.at(ts).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!pro || !am) return 0;
    const a = pro.at(ts).pos;
    const b = am.at(ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = whipAt(t);
  const cam = applyWhip(camAt(SHOTS[w], tw, focus, span, 0.8), cover ? 0 : whip.ang);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the room: which world, how lit, which canvas */
  // the turn, inside W1: 0 = amateur hall, 1 = the pro room
  const turn = w === "W1" ? ss(U.turn.dim, U.turn.kick, tw) : 0;
  const snapped = w === "W1" && tw >= U.turn.kick ? 1 : 0;
  const rim = w === "W1" ? ss(U.turn.rim, U.turn.rim + 0.6, tw) : 0;
  let level = 1;
  let spot = 1;
  let red = 0.15;
  let arena = 0;
  let arenaSide: "L" | "all" = "all";
  let blueL = 0;
  let blueR = 0;
  if (w === "W0" || w === "W5") {
    level = 0.85;
    spot = 1.1;
    red = 0.35;
    arena = 1;
    arenaSide = "L";
    blueL = 1;
    blueR = 0;
    if (w === "W5") {
      // «تلاقي ناس»: the worlds merge — the wall goes, the canvas becomes one
      const merge = ss(U.wall.out, U.wall.out + 1.0, tw);
      blueL = 1 - merge;
      arena = 1 - merge;
      level = lerp(0.85, 0.75, merge);
      spot = lerp(1.1, 1.4, merge);
    }
  } else if (w === "W1") {
    const k = snapped ? 1 : turn;
    level = lerp(1.15, PRO.level, snapped ? 1 : turn * 0.85);
    spot = snapped ? PRO.spot : lerp(0.7, 0.2, turn);
    red = snapped ? PRO.red * (0.4 + 0.6 * rim) : 0;
    arena = lerp(1, 0, Math.min(1, turn * 1.4));
    blueL = blueR = 1 - k;
  } else if (w === "W3" || w === "W4" || w === "W7") {
    level = PRO.level;
    spot = PRO.spot;
    red = PRO.red;
  }
  // hits: a flash on the heavy shot, the K.O, the fall
  const hitFlash = Math.max(
    clamp01(1 - Math.abs(tw - T.D3.heavyLand) / 0.09),
    clamp01(1 - Math.abs(tw - T.D3.finisherLand) / 0.08),
    clamp01(1 - Math.abs(tw - T.D3.fallLand) / 0.08),
    clamp01(1 - Math.abs(tw - T.D3.winHit) / 0.06),
    clamp01(1 - Math.abs(tw - T.D3.lossHit) / 0.06),
  );
  red += 0.6 * Math.max(clamp01(1 - (tw - T.D3.heavyLand) / 1.0) * (tw >= T.D3.heavyLand ? 1 : 0), clamp01(1 - (tw - T.D3.fallLand) / 1.2) * (tw >= T.D3.fallLand ? 1 : 0));
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const focusPt: [number, number] = sp ? sp.pos : sa ? sa.pos : [0, 0];

  /* ---- the men */
  const draws: Draw[] = [];
  if (w === "W0" || w === "W5") {
    if (sp) draws.push({ key: "p", out: sp, look: LOOKS.proHero, gear: 0 });
    if (sa) draws.push({ key: "a", out: sa, look: LOOKS.amBlue, gear: 1 });
  } else if (w === "W1") {
    const k = ss(U.turn.gearOff, U.turn.gearOff + 1.1, tw);
    const lift = ss(U.turn.gearOff, U.turn.gearOff + 0.9, tw);
    if (sp) draws.push({ key: "p", out: sp, look: mixLook(LOOKS.amRed, LOOKS.proHero, k), gear: 1, lift });
    if (sa) draws.push({ key: "a", out: sa, look: mixLook(LOOKS.amBlue, LOOKS.proRival, k), gear: 1, lift });
  } else if (w === "W3") {
    if (sp) draws.push({ key: "p", out: sp, look: LOOKS.proHero });
    if (sa) draws.push({ key: "a", out: sa, look: LOOKS.proRival });
  } else if (w === "W4") {
    if (sp) draws.push({ key: "p", out: sp, look: LOOKS.proHero });
  } else if (w === "W7") {
    if (sp) draws.push({ key: "p", out: sp, look: LOOKS.proHero });
    T.W7.four.forEach((c, i) => draws.push({ key: `x${i}`, out: c.at(tw, 0.9 * i), look: LOOKS.clone }));
  }

  const fx: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const PB = sp ? bonesOf(rig, sp) : null;
  const AB = sa ? bonesOf(rig, sa) : null;

  /* ---- every landed blow: a flash on that man's head */
  for (const [a, b, k] of [
    [pro, PB, "p"],
    [am, AB, "a"],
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

  /* ---- W0 · the hook: a name on each man */
  if ((w === "W0" || w === "W5") && PB && AB) {
    const [px, py] = P(PB.head.x, PB.head.y + 0.42, PB.head.z);
    const [ax, ay] = P(AB.head.x, AB.head.y + 0.52, AB.head.z);
    if (w === "W0") {
      labels.push(<Tag key="pt" x={px} y={py} text="محترف" a={win(tw, T.D0.proTag, T.D0.proTag + 0.2, T.D0.proTagOut, T.D0.proTagOut + 0.25)} red size={46} />);
      labels.push(<Tag key="at" x={ax} y={ay} text="هاوي" a={win(tw, T.D0.amTag, T.D0.amTag + 0.2, T.D0.amTagOut, T.D0.amTagOut + 0.25)} blue size={46} />);
    } else {
      labels.push(<Tag key="pt5" x={px} y={py} text="محترف" a={win(tw, T.D5.proTag, T.D5.proTag + 0.2, T.D5.tagsOut, T.D5.tagsOut + 0.25)} red size={46} />);
      labels.push(<Tag key="at5" x={ax} y={ay} text="هاوي" a={win(tw, T.D5.hobbyTag, T.D5.hobbyTag + 0.2, T.D5.tagsOut, T.D5.tagsOut + 0.25)} blue size={46} />);
      // the glove touch over the line
      const k = clamp01(1 - Math.abs(tw - (T.D5.touch + 0.19 * 1.3)) / 0.35);
      if (k > 0.01) {
        const m = PB.gloveL.clone().lerp(AB.gloveL, 0.5);
        fx.push(<Glow key="touch" p={[m.x, m.y, m.z]} size={0.9 * k} color="#E4E3DE" alpha={0.9 * k} />);
        fx.push(<Glow key="touch2" p={[m.x, m.y, m.z]} size={0.3 * k} color="#FFFFFF" alpha={k} />);
      }
    }
  }

  /* ---- W1 · amateur: the corners, the gear, the medal; then the turn */
  if (w === "W1" && sp && sa && PB && AB) {
    const [rx, ry] = P(PB.head.x, PB.head.y + 0.52, PB.head.z);
    const [bx, by] = P(AB.head.x, AB.head.y + 0.52, AB.head.z);
    labels.push(<Tag key="red" x={rx} y={ry} text="أحمر" a={win(tw, T.D1.redTag, T.D1.redTag + 0.2, T.D1.tagsOut, T.D1.tagsOut + 0.25)} red size={44} />);
    labels.push(<Tag key="blue" x={bx} y={by} text="أزرق" a={win(tw, T.D1.blueTag, T.D1.blueTag + 0.2, T.D1.tagsOut, T.D1.tagsOut + 0.25)} blue size={44} />);
    // «مبطنة»: the big gloves glow
    const gg = win(tw, T.D1.glovesGlow, T.D1.glovesGlow + 0.25, T.D1.glovesGlowOut, T.D1.glovesGlowOut + 0.3);
    if (gg > 0.01) {
      [PB.gloveL, PB.gloveR, AB.gloveL, AB.gloveR].forEach((g, i) => fx.push(<Glow key={`gg${i}`} p={[g.x, g.y, g.z]} size={0.42 * gg} color="#E4E3DE" alpha={0.55 * gg} />));
      const [gx, gy] = P(AB.gloveL.x, AB.gloveL.y - 0.28, AB.gloveL.z);
      labels.push(<Tag key="ggt" x={gx} y={gy} text="مبطنة" a={gg} size={38} />);
    }
    // «واقي رأس»: the headgear
    const hg = win(tw, T.D1.headTag, T.D1.headTag + 0.25, T.D1.headTagOut, T.D1.headTagOut + 0.3);
    if (hg > 0.01) {
      fx.push(<Glow key="hg" p={[AB.head.x, AB.head.y + 0.08, AB.head.z]} size={0.5 * hg} color="#E4E3DE" alpha={0.45 * hg} />);
      const [hx, hy] = P(AB.head.x, AB.head.y + 0.45, AB.head.z);
      labels.push(<Tag key="hgt" x={hx} y={hy} text="واقي رأس" a={hg} size={40} />);
    }
    // the medal, hanging between them, closer to the lens
    const ma = win(tw, T.D1.medal, T.D1.medal + 0.35, T.D1.medalOut, T.D1.medalOut + 0.4);
    const mid = [(sp.pos[0] + sa.pos[0]) / 2, (sp.pos[1] + sa.pos[1]) / 2];
    fx.push(<Medal key="medal" p={[mid[0], 1.25, mid[1] + 1.3]} a={ma} t={tw} scale={1.5} />);
    // the turn: the headgear lifting leaves a glow where it was; «مختلف» stamped on the frame
    const lift = ss(U.turn.gearOff, U.turn.gearOff + 0.9, tw);
    if (lift > 0.01 && lift < 0.99) {
      [PB.head, AB.head].forEach((h, i) => fx.push(<Glow key={`lift${i}`} p={[h.x, h.y + 0.1 + lift * 0.5, h.z]} size={0.5 * Math.sin(Math.PI * lift)} color="#E4E3DE" alpha={0.5 * Math.sin(Math.PI * lift)} />));
    }
    labels.push(<Stamp key="diff" x={540} y={520} t={tw} at={U.turn.stamp} text="مختلف" red hold={0.9} size={76} rot={-3} />);
  }

  /* ---- W3 · pro: the small gloves, the bare head, the belt, the fall */
  if (w === "W3" && sp && sa && PB && AB) {
    const st = win(tw, T.D3.smallTag, T.D3.smallTag + 0.25, T.D3.smallTagOut, T.D3.smallTagOut + 0.3);
    if (st > 0.01) {
      [PB.gloveL, PB.gloveR].forEach((g, i) => fx.push(<Glow key={`sg${i}`} p={[g.x, g.y, g.z]} size={0.3 * st} color="#E4E3DE" alpha={0.5 * st} />));
      const [gx, gy] = P(PB.gloveL.x, PB.gloveL.y - 0.26, PB.gloveL.z);
      labels.push(<Tag key="sgt" x={gx} y={gy} text="أصغر" a={st} size={40} />);
    }
    const bt = win(tw, T.D3.bareTag, T.D3.bareTag + 0.25, T.D3.bareTagOut, T.D3.bareTagOut + 0.3);
    if (bt > 0.01) {
      const [hx, hy] = P(PB.head.x, PB.head.y + 0.44, PB.head.z);
      labels.push(<Tag key="bare" x={hx} y={hy} text="بدون واقي" a={bt} red size={40} />);
    }
    // «أثقل»: the heavy one lands, stamped
    const [hx2, hy2] = P(AB.head.x, AB.head.y + 0.42, AB.head.z);
    labels.push(<Stamp key="heavy" x={hx2} y={hy2} t={tw} at={T.D3.heavyLand} text="أثقل" red hold={0.7} size={60} />);
    // the belt beside the winner
    const ba = win(tw, U.belt.in, U.belt.in + 0.4, U.belt.out, U.belt.out + 0.4);
    const dim = ss(U.purse.lock, U.purse.lock + 0.4, tw);
    fx.push(<Belt key="belt" p={[sp.pos[0] - 0.62, 1.3, sp.pos[1] + 0.55]} a={ba} t={tw} dim={dim} />);
    // «قبل ما تكون جاهز»: over the fallen man
    const [fx0, fy0] = P(PB.head.x, PB.head.y + 0.5, PB.head.z);
    labels.push(<Stamp key="ready" x={fx0} y={fy0} t={tw} at={U.ready.at} text="قبل ما تكون جاهز" red hold={U.ready.out - U.ready.at} size={52} />);
  }

  /* ---- W4 · the records: «خبرة» on the man */
  if (w === "W4" && PB) {
    const [x, y] = P(PB.head.x, PB.head.y + 0.45, PB.head.z);
    labels.push(<Stamp key="exp" x={x} y={y} t={tw} at={U.exp.at} text="خبرة" hold={U.exp.out - U.exp.at} size={60} rot={-5} />);
  }

  /* ---- W7 · the same four */
  if (w === "W7") {
    const c = T.W7.four[1].at(tw, 0.9);
    const b = bonesOf(rig, c);
    const [x, y] = P(b.head.x - 0.3, b.head.y + 0.55, b.head.z);
    labels.push(<Tag key="four" x={x} y={y} text="نفس الأربعة" a={win(tw, U.fourTag, U.fourTag + 0.25, U.fourTagOut, U.fourTagOut + 0.3)} red size={48} />);
  }

  const dimOverlay = w === "W1" && !snapped ? turn * 0.55 : 0;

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
        {!isMap ? <ArenaLights k={arena} side={arenaSide} target={focusPt} /> : null}
        {isMap ? (
          <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
        ) : (
          <>
            <GymFloor />
            <Ring cam={cam.pos} logo={logo} />
            <Canvases blueL={blueL} blueR={blueR} />
            {w === "W0" ? <Wall line={1} wall={win(tw, U.split, U.split + 0.5, U.splitOut, U.splitOut + 0.4)} /> : null}
            {w === "W5" ? <Wall line={1 - ss(U.wall.out, U.wall.out + 0.6, tw)} wall={win(tw, U.wall.in, U.wall.in + 0.4, U.wall.out, U.wall.out + 0.6)} /> : null}
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={110} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            {(d.opacity ?? 1) > 0.6 ? <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62 * (d.scale ?? 1)} a={0.55 * (d.opacity ?? 1)} /> : null}
            <Fighter rig={rig} out={d.out} look={d.look} gear={d.gear} lift={d.lift} scale={d.scale} opacity={d.opacity} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
      {!cover ? <Footage t={t} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          {labels}
          {/* the hook's tape: the two obvious rows, crossed out */}
          <Tape
            t={t}
            tIn={U.tape0.in}
            tOut={U.tape0.out}
            strike={U.tape0.strike}
            rows={[
              { at: U.tape0.rounds, l: "٣ جولات", r: "١٢ جولة" },
              { at: U.tape0.gloves, l: "١٠ أونصة", r: "٨ أونصة" },
            ]}
          />
          {/* amateur: rounds + timer, the counter, the record, the purse */}
          <Rounds t={t} tIn={U.rounds1.in} tOut={U.rounds1.out} n={t >= U.rounds1.three ? 3 : 0} max={3} label="النزال" timer={t >= U.rounds1.timerIn ? (t >= U.rounds1.threeMin ? "3:00" : t >= U.rounds1.two ? "2:00" : "") : undefined} />
          <PunchCounter t={t} />
          <AmateurRecord t={t} />
          <NoMoney t={t} />
          {/* pro: the rounds climbing to ١٢, the K.O, the cards, the record, the purse */}
          <Rounds t={t} tIn={U.rounds3.in} tOut={U.rounds3.out} n={Math.min(12, Math.max(1, 1 + Math.floor(ss(U.rounds3.climb, U.rounds3.land, t) * 11.99)))} max={12} label="النزال" red />
          <Knockout t={t} />
          <Cards t={t} />
          <ProRecord t={t} />
          <Purse t={t} />
          <Ledger t={t} />
          {/* neither: the tape, equal */}
          <Tape
            t={t}
            tIn={U.tape5.in}
            tOut={U.tape5.out}
            equal
            rows={[
              { at: U.tape5.rows[0], l: "طريقه", r: "طريقه" },
              { at: U.tape5.rows[1], l: "قوانينه", r: "قوانينه" },
              { at: U.tape5.rows[2], l: "أهدافه", r: "أهدافه" },
            ]}
          />
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} />
          <EndCard t={t} />
          <WordmarkHit t={t} />
        </>
      )}
      <Grain />
      {!cover && hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: hitFlash * 0.35 }} /> : null}
      {!cover && dimOverlay > 0.01 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 20%, rgba(0,0,0,${dimOverlay}) 75%)` }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrProAmReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrProAmScene t={frame / T.FPS} />;
};

/** the cover: the two worlds across the wall */
export const SparrProAmCover: React.FC = () => <SparrProAmScene t={T.COVER_T} cover />;

export { ar, K };
