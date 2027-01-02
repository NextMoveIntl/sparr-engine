#!/usr/bin/env node
// «Sparr's shadow today»: the day's score to beat, as one Story frame (standards/SHADOW.md §6).
//
//   node engine/shadow_day.mjs plan <storiesToday>   decide; write work/<id>/tiles.json, brief.json, post.json, README.md
//
// sparr.world/vs/sparr plays Sparr's own shadow in the browser with no account. It is one round a day, the
// same punches and the same score for everybody, and it changes at 00:00 UTC (03:00 Amman). So the number
// is read from the live page minutes before the Story goes up, never kept. It writes id= to $GITHUB_OUTPUT,
// empty when nothing goes up: not its day, the game is not live, the day is full, or the page is not
// Sparr's own shadow any more.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { phaseOf } from "./game.mjs";

/** The score on the page, or null when it is somebody's own shadow: a person's score is never posted. */
export function houseScore(html) {
  if (!/\\?"shadow\\?":\{\\?"name\\?":\\?"\\?",/.test(html)) return null;
  const n = +(html.match(/\\?"score\\?":(\d+),\\?"seed\\?"/)?.[1] ?? 0);
  return n > 0 ? n : null;
}
/** Sets that are up or on their way today. Frames posted by hand arrive as a bare count: one set. */
export const setsToday = (up, waiting) => (up > 0 ? 1 : 0) + waiting;

async function main() {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
  const [cmd, up] = process.argv.slice(2);
  if (cmd !== "plan") { console.error("usage: shadow_day.mjs plan <storiesToday>"); process.exit(2); }
  const out = (o) => { console.log(JSON.stringify(o)); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(o).map(([k, v]) => `${k}=${v}`).join("\n") + "\n"); };
  const cfg = J(path.join(ROOT, "engine/config.json")), game = cfg.game, day = game?.daily_story;
  const sf = path.join(ROOT, "data/app/stores.json"), stores = fs.existsSync(sf) ? J(sf) : null;
  const amman = new Date(Date.now() + 3 * 36e5), today = amman.toISOString().slice(0, 10);
  if (!cfg.enabled || cfg.stories?.enabled === false || !day?.enabled) return out({ id: "", why: "off in config" });
  const phase = phaseOf(game, stores, today);
  if (phase === "off") return out({ id: "", why: `the game is not live on both stores (${stores?.ios ?? "?"}, ${stores?.android ?? "?"})` });
  if (!day.weekdays[phase].includes(amman.getUTCDay())) return out({ id: "", why: "not its day" });
  const Q = path.join(ROOT, "data/queue");
  const waiting = fs.existsSync(Q) ? fs.readdirSync(Q).filter((d) => d.startsWith(today) && d.includes("-story-") && (() => { try { const p = J(path.join(Q, d, "post.json")); return p.status === "ready" && !p.media_id; } catch { return false; } })()).length : 0;
  if (setsToday(+up || 0, waiting) >= (cfg.stories.max_sets_per_day ?? 2)) return out({ id: "", why: "the day has its Stories" });
  const res = await fetch("https://sparr.world/vs/sparr?lang=ar", { signal: AbortSignal.timeout(20000), headers: { "User-Agent": "Mozilla/5.0" } }).catch(() => null);
  const score = res?.ok ? houseScore(await res.text()) : null;
  if (!score) return out({ id: "", why: "the page did not give Sparr's own score" });

  // The line turns so the frame is never the same twice running (HARD_RULES §4b).
  const LINES = ["بتغلبه؟", "قدّيش بتجيب؟", "مين فيكم بعدّيه؟"];
  const line = LINES[Math.floor(Date.parse(today) / 864e5 / 2) % LINES.length];
  const id = `${today}-story-shadow-today`, dir = path.join(ROOT, "work", id);
  const W = (f, o) => fs.writeFileSync(path.join(dir, f), typeof o === "string" ? o : JSON.stringify(o, null, 1) + "\n");
  fs.mkdirSync(dir, { recursive: true });
  W("tiles.json", { format: "story", tiles: [{ layout: "score", photo: "theme/game/guard.jpg", title: "خيال Sparr اليوم", number: String(score), question: line, address: "sparr.world/vs/sparr", sub: "العبها بالمتصفح، بدون حساب", ask: "ردّ علينا بنتيجتك" }] });
  W("brief.json", { id, kind: "story", format: "shadow-score", job: "engage", game: game.name, game_ask: "play", score, read_at: new Date().toISOString(), source: "https://sparr.world/vs/sparr" });
  W("README.md", `# ${id}\n\nSparr's own shadow scored ${score} today, read from sparr.world/vs/sparr at ${new Date().toISOString()}. The page plays it with no account; the score changes at 03:00 Amman. Ask: the follower's own score, by reply.\n`);
  W("post.json", { id, kind: "story", images: ["s01.jpg"], status: "built", date: today, post_hour: amman.getUTCHours(), job: "engage", format: "shadow-score", game: game.name });
  return out({ id, why: `${score} to beat` });
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main().catch((e) => { console.error(e.message); process.exit(1); });
