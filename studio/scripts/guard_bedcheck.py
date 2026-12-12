"""SparrGuardReel: how far the bed sits under the voice, word by word, measured on the final mix.

Fits vo48.wav into mix.wav (gain by least squares, offset by cross-correlation), takes the residual
as the bed, and prints bed-minus-voice in dB over a window around every word (RMS).
usage: python3 scripts/guard_bedcheck.py <work dir> [limit_db=-11]
"""
import json
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve

W = sys.argv[1]
LIM = float(sys.argv[2]) if len(sys.argv) > 2 else -11.0
sr, mix = wavfile.read(f"{W}/mix.wav")
sr2, vo = wavfile.read(f"{W}/vo48.wav")
assert sr == sr2
f = lambda x: (x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else 1.0)).reshape(len(x), -1).mean(1)
mix, vo = f(mix), f(vo)
n = min(len(mix), len(vo))
# offset: correlate the first 20 s
seg = 20 * sr
c = fftconvolve(mix[:seg], vo[:seg][::-1], mode="full")
lag = int(np.argmax(c)) - (seg - 1)
lag = max(-200, min(200, lag))
v = np.zeros(len(mix))
if lag >= 0:
    v[lag:lag + n - lag] = vo[: n - lag]
else:
    v[: n + lag] = vo[-lag:n]
words = json.load(open(f"{W}/aligned.json"))
bad = []
rows = []
# local gain fit (the limiter moves the gain a little), window by window
for i, (t, w) in enumerate(words):
    t1 = words[i + 1][0] if i + 1 < len(words) else t + 0.6
    a, b = int(t * sr), int(min(t1, t + 0.9) * sr)
    if b - a < sr * 0.08:
        b = a + int(sr * 0.08)
    ma, va = mix[a:b], v[a:b]
    # gain fitted over a wider window around the word
    A, B = max(0, a - sr), min(len(mix), b + sr)
    g = float(np.dot(mix[A:B], v[A:B]) / max(np.dot(v[A:B], v[A:B]), 1e-12))
    res = ma - g * va
    # only where the voice sounds: 20 ms RMS of the voice within 30 dB of its loudest in the window
    k = int(0.02 * sr)
    ev = np.sqrt(np.convolve((g * va) ** 2, np.ones(k) / k, mode="same")) + 1e-12
    m = ev > max(ev.max() * 10 ** (-30 / 20), 10 ** (-50 / 20))
    if m.sum() < k:
        continue
    vr = np.sqrt(np.mean((g * va[m]) ** 2)) + 1e-12
    rr = np.sqrt(np.mean(res[m] ** 2)) + 1e-12
    d = 20 * np.log10(rr / vr)
    rows.append((t, w, d))
    if d > LIM:
        bad.append((t, w, d))
print("lag", lag, "samples")
print("words", len(rows), "median bed-voice", round(float(np.median([r[2] for r in rows])), 1), "dB")
for t, w, d in sorted(rows, key=lambda r: -r[2])[:12]:
    print(f"  {t:7.2f}  {d:+6.1f} dB  {w}")
print("over", LIM, "dB:", len(bad))
for t, w, d in bad:
    print(f"  OVER {t:7.2f}  {d:+6.1f} dB  {w}")
