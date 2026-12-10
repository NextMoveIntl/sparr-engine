import { SouthpawActor } from "../SparrSouthpawReel/actor";
import type { StanceSpec } from "../SparrFiveReel/actor";

/**
 * The Southpaw reel's actor (punches, parry, pull, roll, slip, body hook, feint, fold, sag)
 * plus what a FOOTWORK lesson needs: the WRONG steps, authored on purpose.
 *
 *  - crossStep(t, dir, dist, dur): moving sideways, the FAR foot swings first and lands past the
 *    near one — the feet cross. The near foot follows late. (mistake 1)
 *  - wrongAdvance(t, dist, dur): the REAR foot steps up first, the feet come together, the lead
 *    foot leaves late. (mistake 2, forward)
 *  - wrongRetreat(t, dist, dur): the LEAD foot steps back first onto the rear one, the rear leaves
 *    late. (mistake 2, backward)
 *  - stumble(t): the body lurches off the base (a push with no punch behind it)
 *
 * `shuffle` (the parent's) is the CORRECT step: the foot nearest the direction goes first and the
 * other follows, so the stance never collapses. The pair side by side is the lesson.
 *
 * `cx/cz` is re-centred after every authored step so later shuffles and turns start from where the
 * feet really are.
 */
export class FootActor extends SouthpawActor {
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }
  private recentre() {
    const l = this.lead.cur();
    const r = this.rear.cur();
    this.cx = (l.x + r.x) / 2;
    this.cz = (l.z + r.z) / 2;
  }
  /** unit direction in world xz */
  private unit(dir: [number, number]): [number, number] {
    const n = Math.hypot(dir[0], dir[1]) || 1;
    return [dir[0] / n, dir[1] / n];
  }
  /** which foot is nearer along `dir` (the one that should move first) */
  private nearFoot(dir: [number, number]): "lead" | "rear" {
    const [ux, uz] = this.unit(dir);
    const l = this.lead.cur();
    const r = this.rear.cur();
    return l.x * ux + l.z * uz >= r.x * ux + r.z * uz ? "lead" : "rear";
  }

  /** the crossing step: the far foot first, landing PAST the near foot; the near foot follows late */
  crossStep(t0: number, dir: [number, number], dist: number, dur: number) {
    const [ux, uz] = this.unit(dir);
    const near = this.nearFoot(dir);
    const far = near === "lead" ? "rear" : "lead";
    const nf = this[near].cur();
    const ff = this[far].cur();
    // the far foot travels past the near one by a shoe's length
    const past = 0.22;
    const proj = (nf.x - ff.x) * ux + (nf.z - ff.z) * uz;
    const travel = Math.max(dist, proj + past);
    this[far].step(t0, t0 + dur * 0.62, ff.x + ux * travel, ff.z + uz * travel, ff.yaw + (far === "rear" ? 0.25 : -0.25), 0.12);
    // the near foot is stuck behind for a beat, then hops to uncross
    const late = t0 + dur * 0.75;
    this[near].step(late, late + dur * 0.55, nf.x + ux * (travel + 0.3), nf.z + uz * (travel + 0.3), nf.yaw, 0.1);
    this.recentre();
    return this;
  }

  /** the correct lateral step in the same direction, for the side-by-side (near foot first) */
  rightStep(t0: number, dir: [number, number], dist: number, dur: number) {
    return this.shuffle(t0, dir, dist, dur);
  }

  /** the wrong advance: rear foot up first (feet together), the lead leaves late */
  wrongAdvance(t0: number, dist: number, dur: number) {
    const fwd: [number, number] = [Math.sin(this.fy), Math.cos(this.fy)];
    const r = this.rear.cur();
    const l = this.lead.cur();
    this.rear.step(t0, t0 + dur * 0.55, r.x + fwd[0] * dist, r.z + fwd[1] * dist, r.yaw + 0.3, 0.09);
    const late = t0 + dur * 0.8;
    this.lead.step(late, late + dur * 0.5, l.x + fwd[0] * dist, l.z + fwd[1] * dist, l.yaw, 0.08);
    this.recentre();
    return this;
  }

  /** the wrong retreat: lead foot back first onto the rear one, the rear leaves late */
  wrongRetreat(t0: number, dist: number, dur: number) {
    const fwd: [number, number] = [Math.sin(this.fy), Math.cos(this.fy)];
    const r = this.rear.cur();
    const l = this.lead.cur();
    this.lead.step(t0, t0 + dur * 0.55, l.x - fwd[0] * dist, l.z - fwd[1] * dist, l.yaw - 0.3, 0.09);
    const late = t0 + dur * 0.8;
    this.rear.step(late, late + dur * 0.5, r.x - fwd[0] * dist, r.z - fwd[1] * dist, r.yaw, 0.08);
    this.recentre();
    return this;
  }

  /** the correct advance / retreat (lead first forward, rear first backward) */
  rightAdvance(t0: number, dist: number, dur: number) {
    const fwd: [number, number] = [Math.sin(this.fy), Math.cos(this.fy)];
    return this.shuffle(t0, fwd, dist, dur);
  }
  rightRetreat(t0: number, dist: number, dur: number) {
    const fwd: [number, number] = [-Math.sin(this.fy), -Math.cos(this.fy)];
    return this.shuffle(t0, fwd, dist, dur);
  }

  /** a lurch off the base: the body goes, the feet don't (no punch behind it) */
  stumble(t: number, dir: [number, number], mag = 0.16) {
    const [ux, uz] = this.unit(dir);
    this.push(t, ux, uz, mag, 0.9);
    return this;
  }

  /** the current stance width along the facing (how far the feet are apart) */
  gap(t: number) {
    const o = this.at(t);
    return Math.hypot(o.footL[0] - o.footR[0], o.footL[1] - o.footR[1]);
  }
}

export { ahead } from "../SparrDetailsReel/actor";
