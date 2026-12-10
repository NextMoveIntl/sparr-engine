"""SparrNightReel sound. NO MUSIC TRACK. The reel turns on a clock, so the sound does too: a wall
clock ticking over the man who waits, a tick-roll whenever the picture's clock runs (its rate is
the clock's rate), a tape rewind when time turns back. The session is a sonar: the late ping goes
out pale and nothing answers; the night ping is bright and every light it finds answers. Five
arrivals climb a scale to the full room. Real recordings for gloves, air, whips and the UI tap
(Mixkit free licence), synthesis for the rest. Times are the VO's seconds (src/SparrNightReel/timeline.ts).

usage: python night_sfx.py <samples dir> <out dir>
"""
import sys, os
import numpy as np
from scipy.signal import butter, sosfilt, resample
from scipy.io import wavfile

SR = 48000
SD = sys.argv[1]
OUT = sys.argv[2]
END = 48.0
N = int(SR * END)
rng = np.random.default_rng(1110)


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


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def trim(x, thresh=0.02):
    a = np.abs(x).max(1) if x.ndim == 2 else np.abs(x)
    i = int(np.argmax(a > thresh * a.max()))
    return x[max(0, i - int(0.002 * SR)) :]


def pitch(x, k):
    return resample(x, int(len(x) / k), axis=0)


def fade(x, a=0.003, b=0.05):
    x = x.copy()
    na, nb = int(a * SR), int(b * SR)
    env = np.ones(len(x))
    env[:na] = np.linspace(0, 1, na)
    env[-nb:] = np.minimum(env[-nb:], np.linspace(1, 0, nb))
    return x * (env[:, None] if x.ndim == 2 else env)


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
    y = band(rng.standard_normal(n), f0, f1) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.3
    return norm(y)


def riser(d=1.0, f0=200, f1=1600):
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    y = band(rng.standard_normal(n), f0, f1) * (u**2.2) * (1 - np.exp(-(1 - u) * 30))
    return norm(y)


def faller(d=1.4, f0=1800, f1=120):
    n = int(SR * d)
    x = rng.standard_normal(n)
    u = np.linspace(0, 1, n)
    y = np.zeros(n)
    blk = 960
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        y[i : i + blk] = band(x[i : i + blk], fc / 1.6, fc * 1.6)
    return norm(y * (1 - u) ** 0.7 * np.minimum(1, u * 20))


def tick(hi=True):
    """a wall clock: a tiny hard click with a wooden body"""
    t = tt(0.05)
    f = 2300 if hi else 1700
    c = np.sin(2 * np.pi * f * t) * np.exp(-t * 260) + 0.5 * np.sin(2 * np.pi * (f * 0.31) * t) * np.exp(-t * 120)
    n = int(SR * 0.004)
    c[:n] += rng.standard_normal(n) * 0.4 * np.linspace(1, 0, n)
    return norm(c)


def click(f=3000.0):
    """one tooth of the clock running fast"""
    t = tt(0.018)
    return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 420))


def sonar(f=880.0, d=1.6, bright=0.0):
    """a ping: a clean tone with a long tail and its own faint echo"""
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + bright * 0.4 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 5)
    s *= np.minimum(1, t / 0.004)
    e = np.zeros_like(s)
    k = int(0.19 * SR)
    e[k:] = s[:-k] * 0.32
    return norm(s + e)


def pop(f=900.0):
    """a bubble: a short tone that bends up"""
    t = tt(0.09)
    fr = f * (1 + 0.5 * t / 0.09)
    return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 38) * np.minimum(1, t / 0.003))


def note(f, d=1.2):
    """an arrival: a soft bell with a body an octave down"""
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.4) + 0.35 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 6) + 0.5 * np.sin(2 * np.pi * f / 2 * t) * np.exp(-t * 4.5)
    return norm(s * np.minimum(1, t / 0.004))


