"""SparrJabReel sound. NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes, the UI tap; Mixkit free licence, studio/kit/samples), synthesis for the rest:
the tape (a ratchet of ticks as the blade runs out, a click as it stops), the room stopping, the
red gap, the counters, the feet.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python jab_sfx.py <cues.json> <samples dir> <out dir> <vo48.wav>

THE VOICE COMES FIRST (the two rules of best_sfx.py, both read from the voice file itself):
  1. a hit that marks a word the reel exists for (the name, «أبعد», «سوا», «جاب») is only a soft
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
DA, DB, DC, DD, DE, DF, DG, DM, DJ, PH, U = (cues[k] for k in ("DA", "DB", "DC", "DD", "DE", "DF", "DG", "DM", "DJ", "PHONE", "U"))


def ratchet(d, n, f0=1700.0, f1=2600.0):
    """the blade running out of its case: n dry ticks, closer together at first, rising"""
    out = np.zeros(int(SR * (d + 0.06)))
    for i in range(n):
        u = (i / max(1, n - 1)) ** 1.25
        k = tick(f0 + (f1 - f0) * u, 0.02) * (0.6 + 0.4 * rng.random())
        s = int(u * d * SR)
        out[s : s + len(k)] += k
    return out


def lock():
    """the blade stopping: a small steel click and its spring"""
    t_ = tt(0.16)
    return norm(np.concatenate([tick(3100, 0.03), np.zeros(len(t_) - int(0.03 * SR))]) + 0.35 * np.sin(2 * np.pi * 5200 * t_) * np.exp(-t_ * 60))


def stopdown(d=1.0):
    """the room stopping: the air drawn out of it, a low floor under what is left"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    x = band(rng.standard_normal(n), 120, 900) * (1 - u) ** 2 * np.minimum(1, u * 40)
    return norm(x)


# the room: a faint hum under the ring; held down while the men are frozen; nothing under the app
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.ones(N)
for a, b in cues["freezes"]:
    lvl *= 1 - 0.75 * np.clip((t - a) / 0.3, 0, 1) * np.clip((b + 0.3 - t) / 0.3, 0, 1)
lvl *= 1 - np.clip((t - TT["TH"] + 0.3) / 0.3, 0, 1) * np.clip((TT["TJ"] + 0.2 - t) / 0.2, 0, 1)
lvl *= 1 - 0.7 * np.clip((t - DJ["endIn"]) / 0.4, 0, 1)
S += room * lvl[:, None]

# ------------------------------------------------------------ every punch --
for h in cues["hits"]:
    tl, m, slow, pan, on = h["t"], h["mag"], h["slow"], h["pan"], h["on"]
    heavy_slow = slow > 1.6
    # the air in front of it (drawn out and quieter when the picture is slowed)
    k = (0.92 + 0.16 * rng.random()) / (1 if not heavy_slow else min(2.6, slow * 0.55))
    if tl > 0.05:
        put(S, pitch(AIR, k), tl - 0.13 * min(slow, 2.5), pan, 0.06 * (0.7 if heavy_slow else 1))
    if on == "air":
        continue
    if on == "parry":
        put(S, pitch(GLOVE2, 1.25), tl, -pan, 0.3)
        continue
    if on == "glove":
        put(S, pat(), tl - 0.01, -pan, 0.24 + 1.2 * m)
        put(S, thud(0.25, 150, 70, 20), tl, 0, 0.1 + m)
        continue
    if on == "bag":
        put(S, pitch(GLOVE, 0.72), tl - 0.01, -0.1, 0.5 + 2.5 * m)
        put(S, thud(0.6, 95, 42, 8), tl, 0, 0.3 + 2.0 * m)
        put(S, chainrattle(0.5), tl + 0.03, -0.1, 0.06 + 0.5 * m)
        put(S, creakbag(0.9), tl + 0.3, -0.1, 0.05 + 0.4 * m)
        continue
    # on the face. Under 0.065 a touch; over it leather and a low body; the ones that are meant
    # (0.12+) get the deep body as well; the heavy one rings.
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
        put(S, thud(1.5, 70, 28, 4.8), tl, 0, 0.58)
        put(S, ringing(), tl + 0.05, 0, 0.1)
for p in cues["parries"]:
    pass  # the parry's leather is on the punch it meets
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, p["pan"], 0.2)
for p in cues["slips"]:
    put(S, swish(0.18, 300, 1000), p["t"] + 0.02, p["pan"], 0.16)
for p in cues["feints"]:
    put(S, swish(0.12, 500, 1500), p["t"] + 0.02, p["pan"], 0.12)
for s in cues["steps"]:
    if s["t"] < 0.2:
        continue
    put(S, step(), s["t"] - 0.012, s["pan"], 0.1 if s["w"] != "D" else 0.16)
for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)
    put(S, thud(1.0, 82, 34, 4.5), w + 0.02, 0, 0.3)
