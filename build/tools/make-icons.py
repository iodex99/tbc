"""Generate raster icons from the brand mark geometry. Run: python build/tools/make-icons.py (needs Pillow)."""
import os, sys
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
INK, RED, WHITE = (15, 26, 30, 255), (239, 51, 75, 255), (255, 255, 255, 255)

def mark(draw, x, y, s, top):
    # top "D": 16 flat + r25 ; bottom "D": 30 flat + r28 ; viewBox 58 x 112
    draw.rectangle([x, y, x + 16 * s, y + 50 * s], fill=top)
    draw.ellipse([x + (16 - 25) * s, y, x + (16 + 25) * s, y + 50 * s], fill=top)
    draw.rectangle([x, y + 56 * s, x + 30 * s, y + 112 * s], fill=RED)
    draw.ellipse([x + (30 - 28) * s, y + 56 * s, x + (30 + 28) * s, y + 112 * s], fill=RED)

def icon(size, radius_ratio=0.22, pad_ratio=0.19, bg=INK):
    S = 4  # supersample
    n = size * S
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, n - 1, n - 1], radius=int(n * radius_ratio), fill=bg)
    h = n * (1 - 2 * pad_ratio)
    s = h / 112
    # clip the left overhang of the ellipses: draw the mark on its own layer and crop
    layer = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    x = (n - 58 * s) / 2 + 2 * s
    y = n * pad_ratio
    mark(ld, x, y, s, WHITE)
    ld.rectangle([0, 0, x - 1, n], fill=(0, 0, 0, 0))
    im.alpha_composite(layer)
    return im.resize((size, size), Image.LANCZOS)

img = os.path.join(ROOT, 'src', 'assets', 'img')
static = os.path.join(ROOT, 'src', 'static')
os.makedirs(img, exist_ok=True); os.makedirs(static, exist_ok=True)
icon(192).save(os.path.join(img, 'icon-192.png'))
icon(512).save(os.path.join(img, 'icon-512.png'))
icon(512, radius_ratio=0, pad_ratio=0.27).save(os.path.join(img, 'icon-maskable-512.png'))
icon(180, radius_ratio=0).save(os.path.join(img, 'apple-touch-icon.png'))
icon(64).save(os.path.join(static, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
print('icons written')
