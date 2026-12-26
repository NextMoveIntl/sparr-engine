"""SparrGuardReel sound (tools from guard_sfx.py). NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes; Mixkit free licence, studio/kit/samples), synthesis for the rest: leather
on leather, the padding pulled off and on, the strap, your own breath inside the headguard, the bell.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python guard_sfx.py <cues.json> <samples dir> <out dir> <vo48.wav>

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
rng = np.random.default_rng(1228)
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




def leather(d=0.4, f=1.0):
    """padding sliding over skin and cloth: a dry creak with grain in it"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    y = band(rng.standard_normal(n), 260 * f, 1500 * f) * np.sin(np.pi * u) ** 1.2
    y *= 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (38 + 30 * u) * tt(d)[:n]))
    return norm(lowp(y, 2600))


def inhale(d=0.55, out=False):
    """your own breath, close, inside the padding"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    y = band(rng.standard_normal(n), 350 if out else 700, 1500 if out else 2400) * np.sin(np.pi * u) ** 1.6
    return norm(y)


cuts = cues["cuts"]
def span(i):
    for k, (a, w) in enumerate(cuts):
        if w == i:
            return max(0, a), cuts[k + 1][0] if k + 1 < len(cuts) else END
DB, DC, DE, DF, DS, DH, DL2, DM, DN, DR, DU, DW = (cues[k] for k in ("DB", "DC", "DE", "DF", "DS", "DH", "DL2", "DM", "DN", "DR", "DU", "DW"))

# the room: air and lamps, nearly gone at the turn and in the slow shot
room = lowp(rng.standard_normal((N, 2)), 260) * 0.024
lvl = np.ones(N)
for i, k in (("E", 0.55), ("H2", 0.7), ("R", 0.4), ("U", 0.5)):
    a, b = span(i)
    lvl *= 1 - k * np.clip((t - a) / 0.05, 0, 1) * np.clip((b - t) / 0.2, 0, 1)
S += room * lvl[:, None]

# inside the padding: the room goes dull and your own breath comes close
for i in ("A", "C2", "H", "J2", "KL", "L1", "N2", "Q", "W"):
    a, b = span(i)
    b = min(b, cues["off"].get(i, b))
    a = max(a, cues["on"].get(i, a))
    q, o = a + 0.15, False
    while q < b - 0.3:
        put(S, inhale(0.55, o), q, 0, 0.1 if o else 0.075)
        q += 0.72
        o = not o

# ------------------------------------------------------- shots at the lens --
for h in cues["blows"]:
    tl, m, pan, slow = h["t"], h["mag"], 0.35 if h["hand"] == "L" else -0.35, h.get("slow", 1)
    if tl > 0.35:
        put(S, pitch(AIR, 0.95 / slow), tl - 0.14 * slow, pan, 0.06 + 0.1 * m)
    if m < 0.12:
        put(S, pat(), tl - 0.01, pan * 0.7, 0.34)
        put(S, thud(0.22, 140, 70, 20), tl, 0, 0.12)
        continue
    if h["to"] == "guard":
        put(S, pitch(GLOVE2, 1.05), tl - 0.01, pan * 0.7, 0.42 + 0.4 * m)
        put(S, thud(0.35, 125, 55, 13), tl, 0, 0.26 + 0.5 * m)
        continue
    # on the padding: felt more than heard, low and close
    put(S, pitch(GLOVE, 0.86), tl - 0.01, pan * 0.6, 0.45 + 0.35 * m)
    put(S, body(0.9), tl, 0, 0.2 + 0.42 * m)
    if m > 0.8:
        put(S, thud(1.7, 66, 26, 3.8), tl, 0, 0.55)
        put(S, swish(0.5, 160, 700), tl + 0.02, -pan, 0.22)
        put(S, ringing(1.3, 3100), tl + 0.08, -pan * 0.5, 0.07)

# ------------------------------------------------------------- in the ring --
for h in cues["hits"]:
    tl, m, pan, k = h["t"], h["mag"], h["pan"], h["kind"]
    if k == "air":
        put(S, AIR, tl - 0.1, pan, 0.14)
    elif k in ("pat", "touch"):
        put(S, pat(), tl - 0.01, pan, 0.4)
        put(S, thud(0.2, 150, 80, 24), tl, 0, 0.12)
    elif k == "parry":
        put(S, pitch(GLOVE2, 1.25), tl, pan, 0.3)
    elif k == "scrape":
        put(S, pitch(GLOVE2, 1.1), tl - 0.01, pan, 0.4)
        put(S, leather(0.75, 1.3), tl + 0.03, pan, 0.26)
    elif k == "knock":
        put(S, tock(330, 0.14), tl, 0, 0.34)
        put(S, thud(0.4, 130, 60, 13), tl, 0, 0.4)
        put(S, pitch(GLOVE2, 0.8), tl, 0, 0.3)
    elif k == "slow":  # 5 dB down: it lies under «وجهك ما انجرح», the words that carry rule two
        put(S, pitch(GLOVE, 0.55), tl - 0.01, 0, 0.31)
        put(S, thud(2.0, 60, 24, 2.6), tl, 0, 0.33)
        put(S, leather(1.6, 0.55), tl + 0.9, 0, 0.12)
    else:
        put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), tl - 0.01, pan, min(0.55, 0.2 + 3 * m))
        put(S, thud(0.4, 120, 50, 12), tl, 0, min(0.4, 0.1 + 2.4 * m))
        if m >= 0.12:
            put(S, body(0.8), tl, 0, 0.3)

# -------------------------------------------------- the padding, on and off --
for x in cues["off"].values():
    put(S, leather(0.45, 0.9), x, 0, 0.32)
    put(S, swish(0.35, 300, 1500), x + 0.12, 0, 0.2)
for x in cues["on"].values():
    put(S, swish(0.3, 260, 1000), x - 0.14, 0, 0.18)
    put(S, thud(0.35, 110, 55, 12), x + 0.2, 0, 0.36)
    put(S, leather(0.3, 0.7), x + 0.16, 0, 0.24)
put(S, leather(0.55, 1.0), DC["up"], 0.1, 0.3)
put(S, leather(0.4, 0.8), DC["off"] + 0.1, 0.1, 0.16)

# -------------------------------------------------- the turn: the house goes out, one lamp --
put(S, thud(0.6, 85, 40, 8), DE["dark"], 0, 0.45)
put(S, tock(210, 0.3), DE["dark"] + 0.02, 0, 0.3)
put(S, tick(1500, 0.05), DE["dark"] + 0.17, 0.2, 0.16)
hum = (np.sin(2 * np.pi * 100 * tt(4.4)) + 0.4 * np.sin(2 * np.pi * 200 * tt(4.4))) * np.minimum(1, tt(4.4) / 0.2) * np.minimum(1, (4.4 - tt(4.4)) / 0.4)
put(S, hum, DE["dark"] + 0.15, 0.1, 0.016)
put(S, leather(0.5, 0.8), DE["hit"] + 0.05, 0, 0.2)
for i in range(3):
    put(S, tick(1900, 0.03), DE["tracker"] + 0.04 + 0.14 * i, -0.2 + 0.2 * i, 0.16)
for p in cues["points"]:
    put(S, bell(1.6, 1040), p["at"] - 0.02, 0, 0.15)

# -------------------------------------------------- the send, the fit, the loose one --
put(S, swish(0.35, 500, 2200), K["partner"] - 0.1, 0.2, 0.16)
put(S, riser(1.0, 120, 600), K["hook"] - 0.85, 0.3, 0.12)
put(S, riser(1.0, 120, 600), K["strong4"] - 0.9, 0.3, 0.12)
put(S, leather(0.7, 0.8), K["slides"], 0.1, 0.34)
put(S, leather(0.35, 1.5), K["tighten"] - 0.02, 0, 0.4)
put(S, thud(0.25, 150, 80, 18), K["tighten"] + 0.28, 0, 0.24)
put(S, swish(0.3, 260, 1000), K["rightW"] - 0.14, 0.3, 0.2)
put(S, swish(0.32, 260, 1000), K["leftW"] - 0.06, -0.3, 0.2)
for x, p in ((DL2["r"], 0.2), (DL2["l"], -0.2)):
    put(S, swish(0.22, 260, 900), x - 0.1, p, 0.14)
    put(S, leather(0.34, 1.0), x, -p, 0.26)

# -------------------------------------------------- the proof --
put(S, bell(2.0, 980), K["even"] - 0.06, 0, 0.18)
for w in ("y2000", "y26"):
    put(S, thud(0.7, 85, 36, 7), K[w], 0, 0.3)
put(S, leather(0.5, 0.9), DM["lift"], 0, 0.24)
put(S, riser(0.9, 300, 1800), DM["lift"], 0, 0.1)
put(S, faller(1.1, 1500, 260), DM["down"], 0.1, 0.1)
put(S, riser(0.7, 300, 1700), DM["up"], 0.1, 0.12)
d39 = DM["to39"] - DM["from39"]
for i in range(1, 40, 2):
    u = i / 39
    put(S, tick(1500 + 14 * i, 0.03), DM["from39"] + d39 * (u ** 0.9), 0, 0.1)
put(S, thud(0.6, 95, 40, 8), DM["to39"], 0, 0.28)
put(S, tock(880, 0.14), DN["tick"] + 0.03, 0, 0.2)
put(S, thud(1.0, 62, 28, 4), DN["q"], 0, 0.34)

# -------------------------------------------------- the hand that decides --
put(S, riser(1.8, 90, 420), cues["K"]["guard4"], -0.1, 0.16)
put(S, faller(0.7, 420, 120), DR["go"], 0, 0.1)

# -------------------------------------------------- Sparr --
SP = K["sparr"]
put(S, thud(0.6, 86, 34, 7), SP, 0, 0.22)
put(S, glint([1046, 1568, 2093], 0.6, 6, [0.2, 0.14, 0.1]), SP + 0.02, 0, 0.14)
put(S, swish(0.3, 400, 1800), DU["plate"] - 0.04, 0, 0.16)
for w in ("light", "hard"):
    put(S, TAP, DU[w], 0.2, 0.3)
    put(S, tock(760 if w == "light" else 620, 0.1), DU[w] + 0.01, 0.2, 0.14)
put(S, thud(0.6, 90, 40, 8), DU["out"], 0, 0.24)
put(S, glint([1046, 1568, 2093], 0.8, 4, [0.2, 0.14, 0.1]), after(K["sparr2"]), 0, 0.2)
put(S, thud(1.4, 88, 34, 3.6), DW["end"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.8, 2.4, [0.2, 0.14, 0.1]), DW["end"] + 0.2, 0, 0.3)
S[-int(0.35 * SR):] *= np.linspace(1, 0, int(0.35 * SR))[:, None]

# «وجهك ما انجرح...»: the tail of the slow hook steps back until the next word is out
_a = K["notCut"] - 0.02
S *= (10 ** (-7.0 * np.clip((t - _a - 0.1) / 0.12, 0, 1) * np.clip((_a + 1.05 - t) / 0.15, 0, 1) / 20))[:, None]
peak = np.max(np.abs(S))
S = S / max(peak, 1e-9) * 0.89
S, gdb = duck(S)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, S.astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
print("ducked more than 3 dB for", round(float(np.mean(gdb < -3)) * END, 1), "s")
