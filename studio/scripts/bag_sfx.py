"""SparrBagReel sound. NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes, the UI tap; Mixkit free licence), synthesis for the rest: the bag's chain and
its hook, the round clock, the opening that shuts, the plan breaking.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python bag_sfx.py <cues.json> <samples dir> <out dir>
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
rng = np.random.default_rng(2511)
U = cues["U"]
K = cues["K"]
D = cues["D"]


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
ph = U["phone"]
TT = cues["T"]

# the room: a faint hum under the gym; down for «ليش؟», gone under the phone and the end card
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.interp(
    t,
    [0, 0.4, D["R1"]["stop"] - 0.1, D["R1"]["stop"] + 0.4, TT["T3"] - 0.1, TT["T3"] + 0.2, TT["T8"] - 0.1, TT["T8"] + 0.3, TT["T9"] - 0.1, TT["T9"] + 0.3, ph["in"] - 0.7, ph["in"] - 0.3, ph["out"], ph["out"] + 0.4, U["endIn"], U["endIn"] + 0.5, END],
    [0.6, 1, 1, 0.15, 0.15, 1, 1, 1.6, 1.6, 1, 1, 0, 0, 1, 1, 0.3, 0.3],
)
S += room * lvl[:, None]

# punches: air on every one (slow ones drawn out and quieter)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.065 * min(1.3, p["power"]) * (0.7 if p["slow"] > 1.2 else 1) * p["g"]
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], p["pan"], g)
# the bag: leather, the weight of it, and the chain. A jab is a slap; the ones that are meant
# have the low body under them and the hook creaking after.
for b in cues["bag"]:
    a = b["amp"]
    g = b["g"]
    put(S, pitch(GLOVE, 0.74 + 0.1 * rng.random()), b["t"] - 0.01, -0.2, min(0.62, 0.3 + a * 2.4) * g)
    put(S, thud(0.32, 150, 62, 15), b["t"], -0.2, min(0.55, 0.2 + a * 2.0) * g)
    put(S, chainrattle(0.4), b["t"] + 0.025, -0.25, min(0.2, 0.035 + a * 0.55) * g)
    if a >= 0.05:
        put(S, body(0.9), b["t"], -0.2, min(0.7, 0.2 + a * 1.8) * g)
    if a >= 0.18:
        put(S, creakbag(), b["t"] + 0.12, -0.25, 0.3 * g)
        put(S, thud(1.4, 68, 28, 4.0), b["t"], 0, 0.55 * g)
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

# ------------------------------------------------------- the hook (0–T1) --
put(S, thud(1.3, 72, 30, 3.0), 0.02, 0, 0.42)
put(S, tock(700, 0.12), K["or0"], 0, 0.1)
put(S, thud(0.9, 84, 34, 5.0), K["spar0"] + 0.18, 0, 0.3)

# ------------------------------------------- B1 · the man who owns the bag --
b1 = D["B1"]
for i in range(6):
    tp = b1["pipsFrom"] + (i + 1) / 7 * (b1["pipsTo"] - b1["pipsFrom"])
    put(S, tock(620 + i * 70, 0.1), tp, 0.3 - i * 0.12, 0.2)
put(S, riser(b1["big"] - b1["load"] - 0.05, 110, 1500), b1["load"], 0, 0.3)
put(S, buzz(0.5, 62), b1["big"] + 0.01, 0, 0.3)
put(S, ringing(0.8, 2900), b1["big"] + 0.05, 0, 0.05)

# -------------------------------------------------- R1 · his first round --
r1 = D["R1"]
put(S, thud(1.1, 80, 32, 4.0), K["changes"], 0, 0.4)
put(S, glass(1.0), r1["ghostIn"] + 0.05, -0.2, 0.07)
put(S, tock(1250, 0.1), r1["ghostIn"], -0.2, 0.14)
# his shots find nobody: long whooshes and no leather
for tm in (9.72, 10.02, 10.4, 10.78):
    put(S, swish(0.42, 220, 1200), tm - 0.14, 0.1, 0.2)
# the clock runs two minutes in a second and stops there
n = 22
for i in range(n):
    u = i / (n - 1)
    put(S, tick(1500 + 500 * u, 0.025), r1["clockFrom"] + u * (r1["clockTo"] - r1["clockFrom"]), 0, 0.13)
put(S, buzz(0.5, 74), r1["clockTo"], 0, 0.26)
put(S, thud(0.9, 90, 38, 5.0), r1["clockTo"], 0, 0.36)
# «ليش؟»: the room stops
put(S, thud(1.7, 76, 30, 2.6), r1["stop"], 0, 0.44)
put(S, glass(1.4), r1["stop"] + 0.2, 0, 0.08)

# ---------------------------------------------------- the two worlds, named --
put(S, thud(1.0, 82, 34, 4.5), TT["T3"] + 0.02, 0, 0.34)
put(S, thud(1.2, 74, 30, 4.5), D["D2"]["tags"], 0, 0.4)
put(S, buzz(0.4, 70), D["D2"]["tags"] + 0.01, 0, 0.16)

# ------------------------------------------------------ B3 · the bag's world --
b3 = D["B3"]
put(S, tock(900, 0.12), b3["pin"] + 0.1, -0.25, 0.2)
put(S, glint([784, 1175], 0.6, 5, [0.2, 0.12]), b3["pin"] + 0.12, -0.25, 0.2)
put(S, faller(0.5, 700, 200), b3["hands"] + 0.55, 0.2, 0.1)
for i, tc in enumerate(b3["chipsA"]):
    put(S, tock(820 + i * 130, 0.1), tc, 0.25 - i * 0.25, 0.24)
for i, tc in enumerate(b3["chipsB"]):
    put(S, tock(700 + i * 130, 0.12), tc, 0.25 - i * 0.25, 0.26)
    put(S, thud(0.5, 100, 44, 9), tc, 0, 0.2)
# thousands: a roll that speeds up, and a bright end
n = 46
for i in range(n):
    u = (i / (n - 1)) ** 0.6
    put(S, tick(1300 + 900 * u, 0.02), b3["count"] + u * (b3["countTo"] - b3["count"]), 0.1, 0.07 + 0.05 * u)
put(S, glint([1046, 1568, 2093], 0.9, 4, [0.2, 0.14, 0.1]), b3["countTo"], 0, 0.26)

# -------------------------------------------------- R3 · sparring's world --
r3 = D["R3"]
put(S, thud(1.0, 80, 34, 4.5), TT["T5"] + 0.02, 0, 0.32)
for i in range(2):
    put(S, tock(760 + i * 120, 0.1), 30.2 + i * 0.4, -0.3, 0.18)
put(S, tock(1100, 0.1), r3["read"], -0.25, 0.22)
put(S, swish(0.5, 220, 1200), 31.3, 0.1, 0.2)
put(S, tick(1500, 0.03), r3["line"] + 0.1, 0, 0.14)
put(S, tick(1100, 0.03), 33.3, 0, 0.14)
put(S, tick(1700, 0.03), 33.74, 0, 0.14)
# the opening: there, four ticks of it, gone
put(S, glint([1175, 1760, 2349], 0.7, 5, [0.22, 0.14, 0.08]), r3["open"], -0.25, 0.3)
for i in range(4):
    put(S, tick(1900 - i * 140, 0.03), r3["open"] + 0.22 + i * (r3["shut"] - r3["open"] - 0.25) / 4, -0.25, 0.16)
put(S, buzz(0.42, 88), r3["shut"], -0.25, 0.26)
put(S, thud(0.6, 95, 40, 8), r3["shut"], 0, 0.24)
put(S, ringing(0.9, 3200), r3["got"] + 0.05, 0, 0.06)

# ------------------------------------------------------------ the thesis --
d4 = D["D4"]
put(S, thud(1.0, 82, 34, 4.5), TT["T6"] + 0.02, 0, 0.32)
put(S, tock(820, 0.12), d4["hit"], 0, 0.22)
put(S, thud(1.1, 78, 32, 4.2), K["toHit"], 0, 0.44)
put(S, tock(820, 0.12), d4["fight"], 0, 0.22)
put(S, thud(1.3, 72, 30, 3.8), K["toFight"], 0, 0.5)
put(S, buzz(0.4, 70), K["toFight"] + 0.01, 0, 0.16)

# ------------------------------------------------------- the three things --
d5 = D["D5"]
for i in range(3):
    put(S, tock(700 + i * 110, 0.12), d5["three"] + i * 0.12, 0.25 - i * 0.25, 0.24)
put(S, thud(0.7, 100, 42, 7), d5["three"], 0, 0.3)
put(S, buzz(0.4, 80), d5["no"], 0, 0.2)
for k in ("one", "two", "thr"):
    put(S, tock(1000, 0.1), d5[k], 0, 0.24)
    put(S, thud(0.6, 100, 42, 8), d5[k], 0, 0.3)
# one
put(S, tick(1500, 0.03), d5["topOn1"] + 0.15, -0.2, 0.14)
put(S, tock(1900, 0.05), d5["lock"], -0.2, 0.26)
put(S, tock(1300, 0.06), d5["lock"] + 0.05, -0.2, 0.2)
put(S, thud(0.7, 90, 40, 7), d5["botOn1"], 0, 0.22)
put(S, swish(0.45, 220, 1200), d5["short"] - 0.12, 0.1, 0.24)
put(S, buzz(0.3, 88), d5["short"] + 0.05, 0, 0.18)
put(S, buzz(0.3, 96), d5["close"], 0, 0.18)
# two
for a, b in cues["LOW"]:
    put(S, faller(0.3, 900, 300), a, 0.2, 0.1)
    put(S, glint([1175, 1760], 0.5, 6, [0.2, 0.12]), a + 0.12, 0.2, 0.2)
put(S, thud(0.7, 90, 40, 7), d5["botOn2"], 0, 0.24)
put(S, riser(0.55, 140, 1500), d5["punished"] - 0.6, 0, 0.24)
put(S, thud(1.5, 70, 28, 5.0), d5["punished"], 0, 0.6)
put(S, ringing(), d5["punished"] + 0.05, 0, 0.1)
put(S, buzz(0.4, 74), d5["punished"] + 0.02, 0, 0.16)
# three
put(S, glint([784, 1175, 1568], 0.8, 4, [0.2, 0.13, 0.08]), d5["topOn3"] + 0.2, -0.25, 0.22)
put(S, thud(0.7, 90, 40, 7), d5["botOn3"], 0, 0.22)
put(S, buzz(0.34, 88), d5["shutFrom"] + 0.05, -0.25, 0.2)
put(S, buzz(0.26, 96), d5["blocked"] + 0.04, -0.25, 0.16)
put(S, glint([1175, 1760, 2349], 0.7, 5, [0.24, 0.15, 0.09]), d5["open"], -0.25, 0.32)
n = 5
for i in range(n):
    put(S, tick(1900 - i * 120, 0.03), d5["open"] + 0.2 + i * (d5["shut"] - d5["open"] - 0.25) / n, -0.25, 0.14)
put(S, thud(1.2, 76, 30, 5.0), d5["land"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 0.9, 4, [0.2, 0.14, 0.1]), d5["land"] + 0.03, 0, 0.24)
put(S, buzz(0.42, 88), d5["shut"], -0.25, 0.26)
put(S, thud(0.6, 95, 40, 8), d5["shut"], 0, 0.24)

# ------------------------------------------------------------ R6 · Tyson --
r6 = D["R6"]
put(S, thud(1.2, 78, 32, 4.2), TT["T8"] + 0.02, 0, 0.32)
put(S, tock(820, 0.12), r6["card"] + 0.05, 0.2, 0.2)
put(S, tock(700, 0.12), K["tyson"], 0.2, 0.2)
for i in range(3):
    put(S, tock(900 + i * 140, 0.09), r6["plan"] + 0.1 + i * 0.16, 0.25, 0.2)
tl = r6["land"]
put(S, riser(tl - K["until"] - 0.05, 120, 1500), K["until"], 0, 0.3)
put(S, thud(1.6, 68, 28, 4.6), tl, 0, 0.64)
put(S, pitch(GLOVE, 0.66), tl - 0.01, 0, 0.5)
put(S, ringing(), tl + 0.05, 0, 0.11)
put(S, glass(1.3), tl + 0.06, 0.25, 0.16)
put(S, buzz(0.42, 74), tl + 0.02, 0, 0.16)

# ----------------------------------------------------------- both matter --
d7 = D["D7"]
put(S, thud(1.0, 82, 34, 4.5), TT["T9"] + 0.02, 0, 0.3)
for k in ("okTop", "okBot"):
    put(S, thud(0.6, 100, 42, 8), d7[k], 0, 0.3)
    put(S, glint([1046, 1568, 2093], 0.8, 4.5, [0.22, 0.14, 0.1]), d7[k] + 0.03, -0.3, 0.3)
put(S, riser(0.9, 180, 1400), d7["glow"], 0.2, 0.2)
put(S, glint([523, 784, 1046], 1.4, 2.6, [0.2, 0.14, 0.1]), d7["glow"] + 0.85, 0.2, 0.22)
put(S, glint([1046, 1568, 2093], 0.8, 4, [0.2, 0.14, 0.1]), d7["when"] + 0.03, 0, 0.2)
put(S, glass(1.0), d7["ghostIn"] + 0.05, -0.2, 0.07)
for tm in (82.5, 82.92):
    put(S, swish(0.45, 220, 1200), tm - 0.14, 0.1, 0.22)
put(S, thud(0.9, 80, 34, 5), d7["sparOnly"], 0, 0.24)
put(S, faller(0.6, 600, 120), d7["sparOnly"], 0, 0.12)
for i, ta in enumerate(d7["again"]):
    put(S, buzz(0.36, 80 + i * 8), ta + 0.02, 0, 0.2)

# ------------------------------------------------- G · a bag in every gym --
gg = D["G"]
put(S, thud(1.2, 76, 32, 4.0), TT["T10"] + 0.02, 0, 0.34)
for i in range(9):
    tp = gg["bagsFrom"] + i / 9 * (gg["bagsTo"] - gg["bagsFrom"])
    put(S, tock(560 + i * 60, 0.1), tp, -0.6 + i * 0.15, 0.17)
put(S, faller(1.1, 1200, 160), gg["down"], 0, 0.14)
put(S, glass(1.2), gg["ghost"] + 0.1, -0.25, 0.08)
put(S, tock(700, 0.16), gg["q"], -0.25, 0.26)

# ------------------------------------------------------------ I · the app --
put(S, thud(1.2, 90, 36, 4.0), U["sparr"], 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["sparr"] + 0.02, 0, 0.4)
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
for i, tp in enumerate(ph["pins"]):
    put(S, glint([1320 * (1 + 0.12 * i), 1980 * (1 + 0.12 * i)], 0.45, 7, [0.2, 0.1]), tp, -0.2 + 0.2 * i, 0.16)
put(S, swish(0.4, 400, 1600), ph["profile"] + 0.02, 0, 0.16)
put(S, swish(0.4, 400, 1600), ph["session"] + 0.02, 0, 0.16)
put(S, swish(0.5, 500, 1700), ph["scroll"] + 0.2, 0, 0.1)
put(S, TAP, ph["tap"], 0, 0.5)
put(S, glint([1046, 1568], 0.5, 6, [0.2, 0.1]), ph["tap"] + 0.03, 0, 0.24)

# ------------------------------------- J · the one you send it to; the end --
jj = D["J"]
put(S, tock(760, 0.14), jj["sendIn"], 0, 0.22)
put(S, pitch(WHIP, 1.5), jj["sendIn"], 0, 0.12)
put(S, tock(1000, 0.1), jj["champ"], 0.2, 0.2)
zz = D["Z"]
put(S, pitch(GLOVE2, 1.1), zz["touch"] - 0.01, 0, 0.4)
put(S, thud(0.6, 110, 48, 9), zz["touch"], 0, 0.3)
put(S, thud(1.2, 90, 36, 4.0), U["endIn"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["endIn"] + 0.02, 0, 0.35)

peak = np.max(np.abs(S))
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, (S / max(peak, 1e-9) * 0.89).astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
