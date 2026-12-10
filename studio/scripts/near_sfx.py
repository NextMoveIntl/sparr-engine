"""SparrNearReel sound: every sound synthesised, every hit on the frame it lands.

Two stems, mixed under the raw VO by ffmpeg (VO untouched, bed ducked by it):
  sfx.wav  the city igniting (one tiny ping per fighter as the wave reaches them), the three
           area rings and their numbers, the loop of the same three, the scan, the circle
           widening, the follow taps and arcs (each a semitone higher), the host tap, the pin,
           the push shockwaves and the banner, the joiners, the network crackle, the ten beams,
           the list, the like, the partner, the icon.
  bed.wav  a dark pad and a 96 bpm pulse; out for «نفس الشباب» (a heartbeat) and for «بدل ما
           تستنى» (a clock), back on the pin, brighter from «ومع الوقت».
Times mirror src/SparrNearReel/timeline.ts.
usage: python near_sfx.py sfx.wav bed.wav
"""
import json
import math
import re
import sys

import numpy as np
from scipy.io import wavfile

import _sfxlib as L

L.END = 66.8
L.N = int(L.SR * L.END)
from _sfxlib import SR, boom, buf, glint, hip, lowp, norm, put, revwhoosh, rng, slap, swept, thud, tink, tock, tt, whoosh  # noqa: E402

END = L.END
src = open("../src/SparrNearReel/dots.ts", encoding="utf8").read()
D = json.loads(re.search(r"const DOTS = (\{.*\});", src, re.S).group(1))
YOU = D["you"]
PTS = D["dots"]
NEAR = D["near"]
EDGES = D["edges"]
dist = [math.hypot(p[0] - YOU[0], p[1] - YOU[1]) for p in PTS]


def ding(step, base=1046.5):
    f = base * (2 ** (step / 12))
    return glint([f, f * 2, f * 3.01], 0.5, 9, [0.6, 0.25, 0.08])


def riser(d, f0=200, f1=2400):
    return norm(swept(d, f0, f1, 1.4) * (tt(d) / d) ** 1.6)


def sonar(f=880):
    return glint([f, f * 1.5, f * 2.01], 1.4, 3.0, [0.5, 0.2, 0.08])


def ease_io(u):
    return u * u * (3 - 2 * u)


S = buf()

# ------------------------------------------------------------- ignition --
put(S, boom(2.4), 0.02, 0, 0.55)
put(S, revwhoosh(0.5, 400, 3000), -0.2, 0, 0.0)
put(S, riser(2.6, 120, 1800), 0.05, 0, 0.12)
# the wave radius: 0.05 + 24 * ease(t/2.7)^1.5 (inOut cubic) — invert numerically per fighter
ts = np.linspace(0, 2.7, 2000)
u = ts / 2.7
cub = np.where(u < 0.5, 4 * u**3, 1 - (-2 * u + 2) ** 3 / 2)
R = 0.05 + 24 * cub**1.5
for i, d in enumerate(dist):
    k = np.searchsorted(R, d)
    if k < len(ts):
        put(S, tink(), float(ts[k]), (rng.random() - 0.5) * 1.4, 0.05 * max(0.25, 1 - d / 14))

# ----------------------------------------------------- the three areas --
for t_move, t_ring, t_num, step in ((3.0, 3.29, 4.17, 0), (5.8, 6.06, 7.05, -1), (8.05, 8.33, 9.2, -2)):
    put(S, whoosh(0.5, 300, 2600), t_move - 0.05, 0, 0.32)
    put(S, swept(0.55, 300, 3200, 1.3) * np.linspace(0.2, 1, int(SR * 0.55)) * np.linspace(1, 0, int(SR * 0.55)) ** 0.5, t_ring, 0, 0.09)
    for c in range(9):  # the count ticking up to the number
        put(S, tock(1500 + c * 40, 0.04), t_num - 0.1 + 0.55 * (c / 9) ** 0.6, 0, 0.07)
    put(S, thud(0.6, 120, 42, 8, 0.5), t_num, 0, 0.6)
    put(S, glint([523.25 * 2 ** (step / 12), 784 * 2 ** (step / 12), 1046.5 * 2 ** (step / 12)], 1.4, 3.5, [0.4, 0.25, 0.15]), t_num, 0, 0.38)

# ------------------------------------------------- around you, the same --
put(S, whoosh(0.6, 250, 2000), 10.75, 0, 0.3)
for i, d in enumerate(dist):
    if d < 2.6:
        put(S, tink(), 12.04 + d / 6, (rng.random() - 0.5), 0.07)
