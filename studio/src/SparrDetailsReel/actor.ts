import { ReachActor } from "../SparrReachReel/heels";
import type { ActorOut } from "../SparrFiveReel/actor";
import { Track, type StanceSpec } from "../SparrFiveReel/actor";

/**
 * The Reach reel's actor plus the three defensive moves this script is about,
 * all pure functions of time like the punches:
 *  - parry(t, side):   the rear hand (or lead) snaps across the centre line to push a jab away
 *  - pull(t, depth):   the head goes straight back off the line (lean back, weight to the rear foot)
 *  - roll(t, side):    a U under a hook — knees bend, head dips and comes up on the other side
 *  - sit(t0, t1):      the fighter drops his hands and sags (tired, waiting)
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

type Parry = { t: number; side: "L" | "R"; amt: number };
type Pull = { t: number; depth: number };
type Roll = { t: number; side: number; depth: number };

export class DetailActor extends ReachActor {
  parries: Parry[] = [];
  pulls: Pull[] = [];
  rolls: Roll[] = [];
  /** 1 = sagging: hands low, shoulders down (the tired man after a round) */
  sag = new Track(0);
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }
  parry(t: number, side: "L" | "R" = "R", amt = 1) {
    this.parries.push({ t, side, amt });
    return this;
  }
  pull(t: number, depth = 1) {
    this.pulls.push({ t, depth });
    return this;
  }
  roll(t: number, side = 1, depth = 1) {
    this.rolls.push({ t, side, depth });
    return this;
  }
  /** 0..1 how far a parry is through, for effects */
  parryK(t: number) {
    let k = 0;
    for (const p of this.parries) {
      const dt = t - p.t;
      if (dt < 0 || dt > 0.4) continue;
      k = Math.max(k, Math.sin(Math.PI * clamp01(dt / 0.4)));
    }
    return k;
  }
  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const p = o.pose;
    // ---- parry: a short, sharp inward push with the glove, elbow stays in
    for (const pr of this.parries) {
      const dt = t - pr.t;
      if (dt < -0.02 || dt > 0.42) continue;
      // out fast (0.09 s), hold a touch, back in slower
      const e = dt < 0.09 ? ss(dt / 0.09) : dt < 0.16 ? 1 : 1 - ss((dt - 0.16) / 0.26);
      const h = pr.side === "R" ? p.handR : p.handL;
      // his right glove moves toward his left (−x in his frame), forward and a hair up
      const dir = pr.side === "R" ? -1 : 1;
      h.x += dir * 0.17 * e * pr.amt;
      h.z += 0.12 * e * pr.amt;
      h.y += 0.03 * e * pr.amt;
      p.torsoYaw += dir * -0.08 * e * pr.amt;
      p.headNod += 0.02 * e;
    }
    // ---- pull: the head back off the line, weight onto the rear leg
    for (const pl of this.pulls) {
      const dt = t - pl.t;
      if (dt < -0.02 || dt > 0.62) continue;
      const e = dt < 0.12 ? ss(dt / 0.12) : dt < 0.22 ? 1 : 1 - ss((dt - 0.22) / 0.4);
      p.torsoLean -= 0.26 * e * pl.depth;
      p.weight = clamp01(p.weight - 0.3 * e * pl.depth);
      p.crouch += 0.025 * e * pl.depth;
      p.hipZ -= 0.05 * e * pl.depth;
      p.headNod -= 0.08 * e * pl.depth;
    }
    // ---- roll: knees bend, the torso dips and the head draws a U to `side`
    for (const r of this.rolls) {
      const dt = t - r.t;
      if (dt < 0 || dt > 0.7) continue;
      const u = clamp01(dt / 0.7);
      const dip = Math.sin(Math.PI * u);
      p.crouch += 0.1 * dip * r.depth;
      p.torsoLean += 0.42 * dip * r.depth;
      // start a touch on the near side, come up on the far side
      p.torsoSide += r.side * 0.28 * (-Math.cos(Math.PI * u)) * r.depth;
      p.weight = clamp01(p.weight + r.side * -0.22 * (-Math.cos(Math.PI * u)) * r.depth);
      p.headNod += 0.25 * dip * r.depth;
      p.handL.y += 0.02 * dip;
      p.handR.y += 0.02 * dip;
    }
    // ---- sag
    const sg = this.sag.at(t);
    if (sg > 0.001) {
      p.handL.y -= 0.34 * sg;
      p.handR.y -= 0.34 * sg;
      p.handL.z -= 0.08 * sg;
      p.handR.z -= 0.08 * sg;
      p.torsoLean += 0.16 * sg;
      p.crouch += 0.03 * sg;
      p.headNod += 0.22 * sg;
    }
    return o;
  }
}

/** world point in front of a fighter's own frame: (lateral to his left, forward) */
export const ahead = (pos: [number, number], facing: number, lx: number, fz: number): [number, number] => [
  pos[0] + lx * Math.cos(facing) + fz * Math.sin(facing),
  pos[1] - lx * Math.sin(facing) + fz * Math.cos(facing),
];
