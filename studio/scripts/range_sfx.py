"""SparrRangeReel sound («قريب ولا بعيد؟»). NO MUSIC. Real recordings where a thing really makes a
sound (gloves, punch air, whooshes, the UI tap; Mixkit free licence, kit/samples), synthesis for
the rest: the bands drawing on the canvas, the house lights going down at the turn, the round
clocks and their bell, the round strip, the bag's chain.

usage: python range_sfx.py <cues.json> <samples dir> <out dir> <vo48.wav>

THE VOICE COMES FIRST (the rules of best_sfx.py, whose helpers this copies):
  1. a hit that marks a word (the name «Sparr», the red band on «بالنّص») is a soft touch on the
     word; its weight waits for the pause after the word (after()).
  2. the whole bed is keyed under the voice (duck()), DUCK_DB under it wherever the voice sounds.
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
D = cues["D"]


def heart(g=1.0):
    return np.concatenate([thud(0.22, 70, 42, 16), np.zeros(int(0.04 * SR)), thud(0.3, 62, 38, 14) * 0.7]) * g


def draw(d=0.5, f0=600, f1=2400):
    """a line drawn on the canvas: a dry rising brush"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    x = rng.standard_normal(n)
    y = np.zeros(n)
    blk = 960
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        y[i : i + blk] = band(x[i : i + blk], fc / 1.4, fc * 1.4)
    return norm(y * np.sin(np.pi * u) ** 1.5)


def clunk():
    """the house lights going off: a heavy relay and the room's air dropping away"""
    a = thud(0.9, 140, 36, 6.5)
    n = int(0.03 * SR)
    k = np.zeros(int(0.9 * SR))
    k[:n] = hip(rng.standard_normal(n), 1200) * np.exp(-np.arange(n) / SR * 140)
    return norm(a + 0.6 * k)


# the room: a hum under the ring; lower and closer inside; nothing under the app
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.interp(
    t,
    [0, 0.3, TT["T8"] - 0.05, TT["T8"] + 0.1, TT["T12"], TT["T16"] - 0.3, TT["T16"], TT["T17"] - 0.05, TT["T17"] + 0.2, END],
    [0.7, 1, 1, 1.5, 1.2, 1.0, 0, 0, 0.8, 0.5],
)
S += room * lvl[:, None]
# inside the guard: the heart under the close world (the drama of being that close)
for tb in np.arange(TT["T8"] + 2.8, TT["T9"] - 0.4, 0.86):
    put(S, heart(1.0), tb, 0, 0.12)

# punches: air on every one (slow ones drawn out and quieter)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.065 * min(1.3, p["power"]) * (0.7 if p["slow"] > 1.2 else 1) * p["g"]
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], p["pan"], g)
# landed blows. On the head: leather and a low body. On the body: duller, deeper, less leather.
for p in cues["pushes"]:
    m = p["mag"]
    g = p["g"]
    if m < 0.05:
        put(S, pat(), p["t"] - 0.01, p["pan"], 0.2 * g)
        continue
    if p["body"]:
        put(S, lowp(pitch(GLOVE, 0.8), 2600), p["t"] - 0.01, p["pan"], 0.5 * min(1, m * 7) * g)
        put(S, thud(0.5, 96, 40, 9), p["t"], 0, 0.42 * min(1, m * 7) * g)
    else:
        put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, p["pan"], 0.55 * min(1, m * 6) * g)
        put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, m * 6) * g)
    if m >= 0.12:
        put(S, body(0.8), p["t"], 0, min(0.6, 0.26 + (m - 0.12) * 2.2) * g)
        put(S, pitch(GLOVE, 0.78), p["t"] - 0.01, p["pan"] * 0.5, 0.42 * g)
    if m >= 0.18:
        put(S, thud(1.5, 70, 28, 4.8), p["t"], 0, 0.58 * g)
        put(S, ringing(), p["t"] + 0.05, 0, 0.1 * g)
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
    put(S, WHIP, w - 0.16, 0.0, 0.28)
