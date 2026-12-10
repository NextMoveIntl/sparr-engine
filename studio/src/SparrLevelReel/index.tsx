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
import { HeavyBag, RopeRing } from "../SparrPressReel/props";
import { Fighter, type Look } from "../SparrKickReel/fighter";
import { FloorPulse, HeadRing, Sweat, Trail, probeOf, type Bones } from "../SparrKickReel/props";
import { LevelActor } from "./level";
import { LIFT, SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, Chip, CoverTitle, EndCard, HookTitle, LevelRail, PhoneScene, ProofCards, RoundChip, SendCard, WordmarkHit } from "./ui";

/**
 * «راس ولا جسم؟» — a reach reel (knowledge first, Sparr once, late). No music. Two IK fighters; the
 * device is two sights on the other man (the head's arrives late, the ribs' never loses him) and the
 * new thing is the lift (shots.ts): the lens rides up and down the same body as the target changes.
 * Every punch distance is the rig's own (scripts/_level_probe.ts).
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("level assets"));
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

/* --------------------------------------------------------- the lens -- */

/** a blow that is meant knocks the lens: short, decaying, pure in t (closer lens, smaller knock) */
const applyShake = (cam: Cam, w: T.WorldId, t: number, close: number): Cam => {
  let sx = 0;
  let sy = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w || h.mag < 0.1 || (h.on !== "head" && h.on !== "bag" && h.on !== "rib")) return;
    const dt = t - h.t;
    if (dt < 0 || dt > 0.6 * h.slow) return;
    const amp = h.mag * (0.24 - 0.13 * close) * Math.exp(-dt / (0.11 * Math.max(1, h.slow)));
    sx += Math.sin(dt * 88 + i * 1.7) * amp;
    sy += Math.cos(dt * 71 + i * 2.3) * amp * 0.6;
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
/** the red man (the viewer): bone, red gloves */
const HERO: Look = { body: "#D9D7D0", joint: "#2A2B2E", glove: "#B3101F", gloss: 0.7, gloveScale: GS };
/** the other man: a bronze body (the bare torso of frame 0), black gloves */
const OPP: Look = { body: "#8E5F44", joint: "#1E1F22", glove: "#151517", gloss: 0.6, gloveScale: GS };
/** the re-enactment: two figures that are nobody in particular */
const RE_A: Look = { body: "#CFCAC0", joint: "#2A2B2E", glove: "#17181A", gloss: 0.75, gloveScale: GS };
const RE_B: Look = { body: "#5E6168", joint: "#1E1F22", glove: "#2F62B5", gloss: 0.5, gloveScale: GS };
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look };
const v3 = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];

/** the rib point: on the front of his ribs, on his right (liver) side */
const ribOf = (b: Bones, facing: number) => {
  const c = b.hips.clone().lerp(b.chest, 0.55);
  const fwd = new THREE.Vector3(Math.sin(facing), 0, Math.cos(facing));
  const right = new THREE.Vector3(-Math.cos(facing), 0, Math.sin(facing));
  return c.addScaledVector(fwd, 0.13).addScaledVector(right, 0.1);
};
const chestOf = (b: Bones, facing: number) => b.chest.clone().add(new THREE.Vector3(Math.sin(facing) * 0.1, 0.04, Math.cos(facing) * 0.1));

type Sight = { p: THREE.Vector3; a: number; empty: number; r: number; hot: number; grey?: number };

type Built = {
  cam: Cam;
  nodes: React.ReactNode;
  hitFlash: number;
  vignette: number;
  isMap: boolean;
  black: boolean;
  camY: number;
};

