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
import { Fighter, bonesOf, type Look } from "../SparrProAmReel/fighter";
import type { PressActor } from "../SparrPressReel/actor";
import { FloorArrow, Mark, RopeRing } from "../SparrPressReel/props";
import { Bag } from "../SparrBagReel/props";
import { Bands, FloorLine, ReachArc, Spans } from "./props";
import { PSHOTS, SHOTS, paneCam } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, Chips, Clock, CoverExtras, Dist, EndCard, HookSeam, NameCard, Ok, PhoneScene, Plate, RoundStrip, Seam, Tag, Tracker, WordmarkHit } from "./ui";

/**
 * «قريب ولا بعيد؟» — an audience reel (knowledge first, Sparr once, late). No music.
 * The device is the range drawn on the canvas (three bands round the man you face); the new thing
 * is the lens inside the guard: far and wide for the outside man, between the forearms and behind
 * your own gloves for the inside man.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("range assets"));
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
type V2 = [number, number];

const Preload: React.FC<{ tex: THREE.Texture[] }> = ({ tex }) => {
  const gl = useThree((s) => s.gl);
  const [done] = useState(() => ({ v: false }));
  if (!done.v) {
    tex.forEach((x) => gl.initTexture(x));
    done.v = true;
  }
  return null;
};

const CameraRig: React.FC<{ cam: Cam; aspect: number; near?: number }> = ({ cam, aspect, near = 0.05 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(cam.target);
  camera.fov = cam.fov;
  camera.aspect = aspect;
  camera.near = near;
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
    if (Math.abs(d) < 0.18) {
      const k = 1 - Math.abs(d) / 0.18;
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
const applyShake = (cam: Cam, men: PressActor[], extra: [number, number][], t: number, scale: number): Cam => {
  let sx = 0;
  let sy = 0;
  const knock = (t0: number, mag: number, seed: number) => {
    const dt = t - t0;
    if (mag < 0.08 || dt < 0 || dt > 0.5) return;
    const amp = mag * 0.24 * scale * Math.exp(-dt / 0.11);
    sx += Math.sin(dt * 88 + seed * 1.7) * amp;
    sy += Math.cos(dt * 71 + seed * 2.3) * amp * 0.6;
  };
  men.forEach((m, mi) => m.pushes.forEach((p, i) => knock(p.t, p.mag, i + mi)));
  extra.forEach(([t0, mag], i) => knock(t0, mag + 0.05, i));
  if (!sx && !sy) return cam;
  const dir = cam.target.clone().sub(cam.pos).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  if (right.lengthSq() < 0.5) right.set(1, 0, 0);
  const off = right.multiplyScalar(sx).add(new THREE.Vector3(0, sy, 0));
  return { ...cam, pos: cam.pos.clone().add(off), target: cam.target.clone().add(off) };
};

/* ---------------------------------------------------------------- looks -- */

/** the outside man: long, bone, red gloves. The inside man: short, dark, red gloves. You: steel, bone gloves. */
const LOOK: Record<T.Who, Look> = {
  out: { body: "#D9D7D0", joint: "#2A2B2E", glove: "#B3101F", gloss: 0.7, gloveScale: 1.06 },
  in: { body: "#34373C", joint: "#151618", glove: "#B3101F", gloss: 0.6, gloveScale: 1.1 },
  you: { body: "#7D838C", joint: "#24262A", glove: "#E4E3DE", gloss: 0.45, gloveScale: 1.06 },
  opp: { body: "#26282C", joint: "#121314", glove: "#E4E3DE", gloss: 0.5, gloveScale: 1.06 },
};

/** a straight rule between two points of the frame, with a tick at each end */
const Rule: React.FC<{ a: V2; b: V2; alpha: number; red?: boolean }> = ({ a, b, alpha, red = false }) => {
  if (alpha <= 0.01) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const col = red ? C.red : C.bone;
  return (
    <div style={{ position: "absolute", left: a[0], top: a[1], width: len, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: "0 0", opacity: alpha }}>
      <div style={{ position: "absolute", left: 0, top: -3, width: len, height: 6, background: col }} />
      <div style={{ position: "absolute", left: -3, top: -20, width: 6, height: 40, background: col }} />
      <div style={{ position: "absolute", left: len - 3, top: -20, width: 6, height: 40, background: col }} />
    </div>
  );
};

