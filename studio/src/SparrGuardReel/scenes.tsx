import React from "react";
import * as THREE from "three";
import type { Rig } from "../SparrFiveReel/fighter";
import type { ActorOut } from "../SparrFiveReel/actor";
import { FRAME_OFF, type FrameState, Headguard } from "./guard";
import { BONE, STEEL, Man, frameOf, type Extra, type Frame, type GuardOn, type Reach } from "./man";
import { Glow, PAD_TOP, RING, Spray, Under, type Rigging } from "./place";
import * as T from "./timeline";
import { K, ss, type Blow, type Id } from "./timeline";

/** One picture: where the lens is, how the place is lit, who is in it. */
export type Shot = {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll?: number;
  light: Rigging;
  haze: number;
  nodes: React.ReactNode[];
  frame?: FrameState;
  mine?: Mine;
  flash?: number;
  shake?: number;
  hide?: ("px" | "nx" | "pz" | "nz")[];
  hidePost?: number[];
};
export type Mine = { L: { p: V3; d: V3 }; R: { p: V3; d: V3 } };
type V3 = THREE.Vector3;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const bump = (t: number, c: number, w: number) => Math.exp(-Math.pow((t - c) / w, 2));
/** 0 → 1 → 0 round a landing: draws back, goes, holds, comes home */
const stroke = (dt: number, out = 0.17, hold = 0.06, back = 0.34) => {
  if (dt < -out) return 0;
  if (dt < 0) {
    const u = 1 + dt / out;
    return u * u * (3 - 2 * u);
  }
  if (dt < hold) return 1;
  return 1 - ss(hold, hold + back, dt);
};
/** a point that travels through keys [time, x, y, z] on a smooth curve */
const path = (keys: [number, number, number, number][], t: number): V3 => {
  if (t <= keys[0][0]) return v(keys[0][1], keys[0][2], keys[0][3]);
  for (let i = 1; i < keys.length; i++) {
    const [b, bx, by, bz] = keys[i];
    if (t <= b) {
      const [a, ax, ay, az] = keys[i - 1];
      const k = ss(a, b, t);
      return v(mix(ax, bx, k), mix(ay, by, k), mix(az, bz, k));
    }
  }
  const l = keys[keys.length - 1];
  return v(l[1], l[2], l[3]);
};
const shift = (o: ActorOut, dx: number, dz: number): ActorOut => ({ ...o, pos: [o.pos[0] + dx, o.pos[1] + dz] });
const posed = (o: ActorOut, p: Partial<ActorOut["pose"]>): ActorOut => ({ ...o, pose: { ...o.pose, ...p } });

/* ---------------------------------------------------------------- lights -- */
const HOUSE: Rigging = { key: 1, house: 0.75, rim: 1, red: 0.45, fill: 0.85, warm: true, at: [0, 0] };
const COLD: Rigging = { key: 1.2, house: 0.3, rim: 1.35, red: 0.1, fill: 0.6, warm: false, at: [0, 0] };
/** after the turn the house lights stay down: one hard square of light on the ring */
const HARD: Rigging = { key: 1.2, house: 0.5, rim: 1.3, red: 0.5, fill: 0.6, warm: true, at: [0, 0] };

/* ------------------------------------------------------------- your eyes -- */
export const EYE = v(0, 1.6, 0.52);
const POV_FOV = 55;
const partner = T.facing(-0.6);

