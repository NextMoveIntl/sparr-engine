// Many stills from pages that stay open: the composition reads its frame from inputProps.frames, so
// the rig and textures load once per page. usage: node scripts/stills_list.mjs <Comp> <outDir> <frames...>
// env: GL=swangle SCALE=0.5 PAR=3
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";
const [id, outDir, ...rest] = process.argv.slice(2);
const frames = rest.map(Number);
fs.mkdirSync(outDir, { recursive: true });
const gl = process.env.GL || "angle";
const tmp = fs.mkdtempSync("/tmp/list-");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { frames };
const comp = await selectComposition({ serveUrl, id, inputProps, chromiumOptions: { gl } });
await renderFrames({
  serveUrl, inputProps, composition: { ...comp, durationInFrames: frames.length }, outputDir: tmp, imageFormat: "png", muted: true,
  concurrency: Math.min(frames.length, +(process.env.PAR || 3)), scale: +(process.env.SCALE || 1), chromiumOptions: { gl }, onStart: () => {}, onFrameUpdate: () => {}, onBrowserLog: (l) => { if (l.type === "error") console.log(l.text); },
});
fs.readdirSync(tmp).filter((f) => f.endsWith(".png")).sort((a, b) => +a.match(/(\d+)\.png/)[1] - +b.match(/(\d+)\.png/)[1]).forEach((f, i) => fs.copyFileSync(path.join(tmp, f), path.join(outDir, `f${String(frames[i]).padStart(4, "0")}.png`)));
fs.rmSync(tmp, { recursive: true });
fs.rmSync(serveUrl, { recursive: true, force: true });
console.log(frames.length, "stills");
