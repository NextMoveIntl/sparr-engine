"""SparrRememberReel sound. Real Mixkit recordings where a thing really makes a sound (glove
impacts on the footage cuts, the UI tap, the whip under the sweep), synthesis for the graphics
(pin pings, the hub thuds, the counter, the publish chime, the riser that cuts dead on «بعض»).

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
  music.wav  Mixkit 399 «Billy the Kid» (Arulo, free licence, new to the account), in two
             splices: its drop (track 12.79, measured) lands on «Sparr» (2.85); it ducks on
             «بس» (10.48), is OUT from the breath before «ما لقيت حدا؟» until «اعمل» (26.73),
             where it re-enters on the kick at track 51.19; almost gone under the share frame;
             back full on «Sparr» (48.98, kick 73.51); fades under the end card.
usage: python remember_sfx.py <cues.json> <samples dir> <music mp3> <out dir>
"""
import json, os, subprocess, sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample, sosfilt

SR = 48000
cues = json.load(open(sys.argv[1], encoding="utf-8"))
SD = sys.argv[2]
MUSIC = sys.argv[3]
OUT = sys.argv[4]
END = cues["end"]
N = int(SR * END)
rng = np.random.default_rng(1400)
K = cues["K"]
S = cues["SOUND"]


def load(name):
    sr, x = wavfile.read(os.path.join(SD, name))
    x = x.astype(np.float64)
    if np.abs(x).max() > 2:
        x /= 32768.0
    assert sr == SR, (name, sr)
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


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def trim(x, thresh=0.02):
    a = np.abs(x).max(1) if x.ndim == 2 else np.abs(x)
    i = int(np.argmax(a > thresh * a.max()))
    return x[max(0, i - int(0.002 * SR)) :]


def pitch(x, k):
    return resample(x, int(len(x) / k), axis=0)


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


def ping(f=1760.0, d=0.5):
    """a map pin: a soft sine blip with a short bright tail"""
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.25 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 22)
    return norm(s * np.minimum(1, t / 0.004))


def tick():
    """one account arriving: a tiny high click"""
    f = 2800 + rng.random() * 2200
    return glint([f, f * 1.5], 0.05, 90, [1, 0.3])


def swish(d=0.22, f0=300, f1=900):
    n = int(SR * d)
    x = rng.standard_normal(n)
    y = band(x, f0, f1) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.3
    return norm(y)


def riser(d=1.0, f0=200, f1=1600):
    n = int(SR * d)
    x = rng.standard_normal(n)
    u = np.linspace(0, 1, n)
    y = band(x, f0, f1) * (u**2.2)
    return norm(y)


def chime():
    """published: a three-note major chord, short"""
    out = np.zeros(int(SR * 0.9))
    for i, f in enumerate((1046.5, 1318.5, 1568.0)):
        s = glint([f, f * 2], 0.7, 6, [1, 0.25])
        o = int(i * 0.06 * SR)
        out[o : o + len(s)] += s[: len(out) - o] * 0.6
    return norm(out)


def sub(d=1.2, f=48):
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) * np.minimum(1, t / 0.01)


# ------------------------------------------------------------------ samples --
GLOVE = fade(trim(load("mk_2057.wav")[: int(0.5 * SR)]))
GLOVE2 = fade(trim(load("mk_2165.wav")[: int(0.45 * SR)]))
WHIP = fade(trim(load("mk_1491.wav")), 0.002, 0.2)
TAP = fade(trim(load("mk_2568.wav")), 0.001, 0.03)

X = buf()

# ---- the cuts: a glove on every footage cut, a tick on every UI cut
for t in cues["impacts"]:
    put(X, pitch(GLOVE, 0.95 + 0.1 * rng.random()), t - 0.01, 0, 0.5)
    put(X, thud(0.4, 120, 50, 12), t, 0, 0.28)
