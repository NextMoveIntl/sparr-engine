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
import { Fighter, LOOKS, type Look } from "../SparrProAmReel/fighter";
import { HeavyBag, Mark, RopeRing } from "../SparrPressReel/props";
import { FloorBand, FloorPulse, HeadRing, ReachRing, RoundClock, Sweat, Trail, probeOf, type Bones } from "./props";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, CoverTitle, EndCard, Handle, HookTitle, PhoneScene, Place, Reticle, Tag, Tracker, WordmarkHit, YearChip } from "./ui";

/**
 * «خصمك أسرع منك؟» — a reach reel (knowledge first, Sparr once, late). No music. Two IK boxers in
 * the ring and one device: a round clock on the canvas whose red hand is his speed. Every
 * distance on screen is the rig's real one (scripts/_fast_probe.ts).
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("fast assets"));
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
    if (h.w !== w || h.mag < 0.1 || (h.on !== "head" && h.on !== "bag" && h.on !== "body")) return;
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
const MAY: Look = { body: "#D3CFC4", joint: "#2A2B2E", glove: "#17181A", gloss: 0.75, gloveScale: GS };
const JUD: Look = { body: "#55789E", joint: "#141C26", glove: "#E4E3DE", gloss: 0.5, gloveScale: GS };
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look };
type V2 = [number, number];
const v3 = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];
/** where the clock lies in each world: in front of the middle of the two men as the world starts */
const clockXZ = (w: T.WorldId): V2 => {
  const s = T.sceneOf(w);
  if (!s.p || !s.a) return [0, T.CLOCK.z];
  const p = s.p.pos();
  const a = s.a.pos();
  // the starting positions (pos() is where they END after authored steps); use the first frame
  const t0 = T.CUTS.find(([, id]) => id === w)![0];
  const P = s.p.at(s.W.at(t0)).pos;
  const A = s.a.at(s.W.at(t0)).pos;
  void p;
  void a;
  return [(P[0] + A[0]) / 2, (P[1] + A[1]) / 2 + T.CLOCK.z];
};

