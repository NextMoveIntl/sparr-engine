"""SparrPressReel sound. NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes, the UI tap; Mixkit free licence), synthesis for the rest: the ropes giving,
the round bell, the toll each of his steps costs, the house in Las Vegas when the hook lands.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python press_sfx.py <cues.json> <samples dir> <out dir>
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
rng = np.random.default_rng(2211)
U = cues["U"]
K = cues["K"]
DA, DC, DD, DE, DF, DG, DH, DJ = (cues[k] for k in ("DA", "DC", "DD", "DE", "DF", "DG", "DH", "DJ"))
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


S = np.zeros((N, 2))
t = np.arange(N) / SR
ph = U["phone"]

# the room: a faint hum under the gym; it drops out at «بس…», is heavier in Las Vegas, and is
# gone under the phone and the end card
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.interp(
    t,
    [0, 0.5, DA["stop"] - 0.1, DA["stop"] + 0.4, DA["lane"] - 0.2, DA["lane"] + 0.4, CUT["F"] - 0.1, CUT["F"] + 0.3, CUT["G"] - 0.1, CUT["G"] + 0.3, ph["in"] - 0.7, ph["in"] - 0.3, ph["out"], ph["out"] + 0.4, U["endIn"], U["endIn"] + 0.5, END],
    [0, 1, 1, 0.2, 0.2, 1, 1, 1.8, 1.8, 1, 1, 0, 0, 1, 1, 0.3, 0.3],
)
S += room * lvl[:, None]

# punches: air on every one (slow ones drawn out and quieter)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.07 * min(1.3, p["power"]) * (0.7 if p["slow"] > 1.2 else 1)
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], p["pan"], g)
# landed blows. Under 0.05 a touch; over it leather and a low body; the ones that are meant
# (0.12+) get the deep body as well. A body shot is duller and lower.
for p in cues["pushes"]:
    m = p["mag"]
    if m < 0.05:
        put(S, pat(), p["t"] - 0.01, -p["pan"], 0.2)
        continue
    if p["body"]:
        put(S, pitch(GLOVE, 0.74), p["t"] - 0.01, -p["pan"], 0.5)
        put(S, body(0.8), p["t"], 0, 0.55)
        continue
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, -p["pan"], 0.55 * min(1, m * 6))
    put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, m * 6))
    if m >= 0.12:
        put(S, body(0.8), p["t"], 0, min(0.6, 0.26 + (m - 0.12) * 2.2))
        put(S, pitch(GLOVE, 0.78), p["t"] - 0.01, -p["pan"] * 0.5, 0.42)
for p in cues["bodyHooks"]:
    put(S, pitch(AIR, 0.85), p["t"] + 0.07, p["pan"], 0.08)
for p in cues["parries"]:
    put(S, pitch(GLOVE2, 1.25), p["t"] + 0.07, p["pan"], 0.36)
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, p["pan"], 0.2)
for p in cues["rolls"]:
    put(S, swish(0.4, 180, 600), p["t"] + 0.05, p["pan"], 0.24)
for p in cues["feints"]:
    put(S, swish(0.12, 500, 1500), p["t"] + 0.02, p["pan"], 0.12)
for s in cues["steps"]:
    if s["t1"] < 0.2:
        continue
    put(S, step(), s["t1"] - 0.012, s["pan"], 0.11)
for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)
# the ropes giving
for t0, amp in cues["ropes"]:
    put(S, creak(), t0, 0.35, min(0.5, 0.12 + amp * 2.6))

# ------------------------------------------------ A · the round you lose --
put(S, thud(1.3, 72, 30, 3.0), 0.03, 0, 0.36)
put(S, tock(700, 0.12), U["hook"]["pulse"], 0, 0.16)
for i, ts in enumerate(DA["steps"]):
    put(S, tock(640 + i * 110, 0.12), ts + 0.3, 0.1 + i * 0.12, 0.24)
put(S, thud(1.1, 80, 32, 4.0), DA["ropes"], 0.2, 0.6)
put(S, buzz(0.4, 78), DA["ropes"] + 0.02, 0.2, 0.22)
put(S, bell(), DA["bell"] - 0.05, 0, 0.2)
put(S, tock(700, 0.14), DA["stronger"], -0.2, 0.2)
# «بس…»: the room stops
put(S, thud(1.7, 76, 30, 2.6), DA["stop"] - 0.12, 0, 0.42)
put(S, glass(1.4), DA["stop"] + 0.08, 0, 0.08)
put(S, thud(0.8, 100, 42, 6), DA["not"], 0, 0.5)
put(S, tock(640, 0.18), DA["not"], 0, 0.3)
# the lens goes up; the line is drawn
put(S, riser(0.95, 160, 1500), DA["lane"] - 0.1, 0, 0.24)
put(S, swish(0.9, 300, 1200), DA["lane"], 0, 0.14)
put(S, thud(1.2, 74, 30, 4.5), DA["laneTag"], 0, 0.36)
put(S, buzz(0.4, 70), DA["laneTag"] + 0.01, 0, 0.16)

# ----------------------------------------------- C · off the straight line --
for i in range(3):
    put(S, tock(700 + i * 110, 0.12), DC["three"] + i * 0.12, 0.25 - i * 0.25, 0.24)
put(S, thud(0.7, 100, 42, 7), DC["three"], 0, 0.3)
put(S, tock(1000, 0.1), DC["one"], 0, 0.22)
put(S, thud(0.6, 100, 42, 8), DC["one"], 0, 0.28)
put(S, faller(0.5, 900, 200), DC["wrongFrom"] - 0.1, 0, 0.12)
put(S, buzz(0.42, 88), DC["x1"], 0, 0.24)
put(S, thud(0.6, 95, 40, 8), DC["x1"], 0, 0.22)
put(S, buzz(0.3, 88), DC["x2"], 0, 0.22)
put(S, swish(0.5, 400, 1800), DC["angle"] + 0.04, 0.25, 0.22)
put(S, glint([784, 1175, 1568], 0.9, 4, [0.22, 0.14, 0.08]), DC["angle"] + 0.5, 0.25, 0.26)
# his shot finds nobody: a long, heavy whoosh and no leather
put(S, pitch(AIR, 0.55), DC["miss"] - 0.1, -0.1, 0.3)
put(S, swish(0.5, 200, 1100), DC["miss"] - 0.12, -0.1, 0.26)
for i, tc in enumerate(DC["chips"]):
    put(S, tock(820 + i * 130, 0.1), tc, -0.25 + i * 0.25, 0.22)
put(S, riser(0.55, 200, 1400), DC["over"] - 0.1, 0, 0.18)
put(S, tock(1000, 0.1), DC["tagYou"], 0.2, 0.2)
put(S, thud(0.9, 80, 34, 5.0), DC["tagPath"], 0, 0.26)
put(S, buzz(0.3, 74), DC["tagPath"] + 0.01, 0, 0.12)

# ------------------------------------------------- D · every step costs --
put(S, tock(1000, 0.1), DD["two"], 0, 0.22)
put(S, thud(0.6, 100, 42, 8), DD["two"], 0, 0.28)
for i, x in enumerate(cues["TOLL"]):
    put(S, tock(520, 0.08), x["step"], -0.25, 0.16)
    put(S, coin(), x["land"] + 0.03, 0.2, 0.3)
put(S, tock(900, 0.1), DD["tagJab"], 0.2, 0.16)
put(S, tock(760, 0.12), DD["tagStraight"], 0.2, 0.18)
put(S, tock(1150, 0.09), DD["headAt"] - 0.1, -0.2, 0.16)
put(S, tock(1150, 0.09), DD["bodyAt"] - 0.1, -0.2, 0.16)
put(S, tock(700, 0.14), DD["think1"], -0.25, 0.22)
put(S, tock(600, 0.14), DD["think2"], -0.25, 0.22)
put(S, faller(0.5, 1200, 300), DD["think2"], -0.25, 0.12)

# ------------------------------------------------------ E · on the ropes --
put(S, tock(1000, 0.1), DE["threeAt"], 0, 0.22)
put(S, thud(0.6, 100, 42, 8), DE["threeAt"], 0, 0.28)
put(S, buzz(0.35, 70), DE["band"], 0.3, 0.16)
put(S, buzz(0.42, 88), DE["x"], 0, 0.2)
put(S, thud(0.6, 95, 40, 8), DE["x"], 0, 0.18)


def clinch_out(tc, tt_, te, pan=0.2):
    put(S, thud(0.5, 92, 46, 9), tc + 0.3, pan, 0.4)
    put(S, scuff(0.3), tc + 0.05, pan, 0.2)
    put(S, swish(0.8, 200, 900), tt_, pan, 0.26)
    for i in range(3):
        put(S, scuff(0.22), tt_ + i * (te - tt_) / 3, pan, 0.16)
    put(S, swish(0.4, 300, 1400), te, pan, 0.2)


clinch_out(DE["clinch"], DE["turn"], DE["exit"])
for i, tc in enumerate(DE["chips"]):
    put(S, tock(820 + i * 130, 0.1), tc, 0.25 - i * 0.25, 0.22)
put(S, riser(0.55, 200, 1400), DE["over"] - 0.1, 0, 0.18)
put(S, thud(1.0, 78, 32, 4.5), DE["his"], 0.3, 0.3)
put(S, buzz(0.35, 72), DE["his"] + 0.01, 0.3, 0.14)
put(S, thud(0.9, 96, 40, 5), DE["yours"], 0, 0.26)
put(S, glint([784, 1175, 1568], 1.2, 3.2, [0.24, 0.15, 0.09]), DE["yours"] + 0.02, 0, 0.3)

# ------------------------------------------------- F · Las Vegas, 2007 --
put(S, thud(1.2, 78, 32, 4.2), CUT["F"] + 0.02, 0, 0.3)
# the house: there all through, and on its feet when the hook lands
tl = DF["land"]
c0 = CUT["F"] + 0.1
cr = crowd(CUT["G"] - c0)
tc_ = np.arange(len(cr)) / SR + c0
env = np.interp(tc_, [c0, c0 + 0.6, tl - 0.05, tl + 0.35, tl + 1.3, CUT["G"] - 0.25, CUT["G"]], [0, 0.03, 0.04, 0.13, 0.1, 0.07, 0])
put(S, cr * env[:, None], c0, 0, 1.0)
put(S, tock(820, 0.12), DF["nameA"], 0.25, 0.2)
put(S, tock(700, 0.12), DF["nameB"], -0.25, 0.2)
put(S, tock(1000, 0.1), DF["year"], 0, 0.2)
for tr, r in cues["rounds"]:
    if r == 1:
        continue
    if r < 10:
        put(S, tick(1700 + r * 70, 0.03), tr, 0, 0.14)
put(S, thud(1.0, 85, 36, 4.0), DF["ten"], 0, 0.5)
put(S, glint([196, 294, 392], 1.4, 2.6, [0.3, 0.2, 0.12]), DF["ten"] + 0.02, 0, 0.3)
put(S, bell(1.2, 880), DF["ten"] + 0.02, 0, 0.12)
# he loads up; the air tightens
put(S, riser(tl - DF["load"] - 0.05, 120, 1500), DF["load"], 0, 0.3)
put(S, swish(0.5, 200, 1100), tl - 0.62, -0.2, 0.22)
# the hook: the body, a sub under it, the ear after it
put(S, thud(1.5, 70, 28, 5.0), tl, 0, 0.6)
put(S, pitch(GLOVE, 0.66), tl - 0.01, 0, 0.5)
put(S, ringing(), tl + 0.05, 0, 0.1)
put(S, buzz(0.4, 74), tl + 0.02, 0, 0.14)
for i in range(3):
    put(S, bell(1.6, 1040), DF["tko"] + i * 0.2, 0, 0.17)
put(S, thud(0.8, 100, 42, 6), DF["tko"], 0, 0.4)

# ---------------------------------------------------------- G · the idea --
put(S, riser(0.5, 150, 1300), DG["land"] - 0.6, 0.2, 0.16)
put(S, buzz(0.42, 88), DG["x"], 0, 0.22)
put(S, thud(0.6, 95, 40, 8), DG["x"], 0, 0.2)
for i, tc in enumerate(DG["chips"]):
    put(S, tock(880 + i * 150, 0.1), tc, 0.2 - i * 0.3, 0.22)
put(S, tock(700, 0.14), DG["need"], -0.25, 0.2)

# ----------------------------------------------------------- H · the bag --
for t0, amp in cues["BAG_HITS"]:
    put(S, pitch(GLOVE, 0.8), t0 - 0.01, -0.2, 0.55)
    put(S, body(0.9), t0, -0.2, 0.3 + amp * 3)
    put(S, glint([2300, 3400, 4700], 0.35, 14, [0.2, 0.14, 0.1]), t0 + 0.03, -0.2, 0.12)
put(S, tick(1500, 0.03), DH["line"], 0, 0.12)
put(S, tick(1300, 0.03), DH["line"] + 0.14, 0, 0.12)
put(S, tick(1100, 0.03), DH["line"] + 0.28, 0, 0.12)

# ------------------------------------------------------------ I · the app --
put(S, thud(1.2, 90, 36, 4.0), U["sparr"], 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["sparr"] + 0.02, 0, 0.4)
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
for i, tp in enumerate(ph["pins"]):
    put(S, glint([1320 * (1 + 0.12 * i), 1980 * (1 + 0.12 * i)], 0.45, 7, [0.2, 0.1]), tp, -0.2 + 0.2 * i, 0.16)
put(S, swish(0.4, 400, 1600), ph["profile"] + 0.02, 0, 0.16)
put(S, swish(0.4, 400, 1600), ph["what"] + 0.02, 0, 0.16)
put(S, swish(0.5, 500, 1700), ph["scroll"] + 0.25, 0, 0.1)
put(S, TAP, ph["tap"], 0, 0.5)
put(S, glint([1046, 1568], 0.5, 6, [0.2, 0.1]), ph["tap"] + 0.03, 0, 0.24)

# ------------------------------------- J · the one you send it to; the end --
put(S, tock(760, 0.14), DJ["sendIn"], 0, 0.22)
put(S, pitch(WHIP, 1.5), DJ["sendIn"], 0, 0.12)
clinch_out(DJ["clinch"], DJ["turn"], DJ["exit"])
put(S, thud(1.2, 90, 36, 4.0), U["endIn"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["endIn"] + 0.02, 0, 0.35)

peak = np.max(np.abs(S))
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, (S / max(peak, 1e-9) * 0.89).astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
