"""SparrV3Reel sound design — every sound synthesised, transient at sample 0.

Why synthesised: a library hit carries 20-120 ms of air before its transient and
trimming it by eye is the awkward cut you were avoiding (Playbook section 6).
Cue frames mirror src/SparrV3Reel/edl.ts. No music, no voice: the picture is
type, so the sound is the only thing that can give the reveal weight.

Design: one riser that is the whole hook (tension through the old app, released
by a low hit as the wipe crosses the screen), then quiet, narrow whooshes that
travel right->left with the wipe (the pan follows the edge), a soft "tock" for
each number, and a low hit with a faint glint on the end card. Nothing above
-3 dBFS, nothing bright enough to be tiring on a phone speaker.
"""
import numpy as np
from scipy.signal import butter, sosfilt, sosfilt_zi
from scipy.io import wavfile

SR = 48000
FPS = 30
TOTAL = 750  # frames
rng = np.random.default_rng(7)

out = np.zeros((int(SR * TOTAL / FPS) + SR, 2), dtype=np.float64)


def f2s(frame):
    return int(round(frame / FPS * SR))


def put(sig, frame, pan=0.0, gain=1.0):
    """pan -1 (left) .. +1 (right), equal-power."""
    s = f2s(frame)
    n = len(sig)
    if np.isscalar(pan):
        pan = np.full(n, pan)
    pan = np.asarray(pan)
    ang = (pan + 1) * np.pi / 4
    l, r = np.cos(ang), np.sin(ang)
    end = min(s + n, len(out))
    m = end - s
    out[s:end, 0] += sig[:m] * l[:m] * gain
    out[s:end, 1] += sig[:m] * r[:m] * gain


def t_(dur):
    return np.arange(int(SR * dur)) / SR


def swept_noise(dur, fc0, fc1, q=1.4):
    n = int(SR * dur)
    x = rng.standard_normal(n)
    y = np.zeros(n)
    blk = 480
    zi = None
    for i in range(0, n, blk):
        fc = fc0 * (fc1 / fc0) ** (i / n)
        lo, hi = fc / q, min(fc * q, SR / 2 - 100)
        sos = butter(2, [lo, hi], btype="band", fs=SR, output="sos")
        if zi is None:
            zi = sosfilt_zi(sos) * 0
        seg, zi = sosfilt(sos, x[i : i + blk], zi=zi)
        y[i : i + blk] = seg
    return y / (np.max(np.abs(y)) + 1e-9)


def bell(n, peak=0.5, skew=2.0):
    x = np.linspace(0, 1, n)
    e = np.sin(np.pi * x**skew) ** 2 if skew != 1 else np.sin(np.pi * x) ** 2
    return e


def thud(dur=0.7, f0=118.0, f1=40.0, decay=7.0, click=0.5):
    t = t_(dur)
    f = f1 + (f0 - f1) * np.exp(-t * 22)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * decay)
    # 6 ms band-limited click so the transient is at sample 0 but not harsh
    n = int(SR * 0.006)
    c = np.zeros_like(t)
    sos = butter(2, 1400, btype="low", fs=SR, output="sos")
    c[:n] = sosfilt(sos, rng.standard_normal(n)) * np.linspace(1, 0, n)
    body += click * c
    return body / np.max(np.abs(body))


def tock(f0=1180.0, dur=0.12):
    t = t_(dur)
    s = (np.sin(2 * np.pi * f0 * t) + 0.45 * np.sin(2 * np.pi * f0 * 1.5 * t)) * np.exp(-t * 52)
    n = int(SR * 0.003)
    s[:n] += np.linspace(0.6, 0, n) * rng.standard_normal(n) * 0.5
    return s / np.max(np.abs(s))


def glint(freqs, dur, decay, amps):
    t = t_(dur)
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in zip(freqs, amps)) * np.exp(-t * decay)
    atk = np.minimum(1, t / 0.01)
    return s * atk


# ---------------------------------------------------------------- the hook
# riser over the old app: frames 0-72 (2.4 s) -> peak at the wipe's start
dur = 72 / FPS
n = int(SR * dur)
ramp = np.linspace(0, 1, n) ** 2.3
r = swept_noise(dur, 260, 3200, q=1.5) * ramp * 0.55
t = t_(dur)
sub = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 82.5 * t * (1 + 0.002 * np.sin(t * 5)))) * (ramp**1.3) * 0.34
put(r + sub, 0)

# the wipe's own air: a longer, wider whoosh from the first frame of the wipe
wl = 0.95
w = swept_noise(wl, 500, 2600, q=1.6) * bell(int(SR * wl), skew=1.0) * 0.5
put(w, 72 - 2, pan=np.linspace(0.7, -0.7, len(w)))

# the release: low hit as the edge crosses the middle of the frame (p=.5 -> f+12)
REVEAL = 84
put(thud(0.9, 124, 38, 5.2, 0.55), REVEAL, gain=0.78)
put(glint([2093, 3136, 4186], 1.6, 3.2, [0.05, 0.03, 0.018]), REVEAL + 1, pan=0.2, gain=0.8)

# ---------------------------------------------------------- item transitions
ITEM_FROMS = [150 + 96 * i for i in range(5)]
for k, fr in enumerate(ITEM_FROMS):
    wl = 0.52
    w = swept_noise(wl, 700, 2300, q=1.7) * bell(int(SR * wl), skew=1.0) * 0.4
    put(w, fr - 3, pan=np.linspace(0.6, -0.6, len(w)), gain=0.5)
    put(thud(0.35, 96, 54, 12, 0.35), fr + 5, gain=0.34)  # edge midpoint
    put(tock(1180 + 40 * k), fr + 14 + 6, pan=0.15, gain=0.22)  # the numeral lands

# --------------------------------------------------------------- end card
END = 630
wl = 0.56
w = swept_noise(wl, 600, 1800, q=1.7) * bell(int(SR * wl), skew=1.0) * 0.38
put(w, END - 3, pan=np.linspace(0.6, -0.6, len(w)), gain=0.5)
put(thud(1.4, 105, 36, 3.6, 0.4), END + 7, gain=0.62)
put(glint([1568, 2349, 3136], 2.4, 2.0, [0.05, 0.03, 0.02]), END + 44, pan=-0.1, gain=0.55)

# -------------------------------------------------------------------- master
peak = np.max(np.abs(out))
out = out[: int(SR * TOTAL / FPS)]
# gentle fade at the very end so the loop point is clean
fade = int(SR * 0.25)
out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out = out / peak * 0.72  # about -2.9 dBFS peak
wavfile.write("public/reel-v3/mix.wav", SR, (out * 32767).astype(np.int16))
print("peak dBFS", 20 * np.log10(np.max(np.abs(out)) + 1e-12), "len s", len(out) / SR)
