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
import { HeavyBag, Mark, RopeRing } from "../SparrPressReel/props";
import { Fighter, type Look } from "./fighter";
import { SWING } from "./kick";
import { FlipFloor, FloorAnnulus, FloorPulse, Footprints, Gap, HeadRing, KickArc, ReachRing, Sweat, Trail, WeightDisc, probeOf, type Bones } from "./props";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, Chip, CoverTitle, EndCard, HookTitle, PhoneScene, SendCard, Tag, Tracker, WordmarkHit } from "./ui";

/**
 * «ملاكمة ولا كيك بوكسينغ؟» — a reach reel (knowledge first, Sparr once, late). No music. Two IK
 * fighters in the ring; the floor under them is the new thing (boxing canvas that turns over into
 * kickboxing mats), and the device is the arc the kicker's shin travels. Every distance on screen is
 * the rig's real one (scripts/_kick_probe.ts).
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("kick assets"));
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

const projector = (cam: Cam, aspect = 1080 / 1920, W = 1080, H = 1920) => {
  const c = new THREE.PerspectiveCamera(cam.fov, aspect, 0.05, 240);
  c.position.copy(cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(cam.target);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return (x: number, y: number, z: number): [number, number] => {
    const v = new THREE.Vector3(x, y, z).project(c);
    return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H];
  };
};

/* --------------------------------------------------------- the lens -- */

/** a blow that is meant knocks the lens: short, decaying, pure in t */
const applyShake = (cam: Cam, w: T.WorldId, t: number): Cam => {
  let sx = 0;
  let sy = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w || h.mag < 0.1 || (h.on !== "head" && h.on !== "bag" && h.on !== "body")) return;
    const dt = t - h.t;
    if (dt < 0 || dt > 0.5) return;
    const amp = h.mag * 0.24 * Math.exp(-dt / 0.11);
    sx += Math.sin(dt * 88 + i * 1.7) * amp;
    sy += Math.cos(dt * 71 + i * 2.3) * amp * 0.6;
  });
  T.KICKS.forEach((k, i) => {
    if (k.w !== w || k.on === "air" || k.mag < 0.6) return;
    const dt = t - k.t;
    if (dt < 0 || dt > 0.5) return;
    const amp = k.mag * (k.on === "head" ? 0.06 : 0.04) * Math.exp(-dt / 0.11);
    sx += Math.sin(dt * 84 + i * 1.3) * amp;
    sy += Math.cos(dt * 67 + i * 2.1) * amp * 0.7;
  });
  if (!sx && !sy) return cam;
  const dir = cam.target.clone().sub(cam.pos).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  if (right.lengthSq() < 0.5) right.set(1, 0, 0);
  const off = right.multiplyScalar(sx).add(new THREE.Vector3(0, sy, 0));
  return { ...cam, pos: cam.pos.clone().add(off), target: cam.target.clone().add(off) };
};

/* ---------------------------------------------------------------- looks -- */

const GS = 1.16;
/** the boxer: bone, red gloves */
const HERO: Look = { body: "#D9D7D0", joint: "#2A2B2E", glove: "#B3101F", gloss: 0.7, gloveScale: GS };
/** another boxer from the gym: grey, blue gloves */
const MATE: Look = { body: "#74787F", joint: "#26282C", glove: "#2F62B5", gloss: 0.55, gloveScale: GS };
/** the kicker: steel blue, bone gloves, bone shin guards */
const KICKER: Look = { body: "#5B86BB", joint: "#1A2636", glove: "#E4E3DE", gloss: 0.5, gloveScale: GS, shin: "#E4E3DE" };
/** Klitschko: bone, black gloves (and black shin guards while the floor is mats) */
const VK: Look = { body: "#D3CFC4", joint: "#2A2B2E", glove: "#17181A", gloss: 0.75, gloveScale: GS };
const VK_PADS: Look = { ...VK, shin: "#17181A" };
const OTHER: Look = { body: "#55585E", joint: "#1E1F22", glove: "#33363B", gloss: 0.35, gloveScale: GS };
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look };
const v3 = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];

