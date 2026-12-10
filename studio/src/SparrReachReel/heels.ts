import { Actor, Track, type ActorOut, type StanceSpec } from "../SparrFiveReel/actor";

/**
 * The Five reel's actor plus the two things this script is about:
 *  - `heels`: 0 = heels glued to the canvas, 1 = up on the balls of both feet
 *  - `headOff`: the head held off the centre line (+ = his left), on top of the live sway
 */
export class ReachActor extends Actor {
  heels = new Track(0);
  headOff = new Track(0);
  /** scales the live head sway: 0 = a still head on the centre line */
  sway = new Track(1);
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }
  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const h = this.heels.at(t);
    const p = o.pose;
    p.footL.heel = Math.min(1, (p.footL.heel ?? 0) + h * 0.55);
    p.footR.heel = Math.min(1, (p.footR.heel ?? 0) + h * 0.75);
    // a fighter on his toes sits a hair higher and lighter
    p.crouch -= h * 0.015;
    const sw = this.sway.at(t);
    if (sw < 0.999) {
      // remove the base sway the parent added, scaled
      const al = this.alive.at(t);
      const pp = this.phase + ph;
      const base = al * (0.035 * Math.sin(t * 1.25 + pp) + 0.015 * Math.sin(t * 2.9 + pp * 1.7));
      p.torsoSide -= base * (1 - sw);
    }
    p.torsoSide += this.headOff.at(t);
    return o;
  }
}
