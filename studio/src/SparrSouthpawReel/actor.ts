import { DetailActor } from "../SparrDetailsReel/actor";
import type { ActorOut } from "../SparrFiveReel/actor";
import { Track, type StanceSpec } from "../SparrFiveReel/actor";

/**
 * The Details reel's actor (parry, pull, roll, sag) plus what a southpaw lesson needs:
 *  - bodyHook(t, power, slow): the lead hook thrown LOW, to the liver — the knees bend first
 *    (the level change), then the fist travels across at rib height
 *  - feint(t): a half-jab that never leaves — shoulder, a flick of the lead hand, the head dips
 *  - fold: 0..1, the body folding over a liver shot (not the tired sag: it is sharp and sideways)
 *  - charge: 0..1, the rear hand drawn back and loaded — the man waiting to throw the straight
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

export type BodyHook = { t: number; power: number; slow: number };
export type Feint = { t: number; amt: number };

/** 0..1..0 over a hook's travel (same shape as the actor's `ext`) */
const ext = (dt: number) => {
  if (dt < 0) return 0;
  if (dt < 0.1) return -0.04 * ss(dt / 0.1);
  if (dt < 0.19) return -0.04 + 1.04 * ss((dt - 0.1) / 0.09);
  if (dt < 0.23) return 1;
  if (dt < 0.45) return 1 - ss((dt - 0.23) / 0.22);
  return 0;
};

export class SouthpawActor extends DetailActor {
  bodyHooks: BodyHook[] = [];
  feints: Feint[] = [];
  fold = new Track(0);
  charge = new Track(0);
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }
  bodyHook(t: number, power = 1, slow = 1) {
    this.bodyHooks.push({ t, power, slow });
    return this;
  }
  feint(t: number, amt = 1) {
    this.feints.push({ t, amt });
    return this;
  }
  /** 0..1 how far a body hook is through (for the target burst) */
  bodyHookK(t: number) {
    let k = 0;
    for (const h of this.bodyHooks) k = Math.max(k, ext((t - h.t) / h.slow));
    return k;
  }
  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const p = o.pose;
    for (const h of this.bodyHooks) {
      const dt = (t - h.t) / h.slow;
      if (dt < -0.25 || dt > 0.55) continue;
      const e = ext(dt);
      const chain = ext(dt + 0.05);
      // the level change comes first: knees bend, the body drops a hand's width
      const dip = ext(dt + 0.14);
      p.crouch += 0.11 * dip * h.power + 0.03 * e;
      // the fist travels across at rib height, the elbow in, the whole body turning on the lead foot
      p.handL.x -= 0.22 * e * h.power;
      p.handL.y -= 0.3 * e * h.power + 0.08 * dip;
      p.handL.z += 0.2 * e * h.power;
      p.handR.y += 0.02 * e;
      p.handR.z -= 0.03 * e;
      p.torsoYaw += 0.46 * chain * h.power;
      p.torsoLean += 0.1 * dip;
      p.torsoSide += 0.06 * dip;
      p.weight = clamp01(p.weight - 0.06 * chain);
      p.footL.yaw -= 0.35 * chain;
      p.footL.heel = Math.min(1, (p.footL.heel ?? 0) + 0.7 * chain);
      o.extL = Math.max(o.extL, e);
      o.hipsTwist = Math.max(o.hipsTwist, chain);
    }
    for (const f of this.feints) {
      const dt = t - f.t;
      if (dt < 0 || dt > 0.34) continue;
      // out fast, back faster: the hand goes a third of a jab and the shoulder sells it
      const e = dt < 0.09 ? ss(dt / 0.09) : 1 - ss((dt - 0.09) / 0.22);
      p.handL.z += 0.11 * e * f.amt;
      p.handL.y += 0.02 * e * f.amt;
      p.torsoYaw -= 0.1 * e * f.amt;
      p.headNod += 0.05 * e * f.amt;
      p.crouch += 0.012 * e * f.amt;
      p.hipZ += 0.015 * e * f.amt;
    }
    // fold: the body closes over the liver — bent forward and to his right, hands dropping to the side
    const fd = this.fold.at(t);
    if (fd > 0.001) {
      p.torsoLean += 0.5 * fd;
      p.torsoSide -= 0.22 * fd;
      p.crouch += 0.16 * fd;
      p.handR.y -= 0.3 * fd;
      p.handR.x -= 0.06 * fd;
      p.handR.z -= 0.12 * fd;
      p.handL.y -= 0.12 * fd;
      p.handL.z -= 0.08 * fd;
      p.headNod += 0.35 * fd;
      p.weight = clamp01(p.weight + 0.15 * fd);
    }
    // charge: the rear hand cocked back, the shoulder loaded, weight on the rear foot
    const ch = this.charge.at(t);
    if (ch > 0.001) {
      p.handR.z -= 0.1 * ch;
      p.handR.y += 0.02 * ch;
      p.torsoYaw += 0.14 * ch;
      p.weight = clamp01(p.weight - 0.12 * ch);
      p.crouch += 0.015 * ch;
    }
    return o;
  }
}

export { ahead } from "../SparrDetailsReel/actor";
