"""SparrWaitReel sound. Real recordings where a thing really makes a sound (gloves, the bags,
the whooshes, the UI tap; Mixkit free licence), synthesis for the graphics (the clocks' ticks,
the glints, the low body under the stops) and a faint gym room tone.

Outputs, all 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands, the ticking clocks, the room
  music.wav  Mixkit 318, placed so its drop (track 20.2 s) lands on «سبار» (reel 32.92);
             its quiet intro sits under the deadlock, and the whole thing is cut dead on
             «مين رح يبدأ؟» (24.64) for a beat.
usage: python wait_sfx.py <cues.json> <samples dir> <out dir>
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
rng = np.random.default_rng(29)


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


def tick(d=0.035):
    """a clock's tick: a tiny wooden click"""
    t = tt(d)
    n = len(t)
    c = hip(rng.standard_normal(n), 2600) * np.exp(-t * 180)
    body = np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 220)
    return norm(c * 0.7 + body)


def glint(freqs, d, decay, amps):
    t = tt(d)
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in zip(freqs, amps)) * np.exp(-t * decay)
    return s * np.minimum(1, t / 0.008)


# ------------------------------------------------------------------ samples --
GLOVE = fade(trim(load("mk_2057.wav")[: int(0.5 * SR)]))
GLOVE2 = fade(trim(load("mk_2165.wav")[: int(0.45 * SR)]))
AIR = fade(trim(load("mk_2164.wav")[: int(0.35 * SR)]), 0.002, 0.12)
BAGHIT = fade(trim(load("mk_2056.wav")[: int(0.9 * SR)]), 0.002, 0.3)
WHIP = fade(trim(load("mk_1491.wav")), 0.002, 0.2)
TAP = fade(trim(load("mk_2568.wav")), 0.001, 0.03)

S = buf()

# the room: a faint low hum under the gym, gone when the floor becomes the map
t = np.arange(N) / SR
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
room *= np.interp(t, [0, 0.5, 32.8, 33.2, 41.0, 41.4, END], [0, 1, 1, 0, 0, 1, 1])[:, None]
S += room

# punches: air on every one; the touches are slow and get no air
for p in cues["punches"]:
    if p["slow"] > 1.5:
        continue
    k = 0.92 + 0.16 * rng.random()
    g = 0.06 * min(1.3, p["power"])
    put(S, pitch(AIR, k), p["t"] + 0.06, -0.2 if p["who"] == "H" else 0.2, g)

# every punch that reaches a bag
for b in cues["bag"]:
    put(S, pitch(BAGHIT, 0.94 + 0.12 * rng.random()), b["t"] - 0.02, (-0.3 if b["who"] in ("H", "A", "B", "E") else 0.3), 0.15 * b["k"])

# planted feet
for s in cues["steps"]:
    if s["t1"] < 0.3:
        continue
    tq = tt(0.07)
    st = np.sin(2 * np.pi * 92 * tq) * np.exp(-tq * 55) + 0.3 * lowp(rng.standard_normal(len(tq)), 2400) * np.exp(-tq * 90)
    put(S, st, s["t1"] - 0.012, -0.1 if s["who"] == "H" else 0.1, 0.07)

# the glove touches: leather on leather, soft, and a small bright glint
for tc in cues["touches"]:
    put(S, pitch(GLOVE2, 1.05), tc - 0.02, 0.0, 0.42)
    put(S, glint([1318, 1975], 0.5, 7, [0.2, 0.1]), tc, 0.0, 0.22)

for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)

# ------------------------------------------------------------- the clocks --
# a tick every second wherever a clock is on screen; several clocks = a quiet cluster
def ticks(t0, t1, n=1, pan=0.0, gain=0.15):
    tq = np.ceil(t0)
    while tq < t1:
        for i in range(n):
            put(S, tick(), tq + i * 0.011, pan + (i - (n - 1) / 2) * 0.25, gain * (1 if i == 0 else 0.6))
        tq += 1.0