for h in cues["hard"]:
    put(S, thud(0.45, 110, 45, 11), h, 0, 0.16)

# the bag: leather, the chain, the hook taking the swing
for b in cues["bag"]:
    put(S, pitch(GLOVE, 0.9), b["t"] - 0.01, 0.1, 0.5)
    put(S, thud(0.5, 90, 38, 8), b["t"], 0, 0.36 * min(1, b["amp"] * 20))
    put(S, chainrattle(0.4), b["t"] + 0.03, 0.2, 0.08)
put(S, creakbag(0.9), cues["bag"][-1]["t"] + 0.08, 0.1, 0.16)

# ------------------------------------------------- S · «كم شبر»: a tick per span as they draw --
DS = D["S"]
for i in range(8):
    put(S, tick(1900 + 80 * i, 0.025), DS["ticksIn"] + i * (K["span"] + 0.1 - DS["ticksIn"]) / 8, 0, 0.12)
# ------------------------------------------------- P · two men: the rule, the two reaches --
put(S, tock(980, 0.12), D["P"]["rule"], 0, 0.18)
put(S, draw(0.45), D["P"]["arcs"], 0.2, 0.12)
put(S, draw(0.4, 400, 1500), D["P"]["arcs"] + 0.25, -0.2, 0.1)
# ------------------------------------------------- M · the bands draw; the middle one is red --
DM = D["M"]
put(S, draw(0.4), DM["close"], 0, 0.12)
put(S, draw(0.45, 500, 1800), DM["far"], 0, 0.12)
put(S, thud(0.5, 90, 40, 9), DM["mid"], 0, 0.12)
MID = after(DM["mid"])
put(S, buzz(0.42, 82), MID, 0, 0.14)
put(S, thud(1.0, 80, 34, 4.6), MID, 0, 0.3)
put(S, buzz(0.36, 76), DM["worse"] + 0.05, 0, 0.08)
# ------------------------------------------------- A · the outside world --
put(S, tock(860, 0.12), D["A1"]["track"], 0, 0.2)
put(S, swish(0.3, 300, 1200), D["A2"]["step"], 0.2, 0.16)
for c in D["A2c"]["chips"]:
    put(S, tock(1040, 0.1), c - 0.02, 0, 0.16)
put(S, draw(0.5, 900, 3000), D["A2c"]["arm"], 0.2, 0.08)
put(S, tick(2400, 0.03), D["A3"]["lock"], 0, 0.22)
put(S, tock(700, 0.1), D["A3"]["lock"] + 0.04, 0, 0.18)
# the drill: the clock runs, a bell when the round is done
A4 = D["A4"]
for tk in np.arange(A4["clockFrom"], A4["clockTo"], 0.2):
    put(S, tick(2100, 0.02), tk, 0, 0.07)
put(S, bell(1.6, 1040), after(A4["clockTo"] - 0.3), 0, 0.2)
# ------------------------------------------------- THE TURN: the house goes down --
put(S, clunk(), TT["T8"], 0, 0.5)
put(S, thud(1.6, 66, 28, 3.6), TT["T8"] + 0.02, 0, 0.36)
# inside: the chips
for c in D["B"]["chips"]:
    put(S, tock(1040, 0.1), c - 0.02, 0, 0.16)
# his drill: the three-minute clock and the line behind his heels
BD = D["BD"]
for tk in np.arange(BD["clockFrom"], BD["clockTo"], 0.2):
    put(S, tick(2100, 0.02), tk, 0, 0.07)
