#!/usr/bin/env node
// engine/schedule.json from the command line.
//   node engine/schedule.mjs slot <workflow.yml> [ISO time]   the open slot's start (ISO), or nothing
//   node engine/schedule.mjs check                             schedule.json and the workflows' cron lines agree
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { times, openSlot } from "./slots.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const S = JSON.parse(fs.readFileSync(path.join(ROOT, "engine/schedule.json"), "utf8")).workflows;
const [cmd, wf, at] = process.argv.slice(2);

if (cmd === "slot") {
  const e = S[wf];
  if (!e) { console.error(`schedule: ${wf} is not in engine/schedule.json`); process.exit(2); }
  const s = openSlot(e, at ? Date.parse(at) : Date.now());
  if (s !== null) console.log(new Date(s).toISOString());
} else if (cmd === "check") {
  const key = (c) => times(c).map(([h, m]) => `${h}:${m}`).join(" ");
  let bad = 0;
  for (const [file, e] of Object.entries(S)) {
    const yml = fs.readFileSync(path.join(ROOT, ".github/workflows", file), "utf8");
    const crons = [...yml.matchAll(/-\s*cron:\s*["']([^"']+)["']/g)].map((m) => m[1]);
    if (key(crons) !== key(e.cron)) { bad++; console.log(`MISMATCH ${file}: workflow fires at ${key(crons) || "never"}; schedule.json says ${key(e.cron)}`); }
    if (!/^run-name:.*tick/m.test(yml)) { bad++; console.log(`MISSING ${file}: no run-name ending in "· tick", so the clock cannot see its runs`); }
    if (!/engine\/once\.sh/.test(yml)) { bad++; console.log(`MISSING ${file}: does not call engine/once.sh, so a second start in a slot would run`); }
  }
  console.log(bad ? `schedule: ${bad} problem(s)` : `schedule: ${Object.keys(S).length} workflows agree`);
  process.exit(bad ? 1 : 0);
} else {
  console.error("usage: schedule.mjs slot <workflow.yml> [ISO] | check"); process.exit(2);
}
