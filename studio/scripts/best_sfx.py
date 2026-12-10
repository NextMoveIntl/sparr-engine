"""SparrBestReel sound. NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes, the UI tap; Mixkit free licence), synthesis for the rest: the ghost's glass
note, the room's heartbeat while it waits, the counters, the pins.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python best_sfx.py <cues.json> <samples dir> <out dir> <vo48.wav>

THE VOICE COMES FIRST. Two rules, both read from the voice file itself:
  1. a hit that marks a word the reel exists for (the name, «أول واحد», «سوا») is only a soft
     touch on the word; its ring-out waits for the pause after the word (after()).
  2. the whole bed is keyed under the voice (duck()): wherever the voice is sounding, the bed is
     held at least DUCK_DB under it, 50 ms by 50 ms. In the pauses it is left alone.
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
rng = np.random.default_rng(2611)
K = cues["K"]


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

def ringing(d=1.1, f=3400.0):
    """the ear after the one that was meant: a thin tone that fades"""
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 1.007 * t)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.02)


def tick(f0=2100.0, d=0.03):
    """a clock's tick: dry and very short"""
    t = tt(d)
    return norm((np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 1.62 * t)) * np.exp(-t * 190))


def pat():
    """glove on glove, or a touch that only touches: the leather without the body"""
    return hip(pitch(GLOVE2, 1.35), 500)


def bell(d=1.9, f=1040.0):
    """the ring bell: struck metal, inharmonic, long"""
    t = tt(d)
    parts = [(1.0, 1.0, 2.2), (2.0, 0.55, 3.0), (2.76, 0.4, 4.2), (5.4, 0.22, 6.5)]
    s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dc) for k, a, dc in parts)
    return norm(s) * np.minimum(1, t / 0.002)


def chainrattle(d=0.5):
    """the bag's chain taking a shot: a handful of small bright links, not one note"""
    t = tt(d)
    s = np.zeros(len(t))
    for _ in range(9):
        f = 2600 + 3800 * rng.random()
        t0 = 0.12 * rng.random()
        e = np.where(t >= t0, np.exp(-(t - t0) * (26 + 30 * rng.random())), 0)
        s += np.sin(2 * np.pi * f * t) * e * (0.4 + 0.6 * rng.random())
    return norm(s)


def creakbag(d=0.9):
    """the hook taking the weight as it swings out"""
    t = tt(d)
    thr = np.sin(2 * np.pi * (54 + 16 * np.exp(-t * 5)) * t) * np.exp(-t * 4.5)
    n = band(rng.standard_normal(len(t)), 300, 1100) * np.exp(-t * 9) * 0.35
    return norm(thr + n)

S = np.zeros((N, 2))
t = np.arange(N) / SR

# ------------------------------------------------------------------ the voice --
BED = 0.5          # the gain kit/mix.sh gives the bed
DUCK_DB = 9.0      # the bed stays this far under the voice wherever the voice sounds
VOICED = -45.0     # dBFS over 50 ms: under this the voice is not sounding
_sr, VO = wavfile.read(sys.argv[4])
assert _sr == SR, _sr
VO = VO.astype(np.float64)
if np.abs(VO).max() > 2:
    VO /= 32768.0
if VO.ndim == 2:
    VO = VO.mean(1)
VO = np.concatenate([VO, np.zeros(max(0, N - len(VO)))])[:N]
HOP = 48  # 1 ms