/* ----------------------------------------------------------------- pane -- */

type Mode = "full" | "top" | "bot";
type Draw = { key: string; out: ActorOut; look: Look; scale: number; opacity?: number };

/** the lens behind your own gloves: at your eyes, looking at his chest */
const povCam = (you: PressActor, him: PressActor, t: number, rig: Rig, sy: number, so: number): Cam => {
  const yo = you.at(t, 0.3);
  const ho = him.at(t, 1.7);
  const yb = bonesOf(rig, yo, { scale: sy });
  const hb = bonesOf(rig, ho, { scale: so });
  const f = new THREE.Vector3(Math.sin(yo.facing), 0, Math.cos(yo.facing));
  const side = new THREE.Vector3(-f.z, 0, f.x); // toward the profile lens
  // just behind and over your right shoulder, your own gloves in the bottom of the lens
  const pos = yb.head.clone().addScaledVector(f, -0.62).addScaledVector(side, 0.5);
  pos.y += 0.24;
  const target = hb.head.clone().lerp(hb.chest, 0.3).addScaledVector(side, -0.12);
  const sw = 0.008;
  pos.x += Math.sin(t * 2.1) * sw;
  pos.y += Math.sin(t * 1.7 + 1) * sw;
  return { pos, target, fov: 52 };
};

