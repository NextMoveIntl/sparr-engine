#!/usr/bin/env node
// The score for an identity film (standards/DOCTRINE.md). Eleven Music, instrumental only, on the same
// ElevenLabs keys as the voice. Eleven Music is cleared for commercial use on paid plans; the free keys
// are never used for music (no commercial licence).
//
//   node engine/music.mjs compose <work/id> [seconds]   reads brief.music { prompt, seconds, drop_at }
//   node engine/music.mjs probe                          a 3 s call: does the paid key have music access?
//
// Writes <work/id>/music.mp3 and music.json. Fails soft: when no key can compose, it writes music.json
// with "music": false and exits 0, and the builder mixes the SFX bed alone (REEL_STANDARD §8).
//
// Keys: ELEVENLABS_API_KEYS (first line = the paid key), or the laptop's keys file, as engine/voice.mjs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const envp = path.join(ROOT, ".env");
if (fs.existsSync(envp)) for (const l of fs.readFileSync(envp, "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].trim(); }
const keyFile = process.env.EL_KEYS_FILE ?? path.resolve(HERE, "..", "..", "..", "sparr keys", "elevenlabs.txt");
const KEYS = (process.env.ELEVENLABS_API_KEYS ?? process.env.ELEVENLABS_API_KEY ?? (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, "utf8") : "")).split(/[\r\n,]+/).map((k) => k.trim()).filter(Boolean);
const PAID = KEYS[0];
const CFG = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "engine/config.json"), "utf8")).music ?? {}; } catch { return {}; } })();
const MAX_S = CFG.max_seconds ?? 60;
const MODEL = CFG.model ?? "music_v1";

// What every Sparr score is, whatever the film: no vocals, no lyrics, no sampled artist, Arab and
// modern without a cliché. The film's own prompt is added after it.
const HOUSE = "Instrumental only, no vocals, no choir words. Dark cinematic hybrid score for a fight film: low sub pulse, tight modern drums, a darbuka or frame-drum layer under the beat, a single sustained string or ney line, no festive or wedding sounds, no EDM build cliches.";

async function compose(prompt, seconds) {
  if (!PAID) return { ok: false, why: "no ElevenLabs key is set" };
  let res;
  try {
    res = await fetch(`https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": PAID, "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, music_length_ms: Math.round(seconds * 1000), model_id: MODEL, force_instrumental: true }),
      signal: AbortSignal.timeout(180000),
    });
  } catch (e) { return { ok: false, status: 0, why: `network: ${e.cause?.code ?? e.message}` }; }
  if (!res.ok) return { ok: false, status: res.status, why: (await res.text()).slice(0, 300) };
  return { ok: true, audio: Buffer.from(await res.arrayBuffer()) };
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === "probe") {
  const r = await compose(`${HOUSE} A three second sting.`, 3);
  console.log(r.ok ? `music: yes (${r.audio.length} bytes)` : `music: no (${r.status ?? ""} ${r.why})`);
  process.exit(r.ok ? 0 : 1);
} else if (cmd === "compose" && a) {
  const dir = path.resolve(a);
  const brief = JSON.parse(fs.readFileSync(path.join(dir, "brief.json"), "utf8"));
  const m = brief.music ?? {};
  const seconds = Math.min(MAX_S, +b || +m.seconds || 45);
  if (!m.prompt) { console.error("brief.music.prompt is missing"); process.exit(2); }
  const drop = m.drop_at ? ` The drop lands at exactly ${m.drop_at} seconds, after one bar of near silence.` : "";
  const r = await compose(`${HOUSE} ${m.prompt}${drop}`, seconds);
  const info = { music: r.ok, model: MODEL, seconds, prompt: m.prompt, drop_at: m.drop_at ?? null, status: r.status ?? 200, why: r.ok ? "" : r.why };
  if (r.ok) fs.writeFileSync(path.join(dir, "music.mp3"), r.audio);
  fs.writeFileSync(path.join(dir, "music.json"), JSON.stringify(info, null, 1) + "\n");
  console.log(r.ok ? `music.mp3 ${seconds}s` : `no music (${info.status}): the SFX bed carries it alone`);
} else {
  console.error("usage: music.mjs compose <work/id> [seconds] | probe");
  process.exit(2);
}
