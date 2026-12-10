"""SparrCompeteReel sound: every sound synthesised, every hit on the frame it lands.

Two stems, mixed under the raw VO by ffmpeg (VO untouched, bed ducked by it):
  sfx.wav  the 100 landing, the race climbing, the overtake, the phone, points dinging into
           the HUD (each one a step higher), the QR lock and the check-in chime, photos
           landing, the glass ceiling breaking, the story board, the reset, the prize, the send
  bed.wav  a 110 bpm pulse; the floor drops out on «انتبه» (a heartbeat under the rule),
           comes back when the glass breaks, goes silent on «والجائزة؟», full from the prize.
Times mirror src/SparrCompeteReel/timeline.ts.
usage: python compete_sfx.py sfx.wav bed.wav
"""
import sys

import numpy as np
from scipy.io import wavfile

from _sfxlib import (
    END,
    SR,
    beep,
    bell,
    boom,
    buf,
    glint,
    hip,
    lowp,
    norm,
    put,
    revwhoosh,
    rng,
    shatter,
    slap,
    swept,
    thud,
    tink,
    tock,
    tt,
    whoosh,
)

G = 9.8 * 1.6


def ding(step):
    """a point landing in the HUD: bright, short, a little higher every time"""
    f = 1318.5 * (2 ** (step / 12))
    return glint([f, f * 2, f * 3.01], 0.5, 9, [0.6, 0.25, 0.08])


def riser(d, f0=200, f1=2400):
    return norm(swept(d, f0, f1, 1.4) * (tt(d) / d) ** 1.6)


def chime():
    """the check-in: a major third, soft attack"""
    return glint([1046.5, 1318.5, 1568.0], 1.2, 3.4, [0.5, 0.4, 0.3])


def drop_y_land(t0, y0, y1):
    return t0 + ((2 * (y0 - y1)) / G) ** 0.5


S = buf()

# ------------------------------------------------------------- the hook ---
HIT = 0.1
wh = revwhoosh(0.6, 250, 3400)
put(S, wh, END - 0.5, 0, 0.45)
put(S, wh, -0.5, 0, 0.45)
put(S, thud(0.8, 120, 40, 6, 0.8), HIT, 0, 1.0)
put(S, boom(1.8), HIT, 0, 0.45)
put(S, slap(0.1), HIT, 0, 0.35)
put(S, glint([1568, 2093, 3136], 1.6, 2.6, [0.25, 0.16, 0.08]), HIT + 0.02, 0, 0.3)
for k in range(2):  # small bounces (e = 0.22)
    put(S, thud(0.2, 140, 80, 22, 0.3), HIT + 0.12 + k * 0.05, 0, 0.2 * (0.35**k))
# the race: the 100 rises, five pillars climb
put(S, riser(1.2, 300, 2600), 1.25, 0, 0.18)
for i, t0 in enumerate((1.42, 1.5, 1.56, 1.62, 1.7)):
    put(S, revwhoosh(1.4, 180 + i * 40, 1400 + i * 200), t0, -0.6 + i * 0.3, 0.09)
for k in range(10):
    put(S, tock(700 + k * 70, 0.06), 1.6 + k * 0.28, rng.random() - 0.5, 0.07)
put(S, tock(1250, 0.1), 3.1, 0, 0.2)  # الأردن
for i in range(14):  # fourteen days light up
    put(S, tock(900 + i * 55, 0.05), 3.61 + i * 0.045, -0.7 + i * 0.1, 0.11)
put(S, thud(0.3, 140, 70, 14, 0.3), 4.33, 0, 0.25)  # 14 يوم chip
# the question
put(S, thud(0.9, 80, 36, 5, 0.2), 5.07, 0, 0.45)
put(S, slap(0.06), 6.18, 0, 0.18)
put(S, glint([523, 784], 1.0, 3.5, [0.2, 0.12]), 6.2, 0, 0.3)  # إنت, a light on you
# the overtake
put(S, riser(0.55, 300, 3000), 7.42, -0.3, 0.3)
put(S, thud(0.6, 110, 40, 7, 0.5), 7.9, -0.2, 0.7)
put(S, glint([392, 466], 1.4, 2.4, [0.22, 0.14]), 7.95, 0, 0.3)  # minor: you just lost it
put(S, whoosh(0.5, 600, 2600), 8.05, 0.4, 0.14)  # the 100 slides over

# ------------------------------------------------------------- the phone --
put(S, whoosh(0.42, 380, 3800), 8.93 - 0.24, 0, 0.32)
put(S, revwhoosh(0.5, 200, 1800), 9.2, 0, 0.25)
put(S, thud(0.4, 140, 70, 14, 0.3), 9.95, 0, 0.3)
put(S, glint([2093, 3136], 0.6, 6, [0.12, 0.06]), 10.86, 0.3, 0.35)  # «Sparr»
for t0 in (11.5, 11.75, 12.02, 19.75, 19.95, 20.25, 20.45, 20.62):  # people join
    put(S, whoosh(0.3, 900, 3000), t0 - 0.35, rng.random() - 0.5, 0.08)
    put(S, tock(1500, 0.08), t0, rng.random() - 0.5, 0.2)