/** when the arc is on the frame: [world, the kick it belongs to (its landing second), drawn from, gone at] */
const ARCS: [T.WorldId, number, number, number][] = [
  ["D", T.DD.k1, T.DD.arc, T.DD.sendOut - 0.1],
  ["D", T.DD.k2, T.DD.arc2, T.DD.k2 + 0.9],
  ["S2", T.DS2.k1, T.DS2.arc, T.DS2.k2 - 0.5],
  ["S2", T.DS2.k2, T.DS2.k2 - 0.5, T.DS2.k2 + 0.6],
  ["T2", T.DT2.k1, T.DT2.arc, T.DT2.out + 0.1],
  ["T2", T.DT2.whiff, T.DT2.whiff - 0.4, T.DT2.whiff + 0.5],
  ["T2", T.DT2.k3, T.DT2.back, T.spans("T2")[1]],
  ["U2", T.DU2.head, T.DU2.arc, T.DU2.up],
  ["U2", T.DU2.guard, T.DU2.guard - 0.6, T.DU2.guard + 0.7],
  ["G", T.DG.k1, K.firstLeg - 0.1, T.DG.k1 + 0.8],
];

type Built = {
  cam: Cam;
  nodes: React.ReactNode;
  labels: React.ReactNode[];
  hitFlash: number;
  vignette: number;
  isMap: boolean;
  capLow: number;
  camD: number;
};

