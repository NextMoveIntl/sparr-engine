#!/usr/bin/env node
// Technical check of a finished piece. Measures the file that will actually post.
//   node engine/qa.mjs <piece-dir>      exit 0 pass, 1 fail. Writes qa.json.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "engine/config.json"), "utf8"));
const dir = process.argv[2];
const P = (f) => path.join(dir, f);
const post = fs.existsSync(P("post.json")) ? JSON.parse(fs.readFileSync(P("post.json"), "utf8")) : null;
const fail = [], info = {};
const ff = (args) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 1 << 26 }).stderr;
const probe = (f, entries, stream) => JSON.parse(execFileSync("ffprobe", ["-v", "error", ...(stream ? ["-select_streams", stream] : []), "-show_entries", entries, "-of", "json", f]).toString());

if (!post) fail.push("post.json is missing");
else if (post.kind === "reel") {
  const f = P(post.video ?? "reel.mp4");
  if (!fs.existsSync(f)) fail.push("reel file is missing");
  else {
    const v = probe(f, "stream=codec_name,width,height,r_frame_rate,pix_fmt,duration", "v:0").streams[0];
    const a = probe(f, "stream=codec_name,sample_rate,channels,duration", "a:0").streams[0];
    const dur = +probe(f, "format=duration").format.duration;
    const mb = fs.statSync(f).size / 1e6;
    Object.assign(info, { seconds: +dur.toFixed(2), mb: +mb.toFixed(1), video: v, audio: a });
    if (v.width !== cfg.reel.width || v.height !== cfg.reel.height) fail.push(`size is ${v.width}x${v.height}, must be ${cfg.reel.width}x${cfg.reel.height}`);
    if (v.codec_name !== "h264") fail.push(`video codec ${v.codec_name}, must be h264`);
    if (v.pix_fmt !== "yuv420p" && v.pix_fmt !== "yuvj420p") fail.push(`pixel format ${v.pix_fmt}, must be yuv420p`);
    if (eval(v.r_frame_rate) !== cfg.reel.fps) fail.push(`frame rate ${v.r_frame_rate}, must be ${cfg.reel.fps}`);
    if (!a) fail.push("no audio stream"); else if (a.codec_name !== "aac") fail.push(`audio codec ${a.codec_name}, must be aac`);
    if (dur < cfg.reel.min_seconds || dur > cfg.reel.max_seconds) fail.push(`duration ${dur.toFixed(1)}s, must be ${cfg.reel.min_seconds} to ${cfg.reel.max_seconds}s`);
    if (mb > cfg.reel.max_mb) fail.push(`file is ${mb.toFixed(0)} MB, limit ${cfg.reel.max_mb}`);
    if (a && Math.abs(+a.duration - +v.duration) > 0.2) fail.push(`audio and video differ by ${Math.abs(a.duration - v.duration).toFixed(2)}s`);
    // Loudness.
    const lo = ff(["-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"]);
    const I = +(lo.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.match(/-?[\d.]+/)?.[0] ?? NaN);
    const peak = +(lo.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()?.match(/-?[\d.]+/)?.[0] ?? NaN);
    Object.assign(info, { lufs: I, peak_dbfs: peak });
    if (!(Math.abs(I - cfg.reel.loudness_lufs) <= 1)) fail.push(`loudness ${I} LUFS, must be ${cfg.reel.loudness_lufs} ±1`);
    if (!(peak <= -0.5)) fail.push(`true peak ${peak} dBFS, must be at or under -0.5 after encoding`);
    // Silence, black and frozen stretches.
    const sil = [...ff(["-i", f, "-af", "silencedetect=noise=-45dB:d=3", "-f", "null", "-"]).matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]).filter((t) => t < dur - 6);
    if (sil.length) fail.push(`silent for over 3s at ${sil.map((t) => t.toFixed(1)).join(", ")}s`);
    const vf = ff(["-i", f, "-vf", "blackdetect=d=0.2:pix_th=0.06,freezedetect=n=0.002:d=2", "-an", "-f", "null", "-"]);
    const black = [...vf.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
    const frozen = [...vf.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]).filter((t) => t < dur - 4);
    Object.assign(info, { black, frozen });
    if (black.some(([s]) => s < 0.1)) fail.push("frame 0 is black");
    if (black.some(([s, e]) => e - s > 1.2)) fail.push(`black for over 1.2s at ${black.filter(([s, e]) => e - s > 1.2).map(([s]) => s.toFixed(1)).join(", ")}s`);
    if (frozen.length) fail.push(`picture frozen for over 2s at ${frozen.map((t) => t.toFixed(1)).join(", ")}s`);
    // The voice in the file must still be the take: same length within a second of the last word.
    if (fs.existsSync(P("vo.json"))) { const vo = JSON.parse(fs.readFileSync(P("vo.json"), "utf8")); if (dur < vo.seconds) fail.push(`reel (${dur.toFixed(1)}s) is shorter than the voice-over (${vo.seconds}s)`); }
    // Stills of the first three seconds for the critic, from the real file.
    fs.mkdirSync(P("qa_stills"), { recursive: true });
    for (const t of [0, 0.5, 1.5, 2.9]) spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", f, "-frames:v", "1", "-vf", "scale=405:-1", P(`qa_stills/t${String(t).replace(".", "_")}.jpg`)]);
  }
  const cover = P(post.cover ?? "cover.jpg");
  if (!fs.existsSync(cover)) fail.push("cover is missing");
  else if (fs.statSync(cover).size > 8e6) fail.push("cover is over 8 MB");
} else {
  const imgs = post.images ?? [];
  if (post.kind === "carousel" && (imgs.length < 2 || imgs.length > 10)) fail.push(`${imgs.length} slides, a carousel is 2 to 10`);
  if (post.kind === "story" && (imgs.length < 1 || imgs.length > 4)) fail.push(`${imgs.length} story frames, a story set is 1 to 4`);
  for (const i of imgs) {
    if (!fs.existsSync(P(i))) { fail.push(`${i} is missing`); continue; }
    const s = probe(P(i), "stream=width,height", "v:0").streams[0];
    const H = post.kind === "story" ? 1920 : 1350;
    if (s.width !== 1080 || s.height !== H) fail.push(`${i} is ${s.width}x${s.height}, must be 1080x${H}`);
    if (!/\.jpe?g$/i.test(i)) fail.push(`${i} must be a JPEG`);
    if (fs.statSync(P(i)).size > 8e6) fail.push(`${i} is over 8 MB`);
  }
}
for (const need of post.kind === "story" ? ["brief.json", "README.md"] : ["caption.txt", "brief.json", "README.md"]) if (!fs.existsSync(P(need))) fail.push(`${need} is missing`);
const out = { piece: path.basename(dir), pass: fail.length === 0, fail, ...info };
fs.writeFileSync(P("qa.json"), JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify(out, null, 1));
process.exit(fail.length ? 1 : 0);
