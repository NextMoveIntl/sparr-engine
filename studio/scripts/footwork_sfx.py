"""SparrFootworkReel sound. NO MUSIC (Musab: better without). Real recordings where a thing really
makes a sound (gloves, punch air, whooshes, the UI tap; Mixkit free licence), synthesis for the
graphics (ticks, glints, the planted feet, the deep body under a landed blow, the X's wrong buzz,
the ring dissolving into the city).

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python footwork_sfx.py <cues.json> <samples dir> <out dir>
"""
import json, sys, os
import numpy as np
from scipy.signal import butter, sosfilt, resample
from scipy.io import wavfile

SR = 48000
cues = json.load(open(sys.argv[1], encoding="utf-8"))
SD = sys.argv[2]
OUT = sys.argv[3]
END = cues["end"]
N = int(SR * END)
rng = np.random.default_rng(81)
U = cues["U"]
K = cues["K"]
D0, D2, D3, D4, D5, D6, D7, D9 = (cues[k] for k in ("D0", "D2", "D3", "D4", "D5", "D6", "D7", "D9"))


def load(name):
    sr, x = wavfile.read(os.path.join(SD, name))
    x = x.astype(np.float64)
    if np.abs(x).max() > 2:
        x /= 32768.0
    assert sr == SR, (name, sr)
    return x if x.ndim == 2 else np.stack([x, x], 1)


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
    a = np.abs(x).max(1) if x.ndim == 2 else np.abs(x)
    i = int(np.argmax(a > thresh * a.max()))
    return x[max(0, i - int(0.002 * SR)) :]


def pitch(x, k):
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


def swish(d=0.22, f0=300, f1=900):
    n = int(SR * d)
    x = rng.standard_normal(n)
    y = band(x, f0, f1) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.3
    return norm(y)


def riser(d=1.0, f0=200, f1=1600):
    n = int(SR * d)
    x = rng.standard_normal(n)
    u = np.linspace(0, 1, n)
    y = band(x, f0, f1) * (u**2.2) * (1 - np.exp(-(1 - u) * 30))
    return norm(y)


def faller(d=1.4, f0=1800, f1=120):
    """a band of noise sinking and thinning (a thing dissolving)"""
    n = int(SR * d)
    x = rng.standard_normal(n)
    u = np.linspace(0, 1, n)
    y = np.zeros(n)
    blk = 960
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        y[i : i + blk] = band(x[i : i + blk], fc / 1.6, fc * 1.6)
    return norm(y * (1 - u) ** 0.7 * np.minimum(1, u * 20))


def body(d=1.2):
    """a heavy blow: a deep body, a wet slap on top"""
    t = tt(d)
    f = 36 + (95 - 36) * np.exp(-t * 18)
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.6)
    n = int(SR * 0.05)
    slap = np.zeros_like(t)
    slap[:n] = lowp(rng.standard_normal(n), 1800) * np.exp(-np.arange(n) / SR * 90)
    return norm(b + 0.5 * slap)


def buzz(d=0.42, f=88.0):
    """the wrong: a low, rough tone with a hard edge, dying fast"""
    t = tt(d)
    sq = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + 0.5 * np.sin(2 * np.pi * f * 2.01 * t)
    env = np.exp(-t * 9) * np.minimum(1, t / 0.004)
    return norm(lowp(sq * env, 900))


def step(hard=1.0):
    """a foot set down on canvas: a short low knock with a brush of noise"""
    tq = tt(0.09)
    k = np.sin(2 * np.pi * 88 * tq) * np.exp(-tq * 50) + 0.35 * lowp(rng.standard_normal(len(tq)), 2000) * np.exp(-tq * 70)
    return norm(k) * hard


def scuff(d=0.26):
    """a foot dragged across canvas"""
    n = int(SR * d)
    y = band(rng.standard_normal(n), 400, 2400) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return norm(y)


def glass(d=1.2):
    """the glass: high inharmonic partials, thin"""
    t = tt(d)
    parts = [(2093, 1.0, 3.0), (3136, 0.5, 4.0), (4186, 0.35, 5.5), (5587, 0.2, 7.0)]
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * dc) for f, a, dc in parts)
    return norm(s) * np.minimum(1, t / 0.003)


# ------------------------------------------------------------------ samples --
GLOVE = fade(trim(load("mk_2057.wav")[: int(0.5 * SR)]))
GLOVE2 = fade(trim(load("mk_2165.wav")[: int(0.45 * SR)]))
AIR = fade(trim(load("mk_2164.wav")[: int(0.35 * SR)]), 0.002, 0.12)
WHIP = fade(trim(load("mk_1491.wav")), 0.002, 0.2)
TAP = fade(trim(load("mk_2568.wav")), 0.001, 0.03)

