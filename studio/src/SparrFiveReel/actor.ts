import type { Pose } from "./rig";

/**
 * Motion authoring for the procedural boxer. Everything is a pure function of
 * time in seconds, so a frame renders the same in any order.
 *
 * World frame: y up, +z toward the camera at rest, facing yaw ψ means the body
 * looks along (sin ψ, 0, cos ψ).
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ss = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
export const sss = (x: number) => {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A scalar that holds, then eases to a new value. Build in chronological order. */
export class Track {
  keys: [number, number][];
  constructor(v0: number) {
    this.keys = [[-1e9, v0]];
  }
  last() {
    return this.keys[this.keys.length - 1];
  }
  go(t0: number, t1: number, v: number) {
    const [lt, lv] = this.last();
    const a = Math.max(t0, lt + 1e-4);
    const b = Math.max(t1, a + 1e-3);
    this.keys.push([a, lv], [b, v]);
    return this;
  }
  at(t: number) {
    const k = this.keys;
    if (t <= k[0][0]) return k[0][1];
    for (let i = k.length - 1; i >= 0; i--) {
      if (t >= k[i][0]) {
        if (i === k.length - 1) return k[i][1];
        const [t0, v0] = k[i];
        const [t1, v1] = k[i + 1];
        return lerp(v0, v1, sss((t - t0) / (t1 - t0)));
      }
    }
    return k[0][1];
  }
}

type FootState = { x: number; z: number; yaw: number };
type Step = FootState & { t0: number; t1: number; h: number };

export class FootPlan {
  steps: Step[] = [];
  constructor(public start: FootState) {}
  cur(): FootState {
    return this.steps.length ? this.steps[this.steps.length - 1] : this.start;
  }
  step(t0: number, t1: number, x: number, z: number, yaw: number, h = 0.09) {
    const prev = this.steps[this.steps.length - 1];
    const a = prev ? Math.max(t0, prev.t1) : t0;
    this.steps.push({ t0: a, t1: Math.max(t1, a + 0.05), x, z, yaw, h });
  }
  at(t: number): FootState & { lift: number } {
    let prev: FootState = this.start;
    for (let i = 0; i < this.steps.length; i++) {
      const s = this.steps[i];
      if (t < s.t0) return { ...prev, lift: 0 };
      if (t < s.t1) {
        const u = (t - s.t0) / (s.t1 - s.t0);
        const e = sss(u);
        // heel-off first, foot travels, then sets down: lift peaks a little early
        const lift = s.h * Math.sin(Math.PI * Math.pow(u, 0.85));
        return {
          x: lerp(prev.x, s.x, e),
          z: lerp(prev.z, s.z, e),
          yaw: lerp(prev.yaw, s.yaw, e),
          lift,
        };
      }
      prev = s;
    }
    return { ...prev, lift: 0 };
  }
}

export type StanceSpec = { lat: number; st: number; crouch: number; weight: number; blade: number; bounce: number };
export const STANCE: Record<"neutral" | "wide" | "narrow" | "even", StanceSpec> = {
  neutral: { lat: 0.34, st: 0.36, crouch: 0.08, weight: 0.5, blade: 0.22, bounce: 0.006 },
  wide: { lat: 0.64, st: 0.3, crouch: 0.2, weight: 0.58, blade: 0.18, bounce: 0.0 },
  narrow: { lat: 0.2, st: 0.3, crouch: 0.04, weight: 0.38, blade: 0.34, bounce: 0.022 },
  even: { lat: 0.4, st: 0.34, crouch: 0.115, weight: 0.5, blade: 0.22, bounce: 0.004 },
};

type PunchKind = "jab" | "cross" | "hook" | "upper";
export type Punch = { t: number; kind: PunchKind; power: number; slow: number };

