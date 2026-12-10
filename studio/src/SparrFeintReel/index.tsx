import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ALEX, C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import { BlobShadow, Dust, Glow } from "../SparrStancesReel/Stage";
import { camAt, type Cam, type Focus } from "../SparrFiveReel/camera";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Truss } from "../SparrFiveReel/env";
import { Fighter, LOOKS, bonesOf, type Look } from "../SparrProAmReel/fighter";
import type { PressActor } from "../SparrPressReel/actor";
import { HeavyBag, Mark, RopeRing } from "../SparrPressReel/props";
import { Place, Stamp, Tag, Wrong, ar } from "../SparrPressReel/ui";
import { Opening } from "../SparrBagReel/ui";
import { AirLine, FloorPulse, Sweat, Trail, type V3 } from "./props";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Bars, BeatStrip, Captions, CoverTitle, EndCard, FightCard, Handle, HookTitle, PhoneScene, RoundChip, Tracker, WordmarkHit } from "./ui";

/**
 * «خصمك بستنّاك تغلط؟» — a reach reel (knowledge first, Sparr once, late). No music.
 * Two IK boxers in the ring and one drawn idea: the LINE of the punch he is waiting for, in the
 * air before it is thrown, and his answer already lying across it. The turn stops time inside the
 * exchange so both lines can be seen; the feint breaks yours.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("feint assets"));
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

type RCam = Cam & { roll?: number };
const upOf = (cam: RCam) => {
  const up = new THREE.Vector3(0, 1, 0);
  if (cam.roll) up.applyAxisAngle(cam.target.clone().sub(cam.pos).normalize(), cam.roll);
  return up;
};
const CameraRig: React.FC<{ cam: RCam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.up.copy(upOf(cam));
  camera.lookAt(cam.target);
  camera.fov = cam.fov;
  camera.near = 0.05;
  camera.far = 240;
  camera.updateProjectionMatrix();
  return null;
};

const projector = (cam: RCam) => {
  const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.05, 240);
  c.position.copy(cam.pos);
  c.up.copy(upOf(cam));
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
const applyWhip = (cam: RCam, ang: number): RCam => {
  if (!ang) return cam;
  const d = cam.target.clone().sub(cam.pos);
  d.applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
  return { ...cam, target: cam.pos.clone().add(d) };
};
/** a blow that is meant knocks the lens: short, decaying, pure in (actor) time */
const applyShake = (cam: RCam, men: PressActor[], ta: number): RCam => {
  let sx = 0;
  let sy = 0;
  men.forEach((m, mi) =>
    m.pushes.forEach((p, i) => {
      const dt = ta - p.t;
      if (p.mag < 0.1 || dt < 0 || dt > 0.5) return;
      const amp = p.mag * 0.24 * Math.exp(-dt / 0.11);
      sx += Math.sin(dt * 88 + (i + mi) * 1.7) * amp;
      sy += Math.cos(dt * 71 + (i + mi) * 2.3) * amp * 0.6;
    }),
  );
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
const CALZ: Look = { ...LOOKS.proHero, body: "#CFCBC0", gloveScale: 0.98 };
const HOP: Look = { body: "#3B4048", joint: "#16181B", glove: "#E4E3DE", gloss: 0.5, gloveScale: 0.98 };
const PALE = "#EDEAE0";
const RED = "#E0142C";

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look; mirror?: boolean };
const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];

/** a number in a disc, pinned to a point of the picture */
const Badge: React.FC<{ x: number; y: number; n: number; a: number; red?: boolean; size?: number }> = ({ x, y, n, a, red = false, size = 78 }) =>
  a <= 0.01 ? null : (
    <div style={{ position: "absolute", left: Math.min(1010, Math.max(70, x)), top: Math.min(1480, Math.max(240, y)), width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: size, background: red ? C.red : C.bone, color: red ? C.bone : C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ALEX, fontWeight: 900, fontSize: size * 0.62, lineHeight: 1, opacity: a, transform: `scale(${0.6 + 0.4 * a})`, boxShadow: `0 6px 26px ${C.ia(0.7)}` }}>
      {ar(n)}
    </div>
  );