put(S, bell(1.2, 1040), BD["clockTo"] + 0.02, 0, 0.12)
put(S, draw(0.35, 300, 1200), BD["line"], 0, 0.14)
# ------------------------------------------------- R · the proof --
R = D["R"]
put(S, thud(0.8, 90, 38, 6), R["card"] + 0.05, 0, 0.22)
put(S, tock(820, 0.1), K["ricky"], -0.2, 0.16)
put(S, tock(980, 0.1), K["kostya"], 0.2, 0.16)
put(S, thud(0.7, 100, 42, 7), after(K["five"]), 0, 0.24)
put(S, glint([1175, 1760, 2349], 0.9, 4.0, [0.2, 0.13, 0.08]), R["belt"] + 0.05, 0.2, 0.18)
put(S, riser(R["big"] - R["load"], 150, 900), R["load"], 0.2, 0.16)
put(S, draw(0.5, 500, 2000), R["room"], 0, 0.12)
put(S, buzz(0.36, 84), R["close"], 0, 0.1)
for i in range(11):
    put(S, tick(1500 + 60 * i, 0.025), R["stripFrom"] + i * (R["stripTo"] - R["stripFrom"]) / 11, 0, 0.13)
# the last round's bell rings, and nobody comes out
put(S, bell(2.2, 1040), after(K["last"]), 0.2, 0.3)
# ------------------------------------------------- N, X, Y --
put(S, thud(0.6, 96, 40, 8), D["N"]["plates"] + 0.02, 0, 0.18)
put(S, tock(1040, 0.1), D["N"]["ok"], 0.2, 0.18)
put(S, tock(1040, 0.1), D["N"]["ok"] + 0.12, -0.2, 0.18)
X = D["X"]
put(S, thud(0.5, 90, 40, 9), X["red"], 0, 0.12)
put(S, buzz(0.42, 80), after(K["middle"]), 0, 0.16)
# slowJ / slowH are the LANDING times (fix round 1): the riser climbs into the jab (the hook's body blow comes from the cues)
put(S, riser(1.0, 120, 700), X["slowJ"] - 1.0, 0, 0.14)
# ------------------------------------------------- the app --
SP = after(K["sparr"])
put(S, thud(0.5, 88, 40, 9), K["sparr"], 0, 0.12)
put(S, thud(1.1, 88, 36, 4.4), SP, 0, 0.36)
put(S, glint([659, 988, 1319, 1976], 1.2, 3.2, [0.2, 0.15, 0.12, 0.08]), SP + 0.02, 0, 0.3)
PH = cues["U"]["phone"]
put(S, swish(0.4, 200, 900), PH["in"], 0, 0.2)
for i, tp in enumerate(PH["pins"]):
    put(S, tock(900 + 120 * i, 0.1), tp, -0.2 + 0.2 * i, 0.16)
put(S, swish(0.35, 300, 1000), PH["sheet"], 0, 0.16)
put(S, TAP, PH["light"] - 0.01, 0, 0.5)
put(S, TAP, PH["hard"] - 0.01, 0, 0.5)
put(S, swish(0.3, 300, 1200), PH["out"], 0, 0.14)
SP2 = after(K["sparr2"])
put(S, thud(0.5, 88, 40, 9), K["sparr2"] - 0.05, 0, 0.12)
put(S, thud(0.9, 88, 36, 5), SP2, 0, 0.26)
# ------------------------------------------------- the send, the end --
put(S, thud(0.6, 96, 40, 8), D["J"]["sendIn"], 0, 0.16)
EN = cues["U"]
put(S, thud(1.3, 90, 36, 3.8), EN["endIn"] - 0.04, 0, 0.45)
put(S, glint([1046, 1568, 2093], 1.6, 2.6, [0.2, 0.14, 0.1]), EN["tagline"] + 0.05, 0, 0.34)

peak = np.max(np.abs(S))
S = S / max(peak, 1e-9) * 0.89
S, gdb = duck(S)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, S.astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
print("mid", round(MID, 2), "sparr", round(SP, 2), round(SP2, 2), "| ducked more than 3 dB for", round(float(np.mean(gdb < -3)) * END, 1), "s, deepest", round(float(gdb.min()), 1), "dB")
