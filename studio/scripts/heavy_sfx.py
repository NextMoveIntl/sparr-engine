"""SparrHeavyReel sound. NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes; Mixkit free licence, studio/kit/samples), synthesis for the rest: his
weight landing on empty mats (a low thud with the mat's slap on top), his forearm into your
guard, the two bells, the gym going dark on «بس», the feet, the marks on the floor.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python heavy_sfx.py <cues.json> <samples dir> <out dir> <vo48.wav>

THE VOICE COMES FIRST (the two rules of best_sfx.py, both read from the voice file itself):
  1. a hit that marks a word the reel exists for («Sparr») is only a soft touch on the word; its
     ring-out waits for the pause after the word (after()).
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
rng = np.random.default_rng(312)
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
BED = 0.65         # the gain the mix gives the bed (kit/mix.sh uses 0.5; this bed is sparser, see README)
DUCK_DB = 11.0     # the bed stays this far under the voice wherever the voice sounds
VOICED = -52.0     # dBFS over 50 ms: under this the voice is not sounding (low, so word tails are protected too)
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
DA, DD, DP1, DP2, DP3, DF, DG, DH, DA2, DJ, PH, U = (cues[k] for k in ("DA", "DD", "DP1", "DP2", "DP3", "DF", "DG", "DH", "DA2", "DJ", "PHONE", "U"))
slows = cues["slows"]


def landing():
    """his weight coming down on empty mats: a deep thud, the mat's short slap, no glove in it"""
    tq = tt(0.9)
    f = 34 + (82 - 34) * np.exp(-tq * 16)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tq * 5.0)
    n = int(SR * 0.06)
    slap = np.zeros(len(tq))
    slap[:n] = band(rng.standard_normal(n), 250, 1800) * np.exp(-np.arange(n) / SR * 70)
    return norm(low + 0.45 * slap)


def forearm():
    """his forearm into your guard: dull, low, leather on leather with weight behind it"""
    g = pitch(GLOVE2, 0.8).mean(1)
    b = thud(0.45, 96, 40, 9)
    n = max(len(g), len(b))
    return norm(0.6 * np.pad(g, (0, n - len(g))) + np.pad(b, (0, n - len(b))))


# the gym: a faint hum, lower in the slowed beat, nothing under the app, down under the end card
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.ones(N)
for a, b, r in slows:
    lvl *= 1 - 0.55 * np.clip((t - a) / 0.3, 0, 1) * np.clip((b + 0.3 - t) / 0.3, 0, 1)
lvl *= 1 - np.clip((t - TT["TP"] + 0.3) / 0.3, 0, 1) * np.clip((TT["TJ"] + 0.2 - t) / 0.2, 0, 1)
# «بس»: the lamps die and the room goes with them until the next cut
lvl *= 1 - 0.8 * np.clip((t - DD["turn"]) / 0.15, 0, 1) * np.clip((TT["TP1"] - t) / 0.1, 0, 1)
lvl *= 1 - 0.7 * np.clip((t - U["endIn"]) / 0.4, 0, 1)
S += room * lvl[:, None]