# points into the HUD, each a step up
GAINS = [13.0, 13.26, 13.42, 13.58, 17.86, 20.32, 20.58, 21.98]
for k, g in enumerate(GAINS):
    put(S, whoosh(0.28, 1200, 4200), g + 0.12, 0, 0.07)
    put(S, ding(k), g + 0.42, 0, 0.38)
# the spin into the scanner
put(S, whoosh(0.6, 400, 3000), 14.21, -0.3, 0.25)
put(S, whoosh(0.5, 3000, 600), 14.5, 0.3, 0.18)
# scanning: a low hum and a sweep, the lock, the check-in
t = tt(1.3)
hum = np.sin(2 * np.pi * 120 * t) * 0.3 + np.sin(2 * np.pi * 240 * t) * 0.1
put(S, hum * bell(len(t), 0.6) * 0.5, 15.46, 0, 0.12)
for k in range(3):
    put(S, whoosh(0.5, 900, 2400) * 0.5, 15.46 + k * 0.55, 0, 0.06)
put(S, beep(2200, 0.06), 16.75, 0, 0.12)
put(S, beep(2900, 0.08), 16.83, 0, 0.12)
put(S, slap(0.05), 16.75, 0, 0.12)
put(S, chime(), 16.95, 0, 0.42)
# photos landing (from 2.6, e = 0.18)
for i, (t0, y1) in enumerate(((21.18, 0.012), (21.4, 0.016), (21.6, 0.02), (21.78, 0.024), (21.95, 0.028), (22.12, 0.032))):
    tl = drop_y_land(t0, 2.6, y1)
    put(S, whoosh(0.3, 1400, 600) * 0.6, tl - 0.3, rng.random() - 0.5, 0.06)
    put(S, slap(0.05), tl, rng.random() * 0.8 - 0.4, 0.22)
    put(S, thud(0.15, 220, 140, 30, 0.2), tl, 0, 0.1)

# ------------------------------------------------------- back on the board -
put(S, whoosh(0.42, 380, 3800), 22.83 - 0.24, 0, 0.32)
put(S, riser(0.65, 250, 2600), 23.0, 0, 0.3)
put(S, thud(0.7, 120, 42, 6, 0.6), 23.66, 0, 0.75)
put(S, glint([1046.5, 1318.5, 1568, 2093], 2.2, 2.0, [0.3, 0.25, 0.2, 0.1]), 23.68, 0, 0.42)

# -------------------------------------------------------------- the rule --
put(S, boom(2.6), 24.62, 0, 0.9)
put(S, glint([196, 233], 2.6, 1.2, [0.4, 0.25]), 24.66, 0, 0.22)
put(S, riser(0.8, 150, 900), 25.82, -0.4, 0.2)  # host-only climbs…
put(S, thud(0.5, 90, 45, 9, 0.2), 26.55, -0.4, 0.35)  # …and stalls
put(S, tock(330, 0.14), 27.0, -0.4, 0.3)  # ✕
put(S, riser(0.8, 150, 900), 27.86, 0, 0.2)
put(S, thud(0.5, 90, 45, 9, 0.2), 28.55, 0, 0.35)
put(S, tock(330, 0.14), 28.9, 0, 0.3)
put(S, riser(0.67, 200, 4200), 29.37, 0.4, 0.38)  # both ways: through the glass
put(S, shatter(1.8), 30.04, 0.3, 0.85)
put(S, thud(0.8, 110, 38, 6, 0.6), 30.04, 0.3, 0.6)
put(S, boom(1.4), 30.05, 0, 0.35)
for _ in range(30):
    put(S, tink(), 30.4 + rng.random() * 0.9, rng.random() * 1.6 - 0.8, 0.04 + 0.07 * rng.random())
put(S, glint([784, 1175], 1.0, 3, [0.25, 0.12]), 30.3, 0.4, 0.35)  # ✓

# ------------------------------------------------------------- the story --
put(S, whoosh(0.42, 380, 3800), 31.33 - 0.24, 0, 0.3)
put(S, whoosh(0.7, 500, 2000), 31.4, 0.6, 0.18)  # the card slides in
for i in range(5):
    put(S, tock(1000 + i * 90, 0.07), 33.0 + i * 0.1, 0, 0.14)
put(S, tock(1350, 0.1), 34.82, 0, 0.18)
for k in range(7):  # counting the gap
    put(S, tock(1800 + k * 60, 0.04), 36.12 + k * 0.11, -0.4, 0.1)
put(S, glint([1568, 2349], 1.4, 2.6, [0.25, 0.15]), 37.9, 0, 0.35)