export const SparrFastScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const S = T.sceneOf(w);
  const hero = S.p;
  const mate = S.a;
  const aT = S.W.at(t);
  const A = (real: number) => S.W.at(real);
  const isMap = w === "P";
  const isBag = w === "H";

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
  cam = applyWhip(cam, cover ? 0 : whip.ang);
  if (!cover) cam = applyShake(cam, w, t);
  const P = projector(cam);
  const P3 = (v: THREE.Vector3) => P(v.x, v.y, v.z);
  const camD = cam.pos.distanceTo(cam.target);
  const overhead = cam.pos.y > 4;
  const ovK = ss(2.6, 5.0, cam.pos.y);

  /* ---- the room */
  let level = 0.85;
  let spot = 1.1;
  let red = 0.25;
  if (w === "B") {
    // the turn: on «وإنت عم تعطيه» the house goes down and one hard lamp stays on the two of them
    const k = ss(T.DB.turn - 0.05, T.DB.turn + 0.35, t);
    level = 0.85 - 0.33 * k;
    spot = 1.1 + 0.7 * k;
    red = 0.25 + 0.2 * k;
  } else if (w === "C") {
    level = 0.55;
    spot = 1.75;
    red = 0.4;
  } else if (w === "D") {
    level = 0.7;
    spot = 1.3;
    red = 0.42;
  } else if (w === "E") {
    level = 0.78;
    spot = 1.15;
    red = 0.25;
    // the late rounds: the house drops again, the haze thickens
    const k = ss(T.DE.clockIn, T.DE.clockIn + 0.5, t);
    level -= 0.16 * k;
    spot += 0.35 * k;
  } else if (w === "F") {
    level = 0.5;
    spot = 1.75;
    red = 0.45;
  } else if (w === "G") {
    level = 0.92;
    spot = 1.0;
    red = 0.15;
  } else if (w === "H") {
    level = 0.8;
    spot = 1.0;
    red = 0.1;
  } else if (w === "J") {
    level = 0.72;
    spot = 1.25;
    red = 0.4;
  }
  // slow motion: the room leans in (one lamp, the edges dark)
  let slowK = 0;
  for (const [s0, e0, r0] of S.W.segs) if (r0 < 0.5) slowK = Math.max(slowK, win(t, s0 - 0.05, s0 + 0.25, e0 - 0.2, e0 + 0.1));
  level -= 0.14 * slowK;
  spot += 0.35 * slowK;
  if (overhead) red = Math.min(red, 0);
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;

  /* ---- the men, and where their joints are */
  const draws: Draw[] = [];
  if (sp) draws.push({ key: "p", out: sp, look: w === "F" ? MAY : HERO });
  if (sa) draws.push({ key: "a", out: sa, look: w === "F" ? JUD : RIVAL });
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
  const labels: React.ReactNode[] = [];

  /* ---- every punch in the list: sparks, sweat, the flash on the frame, the red room, the trail */
  let hitFlash = 0;
  let heavy = 0;
  T.HITS.forEach((h, i) => {
    if (h.w !== w) return;
    const dtR = t - h.t;
    const dtA = aT - A(h.t);
    const byA = h.by === "p" ? hero : mate;
    const by = h.by === "p" ? PB : AB;
    const to = h.by === "p" ? AB : PB;
    if (!by || !byA) return;
    // his fast hand leaves a red trail while it travels, and a moment after
    const slow = h.slow ?? 1;
    if (h.trail && dtA > -0.19 * slow && dtA < 0.16) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k < 14; k++) {
        const ta = aT - k * 0.014 * slow;
        if (ta < A(h.t) - 0.2 * slow) break;
        const b = k === 0 ? by : probeOf(rig, byA.at(ta, h.by === "p" ? 0.3 : 1.7), GS);
        pts.push(h.hand === "L" ? b.gloveL : b.gloveR);
      }
      const moved = pts.length > 1 ? pts[0].distanceTo(pts[pts.length - 1]) : 0;
      if (moved > 0.08) fx.push(<Trail key={`tr${i}`} pts={pts} color="#E3132D" alpha={0.85 * clamp01(1 - Math.max(0, dtA) / 0.16) * clamp01(moved / 0.25)} r={0.024} />);
    }
    if (h.on === "head" && h.mag >= 0.12) {
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(dtR) / 0.07) * Math.min(1, h.mag / 0.2) * (S.W.rate(h.t) < 0.5 ? 0.6 : 1));
      if (h.mag >= 0.2 && dtR >= 0) heavy = Math.max(heavy, clamp01(1 - dtR / 1.3));
    }
    if (h.on === "body" && h.mag >= 0.12) hitFlash = Math.max(hitFlash, 0.5 * clamp01(1 - Math.abs(dtR) / 0.07));
    // a spark lasts a tenth of a second of REAL time, slowed or not
    const kk = Math.min(clamp01(1 - Math.abs(dtA) / 0.12), clamp01(1 - Math.abs(dtR) / 0.16));
    if (h.on === "air" || (kk <= 0.01 && (dtA < 0 || dtA > 0.7))) return;
    const g = front(by, h.hand);
    let at: THREE.Vector3 | null = null;
    if (h.on === "head" && to) at = faceTo(to, g);
    else if (h.on === "glove" || h.on === "bag" || h.on === "body") at = g;
    else if (h.on === "parry" && to) at = (h.by === "p" ? to.gloveR : to.gloveR).clone().lerp(g, 0.5);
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
  red += 0.6 * heavy * (1 - 0.7 * glare);

  /* ---- the clock */
  const clk = T.clockAt(t);
  const [cx0, cz0] = clockXZ(w);
  // fix round 1: type never sits on the dial. Drop the captions whenever the dial (as projected) reaches
  // the caption band, not only once the lens is high
  const dialY = (() => {
    if (clk.a <= 0.01 || (isMap || isBag)) return null;
    const ys = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => P(cx0 + T.CLOCK.R * Math.cos((i * Math.PI) / 4), 0.03, cz0 + T.CLOCK.R * Math.sin((i * Math.PI) / 4))[1]);
    return [Math.min(...ys), Math.max(...ys)];
  })();
  const capDrop = (clk.a > 0.3 && cam.pos.y > 2.2 && !(isMap || isBag)) || (!!dialY && dialY[1] > 1270 && dialY[0] < 1410);
  // as far as the dial needs, never past the bottom 350 px (520 - 170)
  const capLow: number = capDrop ? (dialY ? Math.min(170, Math.max(140, dialY[1] - 1250)) : 140) : 0;

  /* ---- B · what his speed needs: the room on the canvas, the ring round your head */
  if (w === "B" && PB && AB && sp && sa) {
    const D = T.DB;
    const both = clamp01(1 - Math.abs(t - D.bothPulse - 0.1) / 0.35);
    const ln = win(t, D.lane, D.lane + 0.35, D.laneOut, D.laneOut + 0.3);
    if (ln > 0.01) {
      const a0: V2 = [sa.pos[0] + 0.12, sa.pos[1]];
      const b0: V2 = [sp.pos[0] - 0.05, sp.pos[1]];
      floor.push(<FloorBand key="room" a={a0} b={b0} reveal={ss(D.lane, D.lane + 0.45, t)} alpha={0.75 + 0.25 * both} width={0.34} />);
    }
    const hr = win(t, D.headRing, D.headRing + 0.25, D.laneOut, D.laneOut + 0.3);
    if (hr > 0.01) fx.push(<HeadRing key="hr" p={PB.headC} a={hr} empty={0} r={0.17 * (1 + 0.12 * both)} cam={cam.pos} />);
  }

  /* ---- C · the end of his hand: his reach on the canvas */
  if (w === "C" && AB && sa && sp) {
    const D = T.DC;
    const a = win(t, D.ring, D.ring + 0.3, D.ringOut, D.ringOut + 0.2);
    const edge = clamp01(1 - Math.abs(t - D.edge - 0.1) / 0.35);
    floor.push(<ReachRing key="reach" x={sa.pos[0]} z={sa.pos[1]} r={T.D_JAB} a={a} reveal={ss(D.ring, D.ring + 0.6, t)} pulse={edge} />);
    if (edge > 0.01) for (const [k, f] of [sp.footL, sp.footR].entries()) floor.push(<Mark key={`ef${k}`} x={f[0]} z={f[1]} a={edge * 0.9} color="#E3132D" r={0.14} />);
    // inside the ring (on his chest) or outside it: a bone mark under you
    const inside = win(t, D.inAt, D.inAt + 0.15, D.outStep, D.outStep + 0.1) + win(t, D.backIn + 0.6, D.backIn + 0.75, D.ringOut, D.ringOut + 0.2);
    const outside = win(t, D.outAt, D.outAt + 0.15, D.backIn, D.backIn + 0.1);
    const m = Math.max(inside, outside);
    if (m > 0.01) floor.push(<Mark key="you" x={sp.pos[0]} z={sp.pos[1]} a={m * 0.85} color="#E4E3DE" r={0.2} />);
  }

  /* ---- D · the ring round your head: fixed where the head stands */
  if (w === "D" && PB && hero) {
    const D = T.DD;
    const home = probeOf(rig, hero.at(A(D.ringIn)), GS).headC;
    const a = win(t, D.ringIn, D.ringIn + 0.3, D.ringOut, D.ringOut + 0.2);
    const off = Math.hypot(PB.headC.y - home.y, PB.headC.z - home.z, (PB.headC.x - home.x) * 0.5);
    // pale only when YOU moved it: inside a slip, not when a punch knocks it back
    const slipping = D.slips.some((s0) => A(t) > A(s0) - 0.3 && A(t) < A(s0) + 0.35); // action time: the slowed miss holds
    const held = t >= D.paleFrom ? ss(D.paleFrom, D.paleFrom + 0.2, t) : 0; // the last miss: pale until the cut
    const empty = Math.max(slipping ? ss(0.07, 0.13, off) : 0, held);
    fx.push(<HeadRing key="hr" p={home} a={a} empty={empty} cam={cam.pos} r={0.145} />);
    // a dashed thread from the ring to where the head went
    if (empty > 0.3 && a > 0.1) fx.push(<Trail key="hthread" pts={[PB.headC, home]} color="#E4E3DE" alpha={0.5 * empty * a} r={0.006} />);
  }

  /* ---- E · his feet: a pulse under every hop, smaller as the legs get heavy */
  if (w === "E" && mate && sa) {
    for (const [i, hp] of T.HOPS.entries()) {
      const k = (t - hp.t) / 0.5;
      if (k <= 0 || k >= 1) continue;
      const o = mate.at(A(hp.t));
      for (const [j, f] of [o.footL, o.footR].entries()) floor.push(<FloorPulse key={`hop${i}${j}`} x={f[0]} z={f[1]} k={k} r={0.12 + 0.38 * hp.k} color={hp.k > 0.6 ? "#E4E3DE" : "#E3132D"} />);
    }
  }

  /* ---- F · names over the two men */
  if (w === "F" && PB && AB) {
    const D = T.DF;
    const nm = win(t, D.tagMay, D.tagMay + 0.2, D.tagsOut, D.tagsOut + 0.2);
    const nj = win(t, D.tagJud, D.tagJud + 0.2, D.tagsOut, D.tagsOut + 0.2);
    const [mx, my] = P(PB.headC.x, PB.headC.y + 0.32, PB.headC.z);
    const [jx, jy] = P(AB.headC.x, AB.headC.y + 0.32, AB.headC.z);
    labels.push(<Tag key="nm" x={mx} y={my} text="مايويذر" a={nm} solid size={42} />);
    labels.push(<Tag key="nj" x={jx} y={jy} text="جودا" a={nj} size={42} />);
  }

  /* ---- H · the bag never answers */
  if (isBag) {
    const a = ss(T.K.answersB - 0.1, T.K.answersB + 0.2, t);
    floor.push(<Mark key="bagpin" x={T.BAG[0]} z={T.BAG[1]} a={a * 0.9} color="#E3132D" r={0.3} />);
  }

  /* ---- J · the frame-0 hit gets its sight while the send line is up */
  if (w === "J" && PB) {
    const ret = win(t, T.K.hisHandJ, T.K.hisHandJ + 0.2, T.K.beats + 0.4, T.K.beats + 0.6);
    labels.push(<Reticle key="ret" p={P3(PB.headC)} a={ret * 0.9} t={t} r={(80 * 4.2) / camD} />);
  }

  const focusPt: [number, number] = sp && sa ? [(sp.pos[0] + sa.pos[0]) / 2, (sp.pos[1] + sa.pos[1]) / 2] : sp ? sp.pos : [0, 0];
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const vignette = Math.max(w === "F" || w === "C" ? 0.42 : 0, 0.45 * slowK, w === "B" ? 0.42 * ss(T.DB.turn, T.DB.turn + 0.4, t) : 0);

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
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {isBag ? <HeavyBag x={T.BAG[0]} z={T.BAG[1]} angle={T.bagAngle(t)} /> : null}
        {isBag ? <BlobShadow x={T.BAG[0]} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1] + 0.3 * ovK} a={0.06 * level + 0.5 * ovK} r={2.4 - 0.3 * ovK} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={110 + Math.round(80 * slowK)} /> : null}
        {!isMap && !isBag ? <RoundClock x={cx0} z={cz0} R={T.CLOCK.R} s={clk} t={t} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62} a={0.55} />
            <Fighter rig={rig} out={d.out} look={d.look} />
          </React.Fragment>
        ))}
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
          <YearChip t={t} tIn={T.DF.year} tOut={T.DF.tagsOut} text="٢٠٠٦" />
          <Place t={t} tIn={T.DJ.sendIn} tOut={T.DJ.sendOut} title="ابعثها لصاحبك" red />
          <PhoneScene t={t} />
          <Handle t={t} />
          {t < U.endIn ? <Captions t={t} low={capLow} /> : null}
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

export const SparrFastReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrFastScene t={frame / T.FPS} />;
};

/** the cover: the race on the clock, his lap rung and yours two thirds round */
export const SparrFastCover: React.FC = () => <SparrFastScene t={T.COVER_T} cover />;

export { K, U };
