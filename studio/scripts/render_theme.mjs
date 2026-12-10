// Render a theme piece («the city is the map») from tiles.json: one JPEG per tile.
//   feed tiles  1080×1350 -> 01.jpg, 02.jpg ...        story frames 1080×1920 -> s01.jpg, s02.jpg ...
// usage (from studio/): node scripts/render_theme.mjs <pieceDir>
// tiles.json: { "format": "feed" | "story", "tiles": [ Tile, ... ] }   (Tile: src/SparrTheme/index.tsx)
// A photo or screen path that is not under theme/ is read from the piece folder: it is copied into
// public/theme/_piece/ for the render and removed after, so a piece's photos never enter the repo's studio.
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const dir = path.resolve(process.argv[2] ?? "");
const spec = JSON.parse(fs.readFileSync(path.join(dir, "tiles.json"), "utf8"));
const format = spec.format === "story" ? "story" : "feed";
const tmp = path.resolve("public/theme/_piece");
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
const local = (p) => {
  if (!p || /^(https?:|data:)/.test(p) || p.startsWith("theme/") || p.startsWith("reel-") || p.startsWith("screens/")) return p;
  const from = path.join(dir, p);
  if (!fs.existsSync(from)) throw new Error(`tile file not found: ${p} (looked in ${dir})`);
  const name = p.replace(/[\\/]/g, "_");
  fs.copyFileSync(from, path.join(tmp, name));
  return `theme/_piece/${name}`;
};
const tiles = spec.tiles.map((t) => ({ ...t, ...(t.photo ? { photo: local(t.photo) } : {}), ...(t.screen ? { screen: local(t.screen) } : {}) }));
try {
  const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
  const gl = process.env.GL || "angle";
  const id = format === "story" ? "SparrThemeStory" : "SparrThemeFeed";
  const files = [];
  for (let i = 0; i < tiles.length; i++) {
    const inputProps = { tile: tiles[i], format, index: i, total: tiles.length };
    const composition = await selectComposition({ serveUrl, id, inputProps });
    const name = `${format === "story" ? "s" : ""}${String(i + 1).padStart(2, "0")}.jpg`;
    await renderStill({ serveUrl, composition, inputProps, output: path.join(dir, name), imageFormat: "jpeg", jpegQuality: 93, chromiumOptions: { gl } });
    files.push(name);
    console.log("tile", path.join(dir, name));
  }
  fs.writeFileSync(path.join(dir, "rendered.json"), JSON.stringify({ format, files }, null, 1) + "\n");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
