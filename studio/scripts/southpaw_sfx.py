"""SparrSouthpawReel sound. Real recordings where a thing really makes a sound (gloves, the
whooshes, the UI tap; Mixkit free licence), synthesis for the graphics (ticks, glints, the low
body under a landed blow, the liver shot's deep thud) and a faint gym room tone.

Outputs, all 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
  music.wav  Mixkit 357 «Head Bang», placed so its drop (track 27.78, measured) lands on «أول إشي»;
             its build runs under the hook, it ducks under the two slow liver shots and the
             question, lifts on «Sparr», and fades under the end card.
usage: python southpaw_sfx.py <cues.json> <samples dir> <out dir>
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
rng = np.random.default_rng(57)
U = cues["U"]
K = cues["K"]
D0, D1, D2, D3, D4, D7 = cues["D0"], cues["D1"], cues["D2"], cues["D3"], cues["D4"], cues["D7"]


def load(name):
    sr, x = wavfile.read(os.path.join(SD, name))
    x = x.astype(np.float64)
    if np.abs(x).max() > 2:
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
    """a rising band of noise: the charge building"""
    n = int(SR * d)
    x = rng.standard_normal(n)
    u = np.linspace(0, 1, n)
    y = band(x, f0, f1) * (u**2.2) * (1 - np.exp(-(1 - u) * 30))
    return norm(y)


def liver(d=1.4):
    """the liver shot: a deep body, lower and longer than a head shot, with a wet slap on top"""
    t = tt(d)
    f = 34 + (95 - 34) * np.exp(-t * 18)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    n = int(SR * 0.05)
    slap = np.zeros_like(t)
    slap[:n] = lowp(rng.standard_normal(n), 1800) * np.exp(-np.arange(n) / SR * 90)
    return norm(body + 0.5 * slap)


# ------------------------------------------------------------------ samples --
GLOVE = fade(trim(load("mk_2057.wav")[: int(0.5 * SR)]))
GLOVE2 = fade(trim(load("mk_2165.wav")[: int(0.45 * SR)]))
AIR = fade(trim(load("mk_2164.wav")[: int(0.35 * SR)]), 0.002, 0.12)
WHIP = fade(trim(load("mk_1491.wav")), 0.002, 0.2)
TAP = fade(trim(load("mk_2568.wav")), 0.001, 0.03)

S = buf()
t = np.arange(N) / SR

# the room: a faint low hum under the gym, gone when the floor becomes the map
ph = U["phone"]
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
room *= np.interp(t, [0, 0.5, ph["in"] - 0.3, ph["in"], ph["out"], ph["out"] + 0.4, END], [0, 1, 1, 0, 0, 1, 1])[:, None]
S += room

# punches: air on every one (slow ones are drawn out and quieter)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.07 * min(1.3, p["power"]) * (0.7 if p["slow"] > 1.2 else 1)
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], -0.2 if p["who"] == "H" else 0.2, g)
for h in cues["bodyHooks"]:
    k = 0.85 / (1 if h["slow"] <= 1.2 else h["slow"] * 0.55)
    put(S, pitch(AIR, k), h["t"] + 0.08 * h["slow"], -0.2, 0.08)
for f in cues["feints"]:
    put(S, pitch(AIR, 1.3), f["t"] + 0.03, -0.2, 0.035)

# every landed blow: leather, and the low body under it
for p in cues["pushes"]:
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, -0.15 if p["who"] == "H" else 0.15, 0.55 * min(1, p["mag"] * 6))
    put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, p["mag"] * 6))
# the two liver shots: the deep one instead
for tl in (D2["land"], D7["land"]):
    put(S, liver(), tl, 0, 0.75)
    put(S, pitch(GLOVE, 0.8), tl - 0.01, -0.1, 0.5)

# parries: a short leather slap, brighter than a landed blow
for p in cues["parries"]:
    put(S, pitch(GLOVE2, 1.25), p["t"] + 0.07, -0.1, 0.42)
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, -0.1, 0.22)
for p in cues["rolls"]:
    put(S, swish(0.4, 180, 600), p["t"] + 0.05, -0.1, 0.26)

# planted feet
for s in cues["steps"]:
    if s["t1"] < 0.3:
        continue
    tq = tt(0.07)
    st = np.sin(2 * np.pi * 92 * tq) * np.exp(-tq * 55) + 0.3 * lowp(rng.standard_normal(len(tq)), 2400) * np.exp(-tq * 90)
    put(S, st, s["t1"] - 0.012, -0.1 if s["who"] == "H" else 0.1, 0.07)

for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)

# ------------------------------------------------------------- graphics --
# the hook: the southpaw tag, his loaded left (a riser), the three boxes, the stamp
put(S, tock(700, 0.14), U["southpawTag"], 0.2, 0.2)
put(S, riser(0.9, 300, 2400), U["southpawTag"] - 0.1, 0.2, 0.16)
for i in range(3):
    put(S, tock(900 + i * 140, 0.1), U["three"] + i * 0.09, -0.3 + i * 0.3, 0.16)
put(S, tock(700, 0.14), U["stamp0"], 0.2, 0.22)
# every thing lands with a low body and its box ticking red
for i, st in enumerate(U["starts"]):
    put(S, thud(0.6, 110, 44, 8), st, 0, 0.42)
    put(S, tock(1100 + i * 80, 0.1), st + 0.04, 0, 0.18)
# first
put(S, glint([1046, 1568], 0.5, 7, [0.2, 0.1]), D1["feet"], -0.2, 0.22)
put(S, glint([1046, 1568], 0.5, 7, [0.2, 0.1]), D1["feet"] + 0.1, 0.2, 0.22)
put(S, tock(800, 0.12), D1["line"], 0, 0.16)
put(S, tock(1400, 0.1), D1["outside"], 0, 0.16)
put(S, pitch(WHIP, 1.7), D1["arrow"], 0.1, 0.14)
put(S, thud(0.5, 120, 55, 10), U["why"], 0, 0.3)
put(S, glint([784, 1175, 1568], 0.9, 4, [0.22, 0.12, 0.08]), D1["angle"], 0, 0.3)
put(S, tock(800, 0.12), D1["headLine"], 0, 0.16)
put(S, tock(700, 0.12), D1["ghost"], 0, 0.14)
put(S, tock(1300, 0.1), D1["miss"] + 0.19 * 2.2, 0.2, 0.16)
# second: the target locks, the side, the glove line, the stamp, the level meter, the feint, the hands up
lk = D2["target"] - 0.25
while lk < D2["target"]:
    put(S, tock(2100, 0.035), lk, 0.0, 0.07)
    lk += 0.05
put(S, thud(0.5, 140, 60, 10), D2["target"], 0, 0.3)
put(S, tock(900, 0.1), D2["side"], 0.1, 0.14)
put(S, glint([1318, 1975], 0.7, 5, [0.22, 0.1]), D2["glove"], -0.2, 0.24)
put(S, tock(700, 0.14), D2["noSetup"], 0, 0.22)
put(S, pitch(WHIP, 1.6), U["level"], 0, 0.2)
put(S, tock(1200, 0.1), U["levelHigh"], -0.2, 0.14)
put(S, tock(1500, 0.08), U["levelFeint"], -0.2, 0.14)
put(S, tock(1000, 0.1), D2["raise"] + 0.1, 0.2, 0.14)
put(S, tock(800, 0.1), U["levelLow"], -0.2, 0.16)
put(S, riser(0.42, 200, 1400), D2["hook"], 0, 0.14)  # the slow hook travelling
lk = D2["target2"]
while lk < D2["target2"] + 0.4:
    put(S, tock(2100, 0.035), lk, 0.0, 0.06)
    lk += 0.06
# third: the pattern ticks, the read fills, «متوقع», the charge, the attack line, the gap, the exit
for i, p in enumerate(U["pattern"]):
    put(S, tock(1500 + i * 120, 0.06), p + 0.3, -0.2 + i * 0.2, 0.14)
put(S, tock(700, 0.14), U["predictable"], 0, 0.22)
put(S, riser(1.3, 200, 2200), D3["charge"], 0.2, 0.2)
put(S, tock(800, 0.12), D3["attackLine"], 0, 0.16)
put(S, glint([1046, 1568, 2093], 0.8, 4, [0.22, 0.12, 0.08]), D3["gap"], 0, 0.26)
put(S, glint([880, 1320], 0.6, 5, [0.2, 0.1]), D3["spot"], 0, 0.2)
put(S, tock(700, 0.12), D3["ghost"], 0, 0.14)
put(S, tock(1300, 0.1), D3["miss"] + 0.19 * 1.6, 0.2, 0.16)
# remember: a glint per man, the scan ticks
for i, tg in enumerate(D4["tags"]):
    put(S, glint([880 + i * 110, 1320 + i * 160], 0.7, 4, [0.2, 0.1]), tg, -0.3 + i * 0.3, 0.22)
sc = D4["scan"]
while sc < D4["scanOut"]:
    put(S, tock(2000, 0.04), sc, 0, 0.08)
    sc += 0.45
# the question: a drop into the dark, the counter running, the «؟»
put(S, thud(1.4, 70, 32, 3.5), U["question"], 0, 0.5)
ct = U["counterRun"]
i = 0
while ct < U["counterRun"] + 1.1:
    put(S, tock(1500, 0.04), ct, 0, 0.08)
    ct += 0.11 - i * 0.004
    i += 1
put(S, thud(0.5, 120, 55, 10), U["counterRun"] + 1.15, 0, 0.3)
# the name on «Sparr»
put(S, thud(1.2, 90, 36, 4.0), U["sparr"], 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["sparr"] + 0.02, 0, 0.4)
# the phone: it lands, the pins ping, the tap, the published screen
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
for i, tp in enumerate(ph["pins"]):
    put(S, glint([1318 + i * 98, 1975 + i * 140], 0.5, 7, [0.2, 0.1]), tp, -0.3 + i * 0.15, 0.22)
put(S, TAP, ph["host"], 0, 0.5)
put(S, pitch(WHIP, 1.8), ph["published"], 0, 0.12)
put(S, glint([1046, 1568], 0.8, 4, [0.25, 0.15]), ph["published"] + 0.05, 0, 0.3)
# the end
put(S, thud(1.2, 90, 36, 4.0), U["endIn"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["endIn"] + 0.02, 0, 0.35)

# ----------------------------------------------------------------- music --
M = load("mixkit_357.wav")
# measured: a near-silent bar 27.0–27.75, the first full kick at 27.78
DROP_TRACK = 27.78
LAND = U["starts"][0]
OFF = DROP_TRACK - LAND  # track second at reel 0
mus = np.zeros((N, 2))
if OFF >= 0:
    seg = M[int(OFF * SR) :][:N]
    mus[: len(seg)] = seg
else:
    s0 = int(round(-OFF * SR))
    seg = M[: N - s0]
    mus[s0 : s0 + len(seg)] = seg
gain = np.interp(
    t,
    [
        0, 0.3, LAND - 0.05, LAND,
        D2["hook"] - 0.3, D2["hook"], D2["fold"] + 0.6, D2["fold"] + 1.1,
        D3["extend"] - 0.3, D3["extend"], D3["counter"], D3["counter"] + 0.5,
        U["question"] - 0.2, U["question"], U["sparr"] - 0.05, U["sparr"],
        U["endIn"], U["endIn"] + 0.6, END - 0.8, END,
    ],
    [
        0, 2.0, 2.0, 1.0,
        1.0, 0.4, 0.4, 1.0,
        1.0, 0.45, 0.45, 1.0,
        1.0, 0.3, 0.3, 1.15,
        1.15, 0.7, 0.7, 0.0,
    ],
)
mus = mus * gain[:, None]

for name, x in (("sfx.wav", S), ("music.wav", mus)):
    peak = np.max(np.abs(x))
    wavfile.write(os.path.join(OUT, name), SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
