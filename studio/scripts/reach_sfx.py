"""SparrReachReel sound. Real recordings where a thing really makes a sound
(gloves, the bag, the crowd, the transitions; Mixkit free licence), synthesis only
for the graphics (ticks, the bell, the wordmark) and the low body under a landed blow.

Outputs, all 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
  music.wav  Mixkit 304 «Lord Knows», edited to the script: the quiet intro under the
             story, the beat drops on «لوماتشينكو تجنب ثلاث غلطات» (18.81), the track's
             own break falls on «وبعد الجولة السابعة», and 2.24 s are cut out of the
             break so the second drop lands on «سبار» (68.0).
  crowd.wav  an arena under the fight scenes only
usage: python reach_sfx.py <cues.json> <samples dir> <out dir>
"""
import json, sys, os
import numpy as np
from scipy.signal import butter, sosfilt, resample
from scipy.io import wavfile

SR = 48000
cues = json.load(open(sys.argv[1]))
SD = sys.argv[2]
OUT = sys.argv[3]
END = cues["end"]
N = int(SR * END)
rng = np.random.default_rng(23)


def load(name):
    sr, x = wavfile.read(os.path.join(SD, name))
    x = x.astype(np.float64)
    if x.dtype != np.float64 or np.abs(x).max() > 2:
        x /= 32768.0
    assert sr == SR
    return x if x.ndim == 2 else np.stack([x, x], 1)


def buf():
    return np.zeros((N, 2))


def put(out, sig, t, pan=0.0, gain=1.0):
    if sig.ndim == 1:
        sig = np.stack([sig, sig], 1)
    s = int(round(t * SR))
    if s >= N:
        return
    if s < 0:
        sig = sig[-s:]
        s = 0
    e = min(s + len(sig), N)
    a = (pan + 1) * np.pi / 4
    out[s:e, 0] += sig[: e - s, 0] * np.cos(a) * gain * 1.414
    out[s:e, 1] += sig[: e - s, 1] * np.sin(a) * gain * 1.414


def tt(d):
    return np.arange(int(SR * d)) / SR


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, min(hi, SR / 2 - 200)], btype="band", fs=SR, output="sos"), x, axis=0)


def lowp(x, fc):
    return sosfilt(butter(2, fc, btype="low", fs=SR, output="sos"), x, axis=0)


def hip(x, fc):
    return sosfilt(butter(2, fc, btype="high", fs=SR, output="sos"), x, axis=0)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def trim(x, thresh=0.02):
    """start a one-shot at its attack, so it lands on the frame"""
    a = np.abs(x).max(1) if x.ndim == 2 else np.abs(x)
    i = int(np.argmax(a > thresh * a.max()))
    return x[max(0, i - int(0.002 * SR)) :]


def pitch(x, k):
    """resample to shift pitch/length a little, so no two hits are the same file"""
    n = int(len(x) / k)
    return resample(x, n, axis=0)


def fade(x, a=0.003, b=0.05):
    x = x.copy()
    na, nb = int(a * SR), int(b * SR)
    env = np.ones(len(x))
    env[:na] = np.linspace(0, 1, na)
    env[-nb:] = np.minimum(env[-nb:], np.linspace(1, 0, nb))
    return x * env[:, None]


def thud(d=0.45, f0=110, f1=45, decay=11.0):
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t * 26)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay)


def tock(f0=1180.0, d=0.12):
    t = tt(d)
    return norm((np.sin(2 * np.pi * f0 * t) + 0.45 * np.sin(2 * np.pi * f0 * 1.5 * t)) * np.exp(-t * 50))


def glint(freqs, d, decay, amps):
    t = tt(d)
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in zip(freqs, amps)) * np.exp(-t * decay)
    return s * np.minimum(1, t / 0.008)


def bell(d=2.2, f0=1240.0):
    """a ring bell: inharmonic modes of a struck metal dome, a clapper click on top"""
    t = tt(d)
    modes = [(1.0, 1.0, 1.6), (2.32, 0.55, 2.4), (4.25, 0.32, 3.4), (6.63, 0.18, 5.0), (0.5, 0.25, 1.2)]
    s = sum(a * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-t * dc) for r, a, dc in modes)
    beat = 1 + 0.08 * np.sin(2 * np.pi * 4.2 * t)
    n = int(SR * 0.004)
    click = np.zeros_like(t)
    click[:n] = hip(rng.standard_normal(n), 3000) * np.linspace(1, 0, n)
    return norm(s * beat + 0.5 * click)