def env_db(x, win=0.05):
    """RMS over a centred window, in dB, one value per ms"""
    n = int(win * SR)
    c = np.concatenate([[0.0], np.cumsum(x * x)])
    i = np.arange(0, len(x), HOP)
    a, b = np.clip(i - n // 2, 0, len(x)), np.clip(i + n // 2, 0, len(x))
    return 10 * np.log10((c[b] - c[a]) / np.maximum(1, b - a) + 1e-12)


VDB = env_db(VO)
_q = env_db(VO, 0.025) < VOICED
GAPS = []  # the pauses in the voice, 0.12 s and longer
_i = 0
while _i < len(_q):
    if _q[_i]:
        _j = _i
        while _j < len(_q) and _q[_j]:
            _j += 1
        if (_j - _i) >= 120:
            GAPS.append((_i / 1000, _j / 1000))
        _i = _j
    else:
        _i += 1


def after(tw):
    """the first moment the voice is out after the word that starts at tw"""
    for a, b in GAPS:
        if a > tw:
            return a + 0.02
    return tw


def duck(S):
    """hold the bed DUCK_DB under the voice wherever the voice sounds"""
    b = np.maximum(env_db(S[:, 0] * BED), env_db(S[:, 1] * BED))
    g = np.where(VDB > VOICED, np.minimum(0.0, VDB - DUCK_DB - b), 0.0)
    # close a little early and open slowly: min over 30 ms, then smooth
    k = 15
    gp = np.concatenate([np.zeros(k), g, np.zeros(k)])
    g = np.min(np.stack([gp[i : i + len(g)] for i in range(0, 2 * k + 1, 3)]), 0)
    w = np.exp(-0.5 * (np.arange(-30, 31) / 10.0) ** 2)
    g = np.convolve(g, w / w.sum(), mode="same")
    gs = np.interp(np.arange(len(S)), np.arange(len(g)) * HOP, 10 ** (g / 20))
    return S * gs[:, None], g
TT = cues["T"]
DA, DB, DC, DP, DG, DH, UI, EN = (cues[k] for k in ("DA", "DB", "DC", "DP", "DG", "DH", "UI", "END"))
PG = {name: at for at, name in cues["PAGES"]}


def heart(g=1.0):
    """two beats, the second softer: the room waiting"""
    return np.concatenate([thud(0.22, 70, 42, 16), np.zeros(int(0.04 * SR)), thud(0.3, 62, 38, 14) * 0.7]) * g


def wind(d, f0=180, f1=700):
    """the air over a city at night: slow, low, never still"""
    n = int(SR * d)
    x = band(rng.standard_normal(n), f0, f1)
    u = np.linspace(0, 1, n)
    return norm(x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * u * d)) * np.minimum(1, u * 6) * np.minimum(1, (1 - u) * 6))


# the room: a faint hum under the ring; held down while the ghost waits; the city's air under the
# map; nothing under the app (the voice and the taps only); a little under the end card
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.interp(
    t,
    [0, 0.3, TT["TG"] - 0.1, TT["TG"] + 0.3, TT["TUI"] - 0.4, TT["TUI"], TT["TH"] - 0.05, TT["TH"] + 0.2, TT["TEND"], TT["TEND"] + 0.4, END],
    [0.6, 1, 1, 0.5, 0.5, 0, 0, 1, 1, 0.25, 0.25],
)
S += room * lvl[:, None]
put(S, wind(TT["TUI"] - DG["crane"] + 0.3), DG["crane"], 0, 0.07)

# punches: air on every one (slow ones drawn out and quieter)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.065 * min(1.3, p["power"]) * (0.7 if p["slow"] > 1.2 else 1) * p["g"]
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], p["pan"], g)
# landed blows on a man. Under 0.05 a touch; over it leather and a low body; the ones that are
# meant (0.12+) get the deep body as well.
for p in cues["pushes"]:
    m = p["mag"]
    g = p["g"]
    if m < 0.05:
        put(S, pat(), p["t"] - 0.01, -p["pan"], 0.2 * g)
        continue
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, -p["pan"], 0.55 * min(1, m * 6) * g)
    put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, m * 6) * g)
    if m >= 0.12:
        put(S, body(0.8), p["t"], 0, min(0.6, 0.26 + (m - 0.12) * 2.2) * g)
        put(S, pitch(GLOVE, 0.78), p["t"] - 0.01, -p["pan"] * 0.5, 0.42 * g)
    if m >= 0.19:
        put(S, thud(1.5, 70, 28, 4.8), p["t"], 0, 0.58 * g)
        put(S, ringing(), p["t"] + 0.05, 0, 0.1 * g)
        put(S, buzz(0.4, 74), p["t"] + 0.02, 0, 0.14 * g)
for p in cues["parries"]:
    put(S, pitch(GLOVE2, 1.25), p["t"] + 0.07, p["pan"], 0.34 * p["g"])
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, p["pan"], 0.2 * p["g"])
for p in cues["rolls"]:
    put(S, swish(0.4, 180, 600), p["t"] + 0.05, p["pan"], 0.24 * p["g"])
for p in cues["slips"]:
    put(S, swish(0.18, 300, 1000), p["t"] + 0.02, p["pan"], 0.16 * p["g"])
for p in cues["feints"]:
    put(S, swish(0.12, 500, 1500), p["t"] + 0.02, p["pan"], 0.12 * p["g"])
for s in cues["steps"]:
    if s["t1"] < 0.2:
        continue
    put(S, step(), s["t1"] - 0.012, s["pan"], 0.1 * s["g"])
