"""SparrProAmReel sound. Real recordings where a thing really makes a sound (gloves, the
whooshes, the UI tap, a crowd under the pro world; Mixkit free licence), synthesis for the
graphics (ticks, glints, the bell, the deep body under a landed blow, the lights going out).

Outputs, all 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
  music.wav  Mixkit 267, three splices so its measured kicks land on the picture:
             track 7.24 at reel 0 (its first drop 11.70 under the tape rows, its break under
             «والأهم؟», its second drop 52.44 on the kick of the turn, 45.20); back to track 11.70
             on «وعشان هيك» (83.66); track 52.44 on «Sparr» (109.70). It all but dies for the K.O.
usage: python proam_sfx.py <cues.json> <samples dir> <out dir>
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
rng = np.random.default_rng(67)
U = cues["U"]
K = cues["K"]
D0, D1, D3, D4, D5, D7 = cues["D0"], cues["D1"], cues["D3"], cues["D4"], cues["D5"], cues["D7"]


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
    """the house dying: a band of noise sinking and thinning"""
    n = int(SR * d)
    x = rng.standard_normal(n)
    u = np.linspace(0, 1, n)
    y = np.zeros(n)
    blk = 960
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        y[i : i + blk] = band(x[i : i + blk], fc / 1.6, fc * 1.6)
    return norm(y * (1 - u) ** 0.7 * np.minimum(1, u * 20))


def body(d=1.4):
    """a heavy blow: a deep body, lower and longer than a jab, a wet slap on top"""
    t = tt(d)
    f = 34 + (95 - 34) * np.exp(-t * 18)
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    n = int(SR * 0.05)
    slap = np.zeros_like(t)
    slap[:n] = lowp(rng.standard_normal(n), 1800) * np.exp(-np.arange(n) / SR * 90)
    return norm(b + 0.5 * slap)


def bell(d=1.6, f0=960.0):
    """a ring bell: a struck plate, inharmonic partials ringing out"""
    t = tt(d)
    parts = [(1.0, 1.0, 2.2), (1.52, 0.6, 3.0), (2.47, 0.45, 4.2), (3.31, 0.3, 5.5), (4.6, 0.15, 7.0)]
    s = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * dc) for r, a, dc in parts)
    n = int(SR * 0.004)
    click = np.zeros_like(t)
    click[:n] = hip(rng.standard_normal(n), 3000) * np.linspace(1, 0, n)
    return norm(s + 0.3 * click) * np.minimum(1, t / 0.002)


def ringing(d=0.9, f=3400.0):
    """the ear after the lights go out: a thin tone that fades"""
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5) * np.minimum(1, t / 0.01)


# ------------------------------------------------------------------ samples --
GLOVE = fade(trim(load("mk_2057.wav")[: int(0.5 * SR)]))
GLOVE2 = fade(trim(load("mk_2165.wav")[: int(0.45 * SR)]))
AIR = fade(trim(load("mk_2164.wav")[: int(0.35 * SR)]), 0.002, 0.12)
WHIP = fade(trim(load("mk_1491.wav")), 0.002, 0.2)
TAP = fade(trim(load("mk_2568.wav")), 0.001, 0.03)
CROWD = load("mk_376.wav")

S = buf()
t = np.arange(N) / SR
ph = U["phone"]

# the rooms: a faint hum under the gym; a crowd under the pro world (the fights people watch)
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
room *= np.interp(t, [0, 0.5, ph["in"] - 0.3, ph["in"], ph["out"], ph["out"] + 0.4, END], [0, 1, 1, 0, 0, 1, 1])[:, None]
S += room
crowd = np.zeros((N, 2))
reps = int(np.ceil(N / len(CROWD))) + 1
cl = np.concatenate([CROWD] * reps, 0)[:N]
cg = np.interp(
    t,
    [0, K["itIs"] - 0.3, K["watch"], K["watch"] + 0.3, K["proFights"] + 1.0, K["smaller"], D3["heavyLand"], D3["heavyLand"] + 0.5, D3["finisherLand"], D3["finisherLand"] + 0.08, U["blackout"] + 0.9, U["blackout"] + 1.4, K["thatsWhy"] - 0.5, K["thatsWhy"], END],
    [0, 0, 0.3, 0.5, 0.5, 0.18, 0.18, 0.32, 0.32, 0.0, 0.0, 0.14, 0.14, 0.0, 0.0],
)
S += lowp(cl, 3200) * (cg * 0.55)[:, None]

# punches: air on every one (slow ones are drawn out and quieter)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.07 * min(1.3, p["power"]) * (0.7 if p["slow"] > 1.2 else 1)
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], -0.2 if p["who"] == "H" else 0.2, g)
# every landed blow: leather, and the low body under it
for p in cues["pushes"]:
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, -0.15 if p["who"] == "H" else 0.15, 0.55 * min(1, p["mag"] * 6))
    put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, p["mag"] * 6))
# the heavy ones: the deep body instead
for tl, g in ((D3["heavyLand"], 0.8), (D3["finisherLand"], 0.9), (D3["fallLand"], 0.75)):
    put(S, body(), tl, 0, g)
    put(S, pitch(GLOVE, 0.78), tl - 0.01, -0.1, 0.5)
# parries: a short leather slap, brighter than a landed blow
for p in cues["parries"]:
    put(S, pitch(GLOVE2, 1.25), p["t"] + 0.07, -0.1, 0.42)
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, -0.1, 0.22)
for p in cues["rolls"]:
    put(S, swish(0.4, 180, 600), p["t"] + 0.05, -0.1, 0.26)
# planted feet
for s in cues["steps"]:
    if s["t1"] < 0.3:
        continue
    tq = tt(0.07)
    st = np.sin(2 * np.pi * 92 * tq) * np.exp(-tq * 55) + 0.3 * lowp(rng.standard_normal(len(tq)), 2400) * np.exp(-tq * 90)
    put(S, st, s["t1"] - 0.012, -0.1 if s["who"] == "H" else 0.1, 0.07)
for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)
# the footage cut: a whip in, the crowd swells (above)
for f in cues["footage"]:
    put(S, pitch(WHIP, 1.2), f["a"] - 0.1, 0, 0.22)
    put(S, pitch(WHIP, 1.4), f["b"] - 0.12, 0, 0.16)

# ------------------------------------------------------------- the hook --
put(S, tock(700, 0.14), D0["proTag"], 0.2, 0.2)
put(S, tock(900, 0.14), D0["amTag"], -0.2, 0.2)
put(S, tock(1000, 0.1), D0["rowRounds"], 0, 0.18)
put(S, tock(1100, 0.1), D0["rowGloves"], 0, 0.18)
put(S, swish(0.3, 500, 2000), D0["rowsStrike"], 0, 0.3)
put(S, riser(0.9, 200, 2000), U["worlds"] - 0.9, 0, 0.2)
put(S, thud(1.3, 80, 34, 3.6), U["worlds"], 0, 0.55)
put(S, glint([523, 784, 1046], 1.4, 2.6, [0.2, 0.14, 0.1]), U["worlds"] + 0.02, 0, 0.3)

# ---------------------------------------------------------- amateur --
put(S, glint([1046, 1568, 2093], 1.2, 3.0, [0.22, 0.14, 0.1]), U["medal"], 0.1, 0.32)
put(S, tock(900, 0.12), D1["redTag"], 0.2, 0.18)
put(S, tock(760, 0.12), D1["blueTag"], -0.2, 0.18)
put(S, glint([1318, 1975], 0.7, 5, [0.2, 0.1]), D1["glovesGlow"], 0, 0.22)
put(S, glint([1046, 1568], 0.7, 5, [0.2, 0.1]), D1["headTag"], -0.2, 0.22)
# three rounds: three tocks, the timer lands with a tick
for i in range(3):
    put(S, tock(1000 + i * 120, 0.1), D1["roundsThree"] + i * 0.1, -0.2 + i * 0.2, 0.18)
put(S, tock(1500, 0.08), D1["timerTwo"], 0, 0.16)
put(S, tock(1500, 0.08), D1["timerThree"], 0, 0.16)
# the counter: a tick per punch, rising
fl = U["counter"]["flurry"]
n = 0
tc = fl["t0"]
while tc < fl["t1"]:
    put(S, tock(1400 + n * 28, 0.05), tc, -0.3 + 0.6 * (n % 2), 0.1)
    tc += fl["step"]
    n += 1
# «والأهم؟»: a sub drop, everything stops
put(S, thud(1.4, 70, 30, 3.2), U["freeze"], 0, 0.5)
# the record: chips in, the loss, the lesson, the next
for i in range(7):
    put(S, tock(1200 + i * 60, 0.07), U["record1"]["in"] + 0.1 + i * 0.05, -0.3 + i * 0.1, 0.1)
put(S, thud(0.5, 110, 45, 10), U["record1"]["loss"], 0, 0.35)
put(S, glint([1046, 1568, 2093], 0.9, 4, [0.22, 0.12, 0.08]), U["record1"]["learn"] + 0.17, 0, 0.28)
put(S, tock(1300, 0.1), U["record1"]["next"], 0.2, 0.18)
put(S, tock(600, 0.16), U["money"]["in"], 0, 0.22)
# the turn: the house dies, the gear lifts, the kick, the rim, the stamp
put(S, faller(1.5, 1800, 110), U["turn"]["dim"], 0, 0.3)
put(S, swish(0.5, 400, 2400), U["turn"]["gearOff"], -0.1, 0.22)
put(S, swish(0.5, 400, 2400), U["turn"]["gearOff"] + 0.08, 0.1, 0.22)
put(S, thud(1.6, 90, 32, 3.0), U["turn"]["kick"], 0, 0.7)
put(S, riser(0.9, 150, 1800), U["turn"]["rim"] - 0.5, 0, 0.18)
put(S, tock(700, 0.14), U["turn"]["stamp"], 0, 0.24)

# -------------------------------------------------------------- pro --
put(S, tock(1200, 0.1), D3["smallTag"], 0.2, 0.16)
put(S, tock(700, 0.14), D3["bareTag"], 0.2, 0.2)
# the rounds climb: twelve ticks closing in, then the bell on «12»
r3 = U["rounds3"]
for i in range(12):
    u = i / 11
    put(S, tock(900 + i * 70, 0.06), r3["climb"] + (r3["land"] - r3["climb"]) * (u**0.8), -0.3 + 0.6 * u, 0.12 + 0.01 * i)
put(S, bell(), r3["land"], 0, 0.4)
# the heavy one: a riser into it, stamped
put(S, riser(0.45, 200, 1400), D3["heavy"], 0, 0.14)
put(S, tock(700, 0.14), D3["heavyLand"] + 0.02, 0, 0.2)
# the K.O: the lights go out — a sub boom and the ear ringing, the stamp, then T.K.O
put(S, thud(1.8, 60, 26, 2.6), U["blackout"], 0, 0.7)
put(S, ringing(1.0), U["blackout"] + 0.02, 0, 0.14)
put(S, tock(600, 0.16), U["ko"], 0, 0.26)
put(S, tock(760, 0.14), U["tko"], 0.1, 0.22)
# the three cards
for i, tc in enumerate(U["cards"]["at"]):
    put(S, tock(1100 + i * 110, 0.1), tc, -0.2 + i * 0.2, 0.18)
# the record: the win, the loss
put(S, glint([1046, 1568], 0.6, 5, [0.22, 0.1]), U["record3"]["win"], 0, 0.26)
put(S, thud(0.6, 100, 40, 8), U["record3"]["loss"], 0, 0.4)
put(S, tock(700, 0.12), U["record3"]["label"], 0, 0.14)
# the purse: ticks that run up, the belt's shimmer, the lock
pr = U["purse"]
i = 0
tc = pr["run"]
while tc < pr["run"] + 1.5:
    put(S, tock(1600 + i * 20, 0.04), tc, 0, 0.07)
    tc += 0.1 - i * 0.003
    i += 1
put(S, glint([1046, 1318, 1568, 2093], 1.8, 2.2, [0.2, 0.14, 0.12, 0.08]), U["belt"]["in"], 0.1, 0.36)
put(S, thud(0.7, 110, 40, 7), pr["lock"], 0, 0.42)
put(S, faller(0.6, 2400, 200), pr["lock"], 0, 0.22)
put(S, tock(700, 0.14), U["ready"]["at"], 0, 0.22)

# ------------------------------------------------------ the records --
for i, tr in enumerate(U["ledger"]["rows"]):
    put(S, tock(1000 + i * 90, 0.1), tr, -0.2 + i * 0.2, 0.18)
put(S, glint([1318, 1975], 0.8, 4, [0.22, 0.1]), U["ledger"]["wins"], -0.2, 0.26)
put(S, thud(0.5, 110, 45, 10), U["ledger"]["losses"], 0.2, 0.28)
put(S, tock(700, 0.14), U["exp"]["at"], 0, 0.2)

# ----------------------------------------------------- neither is better --
put(S, riser(0.8, 150, 1200), U["wall"]["in"] - 0.6, 0, 0.14)
for i, tr in enumerate(U["tape5"]["rows"]):
    put(S, tock(1000 + i * 100, 0.1), tr, 0, 0.16)
put(S, tock(760, 0.12), D5["hobbyTag"], -0.2, 0.16)
put(S, tock(900, 0.12), D5["proTag"], 0.2, 0.16)
put(S, pitch(WHIP, 0.8), U["wall"]["out"], 0, 0.26)
put(S, pitch(GLOVE, 0.7), U["touch"] + 0.19 * 1.3 - 0.01, 0, 0.3)
put(S, glint([784, 1175, 1568], 1.2, 3, [0.2, 0.12, 0.08]), U["touch"] + 0.19 * 1.3, 0, 0.3)

# ---------------------------------------------------------- the app --
put(S, thud(1.2, 90, 36, 4.0), U["sparr"], 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["sparr"] + 0.02, 0, 0.4)
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
for i, tp in enumerate(ph["pins"]):
    put(S, glint([1318 + i * 98, 1975 + i * 140], 0.5, 7, [0.2, 0.1]), tp, -0.3 + i * 0.15, 0.22)
put(S, TAP, ph["profile"], 0, 0.5)
put(S, pitch(WHIP, 1.8), ph["profile"] + 0.1, 0, 0.1)
put(S, TAP, ph["host"], 0, 0.5)
put(S, pitch(WHIP, 1.8), ph["published"], 0, 0.12)
put(S, glint([1046, 1568], 0.8, 4, [0.25, 0.15]), ph["published"] + 0.05, 0, 0.3)
# the same four, the end
put(S, tock(700, 0.14), U["fourTag"], 0, 0.22)
put(S, thud(1.2, 90, 36, 4.0), U["endIn"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["endIn"] + 0.02, 0, 0.35)

# ----------------------------------------------------------------- music --
M = load("mixkit_267.wav")
mus = np.zeros((N, 2))
# (reel time, track time) splices; each plays until the next
SPL = [(0.0, 52.44 - U["turn"]["kick"]), (K["thatsWhy"], 11.70), (U["sparr"], 52.44)]
XF = int(0.03 * SR)
for i, (r0, p0) in enumerate(SPL):
    r1 = SPL[i + 1][0] if i + 1 < len(SPL) else END
    s = int(round(r0 * SR))
    e = min(int(round(r1 * SR)) + XF, N)
    ps = int(round(p0 * SR))
    seg = M[ps : ps + (e - s)]
    seg = seg.copy()
    if i > 0:
        seg[:XF] *= np.linspace(0, 1, XF)[:, None]
    if e < N:
        seg[-XF:] *= np.linspace(1, 0, XF)[:, None]
    mus[s : s + len(seg)] += seg
gain = np.interp(
    t,
    [
        0, 0.3, U["freeze"] - 0.2, U["freeze"], K["but"] - 0.2, K["but"], U["turn"]["kick"] - 0.02, U["turn"]["kick"],
        D3["heavy"] - 0.3, D3["heavy"], D3["heavyLand"] + 0.4, D3["heavyLand"] + 0.8,
        U["blackout"] - 0.05, U["blackout"], U["blackout"] + 0.6, U["blackout"] + 1.2,
        pr["lock"] - 0.05, pr["lock"], pr["lock"] + 0.5, pr["lock"] + 1.0,
        D3["fall"] - 0.2, D3["fall"], D3["fallLand"] + 0.4, D3["fallLand"] + 0.9,
        U["wall"]["in"] - 0.3, U["wall"]["in"], U["sparr"] - 0.05, U["sparr"], U["endIn"], U["endIn"] + 0.6, END - 0.8, END,
    ],
    [
        0, 1.0, 1.0, 0.75, 0.75, 0.55, 0.55, 1.15,
        1.15, 0.45, 0.45, 1.0,
        1.0, 0.05, 0.05, 1.0,
        1.0, 0.4, 0.4, 0.95,
        0.95, 0.45, 0.45, 0.9,
        0.9, 0.8, 0.8, 1.15, 1.15, 0.7, 0.7, 0.0,
    ],
)
mus = mus * gain[:, None]

for name, x in (("sfx.wav", S), ("music.wav", mus)):
    peak = np.max(np.abs(x))
    wavfile.write(os.path.join(OUT, name), SR, (x / max(peak, 1e-9) * 0.89).astype(np.float32))
    print(name, "peak", round(float(peak), 3))
