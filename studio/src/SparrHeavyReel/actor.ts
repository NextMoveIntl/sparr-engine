import type { ActorOut, StanceSpec } from "../SparrFiveReel/actor";
import { Track } from "../SparrFiveReel/actor";
import { KickActor } from "../SparrKickReel/kick";
import { FastActor, AIM, type Straight, type StraightOpts } from "../SparrKickReel/actor";

/**
 * The Kick reel's actor (straights at real length, the press actor's moveTo, cover, lowStraight)
 * plus what a reel about a HEAVIER man needs. All pure in t:
 *
 *  - lean: 0..1, his weight put on the other man: chest forward, hips in, forearms onto the guard
 *  - burden: 0..1, carrying it: knees give, chin down, gloves pressed back to the face
 *  - bent: 0..1, the round is over and he is bent at the waist, hands toward the knees, heaving
 *  - loose: 0..1, upright, hands low and easy, as if nothing happened
 *  - shove: 0..1, both hands driven out into the other man's chest (and nothing moves)
 *  - heel: 0..1, the rear heel up (a man still setting his feet)
 *  - straight(…, { rk }): a straight whose arm travels `rk` of the full length (a punch that lands
 *    on a bigger man, or on a man who has come in, lands with the elbow still bent; measured on the
 *    rig with scripts/_heavy_probe.ts)
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export class HeavyActor extends KickActor {
  lean = new Track(0);
  burden = new Track(0);
  bent = new Track(0);
  loose = new Track(0);
  shove = new Track(0);
  heel = new Track(0);
  mods: { s: Straight; rk: number }[] = [];
  straight(t: number, hand: "L" | "R", mode: "square" | "turn", o: StraightOpts & { rk?: number } = {}) {
    super.straight(t, hand, mode, o);
    if (o.rk !== undefined && Math.abs(o.rk - 1) > 1e-3) this.mods.push({ s: this.straights[this.straights.length - 1], rk: o.rk });
    return this;
  }
  constructor(cx: number, cz: number, facing: number, s?: StanceSpec) {
    super(cx, cz, facing, s);
  }
  at(t: number, ph = 0): ActorOut {
    const o = super.at(t, ph);
    const p = o.pose;
    for (const m of this.mods) {
      const dt = t - m.s.t;
      if (dt < -0.1 || dt > 3) continue;
      const ee = Math.max(0, FastActor.env(m.s, t).e);
      if (ee <= 0) continue;
      const h = m.s.hand === "L" ? p.handL : p.handR;
      const aim = AIM[m.s.hand][m.s.mode];
      h.z += 0.62 * (m.rk - 1) * ee;
      h.x += aim.x * (m.rk - 1) * ee * 0.5;
    }
    const ln = this.lean.at(t);
    if (ln > 0.001) {
      p.torsoLean += 0.3 * ln;
      p.hipZ += 0.07 * ln;
      p.weight = clamp01(p.weight + 0.3 * ln);
      p.crouch += 0.025 * ln;
      p.headNod -= 0.04 * ln;
      // the forearms go out level, onto the other man's gloves
      p.handL.z += 0.04 * ln;
      p.handL.y -= 0.06 * ln;
      p.handR.z += 0.08 * ln;
      p.handR.y -= 0.05 * ln;
      p.footR.heel = Math.min(1, (p.footR.heel ?? 0) + 0.5 * ln);
    }
    const bd = this.burden.at(t);
    if (bd > 0.001) {
      p.crouch += 0.07 * bd;
      p.torsoLean += 0.05 * bd;
      p.headNod += 0.14 * bd;
      p.weight = clamp01(p.weight - 0.18 * bd);
      p.handL.z -= 0.08 * bd;
      p.handR.z -= 0.05 * bd;
      p.handL.y += 0.04 * bd;
      p.handR.y += 0.04 * bd;
    }
    const bt = this.bent.at(t);
    if (bt > 0.001) {
      const heave = 0.5 + 0.5 * Math.sin(t * 5.2 + this.phase);
      p.torsoLean += (0.72 + 0.05 * heave) * bt;
      p.crouch += 0.07 * bt;
      p.hipZ -= 0.12 * bt;
      p.headNod -= 0.12 * bt;
      p.handL.y -= 0.42 * bt;
      p.handR.y -= 0.42 * bt;
      p.handL.z += 0.04 * bt;
      p.handR.z += 0.06 * bt;
      p.handL.x += 0.04 * bt;
      p.handR.x -= 0.04 * bt;
      p.weight = clamp01(p.weight + (0.45 - p.weight) * bt);
    }
    const lo = this.loose.at(t);
    if (lo > 0.001) {
      p.handL.y -= 0.3 * lo;
      p.handR.y -= 0.33 * lo;
      p.handL.z -= 0.08 * lo;
      p.handR.z -= 0.04 * lo;
      p.handL.x += 0.05 * lo;
      p.handR.x -= 0.05 * lo;
      p.crouch -= 0.03 * lo;
      p.torsoLean -= 0.05 * lo;
      p.headNod -= 0.05 * lo;
    }
    const sv = this.shove.at(t);
    if (sv > 0.001) {
      p.handL.z += 0.14 * sv;
      p.handR.z += 0.32 * sv;
      p.handL.y -= 0.12 * sv;
      p.handR.y -= 0.12 * sv;
      p.handL.x -= 0.04 * sv;
      p.handR.x += 0.06 * sv;
      p.torsoLean += 0.08 * sv;
      p.hipZ += 0.04 * sv;
      p.weight = clamp01(p.weight + 0.25 * sv);
      p.footR.heel = Math.min(1, (p.footR.heel ?? 0) + 0.7 * sv);
    }
    const hl = this.heel.at(t);
    if (hl > 0.001) p.footR.heel = Math.max(p.footR.heel ?? 0, hl);
    return o;
  }
}
