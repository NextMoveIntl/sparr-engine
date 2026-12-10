import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { BlobShadow, Dust, FloorLine, Glow } from "../SparrStancesReel/Stage";
import { camAt, type Cam, type Focus } from "../SparrFiveReel/camera";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Truss } from "../SparrFiveReel/env";
import { Fighter, LOOKS, type Look } from "../SparrProAmReel/fighter";
import { FloorArrow, HeavyBag, Lane, Mark, RopeRing } from "../SparrPressReel/props";
import { JabActor } from "./actor";
import { FloorPulse, Gap, GhostGlove, Plumb, Sweat, Tape, Trail, probeOf, type Bones } from "./props";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Bracket, Captions, CoverTitle, EndCard, HalfBar, Handle, HookTitle, JabCount, PhoneScene, Place, ProofCard, Reticle, ShoulderBar, ShoulderPin, SyncChips, Tag, Tracker, WordmarkHit } from "./ui";

/**
 * «جابك ما بيوصل؟» — a reach reel (knowledge first, Sparr once, late). No music. Two IK boxers
 * in the ring and one device: a measuring tape from the shoulder to the glove, and the rest of
 * the way to his chin in red. Every distance on screen is the rig's real one.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("jab assets"));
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
/** a blow that is meant knocks the lens: short, decaying, pure in t */
const applyShake = (cam: Cam, w: T.WorldId, t: number): Cam => {
  let sx = 0;
  let sy = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w || h.mag < 0.1 || (h.on !== "head" && h.on !== "bag")) return;
    const dt = t - h.t;
    if (dt < 0 || dt > 0.5) return;
    const amp = h.mag * 0.24 * Math.exp(-dt / 0.11);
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
const HERO: Look = { ...LOOKS.proHero, gloveScale: GS };
const RIVAL: Look = { ...LOOKS.proRival, gloveScale: GS };
const GGG: Look = { body: "#D3CFC4", joint: "#2A2B2E", glove: "#17181A", gloss: 0.75, gloveScale: GS };
const LEM: Look = { body: "#55789E", joint: "#141C26", glove: "#E4E3DE", gloss: 0.5, gloveScale: GS };
/** half the glove's length along the punch, and the head's radius: what "touching" means here */
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look };
const FOLLOW: Partial<Record<T.WorldId, number>> = {};
type V2 = [number, number];
const v3 = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];

