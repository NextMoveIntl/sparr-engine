// Print a composition's durationInFrames (last line of output). usage: node scripts/frames.mjs <CompositionId>
// 2026-12-09: on the laptop runner, under load, the headless browser took over the default 30 s to start
// and a reel the critic had passed was thrown away. The timeout is 2 min and the read is tried 3 times.
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { selectComposition } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
let last;
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    const c = await selectComposition({
      serveUrl,
      id: process.argv[2],
      timeoutInMilliseconds: 120000,
      chromiumOptions: { gl: process.env.GL || "swangle" },
    });
    console.log(c.durationInFrames);
    process.exit(0);
  } catch (e) {
    last = e;
    console.error(`frame count attempt ${attempt} failed: ${e?.message?.split("\n")[0]}`);
    await new Promise((r) => setTimeout(r, 10000));
  }
}
console.error(last);
process.exit(1);