/** one world at real second t, for a frame of W × H */
const build = (assets: Assets, w: T.WorldId, t: number, cover: boolean, W: number, H: number): Built => {
  const { rig, map, logo } = assets;
  const S = T.sceneOf(w);
  const hero = S.p;
  const mate = S.a;
  const aT = S.W.at(t);
  const A = (real: number) => S.W.at(real);
  const isMap = w === "P";
  const isBag = w === "H";
  const fl = T.floorAt(w, t);
  /** 0 = boxing floor, 1 = mats, as the two men stand on it */
  const matK = fl.split > 0.5 ? 0.5 : fl.k;

  const sp = hero ? hero.at(aT, 0.3) : null;
  const sa = mate ? mate.at(aT, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = hero ? hero.at(A(ts)).pos : [0, 0];
    const op = mate ? mate.at(A(ts)).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!hero || !mate) return 0;
    const a = hero.at(A(ts)).pos;
    const b = mate.at(A(ts)).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  let cam = camAt(SHOTS[w], t, focus, H < 1900 ? undefined : span, 0.8);
  if (!cover) cam = applyShake(cam, w, t);
  const P = projector(cam, W / H, W, H);
  const camD = cam.pos.distanceTo(cam.target);
  const ovK = ss(2.6, 5.0, cam.pos.y);

  /* ---- the room: the boxing floor is lit warm and open, the mats low with the red rim */
  let level = 0.95 - 0.3 * matK;
  let spot = 1.05 + 0.4 * matK;
  let red = -0.5 + 0.9 * matK;
  if (w === "D") {
    // the turn: on «ليش؟» the house goes down and one hard lamp stays on the two of them
    const k = ss(T.DD.turn - 0.04, T.DD.turn + 0.3, t) * (1 - 0.45 * ss(T.DD.boxes - 0.3, T.DD.boxes + 0.4, t));
    level = 0.65 - 0.3 * k;
    spot = 1.45 + 0.6 * k;
    red = 0.4 + 0.15 * k;
  } else if (w === "C") {
    // a round later: lower still
    const k = ss(K.after, K.after + 0.5, t);
    level -= 0.1 * k;
    spot += 0.2 * k;
  } else if (w === "F") {
    level = 0.55 + 0.3 * (1 - matK);
    spot = 1.7 - 0.5 * (1 - matK);
    red = 0.45 * matK - 0.5 * (1 - matK);
  } else if (w === "H") {
    level = 0.8;
    spot = 1.0;
    red = 0.1;
  } else if (w === "G" || w === "J") {
    level = 0.82;
    spot = 1.2;
    red = -0.2;
  }
  // slow motion: the room leans in (one lamp, the edges dark)
  let slowK = 0;
  for (const [s0, e0, r0] of S.W.segs) if (r0 < 0.5) slowK = Math.max(slowK, win(t, s0 - 0.05, s0 + 0.25, e0 - 0.2, e0 + 0.1));
  level -= 0.14 * slowK;
  spot += 0.35 * slowK;
  if (cam.pos.y > 4) red = Math.min(red, -0.3);
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;

  /* ---- the men, and where their joints are */
  const draws: Draw[] = [];
  const lookA: Look = w === "F" ? (t < T.DF.padsOff ? VK_PADS : VK) : S.kind === "kicker" ? KICKER : MATE;
  if (sp) draws.push({ key: "p", out: sp, look: w === "F" ? OTHER : HERO });
  if (sa) draws.push({ key: "a", out: sa, look: lookA });
  const PB = sp ? probeOf(rig, sp, GS) : null;
  const AB = sa ? probeOf(rig, sa, GS) : null;
  const front = (b: Bones, hand: "L" | "R") => (hand === "L" ? b.gloveL : b.gloveR).clone().addScaledVector(hand === "L" ? b.dirL : b.dirR, GLOVE_LEN);
  const faceTo = (b: Bones, from: THREE.Vector3) => {
    const u = new THREE.Vector3(from.x - b.headC.x, 0, from.z - b.headC.z).normalize();
    const p = b.headC.clone().addScaledVector(u, HEAD_R);
    p.y = Math.min(b.headC.y + 0.04, Math.max(b.headC.y - 0.07, from.y));
    return p;
  };
  /** the part of a shin that lands: a hand above the ankle */
  const shinPt = (b: Bones) => b.ankleR.clone().lerp(b.kneeR, 0.28);

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const ink = matK < 0.5 ? "#141416" : "#E4E3DE";

  /* ---- every punch in the list: sparks, sweat, the flash on the frame */
  let hitFlash = 0;
  let heavy = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w) return;
    const dtR = t - h.t;
    const dtA = aT - A(h.t);
    const by = h.by === "p" ? PB : AB;
    const to = h.by === "p" ? AB : PB;
    if (!by) return;
    if (h.on === "head" && h.mag >= 0.12) {
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(dtR) / 0.07) * Math.min(1, h.mag / 0.2));
      if (h.mag >= 0.2 && dtR >= 0) heavy = Math.max(heavy, clamp01(1 - dtR / 1.1));
    }
    if (h.on === "body" && h.mag >= 0.12) hitFlash = Math.max(hitFlash, 0.5 * clamp01(1 - Math.abs(dtR) / 0.07));
    const kk = Math.min(clamp01(1 - Math.abs(dtA) / 0.12), clamp01(1 - Math.abs(dtR) / 0.16));
    if (h.on === "air" || (kk <= 0.01 && (dtA < 0 || dtA > 0.7))) return;
    const g = front(by, h.hand);
    let at: THREE.Vector3 | null = null;
    if (h.on === "head" && to) at = faceTo(to, g);
    else if (h.on === "glove" || h.on === "bag" || h.on === "body") at = g;
    else if (h.on === "parry" && to) at = to.gloveR.clone().lerp(g, 0.5);
    if (!at) return;
    if (kk > 0.01) {
      if (h.on === "glove" || h.on === "parry") {
        fx.push(<Glow key={`g${i}`} p={v3(at)} size={(0.3 + 1.6 * Math.max(0.05, h.mag)) * kk} color="#E4E3DE" alpha={0.8 * kk} />);
      } else if (h.mag < 0.065) {
        fx.push(<Glow key={`t${i}`} p={v3(at)} size={0.32 * kk} color="#E4E3DE" alpha={0.75 * kk} />);
      } else {
        fx.push(<Glow key={`im${i}`} p={v3(at)} size={0.6 * kk * Math.min(1.25, h.mag * 6)} alpha={kk * 0.8} />);
        fx.push(<Glow key={`im2${i}`} p={v3(at)} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
      }
    }
    const dir = new THREE.Vector3(h.by === "p" ? -1 : 1, 0, 0);
    if (h.on === "head" && h.mag >= 0.09 && to) fx.push(<Sweat key={`sw${i}`} p={to.headC} dir={dir} dt={dtA} seed={i + 1} n={Math.round(60 * h.mag) + 6} />);
    if (h.on === "body" && to) fx.push(<Sweat key={`sb${i}`} p={g.clone().add(new THREE.Vector3(0, 0.08, 0))} dir={dir} dt={dtA} seed={i + 5} n={14} speed={0.7} />);
    if (h.on === "bag") fx.push(<Sweat key={`bd${i}`} p={g} dir={new THREE.Vector3(-0.6, 0, 0)} dt={dtA} seed={i + 3} n={9} color="#A39C8F" speed={0.45} />);
  });

  /* ---- every kick: the trail of the shin, the burst where it lands, the pulse under the kicked foot */
  T.KICKS.forEach((k, i) => {
    if (k.w !== w) return;
    const dtR = t - k.t;
    const aL = A(k.t);
    const dtA = aT - aL;
    const byA = k.by === "p" ? hero : mate;
    const by = k.by === "p" ? PB : AB;
    const to = k.by === "p" ? AB : PB;
    if (!by || !byA) return;
    const slow = k.slow;
    if (dtA > -SWING * slow - 0.02 && dtA < 0.14) {
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j < 12; j++) {
        const ta = aT - j * 0.016 * slow;
        if (ta < aL - SWING * slow - 0.03) break;
        const b = j === 0 ? by : probeOf(rig, byA.at(ta, k.by === "p" ? 0.3 : 1.7), GS);
        pts.push(shinPt(b));
      }
      const moved = pts.length > 1 ? pts[0].distanceTo(pts[pts.length - 1]) : 0;
      if (moved > 0.1) fx.push(<Trail key={`kt${i}`} pts={pts} color="#E3132D" alpha={0.8 * clamp01(1 - Math.max(0, dtA) / 0.14) * clamp01(moved / 0.3)} r={0.03} />);
    }
    if (k.on === "air") return;
    const rate = S.W.rate(k.t);
    if (k.mag >= 0.8) hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(dtR) / 0.07) * (k.on === "head" ? 1 : 0.55) * (rate < 0.5 ? 0.6 : 1));
    if (k.on === "head" && dtR >= 0) heavy = Math.max(heavy, clamp01(1 - dtR / 1.4));
    const kk = Math.min(clamp01(1 - Math.abs(dtA) / 0.12), clamp01(1 - Math.abs(dtR) / 0.17));
    const at = shinPt(by);
    if (kk > 0.01) {
      const pale = k.on === "guard" || k.on === "check";
      fx.push(<Glow key={`ki${i}`} p={v3(at)} size={(pale ? 0.5 : 0.75) * kk * Math.min(1.2, 0.5 + k.mag)} color={pale ? "#E4E3DE" : undefined} alpha={kk * 0.85} />);
      fx.push(<Glow key={`ki2${i}`} p={v3(at)} size={0.26 * kk} color="#FFFFFF" alpha={kk} />);
    }
    const dir = new THREE.Vector3(k.by === "p" ? -0.5 : 0.5, 0, -0.85);
    if (k.on === "thigh" && k.mag >= 0.6) fx.push(<Sweat key={`ks${i}`} p={at} dir={dir} dt={dtA} seed={i + 11} n={10 + Math.round(8 * k.mag)} speed={0.6} />);
    if (k.on === "head" && to) fx.push(<Sweat key={`kh${i}`} p={to.headC} dir={dir} dt={dtA} seed={i + 21} n={34} />);
    if (k.on === "thigh" && to) {
      const o = (k.by === "p" ? sa : sp)!;
      const u = dtR / 0.55;
      floor.push(<FloorPulse key={`kp${i}`} x={o.footL[0]} z={o.footL[1]} k={u} r={0.2 + 0.3 * k.mag} color="#E3132D" />);
    }
  });
  red += 0.55 * heavy * (1 - 0.7 * glare);

  /* ---- the arc: the line the shin travels, sampled off the rig for the kick it belongs to */
  if (mate && !cover) {
    for (const [aw, land, from, out] of ARCS) {
      if (aw !== w || t < from - 0.02 || t > out + 0.3) continue;
      const kh = T.KICKS.find((x) => x.w === w && Math.abs(x.t - land) < 1e-6);
      if (!kh) continue;
      const aL = A(land);
      const N = 12;
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j <= N; j++) {
        const ta = aL - SWING * kh.slow * (1 - j / N);
        pts.push(shinPt(probeOf(rig, mate.at(ta, 1.7), GS)));
      }
      const drawn = ss(from, Math.min(from + 0.9, Math.max(from + 0.3, land - 0.08)), t);
      const a = (1 - ss(out, out + 0.25, t)) * (0.55 + 0.45 * clamp01(1 - Math.abs(t - land) / 0.4));
      fx.push(<KickArc key={`arc${land}`} pts={pts} reveal={drawn} alpha={a} />);
    }
  }

  /* ---- C · «نفس المكان»: the same place, marked on the thigh */
  if (w === "C" && PB) {
    const a = win(t, T.DC.mark - 0.05, T.DC.mark + 0.15, K.after - 0.3, K.after);
    if (a > 0.01) {
      const th = PB.hipL.clone().lerp(PB.kneeL, 0.6).add(new THREE.Vector3(-0.03, 0, 0.09));
      fx.push(<Glow key="same" p={v3(th)} size={0.34 + 0.06 * Math.sin(t * 16)} alpha={0.9 * a} />);
      fx.push(<HeadRing key="samer" p={th} a={a} empty={0} r={0.11} cam={cam.pos} />);
    }
  }

  /* ---- D · the boxer's stance on the floor */
  if (w === "D" && sp) {
    const a = win(t, T.DD.prints, T.DD.prints + 0.3, T.DD.boxes - 0.4, T.DD.boxes);
    floor.push(<Footprints key="fp" out={sp} alpha={a} color="#E4E3DE" line={ss(T.DD.prints + 0.2, T.DD.prints + 0.7, t)} />);
  }

  /* ---- S1 · side-on, and the weight on the lead leg */
  if (w === "S1" && sp) {
    const a = ss(T.DS1.prints, T.DS1.prints + 0.3, t);
    floor.push(<Footprints key="fp" out={sp} alpha={a} color={ink} line={ss(T.DS1.prints + 0.2, T.DS1.prints + 0.7, t)} />);
    const wa = ss(T.DS1.weight, T.DS1.weight + 0.25, t);
    floor.push(<WeightDisc key="wd" x={sp.footL[0]} z={sp.footL[1]} k={ss(T.DS1.weight + 0.1, K.lead + 0.3, t)} alpha={wa} color={ink} r={0.25} />);
  }

  /* ---- S2 · the same feet on the mats; his feet; the two reaches */
  if (w === "S2" && sp && sa) {
    const D = T.DS2;
    const mine = 1 - ss(D.hisFeet - 0.5, D.hisFeet - 0.2, t);
    const fa = ss(T.spans("S2")[0] + 0.3, T.spans("S2")[0] + 0.8, t);
    floor.push(<Footprints key="fp" out={sp} alpha={mine * fa} color={ink} />);
    const hot = Math.max(win(t, D.k1 - 0.05, D.k1 + 0.05, D.k2 - 0.3, D.k2 - 0.1), win(t, D.k2 - 0.05, D.k2 + 0.05, D.hisFeet - 0.5, D.hisFeet - 0.2));
    floor.push(<WeightDisc key="wd" x={sp.footL[0]} z={sp.footL[1]} k={1} alpha={mine * fa} color={hot > 0.3 ? "#E3132D" : ink} r={0.25} />);
    const his = win(t, D.hisFeet, D.hisFeet + 0.3, D.legRing - 0.5, D.legRing - 0.2);
    floor.push(<Footprints key="fk" out={{ ...sa, footL: mate!.at(A(D.hisFeet)).footL }} alpha={his} color="#E4E3DE" />);
    floor.push(<WeightDisc key="wk" x={sa.footR[0]} z={sa.footR[1]} k={ss(K.hisLead, K.light, t)} alpha={his * ss(K.hisLead - 0.1, K.hisLead + 0.2, t)} color="#E4E3DE" r={0.25} />);
    // «رِجله بتوصل أبعد من إيدك»: his leg's reach round him, your hand's round you
    const la = ss(D.legRing, D.legRing + 0.3, t);
    floor.push(<ReachRing key="leg" x={sa.pos[0]} z={sa.pos[1]} r={T.D_KICK + 0.02} a={la} reveal={ss(D.legRing, D.legRing + 0.6, t)} pulse={clamp01(1 - Math.abs(t - K.farther - 0.1) / 0.3)} />);
    const ha = ss(D.handRing, D.handRing + 0.3, t);
    floor.push(<ReachRing key="hand" x={sp.pos[0]} z={sp.pos[1]} r={T.D_JAB_K} a={ha} reveal={ss(D.handRing, D.handRing + 0.6, t)} color="#E4E3DE" />);
    const q = clamp01(1 - Math.abs(t - D.you - 0.25) / 0.5);
    if (q > 0.01) floor.push(<Mark key="you" x={sp.pos[0]} z={sp.pos[1]} a={q * 0.9} color="#E4E3DE" r={0.3} />);
  }

  /* ---- T1 · a hand's width outside his jab */
  if (w === "T1" && PB && AB) {
    for (const [i, T0] of T.DT1.shorts.entries()) {
      const a = win(t, T0 - 0.03, T0 + 0.05, T0 + 0.5, T0 + 0.75);
      if (a <= 0.01) continue;
      const g = front(probeOf(rig, mate!.at(A(T0), 1.7), GS), "L");
      const f0 = faceTo(PB, g);
      fx.push(<Gap key={`gap${i}`} a={g} b={f0} alpha={a} reveal={ss(T0, T0 + 0.2, t)} color="#141416" r={0.012} />);
    }
  }

  /* ---- T2 · the ground the leg owns */
  if (w === "T2" && sa && sp) {
    const D = T.DT2;
    const a = ss(D.band, D.band + 0.3, t);
    floor.push(<FloorAnnulus key="band" x={sa.pos[0]} z={sa.pos[1]} r0={T.D_IN + 0.12} r1={T.D_KICK + 0.2} a={a} reveal={ss(D.band, D.band + 0.7, t)} from={0} />);
    const you = ss(D.band + 0.2, D.band + 0.5, t);
    if (you > 0.01) floor.push(<Mark key="you" x={sp.pos[0]} z={sp.pos[1]} a={you * 0.8} color="#E4E3DE" r={0.2} />);
  }

  /* ---- U1 · where his head was: the punch goes through the empty sight */
  if (w === "U1" && PB && hero) {
    const D = T.DU1;
    const home = probeOf(rig, hero.at(A(D.right - 0.5)), GS).headC;
    const a = win(t, D.right - 0.5, D.right - 0.3, D.up1 - 0.1, D.up1 + 0.1);
    const off = PB.headC.distanceTo(home);
    fx.push(<HeadRing key="hr" p={home} a={a} empty={ss(0.08, 0.16, off)} cam={cam.pos} r={0.15} />);
  }

  /* ---- F · his name over him */
  if (w === "F" && AB) {
    const a = win(t, T.DF.tag, T.DF.tag + 0.2, T.DF.tagOut, T.DF.tagOut + 0.25);
    const [nx, ny] = P(AB.headC.x, AB.headC.y + 0.34, AB.headC.z);
    labels.push(<Tag key="vk" x={nx} y={ny} text="فيتالي كليتشكو" a={a} solid size={50} />);
  }

  const focusPt: [number, number] = sp && sa ? [(sp.pos[0] + sa.pos[0]) / 2, (sp.pos[1] + sa.pos[1]) / 2] : sp ? sp.pos : [0, 0];
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const vignette = Math.max(w === "F" ? 0.3 : 0, 0.45 * slowK, w === "D" ? 0.42 * ss(T.DD.turn, T.DD.turn + 0.4, t) * (1 - ss(T.DD.boxes - 0.3, T.DD.boxes + 0.4, t)) : 0);
  const capLow = cam.pos.y > 3.4 && !isMap ? 140 : 0;

  const nodes = (
    <>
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
          <RopeRing cam={cam.pos} look={cam.target} logo={logo} open={isBag ? 1 : 0} />
          {isBag ? null : <FlipFloor f={fl} />}
          {floor}
        </>
      )}
      {trussOn ? <Truss level={level} /> : null}
      {!isMap ? <Bags t={t} alpha={1} /> : null}
      {isBag ? <HeavyBag x={T.BAG[0]} z={T.BAG[1]} angle={T.bagAngle(t)} /> : null}
      {isBag ? <BlobShadow x={T.BAG[0]} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
      {!isMap ? <Pool x={focusPt[0]} z={focusPt[1] + 0.3 * ovK} a={0.06 * level + 0.35 * ovK * (0.4 + 0.6 * matK)} r={2.4 - 0.3 * ovK} /> : null}
      {!isMap ? <Dust t={t} center={focusPt} n={110 + Math.round(80 * slowK)} /> : null}
      {draws.map((d) => (
        <React.Fragment key={d.key}>
          <group position={[0, 0.012, 0]}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62} a={0.5} />
          </group>
          <Fighter rig={rig} out={d.out} look={d.look} />
        </React.Fragment>
      ))}
      {fx}
    </>
  );
  return { cam, nodes, labels, hitFlash, vignette, isMap, capLow, camD };
};

