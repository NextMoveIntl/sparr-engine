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
import { Fighter, LOOKS, bonesOf, type Look } from "../SparrProAmReel/fighter";
import type { PressActor } from "./actor";
import { Arc, FloorArrow, HeavyBag, Lane, Mark, RopeRing, Zones } from "./props";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { K, U } from "./timeline";
import { Captions, Chips, CoverTitle, EndCard, FightCard, Handle, HookTitle, MiniRing, PhoneScene, Place, RoundCounter, Stamp, Tag, Toll, Tracker, WordmarkHit, Wrong, ar } from "./ui";

/**
 * «خصمك بضل داخل عليك؟» — an audience reel (knowledge first, Sparr once, late; Reel Playbook §0).
 * No music. The picture is two IK boxers and one idea drawn on the canvas: the LINE a pressure
 * fighter walks you down, and what happens to him when you are not on it.
 */

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("press assets"));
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
/** a blow that is meant — or a back meeting the ropes — knocks the lens: short, decaying, pure in t */
const applyShake = (cam: Cam, men: PressActor[], t: number): Cam => {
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
  T.SHAKES.forEach(([t0, mag], i) => knock(t0, mag + 0.05, i));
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
const FLOYD: Look = { ...LOOKS.proHero, gloveScale: 0.95 };
const HATTON: Look = { body: "#55789E", joint: "#141C26", glove: "#E4E3DE", gloss: 0.5, gloveScale: 0.95 };

/* -------------------------------------------------------------- scene -- */

type Draw = { key: string; out: ActorOut; look: Look };
const FOLLOW: Partial<Record<T.WorldId, number>> = { C: 1, F: 0.65, G: 0.85 };
type V2 = [number, number];

export const SparrPressScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const cast = T.castOf(w);
  const hero = cast.p;
  const mate = cast.a;
  const men = T.menOf(w);
  const isMap = w === "I";
  const isBag = w === "H";

  const sp = hero ? hero.at(t, 0.3) : null;
  const sa = mate ? mate.at(t, 1.7) : null;

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = hero ? hero.at(ts).pos : [0, 0];
    const op = mate ? mate.at(ts).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!hero || !mate) return 0;
    const a = hero.at(ts).pos;
    const b = mate.at(ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = whipAt(t);
  let cam = camAt(SHOTS[w], t, focus, span, 0.8);
  // where the fight turns, the lens goes round with it: the shot's azimuth is measured from the
  // line between the two men, so one never hides the other. Not from above.
  const follow = FOLLOW[w] ?? 0;
  if (follow && hero && mate) {
    const t0 = T.CUTS.find(([, id]) => id === w)![0];
    let phi = 0;
    for (let i = 0; i < 8; i++) {
      const ts = Math.max(t0, t + 0.4 - i * 0.1);
      const a = hero.at(ts).pos;
      const b = mate.at(ts).pos;
      phi += Math.atan2(a[1] - b[1], a[0] - b[0]) / 8;
    }
    phi *= follow * (1 - ss(4, 7, cam.pos.y));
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
  if (!cover) cam = applyShake(cam, men, t);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);
  const overhead = cam.pos.y > 6;

  /* ---- the room */
  let level = 0.85;
  let spot = 1.1;
  let red = 0.25;
  if (w === "A") {
    // «بس…»: the house goes down and one lamp stays on you; it comes back for the line
    const stop = ss(T.DA.stop - 0.1, T.DA.stop + 0.5, t) * (1 - ss(T.DA.lane - 0.2, T.DA.lane + 0.5, t));
    level = 0.85 - 0.5 * stop;
    spot = 1.1 + 0.6 * stop;
    red = 0.25 - 0.4 * stop;
  } else if (w === "E" || w === "J") {
    level = 0.72;
    spot = 1.25;
    red = 0.4 * (1 - ss(T.DE.over - 0.3, T.DE.over + 0.4, t));
    if (w === "J") red = 0.4;
  } else if (w === "F") {
    level = 0.4;
    spot = 1.75;
    red = 0.45;
  } else if (w === "G") {
    level = 0.9;
  } else if (w === "H") {
    level = 0.8;
    spot = 1.0;
    red = 0.1;
  }
  if (overhead) red = Math.min(red, 0);
  // the red rim sits behind the ring on +x: a lens on the other side of it sees it as a red
  // sheet on the floor. Take it out as the lens goes round there.
  const camAz = Math.atan2(cam.pos.x - cam.target.x, cam.pos.z - cam.target.z);
  const glare = ss(-0.08, -0.5, camAz);
  red = red * (1 - glare) - 0.69 * glare;
  // every blow that is meant: a flash on the frame, and the heavy ones leave the room red
  let hitFlash = 0;
  let heavy = 0;
  for (const m of men)
    for (const p of m.pushes) {
      if (p.mag < 0.12) continue;
      hitFlash = Math.max(hitFlash, clamp01(1 - Math.abs(t - p.t) / 0.07) * Math.min(1, p.mag / 0.2));
      if (p.mag >= 0.2 && t >= p.t) heavy = Math.max(heavy, clamp01(1 - (t - p.t) / 1.3));
    }
  red += 0.6 * heavy * (1 - 0.7 * glare);
  const trussOn = cam.pos.y < 4.9 && !isMap;
  const focusPt: [number, number] = sp ? sp.pos : sa ? sa.pos : [0, 0];

  /* ---- the men */
  const draws: Draw[] = [];
  if (sp) draws.push({ key: "p", out: sp, look: w === "F" ? FLOYD : HERO });
  if (sa) draws.push({ key: "a", out: sa, look: w === "F" ? HATTON : RIVAL });

  const fx: React.ReactNode[] = [];
  const floor: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const PB = sp ? bonesOf(rig, sp) : null;
  const AB = sa ? bonesOf(rig, sa) : null;

  /* ---- every landed blow. A touch is a small pale spark; a real one is not. Body shots go on the body. */
  const menNow: [PressActor | null, ActorOut | null, string][] = [
    [hero, sp, "p"],
    [mate, sa, "a"],
  ];
  for (const [a, out, k] of menNow) {
    if (!a || !out) continue;
    a.pushes.forEach((p, i) => {
      const kk = clamp01(1 - Math.abs(t - p.t) / 0.12);
      if (kk <= 0.01) return;
      const b = bonesOf(rig, out);
      const body = T.BODY.some((x) => Math.abs(x - p.t) < 0.02);
      const hd = body ? new THREE.Vector3(b.chest.x, b.chest.y - 0.2, b.chest.z) : b.head;
      if (p.mag < 0.05) {
        fx.push(<Glow key={`t${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.3 * kk} color="#E4E3DE" alpha={0.7 * kk} />);
      } else {
        fx.push(<Glow key={`im${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.75 * kk * Math.min(1.5, p.mag * 7)} alpha={kk * 0.9} />);
        fx.push(<Glow key={`im2${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.24 * kk} color="#FFFFFF" alpha={kk} />);
      }
    });
  }
  const over = (b: { head: THREE.Vector3 }, dy = 0.5) => P(b.head.x, b.head.y + dy, b.head.z);
  const floorPt = (x: number, z: number, y = 0.02) => P(x, y, z);

  /* ---- the little ring: the last two seconds of your feet */
  const trail: V2[] = [];
  if (hero) {
    const t0 = T.CUTS.find(([, id]) => id === w)![0];
    for (let i = 1; i <= 14; i++) {
      const ts = t - i * 0.16;
      if (ts < t0) break;
      trail.push(hero.at(ts).pos as V2);
    }
  }

  /* ---- A · the line you walked */
  if (w === "A" && PB && AB) {
    const D = T.DA;
    // the three steps, counted where each one ended
    T.A_MARKS.forEach((x, i) => {
      const at = D.steps[i] + 0.3;
      const a1 = win(t, at, at + 0.15, D.bell, D.bell + 0.4);
      const a2 = ss(D.lane + 0.2 + i * 0.12, D.lane + 0.45 + i * 0.12, t);
      const a = Math.max(a1, a2);
      floor.push(<Mark key={`m${i}`} x={x} z={0.62} a={a * 0.95} />);
      if (a > 0.01) {
        const [lx, ly] = floorPt(x, 0.62);
        labels.push(
          <div key={`n${i}`} style={{ position: "absolute", left: lx, top: ly - (overhead ? 0 : 44), transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * a})`, opacity: a, fontFamily: "AlexandriaSparr", fontWeight: 900, fontSize: overhead ? 30 : 46, color: overhead ? C.ink : C.bone, textShadow: overhead ? "none" : `0 2px 14px ${C.ia(0.9)}` }}>
            {ar(i + 1)}
          </div>,
        );
      }
    });
    // «أقوى منك؟»
    const [rx, ry] = over(AB, 0.46);
    labels.push(<Tag key="st" x={rx} y={ry} text="أقوى منك؟" a={win(t, D.stronger, D.stronger + 0.18, D.stop + 0.9, D.stop + 1.15)} size={46} />);
    labels.push(<Stamp key="no" x={540} y={400} t={t} at={D.not} text="مش أقوى منك" red hold={D.lane - D.not - 0.25} size={92} rot={-3} />);
    // «لعبته»: his line, from where he started to the ropes behind you
    const lane = ss(D.lane, D.lane + 0.9, t);
    if (lane > 0.01) {
      floor.push(<Lane key="lane" a={[-1.5, 0]} b={[T.RING, 0]} reveal={lane} alpha={0.62} width={0.7} />);
      floor.push(<FloorArrow key="la" p={[-1.5 + (T.RING + 1.5) * lane - 0.12, 0]} dir={[1, 0]} size={0.42} alpha={lane} />);
      const [gx, gy] = floorPt(-0.2, -1.35);
      labels.push(<Stamp key="game" x={gx} y={gy} t={t} at={D.laneTag} text="لعبته" red hold={9} size={84} rot={-2} />);
    }
  }

  /* ---- C · off the line */
  if (w === "C" && PB && AB) {
    const D = T.DC;
    const from = D.laneFrom;
    const laneA = ss(D.wrongFrom - 0.1, D.wrongFrom + 0.3, t) * 0.42 + 0.14 * clamp01(1 - Math.abs(t - D.x1 - 0.1) / 0.3) + 0.12 * clamp01(1 - Math.abs(t - D.x2 - 0.1) / 0.3);
    floor.push(<Lane key="lane" a={[Math.min(from[0], (sa as ActorOut).pos[0] - 0.2), 0]} b={[T.RING, 0]} alpha={laneA + 0.14 * ss(D.over, D.over + 0.5, t)} width={0.66} />);
    labels.push(<Wrong key="x1" t={t} at={D.x1} hold={0.75} text="خط مستقيم" y={262} />);
    labels.push(<Wrong key="x2" t={t} at={D.x2} hold={0.5} text="خطوة لورا" dim y={262} />);
    // the step off it: a quarter-circle round where he ends up
    const a0 = Math.atan2(D.old[1] - D.his[1], D.old[0] - D.his[0]);
    const a1 = Math.atan2(D.off[1] - D.his[1], D.off[0] - D.his[0]);
    const r0 = Math.hypot(D.old[0] - D.his[0], D.old[1] - D.his[1]);
    const arc = ss(D.angle, D.angle + 0.5, t);
    floor.push(<Arc key="arc" c={D.his} r={(r0 + 1.04) / 2} a0={a0} a1={a1 * 0.9} reveal={arc} alpha={arc} />);
    // where you were when he let it go
    const ghost = win(t, D.angle + 0.1, D.angle + 0.3, D.chips[1], D.chips[1] + 0.5);
    floor.push(<Mark key="was" x={D.old[0]} z={D.old[1]} a={ghost * 0.9} color="#C21026" r={0.2} />);
    const miss = clamp01(1 - Math.abs(t - D.miss) / 0.16);
    if (miss > 0.01) fx.push(<Glow key="miss" p={[D.old[0] - 0.05, 1.5, D.old[1]]} size={0.5 * miss} color="#E4E3DE" alpha={0.5 * miss} />);
    if (overhead) {
      const [hx, hy] = floorPt((sp as ActorOut).pos[0], (sp as ActorOut).pos[1] + 0.55);
      labels.push(<Tag key="you" x={hx} y={hy} text="إنت" a={ss(D.tagYou, D.tagYou + 0.2, t)} solid size={44} />);
      const [px, py] = floorPt(1.9, -1.25);
      labels.push(<Stamp key="path" x={px} y={py} t={t} at={D.tagPath} text="طريقه" red hold={9} size={70} rot={-2} />);
    }
  }

  /* ---- D · the toll */
  if (w === "D" && PB && AB) {
    const D = T.DD;
    const [hx, hy] = over(PB, 0.46);
    labels.push(<Stamp key="jab" x={hx} y={hy} t={t} at={D.tagJab} text="جاب" hold={0.42} size={62} rot={3} />);
    labels.push(<Stamp key="str" x={hx} y={hy} t={t} at={D.tagStraight} text="ستريت" hold={0.55} size={62} rot={-3} />);
    // the two targets
    const ring = (key: string, at: number, p: THREE.Vector3, text: string) => {
      const a = win(t, at - 0.12, at + 0.05, at + 0.5, at + 0.7);
      if (a <= 0.01) return;
      fx.push(<Glow key={key} p={[p.x, p.y, p.z]} size={0.55 * a * (1.25 - 0.25 * ss(at - 0.12, at + 0.1, t))} alpha={0.55 * a} />);
      const [x, y] = P(p.x, p.y, p.z);
      labels.push(
        <div key={key + "r"} style={{ position: "absolute", left: x, top: y, width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: 99, border: `5px solid ${C.bone}`, opacity: a, transform: `scale(${1.5 - 0.5 * ss(at - 0.12, at + 0.08, t)})` }} />,
      );
      labels.push(<Tag key={key + "t"} x={x - 150} y={y - 20} text={text} a={a} solid size={46} />);
    };
    ring("hd", D.headAt, AB.head, "الراس");
    ring("bd", D.bodyAt, new THREE.Vector3(AB.chest.x, AB.chest.y - 0.22, AB.chest.z), "الجسم");
    // he is the one who is not sure now
    const [rx, ry] = over(AB, 0.46);
    const th = win(t, D.think1, D.think1 + 0.18, D.thinkOut, D.thinkOut + 0.2);
    labels.push(<Tag key="th" x={rx} y={ry} text={t >= D.think2 ? "أدخل؟؟" : "أدخل؟"} a={th} size={50} />);
  }

  /* ---- E · on the ropes */
  let zoneHis = 0;
  let zoneYours = 0;
  if (w === "E" && PB && AB) {
    const D = T.DE;
    // the rope side lights when he has you on it
    zoneHis = 0.5 * win(t, D.band, D.band + 0.3, D.clinch, D.clinch + 0.4) + ss(D.his - 0.1, D.his + 0.3, t);
    zoneYours = ss(D.yours - 0.1, D.yours + 0.3, t);
    labels.push(<Wrong key="war" t={t} at={D.x} hold={D.xOut - D.x} text="حرب ضرب" y={262} />);
    if (overhead) {
      const [hx, hy] = floorPt(T.RING - 0.5, -1.5);
      labels.push(<Stamp key="his" x={hx} y={hy} t={t} at={D.his} text="ملعبه" red hold={9} size={72} rot={-2} />);
      const [yx, yy] = floorPt(-0.3, 0.75);
      labels.push(<Stamp key="yrs" x={yx} y={yy} t={t} at={D.yours} text="ملعبك" hold={9} size={72} rot={2} />);
    }
  }
  if (w === "J") zoneHis = 0.4 * (1 - ss(T.DJ.turn, T.DJ.exit, t));

  /* ---- F · Mayweather v Hatton */
  if (w === "F" && PB && AB) {
    const D = T.DF;
    const [fx0, fy0] = over(PB, 0.42);
    const [hx0, hy0] = over(AB, 0.42);
    const names = win(t, D.cardOut, D.cardOut + 0.3, D.label - 0.45, D.label - 0.25);
    labels.push(<Tag key="nf" x={fx0} y={fy0} text="مايويذر" a={names} solid size={40} />);
    labels.push(<Tag key="nh" x={hx0} y={hy0} text="هاتون" a={names} size={40} />);
    // the line he lunged on
    const ln = win(t, D.land - 0.75, D.land - 0.45, T.T_.TG - 0.3, T.T_.TG - 0.1);
    if (ln > 0.01) {
      const far: V2 = [D.aim[0] + D.u[0] * 1.4, D.aim[1] + D.u[1] * 1.4];
      floor.push(<Lane key="lane" a={D.from} b={far} alpha={0.5 * ln} width={0.6} reveal={ss(D.land - 0.75, D.land - 0.3, t)} />);
    }
    labels.push(<Stamp key="ch" x={540} y={410} t={t} at={D.label} text="CHECK HOOK" red latin hold={T.T_.TG - D.label - 0.3} size={96} rot={-3} />);
    const ch = (mate as PressActor).charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="load" p={[AB.gloveL.x, AB.gloveL.y, AB.gloveL.z]} size={0.45 * ch} alpha={0.5 * ch} />);
  }

  /* ---- G · the idea */
  if (w === "G" && PB && AB) {
    const D = T.DG;
    labels.push(<Wrong key="hard" t={t} at={D.x} hold={D.xOut - D.x} text="تضرب أقوى" y={250} />);
    const ch = (hero as PressActor).charge.at(t);
    if (ch > 0.02) fx.push(<Glow key="load" p={[PB.gloveR.x, PB.gloveR.y, PB.gloveR.z]} size={0.45 * ch} alpha={0.5 * ch} />);
    const [rx, ry] = over(AB, 0.46);
    labels.push(<Tag key="need" x={rx} y={ry} text="حدا يضغط عليك" a={win(t, D.need, D.need + 0.2, D.needOut, D.needOut + 0.15)} size={44} />);
  }

  /* ---- H · the bag does not follow */
  if (isBag && sp) {
    const D = T.DH;
    const a = ss(D.line, D.line + 0.3, t);
    if (a > 0.01) floor.push(<FloorLine key="gap" a={[T.BAG[0] + 0.24, 0]} b={[sp.pos[0] - 0.2, 0]} alpha={0.8 * a} width={0.022} dashed />);
  }

  const dent = T.ropeDent(w, t);
  const dentZ = w === "F" ? 0 : (w === "E" || w === "J") && sa && sp ? (sa.pos[0] > sp.pos[0] ? sa.pos[1] : sp.pos[1]) : sp ? sp.pos[1] : 0;
  const vignette = w === "F" ? 0.42 : w === "A" ? 0.35 * ss(T.DA.stop, T.DA.stop + 0.5, t) * (1 - ss(T.DA.lane - 0.2, T.DA.lane + 0.3, t)) : 0;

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
            <RopeRing cam={cam.pos} look={cam.target} logo={logo} open={isBag ? 1 : 0} dent={dent} dentZ={dentZ} />
            <Zones his={zoneHis} yours={zoneYours} />
            {floor}
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {isBag ? <HeavyBag x={T.BAG[0]} z={T.BAG[1]} angle={T.bagAngle(t)} /> : null}
        {isBag ? <BlobShadow x={T.BAG[0]} z={T.BAG[1]} r={0.5} a={0.45} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={110} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62} a={0.55} />
            <Fighter rig={rig} out={d.out} look={d.look} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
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
          {sp && sa && !overhead ? <MiniRing t={t} hero={sp.pos as V2} rival={sa.pos as V2} rivalFacing={sa.facing} trail={trail} showBack={w !== "F"} /> : null}
          {/* the first thing */}
          <Chips t={t} at={T.DC.chips} items={["يوقف", "يلف", "يضبط"]} tOut={T.DC.chipsOut} />
          {/* the second */}
          <Toll t={t} />
          {/* the third */}
          <Chips t={t} at={T.DE.chips} items={["كلينش", "لفّه", "اطلع"]} tOut={T.DE.chipsOut} />
          {/* the proof */}
          <FightCard t={t} />
          <RoundCounter t={t} />
          {/* the idea */}
          <Chips t={t} at={T.DG.chips} items={["المكان", "الفرص"]} tOut={T.DG.chipsOut} lead="ما تعطيه:" y={250} />
          {/* the ask */}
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
    </AbsoluteFill>
  );
};

export const SparrPressReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrPressScene t={frame / T.FPS} />;
};

/** the cover: your back on the ropes */
export const SparrPressCover: React.FC = () => <SparrPressScene t={T.COVER_T} cover />;

export { K, U };
