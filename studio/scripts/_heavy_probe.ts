import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Boxer } from "../src/SparrKickReel/rig";
import type { ActorOut } from "../src/SparrFiveReel/actor";
import * as T from "../src/SparrHeavyReel/timeline";

/**
 * The distance check for SparrHeavyReel: every punch in T.HITS against what it is meant to meet, with
 * the heavier man drawn at his size (T.BIG), and per world the closest any glove comes to the other
 * man's head and torso. Also the bounds: nobody walks into a wall or a bag, nobody overlaps.
 * usage: npx esbuild scripts/_heavy_probe.ts --bundle --platform=node --format=cjs --outfile=build/_heavy_probe.cjs && node build/_heavy_probe.cjs [-v]
 */
const GS = 1.16;
const HEAD_R = 0.105;
const TORSO_R = 0.19;
const segD = (p1: THREE.Vector3, q1: THREE.Vector3, p2: THREE.Vector3, q2: THREE.Vector3) => {
  let best = 1e9;
  for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) best = Math.min(best, p1.clone().lerp(q1, i / 16).distanceTo(p2.clone().lerp(q2, j / 16)));
  return best;
};
(async () => {
  const G = globalThis as any;
  if (!G.ProgressEvent) G.ProgressEvent = class { constructor(public type: string, init: any) { Object.assign(this, init); } };
  if (!G.self) G.self = G;
  const dir = path.resolve("public/reel-fighter3d");
  const json = JSON.parse(fs.readFileSync(path.join(dir, "AnimationLibrary_Godot_Standard.gltf"), "utf8"));
  const bin = fs.readFileSync(path.join(dir, json.buffers[0].uri));
  json.buffers[0].uri = "data:application/octet-stream;base64," + bin.toString("base64");
  const g: any = await new Promise((res, rej) => new GLTFLoader().parse(JSON.stringify(json), "", res, rej));
  const clip = g.animations.find((a: THREE.AnimationClip) => a.name === "Punch_Enter")!;
  const bx = new Boxer(g.scene, clip);
  const holder = new THREE.Group();
  holder.add(bx.obj);
  const bones = (out: ActorOut, big: boolean) => {
    const s = big ? T.BIG.s : 1;
    const w = big ? T.BIG.wide : 1;
    holder.position.set(0, 0, 0);
    holder.rotation.set(0, 0, 0);
    holder.scale.set(1, 1, 1);
    holder.updateMatrixWorld(true);
    bx.apply(out.pose);
    holder.position.set(out.pos[0], 0, out.pos[1]);
    holder.rotation.set(0, out.facing, 0);
    holder.scale.set(s * w, s, s);
    holder.updateMatrixWorld(true);
    const wp = (n: string) => bx.b[n].getWorldPosition(new THREE.Vector3());
    const gl = bx.glove("L");
    const gr = bx.glove("R");
    const k = GS * s;
    const head = wp("head");
    return {
      s,
      w,
      gloveL: gl.p.clone().addScaledVector(gl.dir, 0.06 * k),
      gloveR: gr.p.clone().addScaledVector(gr.dir, 0.06 * k),
      headC: new THREE.Vector3(head.x, head.y + 0.085 * s, head.z),
      chest: wp("spine.003"),
      hips: wp("hips"),
      forearmL: [wp("forearm.L"), wp("hand.L")] as [THREE.Vector3, THREE.Vector3],
      forearmR: [wp("forearm.R"), wp("hand.R")] as [THREE.Vector3, THREE.Vector3],
    };
  };
  type B = ReturnType<typeof bones>;
  const GL = (b: B) => 0.064 * 1.3 * GS * b.s;
  const hr = (b: B) => HEAD_R * b.s * (1 + (b.w - 1) * 0.5);
  const tr = (b: B) => TORSO_R * b.s * b.w;
  const torsoD = (b: B, p: THREE.Vector3) => segD(p, p, b.hips, b.chest);
  let bad = 0;
  const verbose = process.argv.includes("-v");
  if (process.argv.includes("--tune")) {
    // for each punch that should land: the reach factor that puts the glove on its target
    for (const h of T.HITS) {
      if (h.on !== "head" && h.on !== "glove") continue;
      const S = T.sceneOf(h.w);
      const a = S.W.at(h.t);
      const from = (h.by === "p" ? S.p : S.a)!;
      const to = (h.by === "p" ? S.a : S.p)!;
      const st = from.straights.find((x) => Math.abs(x.t + 0.19 * x.slow - a) < 1e-6 && x.hand === h.hand)!;
      let m = from.mods.find((x) => x.s === st);
      if (!m) { m = { s: st, rk: 1 }; from.mods.push(m); }
      const err = (rk: number) => {
        m!.rk = rk;
        const bf = bones(from.at(a, h.by === "p" ? 0.3 : 1.7), h.by === "a");
        const bt = bones(to.at(a, h.by === "p" ? 1.7 : 0.3), h.by === "p");
        const gp = h.hand === "L" ? bf.gloveL : bf.gloveR;
        if (h.on === "head") return gp.distanceTo(bt.headC) - GL(bf) - hr(bt) - 0.005;
        return Math.min(gp.distanceTo(bt.gloveL), gp.distanceTo(bt.gloveR)) - GL(bf) - GL(bt) * 0.9 - 0.02;
      };
      let lo = 0.3, hi = 1.6;
      for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (err(mid) > 0) lo = mid; else hi = mid; }
      const rk = (lo + hi) / 2;
      console.log(`${h.w} ${h.t.toFixed(2)} ${h.by}${h.hand} ${h.on} rk ${rk.toFixed(2)} (err ${(err(rk) * 100).toFixed(1)} cm, at 1: ${(err(1) * 100).toFixed(1)})`);
    }
    process.exit(0);
  }
  for (const h of T.HITS) {
    if (h.on === "arm") continue;
    const S = T.sceneOf(h.w);
    const a = S.W.at(h.t);
    const from = (h.by === "p" ? S.p : S.a)!;
    const to = h.by === "p" ? S.a : S.p;
    const bf = bones(from.at(a, h.by === "p" ? 0.3 : 1.7), h.by === "a");
    const gp = h.hand === "L" ? bf.gloveL : bf.gloveR;
    let msg = "";
    let ok = true;
    if (h.on === "bag") {
      const gap = gp.x - GL(bf) - (T.BAG[0] + 0.2);
      msg = `glove front to leather ${(gap * 100).toFixed(1)} cm`;
      ok = Math.abs(gap) < 0.05;
    } else if (to) {
      const bt = bones(to.at(a, h.by === "p" ? 1.7 : 0.3), h.by === "p");
      const gap = gp.distanceTo(bt.headC) - GL(bf) - hr(bt);
      const tg = torsoD(bt, gp) - GL(bf) * 0.85 - tr(bt);
      if (h.on === "head") {
        msg = `glove to face ${(gap * 100).toFixed(1)} cm (dy ${((gp.y - bt.headC.y) * 100).toFixed(0)})`;
        ok = gap > -0.05 && gap < 0.04;
      } else if (h.on === "air") {
        msg = `misses the face by ${(gap * 100).toFixed(1)} cm, torso ${(tg * 100).toFixed(1)}`;
        ok = gap > 0.06 && tg > 0.04;
      } else if (h.on === "glove") {
        const dd = Math.min(gp.distanceTo(bt.gloveL), gp.distanceTo(bt.gloveR)) - GL(bf) - GL(bt) * 0.9;
        msg = `glove to guard ${(dd * 100).toFixed(1)} cm; to face ${(gap * 100).toFixed(1)} cm`;
        ok = dd > -0.07 && dd < 0.07 && gap > -0.01;
      } else if (h.on === "body") {
        msg = `glove to body surface ${(tg * 100).toFixed(1)} cm (glove y ${gp.y.toFixed(2)})`;
        ok = tg > -0.06 && tg < 0.06;
      }
    }
    if (!ok) bad++;
    if (!ok || verbose) console.log(`${ok ? "ok  " : "FAIL"} ${h.w.padEnd(2)} ${h.t.toFixed(2)}s ${h.by} ${h.hand} ${h.mode.padEnd(6)} ${h.on.padEnd(5)} ${msg}`);
  }
  for (const id of Object.keys(T.T_).map((k) => k.slice(1)).concat(["A"]) as T.WorldId[]) {
    const S = T.sceneOf(id);
    if (!S || !S.p || !S.a) continue;
    const [t0, t1] = T.spans(id);
    let mh = 1e9, mt = 1e9, th = 0, tb = 0, who = "";
    let mb = 1e9, tbb = 0, ma = 1e9, ta = 0;
    for (let t = t0; t < t1; t += 1 / 60) {
      const a = S.W.at(t);
      const bp = bones(S.p.at(a, 0.3), false), ba = bones(S.a.at(a, 1.7), true);
      for (const [x, y, n] of [[bp, ba, "you->him"], [ba, bp, "him->you"]] as const) for (const g of [x.gloveL, x.gloveR]) {
        const dh = g.distanceTo(y.headC) - GL(x) - hr(y);
        const dt = torsoD(y, g) - GL(x) * 0.85 - tr(y);
        if (dh < mh) { mh = dh; th = t; who = n; }
        if (dt < mt) { mt = dt; tb = t; }
      }
      // body to body: torso against torso, each forearm against the other man's torso
      const db = segD(bp.hips, bp.chest, ba.hips, ba.chest) - tr(bp) - tr(ba);
      if (db < mb) { mb = db; tbb = t; }
      for (const [x, y] of [[bp, ba], [ba, bp]] as const) for (const fa of [x.forearmL, x.forearmR]) {
        const da = segD(fa[0], fa[1], y.hips, y.chest) - 0.05 * x.s - tr(y);
        if (da < ma) { ma = da; ta = t; }
      }
    }
    if (process.argv.includes("--body")) {
      const okb = mb > 0 && ma > -0.03;
      console.log(`${okb ? "ok  " : "WARN"} ${id.padEnd(2)} body: torso to torso ${(mb * 100).toFixed(1)} cm at ${tbb.toFixed(2)}s, forearm to torso ${(ma * 100).toFixed(1)} cm at ${ta.toFixed(2)}s`);
      if (id === "G" && !okb) bad++;
    }
    const ok = mh > -0.055 && mt > -0.06;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${id.padEnd(2)} closest glove to a head ${(mh * 100).toFixed(1)} cm at ${th.toFixed(2)}s (${who}), to a torso ${(mt * 100).toFixed(1)} cm at ${tb.toFixed(2)}s`);
  }
  // bounds: the gym's walls and bags, the ring's ropes
  for (const [n, a, t0, t1] of T.BOUNDED) {
    const id = n.slice(0, -1) as T.WorldId;
    const S = T.sceneOf(id);
    let worst = "";
    for (let t = t0; t <= t1; t += 1 / 30) {
      const o = a.at(t);
      for (const f of [o.footL, o.footR]) {
        const out = S.place === "ring" ? Math.max(Math.abs(f[0]), Math.abs(f[1])) > 2.3 : f[0] > 3.6 || f[0] < -4.0 || f[1] < -2.4 || f[1] > 3;
        if (out && !worst) worst = `foot at ${f[0].toFixed(2)},${f[1].toFixed(2)} at ${t.toFixed(2)}`;
      }
    }
    if (worst) bad++;
    if (worst || verbose) console.log(`${worst ? "FAIL" : "ok  "} bounds ${n} ${worst}`);
  }
  for (const [n, a, b, t0, t1, min0] of T.PAIRS) {
    let min = 1e9;
    let at = t0;
    for (let t = t0; t <= t1; t += 1 / 60) {
      const p = a.at(t).pos;
      const q = b.at(t).pos;
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < min) { min = d; at = t; }
    }
    const ok = min >= min0;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} gap ${n.padEnd(3)} min ${min.toFixed(2)} m at ${at.toFixed(2)}s`);
  }
  console.log(bad ? `${bad} FAIL` : "all pass");
  process.exit(bad ? 1 : 0);
})();
