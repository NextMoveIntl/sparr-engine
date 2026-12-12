import * as T from "../src/SparrGuardReel/timeline";

/**
 * SparrGuardReel: fails (exit 1) if a fighter's foot leaves the floor he stands on (inside the ropes in the
 * ring; short of the walls and the bag wall in the gym) or two men come closer than 0.62 m centre to centre.
 * usage: npx esbuild scripts/check_guard_bounds.ts --bundle --platform=node --format=cjs --outfile=build/check_guard_bounds.cjs && node build/check_guard_bounds.cjs
 */
let bad = 0;
for (const [n, a, t0, t1, place] of T.BOUNDED) {
  let worst = -1e9;
  let at = t0;
  for (let t = t0; t <= t1; t += 1 / 60) {
    const o = a.at(t);
    for (const f of [o.footL, o.footR]) {
      const m = place === "ring" ? Math.max(Math.abs(f[0]), Math.abs(f[1])) - 2.35 : Math.max(-3.9 - f[0], f[0] - 3.7, -2.3 - f[1], f[1] - 3.0);
      if (m > worst) { worst = m; at = t; }
    }
  }
  const ok = worst <= 0;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(5)} closest to the edge ${(-worst).toFixed(2)} m at ${at.toFixed(2)}`);
}
for (const [n, a, b, t0, t1] of T.PAIRS) {
  let min = 1e9;
  let at = t0;
  for (let t = t0; t <= t1; t += 1 / 60) {
    const pa = a.at(t).pos;
    const pb = b.at(t).pos;
    const d = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
    if (d < min) { min = d; at = t; }
  }
  const ok = min >= 0.62;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(5)} closest pair ${min.toFixed(2)} m at ${at.toFixed(2)}`);
}
process.exit(bad ? 1 : 0);