for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)

# ----------------------------------------------- A · comfortable (0–TB) --
put(S, thud(1.3, 72, 30, 3.0), 0.02, 0, 0.42)
put(S, thud(0.9, 84, 34, 5.0), K["relaxed"], 0, 0.22)

# ----------------------------------------------- B · THE TURN: the ladder lights, rung by rung --
put(S, thud(1.6, 70, 28, 2.8), TT["TB"] + 0.02, 0, 0.46)
n = 5
for i in range(n):
    ts = DB["light"][0] + (n - 1 - i) / (n - 1) * (DB["light"][1] - DB["light"][0])
    put(S, tock(620 + i * 120, 0.13), ts + 0.05, 0.0, 0.22)
    put(S, glint([523 * (1 + 0.12 * i), 784 * (1 + 0.12 * i)], 0.5, 6, [0.18, 0.1]), ts + 0.05, 0, 0.12)
put(S, buzz(0.5, 76), DB["missing"], 0, 0.14)
put(S, tick(1500, 0.03), DB["missing"] + 0.06, 0, 0.12)

# ----------------------------------------------- C · the four on the rungs --
put(S, thud(1.0, 82, 34, 4.5), TT["TC"] + 0.02, 0, 0.32)
for i, ta in enumerate(DC["arrive"]):
    put(S, tock(640 + i * 90, 0.11), ta, -0.3 + 0.2 * i, 0.2)
for i, tn in enumerate(DC["nums"]):
    put(S, tick(1500 + i * 120, 0.03), tn, -0.3 + 0.2 * i, 0.1)

# ----------------------------------------------- D · nobody bothers you --
put(S, thud(1.0, 82, 34, 4.5), TT["TD"] + 0.02, 0, 0.3)

# ------------------------------------------------ P · three partners --
put(S, thud(1.0, 82, 34, 4.5), TT["TP"] + 0.02, 0, 0.3)
for i, ts in enumerate([DP["boxes"]] + cues["SWAPS"]):
    put(S, tock(760 + i * 130, 0.12), ts + 0.02, 0.25 - i * 0.25, 0.24)
    put(S, thud(0.5, 100, 44, 9), ts + 0.02, 0, 0.2)
for i, tq in enumerate(DP["q"]):
    put(S, buzz(0.26, 110 + i * 10), tq + 0.02, -0.25, 0.13)

# ------------------------------------------------- G · the roof lifts; the city is full of ladders --
put(S, thud(1.4, 74, 30, 3.2), TT["TG"] + 0.02, 0, 0.36)
put(S, riser(2.3, 110, 900), DG["crane"], 0, 0.16)
put(S, thud(1.6, 66, 28, 2.6), DG["reveal"][0] + 0.2, 0, 0.3)
for i in range(6):
    put(S, tock(600 + i * 70, 0.12), K["minutes"] + 0.15 + i * 0.2, -0.4 + 0.16 * i, 0.16)
put(S, glint([523, 784, 1046], 1.6, 2.4, [0.2, 0.13, 0.09]), DG["farOn"] + 0.1, -0.3, 0.2)
n = 12
for i in range(n):
    u = i / (n - 1)
    put(S, tick(900 + 700 * u, 0.03), DG["line"][0] + u * (DG["line"][1] - DG["line"][0]), 0.25 - 0.4 * u, 0.12)
put(S, buzz(0.5, 80), DG["q"], -0.2, 0.14)
put(S, thud(0.8, 86, 36, 6), DG["q"], 0, 0.14)
# «هاد Sparr»: the first time the name is said. It is heard clean: only a soft touch as the line
# lands on the word; the hit and its ring wait for the 0.4 s of silence after the name.
NAMED = after(DG["connect"])
put(S, thud(0.5, 90, 40, 9), DG["connect"], 0, 0.12)
put(S, thud(1.4, 90, 34, 3.6), NAMED, 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.8, 2.2, [0.2, 0.14, 0.1]), NAMED + 0.02, 0, 0.42)
for i in range(3):
    put(S, tock(700 + i * 110, 0.12), DG["boxes"] + i * 0.13, 0.25 - i * 0.25, 0.26)
put(S, thud(0.7, 100, 42, 7), DG["boxes"], 0, 0.3)
put(S, buzz(0.4, 84), DG["third"], 0, 0.12)
put(S, thud(1.0, 80, 34, 5), DG["third"], 0, 0.18)
put(S, tock(1250, 0.12), DG["third"] + 0.02, -0.25, 0.2)