/** the glove's road to you, in the lens's own metres: x right, y up, z ahead of you */
const roadOf = (b: Blow, home: V3): [number, number, number, number][] => {
  const s = b.slow ?? 1;
  const sd = b.hand === "L" ? 1 : -1;
  const h: [number, number, number] = [home.x, home.y, home.z];
  if (b.kind === "straight") {
    const e: [number, number, number] = b.to === "guard" ? [sd * 0.035, -0.115, 0.52] : [0, -0.03, 0.42];
    return [[-0.24 * s, ...h], [-0.15 * s, h[0], h[1], h[2] + 0.06], [0, ...e], [0.05, ...e], [0.36 * s, ...h]];
  }
  const e: [number, number, number] = b.to === "guard" ? [sd * 0.135, -0.05, 0.5] : [sd * 0.118, -0.012, 0.4];
  const th: [number, number, number] = [e[0] - sd * 0.1 * Math.min(1, b.mag * 1.2), e[1], e[2] + 0.03];
  return [
    [-0.42 * s, ...h],
    [-0.17 * s, sd * 0.47, 0.0, 0.68],
    [-0.06 * s, sd * 0.3, -0.01, 0.5],
    [0, ...e],
    [0.07, ...th],
    [0.2, sd * -0.02 + e[0] * 0.3, -0.1, 0.62],
    [0.5 * s, ...h],
  ];
};
const pov = (rig: Rig, id: Id, t: number, o: { mine?: (m: Mine) => void; yaw?: number; open?: boolean; still?: number; noBlowPads?: boolean } = {}): Shot => {
  const blows = T.BLOWS[id] ?? [];
  const h = T.headSwing(id, t);
  const breathe = Math.sin(t * 1.9) * 0.006;
  // the lens: your head. A shot turns it, tips it and carries it off the line
  const yaw = h.yaw * 0.46 + (o.yaw ?? 0) + Math.sin(t * 1.1) * 0.006;
  const eye = EYE.clone().add(v(-h.yaw * 0.12 + Math.sin(t * 1.3) * 0.008, breathe - Math.abs(h.yaw) * 0.04, Math.abs(h.yaw) * 0.05));
  const pitch = (id === "I" ? 0.03 : -0.115) - Math.abs(h.yaw) * 0.08;
  const dir = v(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const toWorld = (p: V3) => v(EYE.x + p.x, EYE.y + p.y, EYE.z - p.z);

  /* the man in front of you */
  let out = partner.at(t, 0.4);
  const base = frameOf(rig, out);
  const x: Extra = {};
  let lean = 0;
  let tw = 0;
  for (const b of blows) {
    const dt = t - b.t;
    const s = b.slow ?? 1;
    if (dt < -0.5 * s || dt > 0.55 * s) continue;
    const g = b.hand === "L" ? base.gloveL : base.gloveR;
    const home = v(g.x - EYE.x, g.y - EYE.y, EYE.z - g.z);
    const r: Reach = { p: toWorld(path(roadOf(b, home), dt)), k: 1, elbow: b.kind === "hook" ? 1.15 * stroke(dt, 0.3 * s, 0.1, 0.4) : 0 };
    x[b.hand] = r;
    const k = stroke(dt, 0.26 * s, 0.08, 0.36 * s);
    lean += 0.16 * k;
    tw += (b.hand === "L" ? 1 : -1) * 0.5 * k * (b.kind === "hook" ? 1 : 0.9);
  }
  out = posed(out, { torsoYaw: out.pose.torsoYaw + tw, torsoLean: out.pose.torsoLean + lean });

  /* your own gloves, up in the guard; the one that is hit is driven in */
  const bob = Math.sin(t * 2.6) * 0.004;
  const mine: Mine = {
    L: { p: v(-0.088, -0.172 + bob, 0.41), d: v(0.22, 0.95, 0.3) },
    R: { p: v(0.088, -0.166 - bob, 0.4), d: v(-0.2, 0.95, 0.3) },
  };
  for (const b of blows) {
    const dt = t - b.t;
    const s = b.slow ?? 1;
    const up = stroke(dt, 0.22 * s, 0.1, 0.3);
    const me = b.hand === "L" ? mine.R : mine.L;
    const sd = b.hand === "L" ? 1 : -1;
    if (b.to === "guard") {
      me.p.add(v(0, 0.045 * up, -0.02 * up));
      const jolt = dt >= 0 ? Math.exp(-dt / 0.1) * (0.35 + b.mag) : 0;
      me.p.add(v(-sd * 0.032 * jolt, -0.006 * jolt, -0.022 * jolt));
      me.d.x += -sd * 0.5 * jolt;
    } else {
      // he threw round it: your hand is late
      const late = dt >= 0 ? Math.exp(-dt / 0.35) * b.mag : 0;
      mine.L.p.add(v(-0.012 * late, -0.05 * late, 0));
      mine.R.p.add(v(0.01 * late, -0.04 * late, 0));
    }
  }
  o.mine?.(mine);
  const nodes: React.ReactNode[] = [<Man key="him" rig={rig} out={out} look={STEEL} x={x} />, <Under key="u" x={0} z={-0.62} />];
  let flash = 0;
  for (const b of blows) {
    const dt = t - b.t;
    const e = roadOf(b, v(0, 0, 0)).find((q) => q[0] === 0)!;
    const p = toWorld(v(e[1], e[2], e[3]));
    if (dt > -0.02 && dt < 0.14 && b.mag > 0.1) {
      const k = 1 - Math.max(0, dt) / 0.14;
      flash = Math.max(flash, k * b.mag);
    }
    if (b.mag > 0.3 && dt >= 0) nodes.push(<Spray key={`sw${b.t}`} p={p.clone().add(v(0, 0.02, -0.06))} dir={v(b.hand === "L" ? -0.7 : 0.7, 0.2, -0.6)} dt={dt} n={16} speed={0.8} />);
  }
  return {
    pos: eye,
    look: eye.clone().add(dir),
    fov: POV_FOV,
    roll: h.yaw * 0.5,
    light: { ...HOUSE, key: 1.3, fill: 0.5, red: 0.12, at: [0, -0.5], keyPos: [-1.5, 3.9, 1.2], angle: 0.7 },
    haze: 1,
    nodes,
    frame: T.frameState(id, t),
    mine,
    flash,
    shake: h.shake,
    hide: ["pz"],
    hidePost: [0, 1],
  };
};
/** both your gloves go out and meet his */
const touchOut = (t: number, at: number) => stroke(t - at, 0.3, 0.3, 0.4);

/* ------------------------------------------------------------ the scenes -- */
const upQ = (yaw: number, tilt = 0, nod = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(nod, yaw, tilt, "YXZ"));
const PF = -Math.PI / 2;
const AF = Math.PI / 2;
const heroB = T.solo(0, 0, PF, 0.4);
const steelC = T.solo(0, 0, AF, 1.1);
const pro = (o: Partial<Shot> & Pick<Shot, "pos" | "look" | "fov" | "nodes">): Shot => ({ light: HOUSE, haze: 1, frame: FRAME_OFF, ...o });

/** his gloves at chest height, so the lens can see his face and the edge of the padding */
const handsLow = (F: ReturnType<typeof frameOf>): Extra => ({
  L: { p: F.headC.clone().addScaledVector(F.left, 0.17).addScaledVector(F.fwd, 0.3).add(v(0, -0.36, 0)), k: 1, elbow: 0.4 },
  R: { p: F.headC.clone().addScaledVector(F.left, -0.17).addScaledVector(F.fwd, 0.26).add(v(0, -0.38, 0)), k: 1, elbow: 0.4 },
});

/** both gloves up at chest height and out to his sides, clear of the face and of the belt: «هاي مش قياسك» */
const handsWide = (F: ReturnType<typeof frameOf>): Extra => ({
  L: { p: F.headC.clone().addScaledVector(F.left, 0.27).addScaledVector(F.fwd, 0.2).add(v(0, -0.25, 0)), k: 1, elbow: 0 },
  R: { p: F.headC.clone().addScaledVector(F.left, -0.27).addScaledVector(F.fwd, 0.2).add(v(0, -0.2, 0)), k: 1, elbow: 0 },
});

/** the glove that comes along the padding and slides off it: relative to the middle of his head */
const scrapeRoad = (dt: number, d: number): V3 =>
  path([[-0.34, -0.42, -0.06, 0.1], [0, -0.185, -0.015, 0.165], [d * 0.5, -0.06, 0.0, 0.235], [d, 0.12, 0.03, 0.25], [d + 0.3, -0.2, -0.08, 0.3], [d + 0.55, -0.42, -0.08, 0.16]], dt);
const scrape = (rig: Rig, t: number, on: number, off: number, side: 1 | -1) => {
  const p = shift(heroB.at(t, 0.2), 0, 0);
  const d = off - on;
  const rub = ss(on, on + 0.12, t) * (1 - ss(off, off + 0.35, t));
  const g0 = frameOf(rig, p);
  const px: Extra = { turn: 0.16 * rub, tip: -0.05 * rub, L: { p: g0.gloveL.clone().add(v(0.03, -0.16, 0.02)), k: ss(on - 0.5, on - 0.2, t) } };
  const F = frameOf(rig, p, px);
  const a0 = shift(T.solo(-0.6, 0.0, AF, 1.4).at(t, 1.2), 0, 0);
  const k = ss(on - 0.34, on - 0.12, t) * (1 - ss(off + 0.3, off + 0.6, t));
  const road = scrapeRoad(t - on, d);
  const ax: Extra = { R: { p: F.headC.clone().add(road), k, elbow: 0.7 } };
  const a = posed(a0, { torsoYaw: a0.pose.torsoYaw - 0.45 * k, torsoLean: a0.pose.torsoLean + 0.1 * k });
  void side;
  return { p, px, F, a, ax, rub };
};

export const shotOf = (rig: Rig, id: Id, t: number): Shot => {
  const [t0, t1] = T.spanOf(id);
  const u = clamp01((t - t0) / (t1 - t0));
  const men = (P: T.Pair, o: { px?: Extra; ax?: Extra; pg?: GuardOn; ag?: GuardOn; extra?: React.ReactNode[] } = {}) => {
    const p = P.p.at(t, 0.3);
    const a = P.a.at(t, 1.7);
    return {
      p,
      a,
      nodes: [
        <Under key="up" x={p.pos[0]} z={p.pos[1]} />,
        <Under key="ua" x={a.pos[0]} z={a.pos[1]} />,
        <Man key="p" rig={rig} out={p} look={BONE} x={o.px} guard={o.pg} />,
        <Man key="a" rig={rig} out={a} look={STEEL} x={o.ax} guard={o.ag} />,
        ...(o.extra ?? []),
      ] as React.ReactNode[],
    };
  };
  switch (id) {
    /* the hook: a shot out of the blind edge, then the padding is pulled off */
    case "A":
      return pov(rig, id, t);
    /* the man who never boxes without it */
    case "B": {
      const o = heroB.at(t, 0.2);
      const tap = stroke(t - T.DB.tap, 0.3, 0.12, 0.3) + 0.9 * stroke(t - T.DB.tap - 0.36, 0.12, 0.06, 0.4);
      const F0 = frameOf(rig, o);
      const s = Math.min(1, tap);
      const jab = stroke(t - T.DB.jab - 0.19, 0.12, 0.04, 0.26);
      const x: Extra = {
        L: s > 0.01 ? { p: F0.headC.clone().add(F0.left.clone().multiplyScalar(0.215)).add(v(-0.03, -0.01, 0)), k: s, elbow: 0.5 } : { p: F0.gloveL.clone().add(v(-0.34, 0.05, 0.02)), k: jab },
        R: { p: F0.headC.clone().add(F0.left.clone().multiplyScalar(-0.215)).add(v(-0.03, -0.01, 0)), k: s, elbow: 0.5 },
        nod: 0.05 * s,
      };
      return pro({
        pos: v(mix(-1.62, -1.38, u), 1.52, mix(1.05, 0.8, u)),
        look: v(-0.05, 1.45, 0),
        fov: 38,
        light: { ...HOUSE, at: [0, 0] },
        nodes: [<Man key="p" rig={rig} out={o} look={BONE} x={x} guard={{ on: true }} />],
        hide: ["nx"],
        hidePost: [1],
      });
    }
    /* the man who takes it off: his own gloves lift it over his head */
    case "C": {
      const o = steelC.at(t, 0.6);
      const F0 = frameOf(rig, o);
      const grab = ss(t0 + 0.05, T.DC.up, t);
      const lift = ss(T.DC.up, T.DC.off, t);
      const down = ss(T.DC.off + 0.04, T.DC.down, t);
      const c = F0.headC.clone().add(v(0.03 * lift + 0.27 * down, 0.25 * lift - 0.42 * down, 0));
      const hold = (s: 1 | -1): Reach => ({ p: c.clone().add(v(0.02, -0.015, -s * 0.2)), k: grab, elbow: 0.5 });
      const x: Extra = { L: hold(1), R: hold(-1), nod: -0.12 * lift * (1 - down) + 0.12 * down, turn: 0.3 * bump(t, T.DC.off + 0.3, 0.12) };
      const F = frameOf(rig, o, x);
      const g: GuardOn = lift < 0.02 ? { on: true } : { on: false, p: lift < 0.05 ? F.headC : c, q: upQ(AF, 0, -0.15 * lift + 0.4 * down) };
      return pro({
        pos: v(mix(1.75, 1.6, u), 1.6, mix(1.15, 0.92, u)),
        look: v(0.05, 1.56, 0),
        fov: 38,
        light: { ...HOUSE, key: 1.2, at: [0, 0], keyPos: [2.6, 3.3, 2.0] },
        nodes: [<Man key="a" rig={rig} out={o} look={STEEL} x={x} guard={g} />],
        hide: ["px"],
        hidePost: [0],
      });
    }
    case "C2":
      return pov(rig, id, t);
    /* both of them, one light on both */
    case "D": {
      const m = touchOut(t, T.DD.touch);
      const mid = v(0, 1.33, 0.02);
      const N = men(T.D, { pg: { on: true }, px: { L: { p: mid.clone().add(v(0.095, 0, 0.05)), k: m } }, ax: { R: { p: mid.clone().add(v(-0.05, 0, 0.05)), k: m } } });
      return pro({ pos: v(mix(-0.9, 0.5, u), 1.35, 4.5), look: v(0, 0.98, 0), fov: 40, light: { ...HOUSE, key: 1.15 }, nodes: N.nodes, hide: ["pz"], hidePost: [0, 1] });
    }
    /* THE TURN: the house goes dark. The headguard on the corner post, and a glove that hits it */
    case "E": {
      // it lies on the flat top of the corner pad, where a man leaves it between rounds
      const cx = -RING + 0.04;
      const cz = -RING + 0.04;
      const rest = v(cx + 0.01, PAD_TOP + 0.077, cz + 0.01);
      const dt = t - T.DE.hit;
      const go = stroke(dt, 0.17, 0.05, 0.4);
      const wob = dt > 0 ? Math.exp(-dt / 0.45) * Math.sin(dt * 11) : 0;
      const spin = dt > 0 ? 1.0 * (1 - Math.exp(-dt / 0.13)) : 0;
      const slid = dt > 0 ? 1 - Math.exp(-dt / 0.1) : 0;
      const g = rest.clone().add(v(-0.03 * slid, 0.012 * Math.abs(wob), 0.03 * slid));
      const hitP = rest.clone().add(v(0.2, 0.02, 0.11));
      const mx = cx + 0.6;
      const mz = cz + 0.3;
      const man = T.solo(mx, mz, Math.atan2(rest.x - mx, rest.z - mz), 0.3).at(t, 0.3);
      const inn = ss(-0.62, -0.26, dt) * (1 - ss(0.3, 0.75, dt));
      const far = 1.3 * (1 - inn);
      const x: Extra = { R: { p: hitP.clone().add(v(0.5, -0.05, 0.12)).lerp(hitP, go), k: inn } };
      const k = ss(0, 1, u);
      const az = mix(0.5, 0.98, k);
      const r = mix(1.7, 1.18, k);
      return pro({
        pos: v(rest.x + Math.sin(az) * r, mix(1.62, 1.72, k), rest.z + Math.cos(az) * r),
        look: rest.clone().add(v(0, mix(-0.16, -0.06, k), 0)),
        fov: 40,
        light: { key: mix(0, 1.45, ss(t0, t0 + 0.1, t) * (1 - 0.6 * bump(t, t0 + 0.17, 0.03))), house: 0.1, rim: 1.1, red: 0.45, fill: 0.2, warm: true, at: [rest.x + 0.05, rest.z + 0.05], keyPos: [rest.x + 0.7, 4.2, rest.z + 1.5], angle: 0.24 },
        haze: 0.35,
        nodes: [
          <Headguard key="g" p={g} q={upQ(Math.PI / 4 + 0.15 + spin + 0.08 * wob, 0.1 * wob, -0.04)} scale={1.06} undone />,
          inn > 0.01 ? <Man key="a" rig={rig} out={shift(man, far, far * 0.42)} look={STEEL} x={x} /> : null,
        ],
        flash: dt >= 0 && dt < 0.12 ? 0.5 * (1 - dt / 0.12) : 0,
        shake: dt >= 0 ? 0.5 * Math.exp(-dt / 0.09) : 0,
      });
    }
    /* one: the skin. A glove comes along the padding and slides off */
    case "F": {
      const s = scrape(rig, t, T.DF.on, T.DF.off, 1);
      return pro({
        pos: v(mix(-0.55, -0.32, u), 1.53, mix(1.3, 1.12, u)),
        look: v(-0.07, 1.515, 0.02),
        fov: 38,
        light: { ...HARD, at: [-0.1, 0], keyPos: [-1.0, TOP, 1.5] },
        nodes: [
          <Man key="p" rig={rig} out={s.p} look={BONE} x={s.px} guard={{ on: true }} />,
          <Man key="a" rig={rig} out={s.a} look={STEEL} x={s.ax} />,
          <Glow key="g" p={s.F.headC.clone().add(scrapeRoad(t - T.DF.on, T.DF.off - T.DF.on)).add(v(0.05, 0, -0.03))} size={0.12} a={0.5 * s.rub} />,
        ],
        hide: ["pz"],
        hidePost: [0, 1],
      });
    }
    /* two foreheads meet, for a third of a second */
    case "F2": {
      const dt = t - T.DF.knock;
      const go = dt < 0 ? ss(-0.5, 0, dt) : 1 - ss(0.05, 0.34, dt);
      // they stay on each other for two frames, then part
      const back = bump(dt, 0.32, 0.2) * ss(0.045, 0.2, dt);
      const p0 = T.solo(0.42, 0, PF, 0.4).at(t, 0.2);
      const a0 = T.solo(-0.42, 0, AF, 1.2).at(t, 1.1);
      const inn = (o: ActorOut, b: number): ActorOut => posed(o, { torsoLean: o.pose.torsoLean + 0.42 * go - b * back });
      const px: Extra = { nod: 0.34 * go - 0.25 * back };
      const ax: Extra = { nod: 0.34 * go - 0.2 * back };
      // hands low and wide as they step in, so nothing stands between the two heads
      const low = Math.max(go, 0.6 * back);
      const arms = (o: ActorOut, e: Extra, f: 1 | -1): Extra => {
        const F = frameOf(rig, o, e);
        return { ...e, L: { p: F.chest.clone().add(v(f * 0.06, 0.02, -f * 0.36)), k: low }, R: { p: F.chest.clone().add(v(f * 0.06, 0.02, f * 0.36)), k: low } };
      };
      let p = inn(p0, 0.12);
      let a = inn(a0, 0.1);
      const gap = frameOf(rig, p, px).headC.x - frameOf(rig, a, ax).headC.x;
      const step = ((gap - TOUCH) / 2) * go;
      p = shift(p, -step + 0.06 * back, 0);
      a = shift(a, step - 0.05 * back, 0);
      const pxx = arms(p, px, -1);
      const axx = arms(a, ax, 1);
      const Fp = frameOf(rig, p, pxx);
      const Fa = frameOf(rig, a, axx);
      const meet = Fp.headC.clone().lerp(Fa.headC, 0.5).add(v(0, 0.06, 0.05));
      return pro({
        // wide enough for both heads while they step in, then close
        pos: v(mix(-0.35, 0.1, u), 1.55, mix(3.0, 1.95, ss(-0.55, 0, dt))),
        look: v(0, 1.43, 0),
        fov: 38,
        light: { ...HARD, at: [0, 0] },
        nodes: [<Man key="p" rig={rig} out={p} look={BONE} x={pxx} guard={{ on: true }} />, <Man key="a" rig={rig} out={a} look={STEEL} x={axx} />, <Glow key="g" p={meet} size={0.26} a={0.85 * bump(dt, 0.02, 0.06)} />, dt >= 0 ? <Spray key="sw" p={meet} dir={v(0, 0.6, 0.2)} dt={dt} n={10} speed={0.6} /> : null],
        flash: dt >= 0 && dt < 0.1 ? 0.3 * (1 - dt / 0.1) : 0,
        shake: dt >= 0 ? 0.45 * Math.exp(-dt / 0.1) : 0,
        hide: ["pz"],
        hidePost: [0, 1],
      });
    }
    /* a hard round comes at you: put it on */
    case "G": {
      const s = pov(rig, id, t);
      return { ...s, light: { ...s.light, ...HARD, red: 0.3, at: [0, -0.5], keyPos: [-1.5, 3.9, 1.2] } };
    }
    /* the argument: one has it on, one has it on his fist */
    case "S": {
      const wag = ss(T.DS.shake[0], T.DS.shake[0] + 0.2, t) * (1 - ss(T.DS.shake[1], T.DS.shake[1] + 0.2, t));
      const tap = stroke(t - T.DS.tap, 0.22, 0.06, 0.24);
      const a0 = T.S.a.at(t, 1.7);
      const Fa0 = frameOf(rig, a0);
      const fist = Fa0.shR.clone().add(v(0.42, -0.2 + 0.05 * Math.sin(t * 11) * wag, 0.1));
      const ax: Extra = { R: { p: fist, k: 1, elbow: 0.3 }, turn: 0.12 * Math.sin(t * 9) * wag };
      const Fa = frameOf(rig, a0, ax);
      const p0 = T.S.p.at(t, 0.3);
      const Fp = frameOf(rig, p0);
      const px: Extra = { L: { p: Fp.headC.clone().add(v(-0.05, 0.0, 0.21)), k: tap, elbow: 0.5 }, nod: 0.14 * bump(t, K.send + 0.8, 0.15) };
      const N = men(T.S, { pg: { on: true }, px, ax, ag: { on: false, p: Fa.gloveR.clone().add(v(0.0, 0.135, 0)), q: upQ(AF - 0.35 + 0.12 * Math.sin(t * 11) * wag, 0.08 * Math.sin(t * 11) * wag, 0) } });
      return pro({ pos: v(mix(1.1, -0.7, u), 1.4, mix(5.0, 4.7, u)), look: v(0, 0.96, 0), fov: 40, light: { ...HARD, key: 1.3, fill: 0.8 }, nodes: N.nodes, hide: ["pz"], hidePost: [0, 1] });
    }
    /* two: you wave him on, and the hook takes the whole picture round */
    case "H": {
      const w = ss(T.DH.wave[0], T.DH.wave[0] + 0.2, t) * (1 - ss(T.DH.wave[1], T.DH.wave[1] + 0.22, t));
      const s = pov(rig, id, t, {
        mine: (m) => {
          const c = Math.sin((t - T.DH.wave[0]) * 13);
          m.R.p.lerp(v(0.06, -0.15 + 0.012 * c, 0.5), w);
          m.R.d.lerp(v(-0.12, 0.62 + 0.4 * c, 0.55 - 0.5 * c), w);
        },
      });
      return { ...s, light: { ...s.light, ...HARD, red: 0.15, at: [0, -0.5], keyPos: [-1.5, 3.9, 1.2] } };
    }
    /* the same hook, slow, from outside: the skin is whole, the head goes round */
    case "H2": {
      const real = t - T.DH.slowLand;
      const dt = real * 0.3;
      const p0 = heroB.at(t0 + (t - t0) * 0.3, 0.2);
      // pressed first (the padding takes it), then the head goes
      const go = ss(K.butHead - 0.1, K.turned + 0.5, t);
      const back = ss(K.withIt + 0.3, t1, t);
      const turn = -0.12 * ss(-0.02, 0.3, real) - 0.82 * go + 0.1 * back;
      const p = posed(p0, { torsoSide: p0.pose.torsoSide - 0.1 * go, torsoYaw: p0.pose.torsoYaw + 0.25 * go });
      const px: Extra = { turn, tip: 0.2 * go, nod: 0.08 * go };
      const F = frameOf(rig, p, px);
      const Fr = frameOf(rig, p0);
      const a0 = T.solo(-0.72, 0.02, AF, 1.4).at(t0 + (t - t0) * 0.3, 1.2);
      // his right hand comes round on the near side, sits on the cheek pad, and rides it round
      const cheek = v(-0.105, -0.01, 0.19);
      const ride = F.headC.clone().add(cheek.clone().applyAxisAngle(v(0, 1, 0), turn * 0.55)).add(v(0.02 * go, 0, -0.05 * go));
      const come = Fr.headC.clone().add(v(-0.34, -0.03, 0.42));
      const k = ss(t0 - 0.35, T.DH.slowLand, t);
      const ax: Extra = { R: { p: come.lerp(ride, k), k: 1 - 0.25 * back, elbow: 1.0 } };
      const a = posed(a0, { torsoYaw: a0.pose.torsoYaw - 0.55 - 0.3 * go, torsoLean: a0.pose.torsoLean + 0.12 });
      // the lens climbs while it goes: from above, the shoulders stay and the head has turned
      const c = ss(K.yourFace + 0.5, K.turned + 0.4, t);
      const az = mix(-0.3, -0.12, c);
      const el = mix(0.05, 0.66, c);
      const at = v(F.headC.x - 0.05, F.headC.y - mix(0.1, 0.07, c), F.headC.z);
      return pro({
        pos: v(at.x + Math.sin(az) * 1.25 * Math.cos(el), at.y + Math.sin(el) * 1.25, at.z + Math.cos(az) * 1.25 * Math.cos(el)),
        look: at.clone().add(v(0, mix(-0.04, 0, c), mix(0, 0.1, c))),
        fov: 38,
        light: { ...HARD, key: 1.25, fill: 0.5, at: [0, 0], keyPos: [-0.6, TOP, 1.8] },
        nodes: [
          <Man key="p" rig={rig} out={p} look={BONE} x={px} guard={{ on: true, slip: 0.05 * go }} />,
          <Man key="a" rig={rig} out={a} look={STEEL} x={ax} />,
          real > 0 ? <Spray key="sw" p={F.headC.clone().add(v(0.02, 0.1, -0.05))} dir={v(0.5, 0.3, -0.8)} dt={dt * 0.8} n={44} speed={0.9} /> : null,
        ],
        flash: real >= 0 && real < 0.12 ? 0.4 * (1 - real / 0.12) : 0,
        hide: ["pz"],
        hidePost: [0, 1],
      });
    }
    /* with it and without it, the same shot: both halves swing the same */
    case "I": {
      const s = pov(rig, id, t);
      return { ...s, light: { ...s.light, ...HARD, red: 0.15, at: [0, -0.5], keyPos: [-1.5, 3.9, 1.2] } };
    }
    /* three: from the front you see his face. From the side there is only padding */
    case "J": {
      const o = heroB.at(t, 0.2);
      const F = frameOf(rig, o);
      const k = ss(K.eye - 0.1, K.side1 + 0.1, t);
      const az = mix(-1.35, 0.06, k);
      const c = v(F.headC.x + 0.02, F.headC.y - 0.1, F.headC.z);
      const r = 1.3;
      return pro({
        pos: v(c.x + Math.sin(az) * r, c.y + 0.04, c.z + Math.cos(az) * r),
        look: c.clone().add(v(0, -0.025, 0)),
        fov: 38,
        light: { ...HARD, at: [0, 0], keyPos: [-1.4, TOP, 1.2] },
        nodes: [<Man key="p" rig={rig} out={o} look={BONE} x={handsLow(F)} guard={{ on: true }} />],
        hide: ["nx", "pz"],
        hidePost: [0, 1],
      });
    }
    case "J2":
    case "KL": {
      const s = pov(rig, id, t);
      return { ...s, light: { ...s.light, ...HARD, red: 0.3, at: [0, -0.5], keyPos: [-1.5, 3.9, 1.2] } };
    }
    case "L1":
      return pov(rig, id, t, { yaw: T.shakeYaw(t) });
    /* the loose one: his head goes, and it stays behind */
    case "L2": {
      const o = heroB.at(t, 0.2);
      const head = 0.55 * bump(t, T.DL2.r, 0.13) - 0.6 * bump(t, T.DL2.l, 0.14) + 0.18 * ss(T.DL2.l + 0.2, T.DL2.r2, t);
      const lag = -0.55 * bump(t, T.DL2.r + 0.02, 0.15) + 0.62 * bump(t, T.DL2.l + 0.02, 0.17) + 0.5 * ss(T.DL2.l + 0.1, T.DL2.l + 0.35, t);
      return pro({
        // far enough back that the whole headguard sits under the tracker
        pos: v(-1.42, 1.55, mix(0.4, 0.53, u)),
        look: v(-0.03, 1.47, 0),
        fov: 38,
        light: { ...HARD, at: [0, 0], keyPos: [-1.4, TOP, 1.2] },
        nodes: [<Man key="p" rig={rig} out={o} look={BONE} x={{ turn: head, ...handsWide(frameOf(rig, o)) }} guard={{ on: true, slip: lag, tilt: 0.12 * ss(T.DL2.l, T.DL2.l + 0.3, t), undone: true }} />],
        hide: ["nx"],
        hidePost: [1],
      });
    }
    /* the proof: two men boxing, all the way through */
    case "M":
    case "M2":
    case "M3":
    case "M4": {
      const lift = ss(T.DM.lift, T.DM.lift + 1.0, t);
      const p = T.M.p.at(t, 0.3);
      const a = T.M.a.at(t, 1.7);
      const Fp = frameOf(rig, p);
      const Fa = frameOf(rig, a);
      const up = (F: Frame, f: number): GuardOn => (t < T.DM.lift ? { on: true } : lift >= 1 ? null : { on: false, p: F.headC.clone().add(v(0, lift * lift * 2.6 + 0.25 * lift, 0)), q: upQ(f + lift * 0.5, 0, 0) });
      const N = men(T.M, { pg: id === "M" || id === "M2" ? up(Fp, PF) : null, ag: id === "M" || id === "M2" ? up(Fa, AF) : null });
      if (id === "M3") {
        const k = ss(T.DM.down, T.DM.stop, t) * (1 - ss(T.DM.up, T.DM.up + 0.7, t));
        const y = mix(4.2, 2.08, k) + 0.012 * Math.sin(t * 3);
        const g = v(Fp.headC.x, y, Fp.headC.z);
        N.nodes.push(<Headguard key="hang" p={g} q={upQ(PF + 0.25 * Math.sin(t * 1.4), 0, 0)} scale={1.12} />);
        N.nodes.push(<Glow key="hg" p={g.clone().add(v(0, 0.05, -0.2))} size={0.5} a={0.35 * k} color="#DDE8FF" />);
      }
      const w: Record<string, [number, number, number, number]> = { M: [-1.3, -0.4, 4.4, 4.2], M2: [1.0, 0.3, 4.2, 4.4], M3: [-0.4, 0.5, 4.5, 4.3], M4: [1.3, 0.2, 4.3, 3.9] };
      const q = w[id];
      return pro({ pos: v(mix(q[0], q[1], u), id === "M4" ? 0.9 : 1.25, mix(q[2], q[3], u)), look: v(0, id === "M2" || id === "M3" ? 1.26 : 1.08, 0), fov: 42, light: COLD, haze: 1.3, nodes: N.nodes, hide: ["pz"], hidePost: [0, 1] });
    }
    case "N": {
      const s = scrape(rig, t, T.DN.on, T.DN.off, 1);
      return pro({
        pos: v(mix(0.0, 0.12, u), 1.54, mix(1.5, 1.4, u)),
        look: v(-0.02, 1.47, 0.02),
        fov: 38,
        light: { ...COLD, at: [-0.1, 0], keyPos: [-0.4, TOP, 1.7] },
        nodes: [<Man key="p" rig={rig} out={s.p} look={BONE} x={s.px} guard={{ on: true }} />, <Man key="a" rig={rig} out={s.a} look={STEEL} x={s.ax} />],
        hide: ["pz"],
        hidePost: [0, 1],
      });
    }
    case "N2": {
      const s = pov(rig, id, t);
      return { ...s, light: { ...COLD, at: [0, -0.5], keyPos: [-1.5, 3.9, 1.2] } };
    }
    /* the two of them again, side by side, one light on both */
    case "O": {
      const p = T.solo(0.36, 0, 0.12, 0.4).at(t, 0.2);
      const a = T.solo(-0.36, 0, -0.12, 1.4).at(t, 1.1);
      const k = ss(K.whoTakes - 0.25, K.whoTakes + 0.35, t);
      const x = mix(0.34, -0.34, k);
      return pro({
        pos: v(x * 0.8, 1.52, 1.72),
        look: v(x, 1.5, 0),
        fov: 40,
        light: { ...HOUSE, key: 1.15, at: [0, 0], keyPos: [0, TOP, 2.2] },
        nodes: [<Man key="p" rig={rig} out={p} look={BONE} guard={{ on: true }} />, <Man key="a" rig={rig} out={a} look={STEEL} />],
        hide: ["pz"],
        hidePost: [0, 1],
      });
    }
    case "Q":
      return pov(rig, id, t);
    /* the hand that decides: loaded, then opened to a touch */
    case "R": {
      const p0 = T.solo(0.62, 0, PF, 0.4).at(t, 0.2);
      const a0 = T.solo(-0.5, 0, AF, 1.4).at(t, 1.2);
      const Fp = frameOf(rig, p0);
      const load = ss(t0, K.onHead, t) * (1 - ss(T.DR.go, T.DR.land, t));
      const go = ss(T.DR.go, T.DR.land, t);
      const back = v(-0.36, 1.4, 0.3);
      const to = Fp.gloveL.clone().add(v(-0.17, 0.0, 0.02));
      const ax: Extra = { R: { p: back.clone().lerp(to, go), k: 1, elbow: 0.45 * load } };
      const a = posed(a0, { torsoYaw: a0.pose.torsoYaw + 0.35 * load - 0.4 * go });
      const trem = load * 0.004;
      return pro({
        // over your shoulder: the padding is on your head, the loaded hand is on his
        pos: v(2.12, mix(1.64, 1.6, u), mix(0.8, 0.72, u)),
        look: v(-0.4, 1.4 + Math.sin(t * 60) * trem, -0.22),
        fov: 40,
        light: { ...HARD, key: 1.2, red: 0.25 + 0.6 * load, fill: 0.5, at: [0, 0], keyPos: [0.5, TOP, 1.5] },
        nodes: [<Man key="p" rig={rig} out={p0} look={BONE} guard={{ on: true }} />, <Man key="a" rig={rig} out={a} look={STEEL} x={ax} />],
        hide: ["px"],
        hidePost: [0, 1],
      });
    }
    /* they say it first */
    case "U": {
      const m = touchOut(t, T.DU.touch);
      const P = T.D;
      const mid = v(0, 1.36, 0.04);
      const N = men(P, { pg: { on: true }, px: { L: { p: mid.clone().add(v(0.05, 0, 0.05)), k: Math.max(m, 0) } }, ax: { R: { p: mid.clone().add(v(-0.05, 0, 0.05)), k: m } } });
      const k = ss(T.DU.mark - 0.1, T.DU.plate, t);
      return pro({ pos: v(mix(-0.35, 0.3, u), mix(1.45, 1.5, k), mix(3.95, 4.05, k)), look: v(0, 1.2, 0), fov: 40, light: { ...HOUSE, key: 1.1 }, nodes: N.nodes, hide: ["pz"], hidePost: [0, 1] });
    }
    /* frame 0, answered: with it, without it, the same light shot, and the gloves meet */
    case "W": {
      const m = touchOut(t, T.DW.touch) + (t > T.DW.touch ? 1 : 0);
      const k = Math.min(1, m);
      const s = pov(rig, id, t, {
        mine: (g) => {
          g.L.p.lerp(v(-0.082, -0.12, 0.5), k);
          g.R.p.lerp(v(0.082, -0.12, 0.5), k);
          g.L.d.lerp(v(0.05, 0.42, 0.9), k);
          g.R.d.lerp(v(-0.05, 0.42, 0.9), k);
        },
      });
      if (k > 0.001) {
        const at = (x: number): Reach => ({ p: v(EYE.x + x, EYE.y - 0.075, EYE.z - 0.69), k });
        s.nodes[0] = <Man key="him" rig={rig} out={partner.at(t, 0.4)} look={STEEL} x={{ L: at(0.09), R: at(-0.09) }} />;
      }
      return s;
    }
  }
};
const TOP = 4.4;
/** between the middles of the two heads when his forehead is on the brow pad (measured on the meshes) */
const TOUCH = 0.229;
