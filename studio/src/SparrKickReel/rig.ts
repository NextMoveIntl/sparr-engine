import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

/**
 * Procedural boxer (the Five reel's rig, copied for SparrKickReel: a leg may now be given a knee pole
 * and a pointed foot, so it can kick. Nothing else differs). No clip sequencing, so there is nothing to restart.
 *
 * The base is ONE held pose (the guard, frame 0 of Idle_Loop). Everything that
 * moves is a pure function of time layered on top of it:
 *   - hips are placed over the feet by weight (centre of mass inside the base)
 *   - each leg is solved with two-bone IK to a planted foot target
 *   - arms are solved with two-bone IK to hand targets (guard / jab / cross)
 *   - the spine twists and leans so punches start at the ground
 * Coordinates are the fighter's own frame: +z forward, +x his left, y up.
 */

/** `pole`: where the knee is pulled toward, relative to the hip joint (his own frame). `point`: 0..1, the foot pointed along the shin (a kick), not flat. */
export type Foot = { x: number; z: number; lift: number; yaw: number; heel?: number; pole?: [number, number, number]; point?: number };
export type Hand = { x: number; y: number; z: number };

export type Pose = {
  footL: Foot; // lead foot (orthodox)
  footR: Foot; // rear foot
  /** 0 = all weight on rear foot, 1 = all on lead */
  weight: number;
  /** pelvis height above the ankle line, metres */
  crouch: number;
  /** body turn (rad), + turns the chest toward his right */
  torsoYaw: number;
  torsoLean: number; // + forward
  torsoSide: number; // + toward his left
  handL: Hand; // world offsets relative to guard (metres), x,y,z
  handR: Hand;
  headNod: number;
  /** pelvis offset from the weight-based centre (stagger, lunge), metres */
  hipX: number;
  hipZ: number;
};

export const guardHands = (): { handL: Hand; handR: Hand } => ({
  handL: { x: 0, y: 0, z: 0 },
  handR: { x: 0, y: 0, z: 0 },
});

const _q2 = new THREE.Quaternion();

type B = THREE.Object3D;

export class Boxer {
  obj: THREE.Group;
  b: Record<string, B> = {};
  /** rest-pose data captured once */
  guard = {
    handL: new THREE.Vector3(),
    handR: new THREE.Vector3(),
    elbowL: new THREE.Vector3(),
    elbowR: new THREE.Vector3(),
    hips: new THREE.Vector3(),
    ankleY: 0,
    shoulderL: new THREE.Vector3(),
    shoulderR: new THREE.Vector3(),
  };
  base = new Map<B, THREE.Quaternion>();
  baseHipsQ = new THREE.Quaternion();
  lenThigh = 0;
  lenShin = 0;
  lenUp = 0;
  lenFore = 0;
  toeAhead = 0.17;
  footSide: Record<"L" | "R", THREE.Vector3> = { L: new THREE.Vector3(), R: new THREE.Vector3() };

