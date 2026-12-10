import * as T from "../src/SparrHeavyReel/timeline";

/**
 * Fails (exit 1) if a fighter's foot leaves the floor he stands on (the ring's canvas inside the ropes
 * in F; the gym's mats short of the bag wall and the padded wall elsewhere) or two men overlap.
 * usage: npx esbuild scripts/check_heavy_bounds.ts --bundle --platform=node --format=cjs --outfile=build/check_heavy_bounds.cjs && node build/check_heavy_bounds.cjs
 */
let bad = 0;
for (const [n, a, t0, t1] of T.BOUNDED) {
  const ring = n.startsWith("F");
  let worst = -1e9;
  let at = t0;
  for (let t = t0; t <= t1; t += 1 / 60) {
    const o = a.at(t);
    for (const f of [o.footL, o.footR]) {
      // how far past the edge (m); negative = inside
      const m = ring ? Math.max(Math.abs(f[0]), Math.abs(f[1])) - 2.35 : Math.max(-3.9 - f[0], f[0] - 3.7, -2.3 - f[1], f[1] - 3.0);
      if (m > worst) {
        worst = m;
        at = t;
      }
    }
  }
  const ok = worst <= 0;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(5)} closest to the edge ${(-worst).toFixed(2)} m at ${at.toFixed(2)} (actor s)`);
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
  const ok = min >= min0;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(5)} min gap ${min.toFixed(2)} m at ${at.toFixed(2)} (actor s)`);
}
process.exit(bad ? 1 : 0);
