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
import type { Rig } from "../SparrFiveReel/fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Truss } from "../SparrFiveReel/env";
import { Fighter, LOOKS, bonesOf, type Look } from "../SparrProAmReel/fighter";
import type { PressActor } from "../SparrPressReel/actor";
import { Mark } from "../SparrPressReel/props";
import { Bag } from "../SparrBagReel/props";
import { FloorPulse, Sweat, Trail } from "../SparrFeintReel/props";
import { GroundRope, TierRing, ropePath, type TierState } from "./props";
import { COVER_D, SHOTS, craneCam } from "./shots";
import * as T from "./timeline";
import { K } from "./timeline";
import { AppWalk, Captions, CoverExtras, CountChip, EndCard, FinalCard, HookTitle, JoinChip, Tag, Tracker, WordmarkHit, ar } from "./ui";

/**
 * «شريكك بالسبارينغ بطّل ييجي؟» — a convert reel in the Read reel's shape: the fighter's problem for
 * 20 s, Sparr named at 21 s and shown in three numbered steps on real screens, the empty map in its
 * allowed words, the send to the same four, one session they all join. No music.
 * THE DEVICE: the ring's ropes are your partners (see timeline.ts).
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("rope assets"));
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
type V2 = [number, number];
type V3 = [number, number, number];
const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];

const Preload: React.FC<{ tex: THREE.Texture[] }> = ({ tex }) => {
  const gl = useThree((s) => s.gl);
  const [done] = useState(() => ({ v: false }));
  if (!done.v) {
    tex.forEach((x) => gl.initTexture(x));
    done.v = true;
  }
  return null;
};

const CameraRig: React.FC<{ cam: Cam; aspect: number }> = ({ cam, aspect }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(cam.target);
  camera.fov = cam.fov;
  camera.aspect = aspect;
  camera.near = 0.05;
  camera.far = 240;
  camera.updateProjectionMatrix();
  return null;
};

const projector = (cam: Cam, w: number, h: number) => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.05, 240);
  c.position.copy(cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(cam.target);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return (x: number, y: number, z: number): V2 => {
    const v = new THREE.Vector3(x, y, z).project(c);
    return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
  };
};

/* --------------------------------------------------------- transitions -- */

