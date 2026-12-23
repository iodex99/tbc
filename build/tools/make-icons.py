"""Generate raster icons from the brand mark geometry. Run: python build/tools/make-icons.py (needs Pillow).

The mark is a wall and two arches that read as a B; the same shapes are in build/lib/icons.mjs (MARK)."""
import os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
WHITE, CORE = (255, 255, 255, 255), (180, 186, 240, 255)
STOPS = [(0.0, (85, 102, 216)), (0.5, (32, 44, 173)), (1.0, (10, 14, 60))]   # background, corner to corner


def dee(layer, ox, oy, s, x, y, h, flat, fill):
    """A flat-backed shape with a half-round end: x, y, height and flat run in mark units (57 x 100)."""
    r = h / 2
    d = ImageDraw.Draw(layer)
    X, Y = lambda v: ox + v * s, lambda v: oy + v * s
    d.rectangle([X(x), Y(y), X(x + flat), Y(y + h) - 1], fill=fill)
    d.pieslice([X(x + flat - r), Y(y), X(x + flat + r), Y(y + h) - 1], -90, 90, fill=fill)


def mark(n, height, ox, oy):
    s = height / 100
    layer = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    ImageDraw.Draw(layer).rectangle([ox, oy, ox + 12 * s, oy + 100 * s - 1], fill=WHITE)
    for y, h, flat in ((0, 46, 8), (48, 52, 14)):
        dee(layer, ox, oy, s, 17, y, h, flat, WHITE)
        dee(layer, ox, oy, s, 17, y + 9, h - 18, flat, (0, 0, 0, 0))
        dee(layer, ox, oy, s, 17, y + 14, h - 28, flat, CORE)
    return layer


def gradient(n):
    small = Image.new('RGB', (64, 64))
    for y in range(64):
        for x in range(64):
            t = (x + y) / 126
            for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
                if a <= t <= b:
                    u = (t - a) / (b - a)
                    small.putpixel((x, y), tuple(round(p + (q - p) * u) for p, q in zip(ca, cb)))
                    break
    return small.resize((n, n), Image.BICUBIC).convert('RGBA')


def icon(size, radius=0.23, height=0.62):
    n = size * 4  # supersample
    mask = Image.new('L', (n, n), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, n - 1, n - 1], radius=int(n * radius), fill=255)
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    im.paste(gradient(n), (0, 0), mask)
    h = n * height
    im.alpha_composite(mark(n, h, (n - 0.57 * h) / 2, (n - h) / 2))
    return im.resize((size, size), Image.LANCZOS)


img = os.path.join(ROOT, 'src', 'assets', 'img')
static = os.path.join(ROOT, 'src', 'static')
os.makedirs(img, exist_ok=True); os.makedirs(static, exist_ok=True)
icon(192).save(os.path.join(img, 'icon-192.png'))
icon(512).save(os.path.join(img, 'icon-512.png'))
icon(512, radius=0, height=0.48).save(os.path.join(img, 'icon-maskable-512.png'))
icon(180, radius=0).convert('RGB').save(os.path.join(img, 'apple-touch-icon.png'))
icon(64, height=0.72).save(os.path.join(static, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
print('icons written')
