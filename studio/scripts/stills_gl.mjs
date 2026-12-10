// Bundle once, render many stills. `npx remotion still` re-bundles per frame.
// usage: node scripts/stills.mjs <CompositionId> <outDir> <frame> [frame ...]
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [id, outDir, ...frames] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id });
for (const f of frames.map(Number)) {
  const output = path.join(outDir, `${id}_${String(f).padStart(4, "0")}.png`);
  await renderStill({ serveUrl, composition, frame: f, output, chromiumOptions: { gl: process.env.GL || "angle" } });
  console.log("still", output);
}
