"""SparrFiveReel sound: every sound synthesised, every hit on the frame it lands.

Two stems, mixed under the raw VO by ffmpeg (VO untouched, bed ducked by it):
  sfx.wav  punches (air + a body only when a blow lands), steps on canvas, whips at
           the cuts, the graphic cues (tracker, loop count, pins, wordmark, the touch)
  bed.wav  a low score that follows the script's own marks: steady pulse through the
           first four, the floor drops out on «والخامس», a heartbeat under the same
           people, the chord opens on «الحل», sparse again for the ending, and the
           tail returns to the opening pulse so the loop has no seam.
usage: python five_sfx.py cues.json sfx.wav bed.wav
"""
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
cues = json.load(open(sys.argv[1]))
END = cues["end"]
N = int(SR * END)
rng = np.random.default_rng(7)


def buf():
    return np.zeros((N, 2))


def put(out, sig, t, pan=0.0, gain=1.0):
    s = int(round(t * SR))
    if s >= N:
        return
    if s < 0:
        sig = sig[-s:]
        s = 0
    e = min(s + len(sig), N)
    a = (pan + 1) * np.pi / 4
    out[s:e, 0] += sig[: e - s] * np.cos(a) * gain
    out[s:e, 1] += sig[: e - s] * np.sin(a) * gain


def tt(d):
    return np.arange(int(SR * d)) / SR


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, min(hi, SR / 2 - 200)], btype="band", fs=SR, output="sos"), x)


def lowp(x, fc):
    return sosfilt(butter(2, fc, btype="low", fs=SR, output="sos"), x)


def hip(x, fc):
    return sosfilt(butter(2, fc, btype="high", fs=SR, output="sos"), x)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def bell(n, skew=1.0):
    x = np.linspace(0, 1, n)
    return np.sin(np.pi * x**skew) ** 2


def swept(d, f0, f1, q=1.6):
    n = int(SR * d)
    x = rng.standard_normal(n)
    y = np.zeros(n)
    blk = 480
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        y[i : i + blk] = band(x[i : i + blk], fc / q, fc * q)
    return norm(y)


def whoosh(d=0.15, f0=800, f1=2600):
    return swept(d, f0, f1, 1.7) * bell(int(SR * d), 1.15)


def thud(d=0.45, f0=110, f1=45, decay=11.0, click=0.4):
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t * 26)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay)
    n = int(SR * 0.006)
    c = np.zeros_like(t)
    c[:n] = lowp(rng.standard_normal(n), 1800) * np.linspace(1, 0, n)
    return norm(body + click * c)


def slap(d=0.09):
    """glove on a body: a short bright crack"""
    n = int(SR * d)
    x = band(rng.standard_normal(n), 900, 5200) * np.exp(-tt(d) * 70)
    return norm(x)


def step_snd():
    d = 0.08
    t = tt(d)
    body = np.sin(2 * np.pi * 92 * t) * np.exp(-t * 55)
    n = int(SR * 0.004)
    c = np.zeros_like(t)
    c[:n] = lowp(rng.standard_normal(n), 2600) * np.linspace(1, 0, n)
    return norm(body + 0.6 * c)


def tock(f0=1180.0, d=0.12):
    t = tt(d)
    s = (np.sin(2 * np.pi * f0 * t) + 0.45 * np.sin(2 * np.pi * f0 * 1.5 * t)) * np.exp(-t * 50)
    return norm(s)


def glint(freqs, d, decay, amps):
    t = tt(d)
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in zip(freqs, amps)) * np.exp(-t * decay)
    return s * np.minimum(1, t / 0.008)


def boom(d=2.4):
    """the drop into five: a sub hit with a long tail and a dark noise bloom"""
    t = tt(d)
    f = 34 + 60 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    nz = lowp(rng.standard_normal(len(t)), 600) * np.exp(-t * 3.2) * 0.35
    return norm(sub + nz)


def riser(d, f0=180, f1=1800):
    t = tt(d)
    x = swept(d, f0, f1, 1.3) * (t / d) ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(f0 * 0.5 * (f1 / f0) ** (t / d) * 0.25) / SR) * (t / d) ** 2 * 0.3
    return norm(x + tone)


