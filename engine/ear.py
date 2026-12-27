#!/usr/bin/env python3
"""The engine hears its own voice before it uses it (2026-12-27).

  python3 engine/ear.py <dir>     reads vo_raw.mp3 + aligned.json, prints one JSON line

A phoneme recogniser writes down the sounds of the take; each word is then checked for the two sounds
that make the accent: ق said as a Jordanian g (only the words in PRONUNCIATION.json gaf), and ث kept
(never t). A word whose sound was not caught is left out. Calibrated on four posted reels (ear_test.py):
12-23 and 12-25 pass, 12-27 (ق as a glottal stop) and 12-24 (ث as t) fail. It judges those two sounds and nothing
else: it cannot say whether a take is well acted.

Model: facebook/wav2vec2-lv-60-espeak-cv-ft (Apache 2.0), int8 ONNX, pinned by hash.
Exit 0 with a JSON verdict, 3 when it could not listen (the take is then used as it is).
"""
import hashlib, json, os, re, subprocess, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REV = "https://huggingface.co/onnx-community/wav2vec2-lv-60-espeak-cv-ft-ONNX/resolve/c69750f5043e5e1f8a71ab95dd3b98338c280c92/"
FILES = {"model_int8.onnx": (REV + "onnx/model_int8.onnx", "74174710e34035bbb7f611601d016c32fc575de7a6f53b1078107dc10a84e7ae"),
         "vocab.json": (REV + "vocab.json", "d732ab2456c0c017930001dc9af0b41b3b93d25b2eb9740bf9d925508d7d87d0")}
CACHE = os.environ.get("EAR_CACHE") or os.path.join(os.path.expanduser("~"), ".cache", "sparr-ear")


def digest(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def fetch(name):
    url, want = FILES[name]
    p = os.path.join(CACHE, name)
    if os.path.exists(p) and digest(p) == want:
        return p
    os.makedirs(CACHE, exist_ok=True)
    urllib.request.urlretrieve(url, p + ".part")
    if digest(p + ".part") != want:
        os.remove(p + ".part")
        raise RuntimeError(f"{name}: hash does not match the pinned model")
    os.replace(p + ".part", p)
    return p


fold = lambda w: re.sub("[أإآ]", "ا", re.sub("[\u064b-\u0652\u0640]", "", w)).replace("ى", "ي").replace("ة", "ه")
letters = lambda w: "".join(re.findall("[\u0621-\u064a]+", fold(w)))


def score(words, lex):
    """words: [(script word, sounds heard)]. Pure, so it can be tested without audio."""
    gaf = re.compile(f"^{lex['gaf']['prefix']}(?:{'|'.join(lex['gaf']['stems'])})$")
    out = {"gaf": [0, 0], "tha": [0, 0], "unclear": 0, "wrong": []}
    prev_b, prev_heard = "", ""
    for w, heard in words:
        b, heard = letters(w), heard.replace(" ", "")
        # The recogniser is a few hundredths of a second off the timings, so a word's first sound can land
        # at the end of the word before. It counts, unless that word could have made the sound itself.
        tail, before = prev_heard[-2:], prev_b
        prev_b, prev_heard = b, heard
        if not heard:
            continue
        g = "[ɡg]" if "ك" in b else "[ɡgk]"  # a ك in the same word is heard as k and proves nothing
        for key, asked, ok in (("gaf", "ق" in b and gaf.match(b), re.search(g, heard)), ("tha", "ث" in b, re.search("[θðfs]", heard))):
            if asked:
                sound, own, first = ("[ɡg]", "[قكغجخ]", "ق") if key == "gaf" else ("[θð]", "[ثذظسصفزض]", "ث")
                ok = ok or (re.match(f"(?:و|ف)?(?:ال|ب|ل)?{first}", b) and not re.search(own, before) and re.search(sound, tail))
                # Only what was heard is judged: a ق that drifted leaves a glottal stop or a q, a ث leaves a
                # t. A word whose sound was not caught at all says nothing about the accent.
                if not ok and not re.search("[ʔq]" if key == "gaf" else "t", heard):
                    out["unclear"] += 1
                    continue
                out[key][1] += 1
                out[key][0] += bool(ok)
                if not ok:
                    out["wrong"].append(f"{w} [{heard}]")
    e = lex.get("ear", {})
    share = lambda k: out[k][0] / out[k][1] if out[k][1] >= e.get("min_words", 3) else None
    s = [x for x in (share("gaf"), share("tha")) if x is not None]
    out["share"] = round(min(s), 2) if s else None
    out["pass"] = not s or min(s) >= e.get("pass_share", 0.8)
    return out


def listen(d):
    import numpy as np
    import onnxruntime as ort
    words = json.load(open(os.path.join(d, "aligned.json"), encoding="utf8"))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(d, "vo_raw.mp3"), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    names = {v: k for k, v in json.load(open(fetch("vocab.json"), encoding="utf8")).items()}
    o = ort.SessionOptions()
    o.intra_op_num_threads = min(6, os.cpu_count() or 2)
    s = ort.InferenceSession(fetch("model_int8.onnx"), o, providers=["CPUExecutionProvider"])
    span = [(t, words[i + 1][0] if i + 1 < len(words) else len(x) / 16000, w) for i, (t, w) in enumerate(words)]
    groups, g = [], []
    for sp in span:
        if g and sp[1] - g[0][0] > 7:
            groups.append(g)
            g = []
        g.append(sp)
    groups += [g] if g else []
    heard = []
    for g in groups:
        if not any(re.search("[قث]", w) for _, _, w in g):  # nothing to judge in these seconds
            continue
        a, b = max(0, g[0][0] - .05), g[-1][1]
        y = x[int(a * 16000):int(b * 16000)]
        if len(y) < 800:
            continue
        y = (y - y.mean()) / (y.std() + 1e-7)
        ids = s.run(None, {s.get_inputs()[0].name: y[None].astype(np.float32)})[0][0].argmax(-1)
        ev, prev = [], -1
        for i, t in enumerate(ids):
            if t != prev and not names[int(t)].startswith("<"):
                ev.append((a + (i + .5) * (b - a) / len(ids), names[int(t)]))
            prev = t
        heard += [(w, "".join(p for t, p in ev if q - .03 <= t < e)) for q, e, w in g]
    return heard


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8")
    try:
        lex = json.load(open(os.path.join(ROOT, "standards", "PRONUNCIATION.json"), encoding="utf8"))
        print(json.dumps(score(listen(sys.argv[1]), lex), ensure_ascii=False))
    except Exception as e:  # never lose a paid take to the checker
        print(f"ear: could not listen ({type(e).__name__}: {str(e)[:200]})", file=sys.stderr)
        sys.exit(3)
