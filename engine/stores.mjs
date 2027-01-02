#!/usr/bin/env node
// Which version of Sparr can a stranger install tonight? Read from the two public store pages.
//
//   node engine/stores.mjs      writes data/app/stores.json { checked, ios, android, live_since }
//
// `live_since` is the first day both stores carried engine/config.json game.min_version. A store that
// cannot be read keeps its last known version; a store that goes back to an older one shows it, and the
// game layer stops by itself (engine/game.mjs phaseOf).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { atLeast } from "./game.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "data/app/stores.json");

export const iosVersion = (json) => json?.results?.[0]?.version ?? null;
export const androidVersion = (html) => html.match(/\[\[\["(\d+\.\d+(?:\.\d+)?)"\]\]/)?.[1] ?? null;
export function merge(prev, seen, game, today) {
  const ios = seen.ios ?? prev.ios ?? null, android = seen.android ?? prev.android ?? null;
  const live = atLeast(ios, game.min_version) && atLeast(android, game.min_version);
  // A new min_version is a new launch.
  const kept = prev.min_version === game.min_version ? prev.live_since : null;
  return { ios, android, min_version: game.min_version, live_since: kept ?? (live ? today : null) };
}

async function main() {
  const game = JSON.parse(fs.readFileSync(path.join(ROOT, "engine/config.json"), "utf8")).game;
  const prev = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};
  const get = (url) => fetch(url, { signal: AbortSignal.timeout(15000), headers: { "User-Agent": "Mozilla/5.0" } }).then((r) => (r.ok ? r : Promise.reject(new Error(`${r.status}`))));
  const [ios, android] = await Promise.all([
    get(`https://itunes.apple.com/lookup?id=${game.ios_id}&country=jo&t=${Date.now()}`).then((r) => r.json()).then(iosVersion).catch(() => null),
    get(`https://play.google.com/store/apps/details?id=${game.android_id}&hl=en`).then((r) => r.text()).then(androidVersion).catch(() => null),
  ]);
  const now = new Date();
  const out = { checked: now.toISOString(), ...merge(prev, { ios, android }, game, new Date(now.getTime() + 3 * 36e5).toISOString().slice(0, 10)) };
  if (!ios || !android) out.unread = [!ios && "ios", !android && "android"].filter(Boolean);
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(out, null, 1) + "\n");
  console.log(JSON.stringify(out));
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main().catch((e) => { console.error(e.message); process.exit(1); });
