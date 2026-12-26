import * as T from "../src/SparrGuardReel/timeline";
/** fails if a foot leaves the canvas or the two men of a full-figure world stand too close */
let bad = 0;
const men: [string, T.Pair, T.Id[]][] = [["D", T.D, ["D", "U"]], ["S", T.S, ["S"]], ["M", T.M, ["M", "M2", "M3", "M4"]]];
for (const [n, P, ids] of men) {
  let far = 0, near = 9;
  for (const id of ids) {
    const [a, b] = T.spanOf(id);
    for (let t = a; t < b; t += 1 / 60) {
      const p = P.p.at(t), q = P.a.at(t);
      for (const f of [p.footL, p.footR, q.footL, q.footR]) far = Math.max(far, Math.abs(f[0]), Math.abs(f[1]));
      near = Math.min(near, Math.hypot(p.pos[0] - q.pos[0], p.pos[1] - q.pos[1]));
    }
  }
  const ok = far < 2.6 && near > 0.95;
  if (!ok) bad++;
  console.log(ok ? "ok  " : "FAIL", n, "feet to", far.toFixed(2), "m, nearest", near.toFixed(2), "m");
}
if (T.WORDS !== 209) { bad++; console.log("FAIL words", T.WORDS); }
for (let i = 1; i < T.CUTS.length; i++) if (T.CUTS[i][0] - Math.max(0, T.CUTS[i - 1][0]) < 0.8) { bad++; console.log("FAIL short scene", T.CUTS[i - 1]); }
process.exit(bad ? 1 : 0);
