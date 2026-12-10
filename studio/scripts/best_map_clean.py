"""The city of ladders must be nobody's city in particular: streets only, no lettering.
public/reel-five/map.jpg carries five baked-in labels (a neighbourhood name in two scripts and
four street names). This paints each one out and redraws the streets that ran under it.
Reads reel-five/map.jpg (left untouched: other reels use it), writes reel-best/map.jpg.
usage: python best_map_clean.py [preview dir]"""
from PIL import Image, ImageDraw, ImageFilter
import os, sys

d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
im = Image.open(os.path.join(d, "reel-five", "map.jpg")).convert("RGB")
BG = (43, 43, 43)
patch = im.copy()
dr = ImageDraw.Draw(patch)
mask = Image.new("L", im.size, 0)
dm = ImageDraw.Draw(mask)


def band(pts, w):
    """the area a label covers: a thick line along its baseline"""
    dm.line(pts, fill=255, width=w, joint="curve")
    r = w // 2
    for x, y in (pts[0], pts[-1]):
        dm.ellipse((x - r, y - r, x + r, y + r), fill=255)
    dr.line(pts, fill=BG, width=w + 8, joint="curve")
    for x, y in (pts[0], pts[-1]):
        dr.ellipse((x - r - 4, y - r - 4, x + r + 4, y + r + 4), fill=BG)


streets = []


def street(pts, w=7, k=1.0):
    streets.append((pts, w, k))


def avenue(pts, w=32):
    streets.append((pts, w, -1))


# --- «Aydoun / إيدون» -------------------------------------------------------
band([(150, 846), (332, 846)], 62)
band([(182, 926), (300, 926)], 76)
avenue([(243, 740), (240, 880), (246, 960), (252, 1020)])
street([(60, 903), (160, 886), (240, 878), (343, 869), (420, 858)], 9)
street([(165, 770), (165, 1000)], 6, 0.8)
street([(342, 800), (342, 1000)], 6, 0.9)
# --- «Al-Mulki St» ----------------------------------------------------------
band([(912, -6), (958, 80), (1002, 162)], 50)
street([(897, -30), (958, 84), (1023, 192)], 9)
street([(978, 74), (1100, 13)], 7, 0.85)
street([(880, 106), (925, 88), (950, 84)], 6, 0.6)
# --- «Pr…» ------------------------------------------------------------------
band([(168, 10), (236, 10)], 62)
street([(230, -10), (231, 62)], 7, 0.85)
street([(157, 68), (182, 36), (196, -10)], 6, 1.0)
# --- «Al-Abbasi St.» --------------------------------------------------------
band([(56, 1392), (100, 1500), (146, 1606)], 54)
street([(20, 1322), (60, 1378), (100, 1486), (143, 1603), (190, 1686)], 9)
street([(17, 1418), (50, 1408), (130, 1392), (220, 1375)], 6, 0.75)
street([(120, 1520), (200, 1500), (287, 1477)], 6, 0.75)
# --- «…Shaeb St.» -----------------------------------------------------------
band([(40, 1688), (160, 1654), (282, 1616)], 54)
street([(20, 1700), (160, 1652), (300, 1604)], 9)

for pts, w, k in streets:
    if k < 0:  # the wide avenue: white kerbs, grey bed
        dr.line(pts, fill=(236,) * 3, width=w, joint="curve")
        dr.line(pts, fill=(150,) * 3, width=w - 8, joint="curve")
    else:
        dr.line(pts, fill=(int(190 * k) + 40,) * 3, width=w, joint="curve")
for pts, w, k in streets:
    if k >= 0 and w >= 9:
        dr.line(pts, fill=(182,) * 3, width=3, joint="curve")
patch = patch.filter(ImageFilter.GaussianBlur(0.8))
mask = mask.filter(ImageFilter.GaussianBlur(3))
out = Image.composite(patch, im, mask)
os.makedirs(os.path.join(d, "reel-best"), exist_ok=True)
out.save(os.path.join(d, "reel-best", "map.jpg"), quality=95)
if len(sys.argv) > 1:
    R = {"ayd": (60, 760, 420, 1000), "mulki": (840, 0, 1100, 240), "pr": (60, 0, 330, 110), "abb": (0, 1340, 340, 1680)}
    for k, b in R.items():
        c = out.crop(b)
        c.resize((c.width * 3, c.height * 3), Image.LANCZOS).save(os.path.join(sys.argv[1], k + "_new.png"))
    out.save(os.path.join(sys.argv[1], "full.jpg"), quality=90)
