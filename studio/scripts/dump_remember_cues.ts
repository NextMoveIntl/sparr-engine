import * as T from "../src/SparrRememberReel/timeline";
import * as fs from "node:fs";

/** every onset the sound is cut on, in real seconds, for scripts/remember_sfx.py */
const out = {
  K: T.K,
  SOUND: T.SOUND,
  cuts: T.CUTS.map(([t, id]) => ({ t, id })),
  impacts: T.IMPACT_CUTS,
  uiCuts: T.UI_CUTS,
  end: T.END_SECONDS,
};
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log("cues", out.cuts.length);