const build = (assets: Assets, w: T.WorldId, t: number, cover: boolean): Built => {
  const { rig, map, logo } = assets;
  const S = T.sceneOf(w);
  const hero = S.p;
  const mate = S.a;
  const aT = S.W.at(t);
  const A = (real: number) => S.W.at(real);
  const isMap = w === "P";
  const isBag = w === "KB";
  const close = w === "Z" || w === "Q";
  const black = w === "X";
  const isProof = w === "I";

  const sp = hero ? hero.at(aT, 0.3) : null;
  const sa = mate ? mate.at(aT, 1.7) : null;

  /* ---- camera: the lift */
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
  let cam = camAt(SHOTS[w], t, focus, span, LIFT);
  const camY = cam.target.y;
  if (!cover) cam = applyShake(cam, w, t, close || cam.pos.distanceTo(cam.target) < 3 ? 1 : 0);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the room */
  let level = 0.9;
  let spot = 1.1;
  let red = -0.1;
  if (close) {
    // one hard key high on the left, the red rim on his right, the gym dark behind
    level = 0.55;
    spot = 1.5;
    red = 0.55;
  } else if (w === "A" || w === "B") {
    level = 0.95;
    spot = 1.1;
    red = -0.2;
  } else if (w === "C") {
    // the turn: on «والأهم؟» the house goes down to one lamp and the red rim comes up
    const k = ss(T.DC.turn - 0.04, T.DC.turn + 0.3, t) * (1 - 0.6 * ss(T.DC.sendIn - 0.2, T.DC.sendIn + 0.3, t));
    level = 0.95 - 0.45 * k;
    spot = 1.1 + 0.8 * k;
    red = -0.2 + 0.75 * k;
  } else if (w === "D") {
    level = 0.75;
    spot = 1.4;
    red = 0.15 + 0.5 * ss(K.whon - 0.3, K.whon + 0.2, t);
  } else if (w === "E") {
    level = 0.45;
    spot = 1.8;
    red = 0.6;
  } else if (w === "F") {
    // round two: colder, harder
    const k = ss(K.jawla, K.jawla + 0.5, t);
    level = 0.6 - 0.1 * k;
    spot = 1.5 + 0.3 * k;
    red = 0.45 - 0.35 * k;
  } else if (w === "G" || w === "J" || w === "L") {
    level = 0.85;
    spot = 1.2;
    red = 0.0;
  } else if (w === "H") {
    level = 0.3;
    spot = 1.2;
    red = 0.35;
  } else if (isProof) {
    level = 0.4;
    spot = 1.9;
    red = 0.3 + 0.4 * ss(T.DI.land - 0.1, T.DI.land + 0.1, t);
  } else if (isBag) {
    level = 0.8;
    spot = 1.0;
    red = 0.1;
  }
  let slowK = 0;
  for (const [s0, e0, r0] of S.W.segs) if (r0 < 0.5) slowK = Math.max(slowK, win(t, s0 - 0.05, s0 + 0.25, e0 - 0.2, e0 + 0.1));
  level -= 0.12 * slowK;
  spot += 0.3 * slowK;
  if (cam.pos.y > 4) red = Math.min(red, -0.3);
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  // the rim lamp sits behind -x: looking toward it from the red man's side glares, keep it in check
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;

  /* ---- the men */
  const draws: Draw[] = [];
  if (sp) draws.push({ key: "p", out: sp, look: isProof ? RE_A : HERO });
  if (sa) draws.push({ key: "a", out: sa, look: isProof ? RE_B : OPP });
  const PB = sp ? probeOf(rig, sp, GS) : null;
  const AB = sa ? probeOf(rig, sa, GS) : null;
  const front = (b: Bones, hand: "L" | "R") => (hand === "L" ? b.gloveL : b.gloveR).clone().addScaledVector(hand === "L" ? b.dirL : b.dirR, GLOVE_LEN);
  const faceTo = (b: Bones, from: THREE.Vector3) => {
    const u = new THREE.Vector3(from.x - b.headC.x, 0, from.z - b.headC.z).normalize();
    const p = b.headC.clone().addScaledVector(u, HEAD_R);
    p.y = Math.min(b.headC.y + 0.04, Math.max(b.headC.y - 0.07, from.y));
    return p;
  };

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];

  /* ---- every punch in the list: the trail of a hook, sparks, sweat, the flash */
  let hitFlash = 0;
  let heavy = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w) return;
    const dtR = t - h.t;
    const aL = A(h.t);
    const dtA = aT - aL;
    const byA = h.by === "p" ? hero : mate;
    const by = h.by === "p" ? PB : AB;
    const to = h.by === "p" ? AB : PB;
    if (!by || !byA) return;
    // a hook leaves a red line where the glove went (the device's colour: it found its target)
    if (h.kind === "hook" && dtA > -0.26 * h.slow && dtA < 0.12 && !cover) {
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j < 10; j++) {
        const ta = aT - j * 0.022 * h.slow;
        if (ta < aL - 0.26 * h.slow) break;
        const b = j === 0 ? by : probeOf(rig, (byA as LevelActor).at(ta, h.by === "p" ? 0.3 : 1.7), GS);
        pts.push(front(b, h.hand));
      }
      const moved = pts.length > 1 ? pts[0].distanceTo(pts[pts.length - 1]) : 0;
      if (moved > 0.08) fx.push(<Trail key={`tr${i}`} pts={pts} color="#E3132D" alpha={0.85 * clamp01(1 - Math.max(0, dtA) / 0.12) * clamp01(moved / 0.25)} r={0.016} />);
    }
    if ((h.on === "head" || h.on === "rib") && h.mag >= 0.12) {
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(dtR) / (0.07 * Math.max(1, h.slow))) * Math.min(1, h.mag / 0.2) * (h.on === "rib" ? 0.7 : 1));
      if (h.mag >= 0.18 && dtR >= 0) heavy = Math.max(heavy, clamp01(1 - dtR / 1.1));
    }
    const kk = Math.min(clamp01(1 - Math.abs(dtA) / 0.12), clamp01(1 - Math.abs(dtR) / (0.16 * Math.max(1, 1 / S.W.rate(h.t)))));
    if (h.on === "air" || (kk <= 0.01 && (dtA < 0 || dtA > 0.7))) return;
    const g = front(by, h.hand);
    let at: THREE.Vector3 | null = null;
    if (h.on === "head" && to) at = faceTo(to, g);
    else if (h.on === "glove" || h.on === "bag" || h.on === "rib") at = h.on === "rib" && to && byA ? ribOf(to, (h.by === "p" ? sa : sp)!.facing) : g;
    else if (h.on === "parry" && to) at = to.gloveR.clone().lerp(g, 0.5);
    if (!at) return;
    if (kk > 0.01) {
      if (h.on === "glove" || h.on === "parry") {
        fx.push(<Glow key={`g${i}`} p={v3(at)} size={(0.3 + 1.6 * Math.max(0.05, h.mag)) * kk} color="#E4E3DE" alpha={0.8 * kk} />);
      } else {
        fx.push(<Glow key={`im${i}`} p={v3(at)} size={0.6 * kk * Math.min(1.25, h.mag * 6)} alpha={kk * 0.8} />);
        fx.push(<Glow key={`im2${i}`} p={v3(at)} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
      }
    }
    const dir = new THREE.Vector3(h.by === "p" ? -1 : 1, 0, 0);
    if (h.on === "head" && h.mag >= 0.09 && to) fx.push(<Sweat key={`sw${i}`} p={to.headC} dir={dir} dt={dtA} seed={i + 1} n={Math.round(60 * h.mag) + 6} />);
    if (h.on === "rib" && to) fx.push(<Sweat key={`sb${i}`} p={at.clone().add(new THREE.Vector3(0, 0.05, 0))} dir={new THREE.Vector3(-0.7, 0.1, 0.7)} dt={dtA} seed={i + 5} n={18} speed={0.7} />);
    if (h.on === "bag") fx.push(<Sweat key={`bd${i}`} p={g} dir={new THREE.Vector3(-0.6, 0, 0)} dt={dtA} seed={i + 3} n={9} color="#A39C8F" speed={0.45} />);
  });
  red += 0.5 * heavy * (1 - 0.7 * glare);

  /* ---- the two sights: the head's arrives late, the ribs' never loses him */
  const sights: Sight[] = [];
  if (mate && AB && sa && !cover) {
    const lagged = (lag: number) => probeOf(rig, mate.at(A(t - lag), 1.7), GS).headC;
    const head = (a: number, o: { lag?: number; r?: number; hot?: number } = {}) => {
      if (a <= 0.01) return;
      const p = lagged(o.lag ?? 0.22);
      const off = p.distanceTo(AB.headC);
      sights.push({ p, a, empty: ss(0.07, 0.13, off), r: o.r ?? 0.19, hot: o.hot ?? 0 });
    };
    const ribP = ribOf(AB, sa.facing);
    const ribs = (a: number, o: { hot?: number; grey?: number; r?: number } = {}) => {
      if (a <= 0.01) return;
      sights.push({ p: ribP, a, empty: 0, r: o.r ?? 0.14, hot: o.hot ?? 0, grey: o.grey ?? 0 });
    };
    const hitGlow = (on: "head" | "rib") => {
      let g = 0;
      for (const h of T.HITS) if (h.w === w && h.on === on && h.by === "p") g = Math.max(g, clamp01(1 - Math.abs(t - h.t) / 0.35));
      return g;
    };
    const [w0, w1] = T.spans(w);
    if (w === "Z") {
      // the ring on his jaw on «راس», sliding down his body to the ribs on «جسم»
      const k = ss(T.DZ.slide0, T.DZ.slide1, t);
      const p = AB.headC.clone().add(new THREE.Vector3(0.06, -0.06, 0.04)).lerp(ribP, k);
      sights.push({ p, a: 1, empty: 0, r: 0.17 - 0.03 * k, hot: hitGlow("rib") });
    } else if (w === "A") {
      head(ss(w0 + 0.2, w0 + 0.5, t), { r: 0.21 });
      ribs(ss(T.DA.ring2, T.DA.ring2 + 0.3, t), { hot: win(t, K.lu3ba - 0.1, K.lu3ba + 0.1, K.lahal + 0.3, K.lahal + 0.6) });
    } else if (w === "B") {
      // «صغير»: it closes to the size of a head
      const r = 0.3 - 0.11 * ss(K.sagheer, K.sagheer + 0.5, t);
      head(1, { r, lag: 0.24 });
    } else if (w === "C") {
      head(1 - ss(K.dloo3 - 0.3, K.dloo3, t), { lag: 0.24 });
      ribs(ss(K.jism3, K.jism3 + 0.3, t), { hot: Math.max(hitGlow("rib"), win(t, K.ma, K.ma + 0.2, K.yowatti + 0.3, K.yowatti + 0.6)) });
    } else if (w === "D") {
      // the shot lands and nothing happens: the ring goes grey and empties on «عالفاضي»
      const grey = ss(K.alfadi - 0.1, K.alfadi + 0.4, t);
      ribs((1 - 0.65 * grey) * (1 - ss(K.btirja3 - 0.2, K.btirja3, t)), { hot: hitGlow("rib"), grey });
      head(ss(K.btirja3 - 0.1, K.btirja3 + 0.2, t), { lag: 0.2 });
    } else if (w === "E") {
      ribs(1, { hot: hitGlow("rib") });
    } else if (w === "F") {
      ribs(win(t, K.ko3o - 0.2, K.ko3o, K.whon2 - 0.1, K.whon2 + 0.1), { grey: ss(T.DF.elbow, T.DF.elbow + 0.5, t) });
      // «وهون الراس بِنفتح»: nothing by it, and it glows
      head(ss(K.whon2 - 0.05, K.whon2 + 0.2, t), { lag: 0.12, hot: win(t, K.ras4 - 0.1, K.ras4 + 0.1, w1, w1 + 1) });
    } else if (w === "G") {
      head(1 - ss(K.birfa3 + 0.3, K.birfa3 + 0.5, t) + ss(K.wraso - 0.3, K.wraso, t), { lag: 0.15, hot: ss(K.wraso, K.wraso + 0.2, t) * (1 - ss(K.whek + 0.3, K.whek + 0.6, t)) + hitGlow("head") });
      ribs(win(t, K.birfa3 + 0.3, K.birfa3 + 0.5, K.wraso - 0.3, K.wraso) + ss(K.whek, K.whek + 0.3, t) * 0.9, { hot: Math.max(win(t, K.wdloo3o - 0.1, K.wdloo3o + 0.1, K.binazzel, K.binazzel + 0.2), hitGlow("rib")) });
    } else if (w === "I") {
      // «هوبكنز ترك الراس»: the head's sight goes; under the ribs a new one settles on the liver
      head(win(t, w0 + 0.4, w0 + 0.7, K.tarak, K.ras5 + 0.2), { lag: 0.2 });
      const k = ss(K.ta7t2 - 0.1, K.dloo3_2 + 0.2, t);
      if (k > 0.01) sights.push({ p: ribP, a: k, empty: 0, r: 0.14 * (1 + 0.8 * (1 - k)), hot: hitGlow("rib") + win(t, K.kabed - 0.1, K.kabed + 0.1, w1, w1 + 1) * 0.5 });
    } else if (w === "J") {
      head(1, { lag: 0.15, hot: hitGlow("head") });
      ribs(1, { hot: hitGlow("rib") });
    } else if (w === "L") {
      head(1, { lag: 0.24 });
    } else if (w === "Q") {
      // the answer: from the ribs, up to the jaw he has just left open
      const k = ss(T.DQ.up0, T.DQ.up1, t);
      const p = ribP.clone().lerp(AB.headC.clone().add(new THREE.Vector3(0.06, -0.06, 0.04)), k);
      sights.push({ p, a: 1 - ss(U.endIn, U.endIn + 0.3, t), empty: 0, r: 0.14 + 0.03 * k, hot: Math.max(hitGlow("rib"), k) });
    }
  }
  // down at the feet the sights step aside (they are about the head and the ribs)
  const atFeet = ss(0.75, 0.55, camY);
  for (const [i, s0] of sights.entries()) {
    const s = { ...s0, a: s0.a * (1 - atFeet) };
    const grey = s.grey ?? 0;
    if (s.a <= 0.01) continue;
    fx.push(<HeadRing key={`sight${i}`} p={s.p} a={s.a * (1 - 0.4 * grey)} empty={Math.max(s.empty, grey > 0.5 ? 1 : 0)} r={s.r} cam={cam.pos} />);
    if (s.hot > 0.01) fx.push(<Glow key={`sg${i}`} p={v3(s.p)} size={(s.r * 3.4) * (1 + 0.08 * Math.sin(t * 14))} alpha={0.55 * clamp01(s.hot) * s.a} />);
  }

  /* ---- E, F · where it went: a red pulse into him, climbing from the ribs to the chest */
  if ((w === "E" || w === "F") && AB && sa && !cover) {
    const rib0 = ribOf(AB, sa.facing);
    const ch = chestOf(AB, sa.facing);
    const t0 = T.DE.hit;
    const t1 = K.nafaso + 0.1;
    const k = ss(t0, t1, t);
    const a = w === "E" ? ss(t0, t0 + 0.2, t) : 1 - ss(K.jawla - 0.2, K.jawla + 0.3, t);
    if (k > 0.001 && a > 0.01) {
      // three beads up the inside of the body and a ring of pressure round where it arrives
      for (let j = 0; j < 3; j++) {
        const kj = clamp01(k - j * 0.08);
        const p = rib0.clone().lerp(ch, kj);
        fx.push(<Glow key={`pu${j}`} p={v3(p)} size={(0.42 - 0.08 * j) * (1 + 0.15 * Math.sin(t * 9 + j))} alpha={a * (1 - 0.2 * j)} />);
        if (j === 0) fx.push(<Glow key="puw" p={v3(p)} size={0.12} color="#FFFFFF" alpha={a * 0.9} />);
      }
      const arrive = ss(K.nafaso - 0.2, K.nafaso + 0.2, t);
      if (arrive > 0.01) fx.push(<Glow key="lung" p={v3(ch)} size={0.55 + 0.12 * Math.sin(t * 6)} alpha={0.6 * arrive * a} />);
    }
  }

  /* ---- F · «يتنفّس من تمّه»: a breath mist off his jaw on every breath out (twice the round-one rate) */
  if (w === "F" && AB && sa && !cover) {
    const a = win(t, K.btsir - 0.3, K.btsir, K.rijleh - 0.3, K.rijleh);
    if (a > 0.01) {
      const fwd = new THREE.Vector3(Math.sin(sa.facing), 0, Math.cos(sa.facing));
      const side = new THREE.Vector3(-Math.cos(sa.facing), 0, Math.sin(sa.facing));
      const mouth = AB.headC.clone().addScaledVector(fwd, 0.16).add(new THREE.Vector3(0, -0.08, 0));
      const per = 1 / 0.95;
      const n0 = Math.floor((t - K.btsir + 0.3) / per);
      for (let n = n0 - 1; n <= n0; n++) {
        const start = K.btsir - 0.3 + n * per;
        const age = t - start;
        if (age < 0 || age > 0.9) continue;
        for (let j = 0; j < 12; j++) {
          const r1 = Math.sin(j * 12.9898 + n * 4.1) * 0.5;
          const r2 = Math.sin(j * 78.233 + n * 2.7) * 0.5;
          const q = mouth
            .clone()
            .addScaledVector(fwd, 0.12 + (0.5 + 0.12 * r1) * age)
            .addScaledVector(side, r2 * 0.22 * age)
            .add(new THREE.Vector3(0, (0.03 + 0.05 * r1) * age, 0));
          const sz = 0.16 + 0.45 * age + 0.04 * (j % 3);
          const rise = Math.min(1, age / 0.25);
          fx.push(<Glow key={`mist${n}_${j}`} p={v3(q)} size={sz} color="#9FAAB4" alpha={a * 0.07 * (1 - age / 0.9) * rise} />);
        }
      }
    }
  }

  /* ---- F · «رِجليه أبطأ بخطوة»: where the red man's feet land, and where his land half a second later */
  if (w === "F" && sp && sa && !cover) {
    const u1 = (t - (T.DF.step + 0.3)) / 0.6;
    floor.push(<FloorPulse key="st1" x={sp.footL[0]} z={sp.footL[1]} k={u1} r={0.45} color="#E4E3DE" />);
    floor.push(<FloorPulse key="st1b" x={sp.footL[0]} z={sp.footL[1]} k={u1 * 1.6} r={0.3} color="#E4E3DE" />);
    const u2 = (t - (T.DF.late + 0.3)) / 0.6;
    floor.push(<FloorPulse key="st2" x={sa.footL[0]} z={sa.footL[1]} k={u2} r={0.45} color="#E3132D" />);
    floor.push(<FloorPulse key="st2b" x={sa.footL[0]} z={sa.footL[1]} k={u2 * 1.6} r={0.3} color="#E3132D" />);
  }

  const focusPt: [number, number] = sp && sa ? [(sp.pos[0] + sa.pos[0]) / 2, (sp.pos[1] + sa.pos[1]) / 2] : sp ? sp.pos : [0.1, 0];
  const ovK = ss(2.6, 5.0, cam.pos.y);
  const trussOn = cam.pos.y < 4.9 && !isMap && !close;
  const vignette = Math.max(close ? 0.42 : 0, isProof ? 0.4 : 0, w === "E" ? 0.5 : 0, 0.45 * slowK, w === "C" ? 0.42 * ss(T.DC.turn, T.DC.turn + 0.4, t) * (1 - ss(T.DC.sendIn - 0.3, T.DC.sendIn + 0.3, t)) : 0, w === "H" ? 0.55 : 0);

  const nodes = black ? null : (
    <>
      <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 14 : close ? 2.5 : 5), camD + (isMap ? 70 : close ? 12 : 20)]} />
      <CameraRig cam={cam} />
      <Preload tex={[map, logo]} />
      <Lights level={level} spot={spot} red={red} target={focusPt} />
      <directionalLight position={[cam.pos.x - 1.2, cam.pos.y + 1.4, cam.pos.z + 0.4]} intensity={0.5 * level + 0.15} color="#EDE7DC" />
      {isMap ? (
        <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
      ) : (
        <>
          <GymFloor />
          <RopeRing cam={cam.pos} look={cam.target} logo={logo} open={isBag || close ? 1 : 0} />
          {floor}
        </>
      )}
      {trussOn ? <Truss level={level} /> : null}
      {!isMap ? <Bags t={t} alpha={1} /> : null}
      {isBag ? <HeavyBag x={T.BAG[0]} z={T.BAG[1]} angle={T.bagAngle(t)} /> : null}
      {isBag ? <BlobShadow x={T.BAG[0]} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
      {!isMap ? <Pool x={focusPt[0]} z={focusPt[1] + 0.3 * ovK} a={0.06 * level + 0.35 * ovK} r={2.4 - 0.3 * ovK} /> : null}
      {!isMap ? <Dust t={t} center={focusPt} n={110 + Math.round(80 * slowK) + (close ? 60 : 0)} /> : null}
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
  return { cam, nodes, hitFlash, vignette, isMap, black, camY };
};