const GL = { antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 };

export const SparrKickScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const w = T.worldOf(t);
  const splitOn = !cover && t < T.SPLIT_END;

  if (splitOn) {
    // frame 0: two lenses on two floors. Above the line the hands, under it the legs.
    const top = build(assets, "A", t, false, 1080, 960);
    const bot = build(assets, "Z", t, false, 1080, 960);
    const flash = Math.max(top.hitFlash, bot.hitFlash);
    return (
      <AbsoluteFill style={{ backgroundColor: C.ink }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960, overflow: "hidden" }}>
          <ThreeCanvas width={1080} height={960} shadows camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }} gl={GL}>
            {top.nodes}
          </ThreeCanvas>
          <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 26%)` }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 960, width: 1080, height: 960, overflow: "hidden" }}>
          <ThreeCanvas width={1080} height={960} shadows camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }} gl={GL}>
            {bot.nodes}
          </ThreeCanvas>
          <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.4)} 30%, transparent 55%)` }} />
        </div>
        <HookTitle t={t} />
        <Grain />
        {flash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: flash * 0.24 }} /> : null}
      </AbsoluteFill>
    );
  }

  const B = build(assets, w, t, cover, 1080, 1920);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }} gl={GL}>
        {B.nodes}
      </ThreeCanvas>

      {B.isMap ? <AbsoluteFill style={{ background: C.ia(0.62) }} /> : null}
      {B.vignette > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${B.vignette}) 80%)` }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          {B.labels}
          <Tracker t={t} />
          <SendCard t={t} />
          <Chip t={t} tIn={T.DF.four} tOut={T.DF.fourOut} big="٤" text="بطولات محترفين · كيك بوكسينغ" />
          <Chip t={t} tIn={K.champ} tOut={T.DF.wins - 0.12} text="بَطل العالم · الوزن الثقيل" />
          <Chip t={t} tIn={T.DF.wins} tOut={T.DF.winsOut} big="٤٥" text="فوز" red />
          <PhoneScene t={t} />
          {t < U.endIn ? <Captions t={t} low={B.capLow} /> : null}
          <WordmarkHit t={t} at={U.sparr} />
          <WordmarkHit t={t} at={U.mark2} hold={U.mark2Out - U.mark2} />
          <EndCard t={t} />
        </>
      )}
      <Grain />
      {!cover && B.hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: B.hitFlash * 0.27 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrKickReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrKickScene t={frame / T.FPS} />;
};

/** the cover: the first shin on the boxer's thigh, the floor already mats */
export const SparrKickCover: React.FC = () => <SparrKickScene t={T.COVER_T} cover />;

export { K, U };
