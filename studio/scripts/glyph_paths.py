"""Dump glyph outlines as SVG path data for 3D extrusion (SVGLoader + ExtrudeGeometry).

usage: python glyph_paths.py <font.ttf> <text> <out.json>
Writes {"glyphs":[{"ch","d","adv"}], "upm", "ascender"} in font units, y up.
"""
import json
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

font_path, text, out = sys.argv[1], sys.argv[2], sys.argv[3]
f = TTFont(font_path)
cmap = f.getBestCmap()
gs = f.getGlyphSet()
hmtx = f["hmtx"]
res = []
for ch in text:
    name = cmap[ord(ch)]
    pen = SVGPathPen(gs)
    gs[name].draw(pen)
    res.append({"ch": ch, "d": pen.getCommands(), "adv": hmtx[name][0]})
json.dump({"glyphs": res, "upm": f["head"].unitsPerEm, "ascender": f["hhea"].ascent}, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print(out, [(g["ch"], g["adv"], len(g["d"])) for g in res])