# a foot set down on purpose: the canvas answers
for p in cues["plants"]:
    put(S, step(1.0), p["t"] - 0.01, 0.1, 0.34)
    put(S, thud(0.5, 96, 44, 9), p["t"], 0, 0.22)

# ----------------------------------------------- the frozen beats: the room stops --
for a, b in cues["freezes"]:
    put(S, stopdown(0.9), a - 0.02, 0, 0.22)
    put(S, thud(1.6, 62, 27, 2.6), a, 0, 0.34)
    put(S, swish(0.3, 300, 1400), b - 0.12, 0, 0.16)


def tape_out(at, d=0.55, g=0.2):
    put(S, ratchet(d, 16), at, 0.15, g)
    put(S, lock(), at + d + 0.02, 0.15, g * 1.2)


def red_gap(at, g=0.16):
    put(S, buzz(0.5, 82), at + 0.02, -0.1, g)
    put(S, tick(1300, 0.03), at + 0.02, -0.1, 0.12)


# ----------------------------------------------- A · the hook --
put(S, thud(1.3, 72, 30, 3.0), 0.02, 0, 0.42)
put(S, buzz(0.3, 96), 0.03, -0.1, 0.1)
tape_out(DA["tape"])
red_gap(DA["gap"])
put(S, thud(0.9, 70, 30, 5.0), after(DA["pulse"]), 0, 0.3)
# the three boxes
for i in range(3):
    put(S, tock(760 + i * 130, 0.12), DA["boxes"] + i * 0.12 + 0.02, 0.25 - i * 0.25, 0.22)

# ----------------------------------------------- the three points open --
for i, key in enumerate(["first", "second", "third"]):
    put(S, tock(700 + i * 110, 0.14), K[key] + 0.02, 0, 0.2)
    put(S, thud(0.6, 100, 44, 8), K[key] + 0.02, 0, 0.16)

# ----------------------------------------------- B · the shoulder --
put(S, tick(1500, 0.03), DB["bar"] + 0.03, 0.1, 0.16)
put(S, tock(540, 0.12), DB["bar"] + 0.05, 0.1, 0.14)
put(S, tick(1700, 0.03), DB["pin"] + 0.03, 0.1, 0.16)
tape_out(DB["tape"], 0.5)
red_gap(DB["gap"])
put(S, buzz(0.36, 74), DB["far"] + 0.05, -0.1, 0.1)
put(S, swish(0.4, 260, 1200), DB["turn"] + 0.1, 0.1, 0.14)
# «بتوصل»: the same blade, and it is there
put(S, ratchet(0.12, 6), DB["again"] - 0.13, 0.15, 0.16)
put(S, lock(), DB["again"], 0.15, 0.22)
GAIN = after(DB["gain"])
put(S, tock(980, 0.1), DB["gain"] + 0.02, 0, 0.12)
put(S, glint([784, 1175, 1568], 1.0, 3.6, [0.2, 0.13, 0.09]), GAIN, 0, 0.3)

# ----------------------------------------------- C · the way home --
put(S, tick(1500, 0.03), DC["line"], 0, 0.12)
put(S, buzz(0.3, 90), DC["under"] + 0.02, 0.1, 0.1)
for i in range(2):
    put(S, tick(1900, 0.03), DC["open"] + i * 0.11, 0.15, 0.18)
put(S, buzz(0.4, 78), DC["open"] + 0.24, 0.15, 0.1)
# his right hand, slowed: the air before it is long
put(S, riser(0.9, 160, 1100), DC["cross"] - 0.92, -0.1, 0.16)
# the fix: a clean tick each time the glove is home
put(S, glint([1046, 1568], 0.6, 5.5, [0.16, 0.1]), after(K["speed"]), 0, 0.2)

# ----------------------------------------------- D · the feet --
for i in range(2):
    put(S, step(1.0), DD["pins"] + i * 0.09, 0.2, 0.24)
    put(S, tick(1250, 0.03), DD["pins"] + i * 0.09, 0.2, 0.12)
put(S, scuff(0.3), DD["stumble"] + 0.02, 0.15, 0.26)
put(S, buzz(0.42, 80), after(K["balance"]) - 0.02, 0.1, 0.14)
tape_out(DD["air"] - 0.18, 0.3, 0.16)
red_gap(K["inAir"], 0.12)
put(S, swish(0.3, 400, 1500), DD["arrow"], 0.1, 0.16)
put(S, tock(820, 0.1), DD["small"] + 0.03, 0.1, 0.16)
put(S, tock(700, 0.1), DD["chips"][0] + 0.02, 0.2, 0.16)
put(S, tock(760, 0.1), DD["chips"][1] + 0.02, -0.2, 0.16)
SAWA = after(K["together"])
put(S, glint([659, 988, 1319, 1976], 1.1, 3.4, [0.2, 0.15, 0.12, 0.08]), SAWA, 0, 0.32)

