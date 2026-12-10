// Render a feed post from slides.json: one 1080×1350 JPEG per slide, named 01.jpg, 02.jpg ...
// usage (from studio/): node scripts/render_post.mjs <slides.json> <outDir>
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [slidesFile, outDir] = process.argv.slice(2);
const slides = JSON.parse(fs.readFileSync(slidesFile, "utf8"));
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const gl = process.env.GL || "angle";
for (let i = 0; i < slides.length; i++) {
  const inputProps = { slide: slides[i], index: i, total: slides.length };
  const composition = await selectComposition({ serveUrl, id: "SparrPost", inputProps });
  const output = path.join(outDir, `${String(i + 1).padStart(2, "0")}.jpg`);
  await renderStill({ serveUrl, composition, inputProps, output, imageFormat: "jpeg", jpegQuality: 92, chromiumOptions: { gl } });
  console.log("slide", output);
}