def tapestop(d=0.5):
    """the timelapse stops: a pitch falling to nothing"""
    t = tt(d)
    f = 520 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - t / d)
    return norm(s + 0.3 * band(rng.standard_normal(len(t)), 200, 1200) * (1 - t / d) ** 2)


S = buf()

# ---------------------------------------------------------- punches & hits --
landed = {(round(p["t"], 2)) for p in []}
for p in cues["punches"]:
    who, t0, slow, power = p["who"], p["t"], p.get("slow", 1.0), p["power"]
    pan = -0.15 if who == "H" else 0.15
    d = 0.14 * min(slow, 1.6) if slow >= 1 else 0.08
    g = 0.22 * min(1.2, power)
    if who == "CL":
        # ten men, one second: the same swing stacked, slightly smeared, wide
        for k in range(6):
            put(S, whoosh(0.15, 700 + k * 60, 2300 + k * 90), t0 + 0.09 + k * 0.004, -0.8 + k * 0.32, 0.11)
        continue
    put(S, whoosh(d, 850, 2700), t0 + 0.08 * slow, pan, g)

for p in cues["pushes"]:
    # a push is the moment a blow lands on that man
    t0 = p["t"]
    m = p["mag"]
    put(S, slap(), t0 - 0.02, 0.0, 0.18 + m * 1.2)
    put(S, thud(0.45, 105, 44, 10, 0.4), t0 - 0.015, 0.0, 0.28 + m * 1.6)

for s in cues["steps"]:
    if s["t1"] < 0.3:
        continue
    put(S, step_snd(), s["t1"] - 0.015, -0.1 if s["who"] == "H" else 0.1, 0.09)

# ------------------------------------------------------------ the cuts ---
for t in cues["whips"]:
    put(S, whoosh(0.42, 380, 3600) * 0.9, t - 0.24, 0.0, 0.26)

# the drop into five: silence, then the floor goes
put(S, boom(), 25.16, 0.0, 0.9)
put(S, glint([196, 294, 392], 3.0, 1.1, [0.5, 0.3, 0.2]), 25.2, 0.0, 0.22)

# ------------------------------------------------------- graphic cues -----
# tracker boxes landing at the top (0.1 + i·0.07) and each mistake lighting up
for i in range(5):
    put(S, tock(900 + i * 110, 0.1), 0.14 + i * 0.07, -0.4 + i * 0.2, 0.16)
for t in (6.58, 11.3, 15.26, 19.62):
    put(S, thud(0.9, 96, 40, 5.5, 0.35), t + 0.02, 0, 0.42)
    put(S, glint([1568, 2349], 1.0, 3.5, [0.05, 0.03]), t + 0.03, 0.15, 0.6)
# the question mark on five, pulsing in from «وآخر واحد»
put(S, glint([587, 880, 1175], 1.6, 2.2, [0.3, 0.2, 0.12]), 3.4, 0.2, 0.28)
# the loop counter
for i, c in enumerate(cues["loops"]):
    put(S, tock(1250 + i * 160, 0.14), c + 0.38, 0.2, 0.24)
# the day counter rattling, then the tape stops on «وتستنى»
t = 19.75
while t < 22.0:
    put(S, tock(2200, 0.03), t, 0.3, 0.05)
    t += 0.08
put(S, tapestop(0.55), 22.0, 0, 0.3)
# the clones appearing, one by one
for i, c in enumerate(cues["clones"]):
    put(S, tock(600 + i * 45, 0.16), c + 0.05, -0.6 + i * 0.13, 0.15)
