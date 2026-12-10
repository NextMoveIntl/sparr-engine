"""One-off: assemble press_sfx.py from light_sfx.py's synth helpers + _press_events.txt."""
import os

d = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(d, "light_sfx.py"), encoding="utf-8").read()
a = s.index("import json, sys, os")
b = s.index("S = np.zeros((N, 2))")
helpers = s[a:b]
drop = 'D0, D2, D3, D5, D6, D7, D9 = (cues[k] for k in ("D0", "D2", "D3", "D5", "D6", "D7", "D9"))\n'
assert drop in helpers
helpers = helpers.replace(drop, 'DA, DC, DD, DE, DF, DG, DH, DJ = (cues[k] for k in ("DA", "DC", "DD", "DE", "DF", "DG", "DH", "DJ"))\n')
helpers = helpers.replace("rng = np.random.default_rng(2111)", "rng = np.random.default_rng(2211)")
head = '''"""SparrPressReel sound. NO MUSIC. Real recordings where a thing really makes a sound (gloves,
punch air, whooshes, the UI tap; Mixkit free licence), synthesis for the rest: the ropes giving,
the round bell, the toll each of his steps costs, the house in Las Vegas when the hook lands.

Outputs, 48 kHz stereo float:
  sfx.wav    every hit on the frame it lands
usage: python press_sfx.py <cues.json> <samples dir> <out dir>
"""
'''
events = open(os.path.join(d, "_press_events.txt"), encoding="utf-8").read()
open(os.path.join(d, "press_sfx.py"), "w", encoding="utf-8").write(head + helpers.rstrip() + "\n" + events)
print("press_sfx.py written")
