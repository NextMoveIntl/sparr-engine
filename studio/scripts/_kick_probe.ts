import * as THREE from "three";
import { loadRig } from "./_kick_rig";
import * as T from "../src/SparrKickReel/timeline";

/**
 * The distance check for SparrKickReel. Every punch in T.HITS against what it is meant to meet (as
 * in _fast_probe.ts), and every kick in T.KICKS: how far the kicker's shin (knee to ankle, and the
 * foot) is from the other man's thigh, shin, head and arms when it lands, and the closest it comes
 * to any part of him on the way.
 * usage: npx esbuild scripts/_kick_probe.ts --bundle --platform=node --format=cjs --outfile=build/_kick_probe.cjs && node build/_kick_probe.cjs
 */
const GS = 1.16;
const GLOVE_LEN = 0.064 * 1.3 * GS;
const HEAD_R = 0.105;
const TORSO_R = 0.19;
const SHIN_R = 0.055;
const THIGH_R = 0.085;
const segD = (p1: THREE.Vector3, q1: THREE.Vector3, p2: THREE.Vector3, q2: THREE.Vector3) => {
  let best = 1e9;
  for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) best = Math.min(best, p1.clone().lerp(q1, i / 16).distanceTo(p2.clone().lerp(q2, j / 16)));
  return best;
};
const ptD = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => segD(p, p, a, b);
const f = (v: THREE.Vector3) => `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`;
(async () => {
  const { bones } = await loadRig();
  let bad = 0;
  const verbose = process.argv.includes("-v");
  const headC = (b: any) => new THREE.Vector3(b.head.x, b.head.y + 0.085, b.head.z);
  const gloveC = (b: any, hand: "L" | "R") => (hand === "L" ? b.gloveL : b.gloveR).clone().addScaledVector(hand === "L" ? b.dirL : b.dirR, 0.06 * (GS - 1));
  const torsoD = (b: any, g: THREE.Vector3) => ptD(g, b.hips, b.chest);
  for (const h of T.HITS) {
    const S = T.sceneOf(h.w);
    const a = S.W.at(h.t);
    const from = (h.by === "p" ? S.p : S.a)!;
    const to = h.by === "p" ? S.a : S.p;
    const bf = bones(from.at(a, h.by === "p" ? 0.3 : 1.7));
    const g = gloveC(bf, h.hand);
    let msg = "";
    let ok = true;
    if (h.on === "bag") {
      const gap = g.x - GLOVE_LEN - (T.BAG[0] + 0.2);
      msg = `glove front to leather ${(gap * 100).toFixed(1)} cm`;
      ok = Math.abs(gap) < 0.05;
    } else if (to) {
      const bt = bones(to.at(a, h.by === "p" ? 1.7 : 0.3));
      const hc = headC(bt);
      const gap = g.distanceTo(hc) - GLOVE_LEN - HEAD_R;
      const tg = torsoD(bt, g) - 0.07 * GS - TORSO_R;
      if (h.on === "head") {
        msg = `glove to face ${(gap * 100).toFixed(1)} cm (dy ${((g.y - hc.y) * 100).toFixed(0)}, dz ${((g.z - hc.z) * 100).toFixed(0)})`;
        ok = gap > -0.05 && gap < 0.04;
      } else if (h.on === "air") {
        msg = `misses the face by ${(gap * 100).toFixed(1)} cm`;
        ok = gap > 0.04;
      } else if (h.on === "glove") {
        const dd = Math.min(g.distanceTo(gloveC(bt, "L")), g.distanceTo(gloveC(bt, "R"))) - GLOVE_LEN - 0.074 * GS;
        msg = `glove to guard ${(dd * 100).toFixed(1)} cm; to face ${(gap * 100).toFixed(1)} cm`;
        ok = dd > -0.06 && dd < 0.07 && gap > 0.0;
      } else if (h.on === "body") {
        msg = `glove to belly surface ${(tg * 100).toFixed(1)} cm (glove y ${g.y.toFixed(2)})`;
        ok = tg > -0.05 && tg < 0.05;
      } else {
        msg = `parried; to face ${(gap * 100).toFixed(1)} cm`;
        ok = gap > -0.02;
      }
    }
    if (!ok) bad++;
    if (!ok || verbose) console.log(`${ok ? "ok  " : "FAIL"} ${h.w.padEnd(2)} ${h.t.toFixed(2)}s ${h.by} ${h.hand} ${h.mode.padEnd(6)} ${h.on.padEnd(5)} ${msg}`);
  }
  for (const k of T.KICKS) {
    const S = T.sceneOf(k.w);
    const a = S.W.at(k.t);
    const from = (k.by === "p" ? S.p : S.a)!;
    const to = (k.by === "p" ? S.a : S.p)!;
    const bf: any = bones(from.at(a, k.by === "p" ? 0.3 : 1.7));
    const kn = bf.kneeR.clone(), an = bf.ankleR.clone(), toe = bf.toeR.clone();
    const bt: any = bones(to.at(a, k.by === "p" ? 1.7 : 0.3));
    const hc = headC(bt);
    const dThigh = segD(kn, an, bt.hipL, bt.kneeL) - SHIN_R - THIGH_R;
    const dShin = segD(kn, an, bt.kneeL, bt.ankleL) - 2 * SHIN_R;
    const dHead = Math.min(ptD(hc, kn, an), ptD(hc, an, toe)) - SHIN_R - HEAD_R;
    const dGuard = Math.min(ptD(gloveC(bt, "L"), kn, toe), ptD(gloveC(bt, "R"), kn, toe)) - SHIN_R - 0.074 * GS;
    const reach = an.distanceTo(new THREE.Vector3(...k.target));
    let msg = "";
    let ok = true;
    if (k.on === "thigh") {
      msg = `shin to thigh ${(dThigh * 100).toFixed(1)} cm, to his shin ${(dShin * 100).toFixed(1)}`;
      ok = dThigh > -0.035 && dThigh < 0.035 && dShin > -0.02;
    } else if (k.on === "check") {
      msg = `shin to his lifted shin ${(dShin * 100).toFixed(1)} cm, to thigh ${(dThigh * 100).toFixed(1)}`;
      ok = dShin > -0.035 && dShin < 0.04 && dThigh > -0.02;
    } else if (k.on === "head") {
      msg = `shin to head ${(dHead * 100).toFixed(1)} cm (head ${f(hc)}, knee ${f(kn)}, ankle ${f(an)}, hipR ${f(bf.hipR)})`;
      ok = dHead > -0.04 && dHead < 0.03;
    } else if (k.on === "guard") {
      msg = `shin to guard ${(dGuard * 100).toFixed(1)} cm, to head ${(dHead * 100).toFixed(1)} (gloveL ${f(gloveC(bt, "L"))}, head ${f(hc)}, knee ${f(kn)}, ankle ${f(an)}, hipR ${f(bf.hipR)}, shL ${f(bt.shL)})`;
      ok = dGuard > -0.05 && dGuard < 0.04 && dHead > 0.0;
    } else {
      const m = Math.min(dThigh, dShin);
      msg = `finds nothing: nearest leg ${(m * 100).toFixed(1)} cm`;
      ok = m > 0.1;
    }
    // on the way there and back: never inside him
    let worst = 1e9, wt = 0, what = "";
    for (let x = a - 0.5; x < a + 0.5; x += 1 / 120) {
      const b1: any = bones(from.at(x, 1.7)), b2: any = bones(to.at(x, 0.3));
      const cands: [string, number][] = [
        ["thigh", segD(b1.kneeR, b1.ankleR, b2.hipL, b2.kneeL) - SHIN_R - THIGH_R],
        ["shin", segD(b1.kneeR, b1.ankleR, b2.kneeL, b2.ankleL) - 2 * SHIN_R],
        ["rear leg", Math.min(segD(b1.kneeR, b1.toeR, b2.hipR, b2.kneeR), segD(b1.kneeR, b1.toeR, b2.kneeR, b2.ankleR)) - SHIN_R - THIGH_R],
        ["torso", segD(b1.kneeR, b1.toeR, b2.hips, b2.chest) - SHIN_R - TORSO_R * 0.8],
        ["head", Math.min(ptD(headC(b2), b1.kneeR, b1.ankleR), ptD(headC(b2), b1.ankleR, b1.toeR)) - SHIN_R - HEAD_R],
        ["foot-thigh", segD(b1.ankleR, b1.toeR, b2.hipL, b2.kneeL) - 0.04 - THIGH_R],
      ];
      for (const [n, d] of cands) if (d < worst) { worst = d; wt = x - a; what = n; }
    }
    if (worst < -0.055) ok = false;
    if (!ok) bad++;
    if (!ok || verbose) console.log(`${ok ? "ok  " : "FAIL"} ${k.w.padEnd(2)} ${k.t.toFixed(2)}s kick ${k.on.padEnd(5)} ${msg}; ankle ${(reach * 100).toFixed(0)} cm from its aim; deepest ${(worst * 100).toFixed(1)} cm (${what}, ${wt.toFixed(2)}s)`);
  }
  // per world: the closest any glove comes to the other man's head and torso
  for (const id of Object.keys(T.T_).map((k) => k.slice(1)).concat(["A", "Z"]) as T.WorldId[]) {
    const S = T.sceneOf(id);
    if (!S || !S.p || !S.a) continue;
    const [t0, t1] = T.spans(id);
    let mh = 1e9, mt = 1e9, th = 0, tb = 0;
    for (let t = t0; t < t1; t += 1 / 60) {
      const a = S.W.at(t);
      const bp: any = bones(S.p.at(a, 0.3)), ba: any = bones(S.a.at(a, 1.7));
      for (const [x, y] of [[bp, ba], [ba, bp]] as const) for (const hd of ["L", "R"] as const) {
        const g = gloveC(x, hd);
        const dh = g.distanceTo(headC(y)) - GLOVE_LEN - HEAD_R;
        const dt = torsoD(y, g) - 0.07 * GS - TORSO_R;
        if (dh < mh) { mh = dh; th = t; }
        if (dt < mt) { mt = dt; tb = t; }
      }
    }
    const ok = mh > -0.055 && mt > -0.05;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${id.padEnd(2)} closest glove to a head ${(mh * 100).toFixed(1)} cm at ${th.toFixed(2)}s, to a torso ${(mt * 100).toFixed(1)} cm at ${tb.toFixed(2)}s`);
  }
  console.log(bad ? `${bad} FAIL` : "all pass");
  process.exit(bad ? 1 : 0);
})();