def rewind(d=0.9):
    """tape running backwards: a tone climbing with a flutter, and air being pulled in"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    f = 240 * (1 + 5.5 * u**1.6) * (1 + 0.06 * np.sin(2 * np.pi * 31 * u * d))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + 0.25 * np.sign(np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR))
    air = band(rng.standard_normal(n), 500, 5000) * u**2
    env = np.minimum(1, u * 25) * (1 - np.exp(-(1 - u) * 40))
    return norm(lowp((tone + 0.9 * air) * env, 6000))


def step():
    tq = tt(0.09)
    k = np.sin(2 * np.pi * 88 * tq) * np.exp(-tq * 50) + 0.35 * lowp(rng.standard_normal(len(tq)), 2000) * np.exp(-tq * 70)
    return norm(k)


def pad(freqs, d, a=1.5, r=2.0):
    """a soft held chord: sines, slow in, slow out"""
    t = tt(d)
    s = sum(np.sin(2 * np.pi * f * t + i) * (1 + 0.15 * np.sin(2 * np.pi * (0.13 + 0.05 * i) * t)) for i, f in enumerate(freqs))
    env = np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
    return norm(s) * env


GLOVE = fade(trim(load("mk_2057.wav")[: int(0.5 * SR)]))
GLOVE2 = fade(trim(load("mk_2165.wav")[: int(0.45 * SR)]))
AIR = fade(trim(load("mk_2164.wav")[: int(0.35 * SR)]), 0.002, 0.12)
WHIP = fade(trim(load("mk_1491.wav")), 0.002, 0.2)
TAP = fade(trim(load("mk_2568.wav")), 0.001, 0.03)

S = np.zeros((N, 2))
T = np.arange(N) / SR

# ------------------------------------------------------------- the clock --
CLOCK = [(10.8, 8), (13.3, 17), (13.56, 17), (15.2, 21), (21.36, 21), (22.8, 41), (30.05, 41), (30.9, 21), (34.35, 21), (36.3, 43)]


def ss(a, b, x):
    u = min(1, max(0, (x - a) / (b - a)))
    return u * u * (3 - 2 * u)


def clock_at(t):
    if t <= CLOCK[0][0]:
        return CLOCK[0][1]
    for (t0, h0), (t1, h1) in zip(CLOCK, CLOCK[1:]):
        if t < t1:
            return h0 + (h1 - h0) * ss(t0, t1, t)
    return CLOCK[-1][1]


# one click per half hour of the picture's clock, so the roll speeds and slows with it
prev = clock_at(10.8)
acc = 0.0
tq = 10.8
dt = 1 / 400
while tq < 36.4:
    h = clock_at(tq)
    dh = h - prev
    prev = h
    acc += abs(dh) * 2
    if acc >= 1:
        acc -= 1
        sp = abs(dh) / dt
        back = dh < 0
        f = (2200 + 90 * sp) * (0.72 if back else 1)
        put(S, click(f), tq, 0.25 * np.sin(tq * 9), 0.085 + 0.004 * min(20, sp))
    tq += dt

# the wall clock over the man who waits: tick, tock, once a second, until «بالضبط»
for i in range(0, 21):
    tk = 0.02 + i * 0.5
    if tk > 9.9:
        break
    put(S, tick(i % 2 == 0), tk, 0.3, 0.13 if i % 2 == 0 else 0.09)
# and again over him when the picture comes back to the room
for i in range(0, 5):
    put(S, tick(i % 2 == 0), 27.95 + i * 0.5, 0.3, 0.12 if i % 2 == 0 else 0.08)

# --------------------------------------------------------------- the beds --
# the room: a faint hum under the gym
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
room *= np.interp(T, [0, 0.4, 10.5, 11.0, 27.5, 27.9, 29.95, 30.05, 40.5, 40.9, 46.5, END], [0.6, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0.3])[:, None]
S += room
# the city: night air, thin
air = band(rng.standard_normal((N, 2)), 180, 900) * 0.006
air *= np.interp(T, [10.6, 11.2, 27.4, 27.9, 30.0, 30.2, 36.8, 37.3, 40.3, 40.9], [0, 1, 1, 0, 0, 1, 1, 0.5, 0.5, 0])[:, None]
S += air
# the weight under the problem: a low fifth, barely there, gone on the rewind
put(S, pad([55, 82.5], 12.4, 2.5, 0.25), 17.6, 0, 0.11)
# the lift under the fix: a warm open chord from the night pin to the end
put(S, pad([146.8, 220, 293.7, 370], 15.2, 2.6, 3.0), 33.0, 0, 0.085)

# ----------------------------------------------------------------- hook --
put(S, thud(1.1, 80, 34, 3.6), 0.0, 0, 0.3)
put(S, pad([49, 73.5], 2.9, 0.25, 0.9), 0.0, 0, 0.12)
put(S, tock(520, 0.16), 1.78, 0, 0.16)  # «إجا؟»
# hard cuts in the room
for tw in (2.72, 4.5):
    put(S, pitch(WHIP, 1.15), tw - 0.12, 0, 0.3)
put(S, thud(0.5, 100, 42, 9), 2.74, 0, 0.3)

# ------------------------------------------------------------ the question --
put(S, swish(0.4, 300, 1600), 4.4, 0, 0.14)
put(S, tock(700, 0.14), 6.78, -0.15, 0.24)
put(S, tock(840, 0.14), 8.5, 0.15, 0.24)
# «بالضبط»: the pick
put(S, TAP, 10.02, 0, 0.5)
put(S, thud(0.9, 95, 38, 5.0), 10.03, 0, 0.5)
put(S, glint([587, 880, 1175], 1.3, 3.0, [0.22, 0.15, 0.1]), 10.04, 0, 0.36)

# ---------------------------------------------- the roof pulls out: the city --
put(S, riser(0.75, 160, 2200), 10.25, 0, 0.3)
put(S, thud(2.0, 64, 30, 2.4), 10.95, 0, 0.5)
put(S, faller(1.2, 2400, 200), 10.95, 0, 0.12)
# جامعة، شغل، التزامات: each word takes its people
for i, (th, pn) in enumerate([(11.58, 0.0), (12.10, 0.35), (12.82, -0.35)]):
    put(S, tock(600 + i * 70, 0.16), th, pn, 0.28)
    put(S, thud(0.5, 90, 42, 9), th + 0.01, pn, 0.26)
    put(S, swish(0.6, 400, 2000), th + 0.05, pn, 0.1)
# they come home
put(S, faller(1.3, 1600, 300), 13.7, 0, 0.1)
# tonight: «بكرا؟»
for i in range(5):
    put(S, pop(820 + i * 70), 16.23 + i * 0.13, -0.4 + i * 0.2, 0.2)

# «عشرات المقاتلين»: the lights that want to train come on, a few, then all of them
put(S, riser(1.3, 300, 2600), 19.25, 0, 0.16)
PENT = [523.3, 587.3, 659.3, 784.0, 880.0, 1046.5, 1174.7, 1318.5]
for i in range(34):
    u = (i / 33) ** 0.7
    tg = 19.45 + u * 1.5 + rng.random() * 0.05
    put(S, glint([PENT[rng.integers(0, 8)] * 2], 0.4, 9, [0.2]), tg, rng.uniform(-0.7, 0.7), 0.09 + 0.05 * rng.random())
put(S, thud(1.2, 72, 34, 3.4), 19.42, 0, 0.3)

# «بس ولا واحد»: the day runs again and takes them
put(S, riser(1.2, 200, 1800), 21.4, 0, 0.14)
for i in range(3):
    put(S, thud(0.4, 86, 42, 10), 21.62 + i * 0.12, [0.0, 0.35, -0.35][i], 0.16)
# the late pin: it lands, it calls, nothing answers
put(S, thud(0.9, 105, 40, 5.5), 23.14, 0, 0.5)
put(S, tock(480, 0.2), 23.15, 0, 0.2)
for i, tp in enumerate([23.26, 24.06, 24.86, 25.66, 26.46]):
    put(S, sonar(660, 1.5), tp, 0, 0.2 * (0.86**i))
# «ما في ناس»: they are all there
put(S, glint([784, 1175, 1568, 2349], 1.1, 3.4, [0.2, 0.15, 0.1, 0.06]), 25.12, 0, 0.3)
put(S, thud(1.0, 80, 36, 4.0), 25.12, 0, 0.3)
# «وقت»: the two hours
put(S, tock(560, 0.18), 26.98, -0.2, 0.3)
put(S, thud(0.5, 96, 44, 9), 26.99, -0.2, 0.3)

# ------------------------------------------------- into the pin: the man --
put(S, riser(0.6, 200, 2400), 27.3, 0, 0.26)
put(S, thud(1.2, 76, 34, 3.6), 27.9, 0, 0.42)
# the hands come up
put(S, swish(0.35, 500, 2200), 28.63, 0, 0.14)
put(S, thud(0.8, 92, 40, 5.5), 29.14, 0, 0.36)

# ------------------------------------------------------------ the rewind --
put(S, pitch(WHIP, 1.1), 29.9, 0, 0.36)
put(S, rewind(0.88), 30.04, 0, 0.42)
put(S, thud(1.4, 88, 34, 3.2), 30.9, 0, 0.55)
put(S, glint([440, 659, 880], 1.4, 2.8, [0.22, 0.15, 0.1]), 30.92, 0, 0.3)

# the host sheet: the day turns on the «متى» row
put(S, pitch(WHIP, 1.5), 30.86, 0, 0.16)
for tr, f in ((31.18, 880), (32.04, 1046), (32.64, 880)):
    put(S, TAP, tr, 0, 0.42)
    put(S, tock(f, 0.12), tr + 0.02, 0, 0.2)
put(S, swish(0.3, 400, 1800), 32.78, 0, 0.14)

# ------------------------------------------- the night pin and what it finds --
put(S, thud(1.3, 110, 38, 4.2), 33.05, 0, 0.6)
put(S, sonar(880, 1.8, 1.0), 33.2, 0, 0.36)
put(S, sonar(880, 1.6, 1.0), 33.62, 0, 0.22)
put(S, riser(1.2, 300, 3000), 33.15, 0, 0.14)
# every light the ping passes answers: sparse, then a field
for i in range(40):
    u = i / 39
    tg = 33.34 + (u**0.8) * 1.5 + rng.random() * 0.04
    f = PENT[min(7, int(u * 6 + rng.integers(0, 3)))]
    put(S, glint([f * 2, f * 3], 0.5, 8, [0.2, 0.07]), tg, rng.uniform(-0.75, 0.75), 0.1 + 0.05 * rng.random())
# «ترتّب وقتها»: five decisions
for i in range(5):
    put(S, pop(900 + i * 90), 34.35 + i * 0.1, -0.4 + i * 0.2, 0.22)
# «وتقرر تنضم»: they set off, they arrive, the count climbs
SCALE = [440.0, 523.3, 587.3, 659.3, 880.0]
for k in range(5):
    t0 = 35.2 + k * 0.15
    put(S, swish(0.6, 500, 2600), t0, -0.5 + k * 0.25, 0.09)
    ta = t0 + 0.72
    put(S, note(SCALE[k], 1.5), ta, -0.4 + k * 0.2, 0.3)
    put(S, tock(700 + k * 80, 0.1), ta, 0, 0.12)
# five of five
put(S, thud(1.8, 84, 32, 2.6), 36.53, 0, 0.6)
put(S, glint([440, 554.4, 659.3, 880, 1318.5], 2.4, 1.8, [0.2, 0.16, 0.14, 0.1, 0.06]), 36.54, 0, 0.4)

# ---------------------------------------------------------------- the app --
put(S, thud(1.2, 90, 36, 4.0), 36.88, 0, 0.5)
put(S, glint([1046, 1568, 2093], 1.6, 2.4, [0.2, 0.14, 0.1]), 36.9, 0, 0.36)
put(S, pitch(WHIP, 1.3), 37.32, 0, 0.2)
for tp in (37.88, 38.62, 39.74):
    put(S, TAP, tp, 0, 0.5)
    put(S, pitch(WHIP, 1.8), tp + 0.1, 0, 0.1)
put(S, glint([1046, 1568], 0.8, 4, [0.25, 0.15]), 38.8, 0, 0.28)
put(S, glint([1318, 1975, 2637], 0.9, 4, [0.22, 0.14, 0.08]), 39.8, 0, 0.3)

# ------------------------------------------------ into the pin: the full room --
put(S, riser(0.6, 200, 2400), 40.3, 0, 0.26)
put(S, thud(1.6, 78, 32, 2.8), 40.9, 0, 0.5)
# pairs working: leather, light
def paw(t0, n, pan):
    for k in range(n):
        for off, smp in ((0.0, GLOVE), (0.52, GLOVE2)):
            tp = t0 + off + k * 1.05
            if tp > 47.2:
                continue
            fo = float(np.interp(tp, [40.7, 41.2, 45.6, 47.4], [0.3, 1, 1, 0.35]))
            put(S, pitch(AIR, 0.95 + 0.15 * rng.random()), tp + 0.06, pan, 0.05 * fo)
            put(S, pitch(smp, 0.95 + 0.15 * rng.random()), tp + 0.25, pan, 0.17 * fo)


paw(40.7, 7, -0.55)
paw(40.95, 6, 0.55)
# the new man walks over
for ts in (41.9, 42.3, 42.7):
    put(S, step(), ts + 0.32, -0.15, 0.3)
put(S, pitch(WHIP, 1.2), 42.33, 0, 0.26)
# the gloves meet
TOUCH = 43.26
put(S, pitch(GLOVE2, 0.9), TOUCH - 0.02, 0, 0.55)
put(S, thud(0.9, 96, 38, 5.0), TOUCH, 0, 0.4)
put(S, note(880.0, 1.6), TOUCH + 0.02, 0, 0.3)
paw(TOUCH + 0.75, 3, 0.0)
put(S, pitch(WHIP, 1.1), 44.88, 0, 0.26)

# ------------------------------------------------------------ the end card --
put(S, thud(1.6, 86, 34, 3.0), 45.74, 0, 0.5)
put(S, glint([440, 659.3, 880, 1318.5], 2.2, 1.8, [0.2, 0.15, 0.12, 0.06]), 45.76, 0, 0.36)
put(S, tock(700, 0.12), 46.08, 0, 0.14)

peak = np.max(np.abs(S))
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, (S / max(peak, 1e-9) * 0.89).astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
