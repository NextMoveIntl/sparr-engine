"""Contact sheet of proof stills at feed size. usage: python read_sheet.py <dir> <out.jpg> [cols] [width]"""
import sys, glob, os
from PIL import Image, ImageDraw

d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
w = int(sys.argv[4]) if len(sys.argv) > 4 else 405
files = sorted(glob.glob(os.path.join(d, "*.png")))
h = round(w * 1920 / 1080)
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w, rows * h), "#333")
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS)
    ImageDraw.Draw(im).text((8, 6), os.path.basename(f)[-8:-4], fill="#ff0")
    sheet.paste(im, ((i % cols) * w, (i // cols) * h))
sheet.save(out, quality=88)
print(len(files), "stills ->", out)