# ------------------------------------------------------------------ samples --
GLOVE = fade(trim(load("mk_2057.wav")[: int(0.5 * SR)]))
GLOVE2 = fade(trim(load("mk_2165.wav")[: int(0.45 * SR)]))
AIR = fade(trim(load("mk_2164.wav")[: int(0.35 * SR)]), 0.002, 0.12)
BAGHIT = fade(trim(load("mk_2056.wav")[: int(0.9 * SR)]), 0.002, 0.3)
WHIP = fade(trim(load("mk_1491.wav")), 0.002, 0.2)
TAP = fade(trim(load("mk_2568.wav")), 0.001, 0.03)
CROWD = load("mk_376.wav")

S = buf()

# punches: air on every one, a little different each time
for i, p in enumerate(cues["punches"]):
    k = 0.92 + 0.16 * rng.random()
    g = 0.11 * min(1.3, p["power"]) * (1.0 if p["slow"] <= 1.2 else 0.35)
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], -0.2 if p["who"] == "H" else 0.2, g)

# a push is a blow landing: the glove on a body, a low body under it
for p in cues["pushes"]:
    m = p["mag"]
    smp = GLOVE if m >= 0.11 else GLOVE2
    put(S, pitch(smp, 0.9 + 0.2 * rng.random()), p["t"] - 0.025, 0.0, 0.35 + m * 2.2)
    put(S, thud(0.4, 105, 44, 10), p["t"] - 0.02, 0.0, 0.18 + m * 1.2)

for s in cues["steps"]:
    if s["t1"] < 0.3:
        continue
    t = tt(0.07)
    st = np.sin(2 * np.pi * 92 * t) * np.exp(-t * 55) + 0.3 * lowp(rng.standard_normal(len(t)), 2400) * np.exp(-t * 90)
    put(S, st, s["t1"] - 0.012, -0.1 if s["who"] == "H" else 0.1, 0.07)

for b in cues["bag"]:
    put(S, pitch(BAGHIT, 0.94 + 0.12 * rng.random()), b["t"] - 0.02, 0.0, 0.42 * b["k"])

for t in cues["whips"]:
    put(S, WHIP, t - 0.16, 0.0, 0.32)
# the dip into the bag scene: no whoosh, just the floor dropping
put(S, thud(1.4, 80, 34, 3.2), 57.4, 0, 0.5)

# ------------------------------------------------------------ graphics -----
# W0 the reach bands drawing out
put(S, glint([392, 587], 1.2, 2.5, [0.3, 0.2]), 0.42, -0.3, 0.3)
put(S, glint([523, 784], 1.0, 3.0, [0.25, 0.15]), 0.88, 0.3, 0.22)
put(S, thud(0.9, 70, 38, 5), 5.24, 0, 0.32)  # «قدامه»
# W1 the year, the names, the KO count
put(S, thud(1.0, 90, 40, 5), 6.32, 0, 0.35)
put(S, tock(1400, 0.1), 6.9, 0.3, 0.14)
put(S, tock(1250, 0.1), 8.8, -0.3, 0.14)
k = 0
while k < 21:
    tk = 10.32 + 0.63 * (1 - (1 - (k + 1) / 21) ** 2)
    put(S, tock(1800 + k * 25, 0.04), tk, -0.3, 0.05)
    k += 1
put(S, thud(0.6, 120, 50, 9), 10.95, -0.3, 0.3)
# the reach bars
put(S, glint([660, 990], 0.9, 3.2, [0.2, 0.12]), 12.0, 0, 0.25)
put(S, tock(900, 0.12), 12.8, 0, 0.2)
# the question
put(S, thud(1.4, 64, 34, 3.5), 17.92, 0, 0.42)
# tracker boxes, and each mistake lighting up
for i in range(3):
    put(S, tock(900 + i * 140, 0.1), 19.9 + i * 0.09, -0.3 + i * 0.3, 0.16)
for t in (21.21, 29.06, 35.31):
    put(S, thud(0.8, 96, 40, 6), t + 0.02, 0, 0.36)
# fixes ticking
for t in (27.6, 32.6, 39.1):
    put(S, glint([1318, 1975], 0.6, 6, [0.25, 0.12]), t, 0.2, 0.3)
# the crosshair locking
put(S, glint([2093, 2637], 0.35, 9, [0.12, 0.08]), 36.55, 0.1, 0.25)
# the stats
k = 0
while k < 16:
    put(S, tock(2100, 0.035), 49.95 + k * 0.04, 0.3, 0.05)
    k += 1
