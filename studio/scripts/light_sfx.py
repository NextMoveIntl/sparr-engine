"""SparrLightReel sound. NO MUSIC (Musab: no music is better). Real recordings where a thing really
makes a sound (gloves, punch air, whooshes, the UI tap; Mixkit free licence), synthesis for the
graphics (ticks, the round clock, the deep body under a blow that is meant, the ear after the
war shot). A touch and a real shot must not sound alike: that difference is the reel.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python light_sfx.py <cues.json> <samples dir> <out dir>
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
rng = np.random.default_rng(2111)
U = cues["U"]
K = cues["K"]
D0, D2, D3, D5, D6, D7, D9 = (cues[k] for k in ("D0", "D2", "D3", "D5", "D6", "D7", "D9"))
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


S = np.zeros((N, 2))
t = np.arange(N) / SR
ph = U["phone"]

# the rooms: a faint hum under the gym; lower and heavier in the Dog House; lighter in Thailand;
# gone under the phone and the end card
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.interp(
    t,
    [0, 0.5, CUT["W3"] - 0.1, CUT["W3"] + 0.3, CUT["W5"] - 0.1, CUT["W5"] + 0.3, CUT["W6"] - 0.1, CUT["W6"] + 0.3, CUT["W7"], CUT["W7"] + 0.3, ph["in"] - 0.6, ph["in"] - 0.2, ph["out"], ph["out"] + 0.4, U["endIn"], U["endIn"] + 0.5, END],
    [0, 1, 1, 1.9, 1.9, 0.6, 0.6, 1.5, 1.5, 1, 1, 0, 0, 1, 1, 0.3, 0.3],
)
S += room * lvl[:, None]

# punches: air on every one (slow ones drawn out and quieter)
for p in cues["punches"]:
    k = (0.92 + 0.16 * rng.random()) / (1 if p["slow"] <= 1.2 else p["slow"] * 0.55)
    g = 0.07 * min(1.3, p["power"]) * (0.7 if p["slow"] > 1.2 else 1) * p["far"]
    put(S, pitch(AIR, k), p["t"] + 0.06 * p["slow"], p["pan"], g)
# landed blows. Under 0.05 it is a touch: a pat. Over it, leather and a low body; the ones that
# are meant (0.13+) get the deep body as well.
for p in cues["pushes"]:
    m = p["mag"]
    if m < 0.05:
        put(S, pat(), p["t"] - 0.01, -p["pan"], 0.2 * p["far"])
        continue
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), p["t"] - 0.01, -p["pan"], 0.55 * min(1, m * 6) * p["far"])
    put(S, thud(0.4, 120, 50, 12), p["t"], 0, 0.3 * min(1, m * 6) * p["far"])
    if m >= 0.13:
        put(S, body(), p["t"], 0, min(0.85, 0.35 + (m - 0.13) * 4.2) * p["far"])
        put(S, pitch(GLOVE, 0.78), p["t"] - 0.01, -p["pan"] * 0.5, 0.42 * p["far"])
for p in cues["bodyHooks"]:
    put(S, pitch(AIR, 0.85), p["t"] + 0.07, p["pan"], 0.08)
# parries: a short leather slap, brighter than a landed blow
for p in cues["parries"]:
    put(S, pitch(GLOVE2, 1.25), p["t"] + 0.07, p["pan"], 0.36 * p["far"])
for p in cues["pulls"]:
    put(S, swish(0.2, 250, 800), p["t"] + 0.02, p["pan"], 0.2 * p["far"])
for p in cues["rolls"]:
    put(S, swish(0.4, 180, 600), p["t"] + 0.05, p["pan"], 0.24 * p["far"])
for p in cues["feints"]:
    put(S, swish(0.12, 500, 1500), p["t"] + 0.02, p["pan"], 0.12 * p["far"])
for s in cues["steps"]:
    if s["t1"] < 0.3:
        continue
    put(S, step(), s["t1"] - 0.012, s["pan"], 0.1 * s["far"])
for w in cues["whips"]:
    put(S, WHIP, w - 0.16, 0.0, 0.3)

# --------------------------------------------- the hook and «تخيل معي» --
put(S, tock(900, 0.1), U["hook"]["light"], 0.2, 0.14)
put(S, tock(620, 0.14), U["hook"]["hard"], -0.2, 0.2)
put(S, thud(1.0, 80, 34, 4.2), D0["hardLand"], 0, 0.5)
put(S, pat(), D0["touch"] - 0.01, 0, 0.34)
put(S, glint([784, 1175], 0.7, 4.5, [0.2, 0.1]), D0["touch"], 0, 0.2)
put(S, tock(1100, 0.1), D0["chipHero"], 0.2, 0.18)
put(S, tock(1100, 0.1), D0["chipFriend"], -0.2, 0.18)
put(S, tock(820, 0.12), K["todayLight"] + 0.25, 0, 0.18)
# the right hand is loaded: the air tightens…
rs = riser(1.6, 120, 1500)
put(S, rs, D0["warLand"] - 1.62, 0, 0.3)
# …and it lands: the body, a sub under it, the ear after it
put(S, thud(1.8, 70, 28, 2.6), D0["warLand"], 0, 0.75)
put(S, pitch(GLOVE, 0.66), D0["warLand"] - 0.01, 0, 0.6)
put(S, ringing(), D0["warLand"] + 0.05, 0, 0.1)
put(S, buzz(0.5, 74), D0["warLand"] + 0.02, 0, 0.3)

# --------------------------------------------------- the two worlds --
put(S, riser(0.6, 200, 1400), D2["wall"] - 0.3, 0, 0.16)
put(S, thud(1.2, 80, 34, 3.8), D2["wall"] + 0.25, 0, 0.45)
put(S, tock(620, 0.16), D2["usaTag"], 0.3, 0.26)
put(S, tock(900, 0.14), D2["thaiTag"], -0.3, 0.24)

# ------------------------------------------------------ the Dog House --
put(S, thud(1.4, 78, 32, 3.4), CUT["W3"] + 0.05, 0, 0.42)
put(S, thud(1.0, 85, 36, 4.0), D3["dogIn"], 0, 0.5)
put(S, glint([196, 294, 392], 1.4, 2.6, [0.3, 0.2, 0.12]), D3["dogIn"] + 0.02, 0, 0.3)
put(S, tock(700, 0.12), D3["floyd"], 0, 0.18)
put(S, swish(0.4, 300, 1800), D3["dogOut"], 0, 0.16)
# the round clock: it ticks every second it shows, in real time…
cl = cues["clock"]
last = None
for tc, sec in cl:
    n = int(sec)
    if last is not None and n != last:
        fast = tc > D3["run"] + 0.25 and tc < D3["seven"] + 0.1
        if (not fast) or n % 4 == 0:
            put(S, tick(2100 if not fast else 2500), tc, 0, 0.16 if not fast else 0.09)
    last = n
# …reaches 3:00, where the bell would be — and there is none
put(S, thud(0.7, 95, 40, 7), D3["clockZero"], 0, 0.36)
put(S, buzz(0.42, 88), D3["strike"], 0, 0.34)
# the heavy one, and the man who stops
put(S, thud(1.4, 72, 30, 3.0), D3["heavy"], 0, 0.55)
put(S, tock(600, 0.16), D3["stop"], -0.2, 0.26)
put(S, faller(0.8, 1500, 140), D3["stop"], -0.2, 0.2)
# the clock is let go
put(S, tock(760, 0.12), D3["track"], 0, 0.18)
put(S, tock(820, 0.12), D3["name"], 0, 0.18)
put(S, riser(D3["seven"] - D3["run"], 160, 1700), D3["run"], 0, 0.22)
put(S, thud(1.4, 75, 30, 3.2), D3["seven"] + 0.05, 0, 0.6)
put(S, glint([392, 587, 784], 1.3, 2.8, [0.25, 0.16, 0.1]), D3["seven"] + 0.07, 0, 0.3)

# --------------------------------------------------------- Thailand --
put(S, faller(1.2, 2600, 500), CUT["W5"] + 0.05, 0, 0.14)
put(S, glint([784, 1175, 1568], 1.5, 2.4, [0.22, 0.14, 0.09]), D5["thaiIn"], 0, 0.3)
put(S, thud(0.8, 100, 42, 6), D5["thaiIn"], 0, 0.28)
for i, tc in enumerate(D5["chips"]):
    put(S, tock(880 + i * 150, 0.1), tc, -0.25 + i * 0.25, 0.2)
put(S, swish(0.4, 300, 1400), D5["takeBack"], 0.2, 0.16)
put(S, tock(700, 0.16), D5["pause"], 0, 0.26)
put(S, thud(0.6, 100, 42, 8), D5["pause"], 0, 0.26)
m = U["month"]
for i in range(28):
    put(S, tick(1700 + (i % 7) * 60, 0.025), m["in"] + 0.2 + i * 0.03, -0.3 + (i % 7) * 0.1, 0.07)
for i in range(4):
    put(S, tock(600, 0.12), m["fights"] + i * 0.16, -0.3 + i * 0.2, 0.2)
put(S, glint([1046, 1568], 0.8, 4, [0.2, 0.1]), m["calm"], 0, 0.18)
mx = U["max"]
put(S, thud(0.8, 100, 42, 6), mx["in"], 0, 0.3)
put(S, tock(820, 0.12), mx["in"] + 0.02, 0, 0.18)
put(S, riser(0.55, 200, 1300), mx["harder"] - 0.3, 0, 0.18)
put(S, tock(620, 0.14), mx["harder"] + 0.3, 0, 0.22)
put(S, tock(900, 0.1), mx["fights"] + 0.1, 0, 0.16)
put(S, faller(0.7, 1400, 200), mx["ease"], 0, 0.2)

# ---------------------------------------------------------- the study --
put(S, thud(1.5, 70, 30, 3.0), CUT["W6"] + 0.05, 0, 0.42)
st = U["study"]
put(S, tock(760, 0.14), st["in"], 0, 0.22)
put(S, thud(0.6, 100, 42, 8), st["in"], 0, 0.24)
for i in range(20):
    put(S, tick(1900 + i * 25, 0.025), st["n"] + i * 0.035, 0.3 - i * 0.03, 0.09)
for i in range(3):
    put(S, tock(700 + i * 90, 0.12), st["rounds"] + i * 0.14, 0.2 - i * 0.2, 0.2)
put(S, tock(1000, 0.1), st["min"], 0, 0.16)
# «والنتيجة؟»: the room stops
put(S, thud(1.6, 76, 30, 2.8), D6["freeze"], 0, 0.55)
put(S, glass(1.4), D6["freeze"] + 0.1, 0, 0.1)
rs_ = U["result"]
put(S, tock(1000, 0.1), rs_["temp"], 0, 0.16)
put(S, faller(0.9, 1500, 180), rs_["memory"] + 0.1, 0.1, 0.2)
put(S, faller(0.9, 1100, 130), rs_["signal"] + 0.1, -0.1, 0.2)
for i in range(24):
    u = i / 23.0
    put(S, tick(2000, 0.025), rs_["day"] + 1.3 * (1 - (1 - u) ** 2) * 0.98, 0, 0.1)
put(S, tock(700, 0.14), rs_["day"] + 1.32, 0, 0.22)
put(S, tock(760, 0.12), K["meaning"], 0, 0.16)
put(S, faller(0.5, 1300, 300), D6["meterDrop"], 0, 0.16)

# ------------------------------------------- neither; the real problem --
put(S, tock(700, 0.14), D7["hardFrom"], 0, 0.18)
for tn in (D7["no1"], D7["no2"]):
    put(S, thud(0.7, 105, 42, 7), tn, 0, 0.5)
    put(S, tock(640, 0.18), tn, 0, 0.3)
put(S, faller(0.4, 1300, 300), D7["lightFrom"], 0, 0.14)
put(S, tock(1000, 0.1), D7["youTag"], 0.25, 0.18)
put(S, tock(900, 0.1), D7["friendTag"], -0.25, 0.18)
put(S, tock(1100, 0.1), D7["chipHero"], 0.25, 0.2)
put(S, buzz(0.4, 80), D7["chipFriend"], -0.25, 0.3)
put(S, thud(0.6, 95, 40, 8), D7["chipFriend"], -0.2, 0.34)
put(S, thud(1.3, 76, 30, 3.2), D7["neq"], 0, 0.6)
put(S, buzz(0.5, 70), D7["neq"] + 0.01, 0, 0.34)

# ------------------------------------------------------------ the app --
put(S, thud(1.2, 90, 36, 4.0), U["sparr"], 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["sparr"] + 0.02, 0, 0.4)
put(S, pitch(WHIP, 1.3), ph["in"] + 0.05, 0, 0.2)
put(S, swish(0.6, 400, 1600), ph["scroll"] + 0.05, 0, 0.14)
for i, tp in enumerate(ph["levels"]):
    put(S, TAP, tp, 0, 0.5)
    put(S, glint([880 * (1 + 0.19 * i), 1320 * (1 + 0.19 * i)], 0.5, 6, [0.2, 0.1]), tp + 0.03, 0, 0.22)

# ------------------------------- the same page; the one you send it to --
put(S, glint([784, 1175], 0.8, 4, [0.22, 0.12]), D9["chips"], 0, 0.24)
put(S, pat(), D9["touch"] - 0.01, 0, 0.34)
put(S, glint([1046, 1568, 2093], 1.1, 3.2, [0.2, 0.13, 0.08]), D9["touch"], 0, 0.26)
put(S, tock(760, 0.14), D9["sendIn"], 0, 0.22)
put(S, pitch(WHIP, 1.5), D9["sendIn"], 0, 0.12)
put(S, tock(1100, 0.1), D9["sayLight"], 0.25, 0.2)
put(S, riser(0.7, 150, 1400), D9["swing"] - 0.55, -0.2, 0.2)
put(S, buzz(0.4, 80), D9["thinksWar"], -0.25, 0.3)
put(S, thud(0.6, 95, 40, 8), D9["thinksWar"], -0.2, 0.34)
# the swing that finds nobody: a long, heavy whoosh and no leather
put(S, pitch(AIR, 0.55), D9["swing"] + 0.12, 0, 0.3)
put(S, swish(0.5, 200, 1100), D9["swing"] + 0.1, 0, 0.26)
put(S, thud(1.2, 90, 36, 4.0), U["endIn"], 0, 0.42)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), U["endIn"] + 0.02, 0, 0.35)

peak = np.max(np.abs(S))
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, (S / max(peak, 1e-9) * 0.89).astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
