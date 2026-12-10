import React, { useEffect, useMemo, useState } from "react";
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
import { Fighter, LOOKS, bonesOf, type Look } from "../SparrProAmReel/fighter";
import { Canvases, Wall } from "../SparrProAmReel/props";
import type { SouthpawActor } from "../SparrSouthpawReel/actor";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, Chips, CoverTitle, EndCard, Handle, Holloway, HookTitle, IntentChip, Meter, Month, PhoneScene, Place, Result, RoundClock, Stamp, Study, Tag, WordmarkHit } from "./ui";

/**
 * «السبارينغ لازم يكون خفيف ولا قوي؟» — an audience reel (knowledge first, Sparr once, late).
 * It breaks the brand doc's "every post shows the product in use" on purpose: see the Reel
 * Playbook §0–§1. No music; the picture is two IK boxers and one device, the intensity bars.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("light assets"));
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
/** a blow that is meant moves the lens: a short, decaying knock, pure function of t */
const applyShake = (cam: Cam, men: SouthpawActor[], t: number): Cam => {
  let sx = 0;
  let sy = 0;
  men.forEach((m, mi) =>
    m.pushes.forEach((p, i) => {
      const dt = t - p.t;
      if (p.mag < 0.1 || dt < 0 || dt > 0.5) return;
      const amp = p.mag * 0.24 * Math.exp(-dt / 0.11);
      sx += Math.sin(dt * 88 + i * 1.7 + mi) * amp;
      sy += Math.cos(dt * 71 + i * 2.3 + mi) * amp * 0.6;
    }),
  );
  if (!sx && !sy) return cam;
  const dir = cam.target.clone().sub(cam.pos).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  const off = right.multiplyScalar(sx).add(new THREE.Vector3(0, sy, 0));
  return { ...cam, pos: cam.pos.clone().add(off), target: cam.target.clone().add(off) };
};

/* ---------------------------------------------------------------- looks -- */

const HERO: Look = { ...LOOKS.proHero, gloveScale: 1.16 };
const FRIEND: Look = { ...LOOKS.proRival, gloveScale: 1.16 };
const DOG_A: Look = { ...LOOKS.proHero, gloveScale: 1.2, trim: "#C21026" };
const DOG_B: Look = { ...LOOKS.proRival, gloveScale: 1.2, trim: "#8E9094" };
const THAI_R: Look = { ...LOOKS.amRed, gloveScale: 1.12 };
const THAI_B: Look = { ...LOOKS.amBlue, gloveScale: 1.12 };

/** the Thai camp: open, warm daylight from one side */
const WarmLights: React.FC<{ k: number; side?: "L" | "all"; target: [number, number] }> = ({ k, side = "all", target }) => {
  const t1 = useMemo(() => new THREE.Object3D(), []);
  const t2 = useMemo(() => new THREE.Object3D(), []);
  if (k <= 0.01) return null;
  const cx = side === "L" ? -1.2 : 0;
  t1.position.set(cx - 0.5, 0, target[1] - 0.4);
  t2.position.set(cx + (side === "L" ? 0.15 : 0.8), 0, target[1] + 0.5);
  t1.updateMatrixWorld();
  t2.updateMatrixWorld();
  return (
    <>
      <primitive object={t1} />
      <primitive object={t2} />
      <spotLight position={[cx - 1.6, 5.0, 2.4]} target={t1} angle={side === "L" ? 0.42 : 0.72} penumbra={0.6} decay={0} intensity={2.7 * k} color="#FFE2B4" />
      <spotLight position={[cx + 1.2, 5.2, -1.6]} target={t2} angle={side === "L" ? 0.4 : 0.72} penumbra={0.6} decay={0} intensity={1.9 * k} color="#FFF0D6" />
      <hemisphereLight args={["#F3D9B0", "#1F1A14", 0.55 * k]} />
    </>
  );
};

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look; gear?: number };