const whipAt = (t: number) => {
  for (const b of T.WHIPS) {
    const d = t - b;
    if (Math.abs(d) < 0.16) {
      const k = 1 - Math.abs(d) / 0.16;
      return { ang: (d < 0 ? 1 : -1) * k * k * 0.5, blur: k * k * 20 };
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
const applyShake = (cam: Cam, men: PressActor[], extra: [number, number][], t: number): Cam => {
  let sx = 0;
  let sy = 0;
  const knock = (t0: number, mag: number, seed: number) => {
    const dt = t - t0;
    if (mag < 0.1 || dt < 0 || dt > 0.5) return;
    const amp = mag * 0.24 * Math.exp(-dt / 0.11);
    sx += Math.sin(dt * 88 + seed * 1.7) * amp;
    sy += Math.cos(dt * 71 + seed * 2.3) * amp * 0.6;
  };
  men.forEach((m, mi) => m.pushes.forEach((p, i) => knock(p.t, p.mag, i + mi)));
  extra.forEach(([t0, mag], i) => knock(t0, mag, i + 9));
  if (!sx && !sy) return cam;
  const dir = cam.target.clone().sub(cam.pos).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  if (right.lengthSq() < 0.5) right.set(1, 0, 0);
  const off = right.multiplyScalar(sx).add(new THREE.Vector3(0, sy, 0));
  return { ...cam, pos: cam.pos.clone().add(off), target: cam.target.clone().add(off) };
};

/* ---------------------------------------------------------------- looks -- */

const HERO: Look = { ...LOOKS.proHero, gloveScale: 1.16 };
/** the partner who stopped coming */
const HIM: Look = { ...LOOKS.proRival, body: "#5E6168", joint: "#25262A", gloveScale: 1.16 };
/** the four from the bags: four different men */
const FOUR: Look[] = [
  { body: "#3A3D42", joint: "#17181A", glove: "#E4E3DE", gloss: 0.5, gloveScale: 1.16 },
  { body: "#8B8E93", joint: "#2A2B2E", glove: "#17181A", gloss: 0.6, gloveScale: 1.16 },
  { body: "#6B6E74", joint: "#222326", glove: "#E4E3DE", gloss: 0.55, gloveScale: 1.16, trim: "#E4E3DE" },
  { body: "#4C4F55", joint: "#1A1B1E", glove: "#2E3034", gloss: 0.5, gloveScale: 1.16 },
];
/** men you have never met, in the city */
const NEW: Look = { body: "#8B8E93", joint: "#2A2B2E", glove: "#17181A", gloss: 0.6, gloveScale: 1.16 };

/* ----------------------------------------------------------------- pane -- */

type Draw = { key: string; who: PressActor; ph: number; look: Look; hero?: boolean };

const Pane: React.FC<{ t: number; id: T.WorldId; assets: Assets; cover: boolean }> = ({ t, id, assets, cover }) => {
  const { rig, map, logo } = assets;
  const W = 1080;
  const H = 1920;
  const world = T.WORLDS[id];
  const isMap = world.kind === "map";
  const men = T.menOf(world, t);

  /* ---- who is drawn, in which look */
  const draws: Draw[] = [];
  const add = (who: PressActor, look: Look, key: string, ph: number, hero = false) => draws.push({ who, look, key, ph, hero });
  if (id === "A") {
    add(world.p, HERO, "p", 0.3, true);
    add(world.a as PressActor, HIM, "a", 1.7);
  } else if (id === "B" || id === "C" || id === "D" || id === "F") add(world.p, HERO, "p", 0.3, true);
  else if (id === "E") {
    add(world.p, HERO, "p", 0.3, true);
    add(world.a as PressActor, FOUR[1], "a", 1.7);
    T.E_WAIT.forEach((m, i) => add(m, FOUR[[0, 2, 3][i]], `w${i}`, 0.9 * i));
  } else if (id === "H") T.H_MEN.forEach((m, i) => add(m, i === 0 ? HERO : FOUR[i - 1], `h${i}`, 0.8 * i, i === 0));
  else if (id === "I") {
    add(T.I_YOU, HERO, "p", 0.3, true);
    T.I_MEN.forEach((m, i) => add(m, FOUR[i], `i${i}`, 0.7 * i));
  } else if (id === "J") {
    add(world.p, HERO, "p", 0.3, true);
    if (t < T.T_.TJ2) add(world.a as PressActor, FOUR[0], "a", 1.7);
    T.J_PAIR.forEach((m, i) => add(m, FOUR[i + 1], `q${i}`, 0.6 + i));
    add(T.J_WAIT, FOUR[3], "w", 2.9);
  } else if (id === "K") {
    T.K_RING.forEach((m, i) => add(m, i === 0 ? HERO : FOUR[i - 1], `k${i}`, 0.5 * i, i === 0));
    T.K_BAGMEN.forEach((m, i) => add(m, i % 2 ? NEW : FOUR[(i + 1) % 4], `b${i}`, 0.6 * i));
  } else if (id === "L") {
    add(world.p, HERO, "p", 0.3, true);
    add(world.a as PressActor, FOUR[0], "a", 1.7);
    T.L_REST.forEach((m, i) => add(m, FOUR[i + 1], `l${i}`, 0.6 + i));
  }
  if (id === "F")
    T.CITY.forEach((c, i) => {
      if (t >= c.at) add(T.CITY_MEN[i], NEW, `y${i}`, 0.9 * i);
    });

  const outs = draws.map((d) => d.who.at(t, d.ph));
  const sp = outs[0];

  /* ---- camera */
  const focus = (f: Focus, ts: number): V2 => {
    if (Array.isArray(f)) return f;
    return world.p.at(ts).pos as V2;
  };
  const whip = cover ? { ang: 0, blur: 0 } : whipAt(t);
  let cam = id === "F" ? craneCam(t) : camAt(cover && id === "D" ? COVER_D : SHOTS[id]!, t, focus, undefined, 0.8);
  cam = applyWhip(cam, whip.ang);
  const ropeShakes: [number, number][] = T.ROPE_EVENTS()
    .filter((e) => e.w === id && e.to > 0.5)
    .map((e) => [e.t, 0.13] as [number, number]);
  if (!cover) cam = applyShake(cam, men, ropeShakes, t);
  const P = projector(cam, W, H);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the room */
  let level = 0.62;
  let spot = 1.5;
  let red = 0.42;
  let haze = 1;
  let warm = 0;
  let vignette = 0.25;
  if (id === "B") {
    level = 0.72;
    spot = 1.1;
    red = 0.25;
  } else if (id === "C") {
    const dim = ss(K.gone2, K.gone2 + 0.8, t);
    level = 0.58 - 0.16 * dim;
    spot = 1.4 + 0.3 * dim;
    red = 0.3 - 0.15 * dim;
    haze = 1.2 + 0.8 * dim;
    vignette = 0.3 + 0.1 * dim;
  } else if (id === "D") {
    // THE TURN: the house goes down to one cone
    const k = ss(T.T_.TD, T.T_.TD + 0.7, t);
    level = 0.42 - 0.2 * k;
    spot = 1.7 + 0.6 * k;
    red = 0.15 - 0.1 * k;
    haze = 2 + 1.4 * k;
    vignette = 0.42;
  } else if (id === "E") {
    // a pro's camp: the brightest room in the reel, a warm key from the other side
    level = 0.95;
    spot = 1.5;
    red = 0.18;
    warm = 0.85;
    haze = 1.6;
    vignette = 0.14;
  } else if (id === "F") {
    level = 0.5;
    red = 0.25;
    vignette = 0.3;
  } else if (id === "H") {
    level = 0.78;
    spot = 1.0;
    red = 0.3;
    warm = 0.3;
  } else if (id === "I") {
    level = 0.68;
    spot = 1.3;
    red = 0.22;
    warm = 0.3;
  } else if (id === "J" || id === "L") {
    // tomorrow: morning light from the other side
    level = 0.88;
    spot = 1.35;
    red = 0.3;
    warm = 1.0;
    haze = 1.3;
    vignette = 0.16;
  } else if (id === "K") {
    const on = ss(T.DK.lights, T.DK.lights + 0.4, t);
    level = 0.7 + 0.3 * on;
    spot = 1.2 + 0.3 * on;
    red = 0.25;
    warm = 0.5 + 0.5 * on;
    haze = 1 + 0.6 * on;
    vignette = 0.18;
  }
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;
  if (cam.pos.y > 6) red = Math.min(red, 0);
  let hitFlash = 0;
  for (const m of men)
    for (const p of m.pushes) {
      if (p.mag < 0.12) continue;
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - p.t) / 0.07) * Math.min(1, p.mag / 0.2));
    }
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const focusPt: V2 = id === "B" ? [T.BAGB[0] + 0.4, T.BAGB[1]] : id === "H" ? [T.ROW_X + 0.4, 0.6] : (sp.pos as V2);

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const headOf = (i: number) => bonesOf(rig, outs[i]).head.clone();
  const headPx = (v: THREE.Vector3, dy = 0.5) => P(v.x, v.y + dy, v.z);

  /* ---- every landed blow: flash on the head, sweat, the canvas under a heavy one; trails on fast gloves */
  draws.forEach((d, di) => {
    const out = outs[di];
    const hasBlow = d.who.pushes.some((p) => Math.abs(t - p.t) < 0.6);
    const fast = out.extL > 0.04 || out.extR > 0.04;
    if (!hasBlow && !(fast && !cover)) return;
    const b = bonesOf(rig, out);
    const hd = new THREE.Vector3(b.head.x, b.head.y + 0.07, b.head.z);
    d.who.pushes.forEach((p, i) => {
      const age = t - p.t;
      const kk = clamp01(1 - Math.abs(age) / 0.12);
      if (kk > 0.01 && p.mag > 0) {
        if (p.mag < 0.05) fx.push(<Glow key={`t${d.key}${i}`} p={v3(hd)} size={0.3 * kk} color="#E4E3DE" alpha={0.7 * kk} />);
        else {
          fx.push(<Glow key={`im${d.key}${i}`} p={v3(hd)} size={0.75 * kk * Math.min(1.5, p.mag * 7)} alpha={kk * 0.9} />);
          fx.push(<Glow key={`im2${d.key}${i}`} p={v3(hd)} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
        }
      }
      if (p.mag >= 0.06 && age >= 0 && age < 0.6) fx.push(<Sweat key={`sw${d.key}${i}`} p={v3(hd)} dir={[p.dx, p.dz]} age={age} mag={p.mag} seed={i * 7 + di * 3} />);
      if (p.mag >= 0.12 && age >= 0 && age < 0.6) floor.push(<FloorPulse key={`fp${d.key}${i}`} x={out.pos[0]} z={out.pos[1]} age={age} color={p.mag >= 0.14 ? "#C21026" : "#E9E6DD"} />);
    });
    if (fast && !cover && camD < 12) {
      const past = [0.022, 0.044, 0.066].map((dd) => bonesOf(rig, d.who.at(t - dd, d.ph)));
      const col = d.hero ? HERO.glove : "#E4E3DE";
      if (out.extL > 0.04) fx.push(<Trail key={`trL${d.key}`} pts={[b.gloveL, ...past.map((x) => x.gloveL)]} color={col} />);
      if (out.extR > 0.04) fx.push(<Trail key={`trR${d.key}`} pts={[b.gloveR, ...past.map((x) => x.gloveR)]} color={col} />);
    }
  });

  /* ---- the ropes */
  let ring: React.ReactNode = null;
  if (!isMap && id !== "B" && id !== "H") {
    const rs = T.ropeState(id, t);
    const s: TierState = { ...rs, red: [0, 0, 0, 0], ghost: [0, 0, 0, 0], wob: [0, 1, 2, 3].map((k) => T.ropeWobble(id, t, k)) };
    if (id === "D") {
      const g = ss(T.DD.ghosts[0], T.DD.ghosts[1], t);
      s.ghost = [g, g, g, 0];
      s.red = [0, 0, 0, ss(T.DD.red, T.DD.red + 0.25, t)];
    }
    ring = <TierRing cam={cam.pos} look={cam.target} s={s} logo={logo} level={level} />;
    // D: «غير واحد» — a «١» on the one rope, where it lies on the far side
    if (id === "D") {
      const pts = ropePath([2.6, -2.6], [-2.6, -2.6], T.TIERS[3], 0, 0, [0, -1]);
      const m = pts[8];
      const [x, y] = P(m.x, m.y + 0.35, m.z);
      labels.push(<Tag key="one" x={x} y={y} text="١" a={win(t, T.DD.one, T.DD.one + 0.15, T.T_.TE - 0.1, T.T_.TE)} red size={84} />);
    }
  } else if (id === "B" || id === "H") {
    // the ring stands behind: one rope (B), all down (H)
    const rs = T.ropeState(id, t);
    ring = <TierRing cam={cam.pos} look={cam.target} s={{ ...rs }} logo={logo} level={level} />;
  }

  /* ---- where he used to stand */
  if (id === "C" || id === "D") floor.push(<Mark key="his" x={T.HIS_SPOT[0]} z={T.HIS_SPOT[1]} a={id === "C" ? ss(T.DC.mark, T.DC.mark + 0.3, t) * 0.9 : 0.9} />);
  if (id === "J") floor.push(<Mark key="gone" x={-0.55} z={0.1} a={win(t, T.DJ.mark[0], T.DJ.mark[0] + 0.12, T.DJ.mark[1] - 0.4, T.DJ.mark[1])} />);

  /* ---- bags with somebody on them */
  const bags: React.ReactNode[] = [];
  const dust = (key: string, x: number, y: number, z: number, hits: [number, number][]) => {
    for (const [t0, amp] of hits) {
      const age = t - t0;
      if (age < 0 || age > 0.4) continue;
      const k = 1 - age / 0.4;
      fx.push(<Glow key={`${key}${t0}`} p={[x, y + 0.1 * age, z]} size={0.35 + Math.abs(amp) * 6 * age} color="#E9E2D6" alpha={0.32 * k * Math.min(1, Math.abs(amp) * 18)} />);
    }
  };
  if (id === "B") {
    const ang = T.swingOf(T.B_HITS, t);
    bags.push(<Bag key="bb" x={T.BAGB[0]} z={T.BAGB[1]} angle={ang} jolt={T.joltOf(T.B_HITS, t)} t={t} />);
    bags.push(<BlobShadow key="bbs" x={T.BAGB[0] - Math.sin(ang) * 1.6} z={T.BAGB[1]} r={0.45} a={0.45} />);
    dust("bd", T.BAGB[0] + 0.18, 1.35, T.BAGB[1], T.B_HITS);
    [[-5.3, -1.7], [-4.9, -4.4], [-5.6, 3.9]].forEach(([x, z], i) => bags.push(<Bag key={`bx${i}`} x={x} z={z} angle={0.02 * Math.sin(t * 1.3 + i * 2)} />));
  }
  if (id === "F")
    T.CITY.forEach((c, i) => {
      const on = ss(c.at - 0.3, c.at + 0.3, t);
      if (on < 0.01) return;
      bags.push(<Bag key={`cb${i}`} x={c.x - 0.43} z={c.z} angle={T.swingOf(T.CITY_HITS[i], t)} jolt={T.joltOf(T.CITY_HITS[i], t)} t={t} />);
    });
  if (id === "H")
    T.ROW_Z.forEach((z, i) => {
      const ang = T.swingOf(T.H_HITS[i], t);
      bags.push(<Bag key={`hb${i}`} x={T.ROW_X} z={z} angle={ang} jolt={T.joltOf(T.H_HITS[i], t)} t={t} />);
      bags.push(<BlobShadow key={`hbs${i}`} x={T.ROW_X - Math.sin(ang) * 1.6} z={z} r={0.42} a={0.4} />);
      dust(`hd${i}`, T.ROW_X + 0.18, 1.35, z, T.H_HITS[i]);
    });
  if (id === "K")
    T.K_BAGS.forEach(([x, z], i) => {
      const ang = T.swingOf(T.K_HITS[i], t);
      bags.push(
        <group key={`kb${i}`} position={[x, 0, z]} rotation={[0, Math.PI / 2, 0]}>
          <Bag x={0} z={0} angle={ang} jolt={T.joltOf(T.K_HITS[i], t)} t={t} />
        </group>,
      );
    });

  /* ---- E · the partners: a chip counts with the ropes */
  /* ---- H · the four, numbered, and the send flying to each */
  if (id === "H") {
    const heads = T.H_MEN.map((_, i) => headOf(i));
    heads.slice(1).forEach((h, i) => {
      const at = T.DH.nums[i];
      const [x, y] = headPx(h, [0.42, 0.42, 0.5, 0.95][i]);
      labels.push(<Tag key={`n${i}`} x={x} y={y} text={ar(i + 1)} a={win(t, at, at + 0.16, T.DH.numsOut, T.DH.numsOut + 0.2)} solid size={50} />);
    });
    const [sx, sy] = headPx(heads[0], 0.1);
    heads.slice(1).forEach((h, i) => {
      const t0 = T.DH.send + i * 0.12;
      const t1 = T.DH.land[i];
      const k = clamp01((t - t0) / (t1 - t0));
      const a = ss(t0, t0 + 0.08, t) * (1 - ss(t1 - 0.04, t1 + 0.04, t));
      const [tx, ty] = headPx(h, 0.1);
      if (a > 0.01) {
        const e = k * k * (3 - 2 * k);
        const x = sx + (tx - sx) * e;
        const y = sy + (ty - sy) * e - Math.sin(e * Math.PI) * 120;
        const ang = (Math.atan2(ty - sy - Math.cos(e * Math.PI) * 120 * 2.2, tx - sx) * 180) / Math.PI;
        labels.push(
          <React.Fragment key={`pl${i}`}>
            <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920}>
              <line x1={sx} y1={sy} x2={x} y2={y} stroke={C.red} strokeWidth={4} strokeDasharray="10 9" opacity={0.6 * a} strokeLinecap="round" />
            </svg>
            <svg width={56} height={56} viewBox="0 0 24 24" style={{ position: "absolute", left: x - 28, top: y - 28, opacity: a, transform: `rotate(${ang + 45}deg)` }}>
              <path d="M22 2 L2 10.5 L10 13 L13 21 Z" fill={C.red} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
            </svg>
          </React.Fragment>,
        );
      }
      const pk = clamp01((t - t1) / 0.6);
      if (pk > 0 && pk < 1) labels.push(<div key={`pp${i}`} style={{ position: "absolute", left: tx - 50, top: ty - 50, width: 100, height: 100, borderRadius: 99, border: `5px solid ${C.red}`, transform: `scale(${0.3 + pk * 1.4})`, opacity: 1 - pk }} />);
    });
  }

  /* ---- F · the city under the ring: men alone on their bags, and the ropes that do not reach them */
  let mapMix = 0;
  let reveal = 0;
  let ping = 0;
  let pingA = 0;
  if (id === "F") {
    const D = T.DF;
    mapMix = ss(D.reveal[0], D.reveal[0] + 0.8, t);
    reveal = 44 * ss(D.reveal[0], D.reveal[1], t);
    const joined = ss(D.connect, D.connect + 0.25, t);
    // your own ring, its one rope on the canvas, fading into the street map
    floor.push(<Pool key="ph" x={0} z={0} a={0.5} r={2.0} />);
    T.CITY.forEach((c, i) => {
      const on = ss(c.at, c.at + 0.5, t);
      floor.push(<Pool key={`pc${i}`} x={c.x} z={c.z} a={0.6 * on} r={1.7} color={joined > 0.5 ? "#C21026" : "#E9E2D6"} />);
      const stop = D.lineTo;
      const k = stop * ss(D.lines[0] + i * 0.08, D.lines[1], t) + (1 - stop) * joined;
      const to: V2 = [c.x + 0.43 + 0.9, c.z + 0.55];
      floor.push(<GroundRope key={`gr${i}`} a={[0.2, -0.3]} b={to} reveal={k} tight={joined} color={joined > 0.5 ? "#C21026" : "#D9D7D0"} seed={i * 1.7} alpha={on} />);
      if (i < 3) {
        const u = stop + 0.06;
        const [qx, qy] = P(0.2 + (to[0] - 0.2) * u, 0.05, -0.3 + (to[1] + 0.3) * u);
        labels.push(<Tag key={`q${i}`} x={qx} y={qy} text="؟" a={win(t, D.q + i * 0.08, D.q + i * 0.08 + 0.16, D.connect - 0.05, D.connect + 0.05)} red size={64} />);
      }
    });
    ping = (t - D.connect) * 11;
    pingA = t >= D.connect ? clamp01(1 - (t - D.connect) / 1.3) : 0;
  }

  /* ---- I · a light pool where the session is */
  if (id === "I") floor.push(<Pool key="ip" x={0} z={0} a={0.22 + 0.06 * T.DI.joins.filter((x) => t >= x).length} r={2.1} />);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "hidden", backgroundColor: C.ink }}>
      <ThreeCanvas
        width={W}
        height={H}
        shadows
        camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        style={{ filter: whip.blur > 0.3 ? `blur(${whip.blur}px)` : undefined }}
      >
        <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 16 : 6), camD + (isMap ? 80 : 24)]} />
        <CameraRig cam={cam} aspect={W / H} />
        <Preload tex={[map, logo]} />
        <Lights level={level} spot={spot} red={red} target={focusPt} />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.5 * level + 0.15} color="#EDE7DC" />
        {warm > 0 ? <directionalLight position={[4.2, 4.8, 3.2]} intensity={1.1 * warm} color="#F6DDB8" /> : null}
        {isMap ? (
          <>
            <MapFloor mapW={15} map={map} focus={[0, 0]} ring={1 - 0.6 * mapMix} grid={0.7} reveal={reveal} mapMix={mapMix} ping={ping} pingA={pingA} fadeFar={150} />
            {T.CITY.map((c, i) => (
              <pointLight key={i} position={[c.x + 0.3, 2.6, c.z + 1.2]} intensity={14 * ss(c.at, c.at + 0.5, t)} distance={6} decay={2} color="#F2E9DC" />
            ))}
            {floor}
          </>
        ) : (
          <>
            <GymFloor />
            {ring}
            {floor}
          </>
        )}
        {trussOn ? <Truss level={level} haze={haze} /> : null}
        {!isMap && id !== "B" && id !== "H" && id !== "K" ? <Bags t={t} alpha={1} /> : null}
        {bags}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.07 * level} r={2.4} /> : null}
        <Dust t={t} center={focusPt} n={id === "D" || id === "E" ? 170 : 110} />
        {draws.map((d, i) => {
          if (id === "F" && !d.hero) {
            const c = T.CITY[T.CITY_MEN.indexOf(d.who)];
            const o = ss(c.at, c.at + 0.5, t);
            if (o < 0.99) return <Fighter key={d.key + "g"} rig={rig} out={outs[i]} look={d.look} opacity={o} />;
          }
          return (
            <React.Fragment key={d.key}>
              <BlobShadow x={outs[i].pos[0]} z={outs[i].pos[1]} r={0.62} a={0.55} />
              <Fighter rig={rig} out={outs[i]} look={d.look} />
            </React.Fragment>
          );
        })}
        {fx}
      </ThreeCanvas>

      {vignette > 0 ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${vignette}) 80%)` }} /> : null}
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? null : labels}
      {!cover && hitFlash > 0.01 ? <div style={{ position: "absolute", inset: 0, backgroundColor: C.bone, opacity: hitFlash * 0.27 }} /> : null}
    </div>
  );
};

/* ---------------------------------------------------------------- scene -- */

export const SparrRopeScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  // the 3D frame is not drawn fresh while the app or the end card covers it: it waits on its last frame
  let t3 = t;
  let id = T.worldAt(t);
  if (t >= T.T_.TUI && t < T.T_.TH) {
    t3 = T.T_.TUI - 1 / T.FPS;
    id = "F";
  } else if (t >= T.T_.TUI2 && t < T.T_.TI) {
    t3 = T.T_.TUI2 - 1 / T.FPS;
    id = "H";
  } else if (T.inEnd(t)) {
    t3 = Math.min(t, T.T_.TEND + 0.3);
    id = "K";
  }
  // «ثلاث خطوات»: the city goes down behind the three boxes
  const dim = ss(T.DF.boxes - 0.1, T.DF.boxes + 0.3, t) * (t < T.T_.TUI ? 1 : 0);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Pane t={t3} id={id} assets={assets} cover={cover} />
      {cover ? (
        <>
          <HookTitle t={0} cover />
          <CoverExtras />
        </>
      ) : (
        <>
          {dim > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.ink, opacity: 0.55 * dim }} /> : null}
          <HookTitle t={t} />
          <CountChip t={t} />
          <JoinChip t={t} />
          <AppWalk t={t} />
          <Tracker t={t} />
          <Captions t={t} />
          <WordmarkHit t={t} at={T.DF.connect} out={T.DF.wordOut} />
          <EndCard t={t} />
          <FinalCard t={t} />
        </>
      )}
      {/* the grain's vignette greys a light page: it stays on the dark frames only */}
      {T.inUI(t) && !cover ? null : <Grain />}
    </AbsoluteFill>
  );
};

export const SparrRopeReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrRopeScene t={frame / T.FPS} />;
};

/** the cover: the turn — the ring from above, the one rope red on the canvas */
export const SparrRopeCover: React.FC = () => <SparrRopeScene t={T.COVER_T} cover />;

export { K };
