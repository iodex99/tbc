# Crop to 3:2 and bake an indigo duotone. usage: duotone.py photos.json fullDir outDir [key...]
import json, os, sys
from PIL import Image, ImageOps, ImageFilter
reg, full, out, *only = sys.argv[1:]
keys = only or list(json.load(open(reg, encoding='utf-8')))
stops = [(0, (3, 4, 14)), (70, (17, 24, 104)), (135, (44, 60, 190)), (195, (146, 157, 232)), (255, (238, 240, 255))]
def lut():
    ch = [[], [], []]
    for v in range(256):
        for (a, ca), (b, cb) in zip(stops, stops[1:]):
            if a <= v <= b:
                t = (v - a) / (b - a)
                for i in range(3): ch[i].append(round(ca[i] + (cb[i] - ca[i]) * t))
                break
    return ch[0] + ch[1] + ch[2]
L = lut()
for k in keys:
    im = ImageOps.exif_transpose(Image.open(os.path.join(full, k + '.img'))).convert('RGB')
    w, h = im.size
    if w / h > 1.5: nw = round(h * 1.5); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = round(w / 1.5); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    g = ImageOps.autocontrast(im.convert('L'), cutoff=(1, 1))
    mean = sum(i * n for i, n in enumerate(g.histogram())) / (g.width * g.height)
    gamma = 1.0 if mean < 105 else min(1.75, mean / 100)          # pull bright pictures down so the set matches
    g = g.point([round(255 * (i / 255) ** gamma) for i in range(256)])
    for W in (480, 960):
        r = g.resize((W, W * 2 // 3), Image.LANCZOS)
        r = Image.merge('RGB', (r, r, r)).point(L)
        r.save(os.path.join(out, f'{k}-{W}.webp'), 'WEBP', quality=78, method=6)
        r.save(os.path.join(out, f'{k}-{W}.jpg'), 'JPEG', quality=82, optimize=True, progressive=True)
print(len(keys), 'done')
