import * as T from "../src/SparrWaitReel/timeline";

/** Fails (exit 1) if two men who share a scene ever overlap, or a man leaves the room. */
let bad = 0;
const casts: [string, T.Cast, number, number][] = [
  ["W0", T.W0, 0, 2.26], ["W1", T.W1, 2.26, 5.23], ["W2", T.W2, 5.23, 7.65], ["W3", T.W3, 7.65, 11.4],
  ["W4", T.W4, 11.4, 16.33], ["W5", T.W5, 16.33, 21.6], ["W6", T.W6, 21.6, 25.9], ["W7", T.W7, 25.9, 33.71],
  ["W10", T.W10, 41.18, 43.83], ["W11", T.W11, 43.83, 48],
];
for (const [n, c, t0, t1] of casts) {
  let worstX = 0, worstZ = 0, at = t0;
  for (let t = t0; t <= t1; t += 1 / 60) for (const w of T.WHO) {
    const o = c[w].at(t);
    for (const f of [o.footL, o.footR]) {
      if (Math.abs(f[0]) > worstX) { worstX = Math.abs(f[0]); at = t; }
      if (Math.abs(f[1]) > worstZ) { worstZ = Math.abs(f[1]); at = t; }
    }
  }
  const ok = worstX <= 4.6 && worstZ <= 3.2;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(4)} max |x| ${worstX.toFixed(2)} |z| ${worstZ.toFixed(2)} at ${at.toFixed(2)}s`);
}
for (const [n, a, b, t0, t1] of T.PAIRS) {
  let min = 1e9, at = t0;
  for (let t = t0; t <= t1; t += 1 / 60) {
    const p = a.at(t).pos, q = b.at(t).pos;
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < min) { min = d; at = t; }
  }
  const ok = min >= 0.85;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${n.padEnd(6)} min gap ${min.toFixed(2)} m at ${at.toFixed(2)}s`);
}
// where the gloves meet on each touch
process.exit(bad ? 1 : 0);