# ---------------------------------------------------------------- the app --
def page(at, g=0.16):
    put(S, swish(0.4, 400, 1600), at + 0.02, 0, g)


def tap(at):
    put(S, TAP, at, 0, 0.5)
    put(S, glint([1046, 1568], 0.5, 6, [0.2, 0.1]), at + 0.03, 0, 0.22)


def stepbox(at, i):
    put(S, tock(1000, 0.1), at, 0, 0.24)
    put(S, thud(0.6, 100, 42, 8), at, 0, 0.16)
    put(S, glint([784 * (1 + 0.12 * i), 1175 * (1 + 0.12 * i)], 0.5, 6, [0.18, 0.1]), at + 0.02, 0, 0.16)


put(S, pitch(WHIP, 1.2), TT["TUI"] - 0.3, 0, 0.22)
# one
stepbox(cues["STEPS"][0], 0)
tap(K["open"])
put(S, swish(0.45, 300, 1500), K["open"] + 0.06, 0, 0.2)
put(S, thud(0.6, 96, 44, 8), K["open"] + 0.4, 0, 0.2)
for i in range(3):
    put(S, glint([1320 * (1 + 0.12 * i), 1980 * (1 + 0.12 * i)], 0.45, 7, [0.2, 0.1]), UI["pingPlayers"] + i * 0.1, -0.2 + 0.2 * i, 0.16)
for i in range(6):
    put(S, tick(1500 + i * 90, 0.03), UI["pingSessions"] + i * 0.07, -0.3 + 0.12 * i, 0.14)
put(S, glint([523, 784], 1.0, 3.5, [0.2, 0.12]), UI["radius"], 0, 0.2)
page(PG["profile"])
for i, tc in enumerate(UI["chips"]):
    put(S, tock(820 + i * 130, 0.1), tc, 0.25 - i * 0.25, 0.24)
# two
stepbox(cues["STEPS"][1], 1)
page(PG["session"])
put(S, tick(1700, 0.03), K["session"] - 0.05, 0, 0.14)
tap(UI["joinTap"])
put(S, glint([1046, 1568, 2093], 0.9, 4, [0.2, 0.14, 0.1]), UI["joinTap"] + 0.06, 0, 0.22)
put(S, tock(620, 0.14), K["notFound"], 0, 0.2)
tap(UI["hostTap"])
page(PG["host"])
for i, tr in enumerate(UI["rows"]):
    put(S, tock(820 + i * 130, 0.1), tr, 0.15 - i * 0.3, 0.24)
page(PG["what"])
for i, tl in enumerate(UI["levels"]):
    put(S, tock(700 + i * 160, 0.1), tl, 0, 0.2 + 0.04 * i)
    put(S, thud(0.4 + 0.2 * i, 110 - i * 14, 46 - i * 5, 10 - i * 2), tl, 0, 0.1 + 0.04 * i)
# «حرب» is heard first; the weight of it lands in the pause after the word
put(S, thud(0.8, 82, 36, 6), after(UI["levels"][2]), 0, 0.3)
page(PG["invite"])
for i, tc in enumerate(UI["checks"]):
    put(S, glint([880 * 2 ** (i * 2 / 12), 1320 * 2 ** (i * 2 / 12)], 0.4, 8, [0.2, 0.1]), tc, -0.3 + 0.15 * i, 0.16)
tap(UI["sendTap"])
# three
stepbox(cues["STEPS"][2], 2)
put(S, buzz(0.36, 84), cues["STEPS"][2] + 0.02, 0, 0.14)
page(PG["map3"], 0.14)
# «وتلاقيها فاضية»: every pin goes, and it is quiet
put(S, faller(0.9, 1500, 160), UI["vanish"][0], 0, 0.16)
put(S, thud(1.3, 64, 28, 3.2), after(UI["vanish"][1]), 0, 0.3)
n = 8
for i in range(n):
    put(S, tick(760 + (i % 3) * 60, 0.035), UI["hidden"][0] + i / n * (UI["hidden"][1] - UI["hidden"][0]), -0.4 + 0.1 * i, 0.1)