export const SparrFeintScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const ta = T.actT(w, t);
  const cast = T.castOf(w);
  const hero = cast.p;
  const mate = cast.a;
  const men = T.menOf(w);
  const isMap = w === "I";
  const isBag = w === "H";
  const mirrorHero = w === "F"; // Calzaghe is a southpaw

  const sp = hero ? hero.at(ta, 0.3) : null;
  const sa = mate ? mate.at(ta, 1.7) : null;
  // the decision: both men stand up out of the stance, chins level (the same for both)
  if (w === "F") {
    const k = ss(T.DF.bell, T.DF.bell + 0.5, t);
    for (const o of [sp, sa]) {
      if (!o || k <= 0) continue;
      o.pose.headNod -= 0.3 * k;
      o.pose.torsoLean -= 0.05 * k;
    }
  }

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const tsa = T.actT(w, ts);
    const hp = hero ? hero.at(tsa).pos : [0, 0];
    const op = mate ? mate.at(tsa).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!hero || !mate) return 0;
    const tsa = T.actT(w, ts);
    const a = hero.at(tsa).pos;
    const b = mate.at(tsa).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = whipAt(t);
  let cam: RCam = camAt(SHOTS[w], t, focus, span, 0.8);
  // the knockdown, from the canvas: the lens is down where he is, tilted, looking up at Hopkins
  // and the lamps; then it gets up
  const pov = w === "F" && t >= T.DF.povIn && t < T.DF.povOut;
  if (pov && sa) {
    const D = T.DF;
    const up = ss(D.rise - 0.05, D.povOut, t);
    const settle = ss(D.povIn, D.povIn + 0.3, t);
    const hb = bonesOf(rig, sa);
    const y = 0.15 + 0.04 * Math.sin((t - D.povIn) * 5) * (1 - up) + 1.35 * up;
    const pos = new THREE.Vector3(D.pov[0] + 0.55 - 0.15 * up, y, D.pov[1] + 0.25 * (1 - up));
    const look = new THREE.Vector3(hb.head.x, 1.32 + 0.2 * up - 0.3 * (1 - settle), hb.head.z);
    cam = { pos, target: look, fov: 60 - 26 * up, roll: (0.36 - 0.08 * Math.sin((t - D.povIn) * 3.1)) * (1 - up) };
  }
  cam = applyWhip(cam, cover ? 0 : whip.ang);
  if (!cover && !pov) cam = applyShake(cam, men, ta);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- the room. Before the turn: the house up, the key from the left. At the turn: one cone.
     After it: the house lower, a warm key from the other side, more haze, more red. */
  let level = 0.85;
  let spot = 1.1;
  let red = 0.25;
  let haze = 1;
  let warm = 0;
  let vignette = 0;
  const afterTurn = t >= T.T_.TB;
  if (w === "T") {
    const stop = ss(T.DT.stop - 0.45, T.DT.stop + 0.1, t) * (1 - 0.55 * ss(T.DT.land - 0.05, T.DT.land + 0.1, t));
    level = 0.85 - 0.6 * stop;
    spot = 1.1 + 0.9 * stop;
    red = 0.25 - 0.45 * stop;
    haze = 1 + 2.6 * stop;
    vignette = 0.5 * stop;
    if (cover) {
      level = 0.6;
      spot = 1.7;
      vignette = 0.3;
    }
  } else if (w === "F") {
    level = 0.4;
    spot = 1.75;
    red = 0.45;
    haze = 2.4;
    vignette = 0.42;
    warm = 0.25;
  } else if (w === "H") {
    level = 0.78;
    spot = 1.0;
    red = 0.1;
    warm = 0.5;
  } else if (afterTurn) {
    level = 0.64;
    spot = 1.4;
    red = w === "J" ? 0.42 : 0.32;
    haze = 1.8;
    warm = 1;
  }
  // the red rim sits behind the ring on +x: a lens on the other side sees it as a red sheet
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.03, -0.32, camAz);
  red = red * (1 - glare) - 0.69 * glare;
  // flashes are timed in REAL seconds: where time is bent slow they must not stretch with it
  const rate = Math.max(0.05, Math.min(1, T.speedOf(w, t)));
  let hitFlash = 0;
  let heavy = 0;
  for (const m of men)
    for (const p of m.pushes) {
      if (p.mag < 0.12) continue;
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(ta - p.t) / rate / 0.07) * Math.min(1, p.mag / 0.2));
      if (p.mag >= 0.2 && ta >= p.t) heavy = Math.max(heavy, clamp01(1 - (ta - p.t) / 1.3));
    }
  if (pov) heavy = 0.15 * (1 - ss(T.DF.rise, T.DF.povOut, t)); // from the canvas Hopkins stays the dark man: no red wash on him
  red += 0.6 * heavy * (1 - 0.7 * glare);
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const focusPt: [number, number] = sp ? sp.pos : sa ? sa.pos : [0, 0];

  /* ---- the men */
  const draws: Draw[] = [];
  if (sp && !pov) draws.push({ key: "p", out: sp, look: w === "F" ? CALZ : HERO, mirror: mirrorHero });
  if (sa) draws.push({ key: "a", out: sa, look: w === "F" ? HOP : RIVAL });

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const PB = sp ? bonesOf(rig, sp, { mirror: mirrorHero }) : null;
  const AB = sa ? bonesOf(rig, sa) : null;
  const bonesAt = (a: PressActor, tr: number, ph: number, mirror = false) => bonesOf(rig, a.at(tr, ph), { mirror });

  /* ---- every landed blow: the flash on the head, the sweat that leaves it, the canvas under a heavy one */
  const menNow: [PressActor | null, ActorOut | null, string, boolean][] = [
    [hero, sp, "p", mirrorHero],
    [mate, sa, "a", false],
  ];
  for (const [a, out, k, mir] of menNow) {
    if (!a || !out) continue;
    if (k === "p" && pov) continue;
    const b = bonesOf(rig, out, { mirror: mir });
    const hd = new THREE.Vector3(b.head.x, b.head.y + 0.07, b.head.z);
    a.pushes.forEach((p, i) => {
      const age = ta - p.t;
      const kk = clamp01(1 - Math.abs(age) / rate / 0.12);
      if (kk > 0.01) {
        if (p.mag < 0.05) {
          fx.push(<Glow key={`t${k}${i}`} p={v3(hd)} size={0.3 * kk} color="#E4E3DE" alpha={0.7 * kk} />);
        } else {
          fx.push(<Glow key={`im${k}${i}`} p={v3(hd)} size={0.75 * kk * Math.min(1.5, p.mag * 7)} alpha={kk * 0.9} />);
          fx.push(<Glow key={`im2${k}${i}`} p={v3(hd)} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
        }
      }
      if (p.mag >= 0.07 && age >= 0 && age < 0.6) fx.push(<Sweat key={`sw${k}${i}`} p={v3(hd)} dir={[p.dx, p.dz]} age={age} mag={p.mag} seed={i * 7 + (k === "p" ? 3 : 11)} />);
      if (p.mag >= 0.18 && age >= 0 && age < 0.6) floor.push(<FloorPulse key={`fp${k}${i}`} x={out.pos[0]} z={out.pos[1]} age={age} color={p.mag >= 0.2 ? RED : PALE} />);
    });
    // a fast glove leaves its last few places behind it
    if (!cover && (out.extL > 0.04 || out.extR > 0.04)) {
      const ph = k === "p" ? 0.3 : 1.7;
      const past = [0.022, 0.044, 0.066].map((d) => bonesAt(a, ta - d, ph, mir));
      const col = k === "p" ? (w === "F" ? CALZ.glove : HERO.glove) : "#E4E3DE";
      if (out.extL > 0.04) fx.push(<Trail key={`trL${k}`} pts={[b.gloveL, ...past.map((x) => x.gloveL)]} color={col} />);
      if (out.extR > 0.04) fx.push(<Trail key={`trR${k}`} pts={[b.gloveR, ...past.map((x) => x.gloveR)]} color={col} />);
    }
  }
  // a right hand that finds nobody: pale air where your head was
  T.MISSES.forEach(([mw, tm, x, z, y], i) => {
    if (mw !== w) return;
    const k = clamp01(1 - Math.abs(ta - tm) / 0.16);
    if (k > 0.01) fx.push(<Glow key={`miss${i}`} p={[x, y, z]} size={0.55 * k} color="#E4E3DE" alpha={0.55 * k} />);
  });
  const over = (b: { head: THREE.Vector3 }, dy = 0.5) => P(b.head.x, b.head.y + dy, b.head.z);

  /* ---- the two lines. Ends are read off the bodies at a still moment (`ref`, actor time), so a
     line does not wobble with the men: it is where the punch WILL go. */
  const faceOf = (head: THREE.Vector3, from: THREE.Vector3): V3 => {
    const dx = from.x - head.x;
    const dz = from.z - head.z;
    const n = Math.hypot(dx, dz) || 1;
    return [head.x + (dx / n) * 0.11, head.y + 0.07, head.z + (dz / n) * 0.11];
  };
  const ends = (ref: number) => {
    const h = bonesAt(hero as PressActor, ref, 0.3);
    const r = bonesAt(mate as PressActor, ref, 1.7);
    return {
      h,
      r,
      pale: [v3(h.gloveL), faceOf(r.head, h.gloveL)] as [V3, V3],
      red: [v3(r.gloveR), faceOf(h.head, r.gloveR)] as [V3, V3],
    };
  };
  const loadGlow = (ch: number) => {
    if (AB && ch > 0.02) fx.push(<Glow key="load" p={v3(AB.gloveR)} size={0.5 * ch} alpha={0.55 * ch} />);
  };

  /* ---- A · the round you lose */
  if (w === "A" && PB && AB && mate) {
    const D = T.DA;
    loadGlow(win(t, D.load, D.load + 0.3, D.loadOut, D.loadOut + 0.3) * mate.charge.at(ta));
    const [rx, ry] = over(AB, 0.46);
    labels.push(<Tag key="fast" x={rx} y={ry} text="أسرع منك؟" a={win(t, D.faster, D.faster + 0.18, T.T_.TT - 0.02, T.T_.TT)} size={46} />);
  }

  /* ---- T · the turn: both lines, in still air */
  if (w === "T" && hero && mate) {
    const D = T.DT;
    const e = ends(D.freeze);
    const gone = cover ? 0 : ss(D.land - 0.1, D.land + 0.15, t);
    const paleA = (cover ? 1 : ss(D.line - 0.05, D.line + 0.1, t)) * (1 - ss(D.go + 0.1, D.go + 0.45, t));
    let pulse = -1;
    for (const p of D.pulses) if (t >= p && t < p + 0.42) pulse = (t - p) / 0.42;
    fx.push(<AirLine key="pale" a={e.pale[0]} b={e.pale[1]} color={PALE} reveal={cover ? 1 : ss(D.line, D.line + 0.55, t)} alpha={paleA} pulse={cover ? -1 : pulse} target={cover ? 1 : 0.6 + 0.4 * ss(D.target, D.target + 0.2, t)} />);
    fx.push(<AirLine key="red" a={e.red[0]} b={e.red[1]} color={RED} arc={0.1} reveal={cover ? 1 : ss(D.his, D.his + 0.4, t)} alpha={1 - gone} thick={0.017} seed={3} />);
    loadGlow((cover ? 1 : ss(D.his - 0.1, D.his + 0.2, t)) * (1 - ss(D.go, D.go + 0.2, t)) * 0.9);
    labels.push(<Stamp key="no" x={540} y={330} t={t} at={D.not} text="مش أسرع منك" red hold={D.notOut - D.not} size={92} rot={-3} />);
    // «كل مرة»: the same line, counted
    const n = D.pulses.filter((p) => t >= p + 0.3).length;
    if (n > 0 && !cover) {
      const [bx, by] = P(e.pale[1][0], e.pale[1][1] + 0.3, e.pale[1][2]);
      const since = t - (D.pulses[n - 1] + 0.3);
      labels.push(<Badge key="cnt" x={bx} y={by} n={n} a={(1 - ss(D.his - 0.2, D.his, t)) * (0.85 + 0.15 * clamp01(since / 0.15))} size={74 + 14 * clamp01(1 - since / 0.15)} />);
    }
  }

  /* ---- B · he throws only after you */
  if (w === "B" && PB && AB) {
    const D = T.DB;
    const [rx, ry] = over(AB, 0.46);
    const [hx, hy] = over(PB, 0.46);
    labels.push(<Tag key="ct" x={rx} y={ry} text="كاونتر" a={win(t, D.tag, D.tag + 0.18, D.one - 0.1, D.one + 0.05)} red size={50} />);
    labels.push(<Badge key="o1" x={hx} y={hy} n={1} a={win(t, D.one, D.one + 0.12, D.orderOut, D.orderOut + 0.2)} />);
    labels.push(<Badge key="o2" x={rx} y={ry} n={2} red a={win(t, D.two - 0.19, D.two - 0.07, D.orderOut, D.orderOut + 0.2)} />);
  }

  /* ---- C · one: the feint */
  if (w === "C" && PB && AB && hero && mate) {
    const D = T.DC;
    // wrong: the whole line, and his across it
    {
      const e = ends(D.wrongJab - 0.25);
      const a = win(t, D.line - 0.05, D.line + 0.1, D.wrongLand, D.wrongLand + 0.25);
      fx.push(<AirLine key="wp" a={e.pale[0]} b={e.pale[1]} color={PALE} reveal={ss(D.line, D.line + 0.5, t)} alpha={a} />);
      fx.push(<AirLine key="wr" a={e.red[0]} b={e.red[1]} color={RED} arc={0.1} reveal={ss(D.wrongJab - 0.5, D.wrongJab - 0.1, t)} alpha={a} thick={0.017} seed={3} />);
    }
    labels.push(<Wrong key="x" t={t} at={D.x} hold={D.xOut - D.x} text="أول حركة: ضربة" y={262} />);
    const [hx, hy] = over(PB, 0.46);
    labels.push(<Stamp key="feint" x={hx} y={hy} t={t} at={D.feint} text="فينت" hold={0.55} size={70} rot={3} />);
    // the shoulder that goes
    const sh = win(t, D.shoulder - 0.1, D.shoulder + 0.08, D.half - 0.3, D.half - 0.15);
    if (sh > 0.01) {
      const [sx, sy] = P(PB.chest.x - 0.13, PB.chest.y + 0.15, PB.chest.z + 0.16);
      labels.push(<div key="shr" style={{ position: "absolute", left: sx, top: sy, width: 150, height: 150, marginLeft: -75, marginTop: -75, borderRadius: 99, border: `6px solid ${C.bone}`, opacity: sh, transform: `scale(${1.5 - 0.5 * ss(D.shoulder - 0.1, D.shoulder + 0.12, t)})` }} />);
    }
    // half a jab: the line goes half-way and comes back
    {
      const e = ends(D.half - 0.2);
      const out = ss(D.half - 0.02, D.half + 0.12, t) * (1 - ss(D.half + 0.35, D.half + 0.7, t));
      fx.push(<AirLine key="hp" a={e.pale[0]} b={e.pale[1]} color={PALE} reveal={0.5 * out} alpha={out > 0.02 ? 1 : 0} dashed />);
    }
    // the step that stops: where the foot would have gone
    floor.push(<Mark key="st" x={D.stepMark[0]} z={D.stepMark[1]} a={win(t, D.stepIn, D.stepIn + 0.15, D.stepOut + 0.3, D.stepOut + 0.6) * 0.9} r={0.17} />);
    // the bite: your line is whole, then it is not; his goes through air
    {
      const e = ends(D.feintAt - 0.15);
      const fall = t - (D.feintAt + 0.09);
      const a = ss(D.feintAt - 0.75, D.feintAt - 0.55, t) * (1 - ss(D.open - 0.3, D.open, t));
      fx.push(<AirLine key="bp" a={e.pale[0]} b={e.pale[1]} color={PALE} reveal={ss(D.feintAt - 0.75, D.feintAt - 0.3, t)} alpha={a} cut={0.36} fall={Math.max(0, fall)} seed={5} />);
      const ra = win(t, D.bite - 0.02, D.bite + 0.05, D.open + 0.5, D.open + 0.9);
      fx.push(<AirLine key="br" a={e.red[0]} b={e.red[1]} color={RED} arc={0.1} reveal={ss(D.bite, D.bite + 0.2, t)} alpha={ra} thick={0.017} seed={3} target={0.5} />);
      const [ax, ay] = P(e.red[1][0], e.red[1][1] + 0.36, e.red[1][2]);
      labels.push(<Tag key="air" x={ax} y={ay} text="ضربة ما إجت" a={win(t, D.air, D.air + 0.18, D.open - 0.15, D.open)} size={46} />);
    }
    // «بينكشف»: his chin, open
    const [ox, oy] = P(AB.head.x, AB.head.y + 0.07, AB.head.z);
    const oa = win(t, D.open, D.open + 0.15, D.crossLand - 0.05, D.crossLand + 0.12);
    labels.push(<Opening key="open" x={ox} y={oy} a={oa} open k={ss(D.open, D.open + 0.5, t)} size={170} hit={clamp01(1 - Math.abs(t - D.crossLand) / 0.1)} />);
  }

  /* ---- D · two: the timing */
  if (w === "D" && PB && AB) {
    const D = T.DD;
    labels.push(<Wrong key="x" t={t} at={D.x} hold={D.xOut - D.x} text="نفس التوقيت" y={352} />);
    const [rx, ry] = over(AB, 0.46);
    labels.push(<Tag key="when" x={rx} y={ry} text="متى؟" a={win(t, D.when, D.when + 0.18, D.whenOut, D.whenOut + 0.15)} size={54} />);
  }

  /* ---- E · three: one line becomes three */
  if (w === "E" && PB && AB && hero && mate) {
    const D = T.DE;
    {
      const e = ends(D.oneLand - 0.5);
      const a = win(t, T.T_.TE + 0.25, T.T_.TE + 0.45, D.wrongLand, D.wrongLand + 0.25);
      fx.push(<AirLine key="wp" a={e.pale[0]} b={e.pale[1]} color={PALE} reveal={ss(T.T_.TE + 0.3, T.T_.TE + 0.7, t)} alpha={a * (1 - 0.6 * ss(D.oneLand, D.oneLand + 0.2, t))} />);
      fx.push(<AirLine key="wr" a={e.red[0]} b={e.red[1]} color={RED} arc={0.1} reveal={ss(D.stand - 0.1, D.stand + 0.3, t)} alpha={a} thick={0.017} seed={3} />);
    }
    labels.push(<Wrong key="x" t={t} at={D.x} hold={D.xOut - D.x} text="ضربة وحدة" y={262} />);
    // the three, lit one after the other; each goes out as its punch lands
    const three = (ref: number, key: string, at: [number, number, number], outs: [number, number, number], badges = true) => {
      const e = ends(ref);
      const face = e.pale[1];
      const side: V3 = [face[0] + 0.02, face[1] - 0.02, face[2] + 0.13];
      const specs: { a: V3; b: V3; arc: number }[] = [
        { a: v3(e.h.gloveL), b: face, arc: 0 },
        { a: v3(e.h.gloveR), b: [face[0], face[1] + 0.04, face[2] - 0.03], arc: 0.13 },
        { a: v3(e.h.gloveL), b: side, arc: -0.1 },
      ];
      specs.forEach((s, i) => {
        const a = ss(at[i] - 0.03, at[i] + 0.08, t) * (1 - ss(outs[i], outs[i] + 0.18, t));
        fx.push(<AirLine key={`${key}${i}`} a={s.a} b={s.b} arc={s.arc} color={PALE} reveal={ss(at[i], at[i] + 0.28, t)} alpha={a} seed={i} target={0.7} />);
        const m = P(s.a[0] + (s.b[0] - s.a[0]) * 0.5, s.a[1] + (s.b[1] - s.a[1]) * 0.5 + s.arc + 0.2 + (i === 1 ? 0.12 : i === 2 ? -0.38 : 0), s.a[2] + (s.b[2] - s.a[2]) * 0.5);
        if (badges) labels.push(<Badge key={`${key}n${i}`} x={m[0] + (i - 1) * 64} y={m[1]} n={i + 1} a={a} size={64} />);
      });
    };
    three(D.combo[0] - 0.6, "c", D.lines, [D.combo[0], D.combo[1], D.combo[2]]);
    // «مستنّي ضربة وحدة، مش ثلاث»
    {
      const e = ends(D.his - 0.1);
      const ra = win(t, D.his, D.his + 0.15, D.out, D.out + 0.2);
      fx.push(<AirLine key="one" a={e.red[0]} b={e.red[1]} color={RED} arc={0.1} reveal={ss(D.his, D.his + 0.4, t)} alpha={ra} thick={0.017} seed={3} />);
      const m = P((e.red[0][0] + e.red[1][0]) / 2, (e.red[0][1] + e.red[1][1]) / 2 + 0.42, (e.red[0][2] + e.red[1][2]) / 2);
      labels.push(<Badge key="onen" x={m[0] - 150} y={m[1]} n={1} red a={win(t, D.his + 0.3, D.his + 0.45, D.out, D.out + 0.2)} size={84} />);
      three(D.his - 0.1, "y", [D.yours - 0.3, D.yours - 0.18, D.yours - 0.06], [D.again[0], D.again[1], D.out], false);
      labels.push(<Badge key="thrn" x={m[0] + 150} y={m[1]} n={3} a={win(t, D.yours + 0.12, D.yours + 0.27, D.out, D.out + 0.2)} size={84} />);
    }
    loadGlow(win(t, D.his - 0.2, D.his + 0.2, D.out, D.out + 0.2) * 0.8);
  }

  /* ---- F · Calzaghe v Hopkins */
  if (w === "F" && AB) {
    const D = T.DF;
    const [hx0, hy0] = over(AB, 0.42);
    const names = win(t, D.names, D.names + 0.25, D.namesOut, D.namesOut + 0.2);
    if (PB) {
      const [cx0, cy0] = over(PB, 0.42);
      labels.push(<Tag key="nc" x={cx0} y={cy0} text="كالزاغي" a={names} solid size={40} />);
    }
    labels.push(<Tag key="nh" x={hx0} y={hy0} text={t >= D.counter ? "هوبكنز · كاونتر" : "هوبكنز"} a={names} size={40} />);
    if (pov) {
      // the man standing over the lens is Hopkins, and the frame says so for the whole shot
      const [px0, py0] = P(AB.head.x, AB.head.y + 0.46, AB.head.z);
      labels.push(<Tag key="nhp" x={px0} y={Math.max(330, py0)} text="هوبكنز" a={ss(D.povIn + 0.03, D.povIn + 0.12, t)} size={48} />);
    }
    labels.push(<Stamp key="pts" x={540} y={330} t={t} at={D.points} text="بالنقاط" red hold={T.T_.TG - D.points - 0.3} size={104} rot={-3} />);
    if (pov) {
      // the lamps, straight into the lens
      for (const [lx, lz] of [
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6],
      ])
        fx.push(<Glow key={`lamp${lx}${lz}`} p={[lx, 5.3, lz]} size={1.3} color="#FFF4DC" alpha={0.3} />);
    }
  }

  /* ---- G · the idea */
  if (w === "G" && PB && AB && hero && mate) {
    const D = T.DG;
    labels.push(<Wrong key="x" t={t} at={D.x} hold={D.xOut - D.x} text="أسرع" y={262} />);
    const e = ends(D.feintAt - 0.15);
    const fall = t - (D.feintAt + 0.09);
    const a = ss(D.line - 0.05, D.line + 0.1, t) * (1 - ss(D.jabLand - 0.3, D.jabLand, t));
    fx.push(<AirLine key="gp" a={e.pale[0]} b={e.pale[1]} color={PALE} reveal={ss(D.line, D.line + 0.4, t)} alpha={a} cut={0.36} fall={Math.max(0, fall)} seed={5} />);
    fx.push(<AirLine key="gr" a={e.red[0]} b={e.red[1]} color={RED} arc={0.1} reveal={ss(D.his, D.his + 0.35, t)} alpha={a} thick={0.017} seed={3} />);
    loadGlow(win(t, D.his, D.his + 0.2, D.bite, D.bite + 0.1) * 0.8);
  }

  /* ---- H · the bag does not believe it */
  if (isBag && sp && hero) {
    const D = T.DH;
    const h = bonesAt(hero, D.line - 0.1, 0.3);
    const out = win(t, D.line, D.line + 0.25, D.lineOut, D.lineOut + 0.3);
    fx.push(<AirLine key="hb" a={v3(h.gloveL)} b={[T.BAG[0] + 0.21, h.gloveL.y + 0.02, T.BAG[1]]} color={PALE} reveal={0.55 * ss(D.line, D.line + 0.3, t)} alpha={out} dashed />);
  }

  /* ---- J · the same jab; and the answer to frame 0 */
  if (w === "J" && PB && AB && hero && mate) {
    const D = T.DJ;
    {
      const e = ends(D.wrongLand - 0.7);
      const a = win(t, D.line - 0.05, D.line + 0.1, D.wrongLand, D.wrongLand + 0.2);
      fx.push(<AirLine key="jp" a={e.pale[0]} b={e.pale[1]} color={PALE} reveal={ss(D.line, D.line + 0.35, t)} alpha={a} />);
      fx.push(<AirLine key="jr" a={e.red[0]} b={e.red[1]} color={RED} arc={0.1} reveal={ss(D.line + 0.25, D.line + 0.55, t)} alpha={a} thick={0.017} seed={3} />);
    }
    {
      const e = ends(D.feintAt - 0.15);
      const fall = t - (D.feintAt + 0.09);
      const a = ss(D.feintAt - 0.4, D.feintAt - 0.25, t) * (1 - ss(D.jabLand - 0.25, D.jabLand, t));
      fx.push(<AirLine key="jp2" a={e.pale[0]} b={e.pale[1]} color={PALE} reveal={ss(D.feintAt - 0.4, D.feintAt - 0.1, t)} alpha={a} cut={0.36} fall={Math.max(0, fall)} seed={5} />);
    }
  }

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
        <directionalLight position={[cam.pos.x, cam.pos.y + 1.0, cam.pos.z]} intensity={(0.55 * level + 0.15) * (pov ? 0.12 : 1)} color="#EDE7DC" />
        {warm > 0.01 ? <directionalLight position={[4.6, 4.0, 3.8]} intensity={0.95 * warm} color="#FFCF9A" /> : null}
        {isMap ? (
          <MapFloor mapW={15} map={map} focus={[0, 0]} ring={0} grid={0.6} reveal={40} mapMix={1} ping={0} pingA={0} fadeFar={140} />
        ) : (
          <>
            <GymFloor />
            <RopeRing cam={cam.pos} look={cam.target} logo={logo} open={isBag ? 1 : 0} dent={0} dentZ={0} />
            {floor}
          </>
        )}
        {trussOn ? <Truss level={pov ? 1.3 : level} haze={pov ? 0.22 : haze} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {isBag ? <HeavyBag x={T.BAG[0]} z={T.BAG[1]} angle={T.bagAngle(t)} /> : null}
        {isBag ? <BlobShadow x={T.BAG[0]} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level + (w === "T" ? 0.05 * (haze - 1) : 0)} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={130} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62} a={0.55} />
            <Fighter rig={rig} out={d.out} look={d.look} mirror={d.mirror} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
      {vignette > 0.01 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(0,0,0,${vignette}) 80%)` }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <CoverTitle />
      ) : (
        <>
          {labels}
          <HookTitle t={t} />
          <RoundChip t={t} tIn={T.DA.rounds} tOut={K.leave - 0.2} label="الجولة" n={3} from={1} />
          <Tracker t={t} />
          <BeatStrip t={t} />
          <FightCard t={t} />
          <RoundChip t={t} tIn={T.DF.round} tOut={T.DF.povOut - 0.3} label="الراوند" n={1} red />
          <Bars t={t} />
          <Place t={t} tIn={T.DJ.sendIn} tOut={T.DJ.sendOut} title="ابعتها له" red />
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} />
          <EndCard t={t} />
          <WordmarkHit t={t} />
        </>
      )}
      <Grain />
      {!cover && hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: hitFlash * 0.27 }} /> : null}
      {!cover && pov ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: 0.5 * clamp01(1 - (t - T.DF.povIn) / 0.066) }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrFeintReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrFeintScene t={frame / T.FPS} />;
};

/** the cover: the frozen exchange, both lines drawn */
export const SparrFeintCover: React.FC = () => <SparrFeintScene t={T.COVER_T} cover />;

export { K, U };