/** 0..1..0: a little pull-back, a fast out, a short hold, a slower return. */
const ext = (dt: number) => {
  if (dt < 0) return 0;
  if (dt < 0.1) return -0.04 * ss(dt / 0.1);
  if (dt < 0.19) return -0.04 + 1.04 * ss((dt - 0.1) / 0.09);
  if (dt < 0.23) return 1;
  if (dt < 0.45) return 1 - ss((dt - 0.23) / 0.22);
  return 0;
};

export type Push = { t: number; dx: number; dz: number; mag: number; dur: number };
type Slip = { t: number; side: number; depth: number };
type Drop = { t0: number; t1: number; side: "L" | "R"; amt: number };

export type ActorOut = {
  pose: Pose;
  /** world ground point the body is centred on, and the way it faces */
  pos: [number, number];
  facing: number;
  /** base-of-support helpers, world */
  footL: [number, number];
  footR: [number, number];
  com: [number, number];
  /** 0..1 punch extension per hand, for effects */
  extL: number;
  extR: number;
  hipsTwist: number;
};

export class Actor {
  lead: FootPlan;
  rear: FootPlan;
  weight: Track;
  crouch: Track;
  blade: Track;
  bounce: Track;
  lean = new Track(0);
  side = new Track(0);
  guardUp = new Track(0);
  /** 1 = a live fighter (hands work, head moves); 0 = frozen guard */
  alive = new Track(1);
  drops: Drop[] = [];
  phase = 0;
  facing: Track;
  punches: Punch[] = [];
  pushes: Push[] = [];
  slips: Slip[] = [];
  // builder cursor
  cx: number;
  cz: number;
  fy: number;
  lat: number;
  st: number;

  constructor(cx: number, cz: number, facing: number, s: StanceSpec = STANCE.neutral) {
    this.cx = cx;
    this.cz = cz;
    this.fy = facing;
    this.lat = s.lat;
    this.st = s.st;
    const [lx, lz] = this.place(s.lat / 2, s.st / 2);
    const [rx, rz] = this.place(-s.lat / 2, -s.st / 2);
    this.lead = new FootPlan({ x: lx, z: lz, yaw: facing + 0.15 });
    this.rear = new FootPlan({ x: rx, z: rz, yaw: facing - 0.55 });
    this.weight = new Track(s.weight);
    this.crouch = new Track(s.crouch);
    this.blade = new Track(s.blade);
    this.bounce = new Track(s.bounce);
    this.facing = new Track(facing);
  }

  /** local (lateral, forward) -> world, around the cursor centre */
  private place(lx: number, lz: number, c = [this.cx, this.cz], fy = this.fy): [number, number] {
    const co = Math.cos(fy);
    const si = Math.sin(fy);
    return [c[0] + lx * co + lz * si, c[1] - lx * si + lz * co];
  }

  /** Move into a stance. Both feet re-plant around the current centre. */
  setStance(t0: number, t1: number, s: StanceSpec, opts: { keepBounce?: boolean } = {}) {
    this.lat = s.lat;
    this.st = s.st;
    const [lx, lz] = this.place(s.lat / 2, s.st / 2);
    const [rx, rz] = this.place(-s.lat / 2, -s.st / 2);
    this.lead.step(t0, t1 - 0.05, lx, lz, this.fy + 0.15, 0.06);
    this.rear.step(t0 + 0.06, t1, rx, rz, this.fy - 0.55, 0.06);
    this.weight.go(t0, t1, s.weight);
    this.crouch.go(t0, t1, s.crouch);
    this.blade.go(t0, t1, s.blade);
    if (!opts.keepBounce) this.bounce.go(t0, t1, s.bounce);
    return this;
  }

