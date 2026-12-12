"""SparrGuardReel sound (built from heavy_sfx.py, rewritten for this reel's cues). NO MUSIC.
Real recordings where a thing really makes a sound (gloves, punch air, whooshes, bells; Mixkit free
licence, studio/kit/samples), synthesis for the rest: the close, muffled sound of punches landing on
your own guard in the first-person worlds, the breath inside the guard, the counter to the lens,
the feet, the chin mark, the proof cards, the floor arcs, the gym going dark, the clock and the
week strip, the app, the tracker, the tap, the two noes, the riser before the last round, the end.

Outputs, 48 kHz stereo float:
  sfx.wav    every cue on the frame it lands
usage: python guard_sfx.py <cues.json> <samples dir> <out dir> <vo48.wav>

THE VOICE COMES FIRST (both rules read from the voice file itself):
  1. a hit that marks a key word is only a soft touch on the word; its ring-out waits for the
     pause after the word (after()).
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
DUCK_DB = 13.0     # the bed stays this far under the voice wherever the voice sounds (fix round 1: 11 -> 13, 2 dB of margin over the key)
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
    # fix round 1: a gap in the voice shorter than 0.35 s stays ducked (a hit in the breath between
    # «عليه.» and «اختار» read as the bed over the line); the key level there is the louder side's
    v = VDB > VOICED
    vk = VDB.copy()
    i = 0
    while i < len(v):
        if not v[i]:
            j = i
            while j < len(v) and not v[j]:
                j += 1
            if 0 < i and j < len(v) and j - i < 350:
                v[i:j] = True
                vk[i:j] = max(VDB[i - 1], VDB[j])
            i = j
        else:
            i += 1
    g = np.where(v, np.minimum(0.0, vk - DUCK_DB - b), 0.0)
    # close a little early and open slowly: min over 30 ms, then smooth
    k = 15
    gp = np.concatenate([np.zeros(k), g, np.zeros(k)])
    g = np.min(np.stack([gp[i : i + len(g)] for i in range(0, 2 * k + 1, 3)]), 0)
    w = np.exp(-0.5 * (np.arange(-30, 31) / 10.0) ** 2)
    g = np.convolve(g, w / w.sum(), mode="same")
    gs = np.interp(np.arange(len(S)), np.arange(len(g)) * HOP, 10 ** (g / 20))
    return S * gs[:, None], g



DG, DG2, DD, DE, DF, DI1, DI2, DI3, DJ, DK1b, DKP, DL, PH, U = (cues[k] for k in ("DG", "DG2", "DD", "DE", "DF", "DI1", "DI2", "DI3", "DJ", "DK1b", "DKP", "DL", "PHONE", "U"))
slows = cues["slows"]
CUT = {w: a for a, w in cues["cuts"]}
POV = {"B", "G", "I1", "I2", "I3", "KP"}


def span(w):
    ids = [x[1] for x in cues["cuts"]]
    i = ids.index(w)
    return cues["cuts"][i][0], (cues["cuts"][i + 1][0] if i + 1 < len(ids) else END)


def close_guard():
    """a shot on your own gloves, from inside them: leather right at the ear, a short low knock in the chest"""
    g = pitch(GLOVE2, 0.92).mean(1)
    b = thud(0.38, 150, 52, 12)
    n = max(len(g), len(b))
    return norm(0.75 * np.pad(g, (0, n - len(g))) + np.pad(b, (0, n - len(b))))


def muffle(d=1.4):
    """the world after a clean one to the face, through the ear: a low swell and a high thin tone"""
    tq = tt(d)
    low = lowp(rng.standard_normal(len(tq)), 300) * np.exp(-tq * 2.5)
    return norm(low) * 0.6 + 0.4 * ringing(d, 3100.0)[: len(tq)]


# the room: a faint hum; the arena (ring) a little wider and darker than the gym; nothing under the app
room = lowp(rng.standard_normal((N, 2)), 240) * 0.02
lvl = np.ones(N)
for a, b, r in slows:
    lvl *= 1 - 0.55 * np.clip((t - a) / 0.3, 0, 1) * np.clip((b + 0.3 - t) / 0.3, 0, 1)
pa, pb = span("P")
lvl *= 1 - np.clip((t - pa + 0.3) / 0.3, 0, 1) * np.clip((pb + 0.2 - t) / 0.2, 0, 1)
ga, gb = span("G")
lvl *= 1 - 0.75 * np.clip((t - DG["dark"]) / 0.15, 0, 1) * np.clip((gb - t) / 0.1, 0, 1)
lvl *= 1 - 0.7 * np.clip((t - U["endIn"]) / 0.4, 0, 1)
S += room * lvl[:, None]
# inside the guard you hear your own breath behind the gloves: slow, close, low
for w in POV:
    a, b = span(w)
    n = int((b - a) * SR)
    tq = np.arange(n) / SR
    br = band(rng.standard_normal(n), 300, 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.42 * tq - 1.2)) ** 3
    shut = 1.6 if w == "G" else 1.0
    put(S, fade(np.stack([br, br], 1), 0.05, 0.05), a, 0, 0.035 * shut)

# ------------------------------------------------------------ every punch --
for h in cues["hits"]:
    tl, m, slow, pan, on = h["t"], h["mag"], h["slow"], h["pan"], h["on"]
    pov = h.get("pov", False)
    heavy_slow = slow > 1.6
    k = (0.92 + 0.16 * rng.random()) / (1 if not heavy_slow else min(2.6, slow * 0.55))
    if pov and h["by"] == "a":
        # his shot comes at the lens: the air passes close, then it lands on your gloves (or through them)
        put(S, pitch(AIR, k * 0.85), tl - 0.12, 0, 0.11)
        if on == "glove":
            put(S, close_guard(), tl - 0.005, 0.15 if h["hand"] == "L" else -0.15, 0.4 + 1.3 * m)
        elif on == "head":
            # fix round 1: short, so it clears «اختار» 0.16 s later (the duck holds it under the line)
            put(S, pitch(GLOVE, 0.85), tl - 0.01, 0, 0.7)
            put(S, body(0.9), tl, 0, 0.45)
            put(S, thud(0.5, 70, 30, 9), tl, 0, 0.45)
            put(S, muffle(0.7), tl + 0.04, 0, 0.1)
        continue
    if pov and h["by"] == "p":
        # your own straight from the lens: your arm's air at the ear, then what it meets
        put(S, pitch(AIR, k * 1.08), tl - 0.12, 0.12 if h["hand"] == "R" else -0.12, 0.085)
        if on == "air":
            continue
        if on == "glove":
            put(S, pat(), tl - 0.01, 0, 0.28 + m)
            put(S, thud(0.3, 130, 55, 14), tl, 0, 0.08 + 0.6 * m)
        else:
            put(S, pitch(GLOVE, 0.98 + 0.06 * rng.random()), tl - 0.01, 0, 0.62)
            put(S, thud(0.4, 120, 50, 12), tl, 0, 0.3)
        continue
    if tl > 0.05:
        big = h["by"] == "a"
        put(S, pitch(AIR, k * (0.85 if big else 1)), tl - 0.13 * min(slow, 2.5), pan, (0.08 if big else 0.06) * (0.7 if heavy_slow else 1))
    if on == "air":
        continue
    if on == "glove":
        put(S, pat(), tl - 0.01, -pan, 0.24 + 1.2 * m)
        put(S, thud(0.3, 130, 55, 14), tl, 0, 0.1 + m)
        continue
    if h.get("still") or m < 0.065:
        put(S, pat(), tl - 0.01, -pan, 0.24)
        put(S, thud(0.2, 140, 70, 22), tl, 0, 0.1)
        continue
    put(S, pitch(GLOVE, 0.95 + 0.1 * rng.random()), tl - 0.01, -pan, 0.55 * min(1, m * 6))
    put(S, thud(0.4, 120, 50, 12), tl, 0, 0.3 * min(1, m * 6))
    if m >= 0.12:
        put(S, body(0.8), tl, 0, min(0.6, 0.26 + (m - 0.12) * 2.2))
        put(S, pitch(GLOVE, 0.78), tl - 0.01, -pan * 0.5, 0.42)
    if m >= 0.19:
        put(S, thud(1.5, 70, 28, 4.8), tl, 0, 0.5)
    if m >= 0.27:
        put(S, ringing(), tl + 0.05, 0, 0.1)
last = -9
for s in sorted(cues["steps"], key=lambda s: s["t"]):
    if s["t"] < 0.2 or s["t"] - last < 0.05:
        continue
    last = s["t"]
    put(S, step(), s["t"] - 0.012, s["pan"], 0.13 if s["pan"] < 0 else 0.1)

# ----------------------------------------------- slow motion: the air drawn in, a low floor --
for a, b, r in slows:
    put(S, riser(min(1.0, b - a), 140, 700), a - 0.05, 0, 0.12)
    put(S, thud(1.4, 60, 26, 3.0), a + 0.02, 0, 0.22)
    put(S, swish(0.3, 300, 1300), b - 0.1, 0, 0.14)

# ----------------------------------------------- the bells --
for b in cues["bells"]:
    put(S, bell(1.9, 1040.0), b, 0, 0.3)
    put(S, bell(1.2, 1040.0), b + 0.42, 0, 0.16)

# ----------------------------------------------- frame 0 and the cuts into and out of the guard --
put(S, thud(1.3, 72, 30, 3.0), 0.02, 0, 0.36)
put(S, thud(0.6, 84, 36, 7), CUT["Aq"] + 0.02, 0, 0.18)
for w in ("B", "I1", "KP"):
    put(S, swish(0.35, 200, 900), CUT[w] - 0.05, 0, 0.12)
    put(S, thud(0.7, 80, 34, 6), CUT[w] + 0.02, 0, 0.2)
for w in ("C", "J"):
    put(S, thud(0.9, 78, 32, 4.5), CUT[w] + 0.02, 0, 0.22)
    put(S, glint([880, 1320], 0.9, 4, [0.12, 0.08]), CUT[w] + 0.25, 0, 0.12)

# ----------------------------------------------- D, K1b · the open chin, his eyes on it --
for D in (DD, DK1b):
    put(S, tock(620, 0.12), D["ring"][0] + 0.02, 0.15, 0.16)
    put(S, swish(0.5, 220, 900), D["line"][0], -0.1, 0.1)

# ----------------------------------------------- E · the proof --
put(S, tick(1800, 0.03), DE["year"] + 0.05, 0, 0.14)
put(S, tock(700, 0.12), DE["wilder"] + 0.02, 0.2, 0.14)
put(S, tock(640, 0.12), DE["klitschko"] + 0.02, -0.2, 0.14)
put(S, glint([784, 1175, 1568], 1.0, 3.6, [0.18, 0.12, 0.08]), DE["champ"] + 0.03, -0.2, 0.18)
put(S, swish(0.4, 300, 1200), DE["champMove"] - 0.05, 0, 0.12)
put(S, glint([1046, 1568, 2093], 1.2, 3.2, [0.2, 0.14, 0.1]), DE["champMove"] + 0.3, 0.2, 0.22)

# ----------------------------------------------- F · try, mistake, try --
for i, (a0, a1) in enumerate(DF["arcs"]):
    put(S, swish(max(0.25, a1 - a0), 300, 1100), a0, 0, 0.09)
    put(S, buzz(0.3, 92.0) if i == 1 else tock(760 + 120 * i, 0.12), a1 - 0.05, 0, 0.12)

# ----------------------------------------------- G · «بس هون القصة...»: the house goes down --
put(S, thud(1.8, 58, 26, 2.4), DG["dark"] - 0.02, 0, 0.3)  # fix round 1: 0.42 -> 0.3, it ran on under «بس هون القصة»
put(S, faller(1.2, 900, 120), DG["dark"], 0, 0.1)

# ----------------------------------------------- G2 · the clock, the week --
g2a, _ = span("G2")
for i in range(DG2["timer0"]):
    put(S, tick(2000, 0.03), DG2["bell"] - (i + 1) * (DG2["bell"] - g2a) / DG2["timer0"], 0, 0.08)
WK = U["week"]
for i in range(7):
    put(S, tick(1600 + 60 * i, 0.03), WK["in"] + 0.05 * i, 0, 0.06)
put(S, glint([988, 1482], 0.7, 5, [0.16, 0.1]), WK["best"] + 0.02, 0, 0.14)
put(S, buzz(0.5, 80.0), WK["gone"] + 0.03, 0, 0.18)
put(S, faller(0.9, 1200, 160), WK["gone"] + 0.05, 0, 0.06)

# ----------------------------------------------- H · the empty spot --
put(S, glint([1175, 1760], 0.9, 4.0, [0.14, 0.09]), cues["K"]["gym"] + 0.1, -0.2, 0.14)

# ----------------------------------------------- P · the app --
put(S, thud(0.5, 90, 40, 9), pa + 0.02, 0, 0.2)
SP = cues["K"]["sparr"] + 0.36
put(S, thud(1.1, 86, 34, 4.2), SP, 0, 0.36)
put(S, glint([1046, 1568, 2093], 1.4, 2.8, [0.2, 0.14, 0.1]), SP + 0.02, 0, 0.3)
put(S, WHIP, PH["in"] - 0.05, 0, 0.14)
for i, tp in enumerate(PH["pins"]):
    put(S, glint([1319 * (1 + 0.12 * i), 1976 * (1 + 0.12 * i)], 0.5, 6, [0.18, 0.1]), tp + 0.03, -0.2 + 0.2 * i, 0.16)
put(S, swish(0.3, 500, 2200), PH["profile"] - 0.05, 0, 0.14)
put(S, glint([1319, 1976], 0.6, 5, [0.2, 0.12]), PH["level"] + 0.03, 0, 0.18)
put(S, swish(0.3, 300, 1200), PH["out"] - 0.25, 0, 0.14)

# ----------------------------------------------- the tracker: three boxes, then one per job --
for i in range(3):
    put(S, tock(760 + i * 130, 0.12), U["boxes"] + i * 0.12 + 0.02, 0.25 - i * 0.25, 0.18)
for p in cues["points"]:
    put(S, glint([988, 1482], 0.7, 5, [0.2, 0.1]), p["at"] - 0.02, 0, 0.16)

# ----------------------------------------------- I3 · his tap on his chin, the ring on your glove --
for j in range(3):
    put(S, TAP, DI3["tap"][0] + 0.35 + j * 0.24, -0.1, 0.12)
put(S, glint([1175, 1760], 0.8, 4.5, [0.18, 0.1]), DI3["mark"][0] + 0.03, 0.2, 0.18)

# ----------------------------------------------- J · the two noes --
put(S, swish(0.5, 220, 900), DJ["arrowB"][0], 0, 0.1)
put(S, buzz(0.42, 88.0), DJ["arrowB"][1] + 0.02, 0, 0.17)
put(S, swish(0.4, 220, 900), DJ["arrowE"][0], 0, 0.1)
put(S, buzz(0.42, 82.0), DJ["arrowE"][1] + 0.02, 0, 0.17)

# ----------------------------------------------- KP · out from behind the hands --
put(S, riser(0.5, 200, 1400), DKP["out"] - 0.5, 0, 0.1)

# ----------------------------------------------- L · the send, the end --
put(S, tock(700, 0.12), U["sendIn"] + 0.02, 0, 0.16)
put(S, thud(1.3, 90, 36, 3.8), U["endIn"], 0, 0.44)
put(S, glint([1046, 1568, 2093], 1.6, 2.6, [0.2, 0.14, 0.1]), U["tagline"], 0, 0.32)

peak = np.max(np.abs(S))
S = S / max(peak, 1e-9) * 0.89
S, gdb = duck(S)
wavfile.write(os.path.join(OUT, "sfx.wav"), SR, S.astype(np.float32))
print("sfx.wav peak", round(float(peak), 3), "len", round(N / SR, 2))
print("ducked more than 3 dB for", round(float(np.mean(gdb < -3)) * END, 1), "s, deepest", round(float(gdb.min()), 1), "dB")
