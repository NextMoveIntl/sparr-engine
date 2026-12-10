"""The dark map (public/reel-five/map.jpg) carried a baked-in disc where a location dot had been
painted out: a lighter circle with three hard white bars in it. This repaints that disc as plain
streets. Reads map_orig.jpg, writes map.jpg."""
from PIL import Image, ImageDraw, ImageFilter
import os
d = os.path.join(os.path.dirname(__file__), "..", "public", "reel-five")
im = Image.open(os.path.join(d, "map_orig.jpg")).convert("RGB")
patch = im.copy()
dr = ImageDraw.Draw(patch)
cx, cy, r = 750, 573, 132
dr.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(43, 43, 43))
roads = [
    ([(612, 522), (700, 540), (790, 546), (880, 539)], 1.0),   # the cross street
    ([(794, 436), (796, 546), (806, 620), (818, 692)], 1.0),   # the long one, north-south
    ([(736, 544), (736, 620), (733, 702)], 1.0),               # its neighbour
    ([(679, 438), (712, 541)], 1.0),                           # the diagonal from the north-west
    ([(622, 593), (735, 597)], 0.6),                           # side streets
    ([(640, 662), (733, 668)], 0.45),
    ([(806, 620), (874, 622)], 0.45),
]
for pts, k in roads:
    dr.line(pts, fill=(int(232 * k) + 8,) * 3, width=13 if k == 1.0 else 6, joint="curve")
for pts, k in roads:
    if k == 1.0:
        dr.line(pts, fill=(196,) * 3, width=5, joint="curve")
patch = patch.filter(ImageFilter.GaussianBlur(0.9))
mask = Image.new("L", im.size, 0)
ImageDraw.Draw(mask).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(5))
out = Image.composite(patch, im, mask)
out.save(os.path.join(d, "map.jpg"), quality=95)
out.crop((520, 340, 980, 800)).resize((920, 920), Image.LANCZOS).save(os.environ.get("PREVIEW", "preview.png"))