  constructor(scene: THREE.Group, clip: THREE.AnimationClip) {
    this.obj = cloneSkinned(scene) as THREE.Group;
    const store: Record<string, B> = {};
    this.b = new Proxy(store, { get: (t, k) => t[String(k).replace(/\./g, "")] });
    this.obj.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh) m.frustumCulled = false;
      if (o.name.startsWith("DEF-") || o.name === "root") store[o.name.replace("DEF-", "").replace(/\./g, "")] = o;
    });
    // hold frame 0 of the clip as the guard
    const mixer = new THREE.AnimationMixer(this.obj);
    const act = mixer.clipAction(clip);
    act.play();
    act.time = clip.duration - 0.001;
    mixer.update(0);
    this.obj.updateMatrixWorld(true);

    const wp = (n: string) => this.b[n].getWorldPosition(new THREE.Vector3());
    this.guard.handL.copy(wp("hand.L"));
    this.guard.handR.copy(wp("hand.R"));
    this.guard.elbowL.copy(wp("forearm.L"));
    this.guard.elbowR.copy(wp("forearm.R"));
    this.guard.hips.copy(wp("hips"));
    this.guard.shoulderL.copy(wp("upper_arm.L"));
    this.guard.shoulderR.copy(wp("upper_arm.R"));
    this.guard.ankleY = Math.min(wp("foot.L").y, wp("foot.R").y);
    this.lenThigh = wp("thigh.L").distanceTo(wp("shin.L"));
    this.lenShin = wp("shin.L").distanceTo(wp("foot.L"));
    this.lenUp = wp("upper_arm.L").distanceTo(wp("forearm.L"));
    this.lenFore = wp("forearm.L").distanceTo(wp("hand.L"));
    this.toeAhead = wp("foot.L").distanceTo(wp("toe.L"));
    Object.values(store).forEach((o) => this.base.set(o, o.quaternion.clone()));
    this.baseHipsQ.copy(this.b["hips"].getWorldQuaternion(new THREE.Quaternion()));
    this.captureRest();
    Object.keys(store)
      .filter((k) => /^(f_(index|middle|ring|pinky)01|thumb01)/.test(k))
      .forEach((k) => store[k].scale.setScalar(0.45));
    this.obj.updateMatrixWorld(true);
  }

  /** world frame for a glove: wrist position and the direction the fist points */
  glove(side: "L" | "R") {
    const h = this.b[`hand.${side}`].getWorldPosition(new THREE.Vector3());
    const f = this.b[`forearm.${side}`].getWorldPosition(new THREE.Vector3());
    const dir = h.clone().sub(f).normalize();
    const q = this.b[`hand.${side}`].getWorldQuaternion(new THREE.Quaternion());
    return { p: h, dir, q };
  }

  /* -------------------------------------------------------- bone helpers */

  private setWorldQ(bone: B, qw: THREE.Quaternion) {
    const pq = bone.parent!.getWorldQuaternion(_q2).invert();
    bone.quaternion.copy(pq.multiply(qw));
    bone.updateMatrixWorld(true);
  }
  private setWorldPos(bone: B, p: THREE.Vector3) {
    bone.parent!.updateWorldMatrix(true, false);
    bone.position.copy(bone.parent!.worldToLocal(p.clone()));
    bone.updateMatrixWorld(true);
  }
  /** rotate `bone` so the vector bone→child points at `to` (world). */
  private aim(bone: B, child: B, to: THREE.Vector3) {
    bone.updateWorldMatrix(true, true);
    const a = bone.getWorldPosition(new THREE.Vector3());
    const c = child.getWorldPosition(new THREE.Vector3());
    const d0 = c.sub(a).normalize();
    const d1 = to.clone().sub(a).normalize();
    const dq = new THREE.Quaternion().setFromUnitVectors(d0, d1);
    const wq = bone.getWorldQuaternion(new THREE.Quaternion());
    this.setWorldQ(bone, dq.multiply(wq));
  }
  /** world-space rotation applied on top of a bone's current world rotation */
  private spin(bone: B, axis: THREE.Vector3, ang: number) {
    const wq = bone.getWorldQuaternion(new THREE.Quaternion());
    const dq = new THREE.Quaternion().setFromAxisAngle(axis, ang);
    this.setWorldQ(bone, dq.multiply(wq));
  }

  private twoBone(
    root: B,
    mid: B,
    end: B,
    l1: number,
    l2: number,
    target: THREE.Vector3,
    pole: THREE.Vector3, // a world point the mid joint is pulled toward
  ) {
    root.updateWorldMatrix(true, true);
    const r = root.getWorldPosition(new THREE.Vector3());
    const axis = target.clone().sub(r);
    let D = axis.length();
    const maxD = l1 + l2 - 1e-4;
    const minD = Math.abs(l1 - l2) + 1e-3;
    D = Math.min(maxD, Math.max(minD, D));
    axis.normalize();
    const x = (D * D + l1 * l1 - l2 * l2) / (2 * D);
    const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const toPole = pole.clone().sub(r);
    toPole.addScaledVector(axis, -toPole.dot(axis));
    if (toPole.lengthSq() < 1e-8) toPole.set(0, 0, 1).addScaledVector(axis, -axis.z);
    toPole.normalize();
    const elbow = r.clone().addScaledVector(axis, x).addScaledVector(toPole, h);
    const tip = r.clone().addScaledVector(axis, D);
    this.aim(root, mid, elbow);
    this.aim(mid, end, tip);
  }

  /* ----------------------------------------------------------------- pose */

  /** Solve the whole body for `p`. Call after the container has identity transform. */
  apply(p: Pose) {
    // reset to the held guard
    this.base.forEach((q, o) => o.quaternion.copy(q));
    this.obj.updateMatrixWorld(true);
    const hipsB = this.b["hips"];
    const g = this.guard;

    // ---- weight-based pelvis position over the feet
    const fL = new THREE.Vector3(p.footL.x, 0, p.footL.z);
    const fR = new THREE.Vector3(p.footR.x, 0, p.footR.z);
    const com = fR.clone().lerp(fL, p.weight);
    const ankleH = g.ankleY;
    const legMax = this.lenThigh + this.lenShin;
    const hipH = ankleH + legMax * (1 - p.crouch);
    const hipsPos = new THREE.Vector3(com.x + p.hipX, hipH, com.z + p.hipZ);
    // body turn: rotate pelvis by half, chest by the rest
    const yaw = -p.torsoYaw;
    this.setWorldPos(hipsB, hipsPos);
    this.spin(hipsB, new THREE.Vector3(0, 1, 0), yaw * 0.35);
    // chest chain
    const sp: [string, number][] = [
      ["spine.001", 0.2],
      ["spine.002", 0.25],
      ["spine.003", 0.2],
    ];
    sp.forEach(([n, k]) => {
      this.spin(this.b[n], new THREE.Vector3(0, 1, 0), yaw * k);
      this.spin(this.b[n], new THREE.Vector3(1, 0, 0), p.torsoLean * k * 1.1);
      this.spin(this.b[n], new THREE.Vector3(0, 0, 1), -p.torsoSide * k * 1.1);
    });
    this.spin(this.b["neck"], new THREE.Vector3(0, 1, 0), -yaw * 0.5);
    this.spin(this.b["head"], new THREE.Vector3(1, 0, 0), p.headNod - p.torsoLean * 0.6);

    // ---- legs
    const leg = (side: "L" | "R", f: Foot) => {
      const thigh = this.b[`thigh.${side}`];
      const shin = this.b[`shin.${side}`];
      const foot = this.b[`foot.${side}`];
      const toe = this.b[`toe.${side}`];
      const heel = Math.max(0, Math.min(1, f.heel ?? 0));
      const ankle = new THREE.Vector3(f.x, ankleH + f.lift + heel * 0.075, f.z);
      const hipJoint = thigh.getWorldPosition(new THREE.Vector3());
      const fwd = new THREE.Vector3(Math.sin(f.yaw), 0, Math.cos(f.yaw));
      const kneePole = hipJoint.clone().add(fwd.clone().multiplyScalar(1.4)).add(new THREE.Vector3(0, -0.2, 0));
      if (f.pole) kneePole.copy(hipJoint).add(new THREE.Vector3(f.pole[0], f.pole[1], f.pole[2]));
      this.twoBone(thigh, shin, foot, this.lenThigh, this.lenShin, ankle, kneePole);
      // foot flat: aim toe forward, level with the ground
      const toeT = ankle.clone().addScaledVector(fwd, this.toeAhead);
      toeT.y = ankle.y - this.toeAhead * 0.35 * (1 - Math.min(1, f.lift / 0.12));
      toeT.y += f.lift > 0.02 ? -0.02 + f.lift * 0.5 : 0;
      if (heel > 0.01) toeT.y = ankleH + f.lift - this.toeAhead * 0.35 - heel * 0.03;
      const pt = Math.max(0, Math.min(1, f.point ?? 0));
      if (pt > 0.001) {
        // the foot carried along the line of the shin, toes a little down: the instep, not the sole
        const knee = shin.getWorldPosition(new THREE.Vector3());
        const along = ankle.clone().sub(knee).normalize();
        const toeP = ankle.clone().addScaledVector(along, this.toeAhead * 0.8).addScaledVector(fwd, this.toeAhead * 0.45);
        toeT.lerp(toeP, pt);
      }
      this.aim(foot, toe, toeT);
    };
    leg("L", p.footL);
    leg("R", p.footR);

    // ---- arms (after the spine moved the shoulders)
    const arm = (side: "L" | "R", off: Hand) => {
      const up = this.b[`upper_arm.${side}`];
      const fo = this.b[`forearm.${side}`];
      const ha = this.b[`hand.${side}`];
      up.updateWorldMatrix(true, true);
      // guard target follows the chest: rotate the original offset by chest rotation
      const chest = this.b["spine.003"];
      const sh0 = side === "L" ? g.shoulderL : g.shoulderR;
      const h0 = side === "L" ? g.handL : g.handR;
      const rel = h0.clone().sub(sh0);
      const cq = chest.getWorldQuaternion(new THREE.Quaternion());
      const cq0 = this.chestRest;
      rel.applyQuaternion(cq.multiply(cq0.clone().invert()));
      const shNow = up.getWorldPosition(new THREE.Vector3());
      const target = shNow.add(rel).add(new THREE.Vector3(off.x, off.y, off.z));
      const e0 = (side === "L" ? g.elbowL : g.elbowR).clone().sub(sh0).applyQuaternion(cq);
      const pole = up.getWorldPosition(new THREE.Vector3()).add(e0.multiplyScalar(2));
      this.twoBone(up, fo, ha, this.lenUp, this.lenFore, target, pole);
    };
    arm("L", p.handL);
    arm("R", p.handR);
    this.obj.updateMatrixWorld(true);
  }

  private _chestRest?: THREE.Quaternion;
  get chestRest() {
    if (!this._chestRest) {
      // chest world rotation at the held guard (captured lazily on first apply: base already reset)
      this._chestRest = this.restChest;
    }
    return this._chestRest;
  }
  private restChest = new THREE.Quaternion();
  captureRest() {
    this.base.forEach((q, o) => o.quaternion.copy(q));
    this.obj.updateMatrixWorld(true);
    this.restChest = this.b["spine.003"].getWorldQuaternion(new THREE.Quaternion());
    this._chestRest = this.restChest;
  }
}
