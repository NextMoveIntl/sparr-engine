"""SparrKickReel sound. NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes; Mixkit free licence, studio/kit/samples), synthesis for the rest: the shin
(a hard flat slap on the thigh with a low body under it, bone on bone when it is checked), the
leg through the air, the floor turning over tile by tile, the house going down, the feet.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python kick_sfx.py <cues.json> <samples dir> <out dir> <vo48.wav>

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
DC, DD, DS1, DS2, DT1, DT2, DU1, DU2, DF, DG, DJ, PH, U = (cues[k] for k in ("DC", "DD", "DS1", "DS2", "DT1", "DT2", "DU1", "DU2", "DF", "DG", "DJ", "PHONE", "U"))
slows = cues["slows"]


def shin(hard=1.0):
    """a shin on a thigh: a flat, hard slap (wide noise, very short) over a low body"""
    tq = tt(0.5)
    n = int(SR * 0.07)
    slap = np.zeros(len(tq))
    slap[:n] = band(rng.standard_normal(n), 700, 5200) * np.exp(-np.arange(n) / SR * 75)
    f = 48 + (150 - 48) * np.exp(-tq * 30)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tq * 9)
    return norm(0.75 * slap + low) * hard


def bone():
    """shin on shin, the kick checked: a hard dry knock, higher, no body under it"""
    tq = tt(0.16)
    k = np.sin(2 * np.pi * 410 * tq) * np.exp(-tq * 55) + 0.6 * np.sin(2 * np.pi * 980 * tq) * np.exp(-tq * 90)
    n = int(SR * 0.02)
    k[:n] += band(rng.standard_normal(n), 1500, 6000) * np.exp(-np.arange(n) / SR * 200) * 0.6
    return norm(k)


def legair(d=0.34):
    """the leg coming round: more air than a glove moves, lower, swelling to the landing"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    y = band(rng.standard_normal(n), 160, 1100) * u**2.4 * (1 - np.exp(-(1 - u) * 40))
    return norm(y)


def tile(mat):
    """one square of the floor turning over and landing: canvas is a dry flap, a mat a soft low pat"""
    tq = tt(0.11)
    if mat:
        k = np.sin(2 * np.pi * (96 + 30 * rng.random()) * tq) * np.exp(-tq * 60) + 0.5 * lowp(rng.standard_normal(len(tq)), 1300) * np.exp(-tq * 80)
    else:
        k = 0.6 * np.sin(2 * np.pi * (170 + 50 * rng.random()) * tq) * np.exp(-tq * 75) + 0.7 * band(rng.standard_normal(len(tq)), 900, 3600) * np.exp(-tq * 110)
    return norm(k)


# the room: a faint hum under the ring; lower in the slowed beats; nothing under the app
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.ones(N)
for a, b, r in slows:
    lvl *= 1 - 0.55 * np.clip((t - a) / 0.3, 0, 1) * np.clip((b + 0.3 - t) / 0.3, 0, 1)
lvl *= 1 - np.clip((t - TT["TP"] + 0.3) / 0.3, 0, 1) * np.clip((TT["TJ"] + 0.2 - t) / 0.2, 0, 1)
lvl *= 1 - 0.7 * np.clip((t - U["endIn"]) / 0.4, 0, 1)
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
    if on == "body":
        # leather into the ribs: duller and lower than a face, the breath going out of him
        put(S, pitch(GLOVE, 0.7), tl - 0.01, -pan, 0.6)
        put(S, thud(0.55, 92, 38, 7), tl, 0, 0.5)
        put(S, body(0.7), tl + 0.01, 0, 0.32)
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
for p in cues["slips"]:
    put(S, swish(0.18, 300, 1000), p["t"] + 0.02, p["pan"], 0.16)
for p in cues["ducks"]:
    put(S, swish(0.26, 220, 800), p["t"] + 0.02, p["pan"], 0.16)
for p in cues["feints"]:
    put(S, swish(0.12, 500, 1500), p["t"] + 0.02, p["pan"], 0.12)
for s in cues["steps"]:
    if s["t"] < 0.2:
        continue
    put(S, step(), s["t"] - 0.012, s["pan"], 0.12)

