import * as T from "../src/SparrFeintReel/timeline";

/** Fails (exit 1) if any fighter's foot leaves the canvas or two fighters overlap. Actors are
 * read at ACTOR time (T.actT), across each world's real seconds. */
let bad = 0;
for (const [n, w, a, lim] of T.BOUNDED) {
  let worst = 0;
  let at = 0;
  for (let t = T.startOf(w); t <= T.endOf(w); t += 1 / 60) {
    const o = a.at(T.actT(w, t));
    for (const f of [o.footL, o.footR]) {
      const m = Math.max(Math.abs(f[0]), Math.abs(f[1]));
      if (m > worst) {
        worst = m;
        at = t;
      }
    }
  }
  const ok = worst <= lim;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(5)} max |foot| ${worst.toFixed(2)} m (limit ${lim}) at ${at.toFixed(2)}s`);
}
for (const [n, w, a, b, min0] of T.PAIRS) {
  let min = 1e9;
  let at = 0;
  for (let t = T.startOf(w); t <= T.endOf(w); t += 1 / 60) {
    const p = a.at(T.actT(w, t)).pos;
    const q = b.at(T.actT(w, t)).pos;
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < min) {
      min = d;
      at = t;
    }
  }
  const ok = min >= min0;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(5)} min gap ${min.toFixed(2)} m at ${at.toFixed(2)}s`);
}
console.log("cuts", T.CUTS.map(([t, w]) => `${w}:${t.toFixed(2)}`).join(" "), "| T land", T.DT.land.toFixed(2), "| KD", T.DF.kdLand.toFixed(2));
process.exit(bad ? 1 : 0);