for k, t0 in enumerate((14.25, 14.35, 14.45)):
    put(S, slap(0.06), t0, (k - 1) * 0.5, 0.18)
lap = 14.0
while lap < 18.2:
    put(S, tock(980, 0.08), lap, 0, 0.12)
    lap += 0.7
for k in range(3):
    put(S, tock(760 - k * 60, 0.1), 16.94 + k * 0.12, (k - 1) * 0.4, 0.2)
put(S, thud(0.5, 70, 36, 9, 0.1), 18.22, 0, 0.35)

# ---------------------------------------------------- the scan, widen --
put(S, sonar(660), 19.09, 0, 0.35)
for i, d in enumerate(dist):
    if d < 3.6:
        put(S, tink(), 19.09 + d / 2.0, (rng.random() - 0.5) * 1.2, 0.05)
put(S, revwhoosh(0.8, 200, 2000), 20.45, 0, 0.3)
put(S, boom(1.8), 21.2, 0, 0.42)
put(S, whoosh(0.9, 200, 1500), 21.2, 0, 0.3)

# ----------------------------------------------------------- follow --
put(S, whoosh(0.4, 400, 2600), 24.15, 0, 0.3)
put(S, slap(0.04), 26.34, 0, 0.3)
put(S, glint([1318.5, 1975.5], 0.6, 7, [0.4, 0.2]), 26.36, 0, 0.35)
put(S, whoosh(0.4, 2600, 400), 26.95, 0, 0.22)
x = 27.5
for i in range(12):
    put(S, whoosh(0.18, 1200, 3600), x, (rng.random() - 0.5), 0.07)
    put(S, ding(i), x + 0.3, (rng.random() - 0.5) * 0.8, 0.22)
    x += 0.42 * 0.8**i
for k in range(3):
    put(S, tock(1250, 0.07), 29.14 + k * 0.25, (k - 1) * 0.5, 0.17)

# ---------------------------------------------------------- waiting --
k = 31.35
while k < 33.25:
    put(S, tock(2100, 0.03), k, 0, 0.12)
    k += 0.5
put(S, whoosh(0.4, 400, 2600), 33.25, 0, 0.3)
put(S, slap(0.04), 33.75, 0, 0.3)
put(S, whoosh(0.3, 600, 2400), 34.3, 0, 0.18)
put(S, whoosh(0.4, 2600, 400), 34.85, 0, 0.2)

# --------------------------------------------------- the pin, the push --
put(S, thud(0.6, 140, 50, 9, 0.6), 35.3, 0, 0.55)
for k in range(3):
    put(S, boom(1.2), 35.41 + k * 0.4, 0, 0.22 - k * 0.05)
    put(S, sonar(880 - k * 110), 35.41 + k * 0.4, 0, 0.26 - k * 0.06)
for i, d in enumerate(dist):
    if d < 3.2:
        put(S, tink(), 35.41 + d / 2.6, (rng.random() - 0.5) * 1.2, 0.045)
put(S, glint([1318.5, 1760.0], 0.35, 8, [0.5, 0.3]), 36.48, 0, 0.35)
put(S, glint([1760.0, 2349.3], 0.6, 6, [0.5, 0.3]), 36.64, 0, 0.35)
for k in range(4):
    land = 38.88 + k * 0.22 + 1.0
    put(S, whoosh(0.35, 800, 2400), land - 0.6, (k - 1.5) * 0.4, 0.08)
    put(S, ding(k * 2, 1318.5), land, (k - 1.5) * 0.3, 0.24)

# ------------------------------------------------------- the network --
put(S, riser(3.6, 150, 2600), 40.6, 0, 0.12)
for j in range(0, len(EDGES), 2):
    t0 = 40.54 + 0.25 + (j / len(EDGES)) ** 0.85 * 3.7
    put(S, glint([2000 + rng.random() * 3000], 0.05, 80, [1]), t0, (rng.random() - 0.5) * 1.6, 0.035)
put(S, thud(0.8, 90, 38, 6, 0.3), 44.4, 0, 0.45)
put(S, whoosh(0.7, 2400, 300), 44.65, 0, 0.18)
put(S, whoosh(0.7, 300, 2400), 46.55, 0, 0.3)

# ------------------------------------------------------------- beams --
for i in range(10):
    t0 = 47.16 + i * 0.26
    put(S, thud(0.5, 90 + i * 6, 40, 9, 0.2), t0, ((i % 3) - 1) * 0.5, 0.32)
    put(S, swept(0.35, 400, 2600, 1.4) * np.linspace(1, 0, int(SR * 0.35)) ** 2, t0, ((i % 3) - 1) * 0.5, 0.06)
