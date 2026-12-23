"""Draw the brand mark and every file made from it. Run: python build/tools/make-logo.py (needs Pillow).

The mark is a solid B. Three threads enter on the left and become one line, which leaves through the waist of the
letter. All measurements are the constants below; everything else is worked out from them:
  build/lib/mark.json                     the shapes used by the pages and by build/og.mjs
  src/assets/img/logo.svg, logo-white.svg the mark alone, for light and for dark backgrounds
  src/static/favicon.svg, favicon.ico     the small version, with a single thread: three would blur at 16 px
  src/assets/img/icon-*.png, apple-touch-icon.png"""
import json
import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
WIDTH, HEIGHT = 65, 88
UPPER = (36, 21.5, 21.5)          # the two bowls: centre x, centre y, radius
LOWER = (39, 62, 26)
EXIT = 38.2                       # where the line leaves, level with the waist
THREADS, GAP = (50, 63, 76), 4.4  # heights of the threads at the left edge, and their thickness
SMALL_THREADS, SMALL_GAP = (68,), 7.2
INK, INDIGO, WHITE, LAVENDER = '#040404', '#202cad', '#ffffff', '#b4baf0'
STOPS = [(0.0, (85, 102, 216)), (0.5, (32, 44, 173)), (1.0, (10, 14, 60))]   # icon background, corner to corner


class Thread:
    """The centre line of a thread: a curve from the left edge that settles into a level line at x = 56."""
    def __init__(self, y):
        self.p = [(-12, y), (6 + (y - EXIT) * .32, y), (16 + (y - EXIT) * .16, EXIT), (56, EXIT)]

    def at(self, t):
        if t > 1: return (56 + (t - 1) * 40, EXIT), (40, 0), 0
        a, b, c, d = self.p; u = 1 - t
        pt = tuple(u**3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t**3 * d[i] for i in (0, 1))
        v = tuple(3 * (u * u * (b[i] - a[i]) + 2 * u * t * (c[i] - b[i]) + t * t * (d[i] - c[i])) for i in (0, 1))
        w = tuple(6 * (u * (c[i] - 2 * b[i] + a[i]) + t * (d[i] - 2 * c[i] + b[i])) for i in (0, 1))
        return pt, v, (v[0] * w[1] - v[1] * w[0]) / (math.hypot(*v) ** 3)

    def side(self, t, off):
        """The edge of the thread, `off` below its centre line (negative: above), and its direction there."""
        (x, y), v, k = self.at(t); n = math.hypot(*v); s = 1 - off * k
        return (x - v[1] / n * off, y + v[0] / n * off), (v[0] * s, v[1] * s)


def solve(f, lo, hi):
    """The first place between lo and hi where f changes sign, to well under a thousandth of a unit."""
    n = 400; a = lo; fa = f(a)
    for i in range(1, n + 1):
        b = lo + (hi - lo) * i / n; fb = f(b)
        if fa * fb <= 0:
            for _ in range(50):
                m = (a + b) / 2
                if fa * f(m) <= 0: b = m
                else: a, fa = m, f(m)
            return (a + b) / 2
        a, fa = b, fb
    raise ValueError('edges do not meet')


def edge(thread, off, t0, t1):
    """The edge from t0 to t1 as cubic curves (exact at every joint, in place and direction)."""
    joints = [t0] + sorted((t for t in (.35, .5, .65, .8, 1) if min(t0, t1) + .02 < t < max(t0, t1) - .02), reverse=t1 < t0) + [t1]
    out = []
    for a, b in zip(joints, joints[1:]):
        (p, dp), (q, dq), h = thread.side(a, off), thread.side(b, off), (b - a) / 3
        out.append(('C', (p[0] + dp[0] * h, p[1] + dp[1] * h), (q[0] - dq[0] * h, q[1] - dq[1] * h), q))
    return out


def build(threads, gap):
    ts, g = [Thread(y) for y in threads], gap / 2
    left = lambda t, off: solve(lambda u: t.side(u, off)[0][0], 0, 1)
    meet = lambda t, off, c: solve(lambda u: math.hypot(t.side(u, off)[0][0] - c[0], t.side(u, off)[0][1] - c[1]) - c[2] if t.side(u, off)[0][0] > c[0] else -1, .5, 1.6)
    first, last = ts[0], ts[-1]
    a, b = left(first, -g), meet(first, -g, UPPER)
    top = [('M', (0, 0)), ('L', (UPPER[0], 0)), ('A', UPPER, first.side(b, -g)[0]), *edge(first, -g, b, a), ('Z',)]
    a, b = left(last, g), meet(last, g, LOWER)
    base = [('M', last.side(a, g)[0]), *edge(last, g, a, b), ('A', LOWER, (LOWER[0], HEIGHT)), ('L', (0, HEIGHT)), ('Z',)]
    strands = []
    for up, down in zip(ts, ts[1:]):
        def level(t, off, x): return solve(lambda u: t.side(u, off)[0][0] - x, 0, 1.2)
        tip = solve(lambda x: up.side(level(up, g, x), g)[0][1] - down.side(level(down, -g, x), -g)[0][1], 5, 50)
        u0, u1, d0, d1 = left(up, g), level(up, g, tip), left(down, -g), level(down, -g, tip)
        strands.append([('M', up.side(u0, g)[0]), *edge(up, g, u0, u1), *edge(down, -g, d1, d0), ('Z',)])
    return top, strands, base


num = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.').replace('-0.', '-.') if abs(v) >= .005 else '0'
pair = lambda p: f'{num(p[0])} {num(p[1])}'


def path(shape):
    o = ''
    for c, *a in shape:
        if c == 'Z': o += 'Z'
        elif c == 'A': o += f'A{num(a[0][2])} {num(a[0][2])} 0 0 1 {pair(a[1])}'
        else: o += c + ' '.join(pair(p) for p in a)
    return o


def points(shape):
    o = []
    for c, *a in shape:
        if c in 'ML': o.append(a[0])
        elif c == 'C':
            p = o[-1]
            for i in range(1, 25):
                t = i / 24; u = 1 - t
                o.append(tuple(u**3 * p[k] + 3 * u * u * t * a[0][k] + 3 * u * t * t * a[1][k] + t**3 * a[2][k] for k in (0, 1)))
        elif c == 'A':
            (cx, cy, r), end = a; p = o[-1]
            s, e = math.atan2(p[1] - cy, p[0] - cx), math.atan2(end[1] - cy, end[0] - cx)
            o += [(cx + r * math.cos(s + (e - s) * i / 60), cy + r * math.sin(s + (e - s) * i / 60)) for i in range(1, 61)]
    return o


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


def icon(size, shapes, radius=.23, height=.6):
    n = size * 4  # supersample
    mask = Image.new('L', (n, n), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, n - 1, n - 1], radius=int(n * radius), fill=255)
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); im.paste(gradient(n), (0, 0), mask)
    s = n * height / HEIGHT; ox, oy = (n - WIDTH * s) / 2, (n - HEIGHT * s) / 2; d = ImageDraw.Draw(im)
    top, strands, base = shapes
    for shape, fill in [(top, WHITE), *((k, WHITE) for k in strands), (base, LAVENDER)]:
        d.polygon([(ox + x * s, oy + y * s) for x, y in points(shape)], fill=fill)
    return im.resize((size, size), Image.LANCZOS)


full, small = build(THREADS, GAP), build(SMALL_THREADS, SMALL_GAP)
box = f'0 0 {WIDTH} {HEIGHT}'
data = {'box': box, 'top': path(full[0]), 'strands': [path(s) for s in full[1]], 'base': path(full[2])}


def write(name, text):
    with open(os.path.join(ROOT, *name.split('/')), 'w', encoding='utf-8', newline='\n') as f: f.write(text)


write('build/lib/mark.json', json.dumps(data, indent=1) + '\n')
for name, ink, core in (('logo', INK, INDIGO), ('logo-white', WHITE, LAVENDER)):
    write(f'src/assets/img/{name}.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-label="The Bassein Consultancy"><path fill="{ink}" d="{data["top"]}{"".join(data["strands"])}"/><path fill="{core}" d="{data["base"]}"/></svg>\n')
stops = ''.join(f'<stop offset="{num(o)}" stop-color="#{r:02x}{g:02x}{b:02x}"/>' for o, (r, g, b) in STOPS)
k = 64 * .68 / HEIGHT
write('src/static/favicon.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">{stops}</linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#g)"/><g transform="translate({num((64 - WIDTH * k) / 2)} {num((64 - HEIGHT * k) / 2)}) scale({k:.4f})"><path fill="{WHITE}" d="{path(small[0])}"/><path fill="{LAVENDER}" d="{path(small[2])}"/></g></svg>\n')

img = os.path.join(ROOT, 'src', 'assets', 'img')
icon(192, full).save(os.path.join(img, 'icon-192.png'))
icon(512, full).save(os.path.join(img, 'icon-512.png'))
icon(512, full, radius=0, height=.46).save(os.path.join(img, 'icon-maskable-512.png'))
icon(180, full, radius=0).convert('RGB').save(os.path.join(img, 'apple-touch-icon.png'))
icon(64, small, height=.72).save(os.path.join(ROOT, 'src', 'static', 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
print('logo and icons written')
