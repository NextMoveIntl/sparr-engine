import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { BlobShadow, Dust, Glow } from "../SparrStancesReel/Stage";
import { type Cam, type Focus } from "../SparrFiveReel/camera";
import { camAt } from "../SparrHeavyReel/camera";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Truss } from "../SparrFiveReel/env";
import { RopeRing } from "../SparrPressReel/props";
import { Sweat, Trail, type Bones } from "../SparrKickReel/props";
import { Fighter, type Look } from "../SparrHeavyReel/fighter";
import { EmptySpot, GymRoom, NORMAL, PaleCanvas, StruckArrow, TurnArc, probeOf, type Size } from "../SparrHeavyReel/props";
import { CampFloor } from "./props";
import { PovArms, gloveFront, type GlovePose } from "./pov";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, ChinMark, Chip, CoverTitle, EndCard, HookTitle, PhoneScene, ProofCards, SendCard, Tracker, WeekStrip, WordmarkHit, ar } from "./ui";

/**
 * «أحسن منك... ولا قدّك؟» — a reach reel (knowledge first, Sparr once). No music.
 * Three IK fighters in a ring and a gym; the device is the viewer's own guard seen from inside it
 * (pov.tsx): shut and still while he hides, working when he stops hiding.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("guard assets"));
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
  camera.near = 0.04;
  camera.far = 240;
  camera.updateProjectionMatrix();
  return null;
};

const projector = (cam: Cam, aspect = 1080 / 1920, W = 1080, H = 1920) => {
  const c = new THREE.PerspectiveCamera(cam.fov, aspect, 0.04, 240);
  c.position.copy(cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(cam.target);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return (v: THREE.Vector3): [number, number] => {
    const p = v.clone().project(c);
    return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H];
  };
};

/* --------------------------------------------------------- the lens -- */

/** a blow that is meant knocks the lens: short, decaying, pure in t; inside the guard it is harder */
const applyShake = (cam: Cam, w: T.WorldId, t: number, pov: boolean): Cam => {
  let sx = 0;
  let sy = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w || h.mag < 0.05 || h.still || h.on === "air") return;
    const dt = t - h.t;
    if (dt < 0 || dt > 0.5) return;
    const onMe = pov && h.to === "p";
    const k = onMe ? (h.on === "head" ? 0.07 : 0.03) : pov ? 0.008 : h.mag * 0.22;
    const amp = k * Math.exp(-dt / (onMe ? 0.09 : 0.11));
    sx += Math.sin(dt * 88 + i * 1.7) * amp;
    sy += Math.cos(dt * 71 + i * 2.3) * amp * 0.6;
  });
  if (!sx && !sy) return cam;
  const dir = cam.target.clone().sub(cam.pos).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  const off = right.multiplyScalar(sx).add(new THREE.Vector3(0, sy, 0));
  // inside the guard the head is knocked: the lens turns, it does not slide
  return pov ? { ...cam, target: cam.target.clone().add(off.multiplyScalar(6)) } : { ...cam, pos: cam.pos.clone().add(off), target: cam.target.clone().add(off) };
};

/* ---------------------------------------------------------------- looks -- */

const GS = 1.16;
/** you: sand, red gloves */
const YOU: Look = { body: "#C9A07A", joint: "#2B2522", glove: "#B3101F", gloss: 0.7, gloveScale: GS };
/** the better man: steel blue, bone gloves, drawn taller */
const BETTER: Look = { body: "#3D5A78", joint: "#18212C", glove: "#E4E3DE", gloss: 0.55, gloveScale: GS };
/** the man your size: olive, black gloves */
const SIZE: Look = { body: "#7C7957", joint: "#26241B", glove: "#1E1E21", gloss: 0.8, gloveScale: GS };
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look; size: Size };
const v3 = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];

type Built = { cam: Cam; nodes: React.ReactNode; labels: React.ReactNode[]; hitFlash: number; redFlash: number; vignette: number; isMap: boolean; capLow: number; pov: boolean };

