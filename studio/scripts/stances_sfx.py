"""SparrStancesReel sound design: every sound synthesised, transient at sample 0.

The VO is a long, continuous read, so the sound stays UNDER it and out of its way:
air for punches, a soft low body for every landed blow and push, a canvas tick for
each planted foot, and a small set of graphic cues (chapter weight, the cell marks,
the pins). Nothing above -9 dBFS, nothing bright, nothing on the end of a word.

Cue times come from the same timeline the picture uses (scripts/dump_stances_cues.ts),
so a punch whooshes on the frame the arm leaves the guard and lands on the frame it arrives.
"""
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
TOTAL = 106.2
rng = np.random.default_rng(11)
out = np.zeros((int(SR * TOTAL) + SR, 2))
cues = json.load(open(sys.argv[1]))
dst = sys.argv[2]


def put(sig, t, pan=0.0, gain=1.0):
    s = int(round(t * SR))
    if s < 0 or s >= len(out):
        return
    n = len(sig)
    a = (pan + 1) * np.pi / 4
    end = min(s + n, len(out))
    m = end - s
    out[s:end, 0] += sig[:m] * np.cos(a) * gain
    out[s:end, 1] += sig[:m] * np.sin(a) * gain


def tt(d):
    return np.arange(int(SR * d)) / SR


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, min(hi, SR / 2 - 200)], btype="band", fs=SR, output="sos"), x)


def lowp(x, fc):
    return sosfilt(butter(2, fc, btype="low", fs=SR, output="sos"), x)


def bell(n, skew=1.0):
    x = np.linspace(0, 1, n)
    return np.sin(np.pi * x**skew) ** 2


def swept(d, f0, f1, q=1.5):
    n = int(SR * d)
    x = rng.standard_normal(n)
    y = np.zeros(n)
    blk = 480
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        y[i : i + blk] = band(x[i : i + blk], fc / q, fc * q)
    return y / (np.max(np.abs(y)) + 1e-9)


def whoosh(d=0.16, f0=900, f1=2600):
    return swept(d, f0, f1, 1.7) * bell(int(SR * d), 1.15)


def thud(d=0.5, f0=105, f1=46, decay=11.0, click=0.35):
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t * 26)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay)
    n = int(SR * 0.005)
    c = np.zeros_like(t)
    c[:n] = lowp(rng.standard_normal(n), 1600) * np.linspace(1, 0, n)
    body += click * c
    return body / np.max(np.abs(body))


def cloth(d=0.22):
    n = int(SR * d)
    x = band(rng.standard_normal(n), 300, 2400)
    return x / (np.max(np.abs(x)) + 1e-9) * np.exp(-tt(d) * 16)


def step_snd(h):
    d = 0.09
    t = tt(d)
    body = np.sin(2 * np.pi * 86 * t) * np.exp(-t * 48)
    n = int(SR * 0.004)
    c = np.zeros_like(t)
    c[:n] = lowp(rng.standard_normal(n), 2200) * np.linspace(1, 0, n)
    return (body + 0.5 * c) / 1.2


def tock(f0=1180.0, d=0.12):
    t = tt(d)
    s = (np.sin(2 * np.pi * f0 * t) + 0.45 * np.sin(2 * np.pi * f0 * 1.5 * t)) * np.exp(-t * 52)
    return s / np.max(np.abs(s))


def glint(freqs, d, decay, amps):
    t = tt(d)
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in zip(freqs, amps)) * np.exp(-t * decay)
    return s * np.minimum(1, t / 0.01)


def leather(d=0.4):
    """a bag hit: a short slap on top of a round low body"""
    t = tt(d)
    low = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 12)
    n = int(SR * 0.03)
    slap = np.zeros_like(t)
    slap[:n] = band(rng.standard_normal(n), 700, 3400) * np.exp(-np.linspace(0, 1, n) * 6)
    y = low + 0.55 * slap
    return y / np.max(np.abs(y))


# ---------------------------------------------------------- landed blows --
BAG_HITS = {"HB"}
H_LANDS = [23.35, 47.15, 53.7]  # his own punches that land on the opponent
for p in cues["punches"]:
    who, t0, slow, power = p["who"], p["t"], p.get("slow", 1.0), p["power"]
    pan = -0.12 if who.startswith("H") else 0.12
    tw = t0 + 0.09 * slow
    ti = t0 + 0.19 * slow
    put(whoosh(0.14 * slow if slow > 1 else 0.14), tw, pan, 0.2 * min(1.2, power))
    lands = who in BAG_HITS or not who.startswith("H") or any(abs(t0 - x) < 0.02 for x in H_LANDS)
    if who in BAG_HITS:
        put(leather(), ti, pan, 0.5 * min(1.15, power))
    elif lands:
        put(thud(0.42, 100, 44, 12, 0.45), ti, pan, 0.5 * min(1.3, power))
        put(cloth(0.12), ti, pan, 0.16)

