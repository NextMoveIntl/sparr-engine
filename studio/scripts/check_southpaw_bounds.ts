import * as T from "../src/SparrSouthpawReel/timeline";

/** Fails (exit 1) if any fighter's foot leaves the canvas or two fighters overlap. */
let bad = 0;
for (const [n, a, t0, t1, lim] of T.BOUNDED) {
  let worst = 0;
  let at = t0;
  for (let t = t0; t <= t1; t += 1 / 60) {
    const o = a.at(t);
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
for (const [n, a, b, t0, t1, min0] of T.PAIRS) {
  let min = 1e9;
  let at = t0;
  for (let t = t0; t <= t1; t += 1 / 60) {
    const p = a.at(t).pos;
    const q = b.at(t).pos;
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < min) {
      min = d;
      at = t;
    }
  }
  const ok = min >= (min0 ?? 0.95);
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(5)} min gap ${min.toFixed(2)} m at ${at.toFixed(2)}s`);
}
process.exit(bad ? 1 : 0);