# ------------------------------------------------------------ every punch --
for h in cues["hits"]:
    tl, m, slow, pan, on = h["t"], h["mag"], h["slow"], h["pan"], h["on"]
    heavy_slow = slow > 1.6
    k = (0.92 + 0.16 * rng.random()) / (1 if not heavy_slow else min(2.6, slow * 0.55))
    if tl > 0.05 and on != "arm":
        # his shots move more air: the heavier man's air is lower and louder
        big = h["by"] == "a"
        put(S, pitch(AIR, k * (0.85 if big else 1)), tl - 0.13 * min(slow, 2.5), pan, (0.08 if big else 0.06) * (0.7 if heavy_slow else 1))
    if on == "air":
        continue
    if on == "arm":
        put(S, forearm(), tl, -pan, 0.3 + 1.2 * m)
        continue
    if on == "glove":
        put(S, pat(), tl - 0.01, -pan, 0.24 + 1.2 * m)
        put(S, thud(0.3, 130, 55, 14), tl, 0, 0.1 + m)
        continue
    if on == "body":
        put(S, pitch(GLOVE, 0.7), tl - 0.01, -pan, 0.5)
        put(S, thud(0.55, 92, 38, 7), tl, 0, 0.42)
        continue
    if on == "bag":
        put(S, pitch(GLOVE, 0.72), tl - 0.01, -0.1, 0.5 + 2.5 * m)
        put(S, thud(0.6, 95, 42, 8), tl, 0, 0.3 + 2.0 * m)
        put(S, chainrattle(0.5), tl + 0.03, -0.1, 0.06 + 0.5 * m)
        put(S, creakbag(0.9), tl + 0.3, -0.1, 0.05 + 0.4 * m)
        continue
    if m < 0.065:
        put(S, pat(), tl - 0.01, -pan, 0.24)
        put(S, thud(0.2, 140, 70, 22), tl, 0, 0.1)
        continue
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), tl - 0.01, -pan, 0.55 * min(1, m * 6))
    put(S, thud(0.4, 120, 50, 12), tl, 0, 0.3 * min(1, m * 6))
    if m >= 0.12:
        put(S, body(0.8), tl, 0, min(0.6, 0.26 + (m - 0.12) * 2.2))
        put(S, pitch(GLOVE, 0.78), tl - 0.01, -pan * 0.5, 0.42)
    if m >= 0.19:
        put(S, thud(1.5, 70, 28, 4.8), tl, 0, 0.5)
    if m >= 0.27:
        put(S, ringing(), tl + 0.05, 0, 0.1)
last = -9
for s in sorted(cues["steps"], key=lambda s: s["t"]):
    if s["t"] < 0.2 or s["t"] - last < 0.05:
        continue
    last = s["t"]
    # his feet are heavier than yours
    put(S, step(), s["t"] - 0.012, s["pan"], 0.15 if s["pan"] < 0 else 0.11)

# ----------------------------------------------- his weight on empty floor --
for l in cues["lands"]:
    put(S, landing(), l["t"] + 0.02, -0.15, 0.5)
    put(S, scuff(0.22), l["t"] + 0.05, -0.15, 0.06)

# ----------------------------------------------- slow motion: the air drawn in, a low floor --
for a, b, r in slows:
    put(S, riser(min(1.0, b - a), 140, 700), a - 0.05, 0, 0.12)
    put(S, thud(1.4, 60, 26, 3.0), a + 0.02, 0, 0.22)
    put(S, swish(0.3, 300, 1300), b - 0.1, 0, 0.14)

# ----------------------------------------------- A · frame 0 and the bell --
put(S, thud(1.3, 72, 30, 3.0), 0.02, 0, 0.36)
put(S, bell(1.9, 1040.0), DA["bell"], 0, 0.3)
put(S, bell(1.2, 1040.0), DA["bell"] + 0.42, 0, 0.16)

# ----------------------------------------------- D · «بس»: the house goes down --
put(S, thud(1.8, 58, 26, 2.4), DD["turn"] - 0.02, 0, 0.4)
put(S, faller(1.2, 900, 120), DD["turn"], 0, 0.1)
put(S, tock(620, 0.12), DD["stretch"] + 0.3, 0.15, 0.14)
for i in range(3):
    put(S, tock(760 + i * 130, 0.12), DD["boxes"] + i * 0.12 + 0.02, 0.25 - i * 0.25, 0.2)

# ----------------------------------------------- A · the push, drawn and struck --
put(S, swish(0.4, 220, 900), DA["arrow"], 0, 0.12)
put(S, buzz(0.42, 88.0), DA["strike"] + 0.02, 0, 0.16)

# ----------------------------------------------- P1 · his line, the empty spots, the send --
put(S, swish(0.5, 200, 800), DP1["line"][0], 0, 0.1)
put(S, glint([1175, 1760], 0.8, 4.5, [0.16, 0.1]), DP1["spots"] + 0.05, 0, 0.16)
put(S, tock(700, 0.12), DP1["sendIn"] + 0.02, 0, 0.16)

# ----------------------------------------------- P2 · his one line; your step, fast --
put(S, swish(0.6, 200, 800), DP2["line"][0], 0, 0.1)
for y in DP2["yours"]:
    put(S, swish(max(0.2, y[1] - y[0]), 700, 2600), y[0], 0.2, 0.12)

# ----------------------------------------------- G · the two noes --
put(S, swish(0.5, 220, 900), DG["runArrow"][0], 0, 0.1)
put(S, buzz(0.42, 88.0), DG["runArrow"][1] + 0.02, 0, 0.16)
put(S, swish(0.4, 220, 900), DG["tradeArrow"][0], 0, 0.1)
put(S, buzz(0.42, 82.0), DG["tradeArrow"][1] + 0.02, 0, 0.16)

