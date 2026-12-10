"""SparrGlovesReel sound: every sound synthesised, every hit on the frame it lands.

Two stems, mixed under the raw VO by ffmpeg (VO untouched, bed ducked by it):
  sfx.wav  the hook punch into the lens, whips, the scale, the heavy bag, the slow-mo
           sparring hit, the chrome shell shattering and landing, the lens cracking,
           the ring's three arcs, the gloves dropping onto their laces, the wordmark
  bed.wav  a low pulse through facts one and two, the floor drops out on «ثالث معلومة»
           (a heartbeat under the armour), the chord opens on the ring, and the tail
           returns to the opening so the loop has no seam.
Times mirror src/SparrGlovesReel/timeline.ts. Synth helpers are five_sfx.py's.
usage: python gloves_sfx.py sfx.wav bed.wav
"""
import sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
END = 51.5
N = int(SR * END)
rng = np.random.default_rng(11)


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
    n = int(SR * d)
    return norm(band(rng.standard_normal(n), 900, 5200) * np.exp(-tt(d) * 70))


def tock(f0=1180.0, d=0.12):
    t = tt(d)
    return norm((np.sin(2 * np.pi * f0 * t) + 0.45 * np.sin(2 * np.pi * f0 * 1.5 * t)) * np.exp(-t * 50))


def glint(freqs, d, decay, amps):
    t = tt(d)
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in zip(freqs, amps)) * np.exp(-t * decay)
    return s * np.minimum(1, t / 0.008)


def boom(d=2.4):
    t = tt(d)
    f = 34 + 60 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    nz = lowp(rng.standard_normal(len(t)), 600) * np.exp(-t * 3.2) * 0.35
    return norm(sub + nz)


# ---------------------------------------------------------- new for gloves --


def shatter(d=1.4):
    """chrome hull breaking: a bright crack, then a shower of small metallic pings"""
    out = np.zeros(int(SR * d))
    n = int(SR * 0.05)
    out[:n] += band(rng.standard_normal(n), 1800, 9000) * np.exp(-np.arange(n) / SR * 60)
    for _ in range(70):
        t0 = (rng.random() ** 1.8) * (d - 0.2)
        f = 2400 + rng.random() * 6000
        s = glint([f, f * 1.47], 0.18, 30 + rng.random() * 40, [1, 0.4]) * (0.15 + 0.5 * rng.random()) * np.exp(-t0 * 2.5)
        i = int(t0 * SR)
        out[i : i + len(s)] += s[: len(out) - i]
    return norm(out)


def tink():
    f = 3000 + rng.random() * 4000
    return glint([f, f * 1.33], 0.09, 60, [1, 0.5])


def crack(d=0.5):
    """the lens cracking: a hard snap and a glassy splinter"""
    t = tt(d)
    snap = band(rng.standard_normal(len(t)), 2500, 11000) * np.exp(-t * 45)
    spl = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (20 + 10 * k)) for k, f in enumerate([2900, 4100, 5300, 6900]))
    return norm(snap + 0.25 * spl)


def beep(f=2400, d=0.09):
    t = tt(d)
    return np.sign(np.sin(2 * np.pi * f * t)) * 0.4 * np.minimum(1, (d - t) / 0.01) * np.minimum(1, t / 0.004)


def chain(d=0.5):
    out = np.zeros(int(SR * d))
    for _ in range(14):
        t0 = rng.random() * (d - 0.1)
        s = glint([1800 + rng.random() * 2600, 4100 + rng.random() * 1500], 0.07, 70, [0.6, 0.3])
        i = int(t0 * SR)
        out[i : i + len(s)] += s[: len(out) - i] * (1 - t0 / d)
    return norm(out)


def slowboom(d=1.6):
    """the slow-motion contact: a pitched-down body hit with a long air tail"""
    t = tt(d)
    f = 28 + 70 * np.exp(-t * 4)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4)
    air = lowp(rng.standard_normal(len(t)), 420) * np.exp(-t * 2.0) * 0.5
    return norm(body + air)


def revwhoosh(d=0.9, f0=300, f1=2400):
    return norm(swept(d, f0, f1, 1.5) * (tt(d) / d) ** 2.5)


S = buf()

# ------------------------------------------------------------- the hook ---
# the punch arrives out of the tail: one whoosh that crosses the loop point
wh = revwhoosh(0.85, 250, 3200)
put(S, wh, END - 0.63, 0, 0.42)
put(S, wh, -0.63, 0, 0.42)
put(S, thud(0.7, 120, 42, 7, 0.7), 0.215, 0, 0.9)
put(S, slap(0.12), 0.215, 0, 0.45)
put(S, boom(1.6), 0.22, 0, 0.35)
put(S, whoosh(0.3, 600, 2400), 0.65, -0.6, 0.22)  # the second glove swings in
put(S, thud(0.25, 140, 70, 18, 0.3), 3.54, 0, 0.3)  # «غلط»
for i in range(3):
    put(S, tock(900 + i * 120, 0.1), 0.3 + i * 0.08, -0.3 + i * 0.3, 0.16)