# ------------------------------------------------------------- every kick --
for k in cues["kicks"]:
    tl, m, slow, pan, on = k["t"], k["mag"], k["slow"], k["pan"], k["on"]
    hs = slow > 1.6
    d = 0.34 * (min(2.6, slow * 0.6) if hs else 1)
    if tl - d > 0.02:
        put(S, legair(d), tl - d, pan, 0.2 * (0.7 if hs else 1) * (0.6 + 0.4 * m))
    if on == "air":
        # it finds nothing: the air goes on past where he was
        put(S, swish(0.3, 220, 1300), tl - 0.05, -pan, 0.26)
        continue
    if on == "check":
        put(S, bone(), tl, 0, 0.5)
        put(S, thud(0.3, 130, 60, 16), tl, 0, 0.2)
        continue
    if on == "guard":
        put(S, pat(), tl - 0.01, -pan, 0.5)
        put(S, shin(0.6), tl, 0, 0.4)
        continue
    if on == "head":
        put(S, shin(1.0), tl, 0, 0.8)
        put(S, body(1.2), tl, 0, 0.6)
        put(S, thud(1.6, 66, 26, 4.2), tl, 0, 0.6)
        put(S, ringing(1.3), tl + 0.05, 0, 0.12)
        continue
    # on the thigh
    put(S, shin(1.0), tl, -pan, 0.3 + 0.55 * m)
    if m >= 0.8:
        put(S, thud(0.6, 84, 36, 7), tl, 0, 0.42)
    if m >= 0.99:
        put(S, body(0.9), tl, 0, 0.4)

# ----------------------------------------------- the floor turning over --
for f in cues["flips"]:
    mat = f["to"] == "mats"
    n = 44
    for i in range(n):
        u = (i + rng.random()) / n
        # it starts on the kicker's side (frame left) and runs across
        put(S, tile(mat), f["t"] + 0.08 + u * (f["d"] - 0.1), -0.55 + 1.1 * u, 0.055 + 0.04 * rng.random())
    put(S, swish(f["d"], 180, 700 if mat else 1200), f["t"], 0, 0.1)
    put(S, thud(0.6, 76 if mat else 100, 34, 7), f["t"] + f["d"], 0, 0.2)

# ----------------------------------------------- slow motion: the air drawn in, a low floor --
for a, b, r in slows:
    put(S, riser(min(1.0, b - a), 140, 700), a - 0.05, 0, 0.12)
    put(S, thud(1.4, 60, 26, 3.0), a + 0.02, 0, 0.22)
    put(S, swish(0.3, 300, 1300), b - 0.1, 0, 0.14)

# ----------------------------------------------- A · the hook --
put(S, thud(1.3, 72, 30, 3.0), 0.02, 0, 0.42)
# the two frames become one
put(S, swish(0.22, 300, 1400), cues["split"] - 0.2, 0, 0.14)
put(S, thud(0.5, 96, 42, 9), cues["split"], 0, 0.2)

# ----------------------------------------------- C · the limp --
put(S, scuff(0.3), DC["limp"] + 0.5, 0.18, 0.1)
put(S, step(0.6), DC["limp"] + 0.85, 0.18, 0.08)

# ----------------------------------------------- D · the turn: the house goes down --
put(S, thud(1.8, 58, 26, 2.4), DD["turn"] - 0.02, 0, 0.4)
put(S, faller(1.2, 900, 120), DD["turn"], 0, 0.1)
for i in range(2):
    put(S, tock(540 + 90 * i, 0.12), DD["prints"] + 0.16 * i + 0.02, 0.2, 0.16)
for ta in (DD["arc"], DD["arc2"], DS2["arc"], DT2["arc"], DU2["arc"]):
    put(S, riser(0.5, 260, 1500), ta, -0.1, 0.1)
put(S, tock(700, 0.12), DD["sendIn"] + 0.02, 0, 0.16)
for i in range(3):
    put(S, tock(760 + i * 130, 0.12), DD["boxes"] + i * 0.12 + 0.02, 0.25 - i * 0.25, 0.22)
put(S, glint([988, 1482], 0.7, 5, [0.2, 0.1]), after(DD["third"]) , -0.25, 0.2)

