"""SparrDetailsReel sound. Real recordings where a thing really makes a sound (gloves, the bag,
the whooshes, the UI tap; Mixkit free licence), synthesis for the graphics (ticks, glints, the
bell, the low body under a landed blow) and a faint gym room tone.

Outputs, all 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
  music.wav  Mixkit 768 «Hip-Hop Beat» (Mauro Urbina), placed so its drop lands on «أولاً»;
             its quiet intro runs under the hook, it ducks under the slow-motion beat and the
             tired corner, lifts on «سبار», and fades under the end card.
usage: python details_sfx.py <cues.json> <samples dir> <out dir>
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
rng = np.random.default_rng(31)
U = cues["U"]
D1, D2, D3, D4, D5, D7 = cues["D1"], cues["D2"], cues["D3"], cues["D4"], cues["D5"], cues["D7"]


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


def swish(d=0.22, f0=300, f1=900):
    """a body moving fast through air: a low, soft whoosh"""
    n = int(SR * d)
    x = rng.standard_normal(n)
    y = band(x, f0, f1) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.3
    return norm(y)


def click(d=0.06):
    """a mechanical button: a bright snap and a tiny body"""
    t = tt(d)
    n = len(t)
    c = hip(rng.standard_normal(n), 2200) * np.exp(-t * 160)
    body = np.sin(2 * np.pi * 420 * t) * np.exp(-t * 90)
    return norm(c * 0.8 + body * 0.6)


# ------------------------------------------------------------------ samples --
GLOVE = fade(trim(load("mk_2057.wav")[: int(0.5 * SR)]))
GLOVE2 = fade(trim(load("mk_2165.wav")[: int(0.45 * SR)]))
AIR = fade(trim(load("mk_2164.wav")[: int(0.35 * SR)]), 0.002, 0.12)
BAGHIT = fade(trim(load("mk_2056.wav")[: int(0.9 * SR)]), 0.002, 0.3)
WHIP = fade(trim(load("mk_1491.wav")), 0.002, 0.2)
TAP = fade(trim(load("mk_2568.wav")), 0.001, 0.03)

S = buf()
t = np.arange(N) / SR

# the room: a faint low hum under the gym, gone when the floor becomes the map
ph = U["phone"]
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
room *= np.interp(t, [0, 0.5, ph["in"] - 0.3, ph["in"], ph["out"], ph["out"] + 0.4, END], [0, 1, 1, 0, 0, 1, 1])[:, None]
S += room

# punches: air on every one (slow ones are drawn out and quieter; the ghost's are a whisper)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.07 * min(1.3, p["power"]) * (0.45 if p["ghost"] else 1) * (0.7 if p["slow"] > 1.2 else 1)
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], -0.2 if p["who"] == "H" else 0.2, g)

# every landed blow: leather, and the low body under it
for p in cues["pushes"]:
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, -0.15 if p["who"] == "H" else 0.15, 0.55 * min(1, p["mag"] * 6))
    put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, p["mag"] * 6))

# parries: a short leather slap, brighter than a landed blow
for p in cues["parries"]:
    put(S, pitch(GLOVE2, 1.25), p["t"] + 0.07, -0.1, 0.42)

# pulls and rolls: the body moving through air
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, -0.1, 0.22)
for p in cues["rolls"]:
    put(S, swish(0.4, 180, 600), p["t"] + 0.05, -0.1, 0.26)

# the bag
for b in cues["bag"]:
    put(S, pitch(BAGHIT, 0.94 + 0.12 * rng.random()), b["t"] - 0.02, -0.2, 0.16 * b["k"])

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
# the hook: the five boxes land, the years tick up, box five glows
for i in range(5):
    put(S, tock(900 + i * 120, 0.1), U["five"] + i * 0.08, -0.4 + i * 0.2, 0.14)
yt = U["years"]
while yt < U["yearsOut"] - 0.3:
    put(S, tock(1500, 0.05), yt, 0.1, 0.1)
    yt += 0.22
put(S, glint([880, 1320, 1760], 1.2, 3, [0.2, 0.12, 0.08]), U["last"], 0, 0.3)
put(S, thud(0.9, 90, 38, 5), U["change"], 0, 0.4)
# every detail lands with a low body and its box ticking red
for i, st in enumerate(U["starts"]):
    put(S, thud(0.6, 110, 44, 8), st, 0, 0.42)
    put(S, tock(1100 + i * 60, 0.1), st + 0.04, 0, 0.18)
# detail 1
put(S, tock(700, 0.14), D1["stop"], 0, 0.2)  # «دفاع بس»
put(S, click(), U["button"], -0.1, 0.6)  # the button
put(S, glint([1318, 1975], 0.5, 7, [0.2, 0.1]), U["button"] + 0.02, -0.1, 0.22)
put(S, tock(900, 0.1), U["defend"], -0.2, 0.14)
put(S, tock(1200, 0.1), U["attack"], 0.2, 0.14)
put(S, glint([1046, 1568, 2093], 1.2, 3, [0.22, 0.14, 0.08]), U["instant"] + 0.3, 0, 0.3)  # the two words become one
put(S, tock(1400, 0.1), D1["still"], 0.2, 0.16)
# detail 2
lk = D2["lock"] - 0.3
while lk < D2["lock"]:
    put(S, tock(2100, 0.035), lk, 0.0, 0.07)
    lk += 0.05
put(S, thud(0.5, 140, 60, 10), D2["lock"], 0, 0.3)
put(S, tock(700, 0.14), D2["hook1"] + 0.2, 0, 0.2)  # «مكشوف»
put(S, tock(1300, 0.1), D2["hook2"] + 0.19, 0.2, 0.16)  # «فاتت»
put(S, glint([880, 1320], 0.6, 5, [0.2, 0.1]), D2["place"], 0, 0.2)
put(S, glint([1318, 1975], 0.6, 6, [0.22, 0.1]), D2["cont"], 0, 0.24)
# detail 3
put(S, glint([1046, 1568], 0.5, 7, [0.2, 0.1]), D3["feet"], -0.2, 0.22)
put(S, glint([1046, 1568], 0.5, 7, [0.2, 0.1]), D3["feet"] + 0.1, 0.2, 0.22)
put(S, tock(800, 0.12), D3["line"], 0, 0.16)
put(S, tock(1400, 0.1), D3["outside"], 0, 0.16)
put(S, glint([784, 1175, 1568], 0.9, 4, [0.22, 0.12, 0.08]), D3["angle"], 0, 0.3)
put(S, tock(700, 0.12), D3["ghost"], 0, 0.14)
put(S, thud(0.8, 90, 40, 6), U["angleBig"], 0, 0.36)
# detail 4
put(S, pitch(WHIP, 1.6), U["half"], 0, 0.2)
put(S, thud(0.5, 110, 50, 10), U["half"] + 0.3, 0, 0.3)
put(S, glint([1046, 1568], 0.6, 5, [0.2, 0.1]), D4["ghostIn"], 0.2, 0.22)
for i, c in enumerate(U["counters"]):
    put(S, glint([1318 + i * 98, 1975 + i * 140], 0.5, 7, [0.2, 0.1]), c, -0.3 + i * 0.3, 0.22)
# detail 5: the bell, the pick, the three reps, the tired corner
for i in range(2):
    put(S, bell(1.8), D5["round"] + i * 0.3, 0.25, 0.2)
put(S, thud(0.5, 120, 55, 10), U["pickOne"], 0, 0.3)
put(S, glint([1046, 1568], 0.6, 5, [0.22, 0.12]), U["threeTimes"], 0, 0.22)
for i, r in enumerate(U["reps"]):
    put(S, glint([1318 + i * 120, 1975 + i * 180], 0.6, 5, [0.25, 0.12]), r, 0.1, 0.3)
for i in range(3):
    put(S, bell(1.6, 1250), D5["tired"] + i * 0.25, 0.25, 0.2 * (1 - i * 0.1))
put(S, thud(1.4, 70, 32, 3.5), D5["tired"], 0, 0.5)
put(S, tock(600, 0.16), U["learned"], 0, 0.2)
# the name on «سبار»
put(S, thud(1.2, 90, 36, 4.0), U["sparr"], 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["sparr"] + 0.02, 0, 0.4)
# the phone: it lands, the pins ping, the taps, the published screen, the join
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
for i, tp in enumerate(ph["pins"]):
    put(S, glint([1318 + i * 98, 1975 + i * 140], 0.5, 7, [0.2, 0.1]), tp, -0.3 + i * 0.15, 0.22)
put(S, TAP, ph["host"], 0, 0.5)
put(S, pitch(WHIP, 1.8), ph["published"], 0, 0.12)
put(S, glint([1046, 1568], 0.8, 4, [0.25, 0.15]), ph["published"] + 0.05, 0, 0.3)
put(S, pitch(WHIP, 1.8), ph["session"], 0, 0.12)
put(S, TAP, ph["join"], 0, 0.5)
put(S, glint([1318, 1975, 2637], 0.8, 4, [0.22, 0.12, 0.08]), ph["join"] + 0.05, 0, 0.3)
# different people: a glint per man
for i, tg in enumerate(D7["tags"]):
    put(S, glint([880 + i * 110, 1320 + i * 160], 0.7, 4, [0.2, 0.1]), tg, -0.3 + i * 0.3, 0.22)
# the send, the picker, the end
put(S, tock(1100, 0.12), U["send"], 0, 0.18)
put(S, pitch(WHIP, 1.5), U["sendOut"] - 0.35, 0.3, 0.16)
pk = U["choose"]
i = 0
while pk < U["choose"] + 1.3:
    put(S, tock(1500, 0.04), pk, 0, 0.08)
    pk += 0.06 + i * 0.012
    i += 1
put(S, thud(0.5, 120, 55, 10), U["choose"] + 1.3, 0, 0.3)
put(S, thud(1.2, 90, 36, 4.0), U["endIn"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["endIn"] + 0.02, 0, 0.35)

# ----------------------------------------------------------------- music --
M = load("mixkit_768.wav")
# the drop: the first big low-band jump after the intro
# measured: a riser swells 20.2-20.6, the first full kick lands at 21.30
DROP_TRACK = 21.30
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
        D1["still"] - 0.4, D1["still"], D1["stillOut"], D1["stillOut"] + 0.6,
        D5["tired"] - 0.2, D5["tired"], D5["learnedOut"], D5["learnedOut"] + 0.5,
        U["sparr"] - 0.05, U["sparr"],
        U["endIn"], U["endIn"] + 0.6, END - 0.8, END,
    ],
    [
        0, 2.6, 2.6, 1.0,
        1.0, 0.45, 0.45, 1.0,
        1.0, 0.35, 0.35, 1.0,
        1.0, 1.15,
        1.15, 0.7, 0.7, 0.0,
    ],
)
mus = mus * gain[:, None]

for name, x in (("sfx.wav", S), ("music.wav", mus)):
    peak = np.max(np.abs(x))
    wavfile.write(os.path.join(OUT, name), SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