# ------------------------------------------------------------- the cuts ---
for t in (3.92, 15.86, 19.58, 22.5, 28.1, 46.28):
    put(S, whoosh(0.42, 380, 3600) * 0.9, t - 0.24, 0.0, 0.28)
for t in (3.92, 15.86):
    put(S, thud(0.9, 96, 40, 5.5, 0.35), t + 0.02, 0, 0.45)
    put(S, glint([1568, 2349], 1.0, 3.5, [0.05, 0.03]), t + 0.03, 0.15, 0.6)

# ------------------------------------------------------------ fact one ----
put(S, tock(1400, 0.12), 5.84, 0.2, 0.22)  # 16 OZ lands
put(S, tock(1700, 0.1), 6.68, 0.2, 0.18)  # OZ pulse
put(S, whoosh(0.25, 1200, 4200), 7.26, 0.3, 0.12)  # the bracket draws
put(S, whoosh(0.18, 1800, 6000), 7.64, 0.3, 0.2)  # struck out
put(S, slap(0.06), 7.8, 0.3, 0.12)
put(S, thud(0.35, 160, 90, 14, 0.2), 8.4, 0, 0.18)  # the scale rises
# the glove lands on the platform (g = 32, e = 0.22): first contact and two small bounces
land = 8.78 + (2 * (0.45 - 0.01) / 32) ** 0.5
put(S, thud(0.5, 110, 50, 10, 0.5), land, 0, 0.6)
put(S, slap(0.07), land, 0, 0.25)
v = 32 * (land - 8.78) * 0.22
tb = land
for k in range(2):
    tb += 2 * v / 32
    put(S, thud(0.2, 120, 70, 22, 0.3), tb, 0, 0.2 * (0.4**k))
    v *= 0.22
# the read-out counting, then settling
t = land + 0.02
while t < land + 0.5:
    put(S, tock(2600, 0.02), t, 0.35, 0.035)
    t += 0.045
put(S, beep(2400, 0.1), land + 0.55, 0.35, 0.16)
# X-ray on, and each ounce step
put(S, glint([660, 990, 1320], 1.4, 2.4, [0.25, 0.18, 0.1]), 10.0, 0, 0.25)
for t in (10.64, 10.92, 11.32, 11.92):
    put(S, beep(2600, 0.06), t, 0.35, 0.1)
    put(S, tock(1100, 0.08), t, 0.0, 0.12)
put(S, glint([440, 660, 880], 1.2, 2.0, [0.3, 0.2, 0.1]), 12.28, 0, 0.22)  # الحشوة glows
put(S, whoosh(0.3, 500, 2200), 13.05, -0.4, 0.2)  # the second glove
put(S, whoosh(0.4, 900, 3000), 13.64, 0, 0.12)  # level lines
put(S, tock(980, 0.12), 14.0, 0, 0.2)  # =
put(S, glint([520, 780], 0.8, 4, [0.2, 0.1]), 15.3, 0, 0.15)  # X-ray off

# ------------------------------------------------------------ fact two ----
put(S, tock(1200, 0.1), 17.62, -0.3, 0.18)
put(S, thud(0.4, 130, 60, 12, 0.3), 18.02, 0, 0.3)  # ≠
put(S, tock(1350, 0.1), 18.96, 0.3, 0.18)
put(S, chain(0.6), 19.6, 0.3, 0.25)  # the bag drops on its chain
put(S, thud(0.6, 70, 38, 7, 0.2), 19.78, 0.3, 0.3)
for h in (20.18, 21.1, 21.64, 22.1):
    put(S, whoosh(0.12, 900, 2800), h - 0.1, -0.3, 0.16)
    put(S, thud(0.55, 85, 38, 9, 0.6), h - 0.005, 0.2, 0.75)
    put(S, slap(0.08), h - 0.005, 0.2, 0.3)
    put(S, chain(0.4), h + 0.05, 0.3, 0.07)
# the slow-motion sparring hit
put(S, revwhoosh(1.25, 150, 1600), 22.75, 0, 0.3)
put(S, slowboom(1.8), 24.0, 0, 0.75)
put(S, glint([330, 495, 660], 2.2, 1.4, [0.3, 0.2, 0.12]), 24.05, 0, 0.18)
# the curves draw
put(S, whoosh(0.7, 400, 1800), 25.2, -0.2, 0.12)
put(S, whoosh(0.9, 300, 1300), 25.72, 0.2, 0.12)
put(S, tock(1500, 0.1), 26.78, -0.3, 0.2)
put(S, tock(1650, 0.1), 27.54, 0.3, 0.2)
# the matrix: ticks are bright, crosses are low
for t, ok in ((29.34, 1), (29.58, 1), (29.94, 0), (30.28, 0)):
    put(S, tock(1500 if ok else 420, 0.12), t, 0, 0.22 if ok else 0.3)