export const SparrLightScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const cast = T.castOf(w);
  const hero = cast.p;
  const mate = cast.a;
  const men = T.menOf(w);
  const isMap = w === "W8";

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
  let cam = applyWhip(camAt(SHOTS[w], t, focus, span, 0.8), cover ? 0 : whip.ang);
  if (!cover) cam = applyShake(cam, men, t);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the room */
  let level = 0.85;
  let spot = 1.1;
  let red = 0.25;
  let warm = 0;
  let warmSide: "L" | "all" = "all";
  let blueL = 0;
  let blueR = 0;
  let wall = 0;
  let line = 0;
  if (w === "W2") {
    level = 0.62;
    spot = 1.15;
    red = 0.45;
    warm = 1;
    warmSide = "L";
    blueL = 1;
    line = 1;
    wall = ss(T.D2.wall, T.D2.wall + 0.55, t);
  } else if (w === "W3") {
    level = 0.36;
    spot = 1.7;
    red = 0.5;
  } else if (w === "W5") {
    level = 1.1;
    spot = 0.7;
    red = -0.6; // daylight: no red rim on the floor
    warm = 1;
    blueL = blueR = 1;
  } else if (w === "W6") {
    // cold: the red rim is all but off. The house comes up a little when the work starts again.
    level = 0.3 + 0.28 * ss(T.D6.wake, T.D6.wake + 0.8, t);
    spot = 1.5;
    red = -0.5;
  }
  // every blow that is meant: a flash on the frame, and the heavy ones leave the room red
  let hitFlash = 0;
  let heavy = 0;
  for (const m of men)
    for (const p of m.pushes) {
      if (p.mag < 0.12) continue;
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - p.t) / 0.07) * Math.min(1, p.mag / 0.2));
      if (p.mag >= 0.2 && t >= p.t) heavy = Math.max(heavy, clamp01(1 - (t - p.t) / 1.1));
    }
  red += 0.75 * heavy;
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const focusPt: [number, number] = w === "W2" ? [0, 0] : sp ? sp.pos : sa ? sa.pos : [0, 0];

  /* ---- the men */
  const draws: Draw[] = [];
  if (w === "W2") {
    const { usa, thai } = T.W2;
    draws.push({ key: "uf", out: usa.front.at(t, 0.3), look: DOG_A, gear: 1 });
    draws.push({ key: "ub", out: usa.back.at(t, 1.7), look: DOG_B, gear: 1 });
    draws.push({ key: "tf", out: thai.front.at(t, 0.9), look: THAI_R });
    draws.push({ key: "tb", out: thai.back.at(t, 2.4), look: THAI_B });
  } else if (w === "W3") {
    if (sp) draws.push({ key: "p", out: sp, look: DOG_A, gear: 1 });
    if (sa) draws.push({ key: "a", out: sa, look: DOG_B, gear: 1 });
  } else if (w === "W5") {
    if (sp) draws.push({ key: "p", out: sp, look: THAI_R });
    if (sa) draws.push({ key: "a", out: sa, look: THAI_B });
  } else {
    if (sp) draws.push({ key: "p", out: sp, look: HERO });
    if (sa) draws.push({ key: "a", out: sa, look: FRIEND });
  }

  const fx: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const coverLabels: React.ReactNode[] = [];
  const PB = sp ? bonesOf(rig, sp) : null;
  const AB = sa ? bonesOf(rig, sa) : null;

  /* ---- every landed blow: on that man's head. A touch is a small pale spark; a real one is not. */
  const menNow: [SouthpawActor, ActorOut | null, string][] =
    w === "W2"
      ? [
          [T.W2.usa.front, draws[0].out, "uf"],
          [T.W2.usa.back, draws[1].out, "ub"],
          [T.W2.thai.front, draws[2].out, "tf"],
          [T.W2.thai.back, draws[3].out, "tb"],
        ]
      : [
          [hero as SouthpawActor, sp, "p"],
          [mate as SouthpawActor, sa, "a"],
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
  /** a glow where two lead gloves meet */
  const touchGlow = (at: number, key: string) => {
    if (!PB || !AB) return;
    const k = clamp01(1 - Math.abs(t - at) / 0.32);
    if (k <= 0.01) return;
    const m = PB.gloveL.clone().lerp(AB.gloveL, 0.5);
    fx.push(<Glow key={key} p={[m.x, m.y, m.z]} size={0.85 * k} color="#E4E3DE" alpha={0.85 * k} />);
    fx.push(<Glow key={key + "b"} p={[m.x, m.y, m.z]} size={0.28 * k} color="#FFFFFF" alpha={k} />);
  };
  const over = (b: { head: THREE.Vector3 }, dy = 0.5) => P(b.head.x, b.head.y + dy, b.head.z);

  /* ---- W0 · the agreement, then the war */
  if (w === "W0" && PB && AB) {
    touchGlow(T.D0.touch, "touch0");
    const [hx, hy] = over(PB, 0.52);
    const [fx0, fy0] = over(AB, 0.52);
    const D = T.D0;
    labels.push(<IntentChip key="ch" x={hx} y={hy} a={win(t, D.chipHero, D.chipHero + 0.18, D.chipsOut, D.chipsOut + 0.2)} level={1} since={t - D.chipHero} />);
    labels.push(<IntentChip key="cf" x={fx0} y={fy0} a={win(t, D.chipFriend, D.chipFriend + 0.18, D.chipsOut, D.chipsOut + 0.2)} level={t >= D.warLand ? 3 : 1} since={t >= D.warLand ? t - D.warLand : t - D.chipFriend} />);
    // the loaded hand
    const ch = (mate as SouthpawActor).charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="load" p={[AB.gloveR.x, AB.gloveR.y, AB.gloveR.z]} size={0.5 * ch} alpha={0.55 * ch} />);
  }

  /* ---- W2 · the two worlds, named */
  if (w === "W2") {
    const [ux, uy] = P(1.05, 2.45, 0);
    const [tx, ty] = P(-1.05, 2.45, 0);
    labels.push(<Stamp key="usa" x={ux} y={uy} t={t} at={T.D2.usaTag} text="أمريكا" red hold={3} size={64} rot={3} />);
    labels.push(<Stamp key="thai" x={tx} y={ty} t={t} at={T.D2.thaiTag} text="تايلاند" hold={3} size={64} rot={-3} />);
  }

  /* ---- W3 · the Dog House: the man who stops */
  if (w === "W3" && AB) {
    const [x, y] = over(AB, 0.4);
    labels.push(<Stamp key="stop" x={x} y={y} t={t} at={T.D3.stop} text="وقّف" hold={T.D3.stopOut - T.D3.stop} size={64} rot={-4} />);
  }

  /* ---- W5 · Thailand: the shot that is shown and taken back */
  if (w === "W5" && PB) {
    const ch = (hero as SouthpawActor).charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="show" p={[PB.gloveR.x, PB.gloveR.y, PB.gloveR.z]} size={0.45 * ch} color="#E4E3DE" alpha={0.5 * ch} />);
  }

  /* ---- W6 · the study: the brain and the line down to the glove */
  if (w === "W6" && PB) {
    const D = T.D6;
    const a = win(t, D.freeze, D.freeze + 0.5, D.resultOut, D.resultOut + 0.3);
    if (a > 0.01) {
      const slow = ss(D.slowSignal, D.slowSignal + 0.9, t);
      const mem = ss(D.memory, D.memory + 0.8, t);
      const brain = new THREE.Vector3(PB.head.x, PB.head.y + 0.07, PB.head.z);
      const pulse = 0.75 + 0.25 * Math.sin(t * 5.2);
      fx.push(<Glow key="brain" p={[brain.x, brain.y, brain.z]} size={0.55 * a * (1 - 0.3 * mem)} color="#C9D8FF" alpha={0.55 * a * pulse * (1 - 0.45 * mem)} />);
      fx.push(<Glow key="brain2" p={[brain.x, brain.y, brain.z]} size={0.2 * a} color="#FFFFFF" alpha={0.8 * a * pulse * (1 - 0.5 * mem)} />);
      // brain → chest → lead glove
      const pts = [brain, PB.chest.clone(), PB.gloveL.clone()];
      const at = (u: number) => (u < 0.42 ? pts[0].clone().lerp(pts[1], u / 0.42) : pts[1].clone().lerp(pts[2], (u - 0.42) / 0.58));
      for (let i = 0; i <= 14; i++) {
        const q = at(i / 14);
        fx.push(<Glow key={`ln${i}`} p={[q.x, q.y, q.z]} size={0.05} color="#C9D8FF" alpha={0.32 * a} />);
      }
      // the signal: quick before, slow and red once «وسرعة التواصل» is said
      const t0 = D.freeze;
      const ph = 1.45 * (Math.min(t, D.slowSignal) - t0) + Math.max(0, t - D.slowSignal) * (1.45 - 0.95 * slow);
      for (let i = 0; i < 3; i++) {
        const u = (((ph + i / 3) % 1) + 1) % 1;
        const q = at(u);
        const fade = Math.sin(Math.PI * u);
        fx.push(<Glow key={`sg${i}`} p={[q.x, q.y, q.z]} size={0.2 * a * (0.5 + 0.5 * fade)} color={slow > 0.5 ? "#D8142C" : "#FFFFFF"} alpha={a * fade * (1 - 0.35 * slow)} />);
      }
      if (slow > 0.02) fx.push(<Glow key="hand" p={[PB.gloveL.x, PB.gloveL.y, PB.gloveL.z]} size={0.4 * slow * a} alpha={0.4 * slow * a} />);
    }
  }

  /* ---- W7 · neither is wrong; the problem is two different rounds */
  if (w === "W7" && PB && AB) {
    const D = T.D7;
    labels.push(<Stamp key="no1" x={540} y={640} t={t} at={D.no1} text="لا" hold={0.75} size={190} rot={-6} />);
    labels.push(<Stamp key="no2" x={540} y={640} t={t} at={D.no2} text="لا" hold={0.6} size={190} rot={5} />);
    const [hx, hy] = over(PB, 0.52);
    const [fx0, fy0] = over(AB, 0.52);
    labels.push(<Tag key="you" x={hx} y={hy} text="إنت" a={win(t, D.youTag, D.youTag + 0.2, D.tagsOut, D.tagsOut + 0.2)} solid size={50} />);
    labels.push(<Tag key="fr" x={fx0} y={fy0} text="صاحبك" a={win(t, D.friendTag, D.friendTag + 0.2, D.tagsOut, D.tagsOut + 0.2)} solid size={50} />);
    const chips = [
      <IntentChip key="ch" x={hx} y={hy} a={cover ? 1 : win(t, D.chipHero, D.chipHero + 0.18, D.out, D.out + 0.15)} level={1} since={cover ? 1 : t - D.chipHero} size={cover ? 58 : 54} />,
      <IntentChip key="cf" x={fx0} y={fy0} a={cover ? 1 : win(t, D.chipFriend, D.chipFriend + 0.18, D.out, D.out + 0.15)} level={3} since={cover ? 1 : t - D.chipFriend} size={cover ? 58 : 54} />,
    ];
    labels.push(...chips);
    coverLabels.push(...chips);
    const ne = <Stamp key="ne" x={(hx + fx0) / 2} y={Math.min(hy, fy0) + 150} t={cover ? D.neq + 0.5 : t} at={D.neq} text="≠" red hold={D.out - D.neq} size={130} rot={0} />;
    labels.push(ne);
    coverLabels.push(ne);
    const ch = (mate as SouthpawActor).charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="coil" p={[AB.gloveR.x, AB.gloveR.y, AB.gloveR.z]} size={0.45 * ch} alpha={0.5 * ch} />);
  }

  /* ---- W9 · the same page; then the one you send this to */
  if (w === "W9" && PB && AB) {
    const D = T.D9;
    touchGlow(D.touch, "touch9");
    const [hx, hy] = over(PB, 0.52);
    const [fx0, fy0] = over(AB, 0.52);
    const same = win(t, D.chips, D.chips + 0.18, D.chipsOut, D.chipsOut + 0.2);
    labels.push(<IntentChip key="s1" x={hx} y={hy} a={same} level={2} since={t - D.chips} />);
    labels.push(<IntentChip key="s2" x={fx0} y={fy0} a={same} level={2} since={t - D.chips - 0.1} />);
    labels.push(<Stamp key="eq" x={(hx + fx0) / 2} y={Math.min(hy, fy0) + 150} t={t} at={K.samePage} text="=" hold={D.chipsOut - K.samePage} size={120} rot={0} />);
    labels.push(<IntentChip key="l1" x={hx} y={hy} a={win(t, D.sayLight, D.sayLight + 0.18, D.endIn - 0.1, D.endIn + 0.1)} level={1} since={t - D.sayLight} />);
    labels.push(<IntentChip key="l2" x={fx0} y={fy0} a={win(t, D.thinksWar, D.thinksWar + 0.14, D.endIn - 0.1, D.endIn + 0.1)} level={3} since={t - D.thinksWar} />);
    const ch = (mate as SouthpawActor).charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="coil9" p={[AB.gloveR.x, AB.gloveR.y, AB.gloveR.z]} size={0.5 * ch} alpha={0.55 * ch} />);
  }

  const vignette = w === "W3" ? 0.4 : w === "W6" ? 0.5 : 0;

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
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.55 * level + 0.15} color={w === "W6" ? "#D5DEF0" : "#EDE7DC"} />
        {!isMap ? <WarmLights k={warm} side={warmSide} target={focusPt} /> : null}
        {isMap ? (
          <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
        ) : (
          <>
            <GymFloor />
            <Ring cam={cam.pos} logo={logo} />
            <Canvases blueL={blueL} blueR={blueR} />
            {w === "W2" ? <Wall line={line} wall={wall} /> : null}
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={110} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62} a={0.55} />
            <Fighter rig={rig} out={d.out} look={d.look} gear={d.gear} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
      {vignette > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${vignette}) 80%)` }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <>
          <CoverTitle />
          {coverLabels}
        </>
      ) : (
        <>
          {labels}
          <HookTitle t={t} />
          <Meter t={t} />
          {/* the Dog House */}
          <Place t={t} tIn={T.D3.dogIn} tOut={T.D3.dogOut} title="DOG HOUSE" latin red kicker="أمريكا" sub="نادي فلويد مايويذر" subAt={T.D3.floyd} img={T.PORTRAITS.floyd ? "p_floyd.jpg" : undefined} />
          <RoundClock t={t} />
          {/* Thailand */}
          <Place t={t} tIn={T.D5.thaiIn} tOut={T.D5.thaiOut} title="تايلاند" />
          <Chips t={t} at={T.D5.chips} items={["تحكّم", "لعب", "تكنيك"]} tOut={T.D5.chipsOut} />
          <Month t={t} />
          <Holloway t={t} />
          {/* the study */}
          <Study t={t} />
          <Result t={t} />
          {/* the ask */}
          <Place t={t} tIn={T.D9.sendIn} tOut={T.D9.sayLight - 0.25} title="ابعتها له" red />
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} />
          <EndCard t={t} />
          <WordmarkHit t={t} />
        </>
      )}
      <Grain />
      {!cover && hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: hitFlash * 0.35 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrLightReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrLightScene t={frame / T.FPS} />;
};

/** the cover: two men, two different rounds */
export const SparrLightCover: React.FC = () => <SparrLightScene t={T.COVER_T} cover />;

export { K, U };
