import sys


def sub(p, pairs):
    s = open(p, encoding="utf-8").read()
    for a, b in pairs:
        if a not in s:
            print("MISSING in", p, ":", a[:80])
            sys.exit(1)
        s = s.replace(a, b, 1)
    open(p, "w", encoding="utf-8").write(s)


# the words come first: every hit that sat on top of a spoken word comes down
sub(
    "scripts/_press_events.txt",
    [
        ('put(S, thud(1.7, 76, 30, 2.6), DA["stop"], 0, 0.55)', 'put(S, thud(1.7, 76, 30, 2.6), DA["stop"] - 0.12, 0, 0.42)'),
        ('put(S, thud(1.4, 74, 30, 3.0), DA["laneTag"], 0, 0.62)', 'put(S, thud(1.2, 74, 30, 4.5), DA["laneTag"], 0, 0.36)'),
        ('put(S, buzz(0.5, 70), DA["laneTag"] + 0.01, 0, 0.32)', 'put(S, buzz(0.4, 70), DA["laneTag"] + 0.01, 0, 0.16)'),
        ('put(S, buzz(0.42, 88), DC["x1"], 0, 0.36)\nput(S, thud(0.6, 95, 40, 8), DC["x1"], 0, 0.36)', 'put(S, buzz(0.42, 88), DC["x1"], 0, 0.24)\nput(S, thud(0.6, 95, 40, 8), DC["x1"], 0, 0.22)'),
        ('put(S, thud(1.0, 80, 34, 4.0), DC["tagPath"], 0, 0.45)', 'put(S, thud(0.9, 80, 34, 5.0), DC["tagPath"], 0, 0.26)'),
        ('put(S, buzz(0.35, 74), DC["tagPath"] + 0.01, 0, 0.2)', 'put(S, buzz(0.3, 74), DC["tagPath"] + 0.01, 0, 0.12)'),
        ('put(S, buzz(0.42, 88), DE["x"], 0, 0.36)\nput(S, thud(0.6, 95, 40, 8), DE["x"], 0, 0.36)', 'put(S, buzz(0.42, 88), DE["x"], 0, 0.2)\nput(S, thud(0.6, 95, 40, 8), DE["x"], 0, 0.18)'),
        ('put(S, thud(1.1, 78, 32, 3.6), DE["his"], 0.3, 0.5)', 'put(S, thud(1.0, 78, 32, 4.5), DE["his"], 0.3, 0.3)'),
        ('put(S, buzz(0.4, 72), DE["his"] + 0.01, 0.3, 0.26)', 'put(S, buzz(0.35, 72), DE["his"] + 0.01, 0.3, 0.14)'),
        ('put(S, thud(0.9, 96, 40, 5), DE["yours"], 0, 0.4)', 'put(S, thud(0.9, 96, 40, 5), DE["yours"], 0, 0.26)'),
        ('put(S, thud(1.4, 78, 32, 3.4), CUT["F"] + 0.05, 0, 0.42)', 'put(S, thud(1.2, 78, 32, 4.2), CUT["F"] + 0.02, 0, 0.3)'),
        ("[0, 0.035, 0.045, 0.2, 0.15, 0.1, 0])", "[0, 0.03, 0.04, 0.13, 0.1, 0.07, 0])"),
        ('put(S, thud(1.9, 70, 28, 2.5), tl, 0, 0.85)', 'put(S, thud(1.5, 70, 28, 5.0), tl, 0, 0.6)'),
        ('put(S, pitch(GLOVE, 0.66), tl - 0.01, 0, 0.65)', 'put(S, pitch(GLOVE, 0.66), tl - 0.01, 0, 0.5)'),
        ('put(S, buzz(0.5, 74), tl + 0.02, 0, 0.26)', 'put(S, buzz(0.4, 74), tl + 0.02, 0, 0.14)'),
        ('put(S, buzz(0.42, 88), DG["x"], 0, 0.34)\nput(S, thud(0.6, 95, 40, 8), DG["x"], 0, 0.34)', 'put(S, buzz(0.42, 88), DG["x"], 0, 0.22)\nput(S, thud(0.6, 95, 40, 8), DG["x"], 0, 0.2)'),
        # the deep body under blows that are meant: a little shorter, so it does not sit on the next word
        ("        put(S, body(), p[\"t\"], 0, min(0.85, 0.32 + (m - 0.12) * 4.2))", "        put(S, body(0.8), p[\"t\"], 0, min(0.6, 0.26 + (m - 0.12) * 2.2))"),
    ],
)
print("patched")
