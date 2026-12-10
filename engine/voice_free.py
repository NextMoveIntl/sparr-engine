"""Free stand-in for engine/voice.mjs: Microsoft neural voice through edge-tts.

  python voice_free.py <script.txt> <outDir> [voice] [rate]

Writes vo_raw.mp3, vo48.wav, aligned.json ([[seconds, "word"], ...], one per script word) and vo.json,
the same files voice.mjs writes.
"""
import asyncio, json, re, subprocess, sys
from pathlib import Path

import edge_tts

script, out = Path(sys.argv[1]), Path(sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "ar-JO-TaimNeural"
rate = sys.argv[4] if len(sys.argv) > 4 else "+0%"

raw = script.read_text(encoding="utf-8")
paras = []
for para in re.split(r"\r?\n\s*\r?\n", raw):
    lines = [l.strip() for l in para.splitlines() if l.strip() and not l.strip().startswith("#")]
    if lines:
        paras.append(" ".join(lines))
text = "\n\n".join(paras)
words = text.split()

BARE = re.compile(r"[ً-ْـ.,،؛؟?!…:\"«»()\[\]\-–—*]")
bare = lambda w: BARE.sub("", w)


async def main():
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    marks = []
    with open(out / "vo_raw.mp3", "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                marks.append((ch["offset"] / 1e7, ch["text"]))
    return marks


out.mkdir(parents=True, exist_ok=True)
marks = asyncio.run(main())

# Map boundary marks onto script words in order. A mark may cover part of a word or several.
aligned, mi = [], 0
for w in words:
    b = bare(w)
    t = None
    acc = ""
    while mi < len(marks) and len(acc) < len(b):
        if t is None:
            t = marks[mi][0]
        acc += bare(marks[mi][1]).replace(" ", "")
        mi += 1
    if t is None:
        t = aligned[-1][0] + 0.2 if aligned else 0.0
    aligned.append([round(t, 2), w])

(out / "aligned.json").write_text(json.dumps(aligned, ensure_ascii=False), encoding="utf-8")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out / "vo_raw.mp3"), "-ar", "48000", "-ac", "1", str(out / "vo48.wav")], check=True)
secs = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out / "vo_raw.mp3")], capture_output=True, text=True).stdout.strip())
(out / "vo.json").write_text(json.dumps({"voice": voice + " (free Microsoft neural voice, trial stand-in for ElevenLabs)", "model": "edge-tts", "rate": rate, "characters": len(text), "seconds": round(secs, 2), "words": len(aligned), "marks": len(marks), "alignment": "edge-tts word boundaries"}, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{secs:.1f}s, {len(aligned)} words, {len(marks)} marks, used {mi}")