put(X, WHIP, K["sparr1"] - 0.18, 0, 0.3)
for t in cues["uiCuts"]:
    if abs(t - K["noOne"]) < 0.01:
        continue  # the silence stays clean
    put(X, tock(900, 0.1), t, 0.1, 0.16)

# ---- the world: accounts arriving, the counter, the hubs
t0, t1 = S["pinsFrom"], S["pinsTo"]
for _ in range(110):
    u = rng.random() ** 0.7
    put(X, tick(), t0 + u * (t1 - t0) + rng.random() * 0.02, rng.random() * 1.2 - 0.6, 0.05 + 0.04 * u)
put(X, glint([1568, 2349, 3136], 0.5, 9, [1, 0.5, 0.25]), S["counterLand"], 0, 0.22)
put(X, sub(1.0, 52), S["counterLand"], 0, 0.5)
for i, t in enumerate(S["hubsAt"]):
    put(X, thud(0.5, 150, 55, 9), t, (i % 2) * 0.3 - 0.15, 0.55)
    put(X, pitch(GLOVE2, 0.8), t - 0.005, 0, 0.18)
# the sweep: a whip, then the dot
put(X, pitch(WHIP, 0.8), S["sweep"] - 0.12, 0.3, 0.28)
put(X, ping(880, 0.8), S["dotAt"], 0, 0.3)
put(X, ping(1760, 0.5), S["dotAt"] + 0.9, 0, 0.12)

# ---- the real map: one ping per chip
for i in range(2):
    put(X, ping(1480 + 120 * i), K["players2"] + i * 0.08, -0.2 + 0.4 * i, 0.22)
put(X, ping(1760), K["players2"] + 0.16, 0.3, 0.2)
for i in range(6):
    put(X, ping(1975 + 90 * (i % 3), 0.35), K["activities"] + i * 0.07, rng.random() * 0.8 - 0.4, 0.14)
put(X, norm(swish(0.7, 400, 2200)) * np.linspace(1, 0.2, int(SR * 0.7))[:, None], K["around"], 0, 0.16)
put(X, tock(1300, 0.1), K["want"] + 0.12, 0, 0.14)
put(X, tock(1000, 0.1), K["find"] + 0.1, 0, 0.12)

# ---- the taps
for t in (K["join"] + 0.08, K["make"] + 0.06, K["publish"] - 0.1):
    put(X, TAP, t, 0, 0.6)
    put(X, thud(0.12, 200, 90, 40), t, 0, 0.12)
# the checked-in screen: a soft confirm
put(X, glint([1318.5, 1975], 0.4, 12, [1, 0.4]), K["joined"] + 0.05, 0, 0.14)
# the glow on the host button (silent scene: barely there)
put(X, ping(660, 1.0), S["glow"], -0.3, 0.09)
# the host sheet rises
put(X, swish(0.4, 250, 900), K["make"] + 0.16, 0, 0.2)
# the four rows
for i, t in enumerate((K["sport"], K["time"], K["place"], K["intensity"])):
    put(X, tock(1100 + 80 * i, 0.1), t + 0.05, 0.2, 0.15)
put(X, tock(1600, 0.08), K["intensity"] + 0.3, 0.2, 0.12)
# published
put(X, chime(), S["chime"], 0, 0.3)
# your chip, the seekers, the joins
put(X, ping(1320, 0.6), K["rest"] + 0.05, 0, 0.2)
for i, t in enumerate(S["seeks"]):
    put(X, ping(1760 + 200 * i, 0.4), t, -0.4 + 0.4 * i, 0.16)
for i, t in enumerate(S["joins"]):
    put(X, tock(1400 + 250 * i, 0.12), t, 0, 0.22)
    put(X, glint([2093 + 300 * i], 0.3, 14, [1]), t + 0.02, 0, 0.1)