/** the round clock on the gym wall in G2: 0:04 when the world opens, 0:00 on the bell */
const timerAt = (t: number) => {
  const [t0] = T.spans("G2");
  const D = T.DG2;
  const left = Math.max(0, Math.ceil(D.timer0 * (1 - (t - t0) / (D.bell - t0)) - 1e-6));
  const ring = t >= D.bell && t < D.bell + 1.2 && Math.floor((t - D.bell) * 6) % 2 === 0;
  return { txt: `0:${String(left).padStart(2, "0")}`, ring };
};

const sizeOf = (w: T.WorldId, who: T.Who): Size => (who === "a" ? T.BIG : who === "p" && w === "E" ? T.WILDER : NORMAL);
const lookOf = (w: T.WorldId, who: T.Who): Look => (who === "a" ? BETTER : who === "e" ? SIZE : YOU);

/** one world at real second t */
const build = (assets: Assets, w: T.WorldId, t: number, cover: boolean): Built => {
  const { rig, map, logo } = assets;
  const S = T.sceneOf(w);
  const aT = S.W.at(t);
  const A = (real: number) => S.W.at(real);
  const isMap = S.place === "map";
  const isRing = S.place === "ring";
  const pov = !!S.pov;

  const outs: Partial<Record<T.Who, ActorOut>> = {};
  if (S.p) outs.p = S.p.at(aT, 0.3);
  if (S.a) outs.a = S.a.at(aT, 1.7);
  if (S.e) outs.e = S.e.at(aT, 2.4);
  const bones: Partial<Record<T.Who, Bones>> = {};
  (Object.keys(outs) as T.Who[]).forEach((k) => (bones[k] = probeOf(rig, outs[k]!, GS, sizeOf(w, k))));
  const other: T.Who = S.a ? "a" : "e";

  /* ---- the lens */
  let cam: Cam;
  let guard: { L: GlovePose; R: GlovePose } | null = null;
  if (pov) {
    // the eye: your hidden head, a touch forward; it looks at his chest so his head rides high
    const PB = bones.p!;
    const him = S.a!;
    let hx = 0;
    let hy = 0;
    let hz = 0;
    for (let i = 0; i < 4; i++) {
      const b = probeOf(rig, him.at(aT - i * 0.08, 1.7), GS, T.BIG);
      hx += b.headC.x / 4;
      hy += b.headC.y / 4;
      hz += b.headC.z / 4;
    }
    const hc = new THREE.Vector3(hx, hy, hz);
    const fwd = new THREE.Vector3(hc.x - PB.headC.x, 0, hc.z - PB.headC.z).normalize();
    const lunge = S.pov!.lunge(aT);
    // fix round 1: his shots that reach the lens snap your head back (your gloves ride with it), so his
    // glove lands further from the eye and reads as a glove (cuff and thumb), not a ball filling the frame
    let snap = 0;
    for (const h of T.HITS) {
      if (h.w !== w || !h.pov || h.by !== "a") continue;
      const dt = t - h.t;
      if (dt < -0.2 || dt > 0.6) continue;
      const amt = h.on === "head" ? 0.34 : 0.26;
      const k = dt < 0 ? ss(-0.2, -0.02, dt) : 1 - ss(0.12, 0.6, dt);
      snap = Math.max(snap, amt * k);
    }
    const pos = PB.headC.clone().addScaledVector(fwd, 0.07 + lunge - snap).add(new THREE.Vector3(0, -0.02 + 0.03 * snap, 0));
    const target = new THREE.Vector3(hc.x, hy - 0.08, hc.z);
    target.y += 0.012 * Math.sin(t * 1.4);
    target.x += 0.01 * Math.sin(t * 1.1 + 0.6);
    cam = { pos, target, fov: 60 };
    // bone ids are re-probed below; restore the last probe to him for effects
    bones.a = probeOf(rig, outs.a!, GS, T.BIG);
    guard = S.pov!.at(aT);
  } else {
    const focus = (f: Focus, ts: number): [number, number] => {
      if (Array.isArray(f)) return f;
      const yo = S.p ? S.p.at(A(ts)).pos : [0, 0];
      const ot = S.a ?? S.e;
      const op = ot ? ot.at(A(ts)).pos : yo;
      if (f === "H") return yo as [number, number];
      if (f === "O") return op as [number, number];
      return [(yo[0] + op[0]) / 2, (yo[1] + op[1]) / 2];
    };
    cam = camAt(SHOTS[w] ?? [], t, focus, undefined, 0.8);
  }
  if (!cover) cam = applyShake(cam, w, t, pov);
  const P = projector(cam);
  const camD = pov ? 3 : cam.pos.distanceTo(cam.target);

  /* ---- the light */
  let lamps = 1;
  let level = 1.0;
  let spot = 1.15;
  let rim = 1.0;
  let warm = 0;
  if (isRing) {
    level = 0.6;
    spot = 1.7;
    rim = 1.5;
  }
  if (w === "A" || w === "Aq" || w === "L") {
    level = 0.48;
    spot = 2.0;
    rim = 1.8;
  } else if (w === "C" || w === "J") {
    lamps = 0.75;
    level = 0.75;
    spot = 1.1;
    rim = 0.4;
  } else if (w === "D" || w === "K1b") {
    level = 0.85;
    spot = 1.35;
    rim = 1.3;
  } else if (w === "F" || w === "K1" || w === "I2b" || w === "H") {
    level = 1.05;
    spot = 1.2;
    rim = 0.6;
    warm = 1;
  } else if (w === "G") {
    // the turn: on «بس هون القصة...» the house goes, one lamp is left over him
    const k = ss(T.DG.dark - 0.04, T.DG.dark + 0.35, t);
    level = 0.6 - 0.42 * k;
    spot = 1.7 + 0.9 * k;
    rim = 1.5 + 0.8 * k;
  } else if (w === "G2") {
    lamps = 0.35;
    level = 0.6;
    spot = 1.6;
    rim = 1.2;
  } else if (w === "E") {
    level = 0.7;
    spot = 1.5;
    rim = 1.0;
  } else if (w === "KP") {
    level = 0.55 + 0.2 * ss(T.DKP.out - 0.1, T.DKP.out + 0.2, t);
    spot = 1.8;
    rim = 1.6;
  }
  let slowK = 0;
  for (const [s0, e0, r0] of S.W.segs) if (r0 < 0.5) slowK = Math.max(slowK, win(t, s0 - 0.05, s0 + 0.2, e0 - 0.15, e0 + 0.1));
  level -= 0.15 * slowK;
  spot += 0.35 * slowK;

  /* ---- the men */
  const draws: Draw[] = [];
  (Object.keys(outs) as T.Who[]).forEach((k) => {
    if (k === "p" && pov) return;
    draws.push({ key: k, out: outs[k]!, look: lookOf(w, k), size: sizeOf(w, k) });
  });
  const front = (b: Bones, hand: "L" | "R", s = 1) => (hand === "L" ? b.gloveL : b.gloveR).clone().addScaledVector(hand === "L" ? b.dirL : b.dirR, GLOVE_LEN * s);
  const faceTo = (b: Bones, from: THREE.Vector3, s = 1) => {
    const u = new THREE.Vector3(from.x - b.headC.x, 0, from.z - b.headC.z).normalize();
    const p = b.headC.clone().addScaledVector(u, HEAD_R * s);
    p.y = Math.min(b.headC.y + 0.04, Math.max(b.headC.y - 0.07, from.y));
    return p;
  };

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];

  /* ---- every punch: the flash, sweat, a trail on the heavy right */
  let hitFlash = 0;
  let redFlash = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w) return;
    const dtR = t - h.t;
    const dtA = aT - A(h.t);
    const kk = Math.min(clamp01(1 - Math.abs(dtA) / 0.12), clamp01(1 - Math.abs(dtR) / 0.16));
    // inside the guard
    if (h.pov && guard) {
      if (h.by === "a") {
        const ab = bones.a!;
        const g = front(ab, h.hand, T.BIG.s);
        if (h.on === "head") {
          // through the open hands, to the lens
          // fix round 1: half the wash it had, so his glove keeps its shading and the caption its contrast
          hitFlash = Math.max(hitFlash, 0.5 * clamp01(1 - Math.abs(dtR) / 0.1));
          redFlash = Math.max(redFlash, 0.5 * clamp01(1 - Math.max(0, dtR) / 0.45) * (dtR > -0.02 ? 1 : 0));
        } else if (kk > 0.01) {
          const mine = h.hand === "L" ? guard.R : guard.L;
          const at = gloveFront(cam, mine).lerp(g, 0.5);
          fx.push(<Glow key={`pg${i}`} p={v3(at)} size={0.16 * kk} color="#F4F0E8" alpha={0.75 * kk} />);
          hitFlash = Math.max(hitFlash, 0.45 * clamp01(1 - Math.abs(dtR) / 0.07));
        }
      } else if (kk > 0.01 && h.on !== "air") {
        const ab = bones.a!;
        const mine = h.hand === "L" ? guard.L : guard.R;
        const gf = gloveFront(cam, mine);
        const at = h.on === "head" ? faceTo(ab, gf, T.BIG.s) : ab.gloveL.clone().lerp(ab.gloveR, 0.5);
        fx.push(<Glow key={`py${i}`} p={v3(at)} size={(h.on === "head" ? 0.42 : 0.26) * kk} color={h.on === "head" ? "#FFFFFF" : "#E4E3DE"} alpha={0.85 * kk} />);
        if (h.on === "head") {
          const dir = new THREE.Vector3().subVectors(ab.headC, cam.pos).setY(0).normalize();
          fx.push(<Sweat key={`psw${i}`} p={ab.headC} dir={dir} dt={dtA} seed={i + 1} n={18} />);
        }
      }
      return;
    }
    const by = bones[h.by];
    const to = bones[h.to];
    if (!by) return;
    const sBy = sizeOf(w, h.by).s;
    const sTo = sizeOf(w, h.to).s;
    // a red trail on the better man's right, so the punishment is seen travelling
    if (h.by === "a" && h.hand === "R" && h.on === "head" && dtA > -0.22 && dtA < 0.12) {
      const man = S.a!;
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j < 10; j++) {
        const ta = aT - j * 0.02;
        if (ta < A(h.t) - 0.22) break;
        const b = j === 0 ? by : probeOf(rig, man.at(ta, 1.7), GS, T.BIG);
        pts.push(front(b, "R", sBy));
      }
      const moved = pts.length > 1 ? pts[0].distanceTo(pts[pts.length - 1]) : 0;
      if (moved > 0.08) fx.push(<Trail key={`tr${i}`} pts={pts} color="#E3132D" alpha={0.75 * clamp01(1 - Math.max(0, dtA) / 0.12) * clamp01(moved / 0.25)} r={0.017} />);
    }
    if ((h.on === "head" || h.on === "glove") && h.mag >= 0.12 && !h.still) hitFlash = Math.max(hitFlash, 0.6 * clamp01(1 - Math.abs(dtR) / 0.07) * Math.min(1, h.mag / 0.25));
    if (h.on === "air" || kk <= 0.01) return;
    const g = front(by, h.hand, sBy);
    let at: THREE.Vector3 | null = null;
    if (h.on === "head" && to) at = faceTo(to, g, sTo);
    else if (h.on === "glove" || h.on === "body") at = g;
    if (!at) return;
    if (h.on === "glove") fx.push(<Glow key={`g${i}`} p={v3(at)} size={(0.3 + 1.4 * Math.max(0.05, h.mag)) * kk} color="#E4E3DE" alpha={0.65 * kk} />);
    else if (h.still) fx.push(<Glow key={`s${i}`} p={v3(at)} size={0.32 * kk} color="#E4E3DE" alpha={0.75 * kk} />);
    else {
      fx.push(<Glow key={`im${i}`} p={v3(at)} size={0.6 * kk * Math.min(1.25, h.mag * 5)} alpha={kk * 0.8} />);
      fx.push(<Glow key={`im2${i}`} p={v3(at)} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
    }
    if (h.on === "head" && h.mag >= 0.1 && to && !h.still) {
      const dir = new THREE.Vector3().subVectors(to.headC, by.chest).setY(0).normalize();
      fx.push(<Sweat key={`sw${i}`} p={to.headC} dir={dir} dt={dtA} seed={i + 1} n={Math.round(60 * h.mag) + 6} />);
    }
  });

  /* ---- C, J · the two camps on the floor; J's two arrows, each struck */
  if (w === "C" || w === "J") {
    const a = w === "C" ? ss(T.spans("C")[0] + 0.05, K.camps + 0.3, t) : 1;
    const b = w === "C" ? ss(T.DC.lightB, T.DC.lightB + 0.3, t) : win(t, T.DJ.arrowB[0], T.DJ.arrowB[0] + 0.3, T.DJ.arrowE[0] - 0.2, T.DJ.arrowE[0]);
    const e = w === "J" ? ss(T.DJ.arrowE[0], T.DJ.arrowE[0] + 0.3, t) : 0;
    floor.push(<CampFloor key="camps" a={a} b={b} e={e} />);
    if (w === "J") {
      const ab = win(t, T.DJ.arrowB[0] - 0.05, T.DJ.arrowB[0] + 0.2, T.DJ.out - 0.3, T.DJ.out);
      floor.push(<StruckArrow key="ab" a={[0.45, -0.25]} b={[0.45, T.CB[1] + 0.45]} alpha={ab} reveal={ss(T.DJ.arrowB[0], T.DJ.arrowB[0] + 0.4, t)} strike={ss(T.DJ.arrowB[1], T.DJ.arrowB[1] + 0.25, t)} />);
      const ae = win(t, T.DJ.arrowE[0] - 0.05, T.DJ.arrowE[0] + 0.2, T.DJ.out - 0.3, T.DJ.out);
      floor.push(<StruckArrow key="ae" a={[0.45, 0.25]} b={[0.45, T.CE[1] - 0.45]} alpha={ae} reveal={ss(T.DJ.arrowE[0], T.DJ.arrowE[0] + 0.4, t)} strike={ss(T.DJ.arrowE[1], T.DJ.arrowE[1] + 0.25, t)} />);
    }
  }

  /* ---- F · try, mistake, try: three arcs round you */
  if (w === "F" && S.p) {
    const c = S.p.at(A(T.DF.arcs[0][0])).pos;
    const end = T.spans("F")[1];
    const TH = (2 * Math.PI) / 3;
    T.DF.arcs.forEach(([t0, t1], i) => {
      const a = win(t, t0 - 0.05, t0 + 0.1, end - 0.3, end);
      floor.push(<TurnArc key={`arc${i}`} x={c[0]} z={c[1]} r={0.72} a0={-Math.PI / 2 + i * TH + 0.08} a1={-Math.PI / 2 + (i + 1) * TH - 0.08} reveal={ss(t0, t1, t)} alpha={a} color={i === 1 ? "#E3132D" : "#E4E3DE"} />);
    });
  }

  /* ---- H · the lit empty spot where the better man is not */
  if (w === "H") floor.push(<EmptySpot key="empty" x={T.EMPTY[0]} z={T.EMPTY[1]} r={0.5} alpha={ss(K.theBetter, K.theBetter + 0.6, t)} pulse={clamp01(1 - Math.abs(t - K.gym - 0.15) / 0.35)} />);

  /* ---- D, K1b · the open chin, and his eyes on it */
  if ((w === "D" || w === "K1b") && bones.p && bones.a) {
    const D = w === "D" ? T.DD : T.DK1b;
    const pb = bones.p;
    const ab = bones.a;
    const u = new THREE.Vector3(ab.headC.x - pb.headC.x, 0, ab.headC.z - pb.headC.z).normalize();
    const chin = P(pb.headC.clone().addScaledVector(u, 0.07).add(new THREE.Vector3(0, -0.09, 0)));
    const eye = P(ab.headC.clone().addScaledVector(u, -0.09).add(new THREE.Vector3(0, 0.0, 0)));
    const ring = win(t, D.ring[0], D.ring[0] + 0.15, D.ring[1] - 0.15, D.ring[1]);
    const line = win(t, D.line[0], D.line[0] + 0.3, D.line[1] - 0.1, D.line[1]);
    labels.push(<ChinMark key="chin" chin={chin} eye={eye} ring={ring} line={line} />);
  }

  const focusPt: [number, number] = (() => {
    if (pov && outs.a) return outs.a.pos;
    const ps = (Object.values(outs) as ActorOut[]).map((o) => o.pos);
    if (!ps.length) return [0, 0];
    return [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  })();
  const vignette = Math.max(isRing ? 0.3 : 0.1, 0.45 * slowK, w === "G" ? 0.55 * ss(T.DG.dark, T.DG.dark + 0.4, t) : 0, w === "G2" ? 0.35 : 0, pov ? 0.35 : 0);
  const capLow = cam.pos.y > 3.4 && !isMap ? 140 : 0;
  const timer = w === "G2" ? timerAt(t) : null;
  // the rim: a red light from behind whoever faces the lens
  const back = cam.target.clone().sub(cam.pos).setY(0).normalize();
  const rimPos = cam.target.clone().addScaledVector(back, 4.5).add(new THREE.Vector3(0, 2.6, 0));
  const key = new THREE.Vector3(cam.pos.x, cam.pos.y + 1.2, cam.pos.z);

  const nodes = (
    <>
      <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 14 : 6), camD + (isMap ? 70 : 22)]} />
      <CameraRig cam={cam} />
      <Preload tex={[map, logo]} />
      <Lights level={level} spot={spot} red={-0.69} target={focusPt} />
      <directionalLight position={v3(key)} intensity={(pov ? 0.75 : 0.5) * level + 0.15} color={warm ? "#F3E2C8" : "#EDE7DC"} />
      {!isMap ? <directionalLight position={v3(rimPos)} intensity={rim * 1.6} color="#E3132D" /> : null}
      {isMap ? (
        <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
      ) : isRing ? (
        <>
          <GymFloor />
          <RopeRing cam={cam.pos} look={cam.target} logo={logo} />
          <PaleCanvas R={2.6} />
          <Truss level={Math.max(0.25, level)} />
          <Bags t={t} alpha={1} />
          {floor}
        </>
      ) : (
        <>
          <GymRoom t={t} lamps={lamps} timer={timer} />
          {floor}
        </>
      )}
      {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.05 * level + (w === "G" ? 0.25 : 0.08)} r={2.2} /> : null}
      {!isMap ? <Dust t={t} center={focusPt} n={120 + Math.round(80 * slowK)} /> : null}
      {draws.map((d) => (
        <React.Fragment key={d.key}>
          <group position={[0, 0.012, 0]}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62 * d.size.s} a={0.45} />
          </group>
          <Fighter rig={rig} out={d.out} look={d.look} scale={d.size.s} wide={d.size.wide} />
        </React.Fragment>
      ))}
      {guard ? <PovArms cam={cam} pose={guard} mark={S.mark.at(aT)} /> : null}
      {fx}
    </>
  );
  void other;
  return { cam, nodes, labels, hitFlash, redFlash, vignette, isMap, capLow, pov };
};

