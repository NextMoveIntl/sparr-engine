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
import { Fighter, LOOK, bonesOf, type Look, type Rig } from "../SparrFiveReel/fighter";
import { Bags, GymFloor, Lights, MapFloor, Pool, Ring, Truss } from "../SparrFiveReel/env";
import { SHOTS } from "./shots";
import * as T from "./timeline";
import { U } from "./timeline";
import { ahead } from "./actor";
import { Captions, CoverTitle, EndCard, Handle, LevelMeter, Link, Pattern, PhoneScene, QuestionCard, Stamp, Tag, Target, Tracker, WordmarkHit } from "./ui";

export const DURATION = T.DURATION;

/* --------------------------------------------------------------- assets -- */

type Assets = { rig: Rig; map: THREE.Texture; logo: THREE.Texture };
const useAssets = () => {
  const [state, setState] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("southpaw assets"));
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

/** a point mirrored about a fighter's centre line (southpaws are drawn mirrored; floor marks follow) */
const mirrorPt = (out: ActorOut, p: [number, number]): [number, number] => {
  const f = [Math.sin(out.facing), Math.cos(out.facing)];
  const d = [p[0] - out.pos[0], p[1] - out.pos[1]];
  const k = d[0] * f[0] + d[1] * f[1];
  return [out.pos[0] + 2 * k * f[0] - d[0], out.pos[1] + 2 * k * f[1] - d[1]];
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

/** a ring on the canvas */
const FootRing: React.FC<{ p: [number, number]; a: number; color?: string; r?: number }> = ({ p, a, color = C.red, r = 0.1 }) =>
  a <= 0.01 ? null : (
    <mesh position={[p[0], 0.014, p[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r - 0.03, r, 40]} />
      <meshBasicMaterial color={color} transparent opacity={a} depthWrite={false} />
    </mesh>
  );

/** a cone on the canvas from a fighter toward a target: the angle a punch has */
const Cone: React.FC<{ from: [number, number]; to: [number, number]; w: number; a: number; color?: string }> = ({ from, to, w, a, color = C.red }) => {
  if (a <= 0.01) return null;
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const len = Math.hypot(dx, dz);
  const ang = Math.atan2(dx, dz);
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(-w / 2, len);
  shape.lineTo(w / 2, len);
  shape.lineTo(0, 0);
  return (
    <mesh position={[from[0], 0.012, from[1]]} rotation={[-Math.PI / 2, ang, 0, "YXZ"]}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial color={color} transparent opacity={0.3 * a} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/* -------------------------------------------------------------- scene -- */

/** a translucent bone man: where he would still be standing */
const GHOST: Look = { body: "#E4E3DE", joint: "#B8B6B0", glove: "#E4E3DE", gloss: 0.2 };

type Draw = { key: string; out: ActorOut; look: Look; scale?: number; mirror?: boolean; opacity?: number; shadows?: boolean };

/** the liver: under the right ribs, a hand's width right of the centre line, a little forward */
const liverOf = (out: ActorOut, head: THREE.Vector3): [number, number, number] => {
  const p = ahead(out.pos, out.facing, -0.14, 0.1);
  return [p[0], head.y - 0.5, p[1]];
};

export const SparrSouthpawScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const assets = useAssets();
  if (!assets) return <AbsoluteFill style={{ backgroundColor: C.ink }} />;
  const { rig, map, logo } = assets;
  const w = T.worldOf(t);
  const tw = t;
  const cast = T.castOf(w);
  const hero = cast.h;
  const opp = cast.o;
  const isMap = w === "W6";

  const sh = hero ? hero.at(tw, 0.3) : null;
  const so = opp ? opp.at(tw, 1.7) : null;
  // every opponent in this reel is a southpaw: drawn mirrored
  const oppMirror = true;

  /* ---- camera */
  const focus = (f: Focus, ts: number): [number, number] => {
    if (Array.isArray(f)) return f;
    const hp = hero ? hero.at(ts).pos : [0, 0];
    const op = opp ? opp.at(ts).pos : hp;
    if (f === "H") return hp as [number, number];
    if (f === "O") return op as [number, number];
    return [(hp[0] + op[0]) / 2, (hp[1] + op[1]) / 2];
  };
  const span = (ts: number) => {
    if (!hero || !opp) return 0;
    const a = hero.at(ts).pos;
    const b = opp.at(ts).pos;
    return Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.05;
  };
  const whip = whipAt(t);
  const cam = applyWhip(camAt(SHOTS[w], tw, focus, span, 0.8), cover ? 0 : whip.ang);
  const P = projector(cam);
  const camD = cam.pos.distanceTo(cam.target);

  /* ---- light: a red wash when a liver shot lands, the question in a dim red room */
  const liverFlash = Math.max(clamp01(1 - (tw - T.D2.land) / 1.3) * (tw >= T.D2.land ? 1 : 0), clamp01(1 - (tw - T.D7.land) / 1.3) * (tw >= T.D7.land ? 1 : 0));
  const level = w === "W5" ? 0.62 : 1;
  const red = w === "W5" ? 0.55 : 0.15 + 0.6 * liverFlash;
  const spot = w === "W5" ? 1.4 : 1;
  const trussOn = cam.pos.y < 4.9 && !isMap;

  /* ---- fighters */
  const draws: Draw[] = [];
  if (sh) draws.push({ key: "h", out: sh, look: LOOK.hero });
  if (so) draws.push({ key: "o", out: so, look: LOOK.rival, mirror: oppMirror });
  if (w === "W4") {
    T.W4.others.forEach((o, i) => {
      const out = o.a.at(tw, 0.9 * i);
      draws.push({ key: `x${i}`, out, look: o.look, scale: o.scale, mirror: true });
    });
  }

  const fx: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const HB = sh ? bonesOf(rig, sh) : null;
  const OB = so ? bonesOf(rig, so, { mirror: oppMirror }) : null;
  // the southpaw's LEFT glove is the rig's rear (R) hand, mirrored
  const oppLeft = OB ? OB.gloveR : null;

  /* ---- every push is a blow landing: a flash on that man's head */
  for (const [a, b, k] of [
    [hero, HB, "h"],
    [opp, OB, "o"],
  ] as const) {
    if (!a || !b) continue;
    a.pushes.forEach((p, i) => {
      const kk = clamp01(1 - Math.abs(tw - p.t) / 0.12);
      if (kk <= 0.01) return;
      const hd = b.head;
      fx.push(<Glow key={`im${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.75 * kk} alpha={kk * 0.9} />);
      fx.push(<Glow key={`im2${k}${i}`} p={[hd.x, hd.y, hd.z]} size={0.22 * kk} color="#FFFFFF" alpha={kk} />);
    });
  }

  /* ---- the loaded left: wherever a southpaw's charge is up, his left glove burns */
  if (opp && oppLeft) {
    const ch = opp.charge.at(tw);
    if (ch > 0.01) {
      fx.push(<Glow key="chg" p={[oppLeft.x, oppLeft.y, oppLeft.z]} size={0.55 * ch + 0.08 * Math.sin(tw * 9)} alpha={0.85 * ch} />);
      fx.push(<Glow key="chg2" p={[oppLeft.x, oppLeft.y, oppLeft.z]} size={0.16 * ch} color="#FFFFFF" alpha={0.6 * ch} />);
    }
  }

  /* ---- W0 · the hook */
  if (w === "W0" && OB && HB) {
    const [x, y] = P(OB.head.x, OB.head.y + 0.45, OB.head.z);
    labels.push(<Tag key="sp" x={x} y={y} text="ساوث باو" a={win(tw, U.southpawTag, U.southpawTag + 0.2, U.southpawTagOut, U.southpawTagOut + 0.25)} red size={46} />);
    const [gx, gy] = P(oppLeft!.x, oppLeft!.y - 0.22, oppLeft!.z);
    labels.push(<Tag key="lh" x={gx} y={gy} text="إيده اليسار" a={win(tw, U.southpawTag + 0.35, U.southpawTag + 0.55, U.southpawTagOut, U.southpawTagOut + 0.25)} size={36} />);
    const [sx, sy] = P(HB.head.x, HB.head.y + 0.42, HB.head.z);
    labels.push(<Stamp key="st0" x={sx} y={sy} t={tw} at={U.stamp0} text="اليسار المستقيمة" red hold={0.9} />);
  }

  /* ---- W1 · the lead foot */
  if (w === "W1" && sh && so && HB && OB) {
    const heroLead = sh.footL;
    const oppLead = mirrorPt(so, so.footL);
    const fa = win(tw, T.D1.feet, T.D1.feet + 0.25, T.D1.feetOut, T.D1.feetOut + 0.3);
    fx.push(<FootRing key="hl" p={heroLead} a={fa} color="#E4E3DE" />);
    fx.push(<FootRing key="ol" p={oppLead} a={fa} />);
    const [flx, fly] = P(heroLead[0], 0, heroLead[1] - 0.3);
    labels.push(<Tag key="flt" x={flx} y={fly} text="رجلك الأمامية" a={win(tw, T.D1.feet + 0.1, T.D1.feet + 0.35, T.D1.line + 0.6, T.D1.line + 0.9)} size={36} />);
    // the line both lead feet sit on
    const la = win(tw, T.D1.line, T.D1.line + 0.25, T.D1.lineOut, T.D1.lineOut + 0.3);
    const mid: [number, number] = [(heroLead[0] + oppLead[0]) / 2, (heroLead[1] + oppLead[1]) / 2];
    fx.push(<FloorLine key="sl" a={[mid[0], mid[1] - 1.4]} b={[mid[0], mid[1] + 1.4]} color="#C21026" alpha={la * 0.8} width={0.03} dashed y={0.018} />);
    const [lx, ly] = P(mid[0] + 0.5, 0, mid[1] + 1.1);
    labels.push(<Tag key="lt" x={lx} y={ly} text="نفس الخط" a={la} red />);
    // «برا رجله»
    const oa = win(tw, T.D1.outside, T.D1.outside + 0.2, T.D1.outsideOut, T.D1.outsideOut + 0.3);
    const [ox, oy] = P(heroLead[0], 0, heroLead[1] + 0.35);
    labels.push(<Tag key="out" x={ox} y={oy} text="برا" a={oa} solid size={44} />);
    // «باتجاه يسارك»: the way the foot went
    const from = T.W1.h.at(T.D1.step - 0.1).footL;
    const to = T.W1.h.at(T.D1.step + 1.2).footL;
    const aa = win(tw, T.D1.arrow, T.D1.arrow + 0.25, T.D1.arrowOut, T.D1.arrowOut + 0.3);
    fx.push(<FloorLine key="arr" a={from} b={to} color="#C21026" alpha={aa} width={0.04} y={0.02} />);
    fx.push(<FootRing key="arrh" p={to} a={aa} r={0.13} />);
    const [ax, ay] = P(to[0] + 0.35, 0, to[1] + 0.2);
    labels.push(<Tag key="arrt" x={ax} y={ay} text="يسارك" a={aa} red size={40} />);
    // the angle for the straight right
    const ang = win(tw, T.D1.angle, T.D1.angle + 0.3, T.D1.angleOut, T.D1.angleOut + 0.3);
    const cfrom = ahead(sh.pos, sh.facing, -0.18, 0.1);
    fx.push(<Cone key="cone" from={cfrom} to={[so.pos[0], so.pos[1]]} w={0.9} a={ang} />);
    const [cx, cy] = P((cfrom[0] + so.pos[0]) / 2 - 0.1, 0.02, (cfrom[1] + so.pos[1]) / 2 + 0.6);
    labels.push(<Tag key="angt" x={cx} y={cy} text="زاوية لليمين" a={ang} red size={44} />);
    // «خط اليسار القوية»: the line of his left, through where the head was
    const hl = win(tw, T.D1.headLine, T.D1.headLine + 0.3, T.D1.headLineOut, T.D1.headLineOut + 0.3);
    const g0 = ahead(so.pos, so.facing, 0.16, 0.2);
    const g1 = ahead(so.pos, so.facing, 0.16, 2.2);
    fx.push(<FloorLine key="hline" a={g0} b={g1} color="#C21026" alpha={hl * 0.9} width={0.03} dashed y={0.019} />);
    const [hx, hy] = P(g1[0] - 0.2, 0, g1[1] - 0.45);
    labels.push(<Tag key="hlt" x={hx} y={hy} text="خط اليسار" a={hl} red size={40} />);
    // the ghost: where he would still be standing, on the line
    const ga = win(tw, T.D1.ghost, T.D1.ghost + 0.3, T.D1.ghostOut, T.D1.ghostOut + 0.3);
    if (ga > 0.01) {
      const gout = T.W1.ghost.at(tw, 0.3);
      draws.push({ key: "g1", out: gout, look: GHOST, opacity: 0.4 * ga, shadows: false });
      // his left passes through the ghost's head
      const gb = bonesOf(rig, gout);
      const hit = clamp01(1 - Math.abs(tw - (T.D1.miss + 0.19 * 2.2)) / 0.3);
      if (hit > 0.01) fx.push(<Glow key="gh" p={[gb.head.x, gb.head.y, gb.head.z]} size={0.7 * hit} alpha={0.8 * hit} />);
      const [mx, my] = P(gb.head.x, gb.head.y + 0.4, gb.head.z);
      labels.push(<Stamp key="miss1" x={mx} y={my} t={tw} at={T.D1.miss + 0.19 * 2.2} text="فاتت" hold={1.0} />);
    }
  }

  /* ---- W2 · the liver */
  let target: React.ReactNode = null;
  if (w === "W2" && sh && so && HB && OB) {
    const lv = liverOf(so, OB.head);
    const [tx, ty] = P(lv[0], lv[1], lv[2]);
    const ta = win(tw, T.D2.target - 0.2, T.D2.target, T.D2.targetOut, T.D2.targetOut + 0.3);
    const t2 = win(tw, T.D2.target2, T.D2.target2 + 0.25, T.D2.target2Out, T.D2.target2Out + 0.3);
    const burst = tw >= T.D2.land ? clamp01((tw - T.D2.land) / 0.5) : 0;
    const shown = Math.max(ta, t2 * (burst > 0 ? 1 - burst : 1));
    target = <Target x={tx} y={ty} a={shown} t={tw} burst={burst} label={ta > 0.5 ? "الكبد" : undefined} />;
    // «بجهته اليمين»
    const sa = win(tw, T.D2.side, T.D2.side + 0.25, T.D2.sideOut, T.D2.sideOut + 0.3);
    const [sx, sy] = P(lv[0], lv[1] - 0.35, lv[2] + 0.1);
    labels.push(<Tag key="side" x={sx} y={sy} text="جهته اليمين" a={sa} size={40} />);
    // «الأقرب لإيدك اليسار»: the lead glove, and the line to the liver
    const ga = win(tw, T.D2.glove, T.D2.glove + 0.3, T.D2.gloveOut, T.D2.gloveOut + 0.3);
    const g = HB.gloveL;
    if (ga > 0.01) fx.push(<Glow key="lg" p={[g.x, g.y, g.z]} size={0.4 * ga} color="#E4E3DE" alpha={0.7 * ga} />);
    const [gx, gy] = P(g.x, g.y, g.z);
    labels.push(<Link key="lnk" a={[gx, gy]} b={[tx, ty]} k={ss(T.D2.glove, T.D2.glove + 0.5, tw)} alpha={ga * 0.9} />);
    const [glx, gly] = P(g.x, g.y - 0.3, g.z);
    labels.push(<Tag key="glt" x={glx} y={gly} text="إيدك اليسار" a={ga} size={36} />);
    // the naked hook punished
    const [hx, hy] = P(HB.head.x, HB.head.y + 0.42, HB.head.z);
    labels.push(<Stamp key="nos" x={hx} y={hy} t={tw} at={T.D2.noSetup} text="من غير تجهيز" red hold={0.9} />);
    // the feint
    const [fx0, fy0] = P(g.x, g.y + 0.3, g.z);
    labels.push(<Stamp key="feint" x={fx0} y={fy0} t={tw} at={T.D2.feint + 0.05} text="فينت" hold={0.5} size={46} />);
    // «خليه يرفع إيده»
    const [ux, uy] = P(OB.head.x, OB.head.y + 0.4, OB.head.z);
    labels.push(<Tag key="up" x={ux} y={uy} text="إيده فوق" a={win(tw, T.D2.raise + 0.1, T.D2.raise + 0.3, T.D2.hook, T.D2.hook + 0.25)} size={40} />);
    // the liver shot lands
    labels.push(<Stamp key="lvs" x={tx} y={ty - 110} t={tw} at={T.D2.land} text="الكبد" red hold={1.3} size={64} />);
  }

  /* ---- W3 · don't be predictable */
  if (w === "W3" && sh && so && HB && OB) {
    const [hx, hy] = P(HB.head.x, HB.head.y + 0.42, HB.head.z);
    labels.push(<Stamp key="pred" x={hx} y={hy} t={tw} at={T.D3.stamp} text="متوقع" red hold={1.0} />);
    // «بيستنى»
    const [wx, wy] = P(OB.head.x, OB.head.y + 0.42, OB.head.z);
    labels.push(<Tag key="wait" x={wx} y={wy} text="مستني" a={win(tw, T.D3.charge + 0.2, T.D3.charge + 0.45, T.D3.fire, T.D3.fire + 0.2)} red size={40} />);
    // «خط الهجوم»: the line of his left, and the head off it
    const al = win(tw, T.D3.attackLine, T.D3.attackLine + 0.3, T.D3.attackLineOut, T.D3.attackLineOut + 0.3);
    const g0 = ahead(so.pos, so.facing, 0.16, 0.2);
    const g1 = ahead(so.pos, so.facing, 0.16, 2.0);
    fx.push(<FloorLine key="aline" a={g0} b={g1} color="#C21026" alpha={al * 0.9} width={0.03} dashed y={0.019} />);
    const [lx, ly] = P(g1[0] - 0.1, 0, g1[1] - 0.4);
    labels.push(<Tag key="alt" x={lx} y={ly} text="خط الهجوم" a={al} red size={40} />);
    // «الفراغ»: the hole over his extended arm
    const ga = win(tw, T.D3.gap, T.D3.gap + 0.25, T.D3.gapOut, T.D3.gapOut + 0.3);
    if (ga > 0.01 && oppLeft) {
      const gp: [number, number, number] = [(oppLeft.x + OB.head.x) / 2, (oppLeft.y + OB.head.y) / 2 + 0.06, (oppLeft.z + OB.head.z) / 2];
      const [gx, gy] = P(gp[0], gp[1], gp[2]);
      labels.push(
        <div key="gap" style={{ position: "absolute", left: gx - 70, top: gy - 70, width: 140, height: 140, borderRadius: 99, border: `5px dashed ${C.bone}`, opacity: ga, transform: `scale(${0.7 + 0.3 * ga}) rotate(${tw * 40}deg)` }} />,
      );
      labels.push(<Tag key="gapt" x={gx} y={gy - 110} text="الفراغ" a={ga} size={44} />);
    }
    // «اطلع بزاوية»: the spot he left, the way he went
    const spot = T.W3.h.at(T.D3.exit - 0.1).pos;
    const after = T.W3.h.at(T.D3.exit + 1.1).pos;
    const spa = win(tw, T.D3.spot, T.D3.spot + 0.25, T.D3.spotOut, T.D3.spotOut + 0.3);
    fx.push(<FootRing key="spot" p={spot} a={spa} r={0.42} />);
    const ca = win(tw, T.D3.exit + 0.2, T.D3.exit + 0.5, T.D3.spotOut, T.D3.spotOut + 0.3);
    fx.push(<FloorLine key="way" a={spot} b={after} color="#E4E3DE" alpha={ca} width={0.05} dashed y={0.02} />);
    const [ax, ay] = P(after[0], 0, after[1] + 0.5);
    labels.push(<Tag key="wayt" x={ax} y={ay} text="بزاوية" a={ca} solid />);
    const [px, py] = P(spot[0], 0, spot[1] + 0.55);
    labels.push(<Tag key="spott" x={px} y={py} text="قدامه" a={win(tw, T.D3.ghost, T.D3.ghost + 0.25, T.D3.ghostOut, T.D3.ghostOut + 0.3)} red />);
    // the ghost, and his left through it
    const gga = win(tw, T.D3.ghost, T.D3.ghost + 0.3, T.D3.ghostOut, T.D3.ghostOut + 0.3);
    if (gga > 0.01) {
      const gout = T.W3.ghost.at(tw, 0.3);
      draws.push({ key: "g3", out: gout, look: GHOST, opacity: 0.4 * gga, shadows: false });
      const gb = bonesOf(rig, gout);
      const hitT = T.D3.miss + 0.19 * 1.6;
      const hit = clamp01(1 - Math.abs(tw - hitT) / 0.3);
      if (hit > 0.01) fx.push(<Glow key="gh3" p={[gb.head.x, gb.head.y, gb.head.z]} size={0.7 * hit} alpha={0.8 * hit} />);
      const [mx, my] = P(gb.head.x, gb.head.y + 0.4, gb.head.z);
      labels.push(<Stamp key="miss3" x={mx} y={my} t={tw} at={hitT} text="فاتت" hold={0.9} />);
    }
  }

  /* ---- W4 · three southpaws, and reading them */
  let scan: React.ReactNode = null;
  if (w === "W4") {
    T.W4.others.forEach((o, i) => {
      const out = o.a.at(tw, 0.9 * i);
      const b = bonesOf(rig, out, { mirror: true, scale: o.scale });
      const [x, y] = P(b.head.x, b.head.y + 0.5, b.head.z);
      labels.push(<Tag key={`who${i}`} x={x} y={y} text={o.name} a={win(tw, o.at, o.at + 0.25, T.D4.tagsOut, T.D4.tagsOut + 0.3)} red={i === 1} solid={i !== 1} size={44} />);
    });
    const sa = win(tw, T.D4.scan, T.D4.scan + 0.2, T.D4.scanOut, T.D4.scanOut + 0.2);
    if (sa > 0.01) {
      const i = Math.floor((tw - T.D4.scan) / 0.45) % 3;
      const o = T.W4.others[i];
      const b = bonesOf(rig, o.a.at(tw, 0.9 * i), { mirror: true, scale: o.scale });
      const [x, y] = P(b.head.x, b.head.y - 0.3, b.head.z);
      const k = ss(0, 0.2, ((tw - T.D4.scan) % 0.45) / 0.45);
      scan = (
        <div style={{ position: "absolute", left: x - 150, top: y - 150, width: 300, height: 300, opacity: sa, transform: `scale(${1.3 - 0.3 * k})` }}>
          {[0, 90, 180, 270].map((d) => (
            <div key={d} style={{ position: "absolute", inset: 0, transform: `rotate(${d}deg)` }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: 60, height: 6, background: C.bone }} />
              <div style={{ position: "absolute", left: 0, top: 0, width: 6, height: 60, background: C.bone }} />
            </div>
          ))}
          <div style={{ position: "absolute", left: "50%", top: -50, transform: "translateX(-50%)", fontFamily: "AlexandriaSparr", fontWeight: 700, fontSize: 34, color: C.bone, background: C.ia(0.7), padding: "2px 14px", whiteSpace: "nowrap", direction: "rtl" }}>اقرأه</div>
        </div>
      );
    }
  }

  /* ---- W7 · the move, applied */
  if (w === "W7" && so && OB) {
    const lv = liverOf(so, OB.head);
    const [tx, ty] = P(lv[0], lv[1], lv[2]);
    const burst = tw >= T.D7.land ? clamp01((tw - T.D7.land) / 0.5) : 0;
    const ta = win(tw, T.D7.hook - 0.3, T.D7.hook - 0.1, T.D7.land, T.D7.land + 0.3);
    target = <Target x={tx} y={ty} a={ta} t={tw} burst={burst} />;
    labels.push(<Stamp key="lvs7" x={tx} y={ty - 110} t={tw} at={T.D7.land} text="الكبد" red hold={0.8} size={64} />);
  }

  const focusPt: [number, number] = sh ? sh.pos : [0, 0];
  const dip = clamp01(1 - Math.abs(t - U.question) / 0.16);
  const hitFlash = Math.max(clamp01(1 - Math.abs(tw - T.D2.land) / 0.08), clamp01(1 - Math.abs(tw - T.D7.land) / 0.08));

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
            <Ring cam={cam.pos} logo={logo} />
          </>
        )}
        {trussOn ? <Truss level={level} /> : null}
        {!isMap ? <Bags t={t} alpha={1} /> : null}
        {!isMap ? <Pool x={focusPt[0]} z={focusPt[1]} a={0.06 * level} r={2.4} /> : null}
        {!isMap ? <Dust t={t} center={focusPt} n={110} /> : null}
        {draws.map((d) => (
          <React.Fragment key={d.key}>
            {(d.opacity ?? 1) > 0.6 ? <BlobShadow x={d.out.pos[0]} z={d.out.pos[1]} r={0.62 * (d.scale ?? 1)} a={0.55 * (d.opacity ?? 1)} /> : null}
            <Fighter rig={rig} out={d.out} look={d.look} scale={d.scale} mirror={d.mirror} opacity={d.opacity} shadows={d.shadows} />
          </React.Fragment>
        ))}
        {fx}
      </ThreeCanvas>

      {isMap ? <AbsoluteFill style={{ background: C.ia(0.45) }} /> : null}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ia(0.85)} 0%, ${C.ia(0.5)} 22%, transparent 42%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${C.ia(0.6)} 0%, transparent 20%)` }} />
      {cover ? (
        <>
          {target}
          <CoverTitle />
        </>
      ) : (
        <>
          {target}
          {labels}
          {scan}
          <Tracker t={t} />
          <LevelMeter t={t} />
          <Pattern t={t} />
          <QuestionCard t={t} />
          <PhoneScene t={t} />
          <Handle t={t} />
          <Captions t={t} />
          <EndCard t={t} />
          <WordmarkHit t={t} />
        </>
      )}
      <Grain />
      {!cover && hitFlash > 0.01 ? <AbsoluteFill style={{ backgroundColor: C.bone, opacity: hitFlash * 0.35 }} /> : null}
      {!cover && dip > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: dip * 0.7 }} /> : null}
    </AbsoluteFill>
  );
};

export const SparrSouthpawReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrSouthpawScene t={frame / T.FPS} />;
};

/** the cover: the liver target on the southpaw, the hook over it */
export const SparrSouthpawCover: React.FC = () => <SparrSouthpawScene t={T.COVER_T} cover />;
