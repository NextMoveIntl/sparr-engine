"""SparrFeintReel sound. NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes, the UI tap; Mixkit free licence), synthesis for the rest: time stopping at
the turn, the two lines being drawn, the line breaking, the strip's ticks, the canvas shot.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python3 scripts/feint_sfx.py <cues.json> <samples dir> <out dir> <vo48.wav>

THE VOICE COMES FIRST (as in best_sfx.py): the whole bed is keyed under the voice (duck()):
wherever the voice sounds the bed is held at least DUCK_DB under it; in the pauses it is left
alone. A hit that marks a key word puts its ring-out in the pause after the word (after()).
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
rng = np.random.default_rng(1202)
U = cues["U"]
K = cues["K"]
CUT = {w: t for t, w in cues["cuts"]}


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


def creak(d=0.5):
    """ropes taking a back: a low thrum and a dry stretch"""
    t = tt(d)
    thr = np.sin(2 * np.pi * (62 + 20 * np.exp(-t * 9)) * t) * np.exp(-t * 7)
    n = band(rng.standard_normal(len(t)), 240, 900) * np.exp(-t * 14) * 0.5
    return norm(thr + n)


def coin():
    """what a step costs him: short and bright"""
    return glint([1568, 2093, 3136], 0.34, 10, [0.5, 0.35, 0.18])


def crowd(d, f0=350, f1=2200):
    """a house full of people, far off: a band of noise that never sits still"""
    n = int(SR * d)
    x = band(rng.standard_normal((n, 2)), f0, f1)
    lfo = lowp(rng.standard_normal((n, 2)), 3.0)
    lfo = lfo / (np.abs(lfo).max() + 1e-9)
    return x * (0.7 + 0.3 * lfo)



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

T_ = cues["T"]
DA, DT, DB, DC, DD, DE, DF, DG, DH, DJ = (cues[k] for k in ("DA", "DT", "DB", "DC", "DD", "DE", "DF", "DG", "DH", "DJ"))
ph = U["phone"]


def line_draw(d=0.5, f0=900, f1=2600):
    """a line being drawn in the air: a thin rising tone with breath on it"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** u
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** 0.8
    return norm(s + 0.35 * band(rng.standard_normal(n), 1500, 5000) * np.sin(np.pi * u))


def snap_break():
    """the line breaking: a dry crack and small pieces"""
    n = int(SR * 0.5)
    tq = np.arange(n) / SR
    c = hip(rng.standard_normal(n), 1800) * np.exp(-tq * 60)
    for _ in range(7):
        f = 2400 + 3000 * rng.random()
        t0 = 0.03 + 0.3 * rng.random()
        c += 0.35 * np.sin(2 * np.pi * f * tq) * np.where(tq >= t0, np.exp(-(tq - t0) * 45), 0)
    return norm(c)


