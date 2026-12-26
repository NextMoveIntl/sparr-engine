import * as fs from "node:fs";
import * as T from "../src/SparrGuardReel/timeline";
/** every blow, pad move and beat of SparrGuardReel, in real seconds, for guard_sfx.py */
const inside = (id: T.Id, t: number) => { const [a, b] = T.spanOf(id); return t >= a && t < b; };
const blows = Object.entries(T.BLOWS).flatMap(([id, bs]) => bs!.filter((b) => inside(id as T.Id, b.t)).map((b) => ({ ...b, id })));
const lost = Object.entries(T.BLOWS).flatMap(([id, bs]) => bs!.filter((b) => !inside(id as T.Id, b.t)).map((b) => `${id}@${b.t}`));
if (lost.length) { console.error("a blow lands outside its own scene:", lost); process.exit(1); }
const out = { blows, hits: T.HITS, cuts: T.CUTS, K: T.K, off: T.PADS_OFF, on: T.PADS_ON, DB: T.DB, DC: T.DC, DE: T.DE, DF: T.DF, DS: T.DS, DH: T.DH, DL2: T.DL2, DM: T.DM, DN: T.DN, DR: T.DR, DU: T.DU, DW: T.DW, points: T.POINTS, end: T.END_SECONDS };
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(blows.length, "blows at the lens,", T.HITS.length, "in the ring, end", T.END_SECONDS);
