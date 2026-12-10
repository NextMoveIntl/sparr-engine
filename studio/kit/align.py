"""Align Musab's script (word for word) to the faster-whisper word onsets.
Normalises both sides (tashkeel, alef forms, ta marbuta, final ya), then runs a
Needleman-Wunsch alignment over character-similarity so a whisper mis-spelling still
pairs with the right script word. Unmatched script words get interpolated times.
Then every onset that sits inside a detected silence is moved to that silence's end.
usage: python align.py script.txt words.json sil.txt out.json
"""
import json, re, sys, difflib

script = open(sys.argv[1], encoding="utf-8").read()
words = json.load(open(sys.argv[2], encoding="utf-8"))
sil = []
for line in open(sys.argv[3], encoding="utf-8"):
    m = re.search(r"silence_(start|end): ([0-9.]+)", line)
    if m:
        sil.append((m.group(1), float(m.group(2))))
pairs = []
cur = None
for k, v in sil:
    if k == "start":
        cur = v
    elif cur is not None:
        pairs.append((cur, v))
        cur = None

TASHKEEL = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")


def norm(w):
    w = TASHKEEL.sub("", w)
    w = re.sub(r"[^\w]", "", w)
    w = w.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ة", "ه").replace("ى", "ي").replace("ئ", "ي").replace("ؤ", "و")
    return w


# script tokens: keep the display form, drop stage directions and markdown
clean = re.sub(r"\[[^\]]*\]", " ", script)
clean = clean.replace("**", "")
toks = [t for t in re.split(r"\s+", clean) if norm(t)]
W = [(norm(w[2]), w[0], w[1]) for w in words]

n, m = len(toks), len(W)
A = [norm(t) for t in toks]
B = [w[0] for w in W]
GAP = -0.6
score = [[0.0] * (m + 1) for _ in range(n + 1)]
back = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    score[i][0] = i * GAP
    back[i][0] = 1
for j in range(1, m + 1):
    score[0][j] = j * GAP
    back[0][j] = 2
for i in range(1, n + 1):
    for j in range(1, m + 1):
        s = difflib.SequenceMatcher(None, A[i - 1], B[j - 1]).ratio() * 2 - 1
        c = [(score[i - 1][j - 1] + s, 0), (score[i - 1][j] + GAP, 1), (score[i][j - 1] + GAP, 2)]
        score[i][j], back[i][j] = max(c)
i, j = n, m
times = [None] * n
while i > 0 or j > 0:
    b = back[i][j]
    if b == 0:
        times[i - 1] = W[j - 1][1]
        i -= 1
        j -= 1
    elif b == 1:
        i -= 1
    else:
        j -= 1
# interpolate the unmatched
known = [k for k, t in enumerate(times) if t is not None]
for k in range(n):
    if times[k] is None:
        lo = max([q for q in known if q < k], default=None)
        hi = min([q for q in known if q > k], default=None)
        if lo is None:
            times[k] = times[hi]
        elif hi is None:
            times[k] = times[lo] + 0.3
        else:
            times[k] = times[lo] + (times[hi] - times[lo]) * (k - lo) / (hi - lo)
# onsets inside a silence move to the silence end
out = []
for tok, t in zip(toks, times):
    t2 = t
    for a, b in pairs:
        if a - 0.12 <= t <= b:
            t2 = b
    out.append([round(t2, 2), tok])
json.dump(out, open(sys.argv[4], "w", encoding="utf-8"), ensure_ascii=False)
for t, w in out:
    print(f"{t:7.2f}  {w}")