  /** Boxer's shuffle: the foot nearest the direction of travel goes first. */
  shuffle(t0: number, dir: [number, number], dist: number, dur: number) {
    const n = Math.hypot(dir[0], dir[1]) || 1;
    const dx = (dir[0] / n) * dist;
    const dz = (dir[1] / n) * dist;
    const fwd = [Math.sin(this.fy), Math.cos(this.fy)];
    const along = (dir[0] * fwd[0] + dir[1] * fwd[1]) / n;
    const leftV = [Math.cos(this.fy), -Math.sin(this.fy)]; // his left
    const leftness = (dir[0] * leftV[0] + dir[1] * leftV[1]) / n;
    const leadFirst = along > 0.35 || (Math.abs(along) <= 0.35 && leftness > 0);
    const [first, second] = leadFirst ? [this.lead, this.rear] : [this.rear, this.lead];
    const f = first.cur();
    const s = second.cur();
    first.step(t0, t0 + dur * 0.58, f.x + dx, f.z + dz, f.yaw, 0.07);
    second.step(t0 + dur * 0.32, t0 + dur, s.x + dx, s.z + dz, s.yaw, 0.07);
    this.cx += dx;
    this.cz += dz;
    return this;
  }

  /** Turn on the spot about the centre in two light steps. */
  pivot(t0: number, dur: number, dAngle: number) {
    const nf = this.fy + dAngle;
    const rotAbout = (p: FootState): FootState => {
      const rx = p.x - this.cx;
      const rz = p.z - this.cz;
      // rotate by dAngle about y: matches three's rotation.y
      const co = Math.cos(dAngle);
      const si = Math.sin(dAngle);
      return { x: this.cx + rx * co + rz * si, z: this.cz - rx * si + rz * co, yaw: p.yaw + dAngle };
    };
    const l = rotAbout(this.lead.cur());
    const r = rotAbout(this.rear.cur());
    this.lead.step(t0, t0 + dur * 0.6, l.x, l.z, l.yaw, 0.06);
    this.rear.step(t0 + dur * 0.25, t0 + dur, r.x, r.z, r.yaw, 0.06);
    this.facing.go(t0, t0 + dur, nf);
    this.fy = nf;
    return this;
  }