# ----------------------------------------------- 1 · the stance --
for i in range(2):
    put(S, tock(540 + 90 * i, 0.12), DS1["prints"] + 0.16 * i + 0.02, 0.2, 0.14)
put(S, riser(0.6, 90, 420), DS1["weight"] - 0.1, 0.2, 0.12)
put(S, thud(0.5, 80, 40, 8), DS1["weight"] + 0.5, 0.2, 0.2)
for i in range(2):
    put(S, tock(620 + 90 * i, 0.12), DS2["hisFeet"] + 0.16 * i + 0.02, -0.2, 0.14)
put(S, tick(1700, 0.03), DS2["lightUp"] + 0.25, -0.2, 0.14)
put(S, swish(0.5, 200, 900), DS2["legRing"], 0, 0.12)
put(S, swish(0.4, 320, 1300), DS2["handRing"], 0, 0.1)
put(S, tock(620, 0.12), DS2["you"] + 0.04, 0.1, 0.14)

# ----------------------------------------------- 2 · the distance --
put(S, tick(1900, 0.03), DT1["gap"] + 0.05, 0, 0.14)
put(S, swish(0.5, 200, 900), DT2["band"], 0, 0.14)
put(S, buzz(0.4, 80), DT2["band"] + 0.45, 0, 0.07)

# ----------------------------------------------- F · the proof --
put(S, tock(700, 0.12), DF["tag"] + 0.02, 0, 0.14)
put(S, tock(880, 0.12), DF["four"] + 0.02, 0, 0.18)
put(S, scuff(0.25), DF["padsOff"], -0.18, 0.08)
nw = 0
for i in range(nw):
    put(S, tick(1500 + 50 * i, 0.025), DF["wins"] + (DF["winsTo"] - DF["wins"]) * i / nw, 0, 0.1)
put(S, glint([784, 1175, 1568], 1.0, 3.6, [0.2, 0.14, 0.1]), after(DF["winsTo"] - 0.1), 0, 0.22)

# ----------------------------------------------- H · the bag (one man, one sport) --
put(S, thud(1.0, 82, 34, 4.5), TT["TH"] + 0.02, 0, 0.26)

# ----------------------------------------------- P · the app --
put(S, thud(0.5, 90, 40, 9), TT["TP"] + 0.02, 0, 0.2)
SP = after(K["sparr"])
put(S, thud(1.1, 86, 34, 4.2), SP, 0, 0.4)
put(S, glint([1046, 1568, 2093], 1.4, 2.8, [0.2, 0.14, 0.1]), SP + 0.02, 0, 0.34)
put(S, WHIP, PH["in"] - 0.05, 0, 0.16)
put(S, tick(1700, 0.03), PH["chips"] + 0.05, 0, 0.16)
put(S, swish(0.3, 500, 2200), PH["map"] - 0.1, 0, 0.16)
for i, tp in enumerate(PH["pins"]):
    put(S, glint([1319 * (1 + 0.12 * i), 1976 * (1 + 0.12 * i)], 0.5, 6, [0.18, 0.1]), tp + 0.03, -0.2 + 0.2 * i, 0.16)
put(S, swish(0.3, 300, 1200), PH["out"] - 0.25, 0, 0.14)

# ----------------------------------------------- J · the end --
put(S, thud(0.6, 90, 40, 8), DJ["mark"] - 0.06, 0, 0.26)
SP2 = after(K["sparr2"])
put(S, glint([1046, 1568, 2093], 1.2, 3.0, [0.2, 0.14, 0.1]), SP2, 0, 0.26)
put(S, thud(1.3, 90, 36, 3.8), U["endIn"], 0, 0.46)
put(S, glint([1046, 1568, 2093], 1.6, 2.6, [0.2, 0.14, 0.1]), U["tagline"], 0, 0.34)

peak = np.max(np.abs(S))
S = S / max(peak, 1e-9) * 0.89
S, gdb = duck(S)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, S.astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
print("after(): sparr", round(SP, 2), "sparr2", round(SP2, 2))
print("ducked more than 3 dB for", round(float(np.mean(gdb < -3)) * END, 1), "s, deepest", round(float(gdb.min()), 1), "dB")