put(S, thud(0.7, 110, 46, 8), 50.6, 0.3, 0.35)
k = 0
while k < 8:
    put(S, tock(1500, 0.035), 51.75 + k * 0.05, -0.3, 0.05)
    k += 1
put(S, thud(0.5, 80, 40, 10), 52.15, -0.3, 0.25)
# the bell: end of round seven, then the fight is over
for i in range(3):
    put(S, bell(2.0), cues["bell1"] + i * 0.32, 0.25, 0.22)
for i in range(7):
    put(S, bell(1.6, 1250), cues["bell2"] + i * 0.2, 0.25, 0.2 * (1 - i * 0.06))
# the tracker again, then struck through on «الكيس»
for i in range(3):
    put(S, tock(900 + i * 140, 0.1), 58.65 + i * 0.09, -0.3 + i * 0.3, 0.14)
put(S, pitch(WHIP, 1.6), 60.42, 0, 0.18)
for t in (64.62, 65.45, 66.42):
    put(S, glint([1318, 1975], 0.6, 6, [0.25, 0.12]), t, 0.2, 0.28)
# the name on «سبار»
put(S, thud(1.2, 90, 36, 4.0), 68.0, 0, 0.55)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), 68.02, 0, 0.4)
# the phone: it lands, the pins ping, the taps
put(S, pitch(WHIP, 1.3), 68.45, 0, 0.2)
for i, t in enumerate((69.6, 69.85, 70.1, 70.35)):
    put(S, glint([1318 + i * 98, 1975 + i * 140], 0.5, 7, [0.2, 0.1]), t, -0.3 + i * 0.2, 0.25)
put(S, TAP, 70.95, 0, 0.5)
put(S, pitch(WHIP, 1.8), 71.15, 0, 0.12)
put(S, TAP, 71.95, 0, 0.5)
put(S, glint([1046, 1568], 0.8, 4, [0.25, 0.15]), 72.0, 0, 0.3)
put(S, glint([784, 1175], 0.6, 5, [0.2, 0.1]), 72.4, 0, 0.22)
# share, comment, the two answers
put(S, pitch(WHIP, 1.5), 75.55, -0.3, 0.16)
put(S, tock(1100, 0.12), 76.22, 0, 0.18)
put(S, thud(0.4, 120, 60, 12), 77.88, -0.2, 0.3)
put(S, thud(0.4, 140, 70, 12), 78.72, 0.2, 0.3)

# ----------------------------------------------------------------- music --
M = load("mixkit_304_lord_knows.wav")
OFF = 34.30 - 18.81  # track second at reel 0
CUT_AT, CUT_LEN = 75.0, 2.24  # inside the track's own break
seg1 = M[int(OFF * SR) : int(CUT_AT * SR)]
seg2 = M[int((CUT_AT + CUT_LEN) * SR) :]
xf = int(0.25 * SR)
ramp = np.linspace(0, 1, xf)[:, None]
mus = np.concatenate([seg1[:-xf], seg1[-xf:] * (1 - ramp) + seg2[:xf] * ramp, seg2[xf:]])[:N]
if len(mus) < N:
    mus = np.concatenate([mus, np.zeros((N - len(mus), 2))])
t = np.arange(N) / SR
# the intro is a quiet pad: bring it up so it is felt under the story
gain = np.interp(t, [0, 18.6, 18.81, 53.0, 53.6, 67.9, 68.0, 79.2, END], [3.0, 3.0, 1.6, 1.6, 2.6, 2.6, 1.6, 1.6, 0.0])
mus = mus * gain[:, None]
mus[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))[:, None]

# ----------------------------------------------------------------- crowd --
cr = CROWD
reps = int(np.ceil(N / len(cr))) + 1
cr = np.concatenate([cr] * reps)[:N]
cr = lowp(cr, 5000)
cenv = np.interp(t, [6.0, 6.4, 13.8, 14.1, 47.6, 48.0, 50.2, 50.7, 51.5, 53.4, 56.5, 57.3, 57.4], [0, 0.5, 0.5, 0, 0, 0.55, 0.55, 1.0, 0.6, 0.6, 0.85, 0.3, 0])
cr = cr * cenv[:, None]

for name, x in (("sfx.wav", S), ("music.wav", mus), ("crowd.wav", cr)):
    peak = np.max(np.abs(x))
    wavfile.write(os.path.join(OUT, name), SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
