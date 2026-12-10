import { PressActor } from "../SparrPressReel/actor";
import type { ActorOut } from "../SparrFiveReel/actor";
import { Track, type StanceSpec } from "../SparrFiveReel/actor";

/**
 * The Press reel's actor plus what a lesson about the JAB needs. The parent's punches stop about
 * 18 cm short of a face (measured on the rig, scripts/_jab_probe.ts); a reel about reach cannot
 * fake that, so the straight punches here are authored to real lengths:
 *
 *  - straight(t, hand, mode, …): a jab (L) or a cross (R) with the arm fully out.
 *      mode "square": the chest stays flat to the other man and the shoulder does not travel.
 *      mode "turn":   the shoulder goes with the punch; the same arm ends ~17 cm further on.
 *      ret "line":    the glove comes home along the line it went out on.
 *      ret "low":     the glove falls and comes home from under, and hangs low for `low` seconds.
 *      hold:          seconds the arm stays out (a touch for a snap, longer for a measured beat).
 *      lean:          0..1, the body thrown after the hand (the over-reach).
 *  - reach: a held over-reach (the body past the lead foot)
 *  - leadLow: the lead hand carried low (the other man in this reel: his chin has to be seen)
 *
 * All pure in t, like everything on this rig.
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

export type Straight = {
  t: number;
  hand: "L" | "R";
  mode: "square" | "turn";
  ret: "line" | "low";
  slow: number;
  hold: number;
  lean: number;
  low: number;
  /** aim, metres: + up */
  aimY: number;
};
export type StraightOpts = Partial<Omit<Straight, "t" | "hand" | "mode">>;

/** seconds from the start of a straight to full extension */
export const OUT = 0.19;

/** tuned on the rig so the fist ends on the centre line at face height (see scripts/_jab_probe.ts) */
export const AIM = {
  L: { square: { x: -0.301, y: 0.169 }, turn: { x: -0.061, y: 0.16 } },
  R: { square: { x: 0.308, y: 0.291 }, turn: { x: 0.039, y: 0.273 } },
};
/** how far the chest turns (rad, on torsoYaw) */
export const YAW = { L: { square: -0.25, turn: 0.52 }, R: { square: -0.3, turn: -1.0 } };

export class FastActor extends PressActor {
  straights: Straight[] = [];
  reach = new Track(0);
  /** 0..1: the lead hand carried low, by the chest, so the chin is in the open */
  leadLow = new Track(0);
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }
  straight(t: number, hand: "L" | "R", mode: "square" | "turn", o: StraightOpts = {}) {
    this.straights.push({ t, hand, mode, ret: o.ret ?? "line", slow: o.slow ?? 1, hold: o.hold ?? 0.04, lean: o.lean ?? 0, low: o.low ?? 0.5, aimY: o.aimY ?? 0 });
    return this;
  }
  /** extension 0..1 of straight `s` at t, and the low-return envelope */
  static env(s: Straight, t: number) {
    const dt = t - s.t;
    const out = OUT * s.slow;
    const wind = 0.1 * s.slow;
    const back = (s.ret === "low" ? 0.3 : 0.22) * s.slow;
    let e = 0;
    if (dt < 0) e = 0;
    else if (dt < wind) e = -0.04 * ss(dt / wind);
    else if (dt < out) e = -0.04 + 1.04 * ss((dt - wind) / (out - wind));
    else if (dt < out + s.hold) e = 1;
    else if (dt < out + s.hold + back) e = 1 - ss((dt - out - s.hold) / back);
    let low = 0;
    if (s.ret === "low") {
      const r0 = out + s.hold;
      if (dt > r0) low = ss((dt - r0) / (back * 0.8)) * (1 - ss((dt - r0 - back - s.low) / 0.32));
    }
    return { e, low, end: out + s.hold + back + (s.ret === "low" ? s.low + 0.32 : 0) };
  }
  /** the instant straight thrown at `t` is fully out */
  static land(t: number, slow = 1) {
    return t + OUT * slow;
  }
  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const p = o.pose;
    for (const s of this.straights) {
      const dt = t - s.t;
      if (dt < -0.1 || dt > 6) continue;
      const { e, low, end } = FastActor.env(s, t);
      if (dt > end + 0.05) continue;
      // the body goes first: hips and shoulder lead the hand by a twentieth of a second
      const c = Math.max(0, FastActor.env(s, t + 0.05 * s.slow).e);
      const L = s.hand === "L";
      const h = L ? p.handL : p.handR;
      const aim = AIM[s.hand][s.mode];
      const ee = Math.max(0, e);
      h.z += 0.62 * ee + (e < 0 ? e * 0.6 : 0);
      h.x += aim.x * ee;
      h.y += (aim.y + s.aimY) * ee;
      // the other hand comes home to the chin while this one travels
      const g = L ? p.handR : p.handL;
      g.y += 0.03 * ee;
      g.z -= 0.04 * ee;
      const base = this.blade.at(t);
      const yaw = YAW[s.hand][s.mode];
      if (s.mode === "square") {
        p.torsoYaw += (yaw - base) * c;
      } else {
        p.torsoYaw += (yaw - base) * c;
        p.weight = clamp01(p.weight + (L ? 0.1 : 0.14) * c);
        p.hipZ += (L ? 0.035 : 0.05) * c;
        p.torsoLean += 0.05 * c;
        if (L) p.footL.heel = Math.min(1, (p.footL.heel ?? 0) + 0.1 * c);
        else {
          p.footR.heel = Math.min(1, (p.footR.heel ?? 0) + c);
          p.footR.yaw += 0.42 * c;
        }
      }
      if (s.lean > 0) {
        p.torsoLean += 0.5 * s.lean * c;
        p.weight = clamp01(p.weight + 0.4 * s.lean * c);
        p.hipZ += 0.1 * s.lean * c;
        p.crouch += 0.03 * s.lean * c;
        p.headNod -= 0.12 * s.lean * c;
        p.footR.heel = Math.min(1, (p.footR.heel ?? 0) + 0.9 * s.lean * c);
      }
      if (low > 0.001) {
        // down by the belt and a forearm ahead of it: the elbow stays by the ribs
        h.y -= 0.37 * low;
        h.z += 0.1 * low;
        h.x += (L ? -0.02 : 0.02) * low;
      }
      if (L) o.extL = Math.max(o.extL, ee);
      else o.extR = Math.max(o.extR, ee);
      o.hipsTwist = Math.max(o.hipsTwist, c);
    }
    const ll = this.leadLow.at(t);
    if (ll > 0.001) {
      // it comes up as the hand goes out, so a jab from down there still ends where it is aimed
      const k = ll * (1 - Math.max(o.extL, 0));
      p.handL.y -= 0.24 * k;
      p.handL.z -= 0.07 * k;
      p.handL.x += 0.03 * k;
    }
    const r = this.reach.at(t);
    if (r > 0.001) {
      p.torsoLean += 0.42 * r;
      p.weight = clamp01(p.weight + 0.4 * r);
      p.hipZ += 0.09 * r;
      p.headNod -= 0.1 * r;
      p.footR.heel = Math.min(1, (p.footR.heel ?? 0) + 0.9 * r);
    }
    return o;
  }
}