const GL = { antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 };

export const SparrGuardScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const w = T.worldOf(t);
  const B = build(assets, w, t, cover);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.04, far: 240, position: [0, 1, 6] }} gl={GL}>
        {B.nodes}
      </ThreeCanvas>

      {B.isMap ? <AbsoluteFill style={{ background: C.ia(0.62) }} /> : null}
      {B.vignette > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 30%, rgba(0,0,0,${B.vignette}) 85%)` }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          {B.labels}
          <HookTitle t={t} />
          <Tracker t={t} />
          <WeekStrip t={t} />
          <Chip t={t} tIn={T.DE.year} tOut={T.DE.yearOut} big={ar(2012)} text="" top={300} />
          <ProofCards t={t} wilder={T.DE.wilder} klitschko={T.DE.klitschko} champ={T.DE.champ} move={T.DE.champMove} out={T.DE.out} />
          <PhoneScene t={t} />
          {t < U.endIn ? <Captions t={t} low={t > U.phone.in - 0.1 && t < U.phone.out + 0.2 ? Math.max(B.capLow, 120) : B.capLow} plate={B.pov} /> : null}
          <SendCard t={t} />
          <WordmarkHit t={t} at={U.sparr} hold={0.4} />
          <EndCard t={t} />
        </>
      )}
      <Grain />
      {!cover && B.redFlash > 0.01 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(227,19,45,${0.1 * B.redFlash}) 20%, rgba(120,0,10,${0.4 * B.redFlash}) 90%)` }} /> : null}
      {!cover && B.hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: B.hitFlash * 0.25 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrGuardReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrGuardScene t={frame / T.FPS} />;
};

/** the cover: frame 0's face-off, his jab on your gloves */
export const SparrGuardCover: React.FC = () => <SparrGuardScene t={T.COVER_T} cover />;

export { K, U };