# ---------------------------------------------------------- fact three ----
put(S, boom(2.6), 30.98, 0, 0.95)
put(S, glint([196, 294, 392], 3.0, 1.1, [0.5, 0.3, 0.2]), 31.0, 0, 0.2)
put(S, thud(1.0, 90, 36, 4.5, 0.4), 32.34, 0, 0.5)  # «والأهم»
put(S, glint([1046, 1568], 2.0, 1.6, [0.12, 0.08]), 31.9, 0.2, 0.25)  # light finds the chrome
put(S, revwhoosh(0.8, 300, 4000), 33.1, 0, 0.18)
put(S, shatter(1.6), 33.875, 0, 0.8)
put(S, thud(0.6, 100, 40, 8, 0.6), 33.87, 0, 0.45)
for _ in range(28):  # shards landing on the floor
    put(S, tink(), 34.15 + rng.random() * 0.9, rng.random() * 1.4 - 0.7, 0.04 + 0.08 * rng.random())
# the lens takes the punch
put(S, revwhoosh(0.5, 300, 1400), 36.05, 0, 0.12)
put(S, whoosh(0.22, 700, 3200), 36.72, 0, 0.35)
put(S, thud(0.9, 110, 34, 5.5, 0.8), 36.915, 0, 1.0)
put(S, crack(0.6), 36.915, 0, 0.6)
put(S, boom(1.4), 36.92, 0, 0.4)
# X-ray, then the three blows the padding takes
put(S, glint([660, 990, 1320], 1.4, 2.4, [0.25, 0.18, 0.1]), 37.95, 0, 0.22)
for k, tb in enumerate((39.44, 39.98, 40.36)):
    put(S, revwhoosh(0.5, 400, 2600), tb - 0.5, 0, 0.16 - 0.03 * k)
    put(S, thud(0.4, 90, 45, 10, 0.1), tb, 0, 0.42 - 0.12 * k)
# the ring: three arcs, then closed
for i, t in enumerate((41.44, 42.38, 43.6)):
    put(S, whoosh(0.45, 700, 2600), t, -0.4 + 0.4 * i, 0.12)
    put(S, glint([784 * (1.26**i), 1175 * (1.26**i)], 1.0, 3.2, [0.25, 0.12]), t + 0.05, -0.4 + 0.4 * i, 0.35)
put(S, glint([392, 587, 784, 1175], 3.2, 1.2, [0.32, 0.25, 0.18, 0.1]), 45.18, 0, 0.4)
put(S, thud(0.8, 90, 40, 5, 0.4), 45.18, 0, 0.4)

# ------------------------------------------------------------- the close --
put(S, revwhoosh(0.34, 300, 1600), 46.28, 0, 0.2)
put(S, thud(0.4, 120, 60, 12, 0.5), 46.62, -0.3, 0.45)  # laces go taut
put(S, thud(0.4, 115, 58, 12, 0.5), 46.635, 0.3, 0.45)
put(S, slap(0.05), 46.62, 0, 0.15)
put(S, thud(1.2, 90, 36, 4.0, 0.5), 50.2, 0, 0.6)  # the wordmark
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), 50.22, 0, 0.45)

# ------------------------------------------------------------------ bed ---
B = buf()
t = tt(END)


def env(keys):
    return np.interp(t, [k[0] for k in keys], [k[1] for k in keys])


def tone(f, det=0.0):
    return np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 0.11 * t)) + 0.5 * np.sin(2 * np.pi * (f * 1.003 + det) * t)


drone = 0.5 * tone(73.42) + 0.3 * tone(110.0) + 0.18 * tone(146.83)
bright = 0.22 * tone(220.0) + 0.16 * tone(293.66) + 0.1 * tone(369.99)
drone_env = env([(0, 0.55), (30.9, 0.6), (31.0, 0.0), (32.3, 0.0), (33.1, 0.45), (40.8, 0.55), (41.4, 0.75), (46.2, 0.7), (50.0, 0.55), (END, 0.55)])
bright_env = env([(0, 0), (40.9, 0), (41.6, 0.7), (46.0, 0.9), (47.0, 0.5), (50.2, 0.6), (51.0, 0.0), (END, 0)])
pad = lowp(drone * drone_env + bright * bright_env, 900)
B[:, 0] += pad * 0.5
B[:, 1] += pad * 0.5 * 0.97

beat = 60 / 100
k = 0.0
while k < END:
    if k < 30.9 or 41.4 <= k < 50.1:
        put(B, thud(0.32, 70, 42, 14, 0.05), k, 0, 0.3)
        if 0.6 < k < 30.6 or 41.6 < k < 49.8:
            put(B, hip(slap(0.03), 4000) * 0.6, k + beat / 2, 0.25, 0.04)
    k += beat
k = 31.3
while k < 41.2:  # a heartbeat under the armour, the punch and the padding
    put(B, thud(0.28, 62, 38, 16, 0.02), k, 0, 0.42)
    put(B, thud(0.24, 58, 36, 18, 0.02), k + 0.26, 0, 0.3)
    k += 0.95

for name, x in ((sys.argv[1], S), (sys.argv[2], B)):
    peak = np.max(np.abs(x))
    wavfile.write(name, SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
