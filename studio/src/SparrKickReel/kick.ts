import type { ActorOut, StanceSpec } from "../SparrFiveReel/actor";
import { Track } from "../SparrFiveReel/actor";
import { FastActor } from "./actor";
import type { Foot } from "./rig";

/**
 * What a reel about a boxer in front of a kicker needs on top of the Fast reel's actor. The shared
 * rig only ever punched; everything a leg does here is authored in this file, pure in t:
 *
 *  - kick(land, target, …): the REAR leg's round kick. `target` is the world point the ANKLE ends
 *    on (the shin, a hand above it, is what lands). Load onto the lead foot, the hip turns over,
 *    the leg swings round from outside, the support foot pivots on its ball, the rear hand swings
 *    down for balance; then the leg comes home the short way.
 *  - legHit(t, mag): the kicked lead leg: the knee is driven inward, the body dips over it
 *  - limp: 0..1, the lead leg no longer carrying him (weight on the rear leg, the lead heel off)
 *  - check: 0..1, the lead leg lifted, shin turned out, to meet a kick
 *  - light: 0..1, a kicker's lead foot: on its ball, tapping, weight back
 *  - duck: 0..1, the boxer's level change (knees and waist), head forward and down
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export type Kick = { t: number; target: [number, number, number]; slow: number; hold: number; high: number; wide: number; step: number };
export type KickOpts = { slow?: number; hold?: number; high?: number; wide?: number; step?: number };
/** seconds (× slow) the leg takes from leaving the floor to landing, and from loading to landing */
export const SWING = 0.27;
export const LOAD = 0.44;
export const HOME = 0.36;
/** ankle height of a planted foot on this rig (metres) */
export const ANKLE_Y = 0.085;

type LegHit = { t: number; mag: number };

