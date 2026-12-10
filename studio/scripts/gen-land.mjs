import fs from "fs"; import * as topo from "topojson-client"; import { geoContains } from "d3-geo";
const w = JSON.parse(fs.readFileSync("node_modules/world-atlas/land-50m.json","utf8"));
const land = topo.feature(w, w.objects.land);
const N = 110000, pts = []; const ga = Math.PI*(3-Math.sqrt(5));
for (let i=0;i<N;i++){ const y=1-(i/(N-1))*2; const r=Math.sqrt(1-y*y); const t=ga*i;
  const lat=Math.asin(y)*180/Math.PI; let lng=(Math.atan2(Math.sin(t)*r, Math.cos(t)*r))*180/Math.PI;
  if (geoContains(land,[lng,lat])) pts.push([+lat.toFixed(2),+lng.toFixed(2)]); }
fs.writeFileSync(process.argv[2], JSON.stringify(pts)); console.log(pts.length);