# ----------------------------------------------- E · Golovkin --
put(S, thud(1.3, 76, 30, 3.4), DE["card"] + 0.02, 0, 0.34)
NAME = after(K["golovkin"])
put(S, glint([523, 784, 1046], 1.2, 3.0, [0.18, 0.12, 0.08]), NAME, 0, 0.22)
put(S, thud(0.6, 96, 42, 8), DE["ko"] + 0.02, 0, 0.16)
put(S, swish(0.25, 300, 1200), DE["cardOut"], 0, 0.14)
# the count: the blade running under the index
put(S, ratchet(DE["countTo"] - DE["countFrom"], 30, 1500, 2300), DE["countFrom"], 0, 0.13)
C170 = min(after(K["jabs"]), K["jabs"] + 0.3)
put(S, lock(), DE["countTo"], 0, 0.14)
put(S, thud(0.8, 92, 38, 6), C170, 0, 0.3)
put(S, glint([880, 1320, 1760], 0.9, 4.0, [0.2, 0.13, 0.09]), C170 + 0.02, 0, 0.24)
for i in range(8):
    put(S, tick(1500 + i * 60, 0.025), DE["roundsIn"] + 0.1 + i * (DE["roundsTo"] - DE["roundsIn"] - 0.1) / 7.5, -0.3 + 0.08 * i, 0.12)
put(S, tock(600, 0.1), DE["barIn"] + 0.03, 0, 0.14)
put(S, riser(DE["barTag"] - DE["barFill"], 200, 900), DE["barFill"], 0, 0.08)
JAB = after(K["wasJab"])
put(S, thud(0.9, 90, 36, 5.2), JAB, 0, 0.34)
put(S, glint([784, 1175, 1568, 2349], 1.2, 3.2, [0.2, 0.14, 0.1, 0.07]), JAB + 0.02, 0, 0.3)

# ----------------------------------------------- F · the road --
put(S, swish(0.4, 300, 1300), DF["lane"], 0, 0.12)

# ----------------------------------------------- G · the bag; M · a man --
put(S, tick(1250, 0.03), DG["pin"] + 0.02, -0.1, 0.14)
put(S, tock(520, 0.12), DG["pin"] + 0.04, -0.1, 0.14)
put(S, thud(1.0, 82, 34, 4.5), TT["TM"] + 0.02, 0, 0.32)

# ----------------------------------------------- H · the app --
# the name: a touch on the word, the ring after it
put(S, thud(0.5, 90, 40, 9), TT["TH"] + 0.02, 0, 0.2)
SP = after(K["sparr"])
put(S, thud(1.1, 86, 34, 4.2), SP, 0, 0.4)
put(S, glint([1046, 1568, 2093], 1.4, 2.8, [0.2, 0.14, 0.1]), SP + 0.02, 0, 0.34)
put(S, WHIP, PH["in"] - 0.05, 0, 0.16)
for i, tp in enumerate(PH["pins"]):
    put(S, glint([1319 * (1 + 0.12 * i), 1976 * (1 + 0.12 * i)], 0.5, 6, [0.18, 0.1]), tp + 0.03, -0.2 + 0.2 * i, 0.2)
for key in ("session", "host", "what"):
    put(S, swish(0.3, 500, 2200), PH[key], 0, 0.16)
    put(S, thud(0.3, 130, 60, 16), PH[key] + 0.36, 0, 0.12)
for key in ("joinTap", "tap"):
    put(S, TAP, PH[key], 0, 0.5)
    put(S, tick(1700, 0.03), PH[key] + 0.02, 0, 0.14)
put(S, swish(0.3, 300, 1200), PH["out"] - 0.25, 0, 0.14)

# ----------------------------------------------- J · the last round, the friend, the end --
put(S, thud(0.6, 90, 40, 8), DJ["mark"] - 0.06, 0, 0.26)
SP2 = after(K["sparr2"])
put(S, glint([1046, 1568, 2093], 1.2, 3.0, [0.2, 0.14, 0.1]), SP2, 0, 0.26)
put(S, bell(1.6, 980), SP2 + 0.04, 0, 0.1)
put(S, tock(700, 0.12), DJ["sendIn"] + 0.02, 0, 0.16)
red_gap(DJ["short"], 0.12)
put(S, thud(1.3, 90, 36, 3.8), DJ["endIn"], 0, 0.46)
put(S, glint([1046, 1568, 2093], 1.6, 2.6, [0.2, 0.14, 0.1]), DJ["tagline"], 0, 0.34)

peak = np.max(np.abs(S))
S = S / max(peak, 1e-9) * 0.89
S, gdb = duck(S)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, S.astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
print("after(): gain", round(GAIN, 2), "sawa", round(SAWA, 2), "name", round(NAME, 2), "170", round(C170, 2), "jab", round(JAB, 2), "sparr", round(SP, 2), "sparr2", round(SP2, 2))
print("ducked more than 3 dB for", round(float(np.mean(gdb < -3)) * END, 1), "s, deepest", round(float(gdb.min()), 1), "dB")