# «إنك أول واحد»: your pin, on an empty map
# the pin sets down softly under the words; it rings once «أول واحد» is out
YOU = after(UI["you"] + 0.2)
put(S, step(1.0), UI["you"] + 0.2, 0, 0.16)
put(S, thud(0.5, 92, 40, 9), UI["you"] + 0.2, 0, 0.12)
put(S, thud(1.1, 92, 36, 4.2), YOU, 0, 0.4)
put(S, glint([1046, 1568, 2093], 1.2, 3.2, [0.2, 0.14, 0.1]), YOU + 0.02, 0, 0.36)
put(S, tock(1000, 0.1), cues["STEP3"], 0, 0.2)
# «ابعت هالريل لنفس الأربع شباب»: four sends, four pins, one rising ladder
for i, tl in enumerate(UI["land"]):
    put(S, swish(0.45, 500, 1800), tl - 0.5, -0.3 + 0.2 * i, 0.13)
    f = 659 * 2 ** ([0, 3, 5, 8][i] / 12)
    put(S, glint([f, f * 1.5, f * 2], 0.7, 4.5, [0.22, 0.13, 0.08]), tl, -0.3 + 0.2 * i, 0.26)
    put(S, step(0.8), tl, -0.3 + 0.2 * i, 0.16)
# «سوا»: the same: a touch on the word, the chord after it
SAWA = after(UI["together"])
put(S, thud(0.5, 88, 40, 9), UI["together"], 0, 0.12)
put(S, thud(1.1, 88, 36, 4.4), SAWA, 0, 0.36)
put(S, glint([659, 988, 1319, 1976], 1.2, 3.2, [0.2, 0.15, 0.12, 0.08]), SAWA + 0.02, 0, 0.36)
# the one session
tap(UI["host2Tap"])
page(PG["host2"])
put(S, tock(820, 0.1), K["session2"] - 0.05, 0, 0.22)
put(S, tock(900, 0.1), K["tomorrow"] - 0.05, 0, 0.2)
for i in range(5):
    put(S, tick(1400 + i * 120, 0.025), UI["dayRoll"] + i * 0.045, 0, 0.14)
put(S, glint([1175, 1760, 2349], 0.8, 4.5, [0.22, 0.14, 0.09]), UI["dayRoll"] + 0.26, 0, 0.26)

# ----------------------------------- H · everyone joins one session --
put(S, thud(1.1, 80, 34, 4.2), TT["TH"] + 0.02, 0, 0.34)
put(S, tock(700, 0.16), DH["spot"] + 0.1, -0.25, 0.24)
for i, tj in enumerate(DH["joins"]):
    f = 659 * 2 ** ([0, 3, 5, 8, 12][i] / 12)
    put(S, glint([f, f * 1.5, f * 2], 0.7, 4.5, [0.22, 0.13, 0.08]), tj, -0.3 + 0.15 * i, 0.24)
    put(S, step(0.9), tj - 0.05, -0.3 + 0.15 * i, 0.2)
put(S, thud(0.9, 96, 40, 5.5), DH["joins"][4], 0, 0.4)
put(S, glint([659, 988, 1319, 1976], 1.4, 2.8, [0.2, 0.15, 0.12, 0.08]), DH["joins"][4] + 0.02, 0, 0.34)

# ---------------------------------------------------------------- the end --
# the end card: the cut's thud falls in the pause before the name, the ring after it
put(S, thud(1.3, 90, 36, 3.8), EN["in"] - 0.06, 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.6, [0.2, 0.14, 0.1]), after(EN["word"]) + 0.02, 0, 0.4)
for i in range(5):
    put(S, tick(1800 + (i % 2) * 150, 0.022), EN["search"] + 0.2 + i * (EN["free"] - 0.12 - EN["search"] - 0.2) / 5, 0, 0.16)
put(S, tock(900, 0.12), EN["free"], 0, 0.26)
put(S, thud(0.7, 100, 42, 7), EN["free"], 0, 0.18)
put(S, tock(820, 0.1), EN["apple"], -0.2, 0.22)
put(S, tock(980, 0.1), EN["google"], 0.2, 0.22)
put(S, thud(0.9, 90, 38, 5.0), EN["ask"] - 0.1, 0, 0.26)
put(S, glint([784, 1175], 1.0, 3.5, [0.18, 0.1]), EN["line"] + 0.1, 0, 0.16)

peak = np.max(np.abs(S))
S = S / max(peak, 1e-9) * 0.89
S, gdb = duck(S)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, S.astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
print("named", round(NAMED, 2), "you", round(YOU, 2), "sawa", round(SAWA, 2), "| ducked more than 3 dB for", round(float(np.mean(gdb < -3)) * END, 1), "s, deepest", round(float(gdb.min()), 1), "dB")