def stop_time(d=1.6):
    """time stopping: everything falls in pitch and goes out"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    f = 420 * (40 / 420) ** u
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - u) ** 1.2
    return norm(s + 0.3 * lowp(rng.standard_normal(n), 500) * (1 - u) ** 2)


# the room: a faint hum under the gym. It goes out when time stops, is thinner in Las Vegas (a
# far crowd takes over), is gone under the phone and the end card.
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.interp(
    t,
    [0, 0.5, DT["stop"] - 0.4, DT["stop"], DT["land"], DT["land"] + 0.3, ph["in"] - 0.9, ph["in"] - 0.4, ph["out"], ph["out"] + 0.4, U["endIn"], U["endIn"] + 0.3, END],
    [0, 1, 1, 0.0, 0.0, 1, 1, 0, 0, 1, 1, 0.3, 0.3],
)
S += room * lvl[:, None]

frozen = lambda x: DT["stop"] - 0.05 < x < DT["go"] - 0.02
# punches: air on every one (slow ones drawn out and lower)
for p in cues["punches"]:
    if frozen(p["t"]):
        continue
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else min(2.2, p["slow"] * 0.6))
    g = 0.07 * min(1.3, p["power"]) * (0.8 if p["slow"] > 1.2 else 1)
    put(S, pitch(AIR, k), p["land"] - 0.13 * min(2.5, p["slow"]), p["pan"], g)
# landed blows. Under 0.05 a touch; over it leather and a low body; the ones that are meant
# (0.12+) get the deep body as well; the heaviest leave the ear ringing.
for p in cues["pushes"]:
    m = p["mag"]
    if p["w"] == "F" and DF["povIn"] - 0.2 < p["t"] < DF["povOut"]:
        continue
    if m < 0.05:
        put(S, pat(), p["t"] - 0.01, -p["pan"], 0.2)
        continue
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, -p["pan"], 0.55 * min(1, m * 6))
    put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, m * 6))
    if m >= 0.12:
        put(S, body(0.8), p["t"], 0, min(0.6, 0.26 + (m - 0.12) * 2.2))
        put(S, pitch(GLOVE, 0.78), p["t"] - 0.01, -p["pan"] * 0.5, 0.42)
    if m >= 0.2:
        put(S, ringing(0.9, 3300), p["t"] + 0.04, 0, 0.05)
for p in cues["parries"]:
    put(S, pitch(GLOVE2, 1.25), p["t"] + 0.07, p["pan"], 0.36)
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, p["pan"], 0.2)
for p in cues["rolls"]:
    put(S, swish(0.4, 180, 600), p["t"] + 0.05, p["pan"], 0.24)
for p in cues["feints"]:
    put(S, swish(0.12, 500, 1500), p["t"] + 0.02, p["pan"], 0.1 + 0.05 * min(2, p["amt"]))
    put(S, scuff(0.1), p["t"] + 0.03, p["pan"], 0.05)
for s in cues["steps"]:
    if s["t1"] < 0.2 or frozen(s["t1"]):
        continue
    put(S, step(), s["t1"] - 0.012, s["pan"], 0.11)
for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)
# a right hand that finds nobody: a long, heavy whoosh and no leather
for m in cues["MISSES"]:
    put(S, pitch(WHIP, 0.8), m["t"] - 0.2, -0.1, 0.34)

# ------------------------------------------------ A · the round you lose --
put(S, thud(1.3, 72, 30, 3.0), 0.03, 0, 0.36)
put(S, tock(700, 0.12), DA["first"] + 0.06, 0, 0.14)
for i in range(3):
    put(S, tick(1500 + i * 160, 0.03), DA["rounds"] + i * 0.26, 0, 0.16)
put(S, bell(1.2, 1040), DA["rounds"] - 0.3, 0, 0.07)
# «وهو واقف بيستنّى»: his right hand loads
put(S, riser(0.6, 160, 700), DA["load"], -0.25, 0.14)
put(S, tock(700, 0.14), DA["faster"], -0.2, 0.2)

# ------------------------------------------------- T · time stops --
put(S, stop_time(1.5), DT["stop"] - 0.45, 0, 0.5)
put(S, thud(1.7, 76, 30, 2.6), DT["stop"] - 0.05, 0, 0.42)
put(S, glass(2.2), DT["stop"] + 0.1, 0, 0.09)
# still air: one thin glass note under the whole stop, so it is not dead
hold = DT["go"] - DT["stop"]
n = int(SR * hold)
u = np.linspace(0, 1, n)
air = (np.sin(2 * np.pi * 523.25 * tt(hold)) + 0.5 * np.sin(2 * np.pi * 784.9 * tt(hold))) * 0.5 * np.minimum(1, u * 8) * np.minimum(1, (1 - u) * 12)
air = air * (0.8 + 0.2 * np.sin(2 * np.pi * 0.45 * tt(hold)))
put(S, air, DT["stop"], 0, 0.035)
for i in range(int(hold / 1.05)):
    put(S, thud(0.5, 60, 38, 9), DT["stop"] + 0.6 + i * 1.05, 0, 0.13)  # the heart, slow
    put(S, thud(0.4, 55, 36, 11), DT["stop"] + 0.6 + i * 1.05 + 0.24, 0, 0.08)
put(S, thud(0.8, 100, 42, 6), after(DT["not"]) , 0, 0.42)
put(S, tock(640, 0.18), DT["not"], 0, 0.16)
put(S, line_draw(0.55, 700, 2100), DT["line"], 0.2, 0.2)
for i, tp in enumerate(DT["pulses"]):
    put(S, glint([1320 * 2 ** (i * 2 / 12), 1980 * 2 ** (i * 2 / 12)], 0.4, 8, [0.22, 0.1]), tp + 0.3, 0.1, 0.2)
    put(S, swish(0.3, 900, 2600), tp, 0.2 - 0.2 * i, 0.08)
put(S, tock(880, 0.12), DT["target"], -0.1, 0.14)
put(S, pitch(line_draw(0.4, 500, 1300), 0.8), DT["his"], -0.25, 0.22)
put(S, riser(0.5, 160, 700), DT["his"], -0.25, 0.12)
# it moves again: everything comes back up into the blow
put(S, riser(DT["land"] - DT["go"], 120, 1800), DT["go"], 0, 0.32)
put(S, body(1.2), DT["land"], 0, 0.5)

# ------------------------------------------- B · name him; three boxes --
put(S, tock(640, 0.16), DB["tag"], -0.25, 0.2)
put(S, tick(1500, 0.03), DB["one"], 0.25, 0.2)
put(S, tick(1900, 0.03), DB["two"] - 0.15, -0.25, 0.2)
for i in range(3):
    put(S, tock(760 + i * 110, 0.1), DB["three"] + i * 0.12, 0.3 - 0.3 * i, 0.24)
put(S, thud(0.7, 100, 42, 7), DB["three"], 0, 0.2)
for i, p in enumerate(cues["POINTS"]):
    put(S, tock(880 + i * 60, 0.12), p["at"], 0, 0.2)
    put(S, thud(0.7, 100, 42, 7), p["at"] - 0.05, 0, 0.22)

# ------------------------------------------------- C · one: the feint --
put(S, line_draw(0.5, 700, 2100), DC["line"], 0.2, 0.14)
put(S, buzz(0.4), after(DC["x"]) if after(DC["x"]) - DC["x"] < 0.4 else DC["x"], 0, 0.22)
put(S, tock(820, 0.14), DC["feint"], 0.2, 0.2)
put(S, tick(1500, 0.03), DC["shoulder"], 0.2, 0.16)
put(S, pitch(line_draw(0.25, 900, 1800), 1.0), DC["half"], 0.2, 0.12)
put(S, step(0.8), DC["stepIn"] + 0.2, 0.2, 0.14)
put(S, line_draw(0.4, 700, 2100), DC["feintAt"] - 0.75, 0.2, 0.1)
put(S, snap_break(), DC["feintAt"] + 0.09, 0.15, 0.3)
# «بينكشف»: slow. The air goes out of the room, a low note holds him there.
put(S, stop_time(1.2), DC["miss"] + 0.05, 0, 0.26)
put(S, riser(0.7, 300, 1500), DC["open"] - 0.1, -0.2, 0.12)
put(S, glint([988, 1482], 0.9, 4, [0.2, 0.1]), DC["open"] + 0.25, -0.2, 0.14)

# ----------------------------------------------- D · two: the timing --
put(S, pitch(WHIP, 1.5), DD["stripIn"], 0, 0.1)
for b in cues["BEATS"]:
    if b["who"] == "you":
        put(S, tick(1700, 0.035), b["t"], 0.3, 0.22)
        put(S, tock(1180, 0.06), b["t"], 0.3, 0.07)
    else:
        put(S, tock(520 if b["hit"] else 660, 0.12), b["t"], -0.3, 0.2 if b["hit"] else 0.13)
put(S, buzz(0.4), DD["x"], 0, 0.2)
put(S, tock(600, 0.16), DD["when"], -0.25, 0.18)

# ------------------------------------------- E · three: twos and threes --
put(S, buzz(0.4), DE["x"], 0, 0.2)
for i, tl in enumerate(DE["lines"]):
    put(S, pitch(line_draw(0.28, 800, 2000), 1 + 0.12 * i), tl, 0.2, 0.15)
    put(S, tick(1500 + 180 * i, 0.03), tl + 0.2, 0.2, 0.16)
put(S, pitch(line_draw(0.4, 500, 1300), 0.8), DE["his"], -0.25, 0.16)
for i in range(3):
    put(S, pitch(line_draw(0.2, 800, 2000), 1 + 0.12 * i), DE["yours"] - 0.3 + i * 0.12, 0.2, 0.12)

# --------------------------------------- F · Calzaghe v Hopkins, Las Vegas --
vegas = crowd(T_["TG"] - T_["TF"]) * 0.05
env = np.interp(np.arange(len(vegas)) / SR + T_["TF"], [T_["TF"], T_["TF"] + 0.6, DF["kdLand"] - 0.5, DF["kdLand"] + 0.1, DF["povIn"] + 0.05, DF["rise"], DF["povOut"] + 0.3, DF["double"], DF["points"], T_["TG"] - 0.4, T_["TG"]], [0, 0.6, 0.6, 1.6, 0.15, 0.3, 1.0, 1.3, 1.5, 0.8, 0])
put(S, vegas * env[:, None], T_["TF"], 0, 1.0)
put(S, thud(1.2, 86, 34, 4.0), DF["card"], 0, 0.36)
put(S, tock(820, 0.1), DF["nameA"], 0.25, 0.2)
put(S, tock(700, 0.1), DF["nameB"], -0.25, 0.2)
put(S, tick(1700, 0.03), DF["year"], 0, 0.2)
put(S, tock(640, 0.16), DF["counter"], -0.25, 0.16)
put(S, bell(1.6, 1040), DF["round"] - 0.05, 0, 0.12)
# the short right, slow: the air leaves, then the blow, then the canvas
put(S, stop_time(0.7), DF["kdLand"] - 0.55, 0, 0.3)
put(S, body(1.4), DF["kdLand"], 0, 0.62)
put(S, pitch(GLOVE, 0.7), DF["kdLand"] - 0.01, 0.1, 0.5)
put(S, thud(1.0, 70, 30, 5), DF["povIn"], 0.1, 0.5)  # the canvas
put(S, ringing(1.6, 3100), DF["povIn"], 0, 0.11)
put(S, lowp(crowd(DF["povOut"] - DF["povIn"]), 420) * 0.5, DF["povIn"], 0, 0.3)  # the house, heard from the floor
for i in range(2):
    put(S, thud(0.5, 60, 38, 9), DF["povIn"] + 0.18 + i * 0.36, 0, 0.2)
put(S, riser(DF["povOut"] - DF["rise"] + 0.1, 150, 1500), DF["rise"] - 0.1, 0, 0.24)
for i, tl in enumerate(cues["LANDED"]["calzaghe"]):
    put(S, tick(1500 + 40 * i, 0.025), tl + 0.02, 0.3, 0.1)
put(S, glint([784, 1175, 1568], 0.8, 4, [0.2, 0.14, 0.08]), after(DF["double"]), 0, 0.2)
put(S, bell(1.8, 1040), DF["points"] - 0.55, 0, 0.14)
put(S, thud(0.8, 100, 42, 6), after(DF["points"]), 0, 0.36)
put(S, tock(640, 0.18), DF["points"], 0, 0.14)

# ------------------------------------------------------- G · the idea --
put(S, buzz(0.4), DG["x"], 0, 0.2)
put(S, line_draw(0.4, 700, 2100), DG["line"], 0.2, 0.14)
put(S, pitch(line_draw(0.35, 500, 1300), 0.8), DG["his"], -0.25, 0.14)
put(S, snap_break(), DG["feintAt"] + 0.09, 0.15, 0.28)

# ----------------------------------------------------------- H · the bag --
for t0, amp in cues["BAG_HITS"]:
    put(S, pitch(GLOVE, 0.8), t0 - 0.01, -0.2, 0.55)
    put(S, body(0.9), t0, -0.2, 0.3 + amp * 3)
    put(S, chainrattle(0.45), t0 + 0.03, -0.2, 0.1 + amp)
put(S, creakbag(1.0), cues["BAG_HITS"][1][0] + 0.25, -0.2, 0.16)
put(S, creakbag(1.0), cues["BAG_HITS"][3][0] + 0.25, -0.2, 0.14)
put(S, pitch(line_draw(0.25, 900, 1800), 1.0), DH["line"], 0.1, 0.1)
put(S, tick(900, 0.04), DH["look"] + 0.1, -0.2, 0.1)

# ------------------------------------------------------------ I · the app --
# the cut's thud sits in the pause before the name; the ring waits for the pause after it
put(S, thud(1.2, 90, 36, 4.0), T_["TI"], 0, 0.4)
put(S, thud(0.5, 100, 40, 9), U["sparr"], 0, 0.12)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), after(U["sparr"]) + 0.02, 0, 0.4)
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
for i, tp in enumerate(ph["pins"]):
    put(S, glint([1320 * (1 + 0.1 * i), 1980 * (1 + 0.1 * i)], 0.45, 7, [0.2, 0.1]), tp, -0.2 + 0.1 * i, 0.16)
put(S, swish(0.4, 400, 1600), ph["what"] + 0.02, 0, 0.16)
put(S, swish(0.35, 600, 1800), ph["scroll"], 0, 0.1)
put(S, tock(820, 0.1), ph["box"], 0, 0.18)
put(S, tock(900, 0.12), ph["get"], 0, 0.14)
put(S, glint([880, 1320, 1760], 0.9, 4, [0.2, 0.14, 0.08]), after(ph["get"] + 0.3), 0, 0.26)
put(S, TAP, ph["tap"] - 0.01, 0, 0.5)
put(S, glint([1175, 1760], 0.5, 6, [0.2, 0.1]), ph["tap"] + 0.06, 0, 0.2)

# ------------------------------------- J · the one you send it to; the end --
put(S, tock(760, 0.14), DJ["sendIn"], 0, 0.2)
put(S, pitch(WHIP, 1.5), DJ["sendIn"], 0, 0.12)
put(S, line_draw(0.35, 700, 2100), DJ["line"], 0.2, 0.12)
put(S, snap_break(), DJ["feintAt"] + 0.09, 0.15, 0.26)
put(S, thud(1.2, 90, 36, 4.0), U["endIn"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["endIn"] + 0.02, 0, 0.35)
put(S, glint([784, 1175], 1.0, 3.5, [0.18, 0.1]), U["tagline"] + 0.05, 0, 0.14)

peak = np.max(np.abs(S))
S = S / max(peak, 1e-9) * 0.89
S, gdb = duck(S)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, S.astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 3))
print("ducked more than 3 dB for", round(float(np.mean(gdb < -3)) * END, 1), "s, deepest", round(float(gdb.min()), 1), "dB")