S = np.zeros((N, 2))
t = np.arange(N) / SR
ph = U["phone"]

# the room: a faint hum under the gym, gone under the phone and the end card
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
room *= np.interp(t, [0, 0.5, ph["in"] - 0.3, ph["in"], ph["out"], ph["out"] + 0.4, U["endIn"], U["endIn"] + 0.5, END], [0, 1, 1, 0, 0, 1, 1, 0.3, 0.3])[:, None]
S += room

# punches: air on every one (slow ones drawn out and quieter)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.07 * min(1.3, p["power"]) * (0.7 if p["slow"] > 1.2 else 1)
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], -0.2 if p["who"] == "H" else 0.2, g)
# every landed blow: leather, and the low body under it
for p in cues["pushes"]:
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, -0.15 if p["who"] == "H" else 0.15, 0.55 * min(1, p["mag"] * 6))
    put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, p["mag"] * 6))
# the heavy ones: the deep body as well
for tl, g in ((D0["hitLand"], 0.6), (D3["jabLand"], 0.55), (D4["hit1Land"], 0.6), (D4["hit2Land"], 0.75), (D5["landAt"], 0.75), (D6["hookLand"], 0.75)):
    put(S, body(), tl, 0, g)
    put(S, pitch(GLOVE, 0.78), tl - 0.01, -0.1, 0.45)
# parries: a short leather slap, brighter than a landed blow
for p in cues["parries"]:
    put(S, pitch(GLOVE2, 1.25), p["t"] + 0.07, -0.1, 0.42)
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, -0.1, 0.22)
for p in cues["rolls"]:
    put(S, swish(0.4, 180, 600), p["t"] + 0.05, -0.1, 0.26)
# planted feet: this reel is about them, so they are a touch louder than usual
for s in cues["steps"]:
    if s["t1"] < 0.3:
        continue
    put(S, step(), s["t1"] - 0.012, -0.1 if s["who"] == "H" else 0.1, 0.13)
# the wrong steps drag: a scuff under the crossing and the wrong-foot steps
for ts in (D2["cross1"], D2["cross2"], D2["back"], D3["adv1"], D3["adv2"], D3["ret1"], D3["ret2"], D3["together"]):
    put(S, scuff(), ts + 0.1, -0.1, 0.16)
for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)

# ------------------------------------------------------------- the hook --
put(S, thud(1.2, 80, 34, 3.8), K["legs"], 0, 0.5)
put(S, tock(900, 0.12), K["legs"] + 0.02, -0.2, 0.2)
put(S, tock(900, 0.12), K["legs"] + 0.14, 0.2, 0.2)
put(S, glint([1046, 1568], 0.6, 5, [0.2, 0.1]), D0["handsGlow"], 0, 0.22)
put(S, faller(0.7, 2400, 200), D0["handsGlow"] + 0.3, 0, 0.2)
put(S, swish(0.3, 500, 2000), K["hands"] + 0.3, 0, 0.22)  # the strike-through
put(S, thud(0.9, 70, 32, 4.5), D0["freeze"], 0, 0.4)
put(S, riser(0.9, 150, 1600), D0["crane"] - 0.1, 0, 0.18)
put(S, tock(1100, 0.1), D0["attackTag"], 0, 0.18)
put(S, tock(900, 0.1), D0["defendTag"], 0, 0.18)
put(S, tock(760, 0.12), D0["line"], 0, 0.18)
put(S, glint([784, 1175], 0.7, 4, [0.2, 0.1]), D0["line"] + 0.05, 0, 0.2)

# ------------------------------------------------------------ the three --
tr = U["tracker"]
for i in range(3):
    put(S, tock(1000 + i * 120, 0.1), tr["in"] + 0.05 + i * 0.09, -0.2 + i * 0.2, 0.16)
for i, tn in enumerate(tr["named"]):
    put(S, tock(700, 0.14), tn, 0, 0.24)
    put(S, thud(0.5, 110, 45, 10), tn, 0, 0.3)

# ------------------------------------------------------------- first --
for x in D2["xAt"]:
    put(S, buzz(), x, 0, 0.42)
put(S, thud(0.7, 100, 40, 7), D2["stumble"], 0, 0.42)
put(S, swish(0.5, 200, 900), D2["stumble"], 0, 0.2)
put(S, tock(700, 0.14), D2["slowTag"], 0, 0.2)

