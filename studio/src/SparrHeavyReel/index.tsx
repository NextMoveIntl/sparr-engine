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
import { camAt } from "./camera";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Truss } from "../SparrFiveReel/env";
import { HeavyBag, Mark, RopeRing } from "../SparrPressReel/props";
import { FloorPulse, Sweat, Trail, type Bones } from "../SparrKickReel/props";
import { Fighter, type Look } from "./fighter";
import { EmptySpot, FootDisc, GymRoom, NORMAL, PaleCanvas, Scuff, StruckArrow, TurnArc, WeightShadow, probeOf, type Size } from "./props";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, Chip, CoverTitle, Count, EndCard, Heights, HookTitle, JudgeCards, RoundMarks, PhoneScene, SendCard, Tag, Tracker, WordmarkHit, ar } from "./ui";

/**
 * «خصمك أثقل منك؟» — a reach reel (knowledge first, Sparr once, late). No music.
 * Two IK fighters in a gym (a ring only for the proof); the heavier man is the same rig drawn
 * bigger; the device is his weight as a dark mass on the floor that follows the way he faces.
 * Every distance on screen is the rig's real one (scripts/_heavy_probe.ts).
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("heavy assets"));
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
const unit2 = (a: [number, number], b: [number, number]): [number, number] => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
};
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
    if (h.w !== w || h.mag < 0.1 || h.still || (h.on !== "head" && h.on !== "bag" && h.on !== "glove" && h.on !== "arm")) return;
    const dt = t - h.t;
    if (dt < 0 || dt > 0.5) return;
    const amp = h.mag * 0.22 * Math.exp(-dt / 0.11);
    sx += Math.sin(dt * 88 + i * 1.7) * amp;
    sy += Math.cos(dt * 71 + i * 2.3) * amp * 0.6;
  });
  T.LANDS.forEach((l, i) => {
    if (l.w !== w) return;
    const dt = t - l.t;
    if (dt < 0 || dt > 0.5) return;
    const amp = 0.035 * Math.exp(-dt / 0.12);
    sy += Math.cos(dt * 60 + i) * amp;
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
/** you: sand, red gloves (not the account's bone man) */
const YOU: Look = { body: "#C9A07A", joint: "#2B2522", glove: "#B3101F", gloss: 0.7, gloveScale: GS };
/** him: slate-teal, bone gloves (not the account's dark man), drawn bigger */
const HIM: Look = { body: "#3F6470", joint: "#18222A", glove: "#E4E3DE", gloss: 0.55, gloveScale: GS };
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look; size: Size };
const v3 = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];

type Built = {
  cam: Cam;
  nodes: React.ReactNode;
  labels: React.ReactNode[];
  hitFlash: number;
  vignette: number;
  isMap: boolean;
  capLow: number;
};

/** the round clock on the gym wall in world A: 0:09 at frame 0, 0:00 on the bell */
const timerAt = (t: number) => {
  const left = Math.max(0, Math.ceil(T.DA.timer0 - (t / T.DA.bell) * T.DA.timer0 - 1e-6));
  const ring = t >= T.DA.bell && t < T.DA.bell + 1.2 && Math.floor((t - T.DA.bell) * 6) % 2 === 0;
  return { txt: `0:${String(left).padStart(2, "0")}`, ring };
};