export class KickActor extends FastActor {
  kicks: Kick[] = [];
  legHits: LegHit[] = [];
  limp = new Track(0);
  check = new Track(0);
  light = new Track(0);
  duck = new Track(0);
  /** 0..1: the high guard against kicks: gloves at the temples, forearms beside the head */
  shell = new Track(0);
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }
  /** a rear-leg round kick whose ankle is on `target` (world) at actor second `land` */
  kick(land: number, target: [number, number, number], o: KickOpts = {}) {
    this.kicks.push({ t: land, target, slow: o.slow ?? 1, hold: o.hold ?? 0.05, high: o.high ?? 0, wide: o.wide ?? 1, step: o.step ?? 1 });
    return this;
  }
  legHit(t: number, mag = 1) {
    this.legHits.push({ t, mag });
    return this;
  }
  /** 0..1 how far through its swing the kick that lands at `k.t` is (1 = on the target) */
  static swingK(k: Kick, t: number) {
    const dt = (t - k.t) / k.slow;
    if (dt < -SWING) return 0;
    if (dt < 0) {
      const u = 1 + dt / SWING;
      return u * u * (3 - 2 * u) * (0.55 + 0.45 * u); // it arrives fast
    }
    if (dt < k.hold) return 1;
    return 1 - ss((dt - k.hold) / HOME);
  }
  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const p = o.pose;
    const fL = p.footL as Foot;
    const fR = p.footR as Foot;
    const co = Math.cos(o.facing);
    const si = Math.sin(o.facing);

    const lt = this.light.at(t);
    if (lt > 0.001) {
      fL.heel = Math.max(fL.heel ?? 0, 0.6 * lt);
      fL.lift += 0.022 * lt * Math.max(0, Math.sin(t * 7.3 + this.phase));
      p.weight = clamp01(p.weight - 0.1 * lt);
    }

    for (const k of this.kicks) {
      const dt = (t - k.t) / k.slow;
      if (dt < -LOAD - 0.05 || dt > k.hold + HOME + 0.3) continue;
      const sw = KickActor.swingK(k, t);
      const going = dt < k.hold;
      // the body is on the lead leg before the foot leaves, and stays there until it is back
      const body = dt < 0 ? ss((dt + LOAD) / (LOAD - SWING + 0.05)) : 1 - ss((dt - k.hold - HOME * 0.55) / (HOME * 0.6));
      const dx = k.target[0] - o.pos[0];
      const dz = k.target[2] - o.pos[1];
      const ex = dx * co - dz * si;
      const ez = dx * si + dz * co;
      const ey = Math.max(0, k.target[1] - ANKLE_Y);
      const sx = fR.x;
      const sz = fR.z;
      // out: round the outside (his right is -x). home: the short way, the knee folding
      const cxo = Math.min(sx, ex) - 0.34 * k.wide;
      const czo = lerp(sz, ez, 0.42);
      const cyo = ey * 1.0 + 0.04;
      const cxh = lerp(sx, ex, 0.4) - 0.1;
      const czh = lerp(sz, ez, 0.55);
      const cyh = ey * 0.75;
      const [cx, cz, cy] = going ? [cxo, czo, cyo] : [cxh, czh, cyh];
      const u = sw;
      const b0 = (1 - u) * (1 - u);
      const b1 = 2 * u * (1 - u);
      const b2 = u * u;
      fR.x = b0 * sx + b1 * cx + b2 * ex;
      fR.z = b0 * sz + b1 * cz + b2 * ez;
      fR.lift = Math.max(fR.lift, b1 * cy + b2 * ey);
      fR.heel = 0;
      fR.point = clamp01(sw * 2.2);
      fR.yaw = lerp(fR.yaw, 0.9, clamp01(sw * 1.6));
      // the knee: out to his right and up while it travels, forward at the end
      const poleK = clamp01(Math.max(sw * 2.5, body));
      const dPole: [number, number, number] = [Math.sin(fR.yaw) * 1.4, -0.2, Math.cos(fR.yaw) * 1.4];
      const kPole: [number, number, number] = [-1.0, 0.02 + 0.4 * k.high, 0.25];
      fR.pole = [lerp(dPole[0], kPole[0], poleK), lerp(dPole[1], kPole[1], poleK), lerp(dPole[2], kPole[2], poleK)];
      // the body
      p.weight = lerp(p.weight, 0.97, body);
      const turn = Math.max(sw, body * 0.35);
      p.torsoYaw -= (0.62 + 0.2 * k.high) * turn;
      p.torsoLean -= (0.1 + 0.2 * k.high) * turn;
      p.torsoSide += (0.1 + 0.22 * k.high) * turn;
      p.hipZ += 0.07 * body;
      p.crouch = lerp(p.crouch, Math.max(0.03, p.crouch - 0.04), body);
      fL.yaw += 0.8 * turn;
      fL.heel = Math.max(fL.heel ?? 0, 0.55 * turn);
      // the step that opens the angle: the lead foot goes out to his left and a little forward
      fL.x += k.step * 0.2 * body;
      fL.z += k.step * 0.06 * body;
      fL.lift = lerp(fL.lift, 0, body) + 0.05 * 4 * body * (1 - body) * k.step;
      // the rear hand swings down and back for balance; the lead one stays on the chin
      p.handR.y -= 0.36 * sw;
      p.handR.z -= 0.16 * sw;
      p.handR.x -= 0.1 * sw;
      p.handL.y += 0.04 * sw;
      p.handL.z -= 0.03 * sw;
      p.headNod += 0.06 * sw;
      o.hipsTwist = Math.max(o.hipsTwist, sw);
    }

    let hit = 0;
    for (const h of this.legHits) {
      const dt = t - h.t;
      if (dt < 0 || dt > 1.6) continue;
      const e = ss(dt / 0.06) * (dt < 0.1 ? 1 : Math.exp(-(dt - 0.1) / 0.3));
      hit = Math.max(hit, e * h.mag);
    }
    const lp = this.limp.at(t);
    if (hit > 0.001 || lp > 0.001) {
      const kn = clamp01(hit + 0.35 * lp);
      const dPole: [number, number, number] = [Math.sin(fL.yaw) * 1.4, -0.2, Math.cos(fL.yaw) * 1.4];
      fL.pole = [lerp(dPole[0], -0.75, kn * 0.8), dPole[1], dPole[2]];
      p.crouch += 0.055 * hit;
      p.torsoSide += 0.12 * hit;
      p.torsoLean += 0.06 * hit;
      p.hipX -= 0.035 * hit;
      p.weight = clamp01(p.weight - 0.2 * hit);
      p.handL.y -= 0.07 * hit;
      p.headNod += 0.1 * hit;
      fL.heel = Math.max(fL.heel ?? 0, 0.5 * hit);
    }
    if (lp > 0.001) {
      // he stands on the rear leg; the lead foot only touches
      p.weight = lerp(p.weight, 0.1, lp);
      fL.heel = Math.max(fL.heel ?? 0, 0.95 * lp);
      fL.lift += lp * (0.012 + 0.016 * Math.max(0, Math.sin(t * 2.4)));
      p.torsoSide -= 0.1 * lp;
      p.torsoLean += 0.07 * lp;
      p.crouch += 0.012 * lp;
      p.handL.y -= 0.1 * lp;
      p.handR.y -= 0.05 * lp;
      p.headNod += 0.1 * lp;
    }
    const ck = this.check.at(t);
    if (ck > 0.001) {
      p.weight = lerp(p.weight, 0.04, ck);
      fL.lift += 0.4 * ck;
      fL.x += 0.05 * ck;
      fL.z -= 0.04 * ck;
      fL.heel = 0;
      fL.point = Math.max(fL.point ?? 0, 0.5 * ck);
      const dPole: [number, number, number] = [Math.sin(fL.yaw) * 1.4, -0.2, Math.cos(fL.yaw) * 1.4];
      fL.pole = [lerp(dPole[0], 0.75, ck), lerp(dPole[1], 0.5, ck), lerp(dPole[2], 0.85, ck)];
      p.torsoLean -= 0.05 * ck;
      p.crouch += 0.01 * ck;
      p.handL.y += 0.03 * ck;
      p.handR.y += 0.03 * ck;
    }
    const dk = this.duck.at(t);
    if (dk > 0.001) {
      p.crouch += 0.2 * dk;
      p.torsoLean += 1.0 * dk;
      p.hipZ -= 0.1 * dk;
      p.headNod += 0.1 * dk;
      p.handL.y += 0.03 * dk;
      p.handR.y += 0.03 * dk;
      p.weight = clamp01(p.weight + 0.08 * dk);
    }
    const sh = this.shell.at(t);
    if (sh > 0.001) {
      // a kicker's guard: the forearms beside the head, the gloves at the temples
      p.handL.z -= 0.2 * sh;
      p.handL.y += 0.07 * sh;
      p.handL.x += 0.06 * sh;
      p.handR.z -= 0.12 * sh;
      p.handR.y += 0.06 * sh;
      p.handR.x -= 0.03 * sh;
    }
    return o;
  }
}

type V2 = [number, number];
/**
 * Where the kicker's ANKLE must end for his shin to lie across the front and outside of the other
 * man's lead thigh (a hand above the knee). Tuned on the rig with scripts/_kick_probe.ts.
 */
export const thighAim = (to: ActorOut, from: V2, y = 0.63, front = 0.13, inside = 0.1): [number, number, number] => {
  const f = to.footL;
  const qx = f[0] + 0.25 * (to.com[0] - f[0]);
  const qz = f[1] + 0.25 * (to.com[1] - f[1]);
  let kx = from[0] - to.pos[0];
  let kz = from[1] - to.pos[1];
  const n = Math.hypot(kx, kz) || 1;
  kx /= n;
  kz /= n;
  // the outside of his lead leg: from his centre toward the lead foot, with the forward part removed
  let ox = f[0] - to.pos[0];
  let oz = f[1] - to.pos[1];
  const d = ox * kx + oz * kz;
  ox -= d * kx;
  oz -= d * kz;
  const m = Math.hypot(ox, oz) || 1;
  ox /= m;
  oz /= m;
  return [qx + kx * front - ox * inside, y, qz + kz * front - oz * inside];
};