export const SparrJabScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const S = T.sceneOf(w);
  const hero = S.p;
  const mate = S.a;
  const aT = S.W.at(t);
  const A = (real: number) => S.W.at(real);
  const isMap = w === "H";
  const isBag = w === "G";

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
  const whip = whipAt(t);
  let cam = camAt(SHOTS[w], t, focus, span, 0.8);
  const follow = FOLLOW[w] ?? 0;
  if (follow && hero && mate) {
    const t0 = T.CUTS.find(([, id]) => id === w)![0];
    let phi = 0;
    for (let i = 0; i < 8; i++) {
      const ts = Math.max(t0, t + 0.4 - i * 0.1);
      const a = hero.at(A(ts)).pos;
      const b = mate.at(A(ts)).pos;
      phi += Math.atan2(a[1] - b[1], a[0] - b[0]) / 8;
    }
    phi *= follow;
    if (Math.abs(phi) > 1e-4) {
      const m = focus("M", t);
      const rot = (v: THREE.Vector3) => {
        const x = v.x - m[0];
        const z = v.z - m[1];
        return new THREE.Vector3(m[0] + x * Math.cos(phi) - z * Math.sin(phi), v.y, m[1] + x * Math.sin(phi) + z * Math.cos(phi));
      };
      cam = { ...cam, pos: rot(cam.pos), target: rot(cam.target) };
    }
  }
  cam = applyWhip(cam, cover ? 0 : whip.ang);
  if (!cover) cam = applyShake(cam, w, t);
  const P = projector(cam);
  const P3 = (v: THREE.Vector3) => P(v.x, v.y, v.z);
  const camD = cam.pos.distanceTo(cam.target);
  const overhead = cam.pos.y > 4;
  /** how far the lens is up over the ring: the spot's pool on the canvas is what it sees from there */
  const ovK = ss(3.6, 5.2, cam.pos.y);

  /* ---- the room */
  let level = 0.85;
  let spot = 1.1;
  let red = 0.25;
  if (w === "C") {
    level = 0.74;
    spot = 1.2;
    red = 0.38;
  } else if (w === "D") {
    level = 0.88;
    spot = 1.0;
    red = 0.18;
  } else if (w === "E") {
    level = 0.5;
    spot = 1.75;
    red = 0.45;
  } else if (w === "F") {
    level = 0.9;
  } else if (w === "G") {
    level = 0.8;
    spot = 1.0;
    red = 0.1;
  } else if (w === "J") {
    level = 0.72;
    spot = 1.25;
    red = 0.4;
  }
  // the frozen beats: the house goes down and one lamp stays on the two of them
  let frozen = 0;
  for (const [s, e, r] of S.W.segs) if (r < 0.1) frozen = Math.max(frozen, win(t, s - 0.05, s + 0.4, e - 0.25, e + 0.25));
  if (cover) frozen = 1;
  level -= 0.3 * frozen;
  spot += 0.65 * frozen;
  red -= 0.2 * frozen;
  if (overhead) red = Math.min(red, 0);
  // the red rim sits behind the ring on +x: a lens on the other side of it sees a red sheet
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;

  /* ---- the men, and where their joints are */
  const draws: Draw[] = [];
  if (sp) draws.push({ key: "p", out: sp, look: w === "E" ? GGG : HERO });
  if (sa) draws.push({ key: "a", out: sa, look: w === "E" ? LEM : RIVAL });
  const PB = sp ? probeOf(rig, sp, GS) : null;
  const AB = sa ? probeOf(rig, sa, GS) : null;
  const front = (b: Bones, hand: "L" | "R") => (hand === "L" ? b.gloveL : b.gloveR).clone().addScaledVector(hand === "L" ? b.dirL : b.dirR, GLOVE_LEN);
  /** the point of a face nearest a glove */
  const faceTo = (b: Bones, from: THREE.Vector3) => {
    const u = new THREE.Vector3(from.x - b.headC.x, 0, from.z - b.headC.z).normalize();
    const p = b.headC.clone().addScaledVector(u, HEAD_R);
    p.y = Math.min(b.headC.y + 0.04, Math.max(b.headC.y - 0.07, from.y));
    return p;
  };

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];

  /* ---- every punch in the list: sparks, sweat, the flash on the frame, the red room */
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
      if (h.mag >= 0.2 && dtR >= 0) heavy = Math.max(heavy, clamp01(1 - dtR / 1.3));
    }
    const kk = clamp01(1 - Math.abs(dtA) / 0.12);
    if (h.on === "air" || (kk <= 0.01 && (dtA < 0 || dtA > 0.7))) return;
    const g = front(by, h.hand);
    let at: THREE.Vector3 | null = null;
    if (h.on === "head" && to) at = faceTo(to, g);
    else if (h.on === "glove" || h.on === "bag") at = g;
    else if (h.on === "parry" && to) at = to.gloveR;
    if (!at) return;
    if (kk > 0.01) {
      if (h.on === "glove") {
        // leather on leather: a pale spark on the guard, never the red of a blow that got through
        fx.push(<Glow key={`g${i}`} p={v3(at)} size={(0.3 + 1.6 * h.mag) * kk} color="#E4E3DE" alpha={0.8 * kk} />);
      } else if (h.mag < 0.065) {
        fx.push(<Glow key={`t${i}`} p={v3(at)} size={0.32 * kk} color="#E4E3DE" alpha={0.75 * kk} />);
      } else {
        fx.push(<Glow key={`im${i}`} p={v3(at)} size={0.75 * kk * Math.min(1.5, h.mag * 7)} alpha={kk * 0.9} />);
        fx.push(<Glow key={`im2${i}`} p={v3(at)} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
      }
    }
    const dir = new THREE.Vector3(h.by === "p" ? -1 : 1, 0, 0);
    if (h.on === "head" && h.mag >= 0.13 && to) fx.push(<Sweat key={`sw${i}`} p={to.headC} dir={dir} dt={dtA} seed={i + 1} n={Math.round(60 * h.mag) + 6} />);
    if (h.on === "bag") fx.push(<Sweat key={`bd${i}`} p={g} dir={new THREE.Vector3(0.6, 0, 0)} dt={dtA} seed={i + 3} n={9} color="#A39C8F" speed={0.45} />);
  });
  red += 0.6 * heavy * (1 - 0.7 * glare);

  /* ---- the mistake, wherever it happens: while a jab that ends in the air is out, the rest of
   * the way to his chin is red */
  let shortK = 0;
  if (hero && sp && PB && AB) {
    let best: T.Hit | null = null;
    let bd = 1e9;
    for (const h of T.HITS) {
      if (h.w !== w || h.by !== "p" || h.hand !== "L") continue;
      const d = Math.abs(aT - A(h.t));
      if (d < bd) {
        bd = d;
        best = h;
      }
    }
    if (best && best.on === "air") shortK = Math.pow(clamp01(sp.extL), 6);
  }
  const gapA = PB ? front(PB, "L") : null;
  const gapB = PB && AB && gapA ? faceTo(AB, gapA) : null;
  let gapAlpha = shortK * 0.95;
  let gapReveal = 1;
  let gapR = 0.011;
  let tape: { reveal: number; alpha: number; glow?: number } | null = null;

  /* ---- A · the hook: the tape, then the gap */
  if (w === "A") {
    const D = T.DA;
    const fr = win(t, D.tape, D.tape + 0.1, D.unfreeze, D.unfreeze + 0.25);
    if (fr > 0.01) tape = { reveal: ss(D.tape, D.tape + 0.6, t), alpha: fr };
    if (t > D.land1 - 0.3 && t < D.unfreeze + 0.3) {
      // during the stop the gap waits for «إنت اللي مقصّرها»
      gapAlpha = win(t, D.gap - 0.04, D.gap + 0.12, D.unfreeze, D.unfreeze + 0.2);
      gapReveal = ss(D.gap, D.gap + 0.32, t);
      gapR = 0.011 * (1 + 0.7 * clamp01(1 - Math.abs(t - D.pulse - 0.1) / 0.22));
    }
  }

  /* ---- B · the shoulder */
  if (w === "B" && PB && AB && hero && sp) {
    const D = T.DB;
    // from above: the line across your shoulders, and the ring your lead shoulder stands in
    const sh = (b: Bones) => [P(b.shL.x, b.shL.y + 0.06, b.shL.z), P(b.shR.x, b.shR.y + 0.06, b.shR.z)] as [V2, V2];
    const [l, r] = sh(PB);
    const bar1 = win(t, D.bar, D.bar + 0.18, D.barOut, D.barOut + 0.15);
    const bar2 = win(t, D.unfreeze + 0.25, D.unfreeze + 0.4, K.same - 0.3, K.same - 0.12);
    const turned = ss(0.1, 0.5, sp.pose.torsoYaw - 0.22);
    if (overhead) labels.push(<ShoulderBar key="bar" l={l} r={r} a={Math.max(bar1, bar2)} red={bar1 > bar2} lead={bar2 > bar1 ? turned : 0} />);
    const home = probeOf(rig, hero.at(A(bar1 > bar2 ? D.pin - 0.1 : D.turn - 0.1), 0.3), GS).shL;
    const pin = Math.max(win(t, D.pin, D.pin + 0.15, D.barOut, D.barOut + 0.15), bar2);
    if (overhead) labels.push(<ShoulderPin key="pin" home={P(home.x, home.y + 0.06, home.z)} now={l} a={pin} />);
    // the measure: frozen, the tape along the arm, then the red
    const fr = win(t, D.tape, D.tape + 0.1, D.unfreeze, D.unfreeze + 0.2);
    if (fr > 0.01 && !overhead) tape = { reveal: ss(D.tape, D.tape + 0.55, t), alpha: fr };
    if (t > D.tape && t < D.unfreeze + 0.3) {
      gapAlpha = win(t, D.gap - 0.04, D.gap + 0.12, D.unfreeze, D.unfreeze + 0.2);
      gapReveal = ss(D.gap, D.gap + 0.3, t);
      gapR = 0.011 * (1 + 0.7 * clamp01(1 - Math.abs(t - D.far - 0.1) / 0.25));
    }
    // «نفس الإيد… بتوصل أبعد»: the same tape, and it is there
    const ag = win(t, D.ghostFrom + 0.1, D.ghostFrom + 0.3, T.T_.TC - 0.14, T.T_.TC - 0.02);
    if (ag > 0.01 && !overhead) {
      tape = { reveal: ss(D.again - 0.12, D.again + 0.02, t), alpha: ag * ss(D.again - 0.14, D.again - 0.08, t), glow: clamp01(1 - Math.abs(t - D.again - 0.12) / 0.3) };
      const G = probeOf(rig, T.GHOST_B.at(1), GS);
      const gh = win(t, D.again + 0.05, D.again + 0.25, T.T_.TC - 0.14, T.T_.TC - 0.02);
      // where the same glove ended before the shoulder went with it: a tick in the air
      const g0 = front(G, "L");
      fx.push(<Gap key="gh" a={new THREE.Vector3(g0.x, g0.y - 0.2, g0.z)} b={new THREE.Vector3(g0.x, g0.y + 0.2, g0.z)} alpha={gh} color="#E4E3DE" r={0.007} />);
      const b0 = P3(g0);
      const b1 = P3(front(PB, "L"));
      labels.push(<Bracket key="gain" a={b0} b={b1} alpha={win(t, D.gain - 0.05, D.gain + 0.1, T.T_.TC - 0.14, T.T_.TC - 0.02)} t={t} at={D.gain} dy={150} />);
    }
  }

  /* ---- C · the way home */
  if (w === "C" && PB && AB && hero) {
    const D = T.DC;
    const R = { p: probeOf(rig, T.REST_C.p.at(1), GS), a: probeOf(rig, T.REST_C.a.at(1), GS) };
    const l0 = R.p.gloveL.clone();
    const l1 = faceTo(R.a, l0);
    // the line it went out on stays in the air
    const la = win(t, D.line - 0.1, D.line + 0.15, T.T_.TD - 0.2, T.T_.TD - 0.05);
    fx.push(<Gap key="line" a={l0} b={l1} alpha={0.8 * la} color="#E4E3DE" r={0.006} />);
    // where the glove has just been: red when it is under the line
    const pts: THREE.Vector3[] = [];
    const cols: string[] = [];
    for (let i = 0; i < 20; i++) {
      const g = i === 0 ? PB.gloveL : probeOf(rig, hero.at(aT - i * 0.022, 0.3), GS).gloveL;
      pts.push(g);
      const u = clamp01((l0.x - g.x) / Math.max(0.01, l0.x - l1.x));
      const ly = l0.y + (l1.y - l0.y) * u;
      cols.push(g.y < ly - 0.09 ? "#E3132D" : "#E4E3DE");
    }
    const moved = pts[0].distanceTo(pts[pts.length - 1]);
    fx.push(<Trail key="trail" pts={pts} color="#E4E3DE" colors={cols} alpha={la * clamp01(moved / 0.12)} r={0.016} />);
    // the place the glove should be, by the chin, while it hangs low
    const lowK = clamp01((l0.y - PB.gloveL.y - 0.14) / 0.14);
    fx.push(<GhostGlove key="home" p={R.p.gloveL} dir={R.p.dirL} gs={GS} alpha={lowK * win(t, D.empty - 0.2, D.empty, D.fix - 0.3, D.fix)} />);
    // the open face
    const ret = win(t, D.open - 0.05, D.open + 0.2, D.cross + 0.08, D.cross + 0.25);
    labels.push(<Reticle key="ret" p={P3(PB.headC)} a={ret} t={t} r={(90 * 4.2) / camD} />);
  }

  /* ---- D · the feet */
  let pulses: React.ReactNode[] = [];
  if (w === "D" && PB && AB && hero && sp) {
    const D = T.DD;
    const o0 = hero.at(A(T.T_.TD));
    const pins = win(t, D.pins, D.pins + 0.2, D.pinsOut, D.pinsOut + 0.2);
    for (const [i, f] of [o0.footL, o0.footR].entries()) floor.push(<Mark key={`pin${i}`} x={f[0]} z={f[1]} a={pins * 0.95} color="#E3132D" r={0.2} />);
    // the plumb line: where your head is, against where your feet are
    const pl = win(t, D.plumb - 0.1, D.plumb + 0.1, D.plumbOut, D.plumbOut + 0.2);
    const outside = PB.headC.x < sp.footL[0] - 0.12;
    fx.push(<Plumb key="pl" from={PB.headC} alpha={pl} color={outside ? "#E3132D" : "#E4E3DE"} />);
    floor.push(<FloorLine key="base" a={sp.footR as V2} b={sp.footL as V2} alpha={pl * 0.9} width={0.03} color={outside ? "#E3132D" : "#E4E3DE"} />);
    // the upright jab that ends in the air: measured
    const fr = win(t, D.air - 0.2, D.air - 0.1, D.airOut, D.airOut + 0.2);
    if (fr > 0.01) {
      // the tape lives only while the arm is out: when the glove comes home, blade and pin go together
      tape = { reveal: ss(D.air - 0.18, D.air + 0.12, t), alpha: fr * ss(0.5, 0.85, sp.extL) };
      gapR = 0.011 * (1 + 0.6 * clamp01(1 - Math.abs(t - K.inAir - 0.1) / 0.22));
    }
    // the small step: from where the lead foot stood to where it lands
    const ar = ss(D.arrow, D.arrow + 0.4, t);
    if (ar > 0.01) {
      floor.push(<Lane key="step" a={D.toe0} b={[D.toe1[0] - 0.1, D.toe1[1]]} reveal={ar} alpha={0.75} width={0.2} color="#E4E3DE" />);
      floor.push(<FloorArrow key="sa" p={[D.toe0[0] + (D.toe1[0] - 0.14 - D.toe0[0]) * ar, D.toe0[1]]} dir={[-1, 0]} size={0.34} alpha={ar} color="#E4E3DE" />);
      floor.push(<Mark key="t0" x={D.toe0[0]} z={D.toe0[1]} a={0.8 * ar} r={0.11} />);
    }
  }
  // a foot set down on purpose opens a ring on the canvas, the instant the glove arrives
  if (hero && sp)
    pulses = T.PLANTS.filter((p) => p.w === w).map((p, i) => {
      const k = (aT - A(p.t)) / 0.5;
      const o = hero.at(A(p.t) + 0.02);
      return <FloorPulse key={`fp${i}`} x={o.footL[0]} z={o.footL[1]} k={k} />;
    });

  /* ---- E · names over the two men */
  if (w === "E" && PB && AB) {
    const D = T.DE;
    const na = win(t, D.tags, D.tags + 0.2, D.tagsOut, D.tagsOut + 0.2);
    const ng = win(t, D.gTag, D.gTag + 0.2, D.tagsOut, D.tagsOut + 0.2);
    const [gx, gy] = P(PB.headC.x, PB.headC.y + 0.3, PB.headC.z);
    const [lx, ly] = P(AB.headC.x, AB.headC.y + 0.3, AB.headC.z);
    labels.push(<Tag key="ng" x={gx} y={gy} text="غولوفكين" a={ng} solid size={42} />);
    labels.push(<Tag key="nl" x={lx} y={ly} text="لوميو" a={na} size={42} />);
  }

  /* ---- F · the road the jab opens */
  if (w === "F" && sp && sa) {
    const D = T.DF;
    const ln = ss(D.lane, D.lane + 0.45, t);
    if (ln > 0.01) floor.push(<Lane key="road" a={[sp.pos[0] - 0.15, sp.pos[1]]} b={[sa.pos[0] - 0.5, sa.pos[1]]} reveal={ln} alpha={0.5} width={0.5} color="#E4E3DE" />);
  }

  /* ---- G · the bag stands where it hangs */
  if (isBag) {
    const a = ss(T.DG.pin, T.DG.pin + 0.25, t);
    floor.push(<Mark key="bagpin" x={T.BAG[0]} z={T.BAG[1]} a={a * 0.95} color="#E3132D" r={0.3} />);
  }

  const focusPt: [number, number] = sp ? sp.pos : sa ? sa.pos : [0, 0];
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const vignette = Math.max(w === "E" ? 0.42 : 0, 0.4 * frozen);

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
        {isMap ? (
          <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
        ) : (
          <>
            <GymFloor />
            <RopeRing cam={cam.pos} look={cam.target} logo={logo} open={isBag ? 1 : 0} />
            {floor}
            {pulses}
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {isBag ? <HeavyBag x={T.BAG[0]} z={T.BAG[1]} angle={T.bagAngle(t)} /> : null}
        {isBag ? <BlobShadow x={T.BAG[0]} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level + 0.5 * ovK} r={2.4 - 0.4 * ovK} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={110} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62} a={0.55} />
            <Fighter rig={rig} out={d.out} look={d.look} />
          </React.Fragment>
        ))}
        {tape && PB ? <Tape a={PB.shL} b={PB.gloveL} cam={cam.pos} reveal={tape.reveal} alpha={tape.alpha} glow={tape.glow ?? 0} /> : null}
        {gapA && gapB && !isBag ? <Gap a={gapA} b={gapB} alpha={gapAlpha} reveal={gapReveal} r={gapR} /> : null}
        {gapA && gapB && gapAlpha > 0.05 && gapReveal > 0.5 ? <Glow p={v3(gapA.clone().lerp(gapB, 0.5))} size={0.5} alpha={0.22 * gapAlpha} /> : null}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.62) }} /> : null}
      {vignette > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${vignette}) 80%)` }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          {labels}
          <HookTitle t={t} />
          <Tracker t={t} />
          <SyncChips t={t} at={T.DD.chips} together={T.DD.land3} tOut={T.T_.TE - 0.25} />
          <ProofCard t={t} />
          <JabCount t={t} />
          <HalfBar t={t} />
          <Place t={t} tIn={T.DJ.sendIn} tOut={T.DJ.sendOut} title="ابعتها لرفيقك" red />
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} />
          <WordmarkHit t={t} at={U.sparr} />
          <WordmarkHit t={t} at={U.mark2} hold={U.mark2Out - U.mark2} />
          <EndCard t={t} />
        </>
      )}
      <Grain />
      {!cover && hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: hitFlash * 0.27 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrJabReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrJabScene t={frame / T.FPS} />;
};

/** the cover: the measured jab, white along the arm and red the rest of the way */
export const SparrJabCover: React.FC = () => <SparrJabScene t={T.COVER_T} cover />;

export { K, U };
void JabActor;