/** one world at real second t */
const build = (assets: Assets, w: T.WorldId, t: number, cover: boolean): Built => {
  const { rig, map, logo } = assets;
  const S = T.sceneOf(w);
  const you = S.p;
  const him = S.a;
  const aT = S.W.at(t);
  const A = (real: number) => S.W.at(real);
  const isMap = S.place === "map";
  const isRing = S.place === "ring";
  const isBag = S.place === "bag";

  const sp = you ? you.at(aT, 0.3) : null;
  const sa = him ? him.at(aT, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = you ? you.at(A(ts)).pos : [0, 0];
    const op = him ? him.at(A(ts)).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  let cam = camAt(SHOTS[w], t, focus, undefined, 0.8);
  if (!cover) cam = applyShake(cam, w, t);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the light: the gym's house lamps, a key with a direction, the red rim behind him */
  let lamps = 1;
  let level = 1.0;
  let spot = 1.15;
  let red = 0.15;
  if (w === "D") {
    // the turn: on «بس...» the house goes; one lamp stays, straight over him
    const k = ss(T.DD.turn - 0.04, T.DD.turn + 0.3, t) * (1 - 0.6 * ss(T.DD.boxes - 0.3, T.DD.boxes + 0.4, t));
    lamps = 1 - 0.92 * k;
    level = 0.9 - 0.5 * k;
    spot = 1.05 + 1.2 * k;
    red = 0.15 + 0.35 * k;
  } else if (w === "A") {
    // the bell: the room lifts a little, the round is over
    const k = ss(T.DA.bell, T.DA.bell + 0.4, t);
    level += 0.08 * k;
    red -= 0.2 * k;
  } else if (w === "P1" || w === "P2" || w === "P3" || w === "G") {
    lamps = 0.85;
    level = 0.95;
    spot = 1.35;
    red = 0.05;
  } else if (isRing) {
    level = 0.62;
    spot = 1.65;
    red = 0.35;
  } else if (isBag) {
    lamps = 0.9;
    level = 0.85;
    spot = 1.0;
    red = -0.1;
  } else if (w === "J") {
    level = 0.85;
    spot = 1.25;
    red = 0.1;
  }
  let slowK = 0;
  for (const [s0, e0, r0] of S.W.segs) if (r0 < 0.5) slowK = Math.max(slowK, win(t, s0 - 0.05, s0 + 0.25, e0 - 0.2, e0 + 0.1));
  level -= 0.14 * slowK;
  spot += 0.35 * slowK;
  if (cam.pos.y > 4) red = Math.min(red, -0.3);
  // the red rim stands behind him on -z: when the lens goes round to that side it would face it
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(1.3, 2.0, Math.abs(camAz));
  red = red * (1 - glare) - 0.69 * glare;

  /* ---- the men, at their sizes */
  const draws: Draw[] = [];
  if (sp) draws.push({ key: "p", out: sp, look: YOU, size: NORMAL });
  if (sa) draws.push({ key: "a", out: sa, look: HIM, size: T.BIG });
  const PB = sp ? probeOf(rig, sp, GS, NORMAL) : null;
  const AB = sa ? probeOf(rig, sa, GS, T.BIG) : null;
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

  /* ---- every punch: sparks, sweat, the flash on the frame, the trail of the heavy right */
  let hitFlash = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w) return;
    const dtR = t - h.t;
    const dtA = aT - A(h.t);
    const by = h.by === "p" ? PB : AB;
    const to = h.by === "p" ? AB : PB;
    const sBy = h.by === "p" ? 1 : T.BIG.s;
    const sTo = h.by === "p" ? T.BIG.s : 1;
    if (!by) return;
    // a red trail on his heavy right, so the weight travelling is seen
    if (h.by === "a" && h.hand === "R" && h.mag >= 0.2 && h.on !== "arm" && dtA > -0.2 && dtA < 0.12) {
      const man = him!;
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j < 10; j++) {
        const ta = aT - j * 0.018;
        if (ta < A(h.t) - 0.2) break;
        const b = j === 0 ? by : probeOf(rig, man.at(ta, 1.7), GS, T.BIG);
        pts.push(front(b, "R", sBy));
      }
      const moved = pts.length > 1 ? pts[0].distanceTo(pts[pts.length - 1]) : 0;
      if (moved > 0.08) fx.push(<Trail key={`tr${i}`} pts={pts} color="#E3132D" alpha={0.7 * clamp01(1 - Math.max(0, dtA) / 0.12) * clamp01(moved / 0.25)} r={0.017} />);
    }
    if ((h.on === "head" || h.on === "glove" || h.on === "arm") && h.mag >= 0.12 && !h.still) {
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(dtR) / 0.07) * Math.min(1, h.mag / 0.25));
    }
    const kk = Math.min(clamp01(1 - Math.abs(dtA) / 0.12), clamp01(1 - Math.abs(dtR) / 0.16));
    if (h.on === "air" || kk <= 0.01) return;
    let at: THREE.Vector3 | null = null;
    const g = front(by, h.hand, sBy);
    if (h.on === "head" && to) at = faceTo(to, g, sTo);
    else if (h.on === "glove" || h.on === "bag" || h.on === "body") at = g;
    else if (h.on === "arm" && to) at = to.gloveL.clone().lerp(to.gloveR, 0.5);
    if (!at) return;
    if (h.on === "glove" || h.on === "arm") {
      fx.push(<Glow key={`g${i}`} p={v3(at)} size={(0.3 + 1.4 * Math.max(0.05, h.mag)) * kk} color="#E4E3DE" alpha={0.7 * kk} />);
    } else if (h.still) {
      fx.push(<Glow key={`s${i}`} p={v3(at)} size={0.36 * kk} color="#E4E3DE" alpha={0.8 * kk} />);
    } else {
      fx.push(<Glow key={`im${i}`} p={v3(at)} size={0.6 * kk * Math.min(1.25, h.mag * 5)} alpha={kk * 0.8} />);
      fx.push(<Glow key={`im2${i}`} p={v3(at)} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
    }
    const dir = new THREE.Vector3().subVectors(to ? to.headC : at, by.chest).setY(0).normalize();
    if (h.on === "head" && h.mag >= 0.12 && to && !h.still) fx.push(<Sweat key={`sw${i}`} p={to.headC} dir={dir} dt={dtA} seed={i + 1} n={Math.round(60 * h.mag) + 6} />);
    if (h.on === "bag") fx.push(<Sweat key={`bd${i}`} p={g} dir={new THREE.Vector3(-0.6, 0, 0)} dt={dtA} seed={i + 3} n={9} color="#A39C8F" speed={0.45} />);
  });

  /* ---- his weight coming down on empty floor: a pulse, dust, a thud on the lens */
  T.LANDS.forEach((l, i) => {
    if (l.w !== w) return;
    const u = (aT - A(l.t)) / 0.6;
    floor.push(<FloorPulse key={`ld${i}`} x={l.at[0]} z={l.at[1]} k={u} r={0.75} color="#E3132D" />);
    floor.push(<FloorPulse key={`ld2${i}`} x={l.at[0]} z={l.at[1]} k={u * 1.4} r={0.45} color="#E4E3DE" />);
    fx.push(<Sweat key={`dust${i}`} p={new THREE.Vector3(l.at[0], 0.05, l.at[1])} dir={new THREE.Vector3(0, 0.2, 0)} dt={aT - A(l.t)} seed={i + 40} n={18} color="#9C988E" speed={0.4} />);
  });

  /* ---- the device: his weight on the floor */
  const wgt = T.weightAt(w, t);
  if (wgt) floor.push(<WeightShadow key="weight" w={wgt} />);

  /* ---- A · the push struck; his feet stay where they are; your two steps back */
  if (w === "A" && sa && sp) {
    const D = T.DA;
    const pa = win(t, D.arrow - 0.05, D.arrow + 0.2, D.arrowOut, D.arrowOut + 0.3);
    if (pa > 0.01) {
      const yo = you!.at(A(D.arrow)).pos;
      const ho = him!.at(A(D.arrow)).pos;
      const u = unit2(yo, ho);
      // beside the two of them on the lens side, so it reads under neither body
      const off: [number, number] = [u[1] * 0.38, -u[0] * 0.38];
      floor.push(<StruckArrow key="push" a={[yo[0] + off[0], yo[1] + off[1]]} b={[ho[0] + off[0] + u[0] * 0.3, ho[1] + off[1] + u[1] * 0.3]} alpha={pa} reveal={ss(D.arrow, D.arrow + 0.35, t)} strike={ss(D.strike, D.strike + 0.3, t)} />);
    }
    const st = win(t, D.stay[0] - 0.05, D.stay[0] + 0.2, D.stay[1] - 0.1, D.stay[1] + 0.1);
    floor.push(<FootDisc key="h1" x={sa.footL[0]} z={sa.footL[1]} k={1} alpha={st} r={0.2} />);
    floor.push(<FootDisc key="h2" x={sa.footR[0]} z={sa.footR[1]} k={1} alpha={st} r={0.2} />);
    // the scuffs: where your lead foot slid, two steps
    const f0 = you!.at(A(D.slide[0] - 0.02)).footL;
    const f1 = you!.at(A(D.slide[0] + 0.32)).footL;
    const f2 = you!.at(A(D.slide[1] + 0.32)).footL;
    const sa1 = win(t, D.slide[0], D.slide[0] + 0.3, D.bell, D.bell + 0.4);
    const sa2 = win(t, D.slide[1], D.slide[1] + 0.3, D.bell, D.bell + 0.4);
    floor.push(<Scuff key="sc1" a={f0} b={f1} alpha={sa1} />);
    floor.push(<Scuff key="sc2" a={f1} b={f2} alpha={sa2} />);
    if (sa1 > 0.01) floor.push(<Mark key="m1" x={f1[0]} z={f1[1]} a={sa1 * 0.9} color="#E4E3DE" r={0.12} />);
    if (sa2 > 0.01) floor.push(<Mark key="m2" x={f2[0]} z={f2[1]} a={sa2 * 0.9} color="#E4E3DE" r={0.12} />);
  }

  /* ---- P1 · his line; «يلفّ؟»: two empty lit spots either side of his weight */
  if (w === "P1" && sa && sp) {
    const D = T.DP1;
    const la = win(t, D.line[0] - 0.05, D.line[0] + 0.15, D.lineOut, D.lineOut + 0.3);
    if (la > 0.01) {
      const ho = him!.at(A(D.line[0])).pos;
      const f = him!.at(A(D.line[0])).facing;
      floor.push(<StruckArrow key="line" a={[ho[0] + Math.sin(f) * 0.3, ho[1] + Math.cos(f) * 0.3]} b={[ho[0] + Math.sin(f) * 2.3, ho[1] + Math.cos(f) * 2.3]} alpha={la * 0.9} reveal={ss(D.line[0], D.line[1], t)} strike={0} />);
    }
    const a = win(t, D.spots, D.spots + 0.4, D.spotsOut, D.spotsOut + 0.4);
    const pulse = clamp01(1 - Math.abs(t - D.where - 0.15) / 0.35);
    D.spotAt.forEach((p, i) => floor.push(<EmptySpot key={`s${i}`} x={p[0]} z={p[1]} r={0.42} alpha={a} pulse={pulse} />));
  }

  /* ---- P2 · his one line; the turns, as arcs round him: his red and slow, your step bone and fast */
  if (w === "P2" && sa) {
    const D = T.DP2;
    const end = T.spans("P2")[1];
    const la = win(t, D.line[0] - 0.05, D.line[0] + 0.15, D.lineOut, D.lineOut + 0.35);
    if (la > 0.01) floor.push(<StruckArrow key="line" a={D.lineFrom} b={D.lineTo} alpha={la * 0.9} reveal={ss(D.line[0], D.line[1], t)} strike={0} />);
    D.arcs.forEach(([t0, t1, f0, f1], i) => {
      const a = win(t, t0 - 0.05, t0 + 0.15, end - 0.3, end);
      floor.push(<TurnArc key={`arc${i}`} x={D.centre[0]} z={D.centre[1]} r={0.62 + 0.1 * i} a0={f0} a1={f1} reveal={ss(t0, t1, t)} alpha={a} />);
    });
    D.yours.forEach(([t0, t1, f0, f1, r], i) => {
      const a = win(t, t0 - 0.05, t0 + 0.1, end - 0.3, end);
      floor.push(<TurnArc key={`yarc${i}`} x={D.centre[0]} z={D.centre[1]} r={r + 0.12} a0={f0} a1={f1} reveal={ss(t0, t1, t)} alpha={a * 0.9} color="#E4E3DE" />);
    });
    const side = win(t, D.side - 0.1, D.side + 0.15, D.turn1, D.turn1 + 0.3);
    if (side > 0.01 && sp) floor.push(<Mark key="side" x={sp.pos[0]} z={sp.pos[1]} a={side * 0.85} color="#E4E3DE" r={0.26} />);
  }

  /* ---- P3 · his feet setting: two discs that fill with his weight's darkness; red when both are planted */
  if (w === "P3" && sa && him) {
    const D = T.DP3;
    const wk = T.WP3.weight!.k.at(aT);
    const k = clamp01((wk - 0.38) / (0.95 - 0.38));
    const a = win(t, D.setA[0] - 0.3, D.setA[0], T.spans("P3")[1] - 0.3, T.spans("P3")[1]);
    const col = k > 0.97 ? "#E3132D" : "#E4E3DE";
    floor.push(<FootDisc key="fl" x={sa.footL[0]} z={sa.footL[1]} k={k} alpha={a} color={col} r={0.22} />);
    floor.push(<FootDisc key="fr" x={sa.footR[0]} z={sa.footR[1]} k={Math.max(0, k - 0.12 * (1 - k))} alpha={a} color={col} r={0.22} />);
    // the count: ٢ then ٣ beside him
    if (AB) {
      const [x0, y] = P(AB.hips.x, AB.hips.y + 0.25, AB.hips.z);
      const x = x0 + (x0 < 540 ? -170 : 170);
      const a2 = win(t, D.count2, D.count2 + 0.12, D.count3 - 0.05, D.count3);
      const a3 = win(t, D.count3, D.count3 + 0.12, D.off2 - 0.05, D.off2 + 0.15);
      labels.push(<Count key="c2" x={x} y={y} n={ar(2)} a={a2} />);
      labels.push(<Count key="c3" x={x} y={y} n={ar(3)} a={a3} />);
    }
  }

  /* ---- G · «تهرب منه؟ لا.» and «توقف وتبادله؟ ولا هاي.»: two arrows on the floor, each struck */
  if (w === "G" && sp && sa) {
    const D = T.DG;
    const a1 = win(t, D.runArrow[0] - 0.05, D.runArrow[0] + 0.2, D.arrowsOut, D.arrowsOut + 0.3);
    if (a1 > 0.01) {
      const u = unit2(D.runFrom, D.runTo);
      const off: [number, number] = [u[1] * 0.55, -u[0] * 0.55];
      floor.push(<StruckArrow key="run" a={[D.runFrom[0] + off[0], D.runFrom[1] + off[1]]} b={[D.runTo[0] + off[0] + u[0] * 0.4, D.runTo[1] + off[1] + u[1] * 0.4]} alpha={a1} reveal={ss(D.runArrow[0], D.runArrow[0] + 0.5, t)} strike={ss(D.runArrow[1], D.runArrow[1] + 0.3, t)} />);
    }
    const a2 = win(t, D.tradeArrow[0] - 0.05, D.tradeArrow[0] + 0.2, D.arrowsOut, D.arrowsOut + 0.3);
    if (a2 > 0.01) {
      const yo = you!.at(A(D.tradeArrow[0])).pos;
      const ho = him!.at(A(D.tradeArrow[0])).pos;
      const u = unit2(yo, ho);
      const off: [number, number] = [-u[1] * 0.75, u[0] * 0.75];
      floor.push(<StruckArrow key="trade" a={[yo[0] + off[0], yo[1] + off[1]]} b={[ho[0] + off[0], ho[1] + off[1]]} alpha={a2} reveal={ss(D.tradeArrow[0], D.tradeArrow[0] + 0.3, t)} strike={ss(D.tradeArrow[1], D.tradeArrow[1] + 0.3, t)} />);
    }
  }

  /* ---- F · the names over the two of them; the height */
  if (w === "F" && PB && AB) {
    const D = T.DF;
    let [ux, uy] = P(PB.headC.x, PB.headC.y + 0.36, PB.headC.z);
    let [jx, jy] = P(AB.headC.x, AB.headC.y + 0.38, AB.headC.z);
    // fix round 1: each tag whole inside the frame, 60 px from the left edge and clear of the right
    // action rail (x 960), and the two never touching. Width from the run length at 44 px plus padding.
    const hwU = (5 * 0.56 * 44 + 32) / 2;
    const hwJ = (12 * 0.56 * 44 + 32) / 2;
    const fitX = (x: number, hw: number) => Math.min(960 - hw, Math.max(60 + hw, x));
    ux = fitX(ux, hwU);
    jx = fitX(jx, hwJ);
    {
      const [lx, lh, rx, rh] = jx < ux ? [jx, hwJ, ux, hwU] : [ux, hwU, jx, hwJ];
      const over = lx + lh + 24 - (rx - rh);
      if (over > 0) {
        if (jx < ux) { jx -= over / 2; ux += over / 2; } else { ux -= over / 2; jx += over / 2; }
        ux = fitX(ux, hwU);
        jx = fitX(jx, hwJ);
        if (Math.abs(uy - jy) < 70) jy = uy - 76;
      }
    }
    labels.push(<Tag key="usyk" x={ux} y={uy} text="أوسيك" a={win(t, D.usyk, D.usyk + 0.2, D.namesOut, D.namesOut + 0.25)} solid size={44} />);
    labels.push(<Tag key="aj" x={jx} y={jy} text="أنتوني جوشوا" a={win(t, D.joshua, D.joshua + 0.2, D.namesOut, D.namesOut + 0.25)} size={44} />);
    const ha = win(t, D.tall, D.tall + 0.25, D.tallOut, D.tallOut + 0.25);
    if (ha > 0.01) {
      const yT = P(AB.headC.x, AB.headC.y + 0.11 * T.BIG.s, AB.headC.z)[1];
      const yS = P(PB.headC.x, PB.headC.y + 0.11, PB.headC.z)[1];
      const x0 = P(AB.headC.x, AB.headC.y, AB.headC.z)[0];
      const x1 = P(PB.headC.x, PB.headC.y, PB.headC.z)[0];
      labels.push(<Heights key="ht" x0={x0} x1={x1} yTall={yT} yShort={yS} a={ha} />);
    }
  }

  const focusPt: [number, number] = sp && sa ? [(sp.pos[0] + sa.pos[0]) / 2, (sp.pos[1] + sa.pos[1]) / 2] : sp ? sp.pos : [0, 0];
  const vignette = Math.max(isRing ? 0.3 : 0, 0.45 * slowK, w === "D" ? 0.5 * ss(T.DD.turn, T.DD.turn + 0.4, t) * (1 - ss(T.DD.boxes - 0.3, T.DD.boxes + 0.4, t)) : 0);
  const capLow = cam.pos.y > 3.4 && !isMap ? 140 : 0;
  const lampTarget: [number, number] = w === "D" && sa ? [sa.pos[0], sa.pos[1]] : focusPt;
  const timer = w === "A" ? timerAt(t) : null;

  const nodes = (
    <>
      <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 14 : 6), camD + (isMap ? 70 : 22)]} />
      <CameraRig cam={cam} />
      <Preload tex={[map, logo]} />
      <Lights level={level} spot={spot} red={red} target={lampTarget} />
      <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={0.5 * level + 0.15} color="#EDE7DC" />
      {isMap ? (
        <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
      ) : isRing ? (
        <>
          <GymFloor />
          <RopeRing cam={cam.pos} look={cam.target} logo={logo} />
          <PaleCanvas R={T.RING} />
          <Truss level={level} />
          <Bags t={t} alpha={1} />
          {floor}
        </>
      ) : (
        <>
          <GymRoom t={t} lamps={lamps} timer={timer} />
          {floor}
        </>
      )}
      {isBag ? <HeavyBag x={T.BAG[0]} z={T.BAG[1]} angle={T.bagAngle(t)} /> : null}
      {isBag ? <BlobShadow x={T.BAG[0]} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
      {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.05 * level + (w === "D" ? 0.25 : 0.08)} r={2.2} /> : null}
      {!isMap ? <Dust t={t} center={focusPt} n={120 + Math.round(80 * slowK)} /> : null}
      {draws.map((d) => (
        <React.Fragment key={d.key}>
          <group position={[0, 0.012, 0]}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62 * d.size.s} a={0.45} />
          </group>
          <Fighter rig={rig} out={d.out} look={d.look} scale={d.size.s} wide={d.size.wide} />
        </React.Fragment>
      ))}
      {fx}
    </>
  );
  return { cam, nodes, labels, hitFlash, vignette, isMap, capLow };
};