# the circle grows: a riser under «توسع دائرة»
put(S, riser(1.7, 160, 2200), 40.4, 0, 0.26)
put(S, glint([392, 587, 784, 1175], 3.2, 1.2, [0.32, 0.25, 0.18, 0.1]), 42.1, 0, 0.3)
# three years, struck out
put(S, whoosh(0.22, 1600, 5200), 50.0, 0.1, 0.22)
put(S, thud(0.3, 140, 70, 18, 0.5), 50.25, 0.1, 0.25)
# the name on «Sparr»
put(S, thud(1.2, 90, 36, 4.0, 0.5), 52.6, 0, 0.6)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), 52.62, 0, 0.5)
put(S, whoosh(0.3, 500, 2600), 52.33, 0, 0.18)
# the pins landing
for i, t in enumerate(cues["pins"]):
    put(S, glint([1318 + i * 98, 1975 + i * 140], 0.6, 6, [0.25, 0.12]), t + 0.02, -0.5 + i * 0.25, 0.4)
    put(S, thud(0.25, 150, 80, 22, 0.2), t, -0.5 + i * 0.25, 0.2)
# the line to the nearest one
put(S, whoosh(0.35, 900, 3000), 55.45, 0.2, 0.15)
# the touch of gloves
put(S, thud(0.6, 120, 50, 8, 0.6), cues["touch"] - 0.01, 0, 0.55)
put(S, slap(0.12), cues["touch"] - 0.01, 0, 0.3)
put(S, glint([523, 784, 1046], 2.2, 1.6, [0.3, 0.2, 0.12]), cues["touch"], 0, 0.28)

# ------------------------------------------------------------------ bed ---
B = buf()
t = tt(END)


def env(keys):
    xs = [k[0] for k in keys]
    ys = [k[1] for k in keys]
    return np.interp(t, xs, ys)


# drone: D, a fifth, an octave; the chord brightens on «الحل»
def tone(f, det=0.0):
    return np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 0.11 * t)) + 0.5 * np.sin(2 * np.pi * (f * 1.003 + det) * t)


drone = 0.5 * tone(73.42) + 0.3 * tone(110.0) + 0.18 * tone(146.83)
bright = 0.22 * tone(220.0) + 0.16 * tone(293.66) + 0.1 * tone(369.99)  # opens to D major-ish on «الحل»
drone_env = env([(0, 0.55), (25.1, 0.6), (25.18, 0.0), (26.9, 0.0), (27.6, 0.4), (39.8, 0.5), (40.6, 0.75), (57.1, 0.7), (57.3, 0.3), (59.5, 0.35), (60.4, 0.8), (61.7, 0.6), (END, 0.55)])
bright_env = env([(0, 0), (39.85, 0), (41.0, 0.8), (51.0, 0.9), (57.1, 0.6), (57.3, 0.0), (60.3, 0.0), (60.6, 0.7), (61.6, 0.4), (END - 0.3, 0.0), (END, 0)])
pad = lowp(drone * drone_env + bright * bright_env, 900)
B[:, 0] += pad * 0.5
B[:, 1] += pad * 0.5 * 0.97

# pulse: a soft sub thump at 100 bpm through the four mistakes and back in the tail
beat = 60 / 100
k = 0.0
while k < END:
    sect = (k < 25.1) or (40.6 <= k < 57.1) or (k >= 61.62)
    if sect:
        g = 0.32 if k < 25.1 else 0.36
        put(B, thud(0.32, 70, 42, 14, 0.05), k, 0, g)
        # off-beat tick, only once the reel is moving
        if 0.5 < k < 25.0 or 41.0 < k < 57.0:
            put(B, hip(slap(0.03), 4000) * 0.6, k + beat / 2, 0.25, 0.04)
    k += beat
# heartbeat under the same people
k = 27.2
while k < 39.8:
    put(B, thud(0.28, 62, 38, 16, 0.02), k, 0, 0.42)
    put(B, thud(0.24, 58, 36, 18, 0.02), k + 0.26, 0, 0.3)
    k += 1.0
# the ending: one hit per bar under «تتمرن أكثر», then the swell into «تواجه»
for k in (57.2, 58.4):
    put(B, thud(0.5, 66, 38, 8, 0.05), k, 0, 0.4)
put(B, riser(0.95, 120, 1400), 59.5, 0, 0.18)

for name, x in ((sys.argv[2], S), (sys.argv[3], B)):
    peak = np.max(np.abs(x))
    wavfile.write(name, SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