const Pane: React.FC<{ t: number; id: T.WorldId; top: number; height: number; mode: Mode; assets: Assets; cover: boolean; seg: T.Seg }> = ({ t, id, top, height, mode, assets, cover, seg }) => {
  const { rig, map, logo } = assets;
  const W = 1080;
  const H = height;
  const world = T.WORLDS[id];
  const you = world.y;
  const him = world.o;
  const men = T.menOf(world);
  const isMap = world.kind === "map";
  const isBag = world.kind === "bag";
  const full = mode === "full";
  const maxY = full ? 1380 : H - 60;
  const sy = T.SCALE[world.wy];
  const so = T.SCALE[world.wo];
  const pov = !!seg.pov;

  const sp = you ? you.at(t, 0.3) : null;
  const sa = him ? him.at(t, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): V2 => {
    if (Array.isArray(f)) return f;
    const hp = you ? you.at(ts).pos : him ? him.at(ts).pos : ([0, 0] as V2);
    const op = him ? him.at(ts).pos : hp;
    if (f === "H") return hp as V2;
    if (f === "O") return op as V2;
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const whip = cover ? { ang: 0, blur: 0 } : whipAt(t);
  let cam: Cam;
  if (pov && you && him) cam = povCam(you, him, t, rig, sy, so);
  else if (full) {
    // only this segment's shots: a hard cut never drifts toward the next picture
    const all = SHOTS[id]!;
    const mine = all.filter((s) => s.b > seg.a + 1e-3 && s.a < seg.b - 1e-3);
    cam = camAt(mine.length ? mine : all, t, focus, undefined, 0.8);
  } else cam = paneCam(PSHOTS[id]!, t, focus, W / H);
  cam = applyWhip(cam, whip.ang);
  if (!cover) cam = applyShake(cam, men, world.shakes, t, pov ? 0.45 : full ? 1 : 0.7);
  const P = projector(cam, W, H);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the light. The outside world is a lit gym; at the turn the house goes down: one hard
   * light from the truss, a red rim, haze in the cone. */
  let level = 0.95;
  let spot = 1.15;
  let red = 0.1;
  let vignette = 0.12;
  let haze = 1;
  const inside = id === "B" || id === "BD" || id === "H0" || id === "NI";
  if (inside) {
    level = 0.5;
    spot = 1.95;
    red = 0.55;
    vignette = 0.42;
    haze = 2.6;
  }
  if (id === "B") {
    // the turn itself: from the outside world's light to the inside world's, in half a second
    const k = ss(T.T_.T8, T.T_.T8 + 0.5, t);
    level = 0.95 - 0.45 * k;
    spot = 1.15 + 0.8 * k;
    red = 0.1 + 0.45 * k;
  }
  if (id === "S" || id === "P") {
    level = 0.75;
    spot = 1.5;
    red = 0.32;
    vignette = 0.25;
    haze = 1.6;
  }
  if (id === "M") {
    level = 0.7;
    spot = 1.4;
    red = 0.2;
    vignette = 0.3;
  }
  if (id === "R" || id === "RC") {
    level = 0.55;
    spot = 1.8;
    red = 0.36;
    vignette = 0.38;
    haze = 2.2;
    if (id === "RC") {
      level = 0.42;
      red = 0.2;
    }
  }
  if (id === "X") {
    const k = ss(T.DX.slowJ - 0.2, T.DX.slowJ + 0.2, t);
    level = 0.68 - 0.25 * k;
    spot = 1.5 + 0.5 * k;
    red = 0.3 + 0.4 * k;
    vignette = 0.28 + 0.25 * k;
    haze = 1.6 + k;
  }
  if (id === "J") {
    level = 0.62;
    spot = 1.6;
    red = 0.35;
    vignette = 0.3;
    haze = 2;
  }
  if (id === "YB") {
    level = 0.95;
    spot = 1.0;
    red = -0.2;
    vignette = 0;
  }
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;
  if (cam.pos.y > 6) red = Math.min(red, 0.05);
  let hitFlash = 0;
  let heavy = 0;
  for (const m of men)
    for (const p of m.pushes) {
      if (p.mag < 0.1) continue;
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - p.t) / 0.07) * Math.min(1, p.mag / 0.2));
      if (p.mag >= 0.18 && t >= p.t) heavy = Math.max(heavy, clamp01(1 - (t - p.t) / 1.3));
    }
  for (const [t0, amp] of world.hits) if (amp >= 0.04) hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - t0) / 0.07) * 0.6);
  red += 0.6 * heavy * (1 - 0.7 * glare);
  const trussOn = cam.pos.y < 4.9 && !isMap && !pov;
  const focusPt: V2 = isBag ? [(T.HX + T.BAG[0]) / 2, 0] : sp && sa ? [(sp.pos[0] + sa.pos[0]) / 2, (sp.pos[1] + sa.pos[1]) / 2] : sa ? (sa.pos as V2) : sp ? (sp.pos as V2) : [0, 0];

  /* ---- the men */
  const draws: Draw[] = [];
  if (sp) draws.push({ key: "y", out: sp, look: LOOK[world.wy], scale: sy });
  if (sa) draws.push({ key: "o", out: sa, look: LOOK[world.wo], scale: so });

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const YB_ = sp ? bonesOf(rig, sp, { scale: sy }) : null;
  const YBh = YB_ ? YB_.head.clone() : null;
  const YBc = YB_ ? YB_.chest.clone() : null;
  const YBgL = YB_ ? YB_.gloveL.clone() : null;
  const OB_ = sa ? bonesOf(rig, sa, { scale: so }) : null;
  const OBh = OB_ ? OB_.head.clone() : null;
  const OBc = OB_ ? OB_.chest.clone() : null;
  const OBgL = OB_ ? OB_.gloveL.clone() : null;
  const OBgR = OB_ ? OB_.gloveR.clone() : null;

  /* ---- every landed blow: on the head a flash and sweat; on the body the flash is on the ribs */
  const isBody = (who: "y" | "o", tt: number) => world.body.some(([b, w]) => w === who && Math.abs(b - tt) < 1e-3);
  const hitsOn: [PressActor | null, THREE.Vector3 | null, THREE.Vector3 | null, "y" | "o"][] = [
    [you, YBh, YBc, "y"],
    [him, OBh, OBc, "o"],
  ];
  for (const [a, hd, ch, k] of hitsOn) {
    if (!a || !hd || !ch) continue;
    a.pushes.forEach((p, i) => {
      const kk = clamp01(1 - Math.abs(t - p.t) / 0.12);
      if (p.mag <= 0) return;
      const at = isBody(k, p.t) ? ch.clone().add(new THREE.Vector3(0, -0.12, 0)) : hd;
      if (kk > 0.01) {
        if (p.mag < 0.05) fx.push(<Glow key={`t${k}${i}`} p={[at.x, at.y, at.z]} size={0.3 * kk} color="#E4E3DE" alpha={0.7 * kk} />);
        else {
          fx.push(<Glow key={`im${k}${i}`} p={[at.x, at.y, at.z]} size={0.75 * kk * Math.min(1.5, p.mag * 7)} alpha={kk * 0.9} />);
          fx.push(<Glow key={`im2${k}${i}`} p={[at.x, at.y, at.z]} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
        }
      }
      // sweat: a spray off the head along the blow, for the blows that are meant
      const dt = t - p.t;
      if (p.mag >= 0.09 && dt > 0 && dt < 0.45 && !isBody(k, p.t)) {
        for (let j = 0; j < 9; j++) {
          const r1 = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
          const u = r1 - Math.floor(r1);
          const r2 = Math.sin(i * 39.346 + j * 11.135) * 24634.6345;
          const v = r2 - Math.floor(r2);
          const sp2 = 1.4 + 1.6 * u;
          const px = hd.x + p.dx * sp2 * dt + (v - 0.5) * 0.5 * dt;
          const py = hd.y + 0.05 + (0.9 * v + 0.2) * dt - 4.9 * dt * dt;
          const pz = hd.z + p.dz * sp2 * dt + (u - 0.5) * 0.6 * dt;
          const fa = (1 - dt / 0.45) * 0.85;
          fx.push(<Glow key={`sw${k}${i}_${j}`} p={[px, py, pz]} size={0.035 + 0.03 * u} color="#F2F0EA" alpha={fa} />);
        }
      }
    });
  }
  /* ---- a trail behind a glove that is travelling fast (both men) */
  const trail = (a: PressActor, sc: number, key: string, ph: number) => {
    const o0 = a.at(t, ph);
    if (Math.max(o0.extL, o0.extR) < 0.25) return;
    const hand = o0.extL >= o0.extR ? "gloveL" : "gloveR";
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j < 4; j++) pts.push(bonesOf(rig, a.at(t - j * 0.022, ph), { scale: sc })[hand].clone());
    pts.forEach((q, j) => {
      if (j === 0) return;
      fx.push(<Glow key={`tr${key}${j}`} p={[q.x, q.y, q.z]} size={0.2 - j * 0.035} color={j === 1 ? "#F4F1EA" : "#E3DDD2"} alpha={0.32 - j * 0.08} />);
    });
  };
  if (!pov) {
    if (you) trail(you, sy, "y", 0.3);
    if (him) trail(him, so, "o", 1.7);
  }
  const headPx = (v: THREE.Vector3, dy = 0.5) => P(v.x, v.y + dy, v.z);
  const dimNow = T.DIM[id]?.at(t) ?? 0;

  /* ---- the bands, wherever the canvas is in the picture */
  const bands = T.bandsAt(id, t);
  if (bands && sa && sp && !pov) floor.push(<Bands key="bands" c={sa.pos as V2} to={sp.pos as V2} on={bands} />);

  /* ---- the bag */
  const ang = isBag ? T.bagAngle(world, t) : 0;
  const jolt = isBag ? T.bagJolt(world, t) : 0;
  if (isBag && sp && YB_ && jolt > 0.02) {
    const g = sp.extR > sp.extL ? YB_.gloveR : YB_.gloveL;
    fx.push(<Glow key="bagim" p={[g.x - 0.05, g.y, g.z]} size={0.55 * jolt} color="#E4E3DE" alpha={0.75 * jolt} />);
    fx.push(<Glow key="bagim2" p={[g.x - 0.05, g.y, g.z]} size={0.9 * jolt} alpha={0.35 * jolt} />);
    // dust off the leather
    for (const [t0, amp] of world.hits) {
      const dt = t - t0;
      if (dt < 0 || dt > 0.6 || amp < 0.03) continue;
      for (let j = 0; j < 7; j++) {
        const u = (Math.sin(t0 * 91.7 + j * 17.3) + 1) / 2;
        fx.push(<Glow key={`du${t0}${j}`} p={[T.BAG[0] + 0.22 + dt * (0.3 + 0.5 * u), 1.35 + (u - 0.5) * 0.5 + dt * 0.2, (u - 0.5) * 0.4]} size={0.08 + dt * 0.25} color="#CFC8BB" alpha={(1 - dt / 0.6) * 0.3} />);
      }
    }
  }

  /* ---- H0 / H1 · the hook: which half */
  if (id === "H0") labels.push(<Plate key="pl" text="قريب" a={1 - dimNow} y={250} />);
  if (id === "H1") labels.push(<Plate key="pl" text="بعيد" a={0.4 + 0.6 * (1 - dimNow / 0.55)} y={28} on={dimNow < 0.3} />);

  /* ---- S · «كم شبر»: spans on the canvas between your lead foot and his */
  if (id === "S" && sp && sa) {
    const a = win(t, T.DS.ticksIn, T.DS.ticksIn + 0.3, T.DS.ticksOut, T.DS.ticksOut + 0.2);
    const ay: V2 = [sp.pos[0] + 0.24, sp.pos[1] + 0.12];
    const ao: V2 = [sa.pos[0] - 0.24, sa.pos[1] + 0.12];
    floor.push(<Spans key="spans" a={ay} b={ao} alpha={a} reveal={ss(T.DS.ticksIn, K.span + 0.1, t)} />);
  }

  /* ---- P · two men: a rule between the tops of their heads, and each one's reach on the floor */
  if (id === "P" && sp && sa && YBh && OBh) {
    const a = win(t, T.DP.rule, T.DP.rule + 0.25, T.DP.arcs - 0.1, T.DP.arcs + 0.1);
    const top1 = P(OBh.x, OBh.y + 0.14, OBh.z);
    const top2 = P(YBh.x, YBh.y + 0.13, YBh.z);
    labels.push(<Rule key="h1" a={[top1[0] - 120, top1[1]]} b={[top1[0] + 120, top1[1]]} alpha={a} />);
    labels.push(<Rule key="h2" a={[top2[0] - 120, top2[1]]} b={[top2[0] + 120, top2[1]]} alpha={a} red />);
    labels.push(<Rule key="h3" a={[(top1[0] + top2[0]) / 2, top1[1]]} b={[(top1[0] + top2[0]) / 2, top2[1]]} alpha={a * 0.9} red />);
    const ra = win(t, T.DP.arcs, T.DP.arcs + 0.3, T.DP.out, T.DP.out + 0.15);
    floor.push(<ReachArc key="ro" c={sa.pos as V2} to={sp.pos as V2} r={1.22} alpha={ra} reveal={ss(T.DP.arcs, T.DP.arcs + 0.4, t)} />);
    floor.push(<ReachArc key="ri" c={sp.pos as V2} to={sa.pos as V2} r={0.86} alpha={ra} color="#D0142C" reveal={ss(T.DP.arcs + 0.25, T.DP.arcs + 0.65, t)} />);
  }

  /* ---- M · the third place */
  if (id === "M" && YBh) {
    const [qx, qy] = headPx(YBh, 0.42);
    labels.push(<Tag key="q" x={qx} y={qy} text="؟" a={ss(T.DM.q - 0.1, T.DM.q + 0.15, t)} red size={64} maxY={maxY} />);
  }

  /* ---- A1 · his jab reaches you; yours dies in the air */
  if (id === "A1" && sp && sa && YB_ && OB_) {
    const D = T.DA1;
    // where your jab ended, and the span it was short
    const sa1 = win(t, D.yours, D.yours + 0.08, D.gapOut, D.gapOut + 0.2);
    if (sa1 > 0.01 && YBgL && OBh) {
      const g0 = P(YBgL.x, YBgL.y, YBgL.z);
      const g1 = P(OBh.x, OBh.y - 0.05, OBh.z);
      labels.push(<Rule key="short" a={g0} b={g1} alpha={sa1} red />);
    }
  }

  /* ---- A2 · off the line at an angle; the chips on his body */
  if (id === "A2" && sp && sa && OBh && OB_) {
    const D = T.DA2;
    const aa = win(t, D.step - 0.05, D.step + 0.2, D.arrowOut, D.arrowOut + 0.3);
    floor.push(<Mark key="was" x={D.from[0]} z={D.from[1]} a={aa * 0.8} r={0.22} />);
    floor.push(<FloorArrow key="go" p={[(D.from[0] + D.to[0]) / 2, (D.from[1] + D.to[1]) / 2]} dir={[D.to[0] - D.from[0], D.to[1] - D.from[1]]} size={0.36} alpha={aa} />);
    const C2 = T.DA2c;
    labels.push(<Chips key="chips" t={t} at={C2.chips} items={["طويل", "إيديه طوال", "رجليه خفاف"]} tOut={C2.out} />);
    // the height, beside him
    const ha = win(t, C2.height, C2.height + 0.25, C2.out, C2.out + 0.2);
    if (ha > 0.01) {
      const f = P(sa.pos[0], 0, sa.pos[1]);
      const hd = P(OBh.x, OBh.y + 0.13, OBh.z);
      const x = Math.max(f[0], hd[0]) + 120;
      labels.push(<Rule key="ht" a={[x, f[1]]} b={[x, f[1] + (hd[1] - f[1]) * ss(C2.height, C2.height + 0.4, t)]} alpha={ha} />);
    }
    // the arm, lit along its length
    const aa2 = win(t, C2.arm, C2.arm + 0.15, C2.feet + 0.05, C2.feet + 0.25);
    if (aa2 > 0.01 && OBgL && OBc) {
      for (let j = 0; j <= 6; j++) {
        const q = OBc.clone().lerp(OBgL, j / 6);
        fx.push(<Glow key={`arm${j}`} p={[q.x, q.y, q.z]} size={0.16} color="#F4F1EA" alpha={0.55 * aa2} />);
      }
    }
    // the feet, light: a ring under each
    const fa = win(t, C2.feet, C2.feet + 0.2, C2.out, C2.out + 0.2);
    if (fa > 0.01) {
      floor.push(<Mark key="fl" x={sa.footL[0]} z={sa.footL[1]} a={fa} r={0.13} />);
      floor.push(<Mark key="fr" x={sa.footR[0]} z={sa.footR[1]} a={fa} r={0.13} />);
    }
  }

  /* ---- A3 · he decides the distance: it does not change */
  if (id === "A3" && sp && sa && YBc && OBc) {
    const D = T.DA3;
    const a = win(t, D.lock - 0.1, D.lock + 0.15, D.out, D.out + 0.15);
    const A = P(YBc.x, YBc.y, YBc.z);
    const B2 = P(OBc.x, OBc.y, OBc.z);
    labels.push(<Rule key="r" a={A} b={B2} alpha={a} />);
    labels.push(<Dist key="d" x={(A[0] + B2[0]) / 2} y={(A[1] + B2[1]) / 2 - 70} m={null} a={a} lock maxY={maxY} />);
  }

  /* ---- A4 · the drill: every step left on the canvas */
  if (id === "A4") {
    const D = T.DA4;
    D.steps.forEach((p, i) => {
      if (i === D.steps.length - 1) return;
      const n = D.steps[i + 1];
      const at = D.stepAt[i + 1];
      const a = ss(at - 0.3, at, t);
      floor.push(<Mark key={`st${i}`} x={p[0]} z={p[1]} a={a * 0.85} r={0.17} />);
      floor.push(<FloorArrow key={`sa${i}`} p={[(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]} dir={[n[0] - p[0], n[1] - p[1]]} size={0.26} color="#E4E3DE" alpha={a * 0.8} />);
    });
    labels.push(<Clock key="clk" t={t} tIn={D.clockIn} from={D.clockFrom} to={D.clockTo} tOut={D.clockOut} label="جولة كاملة" />);
  }

  /* ---- B · the inside man */
  if (id === "B" && sp && sa && OBh) {
    const D = T.DB;
    labels.push(<Chips key="chips" t={t} at={D.chips} items={["أقصر", "رقبته قويّة", "بتحمّل الضرب"]} tOut={D.chipsOut} />);
    // «رقبته قويّة»: the neck, lit
    const na = win(t, K.strong - 0.05, K.strong + 0.2, K.takes - 0.1, K.takes + 0.1);
    if (na > 0.01 && OBc) {
      const q = OBh.clone().lerp(OBc, 0.4);
      fx.push(<Glow key="neck" p={[q.x, q.y, q.z]} size={0.32} color="#F4F1EA" alpha={0.5 * na} />);
    }
    // «أقصر»: a rule at his head height against yours
    const ha = win(t, D.chips[0], D.chips[0] + 0.25, K.neck, K.neck + 0.2);
    if (ha > 0.01 && YBh && !pov) {
      const h1 = P(YBh.x, YBh.y + 0.13, YBh.z);
      const h2 = P(OBh.x, OBh.y + 0.12, OBh.z);
      labels.push(<Rule key="hy" a={[h1[0] - 90, h1[1]]} b={[h2[0] + 90, h1[1]]} alpha={ha} />);
      labels.push(<Rule key="ho" a={[h2[0] - 90, h2[1]]} b={[h2[0] + 90, h2[1]]} alpha={ha} red />);
    }
    // «ولا شبر»: the gap, red, the moment your jab is jammed
    const ja = win(t, D.jam - 0.25, D.jam - 0.05, D.jam + 0.7, D.jam + 0.9);
    if (ja > 0.01 && YBc && OBc && !pov) {
      const A = P(YBc.x, YBc.y, YBc.z);
      const B2 = P(OBc.x, OBc.y, OBc.z);
      labels.push(<Rule key="d" a={A} b={B2} alpha={ja} red />);
    }
  }

  /* ---- BD · his drill */
  if (id === "BD" && sp && sa) {
    const D = T.DBD;
    labels.push(<Clock key="clk" t={t} tIn={D.clockIn} from={D.clockFrom} to={D.clockTo} tOut={D.clockOut} label="ثلاث دقايق" />);
    // the line behind his heels: he never crosses it
    const la = win(t, D.line - 0.05, D.line + 0.2, D.lineOut, D.lineOut + 0.1);
    const f = Math.sin(sa.facing);
    const back = sa.pos[0] - f * 0.34;
    floor.push(<FloorLine key="nl" c={[back, sa.pos[1]]} dir={[1, 0]} len={1.2 * ss(D.line - 0.05, D.line + 0.3, t)} alpha={la} width={0.06} />);
  }

  /* ---- R · the proof */
  if (id === "R" && sp && sa && OBh && OBgR) {
    const D = T.DR;
    const [cx, cy] = headPx(OBh, 0.46);
    labels.push(<Tag key="champ" x={cx} y={cy} text="بطل العالم" a={win(t, D.belt, D.belt + 0.2, D.beltOut, D.beltOut + 0.2)} solid size={46} maxY={maxY} />);
    const ch = (him as PressActor).charge.at(t);
    if (ch > 0.02) {
      const pulse = 0.85 + 0.15 * Math.sin(t * 9);
      fx.push(<Glow key="load" p={[OBgR.x, OBgR.y, OBgR.z]} size={0.5 * ch * pulse} alpha={0.65 * ch} />);
      fx.push(<Glow key="load2" p={[OBgR.x, OBgR.y, OBgR.z]} size={0.2 * ch} color="#FFFFFF" alpha={0.5 * ch} />);
    }
  }

  /* ---- NO / NI · each wins in his place */
  if (id === "NO" || id === "NI") {
    const lit = 1 - dimNow / 0.55;
    labels.push(<Plate key="pl" text={id === "NO" ? "البرّا" : "الجوّا"} a={win(t, T.DN.plates, T.DN.plates + 0.2, T.T_.T13 - 0.2, T.T_.T13) * (0.5 + 0.5 * lit)} y={id === "NO" ? 250 : 28} on={lit > 0.5} />);
    labels.push(<Ok key="ok" t={t} at={T.DN.ok + (id === "NI" ? 0.12 : 0)} out={T.DN.okOut} x={64} y={id === "NO" ? 330 : 40} />);
  }

  /* ---- X · the middle: you eat both */
  if (id === "X" && YBh) {
    const D = T.DX;
    const [qx, qy] = headPx(YBh, 0.44);
    labels.push(<Tag key="j" x={qx} y={qy} text="جاب" a={win(t, D.jab - 0.05, D.jab + 0.1, D.jab + 0.8, D.jab + 1.0)} red size={48} maxY={maxY} />);
    labels.push(<Tag key="h" x={qx} y={qy} text="هوك" a={win(t, D.hook - 0.05, D.hook + 0.1, D.hook + 0.6, D.hook + 0.8)} red size={48} maxY={maxY} />);
  }

  const bagsA = full ? 1 : 0.6;

  return (
    <div style={{ position: "absolute", left: 0, top, width: W, height: H, overflow: "hidden", backgroundColor: C.ink }}>
      <ThreeCanvas
        width={W}
        height={H}
        shadows
        camera={{ fov: 34, near: 0.05, far: 240, position: [0, 1, 6] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        style={{ filter: whip.blur > 0.3 ? `blur(${whip.blur}px)` : undefined }}
      >
        <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 14 : 6), camD + (isMap ? 70 : 22)]} />
        <CameraRig cam={cam} aspect={W / H} near={pov ? 0.02 : 0.05} />
        <Preload tex={[map, logo]} />
        <Lights level={level} spot={spot} red={red} target={focusPt} />
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.5 * level + 0.15} color="#EDE7DC" />
        {isMap ? (
          <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
        ) : (
          <>
            <GymFloor />
            <RopeRing cam={cam.pos} look={cam.target} logo={logo} open={isBag ? 1 : 0} />
            {floor}
          </>
        )}
        {trussOn ? <Truss level={level} haze={haze} /> : null}
        {!isMap ? <Bags t={t} alpha={bagsA} /> : null}
        {isBag ? <Bag x={T.BAG[0]} z={T.BAG[1]} angle={ang} jolt={jolt} t={t} /> : null}
        {isBag ? <BlobShadow x={T.BAG[0] - Math.sin(ang) * 1.6} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.07 * level} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={full ? 110 : 60} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62 * d.scale} a={0.55} />
            <Fighter rig={rig} out={d.out} look={d.look} scale={d.scale} opacity={d.opacity ?? 1} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <div style={{ position: "absolute", inset: 0, background: C.ia(0.45) }} /> : null}
      {vignette > 0 ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${vignette}) 80%)` }} /> : null}
      {full ? (
        <>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
        </>
      ) : mode === "top" ? (
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${C.ia(0.55)} 0%, transparent 26%)` }} />
      ) : (
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${C.ia(0.8)} 0%, ${C.ia(0.35)} 24%, transparent 42%)` }} />
      )}
      {dimNow > 0.01 ? <div style={{ position: "absolute", inset: 0, background: C.ink, opacity: dimNow }} /> : null}
      {cover ? null : labels}
      {!cover && hitFlash > 0.01 ? <div style={{ position: "absolute", inset: 0, backgroundColor: heavy > 0.5 ? C.red : C.bone, opacity: hitFlash * (heavy > 0.5 ? 0.22 : 0.27) }} /> : null}
    </div>
  );
};

/* ---------------------------------------------------------------- scene -- */

export const SparrRangeScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const seg = T.segAt(t);
  const split = !!seg.bot;
  const sh = seg.seam ?? T.SEAM;
  const st = T.seamTop(sh);
  const hook = sh === T.SEAM_HOOK;
  const flash = split && !hook ? clamp01(1 - Math.abs(t - T.DN.plates - 0.05) / 0.25) : 0;
  const phoneUp = t > U.phone.in && t < U.phone.out + 0.2;
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Pane key="main" t={t} id={seg.top} top={0} height={split ? st : 1920} mode={split ? "top" : "full"} assets={assets} cover={cover} seg={seg} />
      {split ? <Pane key="sub" t={t} id={seg.bot as T.WorldId} top={st + sh} height={1920 - st - sh} mode="bot" assets={assets} cover={cover} seg={seg} /> : null}
      {split ? <Seam top={st} h={sh} flash={flash} /> : null}
      {split && hook ? <HookSeam t={t} top={st} h={sh} cover={cover} /> : null}
      {cover ? (
        <CoverExtras />
      ) : (
        <>
          <Tracker t={t} hidden={split || phoneUp} />
          <NameCard t={t} />
          <RoundStrip t={t} />
          <PhoneScene t={t} />
          <Captions t={t} seg={seg} />
          <EndCard t={t} />
          <WordmarkHit t={t} at={U.sparr} />
          <WordmarkHit t={t} at={K.sparr2 - 0.05} hold={0.4} />
        </>
      )}
      <Grain />
    </AbsoluteFill>
  );
};

export const SparrRangeReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrRangeScene t={frame / T.FPS} />;
};

/** the cover: the hook's frame */
export const SparrRangeCover: React.FC = () => <SparrRangeScene t={T.COVER_T} cover />;

export { K, U };
