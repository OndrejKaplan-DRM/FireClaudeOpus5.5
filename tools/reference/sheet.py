# Kontaktní arch z kandidátů: python3 -I sheet.py <dir> <out.jpg> <cat1,cat2,...> [thumbW]
import sys, os, json
from PIL import Image, ImageDraw
d, out, cats = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
tw = int(sys.argv[4]) if len(sys.argv) > 4 else 300
th = int(tw * 0.72)
rows = []
for c in cats:
    fs = sorted(f for f in os.listdir(d) if f.startswith(c + '_') and f.endswith('.jpg'))
    if fs: rows.append((c, fs))
n = max(len(r[1]) for r in rows)
W, H = n * tw, len(rows) * (th + 14)
sh = Image.new('RGB', (W, H), (20, 20, 20)); dr = ImageDraw.Draw(sh)
for j, (c, fs) in enumerate(rows):
    for i, f in enumerate(fs):
        try:
            im = Image.open(os.path.join(d, f)).convert('RGB'); im.thumbnail((tw, th))
            sh.paste(im, (i * tw + (tw - im.width) // 2, j * (th + 14) + 14))
            dr.text((i * tw + 3, j * (th + 14) + 1), f[:-4], fill=(255, 255, 120))
        except Exception as e: dr.text((i * tw + 3, j * (th + 14) + 20), 'ERR', fill=(255, 0, 0))
sh.save(out, quality=82); print(out, sh.size)
