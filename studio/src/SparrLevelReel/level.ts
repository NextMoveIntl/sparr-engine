import type { ActorOut, StanceSpec } from "../SparrFiveReel/actor";
import { Track } from "../SparrFiveReel/actor";
import { KickActor } from "../SparrKickReel/kick";

/**
 * The Kick reel's actor (itself the Fast and Press actors) plus what a lesson about HEAD OR BODY needs:
 *
 *  - ribHook(t, hand): a hook to the ribs. The knees bend first, the elbow comes out, the fist
 *    travels round and in at rib height, the hips turn behind it. `HOOK` is the glove's offset at full
 *    extension, tuned on the rig (scripts/_level_probe.ts) so the front of the glove meets the other
 *    man's ribs on his liver side at `D_BODY` (0.78 m).
 *  - heave: 0..1, the chest and shoulders working for air (breathing through the mouth), at
 *    `breathHz` breaths a second
 *  (fold, the body closing over a liver shot, is the Southpaw actor's, inherited)
 *
 * All pure in t, like everything on this rig.
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/** seconds from the start of a body hook to the glove on the ribs */
export const HOOK_OUT = 0.24;
/** the glove's offset (his own frame: +x his left, +z forward) at full extension, per hand */
export const HOOK = {
  L: { x: 0.13, y: -0.271, z: 0.232 },
  R: { x: -0.12, y: -0.3, z: 0.3 },
};
/** the lead hook to the HEAD: the glove's offset at full extension (tuned at D_BODY, the same close range) */
export const HHOOK = {
  L: { x: 0.19, y: 0.03, z: 0.344 },
  R: { x: 0.1, y: 0.05, z: 0.3 },
};

type RibHook = { lv: "rib" | "head"; t: number; hand: "L" | "R"; slow: number; hold: number; dx: number; dy: number; dz: number };

export class LevelActor extends KickActor {
  hooks: RibHook[] = [];
  heave = new Track(0);
  breathHz = new Track(0.45);
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }
  /** a hook to the body whose glove is on the ribs at actor second `land` */
  ribHook(land: number, hand: "L" | "R" = "L", o: { slow?: number; hold?: number; dx?: number; dy?: number; dz?: number } = {}) {
    const slow = o.slow ?? 1;
    this.hooks.push({ lv: "rib", t: land - HOOK_OUT * slow, hand, slow, hold: o.hold ?? 0.06, dx: o.dx ?? 0, dy: o.dy ?? 0, dz: o.dz ?? 0 });
    return this;
  }
  /** a lead hook to the head, from close (D_BODY), glove on the side of his jaw at actor second `land` */
  headHook(land: number, hand: "L" | "R" = "L", o: { slow?: number; hold?: number } = {}) {
    const slow = o.slow ?? 1;
    this.hooks.push({ lv: "head", t: land - HOOK_OUT * slow, hand, slow, hold: o.hold ?? 0.05, dx: 0, dy: 0, dz: 0 });
    return this;
  }
  /** 0..1 extension of a body hook at t */
  static hookE(h: RibHook, t: number) {
    const dt = (t - h.t) / h.slow;
    if (dt < 0) return 0;
    if (dt < HOOK_OUT) return ss(dt / HOOK_OUT);
    if (dt < HOOK_OUT + h.hold / h.slow) return 1;
    const back = (dt - HOOK_OUT - h.hold / h.slow) / 0.3;
    return back >= 1 ? 0 : 1 - ss(back);
  }
  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const p = o.pose;
    for (const h of this.hooks) {
      const dt = (t - h.t) / h.slow;
      if (dt < -0.25 || dt > 1.2) continue;
      const e = LevelActor.hookE(h, t);
      // the knees go first and come back last
      const dip = Math.max(LevelActor.hookE(h, t + 0.07 * h.slow), e);
      const L = h.hand === "L";
      const hand = L ? p.handL : p.handR;
      const aim = (h.lv === "rib" ? HOOK : HHOOK)[h.hand];
      const low = h.lv === "rib" ? 1 : 0.15;
      // round, not straight: the fist bows out to its own side on the way in
      const bow = Math.sin(Math.PI * Math.min(1, e)) * (dt < HOOK_OUT ? 1 : 0.4);
      hand.x += (aim.x + h.dx) * e + (L ? 0.12 : -0.12) * bow;
      hand.y += (aim.y + h.dy) * e;
      hand.z += (aim.z + h.dz) * e - 0.04 * bow;
      // the other hand stays on the chin
      const g = L ? p.handR : p.handL;
      g.y += 0.03 * e;
      g.z -= 0.03 * e;
      p.crouch += 0.09 * dip * low;
      p.torsoLean += 0.14 * dip * low;
      p.torsoYaw += (L ? 0.38 : -0.5) * dip;
      p.torsoSide += (L ? 0.1 : -0.1) * dip;
      p.headNod -= 0.04 * dip;
      if (L) {
        p.footL.heel = Math.min(1, (p.footL.heel ?? 0) + 0.5 * dip);
        p.footL.yaw -= 0.3 * dip;
        o.extL = Math.max(o.extL, e);
      } else {
        p.footR.heel = Math.min(1, (p.footR.heel ?? 0) + 0.9 * dip);
        p.footR.yaw += 0.4 * dip;
        o.extR = Math.max(o.extR, e);
      }
      o.hipsTwist = Math.max(o.hipsTwist, dip);
    }
    const hv = this.heave.at(t);
    if (hv > 0.001) {
      // a breath: the chest lifts and opens, the shoulders rise, the hands ride with them
      const hz = this.breathHz.at(t);
      const b = 0.5 - 0.5 * Math.cos(2 * Math.PI * hz * t + this.phase);
      p.torsoLean -= 0.07 * hv * b;
      p.crouch -= 0.008 * hv * b;
      p.handL.y += 0.035 * hv * b;
      p.handR.y += 0.035 * hv * b;
      p.headNod -= 0.06 * hv * b;
    }
    return o;
  }
  /** where the breath is in its cycle, 0..1 (1 = full in): for the mist */
  breathAt(t: number) {
    const hz = this.breathHz.at(t);
    return 0.5 - 0.5 * Math.cos(2 * Math.PI * hz * t + this.phase);
  }
}