const GL = { antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 };

export const SparrHeavyScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const w = T.worldOf(t);
  const B = build(assets, w, t, cover);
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
          <HookTitle t={t} />
          <Tracker t={t} />
          <SendCard t={t} />
          <Chip t={t} tIn={T.DF.year} tOut={T.DF.yearOut} big={ar(2021)} text="" />
          <Chip t={t} tIn={T.DF.kilo} tOut={T.DF.kiloOut} big={ar(9)} text="كيلو" red />
          <RoundMarks t={t} from={T.DF.rounds[0]} to={T.DF.rounds[1]} out={T.DF.roundsOut} />
          <JudgeCards t={t} at={T.DF.judges} out={T.DF.out} />
          <PhoneScene t={t} />
          {t < U.endIn ? <Captions t={t} low={B.capLow} /> : null}
          <WordmarkHit t={t} at={U.sparr} hold={0.38} />
          <WordmarkHit t={t} at={U.mark2} hold={U.mark2Out - U.mark2} />
          <EndCard t={t} />
        </>
      )}
      <Grain />
      {!cover && B.hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: B.hitFlash * 0.25 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrHeavyReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrHeavyScene t={frame / T.FPS} />;
};

/** the cover: frame 0's lean at its heaviest, the weight over your feet */
export const SparrHeavyCover: React.FC = () => <SparrHeavyScene t={T.COVER_T} cover />;

export { K, U };
