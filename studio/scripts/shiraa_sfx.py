"""ShiraaFilm audio — one offline mix: VO + bed + synthesised SFX.

The VO is cut at its own silences and placed per src/ShiraaFilm/timeline.ts (read as
JSON). Cue times are written in the VO's clock through vo(), the same mapping the
picture uses, so a re-spacing of the segments moves picture and sound together.

Every effect is synthesised so its transient is at sample 0 (no library air to trim).
The bed (Mixkit "Curiosity", free licence) is ducked under the voice by an envelope
taken from the VO itself. Loudness is set afterwards by ffmpeg loudnorm (-14 LUFS,
-1 dBTP) — the YouTube/LinkedIn/presentation target.

usage: python -I scripts/shiraa_sfx.py   (from the repo root)
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, sosfiltfilt

ROOT = Path(__file__).resolve().parent.parent
A = ROOT / "public" / "shiraa-film" / "audio"
SR = 48000
rng = np.random.default_rng(11)

src = (ROOT / "src" / "ShiraaFilm" / "timeline.ts").read_text(encoding="utf8")
T = json.loads(re.search(r"=\s*(\{.*\})\s*;", src, re.S).group(1))
DUR = T["duration"]
SEGS = T["vo"]
N = int(SR * DUR)
out = np.zeros((N, 2))


def vo(t):
    """Same mapping as edl.ts: a cue inside a cut gap clamps to the next kept segment."""
    for s in SEGS:
        if t < s["a"]:
            return s["at"]
        if t < s["b"] + 0.001:
            return s["at"] + (t - s["a"])
    s = SEGS[-1]
    return s["at"] + (s["b"] - s["a"])


def decode(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def put(sig, at, gain=1.0, pan=0.0):
    """Mono or stereo `sig` at `at` seconds. pan scalar or array, -1 L .. +1 R."""
    s = int(round(at * SR))
    if s >= N:
        return
    if sig.ndim == 1:
        p = np.full(len(sig), pan) if np.isscalar(pan) else np.asarray(pan)
        ang = (p + 1) * np.pi / 4
        sig = np.stack([sig * np.cos(ang), sig * np.sin(ang)], axis=1) * np.sqrt(2)
    if s < 0:
        sig = sig[-s:]
        s = 0
    e = min(N, s + len(sig))
    out[s:e] += sig[: e - s] * gain


def tt(d):
    return np.arange(int(SR * d)) / SR


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, btype="low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, btype="high", fs=SR, output="sos"), x)


def bp_sweep(d, f0, f1, q=1.6):
    n = int(SR * d)
    x = rng.standard_normal(n)
    y = np.zeros(n)
    blk = 480
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        sos = butter(2, [fc / q, min(fc * q, SR / 2 - 200)], btype="band", fs=SR, output="sos")
        y[i : i + blk] = sosfilt(sos, x[i : i + blk])
    return y / (np.abs(y).max() + 1e-9)


def env(n, a, r):
    """attack a, release r (seconds), sin-shaped."""
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2
    if nr:
        e[-nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return e


# ---------------- palette ----------------
def thud(f0=110, f1=42, d=0.9, decay=6.5):
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t * 20)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay)
    click = lp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 180) * 0.6
    return (body + click) * env(len(t), 0, 0.08)


def tock(f=1150, d=0.12):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 55) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 80)
    return s * env(len(t), 0.0008, 0.02)


def ping(f=1320, d=2.4):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + 0.25 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 5)
    s = s * env(len(t), 0.004, 0.2)
    echo = np.zeros_like(s)
    k = int(0.32 * SR)
    echo[k:] = s[:-k] * 0.32
    return s + echo


def chime(freqs, d=2.8, decay=2.2):
    t = tt(d)
    s = sum(np.sin(2 * np.pi * fr * t) * np.exp(-t * decay * (1 + i * 0.35)) / (1 + i * 0.6) for i, fr in enumerate(freqs))
    return s * env(len(t), 0.003, 0.3)


def whoosh(d=0.55, f0=500, f1=4200, peak=0.6):
    n = int(SR * d)
    x = bp_sweep(d, f0, f1)
    e = np.sin(np.pi * np.clip(np.linspace(0, 1, n) / peak, 0, 1) ** 1.0 * 0.5) ** 2
    e = np.where(np.linspace(0, 1, n) < peak, e, np.cos(np.pi / 2 * (np.linspace(0, 1, n) - peak) / (1 - peak)) ** 2)
    return x * e


def riser(d):
    t = tt(d)
    x = bp_sweep(d, 180, 5200, q=2.2) * (t / d) ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(110 * (2 ** (t / d * 1.5))) / SR) * (t / d) ** 3 * 0.35
    return (x + tone) * env(len(t), 0, 0.02)


def shimmer(d=2.5):
    t = tt(d)
    fr = [1760, 2637, 3520, 4186]
    s = sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (2.5 + i)) for i, f in enumerate(fr))
    return s * env(len(t), 0.002, 0.3) * 0.5


def pluck(f, d=1.6):
    t = tt(d)
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 3.4)
    return lp(s, 3500) * env(len(t), 0.002, 0.2)


# ---------------- VO ----------------
voice = decode(A / "vo_raw.mp3")
vo_track = np.zeros((N, 2))
for s in SEGS:
    a, b = int(s["a"] * SR), int(min(s["b"], len(voice) / SR) * SR)
    seg = voice[a:b].copy()
    f = int(0.012 * SR)
    seg[:f] *= np.linspace(0, 1, f)[:, None]
    seg[-f:] *= np.linspace(1, 0, f)[:, None]
    st = int(s["at"] * SR)
    e = min(N, st + len(seg))
    vo_track[st:e] += seg[: e - st]

# ---------------- bed: offset so its 18.3s downbeat meets «شراع», then a bar-line jump to the outro ----------------
full = decode(A / "bed_curiosity.mp3")
O = T["bedOffset"]
J, TO = T["bedJump"]["at"], T["bedJump"]["to"]
xf = int(0.5 * SR)
head = full[int(O * SR) : int((O + J) * SR) + xf]
tail = full[int((TO) * SR) - 0 :]
bed = np.zeros((N, 2))
h = min(len(head), N)
bed[:h] = head[:h]
fade = np.linspace(0, 1, xf)[:, None]
js = int(J * SR)
bed[js : js + xf] = bed[js : js + xf] * np.cos(fade * np.pi / 2) + tail[:xf] * np.sin(fade * np.pi / 2)
rest = tail[xf : xf + max(0, N - js - xf)]
bed[js + xf : js + xf + len(rest)] = rest
lvl = np.abs(vo_track).mean(axis=1)
k = int(0.03 * SR)
lvl = np.convolve(lvl, np.ones(k) / k, mode="same")
speaking = (lvl > 0.01).astype(float)
sm = sosfiltfilt(butter(1, 1.6, fs=SR, output="sos"), speaking)
duck = 1 - 0.65 * np.clip(sm, 0, 1)  # -9 dB under the voice
bt = np.arange(N) / SR
bed_gain = 0.5 * duck * np.clip(bt / 0.8, 0, 1) * np.clip((DUR - bt) / 0.6, 0, 1)
out += bed * bed_gain[:, None]

REV = vo(11.9)

# ---------------- night: sea, drone, riser, the name ----------------
n = int(9.4 * SR)
sea = lp(rng.standard_normal(n), 700, 2) + 0.3 * hp(lp(rng.standard_normal(n), 3000), 1200)
t = np.arange(n) / SR
swell = 0.55 + 0.45 * np.sin(2 * np.pi * t / 5.3) ** 2
calm = np.interp(t, [0, 1.0, 5.3, 6.5, REV, 9.4], [0, 1, 1, 0.35, 0.8, 0])
sea = sea / np.abs(sea).max()
put(np.stack([sea * swell * calm, np.roll(sea, 900) * swell * calm], axis=1), 0, 0.16)
d = 7.4
t = tt(d)
drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 55.4 * t) + 0.3 * np.sin(2 * np.pi * 82.5 * t)) * np.interp(t, [0, 1.5, 6.0, 7.4], [0, 0.6, 1, 0])
put(lp(drone, 300), 0, 0.12)
put(riser(REV - 5.9), 5.9, 0.22)
put(thud(95, 38, 1.6, 4.0), REV, 0.75)
put(shimmer(3.0), REV, 0.16)
put(whoosh(0.7, 300, 3000, 0.7), REV - 0.62, 0.22, np.linspace(0.6, -0.6, int(0.7 * SR)))


def wipe_rl(at, gain=0.26, d=0.6):
    n = int(d * SR)
    put(whoosh(d, 450, 4000, 0.6), at - d * 0.35, gain, np.linspace(0.7, -0.7, n))


# ---------------- define / bearing ----------------
put(ping(1318), vo(13.2), 0.2)
wipe_rl(12.45)
put(tock(1000), vo(30.4), 0.2)
put(ping(1568), vo(31.28), 0.18, 0.2)
put(ping(1568), vo(31.28) + 1.0, 0.12, -0.2)
put(tock(1300), vo(33.4), 0.18)

# ---------------- companies (sail-cut) / universities ----------------
put(whoosh(0.5, 600, 5000, 0.85), 18.9 - 0.43, 0.3, np.linspace(0.8, -0.8, int(0.5 * SR)))
put(thud(120, 45, 0.9, 6), 18.9, 0.45)
for i in range(3):
    put(tock(1100, 0.1), vo(44.0) + i * 0.2, 0.15)
for i in range(3):
    for j in range(3):
        put(tock(1800, 0.06), vo(46.4) + (i * 5 + j * 3) / 30, 0.08)
put(whoosh(0.4, 400, 1500, 0.5), vo(46.8), 0.08)
wipe_rl(25.6)
for i in range(5):
    put(whoosh(0.35, 800, 2500, 0.5), vo(53.0) + i * 5 / 30, 0.05)
put(tock(900), vo(56.9), 0.2)

# ---------------- model: silent beat, one note per paying line ----------------
M = 33.6
put(whoosh(0.7, 250, 2200, 0.6), M - 0.2, 0.24)
put(thud(80, 40, 0.8, 7), M + 4 / 30, 0.3)
put(tock(1200), M + 16 / 30, 0.14)
for at, fr in zip([30, 42, 54], [392, 523.25, 587.33]):
    put(pluck(fr), M + at / 30, 0.22)
put(chime([784, 1176], 2.0, 2.5), M + 62 / 30, 0.1)

# ---------------- dawn ----------------
n = int(5.0 * SR)
sea2 = lp(rng.standard_normal(n), 900, 2)
sea2 /= np.abs(sea2).max()
put(sea2 * np.interp(np.arange(n) / SR, [0, 1, 4.0, 5.0], [0, 1, 1, 0]), 37.6, 0.08)
put(tock(880), vo(70.04), 0.22)
put(tock(988), vo(71.7), 0.22)
put(chime([523.25, 784, 1046.5], 3.2, 1.6), vo(73.1), 0.2)
put(riser(0.6), 42.5 - 0.6, 0.18)
put(whoosh(0.5, 200, 3000, 0.6), 42.5 - 0.25, 0.25)

# ---------------- punch / end ----------------
put(thud(100, 40, 1.2, 5), vo(75.47), 0.4)
put(whoosh(0.5, 250, 2200, 0.6), 47.6 - 0.1, 0.18)
put(thud(85, 36, 1.8, 3.2), 47.6 + 10 / 30, 0.35)
put(chime([392, 587.33, 784], 2.6, 1.6), 47.6 + 22 / 30, 0.14)

# ---------------- master ----------------
mix = out + vo_track * 1.0
mix = np.tanh(mix * 0.9) / 0.9
mix[-int(0.35 * SR) :] *= np.linspace(1, 0, int(0.35 * SR))[:, None]
raw = A / "mix_raw.wav"
wavfile.write(raw, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))

m = subprocess.run(
    ["ffmpeg", "-v", "info", "-hide_banner", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"],
    capture_output=True,
    text=True,
).stderr
st = json.loads(m[m.rindex("{") : m.rindex("}") + 1])
subprocess.run(
    [
        "ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
        f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={st['input_i']}:measured_TP={st['input_tp']}:measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}:linear=true",
        "-ar", str(SR), str(A / "mix.wav"),
    ],
    check=True,
)
raw.unlink()
print("mix.wav written; input", st["input_i"], "LUFS")
