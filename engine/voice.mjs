#!/usr/bin/env node
// ElevenLabs voice-over with word timings. No dependencies.
//
//   node engine/voice.mjs voices [search]          list voices on the account (name, id, language)
//   node engine/voice.mjs models                   list text-to-speech models the key can use
//   node engine/voice.mjs quota                    characters left this month
//   node engine/voice.mjs say <script.txt> <outDir> [--take=N]
//
// say writes <outDir>/vo_raw.mp3, vo48.wav, aligned.json ([[seconds, "word"], ...] one per script
// word, same shape the hand-built reels use) and vo.json (voice, model, settings, characters, seconds).
// The voice is never processed: no denoise, no EQ, no speed change. Silence is not trimmed here.
//
// Pronunciation (2026-12-27). The script is not what is sent: engine/pronounce.mjs respells the words the
// voice gets wrong (standards/PRONUNCIATION.json) and the timings are mapped back onto the script's own
// words. Then engine/ear.py listens to the take. If the accent drifted it is made once more on another
// seed, within voice.max_takes_per_reel, and the better take is kept.
//
// Keys, in the order they are used (Musab, 2026-11-28: "we will use the paid one first, and if the
// credit ever ends, we do not stop making content, we use the other APIs"):
//   ELEVENLABS_API_KEYS   several keys, one per line or comma-separated; the first is the paid one
//   ELEVENLABS_API_KEY    a single key
//   EL_KEYS_FILE or ../../sparr keys/elevenlabs.txt   on this laptop only
// One take is voiced on ONE key from start to finish. A key that is out of credit, refused or not
// allowed to use the voice is skipped. If no key can make the take and voice.free_fallback is on, the
// free Microsoft voice (engine/voice_free.py) makes it, so a reel is never lost to a billing problem.
// vo.json records which path was used; it never records a key.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { toVoice, loadLexicon } from "./pronounce.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const envp = path.join(HERE, ".env");
if (fs.existsSync(envp)) for (const l of fs.readFileSync(envp, "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].trim(); }
const keyFile = process.env.EL_KEYS_FILE ?? path.resolve(HERE, "..", "..", "..", "sparr keys", "elevenlabs.txt");
const KEYS = (process.env.ELEVENLABS_API_KEYS ?? process.env.ELEVENLABS_API_KEY ?? (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, "utf8") : "")).split(/[\r\n,]+/).map((k) => k.trim()).filter(Boolean);
let KEY = KEYS[0];
const CFG = JSON.parse(fs.readFileSync(path.join(HERE, "config.json"), "utf8")).voice;
const API = "https://api.elevenlabs.io";
const LEX = loadLexicon();

async function el(p, init = {}) {
  const res = await fetch(API + p, { ...init, headers: { "xi-api-key": KEY, ...(init.headers ?? {}) } });
  if (!res.ok) {
    const text = (await res.text()).slice(0, 400);
    const e = new Error(`ElevenLabs ${res.status} ${p}: ${text}`);
    e.status = res.status; e.code = (text.match(/"status"\s*:\s*"([a-z_]+)"/) ?? [])[1] ?? "";
    throw e;
  }
  return res;
}

async function voices(search) {
  const r = await (await el(`/v2/voices?page_size=100${search ? `&search=${encodeURIComponent(search)}` : ""}`)).json();
  return r.voices ?? [];
}
async function models() {
  return (await (await el("/v1/models")).json()).filter((m) => m.can_do_text_to_speech);
}

async function resolveVoice() {
  if (process.env.ELEVENLABS_VOICE_ID) return { voice_id: process.env.ELEVENLABS_VOICE_ID, name: "(from env)" };
  if (CFG.voice_id) return { voice_id: CFG.voice_id, name: CFG.voice_name };
  let hits;
  try { hits = await voices(CFG.voice_name); }
  catch (e) { if (e.code === "missing_permissions") throw Object.assign(new Error(`this key cannot list voices (no "Voices: Read" permission) and no voice id is set. Set voice.voice_id in engine/config.json or the ELEVENLABS_VOICE_ID variable.`), { fatal: true }); throw e; }
  const v = hits.find((x) => x.name.toLowerCase().startsWith(CFG.voice_name.toLowerCase())) ?? hits[0];
  if (!v) throw new Error(`No voice matching "${CFG.voice_name}" on this ElevenLabs account. Add it to My Voices on elevenlabs.io, or set voice.voice_id in engine/config.json. Run: node engine/voice.mjs voices`);
  return v;
}
async function resolveModel() {
  if (CFG.model_id && CFG.model_id !== "auto") return CFG.model_id;
  let ids;
  try { ids = (await models()).map((m) => m.model_id); }
  catch (e) { if (e.code !== "missing_permissions") throw e; return null; } // cannot list: the take tries the preference list in order
  for (const want of CFG.model_preference) { const hit = ids.find((id) => id === want || id.startsWith(want)); if (hit) return hit; }
  throw new Error(`None of ${CFG.model_preference.join(", ")} is available. Models: ${ids.join(", ")}`);
}

// Spoken text only: stage directions in [brackets] are kept for models that read them, lines
// starting with # are notes and never sent.
// script.txt holds one sentence per line. Lines are joined with spaces so a line end is not read
// as a paragraph break; only a blank line stays a break.
const spoken = (raw) => raw.split(/\r?\n\s*\r?\n/).map((para) => para.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).join(" ")).filter(Boolean).join("\n\n");
const bare = (w) => w.replace(/[ً-ْـ/.,،؛؟?!…:"«»()\[\]\-–—*]/g, "");

function wordsFromAlignment(text, al) {
  // One onset per whitespace-separated word of the text as sent.
  const out = []; let i = 0;
  const ch = al.characters, st = al.character_start_times_seconds;
  while (i < ch.length) {
    while (i < ch.length && /\s/.test(ch[i])) i++;
    if (i >= ch.length) break;
    const t = st[i]; let w = "";
    while (i < ch.length && !/\s/.test(ch[i])) w += ch[i++];
    out.push([+t.toFixed(2), w]);
  }
  // Drop bracketed audio tags ([pause], [excited]) so the list matches the visible script.
  const clean = []; let inTag = false;
  for (const [t, w] of out) { if (w.startsWith("[")) inTag = true; if (!inTag && bare(w)) clean.push([t, w]); if (w.endsWith("]")) inTag = false; }
  return clean;
}

// A key that cannot make this take (no credit, not paid, refused, revoked): move to the next one.
const keyIsDone = (e) => [401, 402, 403, 429].includes(e.status) && e.code !== "missing_permissions" && e.code !== "voice_not_found";

async function say(scriptFile, outDir, take) {
  const text = spoken(fs.readFileSync(scriptFile, "utf8"));
  if (text.length > CFG.max_characters) throw new Error(`script is ${text.length} characters, the budget per take is ${CFG.max_characters}`);
  fs.mkdirSync(outDir, { recursive: true });
  const tried = [];
  for (let k = 0; k < KEYS.length; k++) {
    KEY = KEYS[k];
    try { await sayAndListen(text, outDir, take, k); return; }
    catch (e) {
      tried.push(`key ${k + 1}: ${e.message.slice(0, 180)}`);
      console.error(tried.at(-1));
      if (e.fatal || !(keyIsDone(e) || e.quota)) break; // a problem another key would not fix
    }
  }
  const fb = CFG.free_fallback;
  if (!fb?.enabled) throw new Error(`no ElevenLabs key could voice this take.\n${tried.join("\n")}`);
  console.error(`falling back to the free voice ${fb.voice}: ${KEYS.length ? "no ElevenLabs key could voice this take" : "no ElevenLabs key is set"}`);
  execFileSync(process.platform === "win32" ? "python" : "python3", [path.join(HERE, "voice_free.py"), scriptFile, outDir, fb.voice, fb.rate ?? "+0%"], { stdio: "inherit" });
  const vf = path.join(outDir, "vo.json"), info = JSON.parse(fs.readFileSync(vf, "utf8"));
  fs.writeFileSync(vf, JSON.stringify({ ...info, fallback: true, fallback_reason: tried }, null, 1) + "\n");
}

async function sayWithKey(text, outDir, take, keyIndex) {
  // The balance is read when the key allows it. A restricted key cannot; then the take itself is the test.
  let left = null;
  try { const sub = await (await el("/v1/user/subscription")).json(); left = sub.character_limit - sub.character_count; }
  catch (e) { if (e.code !== "missing_permissions") throw e; }
  if (left != null && left < text.length + CFG.reserve_characters) throw Object.assign(new Error(`${left} characters left, need ${text.length} plus a reserve of ${CFG.reserve_characters}`), { quota: true });
  const voice = await resolveVoice();
  const listed = await resolveModel();
  const candidates = listed ? [listed] : CFG.model_preference;
  let made, model;
  for (const m of candidates) {
    model = m;
    try { made = await take1(toVoice(text, LEX), voice, m, take); break; }
    catch (e) { if (m !== candidates.at(-1) && [400, 404, 422].includes(e.status)) { console.error(`model ${m} is not usable on this key (${e.status}), trying the next`); continue; } throw e; }
  }
  finishTake({ text, outDir, take, ...made, voice, model, left, keyIndex });
}

const TAKE_FILES = ["vo_raw.mp3", "vo_text.txt", "vo48.wav", "aligned.json", "aligned.txt", "vo.json"];
// null when the ear could not listen: the take is then used as it is.
function hear(outDir) {
  try { return JSON.parse(execFileSync(process.platform === "win32" ? "python" : "python3", [path.join(HERE, "ear.py"), outDir], { stdio: ["ignore", "pipe", "inherit"], timeout: 600000 }).toString()); }
  catch { return null; }
}
async function sayAndListen(text, outDir, take, k) {
  const vo = path.join(outDir, "vo.json"), first = take ?? 1;
  const file = (ear, takes) => fs.writeFileSync(vo, JSON.stringify({ ...JSON.parse(fs.readFileSync(vo, "utf8")), ear, takes_made: takes }, null, 1) + "\n");
  await sayWithKey(text, outDir, first, k);
  const one = hear(outDir);
  if (!one) { console.error("::warning::the accent of this take was not checked"); return file(null, 1); }
  console.log(`accent, take ${first}: ${JSON.stringify(one)}`);
  if (one.pass || (CFG.max_takes_per_reel ?? 1) < 2) return file(one, 1);
  const again = path.join(outDir, ".take2");
  try {
    fs.mkdirSync(again, { recursive: true });
    await sayWithKey(text, again, first + 1, k);
    const two = hear(again);
    console.log(`accent, take ${first + 1}: ${JSON.stringify(two)}`);
    const better = two && (two.share ?? 1) > (one.share ?? 1);
    if (better) for (const f of TAKE_FILES) fs.copyFileSync(path.join(again, f), path.join(outDir, f));
    file(better ? two : one, 2);
    if (!(better ? two : one).pass) console.error("::warning::both takes drifted; the better one is used");
  } catch (e) { console.error(`second take not made (${e.message.slice(0, 160)}); the first is used`); file(one, 1); }
  finally { fs.rmSync(again, { recursive: true, force: true }); }
}

async function take1(text, voice, model, take) {
  const body = { text, model_id: model, voice_settings: CFG.settings, ...(CFG.language_code && !/multilingual_v2/.test(model) ? { language_code: CFG.language_code } : {}), ...(take ? { seed: 1000 + take } : {}) };
  let audio, words, how = "with-timestamps";
  try {
    const r = await (await el(`/v1/text-to-speech/${voice.voice_id}/with-timestamps?output_format=${CFG.output_format}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();
    audio = Buffer.from(r.audio_base64, "base64");
    if (!r.alignment) throw new Error("no alignment returned");
    words = wordsFromAlignment(text, r.alignment);
  } catch (e) {
    if (e.status) throw e; // the service refused the take: there is nothing to align
    // Some models do not return timings. Make the audio plain, then align it against the script.
    console.error(`with-timestamps failed (${e.message.slice(0, 160)}), falling back to forced alignment`);
    how = "forced-alignment";
    if (!audio) audio = Buffer.from(await (await el(`/v1/text-to-speech/${voice.voice_id}?output_format=${CFG.output_format}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).arrayBuffer());
    const fd = new FormData();
    fd.append("file", new Blob([audio], { type: "audio/mpeg" }), "vo.mp3");
    fd.append("text", text.replace(/\[[^\]]*\]/g, " "));
    const fa = await (await el("/v1/forced-alignment", { method: "POST", body: fd })).json();
    words = (fa.words ?? []).filter((w) => bare(w.text)).map((w) => [+w.start.toFixed(2), w.text]);
  }
  return { audio, words, how };
}

function finishTake({ text, outDir, take, audio, words, how, voice, model, left, keyIndex }) {
  fs.writeFileSync(path.join(outDir, "vo_raw.mp3"), audio);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(outDir, "vo_raw.mp3"), "-ar", "48000", "-ac", "1", path.join(outDir, "vo48.wav")]);
  const seconds = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(outDir, "vo_raw.mp3")]).toString().trim();
  const scriptWords = text.replace(/\[[^\]]*\]/g, " ").split(/\s+/).filter((w) => bare(w));
  // The voice was sent respelled words; everything after this line reads the script's own.
  if (words.length === scriptWords.length) words = words.map(([t], i) => [t, scriptWords[i]]);
  fs.writeFileSync(path.join(outDir, "vo_text.txt"), toVoice(text, LEX) + "\n");
  fs.writeFileSync(path.join(outDir, "aligned.json"), JSON.stringify(words));
  fs.writeFileSync(path.join(outDir, "aligned.txt"), words.map(([t, w]) => `${t.toFixed(2)}\t${w}`).join("\n") + "\n");
  const info = { voice: voice.name, voice_id: voice.voice_id, model, settings: CFG.settings, alignment: how, characters: text.length, seconds, words: words.length, script_words: scriptWords.length, words_match: words.length === scriptWords.length, quota_left_after: left == null ? null : left - text.length, key_used: keyIndex + 1, keys_available: KEYS.length, fallback: false, take: take ?? 1 };
  fs.writeFileSync(path.join(outDir, "vo.json"), JSON.stringify(info, null, 1) + "\n");
  console.log(JSON.stringify(info));
  if (!info.words_match) { console.error(`WORD COUNT MISMATCH: ${words.length} timed vs ${scriptWords.length} in the script. Fix before building captions.`); process.exit(3); }
}