for i in range(9):
    put(S, tink(), 50.22 + i * 0.12, ((i % 3) - 1) * 0.6, 0.08)

# ----------------------------------------------------- the post, like --
put(S, whoosh(0.5, 300, 2400), 53.35, 0, 0.32)
for k in range(7):
    put(S, tock(1800, 0.03), 54.35 + k * 0.12, 0, 0.08)
put(S, tock(1200, 0.08), 55.25, 0, 0.2)
put(S, thud(0.25, 300, 120, 18, 0.3), 55.98, 0, 0.4)
put(S, glint([1568, 2093, 3136], 0.9, 5, [0.4, 0.3, 0.15]), 55.99, 0, 0.42)
for k in range(10):
    put(S, tink(), 56.0 + rng.random() * 0.4, (rng.random() - 0.5) * 1.6, 0.09)
put(S, whoosh(0.5, 2400, 300), 56.35, 0, 0.28)
for k in range(14):
    put(S, tink(), 56.8 + rng.random() * 1.6, (rng.random() - 0.5) * 1.4, 0.08)

# ---------------------------------------------------------- the close --
put(S, whoosh(0.8, 250, 2000), 59.2, 0, 0.3)
for b in (61.45, 62.25):
    put(S, thud(0.28, 62, 38, 16, 0.02), b, 0, 0.4)
    put(S, thud(0.24, 58, 36, 18, 0.02), b + 0.26, 0, 0.3)
put(S, thud(0.7, 120, 44, 7, 0.4), 62.84, 0, 0.5)
put(S, glint([1046.5, 1318.5, 1568], 1.5, 3, [0.35, 0.25, 0.18]), 62.86, 0, 0.35)
put(S, whoosh(0.5, 300, 2400), 64.0, 0, 0.22)
put(S, thud(0.5, 130, 60, 10, 0.5), 64.45, 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.8, 2.2, [0.22, 0.14, 0.1]), 64.7, 0, 0.4)

# ------------------------------------------------------------------ bed ---
B = buf()
t = tt(END)


def env(keys):
    return np.interp(t, [k[0] for k in keys], [k[1] for k in keys])


def tone(f):
    return np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 0.11 * t)) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t)


drone = 0.5 * tone(55.0) + 0.3 * tone(82.41) + 0.18 * tone(110.0)
bright = 0.22 * tone(164.81) + 0.16 * tone(220.0) + 0.1 * tone(261.63)
drone_env = env([(0, 0), (0.3, 0.6), (13.6, 0.6), (13.7, 0.25), (16.6, 0.25), (16.7, 0.6), (31.1, 0.6), (31.2, 0.2), (35.1, 0.2), (35.2, 0.65), (64.2, 0.65), (65.5, 0.4), (END, 0)])
bright_env = env([(0, 0), (40.5, 0), (40.6, 0.5), (46.5, 0.5), (47.0, 0.65), (53.4, 0.65), (53.5, 0.4), (64.2, 0.5), (65.0, 0.7), (END, 0)])
pad = lowp(drone * drone_env + bright * bright_env, 900)
B[:, 0] += pad * 0.5
B[:, 1] += pad * 0.5 * 0.97

beat = 60 / 96
k = 0.62
while k < END - 2.4:
    on = (k < 13.6) or (16.69 <= k < 31.1) or (35.16 <= k < 64.2)
    if on:
        put(B, thud(0.3, 72, 42, 14, 0.05), k, 0, 0.3)
        if (3.0 < k < 13.4) or (24.3 < k < 31.0) or (40.5 < k < 64.0):
            put(B, hip(slap(0.03), 4000) * 0.6, k + beat / 2, 0.25, 0.045)
            put(B, hip(slap(0.02), 6000) * 0.4, k + beat / 4, -0.3, 0.02)
            put(B, hip(slap(0.02), 6000) * 0.4, k + 3 * beat / 4, 0.3, 0.02)
    k += beat
k = 13.9
while k < 16.5:  # a heartbeat under «نفس الشباب»
    put(B, thud(0.28, 62, 38, 16, 0.02), k, 0, 0.42)
    put(B, thud(0.24, 58, 36, 18, 0.02), k + 0.26, 0, 0.3)
    k += 0.9

for name, x in ((sys.argv[1], S), (sys.argv[2], B)):
    peak = np.max(np.abs(x))
    wavfile.write(name, SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