ticks(0.0, 2.26, 3, 0, 0.17)
ticks(2.3, 5.1, 1, -0.1, 0.17)
ticks(5.35, 7.5, 1, 0.1, 0.17)
# W6: the clocks come back one by one (a glint each), then tick together, then stop dead
for i, c in enumerate(cues["clocks6"]):
    put(S, glint([1760 + i * 90, 2640 + i * 120], 0.35, 9, [0.18, 0.08]), c, -0.4 + i * 0.16, 0.2)
ticks(22.5, cues["stop"], 3, 0, 0.18)
put(S, thud(1.6, 70, 32, 3.0), cues["stop"], 0, 0.6)  # «مين رح يبدأ؟»
# W7: the neighbour's clock, then the hero's
nr = cues["near"]
ticks(nr["stop"] + 0.3, nr["you"], 1, 0.15, 0.1)
ticks(nr["you"] + 0.5, nr["rise"], 1, -0.15, 0.1)
put(S, glint([1046, 1568], 0.9, 4, [0.22, 0.12]), nr["rise"] + 0.1, 0, 0.28)  # his hands come up

# ------------------------------------------------------------- graphics --
put(S, tock(1400, 0.1), 9.8, 0.2, 0.16)  # «يلا نلعب راونز؟» pops
put(S, glint([1318, 1975], 0.6, 6, [0.25, 0.12]), cues["step"]["ring"], -0.1, 0.26)  # the first step marked
put(S, tock(1100, 0.12), 19.72, 0, 0.14)  # «مش غلط»
put(S, glint([880, 1320], 0.6, 5, [0.2, 0.1]), nr["tag"], 0.2, 0.2)  # «قريب منك»
put(S, thud(0.5, 120, 55, 10), nr["youTag"], 0, 0.3)  # «أنت»
# the name on «سبار»
put(S, thud(1.2, 90, 36, 4.0), nr["sparr"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), nr["sparr"] + 0.02, 0, 0.4)
# the phone: it lands, the pins ping, the taps, the published screen, the send
ph = cues["phone"]
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
for i, tp in enumerate(ph["pins"]):
    put(S, glint([1318 + i * 98, 1975 + i * 140], 0.5, 7, [0.2, 0.1]), tp, -0.3 + i * 0.15, 0.22)
put(S, TAP, ph["host"], 0, 0.5)
put(S, pitch(WHIP, 1.8), ph["published"], 0, 0.12)
put(S, glint([1046, 1568], 0.8, 4, [0.25, 0.15]), ph["published"] + 0.05, 0, 0.3)
for i, tp in enumerate((39.25, 39.65, 40.05)):
    put(S, glint([784 + i * 60, 1175 + i * 90], 0.7, 4, [0.18, 0.1]), tp, -0.2 + i * 0.2, 0.18)
put(S, TAP, ph["send"], 0, 0.5)
put(S, glint([1318, 1975, 2637], 0.8, 4, [0.22, 0.12, 0.08]), ph["send"] + 0.05, 0, 0.3)
# the two invitations named, and the end
put(S, thud(0.4, 120, 60, 12), 41.85, -0.2, 0.26)
put(S, thud(0.4, 140, 70, 12), 43.4, 0.2, 0.26)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), 46.25, 0, 0.3)

# ----------------------------------------------------------------- music --
M = load("mixkit_318.wav")
DROP_TRACK = 20.2
OFF = DROP_TRACK - nr["sparr"]  # track second at reel 0 (negative: silence first)
mus = np.zeros((N, 2))
s0 = int(round(-OFF * SR))  # reel sample where the track starts
seg = M[: N - s0]
mus[s0 : s0 + len(seg)] = seg
# the intro is quiet: bring it up under the deadlock; cut dead on the question; the drop carries itself
gain = np.interp(
    t,
    [0, 12.6, 12.8, 24.5, cues["stop"], cues["stop"] + 1.1, cues["stop"] + 1.6, nr["sparr"] - 0.05, nr["sparr"], 46.3, END],
    [0, 0, 2.4, 2.4, 0.0, 0.0, 2.2, 2.2, 1.0, 1.0, 0.0],
)
mus = mus * gain[:, None]

for name, x in (("sfx.wav", S), ("music.wav", mus)):
    peak = np.max(np.abs(x))
    wavfile.write(os.path.join(OUT, name), SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