const [cmd, a, b, ...rest] = process.argv.slice(2);
if (!KEY && !(cmd === "say" && CFG.free_fallback?.enabled)) { console.error("no ElevenLabs key is set (ELEVENLABS_API_KEYS)"); process.exit(2); }
const take = +(rest.find((x) => x.startsWith("--take="))?.slice(7) ?? 0) || undefined;
const run = {
  voices: async () => { for (const v of await voices(a)) console.log(`${v.voice_id}  ${v.name}  [${v.category ?? ""}] ${v.labels?.language ?? ""} ${v.labels?.accent ?? ""}`); },
  models: async () => { for (const m of await models()) console.log(`${m.model_id}  ${m.name}  langs:${(m.languages ?? []).length}`); },
  quota: async () => {
    for (let k = 0; k < KEYS.length; k++) {
      KEY = KEYS[k];
      try { const s = await (await el("/v1/user/subscription")).json(); console.log(`key ${k + 1}: ${s.tier}, ${s.character_limit - s.character_count} of ${s.character_limit} characters left, resets ${new Date(s.next_character_count_reset_unix * 1000).toISOString().slice(0, 10)}`); }
      catch (e) { console.log(`key ${k + 1}: balance not readable (${e.code || e.status}).${e.code === "missing_permissions" ? ' The key has no "User: Read" permission; it can still voice a take.' : ""}`); }
    }
  },
  say: () => say(a, b, take),
}[cmd];
if (!run) { console.error("usage: voice.mjs voices [search] | models | quota | say <script.txt> <outDir> [--take=N]"); process.exit(2); }
run().catch((e) => { console.error(e.message); process.exit(1); });