# ------------------------------------------------------------ second --
put(S, tock(800, 0.12), D3["rearTag"], 0.2, 0.2)
put(S, tock(800, 0.12), D3["frontTag"], -0.2, 0.2)
put(S, thud(0.6, 95, 40, 8), D3["together"] + 0.4, 0, 0.36)
put(S, tock(650, 0.16), D3["exposedStamp"], 0, 0.26)

# ------------------------------------------------------------- third --
put(S, riser(0.6, 200, 1400), D4["bands"] - 0.4, 0, 0.14)
put(S, glint([784, 1175, 1568], 1.0, 3, [0.2, 0.12, 0.08]), D4["bands"], 0, 0.26)
put(S, pitch(AIR, 0.8), D4["farJab"] + 0.14, -0.2, 0.14)  # the whiff
put(S, tock(700, 0.14), D4["farTag"], 0, 0.2)
put(S, tock(700, 0.14), D4["closeTag"], 0, 0.2)

# -------------------------------------------------------- lomachenko --
put(S, thud(1.0, 85, 36, 4.0), D5["card"], 0, 0.42)
put(S, glint([523, 784, 1046], 1.6, 2.4, [0.2, 0.14, 0.1]), D5["card"] + 0.02, 0, 0.3)
put(S, swish(0.4, 300, 1800), D5["cardOut"], 0, 0.2)
put(S, tock(760, 0.12), D5["arc"], 0, 0.18)
put(S, glint([1046, 1568], 0.7, 4, [0.2, 0.1]), D5["arc"] + 0.3, 0, 0.2)
put(S, riser(0.6, 200, 1200), D5["ghost"] - 0.3, 0, 0.14)
put(S, tock(650, 0.16), D5["stamp"], 0, 0.26)

# ----------------------------------------------------- taller, stronger --
put(S, tock(700, 0.14), D6["tall"], 0.2, 0.22)
put(S, tock(600, 0.16), D6["strong"], 0.2, 0.24)

# --------------------------------------------------------- the mirror --
put(S, tock(900, 0.12), D7["realTag"], -0.2, 0.18)
put(S, faller(0.8, 1800, 150), D7["fade"], -0.2, 0.22)
put(S, glass(), D7["mirror"] + 0.1, 0, 0.22)
put(S, swish(0.5, 600, 3000), D7["mirror"], 0, 0.18)
put(S, tock(900, 0.12), D7["mirrorTag"], 0, 0.18)

# ---------------------------------------------------------- the app --
put(S, thud(1.2, 90, 36, 4.0), U["sparr"], 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["sparr"] + 0.02, 0, 0.4)
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
for i, tp in enumerate(ph["pins"]):
    put(S, glint([1318 + i * 98, 1975 + i * 140], 0.5, 7, [0.2, 0.1]), tp, -0.3 + i * 0.15, 0.22)
for tp in (ph["session"], ph["join"], ph["host"], ph["publish"]):
    put(S, TAP, tp, 0, 0.5)
    put(S, pitch(WHIP, 1.8), tp + 0.1, 0, 0.1)
put(S, glint([1046, 1568], 0.8, 4, [0.25, 0.15]), ph["invites"] + 0.05, 0, 0.3)

# --------------------------------------------- alone, then the world --
put(S, tock(600, 0.16), U["alone"]["at"], 0, 0.2)
put(S, thud(1.0, 90, 36, 4.0), U["wordmark2"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.4, 2.6, [0.2, 0.14, 0.1]), U["wordmark2"] + 0.02, 0, 0.32)
put(S, faller(1.6, 1600, 100), D9["open"], 0, 0.26)
put(S, riser(1.3, 120, 1400), D9["map"] - 0.2, 0, 0.22)
put(S, thud(1.8, 70, 30, 2.8), D9["mapDone"] - 0.3, 0, 0.5)
put(S, glint([523, 784, 1046, 1568], 2.0, 2.0, [0.2, 0.14, 0.1, 0.08]), D9["mapDone"] - 0.28, 0, 0.3)
for i, tp in enumerate(D9["pings"]):
    put(S, glint([1046 + i * 60, 1568 + i * 90], 0.9, 4, [0.2, 0.1]), tp, -0.3 + i * 0.2, 0.22)
put(S, thud(1.2, 90, 36, 4.0), U["endIn"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["endIn"] + 0.02, 0, 0.35)

peak = np.max(np.abs(S))
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, (S / max(peak, 1e-9) * 0.89).astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