  /** cursor centre of the stance */
  pos(): [number, number] {
    return [this.cx, this.cz];
  }
  /** pivot (two light steps) until the body faces `target`; no-op if already within ~6° */
  turnToward(t0: number, dur: number, target: [number, number]) {
    const want = Math.atan2(target[0] - this.cx, target[1] - this.cz);
    let d = want - this.fy;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) > 0.1) this.pivot(t0, dur, d);
    return this;
  }
  stepToward(t0: number, target: [number, number], dist: number, dur: number) {
    return this.shuffle(t0, [target[0] - this.cx, target[1] - this.cz], dist, dur);
  }
  stepAway(t0: number, target: [number, number], dist: number, dur: number) {
    return this.shuffle(t0, [this.cx - target[0], this.cz - target[1]], dist, dur);
  }

  punch(t: number, kind: PunchKind, power = 1, slow = 1) {
    this.punches.push({ t, kind, power, slow });
    return this;
  }
  push(t: number, dx: number, dz: number, mag: number, dur = 0.7) {
    this.pushes.push({ t, dx, dz, mag, dur });
    return this;
  }
  /** a hand that falls from the guard between t0 and t1 (the habit, not a punch) */
  drop(t0: number, t1: number, side: "L" | "R", amt = 0.26) {
    this.drops.push({ t0, t1, side, amt });
    return this;
  }
  slip(t: number, side: number, depth = 0.1) {
    this.slips.push({ t, side, depth });
    return this;
  }

  /** Evaluate the whole body at time t. */
  at(t: number, breathPhase = 0): ActorOut {
    const l = this.lead.at(t);
    const r = this.rear.at(t);
    const w = this.weight.at(t);
    const fy = this.facing.at(t);
    const co = Math.cos(fy);
    const si = Math.sin(fy);

    // bounce: a soft vertical + weight oscillation, only when bounce > 0
    const b = this.bounce.at(t);
    const bph = t * Math.PI * 2 * 1.9 + breathPhase;
    const bounceY = b * (0.5 + 0.5 * Math.sin(bph));
    const bounceW = b * 3.2 * Math.sin(bph * 0.5);

    // punches
    let handL = { x: 0, y: 0, z: 0 };
    let handR = { x: 0, y: 0, z: 0 };
    let twist = 0;
    let wShift = 0;
    let hipZ = 0;
    let rearYaw = 0;
    let extL = 0;
    let extR = 0;
    let bladeAdd = 0;
    let leadHeel = 0;
    let rearHeel = 0;
    let leadYaw = 0;
    let upDip = 0;
    for (const p of this.punches) {
      const dt = (t - p.t) / p.slow;
      if (dt < -0.2 || dt > 0.5) continue;
      const e = ext(dt);
      const chain = ext(dt + 0.05); // hips and legs begin before the hand
      if (p.kind === "jab") {
        const reach = 0.3 * p.power;
        handL = { x: handL.x - 0.01 * e, y: handL.y + 0.035 * e, z: handL.z + reach * e };
        bladeAdd -= 0.16 * chain * p.power;
        wShift += 0.08 * chain;
        hipZ += 0.03 * chain * p.power;
        extL = Math.max(extL, e);
        leadHeel += 0.12 * chain;
      } else if (p.kind === "cross") {
        const reach = 0.34 * p.power;
        handR = { x: handR.x + 0.03 * e, y: handR.y + 0.035 * e, z: handR.z + reach * e };
        // the lead hand comes home to the chin while the rear one travels
        handL = { x: handL.x - 0.02 * e, y: handL.y + 0.03 * e, z: handL.z - 0.06 * e };
        bladeAdd -= 0.5 * chain * p.power;
        wShift += 0.12 * chain;
        hipZ += 0.05 * chain * p.power;
        rearYaw += 0.55 * chain;
        rearHeel += chain;
        extR = Math.max(extR, e);
      } else if (p.kind === "hook") {
        // lead hook: elbow up, fist travels across, the whole body turns on the lead foot
        handL = { x: handL.x - 0.2 * e, y: handL.y + 0.07 * e, z: handL.z + 0.2 * e * p.power };
        handR = { x: handR.x, y: handR.y + 0.03 * e, z: handR.z - 0.03 * e };
        bladeAdd += 0.42 * chain * p.power;
        wShift -= 0.05 * chain;
        leadYaw -= 0.5 * chain;
        leadHeel += 0.8 * chain;
        extL = Math.max(extL, e);
      } else {
        // rear uppercut: dip, then the hip lifts the fist
        const dip = ext(dt + 0.12);
        handR = { x: handR.x - 0.05 * e, y: handR.y + 0.16 * e - 0.06 * dip * (1 - e), z: handR.z + 0.16 * e * p.power };
        bladeAdd -= 0.3 * chain;
        hipZ += 0.02 * chain;
        rearHeel += 0.7 * chain;
        rearYaw += 0.35 * chain;
        upDip += 0.035 * dip * (1 - e) - 0.02 * e;
        extR = Math.max(extR, e);
      }
      twist = Math.max(twist, chain);
    }

    // pushes: a hip displacement that rises fast then settles, with a lean and arms up
    let pdx = 0;
    let pdz = 0;
    let pmag = 0;
    let snap = 0;
    for (const p of this.pushes) {
      const dt = t - p.t;
      if (dt < 0 || dt > p.dur + 1) continue;
      const rise = ss(dt / 0.14);
      const settle = dt < 0.14 ? 1 : Math.exp(-(dt - 0.14) / (p.dur * 0.45));
      const env = rise * settle;
      pdx += p.dx * p.mag * env;
      pdz += p.dz * p.mag * env;
      pmag = Math.max(pmag, p.mag * env);
      snap += p.mag * Math.exp(-Math.pow((dt - 0.06) / 0.09, 2));
    }
    // world displacement -> local
    const pLx = pdx * co - pdz * si;
    const pLz = pdx * si + pdz * co;

    // slips
    let slipDip = 0;
    let slipSide = 0;
    for (const s of this.slips) {
      const dt = t - s.t;
      if (dt < -0.05 || dt > 0.6) continue;
      const e = Math.sin(Math.PI * clamp01((dt + 0.05) / 0.65));
      slipDip += s.depth * e;
      slipSide += s.side * e;
    }

    const wTot = clamp01(w + wShift + bounceW);
    const px = lerp(r.x, l.x, wTot);
    const pz = lerp(r.z, l.z, wTot);
    // base position of the container uses the un-shifted weight so the body is anchored
    const ax = lerp(r.x, l.x, w);
    const az = lerp(r.z, l.z, w);
    const toLocal = (x: number, z: number) => {
      const dx = x - ax;
      const dz = z - az;
      return [dx * co - dz * si, dx * si + dz * co] as const;
    };
    const [llx, llz] = toLocal(l.x, l.z);
    const [rlx, rlz] = toLocal(r.x, r.z);
    const [cmx, cmz] = toLocal(px, pz);
    const breathe = Math.sin(t * 1.7 + breathPhase) * 0.004;
    const al = this.alive.at(t);
    const ph = this.phase + breathPhase;
    // a live guard: the lead hand paws, the rear one rides the breath, the head never sits on the centre line
    const pawL = al * (0.018 * Math.sin(t * 3.3 + ph) + 0.008 * Math.sin(t * 7.1 + ph * 2));
    const bobL = al * 0.012 * Math.sin(t * 2.6 + ph + 1.1);
    const bobR = al * 0.01 * Math.sin(t * 2.6 + ph + 2.4);
    const headSway = al * (0.035 * Math.sin(t * 1.25 + ph) + 0.015 * Math.sin(t * 2.9 + ph * 1.7));
    let dropL = 0;
    let dropR = 0;
    for (const d of this.drops) {
      const k = ss((t - d.t0) / 0.12) * (1 - ss((t - d.t1) / 0.18));
      if (d.side === "L") dropL = Math.max(dropL, d.amt * k);
      else dropR = Math.max(dropR, d.amt * k);
    }

    const pose: Pose = {
      footL: { x: llx, z: llz, lift: l.lift, yaw: l.yaw - fy + leadYaw * 0.7, heel: Math.min(1, leadHeel) },
      footR: { x: rlx, z: rlz, lift: r.lift, yaw: r.yaw - fy + rearYaw * 0.75, heel: Math.min(1, rearHeel) },
      weight: wTot,
      crouch: this.crouch.at(t) + bounceY + slipDip * 0.6 + hipZ * 0.5 + pmag * 0.02 + upDip,
      torsoYaw: this.blade.at(t) + bladeAdd,
      torsoLean: this.lean.at(t) + pLz * 0.9 + (pmag > 0 ? pmag * 0.18 * Math.sign(pLz || 1) : 0) + breathe,
      torsoSide: this.side.at(t) + slipSide * 0.5 + pLx * 0.8 + headSway,
      handL: { x: handL.x, y: handL.y + this.guardUp.at(t) + pmag * 0.1 + bobL - dropL, z: handL.z + pawL - dropL * 0.25 },
      handR: { x: handR.x, y: handR.y + this.guardUp.at(t) + pmag * 0.1 + bobR - dropR, z: handR.z - dropR * 0.25 },
      headNod: breathe * 2 - snap * 1.6,
      hipX: cmx - (cmx - 0) + pLx - 0 + (cmx - 0) * 0, // overwritten below
      hipZ: hipZ + pLz,
    };
    // hips sit over the weighted centre relative to the anchor; the rig already
    // does lerp(footR, footL, weight), so only the extra offsets go here
    pose.hipX = pLx + slipSide * 0.06;
    void cmx;
    void cmz;

    return {
      pose,
      pos: [ax, az],
      facing: fy,
      footL: [l.x, l.z],
      footR: [r.x, r.z],
      com: [px + pdx, pz + pdz],
      extL,
      extR,
      hipsTwist: twist,
    };
  }
}

/** Opponent-style helper: a path of positions the actor keeps facing. */
export const faceToward = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