# ---- the share frame
put(X, glint([1046.5, 1568], 0.6, 7, [1, 0.4]), S["minutes"], 0, 0.2)
r0, r1 = S["riser"]
put(X, riser(r1 - r0, 180, 2400), r0, 0, 0.22)
put(X, sub(0.6, 60), r1, 0, 0.3)  # cuts dead on «بعض»
put(X, tock(700, 0.14), S["gap"] + 0.45, 0, 0.14)  # the «؟»
# the line connects
put(X, glint([1318.5, 1760, 2637], 0.6, 8, [1, 0.5, 0.3]), S["connect"], 0, 0.24)
put(X, sub(1.0, 50), S["connect"], 0, 0.4)
# map3: pins alive, and the corner coming back
for i in range(7):
    put(X, ping(1480 + 130 * (i % 4), 0.4), K["if"] + 0.2 + i * 0.42, rng.random() * 0.8 - 0.4, 0.1)
put(X, glint([1046.5, 1318.5, 1568], 0.8, 6, [1, 0.5, 0.3]), S["cornerUp"], -0.5, 0.2)
put(X, norm(swish(0.6, 300, 1800)), K["youKnow"], 0, 0.1)

# a faint room tone under the footage, none under the app
room = lowp(rng.standard_normal((N, 2)), 220) * 0.02
tl = np.arange(N) / SR
env = np.interp(tl, [0, 0.4, K["sparr1"], K["sparr1"] + 0.05, K["so"], K["so"] + 0.3, K["if"], K["if"] + 0.2, END], [0, 1, 1, 0, 0, 1, 1, 0, 0])
X += room * env[:, None]

os.makedirs(OUT, exist_ok=True)
X = np.clip(X, -1, 1)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, X.astype(np.float32))

# ------------------------------------------------------------------- music --
tmp = os.path.join(OUT, "music_src.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", MUSIC, "-ac", "2", "-ar", str(SR), tmp], check=True)
sr, m = wavfile.read(tmp)
m = m.astype(np.float64)
if np.abs(m).max() > 2:
    m /= 32768.0

M = buf()


def splice(reel_t0, reel_t1, track_t0):
    a = int(reel_t0 * SR)
    b = int(reel_t1 * SR)
    s = int(track_t0 * SR)
    seg = m[s : s + (b - a)]
    M[a : a + len(seg)] += seg


# A: the drop (12.79) on «Sparr» 2.85 → offset 9.94; runs until the music is out
OFF_A = 12.79 - K["sparr1"]
splice(0, S["backAt"], OFF_A)
# B: re-enter on «اعمل» with the kick at 51.19, which puts the kick at 73.51 on «Sparr» 48.98
OFF_B = 51.19 - S["backAt"]
splice(S["backAt"], END, S["backAt"] + OFF_B)

# the envelope: the three holes the script asks for
pts = [
    (0, 0.75),
    (K["sparr1"] - 0.02, 0.75),
    (K["sparr1"], 1.0),
    (S["duckAt"], 1.0),
    (S["duckAt"] + 0.3, 0.38),
    (K["what"], 0.38),
    (K["what"] + 0.4, 0.8),
    (S["outAt"] - 0.5, 0.8),
    (S["outAt"] - 0.32, 0.0),
    (S["backAt"] - 0.01, 0.0),
    (S["backAt"], 1.0),
    (S["lowAt"], 1.0),
    (S["lowAt"] + 0.5, 0.22),
    (K["but2"], 0.22),
    (K["eachOther"], 0.06),
    (S["fullAt"] - 0.01, 0.06),
    (S["fullAt"], 1.0),
    (K["sparr4"], 1.0),
    (K["sparr4"] + 0.4, 0.7),
    (END - 2.5, 0.7),
    (END - 0.1, 0.0),
    (END, 0.0),
]
ge = np.interp(tl, [p[0] for p in pts], [p[1] for p in pts])
M *= ge[:, None]
M = np.clip(M, -1, 1)
wavfile.write(os.path.join(OUT, "music.wav"), SR, M.astype(np.float32))
os.remove(tmp)
print("sfx + music written", END, "s; offsets A", round(OFF_A, 2), "B", round(OFF_B, 2))
