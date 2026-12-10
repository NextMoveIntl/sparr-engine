"""Synth helpers lifted from gloves_sfx.py (which runs on import). END is set by the caller."""
import sys

import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
END = 50.2
N = int(SR * END)
rng = np.random.default_rng(11)


def buf():
    return np.zeros((N, 2))


def put(out, sig, t, pan=0.0, gain=1.0):
    s = int(round(t * SR))
    if s >= N:
        return
    if s < 0:
        sig = sig[-s:]
        s = 0
    e = min(s + len(sig), N)
    a = (pan + 1) * np.pi / 4
    out[s:e, 0] += sig[: e - s] * np.cos(a) * gain
    out[s:e, 1] += sig[: e - s] * np.sin(a) * gain


def tt(d):
    return np.arange(int(SR * d)) / SR


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, min(hi, SR / 2 - 200)], btype="band", fs=SR, output="sos"), x)


def lowp(x, fc):
    return sosfilt(butter(2, fc, btype="low", fs=SR, output="sos"), x)


def hip(x, fc):
    return sosfilt(butter(2, fc, btype="high", fs=SR, output="sos"), x)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def bell(n, skew=1.0):
    x = np.linspace(0, 1, n)
    return np.sin(np.pi * x**skew) ** 2


def swept(d, f0, f1, q=1.6):
    n = int(SR * d)
    x = rng.standard_normal(n)
    y = np.zeros(n)
    blk = 480
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        y[i : i + blk] = band(x[i : i + blk], fc / q, fc * q)
    return norm(y)


def whoosh(d=0.15, f0=800, f1=2600):
    return swept(d, f0, f1, 1.7) * bell(int(SR * d), 1.15)


def thud(d=0.45, f0=110, f1=45, decay=11.0, click=0.4):
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t * 26)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay)
    n = int(SR * 0.006)
    c = np.zeros_like(t)
    c[:n] = lowp(rng.standard_normal(n), 1800) * np.linspace(1, 0, n)
    return norm(body + click * c)


def slap(d=0.09):
    n = int(SR * d)
    return norm(band(rng.standard_normal(n), 900, 5200) * np.exp(-tt(d) * 70))


def tock(f0=1180.0, d=0.12):
    t = tt(d)
    return norm((np.sin(2 * np.pi * f0 * t) + 0.45 * np.sin(2 * np.pi * f0 * 1.5 * t)) * np.exp(-t * 50))


def glint(freqs, d, decay, amps):
    t = tt(d)
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in zip(freqs, amps)) * np.exp(-t * decay)
    return s * np.minimum(1, t / 0.008)


def boom(d=2.4):
    t = tt(d)
    f = 34 + 60 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    nz = lowp(rng.standard_normal(len(t)), 600) * np.exp(-t * 3.2) * 0.35
    return norm(sub + nz)


# ---------------------------------------------------------- new for gloves --


def shatter(d=1.4):
    """chrome hull breaking: a bright crack, then a shower of small metallic pings"""
    out = np.zeros(int(SR * d))
    n = int(SR * 0.05)
    out[:n] += band(rng.standard_normal(n), 1800, 9000) * np.exp(-np.arange(n) / SR * 60)
    for _ in range(70):
        t0 = (rng.random() ** 1.8) * (d - 0.2)
        f = 2400 + rng.random() * 6000
        s = glint([f, f * 1.47], 0.18, 30 + rng.random() * 40, [1, 0.4]) * (0.15 + 0.5 * rng.random()) * np.exp(-t0 * 2.5)
        i = int(t0 * SR)
        out[i : i + len(s)] += s[: len(out) - i]
    return norm(out)


def tink():
    f = 3000 + rng.random() * 4000
    return glint([f, f * 1.33], 0.09, 60, [1, 0.5])


def crack(d=0.5):
    """the lens cracking: a hard snap and a glassy splinter"""
    t = tt(d)
    snap = band(rng.standard_normal(len(t)), 2500, 11000) * np.exp(-t * 45)
    spl = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (20 + 10 * k)) for k, f in enumerate([2900, 4100, 5300, 6900]))
    return norm(snap + 0.25 * spl)


def beep(f=2400, d=0.09):
    t = tt(d)
    return np.sign(np.sin(2 * np.pi * f * t)) * 0.4 * np.minimum(1, (d - t) / 0.01) * np.minimum(1, t / 0.004)


def chain(d=0.5):
    out = np.zeros(int(SR * d))
    for _ in range(14):
        t0 = rng.random() * (d - 0.1)
        s = glint([1800 + rng.random() * 2600, 4100 + rng.random() * 1500], 0.07, 70, [0.6, 0.3])
        i = int(t0 * SR)
        out[i : i + len(s)] += s[: len(out) - i] * (1 - t0 / d)
    return norm(out)


def slowboom(d=1.6):
    """the slow-motion contact: a pitched-down body hit with a long air tail"""
    t = tt(d)
    f = 28 + 70 * np.exp(-t * 4)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4)
    air = lowp(rng.standard_normal(len(t)), 420) * np.exp(-t * 2.0) * 0.5
    return norm(body + air)


def revwhoosh(d=0.9, f0=300, f1=2400):
    return norm(swept(d, f0, f1, 1.5) * (tt(d) / d) ** 2.5)


