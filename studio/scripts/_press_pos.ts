import * as T from "../src/SparrPressReel/timeline";
for (const t of [57.5, 59, 60.5, 62, 63.5, 65, 66.2, 66.8, 67.2, 68, 68.9]) {
  const f = T.WF.p.at(t);
  const h = T.WF.a.at(t);
  console.log(t.toFixed(1), "floyd", f.pos.map((x) => x.toFixed(2)).join(","), "hat", h.pos.map((x) => x.toFixed(2)).join(","), "footL", f.footL.map((x) => x.toFixed(2)).join(","), "footR", f.footR.map((x) => x.toFixed(2)).join(","));
}