# --------------------------------------------------------------- steps -----
for s in cues["steps"]:
    if s["t1"] < 0.5:
        continue
    put(step_snd(s["h"]), s["t1"] - 0.02, -0.1 if s["who"].startswith("H") else 0.1, 0.1 + 0.4 * min(0.25, s["h"]))

# -------------------------------------------------------------- pushes -----
for p in cues["pushes"]:
    g = min(0.75, 0.18 + p["mag"] * 1.4)
    put(thud(0.5, 85, 38, 8, 0.2), p["t"] + 0.03, -0.1, g)
    put(cloth(0.26), p["t"], 0.0, 0.22 * min(1, p["mag"] * 3))

# -------------------------------------------------------- graphic cues -----
def air(t, d=0.5, f0=500, f1=2200, g=0.3, pan=0.0):
    put(swept(d, f0, f1, 1.6) * bell(int(SR * d), 1.0), t, pan, g)


# chapter cards
for t in (12.99, 35.85, 57.38):
    air(t - 0.12, 0.5, 400, 1800, 0.28)
    put(thud(1.1, 98, 38, 4.4, 0.4), t + 0.05, 0, 0.55)
    put(glint([1568, 2349, 3136], 1.4, 2.8, [0.05, 0.03, 0.02]), t + 0.06, 0.15, 0.5)

# the three-stances beat: a tick per stance
for t in (10.5, 11.25, 11.95):
    put(tock(900), t + 0.55, 0, 0.3)

# width guides: a faint tick as each line locks
for t in (14.65, 37.5):
    put(tock(1500, 0.1), t, -0.2, 0.2)
    put(tock(1800, 0.1), t + 0.12, 0.2, 0.2)

# kinetic chain: a rising line over the slowed cross, resolved by the hit above
n = int(SR * 0.55)
tn = tt(0.55)
rise = (np.sin(2 * np.pi * (180 + 900 * (tn / 0.55) ** 2) * tn)) * (tn / 0.55) ** 1.5 * 0.5
put(rise * np.minimum(1, (0.55 - tn) / 0.05), 23.3, 0, 0.22)

# ropes: three soft low pulses as he closes the ring
for t in (25.6, 26.2, 26.8):
    put(thud(0.3, 72, 44, 16, 0.1), t, 0, 0.22)

# reticle on the standing target
put(tock(700, 0.2), 55.45, 0, 0.3)
put(tock(900, 0.2), 55.85, 0, 0.3)
put(tock(1200, 0.2), 56.25, 0, 0.3)

# arrows light as he moves any way: a tick on each
for t in (62.9, 63.7, 64.7, 65.5, 66.5, 67.3):
    put(tock(1320, 0.08), t + 0.05, 0, 0.18)

# the switch legend lights
for t in (78.75, 79.95, 81.2):
    put(tock(1500, 0.14), t, 0, 0.3)

# the never chips: tick on arrive, a short dry cross-out
for t in (85.0, 86.38, 87.72):
    put(tock(1100, 0.12), t, 0.15, 0.3)
    put(whoosh(0.1, 1800, 4200), t + 0.55, 0.1, 0.12)

# matrix cells
CELL_TIMES = [(95.7, 0), (98.35, 1), (98.65, 1), (98.95, 1), (97.6, 0), (99.2, 1), (99.45, 1), (99.7, 1), (99.35, 0)]
for t, ok in CELL_TIMES:
    if ok:
        put(tock(1560, 0.1), t, 0.1, 0.22)
    else:
        put(thud(0.22, 130, 70, 24, 0.2), t, 0.1, 0.34)

# pins: nearest first, each a little higher
for i, t in enumerate((100.95, 101.25, 101.55, 101.85, 102.15)):
    put(glint([1046 * 2 ** (i / 12 * 2)], 0.9, 4.2, [0.07]), t, -0.3 + 0.15 * i, 0.5)
    put(thud(0.4, 96, 52, 12, 0.2), t, 0, 0.22)

# scene dips: a breath of air at each cut
for t in (83.65, 89.92, 93.8, 95.97, 98.0, 100.3):
    air(t - 0.2, 0.4, 600, 1900, 0.2)

# end card: the paper rises, the mark lands
air(102.55, 0.8, 500, 1900, 0.3)
put(thud(1.6, 100, 36, 3.2, 0.4), 103.22, 0, 0.55)
put(glint([1568, 2349, 3136], 2.4, 2.0, [0.05, 0.03, 0.02]), 103.3, -0.1, 0.5)

peak = np.max(np.abs(out))
out = out[: int(SR * TOTAL)]
out = out / max(1.0, peak / 0.85)
wavfile.write(dst, SR, (out * 32767).astype(np.int16))
print("peak", round(float(peak), 3), "->", dst)
