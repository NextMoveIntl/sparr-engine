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
import { Fighter, LOOKS, bonesOf, type Look } from "../SparrProAmReel/fighter";
import type { PressActor } from "../SparrPressReel/actor";
import { FloorArrow, Mark, RopeRing } from "../SparrPressReel/props";
import { BAG_MID_Y, BAG_RADIUS, Bag, Pin } from "./props";
import { PSHOTS, SHOTS, paneCam } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { BigLine, Captions, Chips, Counter, CoverExtras, Dist, EndCard, Handle, HookSeam, Ok, Opening, PhoneScene, Place, Plan, Plate, Power, QuoteCard, RoundClock, Rounds, Seam, Tag, Tracker, WordmarkHit } from "./ui";

/**
 * «كيس ولا سبارينغ؟» — an audience reel (knowledge first, Sparr once, late; Reel Playbook §0).
 * No music. The picture is the frame cut in two: the bag above, sparring below, and the same man
 * throwing the same punch in both. What the bag never teaches is the difference between the halves.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("bag assets"));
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
/** a blow that is meant — or the bag taking one — knocks the lens: short, decaying, pure in t */
const applyShake = (cam: Cam, men: PressActor[], extra: [number, number][], t: number, scale: number): Cam => {
  let sx = 0;
  let sy = 0;
  const knock = (t0: number, mag: number, seed: number) => {
    const dt = t - t0;
    if (mag < 0.1 || dt < 0 || dt > 0.5) return;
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

const HERO: Look = { ...LOOKS.proHero, gloveScale: 1.16 };
const RIVAL: Look = { ...LOOKS.proRival, gloveScale: 1.16 };
const GONE: Look = { body: "#E4E3DE", joint: "#E4E3DE", glove: "#E4E3DE", gloss: 0.1, gloveScale: 1.16 };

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
type Draw = { key: string; out: ActorOut; look: Look; opacity?: number };

const Pane: React.FC<{ t: number; id: T.WorldId; top: number; height: number; mode: Mode; assets: Assets; cover: boolean }> = ({ t, id, top, height, mode, assets, cover }) => {
  const { rig, map, logo } = assets;
  const W = 1080;
  const H = height;
  const world = T.WORLDS[id];
  const hero = world.p;
  const mate = world.a;
  const men = T.menOf(world);
  const isMap = world.kind === "map";
  const isBag = world.kind === "bag";
  const full = mode === "full";
  const maxY = full ? 1500 : H - 40;

  const sp = hero ? hero.at(t, 0.3) : null;
  const sa = mate ? mate.at(t, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): V2 => {
    if (Array.isArray(f)) return f;
    const hp = hero ? hero.at(ts).pos : ([0, 0] as V2);
    const op = mate ? mate.at(ts).pos : hp;
    if (f === "H") return hp as V2;
    if (f === "O") return op as V2;
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!hero || !mate) return 0;
    const a = hero.at(ts).pos;
    const b = mate.at(ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = cover ? { ang: 0, blur: 0 } : whipAt(t);
  let cam = full ? camAt(SHOTS[id]!, t, focus, span, 0.8) : paneCam(PSHOTS[id]!, t, focus, W / H);
  cam = applyWhip(cam, whip.ang);
  if (!cover) cam = applyShake(cam, men, world.shakes, t, full ? 1 : 0.7);
  const P = projector(cam, W, H);
  const camD = cam.pos.distanceTo(cam.target);
  const overhead = cam.pos.y > 6;

  /* ---- the room: the bag's world is the gym with the lights on; the ring is one lamp and a red rim */
  let level = isBag ? 0.95 : full ? 0.6 : 0.72;
  let spot = isBag ? 1.0 : 1.5;
  let red = isBag ? -0.2 : 0.42;
  let vignette = isBag ? 0 : 0.25;
  if (id === "R1") {
    const turn = ss(K.changes - 0.1, K.changes + 0.4, t);
    red = 0.25 + 0.2 * turn;
    const stop = ss(T.DR1.stop, T.DR1.stop + 0.5, t);
    level = 0.6 - 0.32 * stop;
    spot = 1.5 + 0.5 * stop;
    red -= 0.5 * stop;
    vignette = 0.25 + 0.3 * stop;
  } else if (id === "R6") {
    level = 0.42;
    spot = 1.75;
    red = 0.48;
    vignette = 0.42;
  } else if (id === "G") {
    const down = ss(T.DG.down, T.DG.down + 1.2, t);
    level = 1.1 - 0.4 * down;
    spot = 0.9 + 0.5 * down;
    red = -0.3;
    vignette = 0.2 * down;
  } else if (id === "Z") {
    level = 0.8;
    spot = 1.3;
    red = 0.3;
  } else if (id === "B1") {
    // «مرعبة»: the room leans in
    const big = ss(T.DB1.load, T.DB1.big, t);
    level = 0.95 - 0.25 * big;
    spot = 1.0 + 0.5 * big;
    red = -0.2 + 0.5 * big;
    vignette = 0.3 * big;
  }
  if (overhead) red = Math.min(red, 0);
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;
  let hitFlash = 0;
  let heavy = 0;
  for (const m of men)
    for (const p of m.pushes) {
      if (p.mag < 0.12) continue;
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - p.t) / 0.07) * Math.min(1, p.mag / 0.2));
      if (p.mag >= 0.19 && t >= p.t) heavy = Math.max(heavy, clamp01(1 - (t - p.t) / 1.3));
    }
  for (const [t0, amp] of world.hits) if (amp >= 0.2) hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - t0) / 0.07) * 0.8);
  red += 0.6 * heavy * (1 - 0.7 * glare);
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const focusPt: V2 = isBag ? [(T.HX + T.BAG[0]) / 2, 0] : sp ? (sp.pos as V2) : [0, 0];

  /* ---- the men */
  const draws: Draw[] = [];
  if (sp) draws.push({ key: "p", out: sp, look: HERO });
  if (sa && id !== "G") draws.push({ key: "a", out: sa, look: RIVAL });

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const PB = sp ? bonesOf(rig, sp) : null;
  const AB = sa ? bonesOf(rig, sa) : null;
  const PBh = PB ? PB.head.clone() : null;
  const PBc = PB ? PB.chest.clone() : null;
  const PBgR = PB ? PB.gloveR.clone() : null;
  const PBgL = PB ? PB.gloveL.clone() : null;
  const ABh = AB ? AB.head.clone() : null;
  const ABc = AB ? AB.chest.clone() : null;

  /* ---- every landed blow */
  const menNow: [PressActor | null, THREE.Vector3 | null, string][] = [
    [hero, PBh, "p"],
    [mate, ABh, "a"],
  ];
  for (const [a, hd, k] of menNow) {
    if (!a || !hd) continue;
    a.pushes.forEach((p, i) => {
      const kk = clamp01(1 - Math.abs(t - p.t) / 0.12);
      if (kk <= 0.01 || p.mag <= 0) return;
      if (p.mag < 0.05) {
        fx.push(<Glow key={`t${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.3 * kk} color="#E4E3DE" alpha={0.7 * kk} />);
      } else {
        fx.push(<Glow key={`im${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.75 * kk * Math.min(1.5, p.mag * 7)} alpha={kk * 0.9} />);
        fx.push(<Glow key={`im2${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
      }
    });
  }
  const headPx = (v: THREE.Vector3, dy = 0.5) => P(v.x, v.y + dy, v.z);
  const dimNow = T.DIM[id]?.at(t) ?? 0;

  /* ---- the bag */
  const ang = isBag ? T.bagAngle(world, t) : 0;
  const jolt = isBag ? T.bagJolt(world, t) : 0;
  if (isBag && sp && PBgR && PBgL && jolt > 0.02) {
    const g = sp.extR > sp.extL ? PBgR : PBgL;
    fx.push(<Glow key="bagim" p={[g.x - 0.05, g.y, g.z]} size={0.55 * jolt} color="#E4E3DE" alpha={0.75 * jolt} />);
    fx.push(<Glow key="bagim2" p={[g.x - 0.05, g.y, g.z]} size={0.9 * jolt} alpha={0.35 * jolt} />);
  }
  /** the bag he is used to, standing where the man was */
  const ghost = (key: string, at: V2, a: number) => {
    if (a <= 0.01) return;
    floor.push(<Bag key={key} x={at[0]} z={at[1]} angle={0} ghost={a} />);
    floor.push(<Pin key={key + "p"} x={at[0]} z={at[1]} a={a * 0.7} r={0.26} />);
  };
  /** the metres between two points at chest height, drawn on the frame */
  const tape = (key: string, a3: THREE.Vector3, b3: THREE.Vector3, m: number, a: number, o: { red?: boolean; lock?: boolean } = {}) => {
    if (a <= 0.01) return;
    const A = P(a3.x, a3.y, a3.z);
    const B = P(b3.x, b3.y, b3.z);
    labels.push(<Rule key={key} a={A} b={B} alpha={a} red={o.red} />);
    labels.push(<Dist key={key + "d"} x={(A[0] + B[0]) / 2} y={(A[1] + B[1]) / 2 - 64} m={m} a={a} red={o.red} lock={o.lock} maxY={maxY} />);
  };
  const gap = () => (sp && sa ? Math.hypot(sp.pos[0] - sa.pos[0], sp.pos[1] - sa.pos[1]) : 0);
  const bagGap = () => (sp ? Math.hypot(sp.pos[0] - T.BAG[0], sp.pos[1] - T.BAG[1]) : 0);
  const bagPoint = (y: number) => new THREE.Vector3(T.BAG[0] + BAG_RADIUS, y, T.BAG[1]);

  /* ---- B1 · the man who owns the bag */
  if (id === "B1" && PBgR) {
    const ch = (hero as PressActor).charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="load" p={[PBgR.x, PBgR.y, PBgR.z]} size={0.5 * ch} alpha={0.55 * ch} />);
    labels.push(<Rounds key="rounds" t={t} />);
    labels.push(<Power key="power" t={t} />);
  }

  /* ---- R1 · his first round */
  if (id === "R1") {
    const D = T.DR1;
    ghost("gh", D.ghost, win(t, D.ghostIn, D.ghostIn + 0.25, D.ghostOut, D.ghostOut + 0.4));
    labels.push(<RoundClock key="clock" t={t} />);
  }

  /* ---- B2 / R2 · the two worlds, named */
  if (id === "B2" || id === "R2") {
    const a = ss(T.D2.tags - 0.05, T.D2.tags + 0.2, t);
    labels.push(<Plate key="pl" text={id === "B2" ? "الكيس" : "السبارينغ"} a={a} y={id === "B2" ? 130 : 24} />);
  }

  /* ---- B3 · the bag's world */
  if (id === "B3" && sp && PBc) {
    const D = T.DB3;
    floor.push(<Pin key="pin" x={T.BAG[0]} z={T.BAG[1]} a={win(t, D.pin, D.pin + 0.3, D.pinOut, D.pinOut + 0.4)} />);
    const la = win(t, D.line, D.line + 0.2, D.lineOut, D.lineOut + 0.25);
    tape("tp", bagPoint(PBc.y), PBc, bagGap(), la);
    labels.push(<Chips key="ca" t={t} at={D.chipsA} items={["المسافة", "السرعة", "التوقيت"]} tOut={D.chipsAOut} y={205} />);
    labels.push(<Chips key="cb" t={t} at={D.chipsB} items={["قوّتك", "تكنيكك", "لياقتك"]} tOut={D.chipsBOut} y={205} />);
    labels.push(<Counter key="cnt" t={t} hits={world.hits.filter(([x]) => x <= t).length} />);
    if (PBgR) {
      const ch = (hero as PressActor).charge.at(t);
      if (ch > 0.02) fx.push(<Glow key="load" p={[PBgR.x, PBgR.y, PBgR.z]} size={0.45 * ch} alpha={0.5 * ch} />);
    }
  }

  /* ---- R3 · sparring's world */
  if (id === "R3" && sp && sa && PBc && ABc && ABh) {
    const D = T.DR3;
    // where he was, a moment ago
    D.path.slice(0, 2).forEach((p, i) => {
      const at = 30.08 + i * 0.4;
      const a = win(t, at + 0.1, at + 0.3, D.trailOut, D.trailOut + 0.4);
      floor.push(<Mark key={`was${i}`} x={p[0]} z={p[1]} a={a * 0.8} r={0.2} />);
      const n = D.path[i + 1];
      floor.push(<FloorArrow key={`go${i}`} p={[(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]} dir={[n[0] - p[0], n[1] - p[1]]} size={0.26} color="#E4E3DE" alpha={a} />);
    });
    const [rx, ry] = headPx(ABh, 0.46);
    labels.push(<Tag key="read" x={rx} y={ry} text="قرأها" a={win(t, D.read, D.read + 0.16, D.readOut, D.readOut + 0.2)} size={48} maxY={maxY} />);
    const g = gap();
    tape("tp", ABc, PBc, g, win(t, D.line, D.line + 0.2, D.lineOut, D.lineOut + 0.25), { red: g > 1.3 || g < 0.8 });
    // the opening: his right hand is down for one second
    const oa = win(t, D.open - 0.05, D.open + 0.12, D.openOut, D.openOut + 0.2);
    const open = t < D.shut;
    const [ox, oy] = P(ABh.x, ABh.y + 0.02, ABh.z);
    labels.push(<Opening key="op" x={ox} y={oy} a={oa} open={open} k={1 - (t - D.open) / (D.shut - D.open)} size={170} />);
  }

  /* ---- B4 / R4 · how to punch, how to fight */
  if (id === "B4") {
    labels.push(
      <BigLine
        key="hit"
        t={t}
        words={[
          [K.how, "كيف"],
          [K.toHit, "تضرب"],
        ]}
        out={T.D4.out}
        y={H - 186}
      />,
    );
  }
  if (id === "R4") {
    labels.push(
      <BigLine
        key="fight"
        t={t}
        words={[
          [K.how2, "كيف"],
          [K.toFight, "تقاتل"],
        ]}
        out={T.D4.out}
        red
        y={22}
      />,
    );
  }

  /* ---- B5 / R5 · three things */
  if ((id === "B5" || id === "R5") && sp && PBc && PBh) {
    const D = T.D5;
    const bag = id === "B5";
    const lit = 1 - dimNow / 0.62;
    labels.push(<Plate key="pl" text={bag ? "على الكيس" : "قدّام لاعب"} a={win(t, D.one - 0.2, D.one + 0.1, D.out, D.out + 0.2) * (0.45 + 0.55 * lit)} y={bag ? 214 : 24} on={lit > 0.5} />);
    // one: the distance
    const a1 = win(t, D.topOn1, D.topOn1 + 0.25, D.two - 0.35, D.two - 0.1) * (0.35 + 0.65 * lit);
    if (bag) tape("tp", bagPoint(PBc.y), PBc, bagGap(), a1, { lock: t >= D.lock });
    else if (ABc) {
      const g = gap();
      tape("tp", ABc, PBc, g, a1, { red: g > 1.3 || g < 0.85 });
    }
    // two: the hand that comes back low leaves this open
    const [hx, hy] = P(PBh.x, PBh.y + 0.02, PBh.z);
    for (const [i, [d0, d1]] of T.LOW.entries()) {
      const a = win(t, d0, d0 + 0.15, d1 - 0.1, d1 + 0.15) * (0.3 + 0.7 * lit);
      const hit = !bag && i === 1 ? clamp01(1 - Math.abs(t - D.punished) / 0.3) : 0;
      labels.push(<Opening key={`low${i}`} x={hx} y={hy} a={a} open={bag || i === 0 || t < D.punished} size={168} hit={hit} />);
    }
    // three: when it is open
    const a3 = win(t, D.topOn3, D.topOn3 + 0.25, D.out, D.out + 0.2) * (0.35 + 0.65 * lit);
    if (bag) {
      const [bx, by] = P(T.BAG[0], BAG_MID_Y + 0.22, T.BAG[1]);
      labels.push(<Opening key="open" x={bx} y={by} a={a3} open size={168} />);
    } else if (ABh) {
      const [ox, oy] = P(ABh.x, ABh.y + 0.02, ABh.z);
      const isOpen = t >= D.open && t < D.shut;
      const hit = clamp01(1 - Math.abs(t - D.land) / 0.25);
      labels.push(<Opening key="open" x={ox} y={oy} a={a3 * ss(D.shutFrom - 0.1, D.shutFrom + 0.15, t)} open={isOpen} k={1 - (t - D.open) / (D.shut - D.open)} size={168} hit={hit} />);
    }
  }

  /* ---- R6 · a plan, until */
  if (id === "R6" && PBh) {
    const [px, py] = headPx(PBh, 0.42);
    labels.push(<Plan key="plan" x={px} y={py} t={t} />);
  }

  /* ---- B7 / R7 · both matter */
  if ((id === "B7" || id === "R7") && sp && PBgR && PBh) {
    const D = T.D7;
    const bag = id === "B7";
    const lit = 1 - Math.min(1, dimNow / 0.62);
    labels.push(<Plate key="pl" text={bag ? "الكيس" : "السبارينغ"} a={0.45 + 0.55 * lit} y={bag ? 130 : 24} on={lit > 0.5} />);
    labels.push(<Ok key="ok" t={t} at={bag ? D.okTop : D.okBot} out={D.okOut} y={bag ? 300 : 430} />);
    // the weapon: the bag puts it in the glove, sparring is where it goes off
    const gl = ss(D.glow, D.glow + 0.9, t) * (1 - ss(D.out - 0.3, D.out, t));
    if (gl > 0.02) {
      const pulse = 0.85 + 0.15 * Math.sin(t * 9);
      fx.push(<Glow key="wp" p={[PBgR.x, PBgR.y, PBgR.z]} size={0.46 * gl * pulse} alpha={0.6 * gl} />);
      fx.push(<Glow key="wp2" p={[PBgR.x, PBgR.y, PBgR.z]} size={0.2 * gl} color="#FFFFFF" alpha={0.5 * gl} />);
    }
    if (!bag) {
      ghost("gh", D.ghost, win(t, D.ghostIn, D.ghostIn + 0.25, D.ghostOut - 0.4, D.ghostOut));
      const [hx, hy] = P(PBh.x, PBh.y + 0.02, PBh.z);
      D.again.forEach((at, i) => {
        const a = win(t, at - 0.34, at - 0.2, at + 0.3, at + 0.5);
        labels.push(<Opening key={`ag${i}`} x={hx} y={hy} a={a} open={t < at} size={168} hit={clamp01(1 - Math.abs(t - at) / 0.25)} />);
      });
    }
  }

  /* ---- G · a bag in every gym; the man opposite is missing */
  if (id === "G" && sa && ABh) {
    const D = T.DG;
    T.GYM_BAGS.forEach(([x, z], i) => {
      const at = D.bagsFrom + (i / T.GYM_BAGS.length) * (D.bagsTo - D.bagsFrom);
      const a = win(t, at, at + 0.16, D.down + 0.6, D.down + 1.4);
      const sw = 0.03 * Math.sin(t * 1.5 + i * 1.3);
      floor.push(<Bag key={`gb${i}`} x={x} z={z} angle={sw} />);
      floor.push(<Pool key={`pb${i}`} x={x} z={z} a={0.55 * a} r={1.3} />);
      floor.push(<Pin key={`pn${i}`} x={x} z={z} a={a} r={0.4} />);
    });
    const ga = ss(D.ghost, D.ghost + 0.5, t);
    draws.push({ key: "a", out: sa, look: GONE, opacity: 0.2 * ga });
    const [qx, qy] = headPx(ABh, 0.44);
    labels.push(<Tag key="q" x={qx} y={qy} text="؟" a={ss(D.q, D.q + 0.2, t)} red size={64} maxY={maxY} />);
  }

  /* ---- J · the bag champion */
  if (id === "J" && PBh && PBgR) {
    const D = T.DJ;
    const [hx, hy] = headPx(PBh, 0.44);
    labels.push(<Tag key="champ" x={hx + 190} y={hy + 150} text="بطل الكيس" a={win(t, D.champ, D.champ + 0.18, D.champOut, D.champOut + 0.15)} solid size={46} maxY={maxY} />);
    const ch = (hero as PressActor).charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="load" p={[PBgR.x, PBgR.y, PBgR.z]} size={0.5 * ch} alpha={0.55 * ch} />);
  }

  /* ---- Z · the gloves meet */
  if (id === "Z" && PBgL) {
    const k = clamp01(1 - Math.abs(t - T.DZ.touch) / 0.14);
    if (k > 0.01) fx.push(<Glow key="touch" p={[PBgL.x - 0.08, PBgL.y, PBgL.z]} size={0.5 * k} color="#E4E3DE" alpha={0.8 * k} />);
  }

  const bagsA = id === "G" ? 1 : full ? 1 : 0.6;
  // «مستحيل»: for a breath the bag's half is told no
  const no = id === "B5" ? win(t, T.D5.no, T.D5.no + 0.1, T.D5.no + 0.35, T.D5.noOut) : 0;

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
        <fog attach="fog" args={["#0D0D0E", camD + (isMap ? 14 : id === "G" ? 12 : 5), camD + (isMap ? 70 : id === "G" ? 40 : 20)]} />
        <CameraRig cam={cam} aspect={W / H} />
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
        {!isMap ? <Bags t={t} alpha={bagsA} /> : null}
        {isBag ? <Bag x={T.BAG[0]} z={T.BAG[1]} angle={ang} jolt={jolt} t={t} /> : null}
        {isBag ? <BlobShadow x={T.BAG[0] - Math.sin(ang) * 1.6} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={full ? 110 : 60} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key + (d.opacity !== undefined ? "g" : "")}>
            {d.opacity === undefined ? <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62} a={0.55} /> : null}
            <Fighter rig={rig} out={d.out} look={d.look} opacity={d.opacity ?? 1} />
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
      {no > 0.01 ? <div style={{ position: "absolute", inset: 0, background: C.red, opacity: 0.2 * no, mixBlendMode: "multiply" }} /> : null}
      {no > 0.01 ? <div style={{ position: "absolute", inset: 0, border: `8px solid ${C.red}`, opacity: no, boxSizing: "border-box" }} /> : null}
      {cover ? null : labels}
      {!cover && hitFlash > 0.01 ? <div style={{ position: "absolute", inset: 0, backgroundColor: C.bone, opacity: hitFlash * 0.27 }} /> : null}
    </div>
  );
};

/* ---------------------------------------------------------------- scene -- */

export const SparrBagScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const seg = T.segAt(t);
  const split = !!seg.bot;
  const sh = seg.seam ?? T.SEAM;
  const st = T.seamTop(sh);
  const hook = sh === T.SEAM_HOOK;
  const flash = split && !hook ? clamp01(1 - Math.abs(t - T.D2.tags - 0.05) / 0.25) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Pane key="main" t={t} id={seg.top} top={0} height={split ? st : 1920} mode={split ? "top" : "full"} assets={assets} cover={cover} />
      {split ? <Pane key="sub" t={t} id={seg.bot as T.WorldId} top={st + sh} height={1920 - st - sh} mode="bot" assets={assets} cover={cover} /> : null}
      {split ? <Seam top={st} h={sh} flash={flash} /> : null}
      {split && hook ? <HookSeam t={t} top={st} h={sh} cover={cover} /> : null}
      {cover ? (
        <CoverExtras />
      ) : (
        <>
          <Tracker t={t} />
          <QuoteCard t={t} />
          <Place t={t} tIn={T.DJ.sendIn} tOut={T.DJ.sendOut} title="ابعتها له" red />
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} seg={seg} />
          <EndCard t={t} />
          <WordmarkHit t={t} />
        </>
      )}
      <Grain />
    </AbsoluteFill>
  );
};

export const SparrBagReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrBagScene t={frame / T.FPS} />;
};

/** the cover: the hook's frame */
export const SparrBagCover: React.FC = () => <SparrBagScene t={T.COVER_T} cover />;

export { K, U };
