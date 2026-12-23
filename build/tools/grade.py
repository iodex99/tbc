"""Crop the stock photographs to 3:2 and give them one natural grade. Needs Pillow.

usage: python build/tools/grade.py content/photos.json <folder with <key>.img originals> src/assets/img/photos [key ...]

Real colour, not a tint: a colour cast is partly neutralised, very loud colours are calmed, contrast gets a soft
curve. "calm": true in content/photos.json asks for a softer version (busy pictures behind text). Writes 480 and 960 px, plus the "large" width where content/photos.json asks for one."""
import json
import os
import sys
from PIL import Image, ImageChops, ImageEnhance, ImageFilter, ImageOps, ImageStat

reg_path, full, out, *only = sys.argv[1:]
reg = json.load(open(reg_path, encoding='utf-8'))


def grade(im, calm=False):
    lum = ImageStat.Stat(im.convert('L')).mean[0]
    means = ImageStat.Stat(im).mean                              # grey-world correction, one third of the way
    gains = [1 + (0 if calm else 0.33) * (min(1.35, max(0.74, lum / max(m, 1))) - 1) for m in means]
    im = Image.merge('RGB', [c.point([min(255, round(v * g)) for v in range(256)]) for c, g in zip(im.split(), gains)])
    lo, hi = im.convert('L').histogram(), None
    total, acc = sum(lo), 0
    for i, n in enumerate(lo):
        acc += n
        if acc > total * 0.004: break
    black = min(i, 26)
    acc = 0
    for j in range(255, -1, -1):
        acc += lo[j]
        if acc > total * 0.004: break
    white = max(j, 222)
    def curve(v):
        x = min(1, max(0, (v - black) / (white - black)))
        s = x * x * (3 - 2 * x)
        return round(255 * (x + (s - x) * (0 if calm else 0.28)))
    im = im.point([curve(v) for v in range(256)] * 3)
    sat = ImageStat.Stat(im.convert('HSV').split()[1]).mean[0]
    return ImageEnhance.Color(im).enhance(0.62 if calm else 0.84 if sat > 125 else 0.92)


for key in only or list(reg):
    im = ImageOps.exif_transpose(Image.open(os.path.join(full, key + '.img'))).convert('RGB')
    im = grade(ImageOps.fit(im, (min(im.width, round(im.height * 1.5)), min(im.height, round(im.width / 1.5))), Image.LANCZOS), reg[key].get('calm'))
    for w in [480, 960] + ([reg[key]['large']] if reg[key].get('large') else []):
        r = im.resize((w, w * 2 // 3), Image.LANCZOS)
        if w > im.width:                                          # enlarged: sharpen edges, then hide it in fine grain
            r = r.filter(ImageFilter.UnsharpMask(1.4, 45, 2))
            grain = Image.effect_noise(r.size, 4).convert('RGB')
            r = ImageChops.add(r, grain, 1, -128)
        big = w > 960
        r.save(os.path.join(out, f'{key}-{w}.webp'), 'WEBP', quality=62 if big else 80, method=6)
        r.save(os.path.join(out, f'{key}-{w}.jpg'), 'JPEG', quality=70 if big else 83, optimize=True, progressive=True)
