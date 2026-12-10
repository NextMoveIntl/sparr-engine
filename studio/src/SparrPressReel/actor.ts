import { FootActor } from "../SparrFootworkReel/actor";
import type { ActorOut } from "../SparrFiveReel/actor";
import { Track, type StanceSpec } from "../SparrFiveReel/actor";

/**
 * The Footwork reel's actor plus what a lesson about a PRESSURE fighter needs:
 *  - moveTo(t, dur, x, z, facing): both feet re-plant around a new centre and a new facing in one
 *    move (the step off the line, the turn in the clinch). The foot nearer the way he travels goes
 *    first, so the stance never crosses.
 *  - lowStraight(t, hand): a jab or a straight thrown to the BODY: the knees bend first, the fist
 *    travels at rib height
 *  - clinch: 0..1, both arms out and round the other man, the head down beside his
 *  - cover: 0..1, the shell: gloves tight on the head, chin down, shoulders rounded
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const ext = (dt: number) => {
  if (dt < 0) return 0;
  if (dt < 0.1) return -0.04 * ss(dt / 0.1);
  if (dt < 0.19) return -0.04 + 1.04 * ss((dt - 0.1) / 0.09);
  if (dt < 0.23) return 1;
  if (dt < 0.45) return 1 - ss((dt - 0.23) / 0.22);
  return 0;
};

type Low = { t: number; hand: "L" | "R"; power: number; slow: number };

export class PressActor extends FootActor {
  clinch = new Track(0);
  cover = new Track(0);
  lows: Low[] = [];
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }

  /** re-plant both feet around (x, z), facing `facing` (default: unchanged) */
  moveTo(t0: number, dur: number, x: number, z: number, facing?: number) {
    let nf = facing ?? this.fy;
    // the short way round
    nf = this.fy + Math.atan2(Math.sin(nf - this.fy), Math.cos(nf - this.fy));
    const co = Math.cos(nf);
    const si = Math.sin(nf);
    const place = (lx: number, lz: number): [number, number] => [x + lx * co + lz * si, z - lx * si + lz * co];
    const [lx, lz] = place(this.lat / 2, this.st / 2);
    const [rx, rz] = place(-this.lat / 2, -this.st / 2);
    const l = this.lead.cur();
    const r = this.rear.cur();
    const dx = x - this.cx;
    const dz = z - this.cz;
    const leadFirst = (l.x - r.x) * dx + (l.z - r.z) * dz >= 0;
    const h = Math.min(0.1, 0.05 + Math.hypot(dx, dz) * 0.08);
    if (leadFirst) {
      this.lead.step(t0, t0 + dur * 0.58, lx, lz, nf + 0.15, h);
      this.rear.step(t0 + dur * 0.32, t0 + dur, rx, rz, nf - 0.55, h);
    } else {
      this.rear.step(t0, t0 + dur * 0.58, rx, rz, nf - 0.55, h);
      this.lead.step(t0 + dur * 0.32, t0 + dur, lx, lz, nf + 0.15, h);
    }
    if (Math.abs(nf - this.fy) > 1e-4) this.facing.go(t0, t0 + dur, nf);
    this.cx = x;
    this.cz = z;
    this.fy = nf;
    return this;
  }
  /** the facing that looks from (x, z) at `target` */
  static look(x: number, z: number, target: [number, number]) {
    return Math.atan2(target[0] - x, target[1] - z);
  }

  lowStraight(t: number, hand: "L" | "R" = "R", power = 1, slow = 1) {
    this.lows.push({ t, hand, power, slow });
    this.punch(t, hand === "L" ? "jab" : "cross", power, slow);
    return this;
  }

  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const p = o.pose;
    for (const l of this.lows) {
      const dt = (t - l.t) / l.slow;
      if (dt < -0.25 || dt > 0.55) continue;
      const e = ext(dt);
      const dip = ext(dt + 0.14);
      p.crouch += 0.13 * dip * l.power;
      p.torsoLean += 0.16 * dip;
      const h = l.hand === "L" ? p.handL : p.handR;
      h.y -= 0.36 * e;
    }
    const c = this.clinch.at(t);
    if (c > 0.001) {
      p.handL.x -= 0.03 * c;
      p.handL.z += 0.2 * c;
      p.handL.y += 0.03 * c;
      p.handR.x += 0.03 * c;
      p.handR.z += 0.22 * c;
      p.handR.y += 0.03 * c;
      p.torsoLean += 0.2 * c;
      p.torsoSide += 0.11 * c;
      p.headNod += 0.12 * c;
      p.crouch += 0.03 * c;
    }
    const cv = this.cover.at(t);
    if (cv > 0.001) {
      p.handL.y += 0.05 * cv;
      p.handR.y += 0.05 * cv;
      p.handL.z -= 0.06 * cv;
      p.handR.z -= 0.04 * cv;
      p.torsoLean += 0.1 * cv;
      p.crouch += 0.045 * cv;
      p.headNod += 0.16 * cv;
    }
    return o;
  }
}