# ----------------------------------------------- 1 2 3 · the tracker and the marks --
for kk in ("first", "second", "third"):
    put(S, glint([988, 1482], 0.7, 5, [0.2, 0.1]), K[kk] - 0.02, 0, 0.16)
for a0, a1, f0, f1 in DP2["arcs"]:
    put(S, swish(a1 - a0, 200, 900), a0, 0, 0.1)
put(S, tock(700, 0.12), DP3["count2"] + 0.12, 0, 0.16)
put(S, tock(830, 0.12), DP3["count3"] + 0.02, 0, 0.18)

# ----------------------------------------------- F · the proof --
put(S, tock(700, 0.12), DF["usyk"] + 0.02, 0.2, 0.14)
put(S, tock(640, 0.12), DF["joshua"] + 0.02, -0.2, 0.14)
put(S, tick(1800, 0.03), DF["year"] + 0.05, 0, 0.14)
put(S, swish(0.4, 300, 1200), DF["tall"], 0, 0.1)
put(S, thud(0.6, 84, 36, 7), DF["kilo"] + 0.04, 0, 0.22)
put(S, bell(1.9, 1040.0), DF["bell"], 0, 0.28)
for i in range(12):
    put(S, tick(1500 + 40 * i, 0.03), DF["rounds"][0] + (DF["rounds"][1] - DF["rounds"][0]) * i / 12, 0, 0.1)
for i, tj in enumerate(DF["judges"]):
    put(S, tock(760 + i * 110, 0.12), tj + 0.02, 0.25 - i * 0.25, 0.18)
put(S, glint([784, 1175, 1568], 1.0, 3.6, [0.2, 0.14, 0.1]), after(DF["points"]), 0, 0.2)

# ----------------------------------------------- H · the bag; A2 · back where it started --
put(S, thud(1.0, 82, 34, 4.5), TT["TH"] + 0.02, 0, 0.24)
put(S, thud(0.6, 76, 34, 6), TT["TA2"] + 0.02, 0, 0.18)

# ----------------------------------------------- P · the app --
put(S, thud(0.5, 90, 40, 9), TT["TP"] + 0.02, 0, 0.2)
SP = K["sparr"] + 0.36  # no pause after the word: the touch sits on the word's tail, under the duck
put(S, thud(1.1, 86, 34, 4.2), SP, 0, 0.36)
put(S, glint([1046, 1568, 2093], 1.4, 2.8, [0.2, 0.14, 0.1]), SP + 0.02, 0, 0.3)
put(S, WHIP, PH["in"] - 0.05, 0, 0.14)
for i, tp in enumerate(PH["pins"]):
    put(S, glint([1319 * (1 + 0.12 * i), 1976 * (1 + 0.12 * i)], 0.5, 6, [0.18, 0.1]), tp + 0.03, -0.2 + 0.2 * i, 0.16)
put(S, swish(0.3, 500, 2200), PH["profile"] - 0.05, 0, 0.14)
put(S, glint([1319, 1976], 0.6, 5, [0.2, 0.12]), PH["level"] + 0.03, 0, 0.18)
put(S, swish(0.3, 300, 1200), PH["out"] - 0.25, 0, 0.14)

# ----------------------------------------------- J · the end --
put(S, thud(0.6, 90, 40, 8), DJ["mark"] - 0.06, 0, 0.24)
SP2 = after(K["sparr2"])
put(S, glint([1046, 1568, 2093], 1.2, 3.0, [0.2, 0.14, 0.1]), SP2, 0, 0.24)
put(S, thud(1.3, 90, 36, 3.8), U["endIn"], 0, 0.44)
put(S, glint([1046, 1568, 2093], 1.6, 2.6, [0.2, 0.14, 0.1]), U["tagline"], 0, 0.32)

peak = np.max(np.abs(S))
S = S / max(peak, 1e-9) * 0.89
S, gdb = duck(S)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, S.astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
print("after(): sparr", round(SP, 2), "sparr2", round(SP2, 2))
print("ducked more than 3 dB for", round(float(np.mean(gdb < -3)) * END, 1), "s, deepest", round(float(gdb.min()), 1), "dB")