# ------------------------------------------- the reset, tomorrow, the prize -
put(S, whoosh(0.42, 380, 3800), 38.79 - 0.24, 0, 0.3)
put(S, revwhoosh(0.4, 600, 3000), 38.85, 0, 0.18)  # the 100 leaves
put(S, whoosh(0.5, 2400, 300), 39.25, 0, 0.25)  # everyone back to zero
put(S, thud(0.6, 100, 38, 7, 0.4), 39.62, 0, 0.6)
put(S, slap(0.07), 39.82, 0, 0.25)  # the calendar flips
put(S, tock(1250, 0.1), 39.94, 0, 0.22)
put(S, riser(0.95, 120, 3200), 40.8, 0, 0.32)  # «والجائزة؟»
tf = (2 * 3.2 / G) ** 0.5
put(S, thud(1.0, 120, 34, 4.5, 0.9), 41.74, 0, 1.0)
put(S, boom(2.2), 41.74, 0, 0.6)
put(S, slap(0.12), 41.74, 0, 0.35)
put(S, glint([1568, 2093, 3136], 2.0, 2.0, [0.3, 0.2, 0.1]), 41.76, 0, 0.4)

# ------------------------------------------------------------- the send --
put(S, tock(1700, 0.06), 43.0, 0, 0.25)  # tap
for i in range(4):
    put(S, whoosh(0.55, 500, 3200), 43.4 + i * 0.12, -0.6 + i * 0.4, 0.13)
    put(S, ding(4 + i), 44.1 + i * 0.12, -0.6 + i * 0.4, 0.22)
for i, t0 in enumerate((45.2, 45.3, 45.45, 45.6, 45.75)):  # rivals rise
    put(S, revwhoosh(0.5, 200, 1600), t0 - 0.2, -0.6 + i * 0.3, 0.1)
    put(S, tock(800 + i * 120, 0.08), t0 + 0.25, -0.6 + i * 0.3, 0.14)

# ------------------------------------------------------------- the close --
put(S, whoosh(0.4, 300, 2600), 46.4, 0, 0.2)
put(S, thud(0.5, 130, 60, 10, 0.5), 46.82, 0, 0.5)  # the icon lands (spring)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.22, 0.14, 0.1]), 46.95, 0, 0.4)
for k in range(4):
    put(S, tock(1500, 0.05), 47.7 + k * 0.35, 0, 0.1)
put(S, thud(1.0, 90, 36, 4, 0.4), 48.95, 0, 0.45)

# ------------------------------------------------------------------ bed ---
B = buf()
t = tt(END)


def env(keys):
    return np.interp(t, [k[0] for k in keys], [k[1] for k in keys])


def tone(f):
    return np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 0.11 * t)) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t)


drone = 0.5 * tone(65.41) + 0.3 * tone(98.0) + 0.18 * tone(130.81)
bright = 0.22 * tone(196.0) + 0.16 * tone(261.63) + 0.1 * tone(329.63)
drone_env = env([(0, 0.6), (24.55, 0.6), (24.64, 0.0), (25.5, 0.3), (30.0, 0.35), (30.1, 0.6), (40.7, 0.6), (40.8, 0.0), (41.74, 0.0), (41.8, 0.7), (49.4, 0.7), (END, 0.6)])
bright_env = env([(0, 0), (23.6, 0), (23.7, 0.55), (24.55, 0.55), (24.64, 0), (41.74, 0), (41.8, 0.7), (49.2, 0.7), (END, 0)])
pad = lowp(drone * drone_env + bright * bright_env, 900)
B[:, 0] += pad * 0.5
B[:, 1] += pad * 0.5 * 0.97

beat = 60 / 110
k = 0.0
while k < END:
    on = (k < 24.5) or (30.04 <= k < 40.7) or (41.74 <= k < 49.3)
    if on:
        put(B, thud(0.3, 72, 42, 14, 0.05), k, 0, 0.3)
        if (0.5 < k < 24.3) or (30.3 < k < 40.5) or (41.9 < k < 49.1):
            put(B, hip(slap(0.03), 4000) * 0.6, k + beat / 2, 0.25, 0.045)
            put(B, hip(slap(0.02), 6000) * 0.4, k + beat / 4, -0.3, 0.02)
            put(B, hip(slap(0.02), 6000) * 0.4, k + 3 * beat / 4, 0.3, 0.02)
    k += beat
k = 25.0
while k < 29.9:  # a heartbeat under the rule
    put(B, thud(0.28, 62, 38, 16, 0.02), k, 0, 0.45)
    put(B, thud(0.24, 58, 36, 18, 0.02), k + 0.26, 0, 0.32)
    k += 0.9 if k < 29.0 else 0.6

for name, x in ((sys.argv[1], S), (sys.argv[2], B)):
    peak = np.max(np.abs(x))
    wavfile.write(name, SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