const GL = { antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 };

export const SparrLevelScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const w = cover ? "Z" : T.worldOf(t);
  const B = build(assets, w, t, cover);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {B.nodes ? (
        <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }} gl={GL}>
          {B.nodes}
        </ThreeCanvas>
      ) : null}
      {B.isMap ? <AbsoluteFill style={{ background: C.ia(0.62) }} /> : null}
      {B.vignette > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${B.vignette}) 80%)` }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.88)} 0%, ${C.ia(0.72)} 24%, ${C.ia(0.45)} 34%, transparent 48%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          <HookTitle t={t} />
          {w !== "H" && w !== "X" ? <LevelRail t={t} y={B.camY} /> : null}
          <RoundChip t={t} tIn={U.round1} tOut={U.roundOut} n={1} flipAt={U.round2} to={2} />
          <RoundChip t={t} tIn={U.round9} tOut={T.T_.TJ - 0.05} n={9} />
          <SendCard t={t} />
          <ProofCards t={t} />
          <PhoneScene t={t} />
          {t >= U.hook.out && t < U.endIn && !(t >= U.sparr - 0.02 && t < U.sparr + 0.6) && !(t >= U.mark2 - 0.02 && t < U.mark2Out + 0.1) ? <Captions t={t} /> : null}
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

export const SparrLevelReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrLevelScene t={frame / T.FPS} />;
};

/** the cover: frame 0's hook on the ribs */
export const SparrLevelCover: React.FC = () => <SparrLevelScene t={T.COVER_T} cover />;

export { K, U, Chip };
