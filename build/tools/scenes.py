"""Render the site's pictures: one small 3D still life per service, article, page, client group and sector.

    python -m venv <somewhere> && <somewhere>/Scripts/python -m pip install bpy pillow
    <somewhere>/Scripts/python build/tools/scenes.py [--draft] [--missing] [--out DIR] [key ...]

Writes src/assets/img/scenes/<key>-{480,960}.{webp,jpg} (plus a larger one where a scene asks for it) and content/scenes.json.
--draft renders small and noisy PNGs into DIR and touches nothing else. --missing skips pictures that already exist.
A full set takes about 40 minutes on a laptop that is plugged in, and about three times that on battery.
Shapes, materials and lights are in studio.py. Subjects are objects, never people, and carry no figures or names."""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, HERE)
from studio import *  # noqa: E402,F403

SCENES = {}


def scene(key, alt, mood, **opts):
    def add(fn):
        SCENES[key] = (fn, alt, mood, opts)
        return fn
    return add


def coin(x, y, z, mat, r=0.42, h=0.1):
    return [cyl(r, h, mat, (x, y, z + h / 2), r=0.02), ring(r * 0.8, 0.012, mat, (x, y, z + h))]


# ---------- services ----------
@scene('direct-taxation', 'A percent sign made of porcelain, chrome and lavender lacquer', 'indigo', turn=-16)
def _():
    slab(rrect(0.34, 2.7, 0.17), 0.42, porcelain(), (0, 0, 1.35), (0, 32, 0), r=0.1)
    ring(0.42, 0.17, chrome(), (-0.78, 0, 1.95), (90, 0, 0))
    ring(0.42, 0.17, lavender(), (0.78, 0, 0.62), (90, 0, 0))
    ball(0.16, coral(), (-0.78, 0, 1.95))


@scene('gst-indirect-taxes', 'A glass box with a smaller coral cube glowing inside it, among solid boxes', 'lavender', turn=28)
def _():
    box((1.3, 1.3, 1.3), glass(), (0, 0, 0.65), r=0.12)
    box((0.5, 0.5, 0.5), glow(CORAL, 1.6), (0, 0, 0.62), (0, 0, 20), r=0.07)
    box((0.9, 0.9, 0.9), indigo(), (-1.12, 0.35, 0.45), (0, 0, -14), r=0.09)
    box((0.72, 0.72, 0.72), porcelain(), (0.05, 0.05, 1.67), (0, 0, 24), r=0.08)
    box((0.6, 0.6, 0.6), chrome(), (0.98, -0.62, 0.3), (0, 0, 10), r=0.07)


@scene('corporate-roc-compliance', 'An official stamp beside the round seal it has just printed', 'pearl', turn=-14)
def _():
    turned([(0, 0), (0.62, 0), (0.64, 0.03), (0.64, 0.16), (0.58, 0.22), (0.3, 0.3), (0.17, 0.46), (0.14, 0.72), (0.19, 0.95), (0.33, 1.12), (0.4, 1.34), (0.33, 1.56), (0.17, 1.68), (0, 1.71)], indigo(), (-0.42, 0.3, 0.05), smooth=50)
    cyl(0.66, 0.06, chrome(), (-0.42, 0.3, 0.03))
    box((2.9, 2.1, 0.05), porcelain(), (0.2, 0, -0.03), r=0.02)
    for r, t in ((0.5, 0.024), (0.4, 0.012)): ring(r, t, matte(CORAL), (1.0, -0.42, 0.0))
    for i in range(8):
        a = i * math.pi / 4
        ball(0.035, matte(CORAL), (1.0 + 0.24 * math.cos(a), -0.42 + 0.24 * math.sin(a), 0), (1, 1, 0.4))


@scene('accounting-mis-virtual-cfo', 'Rising columns in white, lavender and indigo with a line threaded over their tops', 'night', turn=-20)
def _():
    hs, ms = [0.6, 1.0, 0.82, 1.45, 1.95], [porcelain(), iris(), indigo(), lavender(), porcelain()]
    for i, (h, m) in enumerate(zip(hs, ms)): box((0.42, 0.42, h), m, (i * 0.56 - 1.12, 0, h / 2), r=0.08)
    pts = [(i * 0.56 - 1.12, 0, h + 0.24) for i, h in enumerate(hs)]
    tube(pts, 0.028, porcelain())
    for p in pts[:-1]: ball(0.07, porcelain(), p)
    ball(0.12, glow(CORAL, 3), pts[-1])


@scene('advisory-transactions', 'Two interlocking rings, one chrome and one glass', 'dusk', turn=-10)
def _():
    ring(0.82, 0.2, chrome(), (-0.52, 0, 1.02), (90, 0, 24))
    ring(0.82, 0.2, glass('#e8ebff'), (0.52, 0, 1.02), (72, 0, -34))
    ball(0.17, coral(), (1.52, -0.7, 0.17))


@scene('fema-international-nri', 'A glass globe wrapped in fine rings with a small coral sphere in orbit', 'night', turn=-8)
def _():
    ball(0.86, glass('#dfe4ff', film=520), (0, 0, 1.2))
    ball(0.4, indigo(), (0, 0, 1.2))
    for a in (0, 45, 90, 135): ring(0.875, 0.011, chrome(), (0, 0, 1.2), (90, 0, a))
    for z in (-0.42, 0, 0.42): ring(math.sqrt(0.875 ** 2 - z * z), 0.011, chrome(), (0, 0, 1.2 + z))
    ring(1.36, 0.02, porcelain(), (0, 0, 1.2), (24, 18, 0))
    p = Euler((math.radians(24), math.radians(18), 0)).to_matrix() @ Vector((1.36 * math.cos(-0.75), 1.36 * math.sin(-0.75), 0))
    ball(0.13, glow(CORAL, 2.5), (p.x, p.y, p.z + 1.2))


@scene('risk-forensic-governance', 'A magnifying glass over rows of identical spheres, one of them coral', 'indigo', turn=0, height=4.6)
def _():
    for x in range(-3, 4):
        for y in range(-2, 3): ball(0.17, coral() if (x, y) == (0, 0) else porcelain(), (x * 0.46, y * 0.46, 0.17))
    # the lens stands nearer the camera, so the coral sphere is what is seen through it
    cyl(0.6, 0.03, glass('#ffffff', film=0), (0, -1.0, 0.86), (52, 0, 0), r=0.01)
    ring(0.64, 0.06, chrome(), (0, -1.0, 0.86), (52, 0, 0))
    tube([(0.44, -1.32, 0.45), (0.95, -1.75, 0.09)], 0.085, coral(), soft=False)


# ---------- articles ----------
@scene('income-tax-act-2025-what-changes', 'A slim new book standing against a pile of thick old ones', 'pearl', turn=22)
def _():
    def book(w, d, h, cover, loc, rot):
        parts = [box((w, d, 0.05), cover, (0, 0, 0.025), r=0.02), box((w, d, 0.05), cover, (0, 0, h - 0.025), r=0.02), box((0.06, d, h), cover, (-w / 2 + 0.03, 0, h / 2), r=0.025), box((w - 0.12, d - 0.1, h - 0.1), matte('#f3f1ec'), (0.01, 0, h / 2), r=0.01)]
        return group(parts, loc, rot)
    book(1.7, 1.2, 0.36, ink(), (-0.3, 0.1, 0), (0, 0, 6))
    book(1.6, 1.15, 0.42, lacquer('#373d81', 0.4), (-0.34, 0.12, 0.36), (0, 0, -7))
    book(1.5, 1.1, 0.32, lavender(), (-0.28, 0.1, 0.78), (0, 0, 9))
    book(1.75, 1.2, 0.2, coral(), (0.98, -0.25, 0.86), (0, -72, -4))


@scene('gst-2-0-rate-changes-what-to-recheck', 'Three price tags hanging from a chrome rail at different heights', 'lavender', turn=-14)
def _():
    tube([(-1.5, 0, 2.5), (1.5, 0, 2.5)], 0.045, chrome(), soft=False)
    for x, drop, m, a in ((-0.95, 0.35, indigo(), -6), (0, 0.8, coral(), 4), (0.95, 0.2, porcelain(), 9)):
        t = [(-0.36, 0), (0.36, 0), (0.36, 0.9), (0.16, 1.16), (-0.16, 1.16), (-0.36, 0.9)]
        slab(t, 0.12, m, (x, 0, 2.5 - drop - 1.16), (0, 0, a), r=0.04, holes=[arc(0, 0.92, 0.085, 0, 351, 24)])
        tube([(x, -0.02, 2.5 - drop - 0.24), (x + 0.03, -0.09, 2.5 - drop), (x, 0, 2.54), (x - 0.03, 0.09, 2.5 - drop), (x, 0.02, 2.5 - drop - 0.24)], 0.014, ink())


@scene('labour-codes-payroll-wage-structure', 'A porcelain safety helmet with an indigo ridge', 'indigo', turn=32)
def _():
    dome = [(0.98 * math.cos(math.radians(a)), 0.86 * math.sin(math.radians(a))) for a in range(0, 91, 5)]
    turned([(1.02, -0.06), (1.03, 0.02)] + dome, porcelain(), (0, 0, 0.14), smooth=50)
    turned([(0, 0), (1.2, 0), (1.24, 0.03), (1.24, 0.07), (1.18, 0.1), (0, 0.1)], porcelain(), (0, -0.1, 0.04), smooth=50).scale = (0.98, 1.14, 1)
    for x, w in ((0, 0.15), (-0.34, 0.09), (0.34, 0.09)):
        k = math.sqrt(1 - (x / 0.98) ** 2)
        tube([(x, 1.0 * k * math.cos(math.radians(a)), 0.14 + 0.89 * k * math.sin(math.radians(a))) for a in range(14, 167, 8)], w * 0.6, indigo() if x == 0 else porcelain())
    ball(0.15, coral(), (1.5, -0.55, 0.15))


@scene('dpdp-act-readiness-finance-hr', 'A glass padlock with a lit coral core', 'ember', turn=-20)
def _():
    slab(rrect(1.5, 1.25, 0.26, 0, 0.63), 0.62, glass('#d9deff', film=460), r=0.12)
    ball(0.24, glow(CORAL, 4), (0, 0, 0.66))
    tube([(-0.46, 0, 1.2), (-0.46, 0, 1.6)] + [(0.46 * math.cos(math.radians(a)), 0, 1.68 + 0.46 * math.sin(math.radians(a))) for a in range(165, 0, -15)] + [(0.46, 0, 1.6), (0.46, 0, 1.2)], 0.115, chrome())


@scene('itr-due-dates-31-august-deadline', 'A desk calendar with one day marked by a coral sphere', 'lavender', turn=-22)
def _():
    parts = [box((2.1, 0.08, 1.7), porcelain(), (0, 0, 0.85), r=0.035), box((2.1, 0.1, 0.36), indigo(), (0, -0.01, 1.54), r=0.035)]
    for r in range(4):
        for c in range(6):
            if (r, c) != (3, 4): parts.append(box((0.2, 0.05, 0.17), lavender() if (r + c) % 5 else iris(), (c * 0.3 - 0.75, -0.055, 1.18 - r * 0.29), r=0.02))
    parts.append(ball(0.15, glow(CORAL, 1.4), (0.45, -0.14, 0.31)))
    group(parts, (0, 0, 0), (-14, 0, 0))
    group([box((2.1, 0.08, 1.7), ink(), (0, 0, 0.85), r=0.035)], (0, 0.84, 0), (14, 0, 0))
    for i in range(9): ring(0.1, 0.018, chrome(), (i * 0.22 - 0.88, 0.42, 1.68), (0, 90, 0))


@scene('reconcile-before-you-file-ais-26as-gstr-2b', 'Two halves of a layered sphere sliding into line', 'dusk', turn=-18)
def _():
    ms = [indigo(), porcelain(), iris(), porcelain(), coral(), porcelain(), lavender(), chrome()]
    n, R = 8, 1.05
    for i in range(n):
        z0, z1 = -R + 2 * R * i / n + 0.018, -R + 2 * R * (i + 1) / n - 0.018
        prof = [(0, z0)] + [(math.sqrt(max(0, R * R - z * z)), z) for z in [z0 + (z1 - z0) * j / 8 for j in range(9)]] + [(0, z1)]
        turned(prof, ms[i], (0.2 if i >= 4 else -0.14, 0, R), smooth=25)


@scene('advance-tax-instalments-15-45-75-100', 'Four stacks of coins, each taller than the last', 'indigo', turn=-18)
def _():
    for i, n in enumerate((2, 6, 10, 14)):
        for k in range(n):
            j = 0.02 * math.sin(k * 2.3 + i)
            coin(i * 0.94 - 1.4 + j, 0.02 * math.cos(k * 1.7), k * 0.115, (lavender(), porcelain(), lavender(), porcelain())[i] if k < n - 1 or i < 3 else coral())


@scene('nri-selling-property-in-india-tds-capital-gains-repatriation', 'A small porcelain house with an arched door, a chrome key leaning on it', 'dusk', turn=26)
def _():
    slab([(-0.8, 0), (0.8, 0), (0.8, 1.0), (0, 1.72), (-0.8, 1.0)], 1.5, porcelain(), r=0.05)
    for s in (-1, 1): box((1.2, 1.7, 0.1), indigo(), (s * 0.45, 0, 1.42), (0, s * 42, 0), r=0.04)
    slab(arch(0.42, 0.76), 0.08, glow(CORAL, 1.2), (0, -0.76, 0.01), r=0.03)
    box((0.22, 0.26, 0.46), ink(), (0.46, 0.3, 1.62), r=0.04)
    group([ring(0.23, 0.06, chrome(), (0, 0, 1.18), (90, 0, 0)), cyl(0.05, 0.95, chrome(), (0, 0, 0.48)), box((0.24, 0.07, 0.1), chrome(), (0.13, 0, 0.1), r=0.02), box((0.18, 0.07, 0.1), chrome(), (0.1, 0, 0.27), r=0.02)], (1.28, -0.82, 0.02), (-12, -14, -20))


@scene('virtual-cfo-when-a-growing-business-needs-one', 'A dial of rounded blocks with a coral needle past the middle', 'night', turn=-14)
def _():
    n = 9
    for i in range(n):
        a = 180 - i * 180 / (n - 1)
        m = porcelain() if i < 3 else lavender() if i < 5 else iris() if i < 7 else indigo()
        box((0.52, 0.34, 0.25), m, (1.2 * math.cos(math.radians(a)), 0, 0.22 + 1.2 * math.sin(math.radians(a))), (0, -a, 0), r=0.07)
    a = math.radians(52)
    tube([(0, -0.24, 0.24), (0.92 * math.cos(a), -0.24, 0.24 + 0.92 * math.sin(a))], 0.045, glow(CORAL, 1.8), soft=False)
    cyl(0.2, 0.5, lavender(), (0, -0.08, 0.24), (90, 0, 0), r=0.05)


@scene('start-up-compliance-checklist-incorporation-to-funding', 'A porcelain rocket with indigo fins standing on its pad', 'dusk', turn=20)
def _():
    turned([(0, 0.34), (0.3, 0.34), (0.4, 0.62), (0.46, 1.0), (0.44, 1.4), (0.35, 1.78), (0.2, 2.1), (0.07, 2.28), (0, 2.33)], porcelain(), smooth=60)
    turned([(0.352, 1.78), (0.205, 2.1), (0.075, 2.285), (0, 2.34)], coral(), smooth=60)
    turned([(0.2, 0.16), (0.27, 0.36), (0, 0.36)], chrome(), smooth=60)
    for a in (0, 120, 240): group([slab([(0.32, 0.9), (0.84, 0.36), (0.86, 0.02), (0.72, 0.08), (0.32, 0.42)], 0.09, indigo(), r=0.03)], (0, 0, 0), (0, 0, a - 60))
    ring(0.17, 0.045, chrome(), (0, -0.44, 1.35), (84, 0, 0))
    ball(0.15, glass('#cfd6ff'), (0, -0.4, 1.35), (1, 0.4, 1))
    cyl(1.05, 0.08, ink(), (0, 0, -0.04), r=0.03)


@scene('gstr-9-9c-year-end-reconciliation-checklist', 'A fan of folders standing in a row, one of them coral', 'pearl', turn=34, height=3.2)
def _():
    ms = [indigo(), porcelain(), iris(), lavender(), coral(), porcelain(), ink()]
    for i, m in enumerate(ms):
        tab = -0.72 + (i % 4) * 0.42
        pts = [(-1, 0), (1, 0), (1, 1.2), (tab + 0.44, 1.2), (tab + 0.36, 1.36), (tab, 1.36), (tab - 0.08, 1.2), (-1, 1.2)]
        slab(pts, 0.07, m, (0, i * 0.3, 0.05 if i != 4 else 0.24), (-7 + i * 2, 0, 0), r=0.03)
    box((2.2, 2.15, 0.08), chrome(), (0, 0.9, 0), r=0.03)


@scene('msme-45-day-payment-rule-and-msme-1', 'An hourglass filled with small spheres, one coral sphere falling', 'indigo', turn=0)
def _():
    half = [(0.07, 0), (0.09, 0.1), (0.24, 0.3), (0.46, 0.52), (0.55, 0.78), (0.55, 0.98)]
    prof = [(r, 1.15 - z) for r, z in reversed(half)] + [(r, 1.15 + z) for r, z in half[1:]]
    turned(prof, glass('#ffffff', film=380), smooth=70)
    for z in (0.09, 2.21): cyl(0.78, 0.16, porcelain(), (0, 0, z), r=0.06)
    for a in (30, 150, 270): cyl(0.045, 2.0, chrome(), (0.67 * math.cos(math.radians(a)), 0.67 * math.sin(math.radians(a)), 1.15))
    import random
    rnd = random.Random(4)
    for layer in range(5):
        rr = 0.44 - layer * 0.095
        for i in range(max(1, int(2 * math.pi * rr / 0.17))):
            a = i / max(1, int(2 * math.pi * rr / 0.17)) * 2 * math.pi + layer
            ball(0.08, rnd.choice([lavender(), porcelain(), iris()]), (rr * math.cos(a), rr * math.sin(a), 0.26 + layer * 0.125))
        ball(0.08, porcelain(), (0, 0, 0.26 + layer * 0.12))
    for i in range(11): ball(0.075, rnd.choice([lavender(), porcelain()]), (0.26 * math.cos(i * 1.25), 0.26 * math.sin(i * 1.25), 1.66 + (i % 3) * 0.13))
    ball(0.055, glow(CORAL, 3), (0, 0, 1.02))


# ---------- page headers ----------
@scene('page-about', 'The firm\'s mark, a B crossed by three threads, standing as a sculpture', 'night', turn=-24)
def _():
    k, mk = 0.026, json.load(open(os.path.join(ROOT, 'build', 'lib', 'mark.json'), encoding='utf-8'))
    for d, m in [(mk['top'], porcelain()), (mk['strands'][0], porcelain()), (mk['strands'][1], lavender()), (mk['base'], lacquer('#7682f0', 0.24))]:
        slab(svg_outline(d, k), 0.62, m, (-0.85, 0, 2.3), r=0.02)
    ball(0.17, glow(CORAL, 2), (1.3, -0.5, 0.17))


@scene('page-approach', 'A spiral of six floating steps climbing around a chrome post', 'dusk', turn=-52, height=3.2)
def _():
    cyl(0.09, 2.5, chrome(), (0, 0, 1.25))
    ms = [porcelain(), lavender(), iris(), indigo(), ink(), coral()]
    for i, m in enumerate(ms):
        a0 = i * 47
        pts = [(0.12, -0.0)] + arc(0, 0, 1.15, -25, 25, 14)
        o = slab(pts, 0.16, m, r=0.045)
        o.rotation_euler = (0, 0, math.radians(a0))
        o.location = (0, 0, 0.24 + i * 0.4)
    ball(0.13, chrome(), (0, 0, 2.56))


@scene('page-who', 'Four different solids on plinths of different heights', 'dusk', turn=-16)
def _():
    for x, h, m in ((-1.2, 0.5, indigo()), (-0.4, 1.0, porcelain()), (0.4, 0.72, ink()), (1.2, 0.32, lavender())): cyl(0.36, h, m, (x, 0, h / 2), r=0.04)
    ball(0.31, chrome(), (-1.2, 0, 0.81))
    box((0.46, 0.46, 0.46), glass(), (-0.4, 0, 1.23), (0, 0, 30), r=0.06)
    turned([(0, 0), (0.33, 0), (0.33, 0.03), (0.02, 0.68), (0, 0.7)], coral(), (0.4, 0, 0.72), smooth=40)
    ring(0.24, 0.11, porcelain(), (1.2, 0, 0.67), (90, 0, 24))


@scene('page-industries', 'Three interlocking gears in white, indigo and lavender', 'night', turn=-22)
def _():
    def gear(r, teeth, m, loc, phase, hole):
        pts, w = [], 2 * math.pi / teeth
        for i in range(teeth):
            for f, q in ((-0.27, r), (-0.15, r + 0.17), (0.15, r + 0.17), (0.27, r), (0.5, r)): pts.append((q * math.cos((i + f) * w + phase), q * math.sin((i + f) * w + phase)))
        slab(pts, 0.36, m, loc, r=0.04, holes=[arc(0, 0, hole, 0, 355, 60)])
    gear(0.86, 16, porcelain(), (-0.55, 0, 1.03), 0, 0.42)
    gear(0.5, 10, indigo(), (0.86, 0, 1.52), 0.2, 0.2)
    gear(0.4, 8, lavender(), (0.72, 0, 0.55), 0.38, 0.16)
    ball(0.27, glow(CORAL, 1.6), (-0.55, 0, 1.03))


@scene('page-services', 'Seven rounded pillars in different materials, standing close together', 'indigo', turn=-26, height=3.0)
def _():
    ms = [porcelain(), chrome(), lavender(), glass(), ink(), coral(), porcelain()]
    pos = [(-1.05, 0.3, 1.25), (-0.55, -0.25, 0.8), (-0.35, 0.55, 1.75), (0.15, -0.1, 1.35), (0.45, 0.6, 2.05), (0.72, -0.35, 0.62), (1.1, 0.25, 1.5)]
    for (x, y, h), m in zip(pos, ms): turned([(0, 0), (0.27, 0), (0.27, h - 0.27)] + [(0.27 * math.cos(math.radians(a)), h - 0.27 + 0.27 * math.sin(math.radians(a))) for a in range(8, 91, 8)] + [(0, h)], m, (x, y, 0), smooth=50)


@scene('page-insights', 'A chrome fountain pen drawing a looping indigo line across white sheets', 'lavender', turn=-12, height=4.2)
def _():
    for i in range(4): box((2.3, 1.7, 0.03), porcelain() if i != 1 else lavender(), (i * 0.03, i * 0.02, i * 0.034), (0, 0, i * 3 - 7), r=0.012)
    pts = [(-0.95, -0.3), (-0.7, 0.05), (-0.5, -0.3), (-0.62, -0.42), (-0.6, -0.1), (-0.25, 0.1), (-0.05, -0.28), (-0.2, -0.42), (-0.15, -0.08), (0.2, 0.08), (0.36, -0.2)]
    tube([(x, y, 0.135) for x, y in pts], 0.018, indigo())
    pen = [turned([(0, 0), (0.02, 0.06), (0.075, 0.3), (0.08, 0.34)], chrome(), smooth=60), turned([(0.095, 0.34), (0.12, 0.5), (0.13, 1.1), (0.13, 1.9), (0.11, 2.02), (0, 2.05)], ink(), smooth=50), ring(0.128, 0.018, chrome(), (0, 0, 1.12)), cyl(0.06, 0.05, coral(), (0, 0, 2.06))]
    group(pen, (0.36, -0.2, 0.15), (-32, 40, 0))


@scene('page-calendar', 'Twelve spheres in a circle, one for each month, with one lit coral', 'night', turn=0, height=3.6)
def _():
    cyl(1.42, 0.12, ink(), (0, 0, 0.06), r=0.05)
    ring(1.42, 0.02, chrome(), (0, 0, 0.12))
    ms = [porcelain(), lavender(), iris(), indigo()]
    for i in range(12):
        a = math.radians(90 - i * 30)
        ball(0.2, glow(CORAL, 2.4) if i == 8 else ms[i // 3], (1.1 * math.cos(a), 1.1 * math.sin(a), 0.32))
    tube([(0, 0, 0.2), (1.1 * math.cos(math.radians(210)) * 0.74, 1.1 * math.sin(math.radians(210)) * 0.74, 0.2)], 0.03, chrome(), soft=False)
    tube([(0, 0, 0.2), (0.1, 0.6, 0.2)], 0.04, chrome(), soft=False)
    ball(0.11, chrome(), (0, 0, 0.2))


@scene('page-tracker', 'Ripples spreading out from a coral sphere', 'indigo', turn=0, height=3.2, fit=(3.3, 2.2))
def _():
    turned([(0.0, -0.02)] + [(r / 60 * 1.7, 0.12 * math.cos(r / 60 * 1.7 * 11) * (1.05 - r / 72)) for r in range(1, 61)] + [(1.72, -0.1), (0, -0.12)], metal('#8f9bff', 0.14), smooth=70)
    ball(0.24, glow(CORAL, 2.2), (0, 0, 0.62))
    ring(0.42, 0.012, porcelain(), (0, 0, 0.62), (68, 14, 0))


@scene('page-tools', 'A rounded calculator with porcelain and indigo keys', 'pearl', turn=-20, height=3.4)
def _():
    parts = [box((1.6, 0.3, 2.2), ink(), (0, 0, 1.1), r=0.14), box((1.26, 0.06, 0.44), glass('#c9d0ff'), (0, -0.15, 1.78), r=0.03), box((1.2, 0.02, 0.38), glow('#6f7ae6', 0.9), (0, -0.146, 1.78), r=0.008)]
    for r in range(4):
        for c in range(4):
            m = coral() if (r, c) == (3, 3) else indigo() if c == 3 else porcelain()
            parts.append(box((0.25, 0.14, 0.25), m, (c * 0.335 - 0.5, -0.17, 1.27 - r * 0.33), r=0.06))
    group(parts, (0, 0, 0), (-24, 0, 0))


@scene('page-careers', 'Steps leading up to an open doorway with warm light behind it', 'ember', turn=-24)
def _():
    slab([(-1.1, 0), (1.1, 0), (1.1, 2.3), (-1.1, 2.3)], 0.16, porcelain(), (0, 0.5, 0), r=0.03, holes=[list(reversed(rrect(0.86, 1.5, 0.02, 0, 1.17)))])
    box((0.84, 0.03, 1.48), glow('#ff9a6a', 2.2), (0, 0.66, 1.17), r=0.005)
    group([box((0.82, 0.07, 1.46), indigo(), (0.41, 0, 0.73), r=0.02), ball(0.05, chrome(), (0.7, -0.08, 0.72))], (-0.42, 0.42, 0.44), (0, 0, -68))
    for i in range(3): box((1.5 - i * 0.18, 0.34, 0.14 * (i + 1)), (lavender(), iris(), porcelain())[i], (0, -0.62 + i * 0.32, 0.07 * (i + 1)), r=0.025)


@scene('page-contact', 'Two speech bubbles, one white and one indigo, overlapping', 'lavender', turn=-18)
def _():
    def bubble(w, h, m, loc, s):
        body = rrect(w, h, h * 0.42, 0, h / 2 + 0.28)
        x0 = -0.02 if s > 0 else -0.4
        body[33:33] = [(x0, 0.28), (x0 + 0.37 if s > 0 else x0 - 0.07, 0.0), (x0 + 0.3, 0.28)]     # the tail, on the bottom edge
        return slab(body, 0.42, m, loc, r=0.07)
    bubble(1.9, 1.2, indigo(), (-0.35, 0.35, 0.72), -1)
    bubble(1.5, 0.95, porcelain(), (0.62, -0.38, 0.0), 1)
    for i in range(3): ball(0.1, coral() if i == 2 else indigo(), (0.32 + i * 0.3, -0.58, 0.755))


@scene('page-faq', 'A question mark bent from one thick tube', 'dusk', turn=-22)
def _():
    pts = [(0.56 * math.cos(math.radians(a)), 0, 1.85 + 0.56 * math.sin(math.radians(a))) for a in range(172, -41, -14)] + [(0.2, 0, 1.24), (0.04, 0, 1.02), (0, 0, 0.72)]
    tube(pts, 0.19, indigo())
    for p in (pts[0], pts[-1]): ball(0.19, indigo(), p)
    ball(0.23, coral(), (0, 0, 0.23))


@scene('page-glossary', 'Three-dimensional letters A, B and C in different materials', 'pearl', turn=-18)
def _():
    f = FONT
    letters('A', 2.0, 0.4, indigo(), f, (-0.86, 0.15, 0), (0, 0, 8))
    letters('B', 1.7, 0.4, coral(), f, (0.1, -0.35, 0), (0, 0, -8))
    letters('C', 2.0, 0.4, ink(), f, (0.92, 0.2, 0), (0, 0, -4))


# ---------- client groups ----------
@scene('start-ups-founders', 'Building blocks stacked into a small tower with a coral cone on top', 'dusk', turn=-22)
def _():
    for x in (-0.55, 0.55): box((0.46, 0.5, 0.8), porcelain(), (x, 0, 0.4), r=0.05)
    slab([(-0.8, 0), (-0.34, 0)] + arc(0, 0, 0.34, 180, 0, 24) + [(0.8, 0), (0.8, 0.62), (-0.8, 0.62)], 0.5, indigo(), (0, 0, 0.8), r=0.045)
    cyl(0.3, 0.44, chrome(), (-0.4, 0, 1.64), r=0.04)
    box((0.5, 0.5, 0.44), lavender(), (0.36, 0, 1.64), (0, 0, 12), r=0.05)
    turned([(0, 0), (0.36, 0), (0.36, 0.03), (0.03, 0.62), (0, 0.64)], coral(), (0.34, 0, 1.86), smooth=40)
    ball(0.24, glass(), (-0.4, 0, 2.1))
    ball(0.2, ink(), (1.22, -0.5, 0.2))


@scene('nris-global-indians', 'A rounded porcelain aeroplane climbing past a glass cloud', 'lavender', turn=0, lift=0.25, fit=(3.0, 2.0))
def _():
    body = [turned([(0, -1.2), (0.1, -1.12), (0.2, -0.8), (0.27, -0.2), (0.28, 0.5), (0.24, 0.86), (0.13, 1.08), (0, 1.14)], porcelain(), rot=(0, 90, 0), smooth=60)]
    body.append(slab([(-0.42, 0.1), (0.3, 0.1), (-0.28, 1.35), (-0.56, 1.35)], 0.1, indigo(), (0.12, 0, -0.06), (90, 0, 0), r=0.045))
    body.append(slab([(-0.42, -0.1), (-0.56, -1.35), (-0.28, -1.35), (0.3, -0.1)], 0.1, indigo(), (0.12, 0, -0.06), (90, 0, 0), r=0.045))
    body.append(slab([(-1.12, 0.05), (-0.72, 0.05), (-1.0, 0.62), (-1.24, 0.62)], 0.08, coral(), (0, 0, 0.08), r=0.035))
    body.append(slab([(-1.14, -0.46), (-1.0, -0.46), (-0.8, 0), (-1.0, 0.46), (-1.14, 0.46), (-1.06, 0)], 0.07, indigo(), (0, 0, 0.08), (90, 0, 0), r=0.03))
    for s in (-1, 1): body.append(turned([(0.0, -0.22), (0.1, -0.2), (0.12, 0), (0.1, 0.2), (0, 0.22)], chrome(), (0.12, s * 0.6, -0.2), (0, 90, 0), smooth=60))
    group(body, (0, 0, 1.4), (26, -20, 24))
    for x, y, z, r in ((-1.0, 0.5, 0.36, 0.36), (-0.55, 0.45, 0.46, 0.46), (-0.05, 0.5, 0.32, 0.32)): ball(r, frost('#ffffff'), (x, y, z))


@scene('ngos-trusts-section-8', 'A glossy coral heart held between two porcelain arches', 'pearl', turn=-20)
def _():
    def at(t): return 0.058 * 16 * math.sin(t) ** 3, 0.058 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
    puffed([at(math.radians(i * 2.5 + 1.25)) for i in range(144)], 0.42, lacquer(CORAL, 0.18), (0, 0, 1.18))
    for s, m in ((-1, indigo()), (1, porcelain())):
        tube([(s * 0.12, 0, 0.09), (s * 0.7, 0, 0.18), (s * 1.18, 0, 0.62), (s * 1.34, 0, 1.2), (s * 1.24, 0, 1.75)], 0.11, m)
        ball(0.11, m, (s * 1.24, 0, 1.75))
        ball(0.11, m, (s * 0.12, 0, 0.09))


@scene('families-hnis', 'Four rounded peg figures of different heights standing together', 'dusk', turn=-14)
def _():
    for x, y, h, m, c in ((-0.9, 0.1, 1.0, indigo(), porcelain()), (-0.2, 0.25, 1.12, porcelain(), indigo()), (0.42, -0.22, 0.6, coral(), porcelain()), (0.98, 0.05, 0.74, lavender(), ink())):
        w = 0.24 + h * 0.13
        turned([(0, 0), (w, 0), (w + 0.02, 0.05), (w * 0.98, h * 0.35), (w * 0.72, h * 0.8), (w * 0.45, h)] + [(0, h)], m, (x, y, 0), smooth=45)
        ball(w * 0.78, c, (x, y, h + w * 0.52))


# ---------- sectors ----------
@scene('ind-manufacturing', 'A toy factory with a saw-tooth roof and round puffs above its chimney', 'indigo', turn=24)
def _():
    saw = [(-1.1, 0), (1.1, 0)] + [p for i in range(3) for p in ((1.1 - i * 0.62, 0.72 if i == 0 else 0.72), (1.1 - i * 0.62, 1.22), (0.48 - i * 0.62, 0.76))] + [(-0.76, 0.72), (-1.1, 0.72)]
    slab(saw, 1.2, porcelain(), r=0.04)
    for i in range(3): box((0.36, 0.05, 0.28), glow('#ff9a6a', 1.3) if i == 1 else glass('#9fabff'), (0.78 - i * 0.6, -0.6, 0.4), r=0.02)
    cyl(0.17, 1.6, ink(), (-0.92, 0.1, 0.8), r=0.03)
    cyl(0.185, 0.12, coral(), (-0.92, 0.1, 1.5), r=0.03)
    for x, z, r in ((-0.9, 1.84, 0.17), (-0.68, 2.08, 0.21), (-0.34, 2.24, 0.15)): ball(r, porcelain(), (x, 0.1, z))


@scene('ind-realestate', 'A cluster of towers in porcelain, glass and indigo with small lit windows', 'dusk', turn=-32, height=3.4)
def _():
    def tower(x, y, w, h, m, wm):
        box((w, w, h), m, (x, y, h / 2), r=0.03)
        n, k = max(2, int(w / 0.15)), int(h / 0.2)
        for r in range(1, k):
            for c in range(n):
                if (r * 7 + c * 5 + int(x * 10)) % 4 == 0: continue
                box((0.07, 0.02, 0.1), wm, (x - w / 2 + (c + 0.5) * w / n, y - w / 2 - 0.004, r * h / k), r=0.006)
                box((0.02, 0.07, 0.1), wm, (x + w / 2 + 0.004, y - w / 2 + (c + 0.5) * w / n, r * h / k), r=0.006)
    tower(-0.75, 0.2, 0.55, 1.5, porcelain(), indigo())
    tower(0.05, 0.3, 0.6, 2.2, indigo(), glow('#ffb08c', 1.6))
    tower(0.78, 0.1, 0.5, 1.25, lavender(), ink())
    tower(-0.28, -0.52, 0.44, 0.85, ink(), glow('#ffb08c', 1.6))
    box((0.42, 0.42, 1.0), glass('#dfe4ff'), (0.4, -0.55, 0.5), r=0.04)
    cyl(0.025, 0.5, chrome(), (0.05, 0.3, 2.4))
    ball(0.05, glow(CORAL, 5), (0.05, 0.3, 2.66))


@scene('ind-tech', 'A processor with chrome pins and a lit glass centre', 'lavender', turn=-32, height=5.0)
def _():
    box((1.7, 1.7, 0.2), ink(), (0, 0, 0.2), r=0.05)
    box((1.05, 1.05, 0.16), indigo(), (0, 0, 0.36), r=0.05)
    box((0.56, 0.56, 0.2), glass('#ffffff'), (0, 0, 0.52), r=0.05)
    ball(0.13, glow(CORAL, 6), (0, 0, 0.52), (1, 1, 0.5))
    for i in range(6):
        p = i * 0.26 - 0.65
        for a in range(4):
            c, s = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2)
            f = lambda u, v, z: (u * c - v * s, u * s + v * c, z)
            tube([f(0.8, p, 0.22), f(1.04, p, 0.22), f(1.12, p, 0.05), f(1.36, p, 0.05)], 0.045, chrome(), soft=False)


@scene('ind-health', 'Two capsules beside a rounded indigo cross', 'pearl', turn=-20)
def _():
    a, b = 0.27, 0.8
    # indigo, never red or coral: the red cross on white is a protected emblem (Geneva Conventions Act, 1960)
    slab([(-a, -b), (a, -b), (a, -a), (b, -a), (b, a), (a, a), (a, b), (-a, b), (-a, a), (-b, a), (-b, -a), (-a, -a)], 0.5, indigo(), (-0.35, 0.2, 0.86), (0, 0, 8), r=0.12)
    def pill(m1, m2, loc, rot):
        cap = [(0.26, 0), (0.26, 0.36)] + [(0.26 * math.cos(math.radians(q)), 0.36 + 0.26 * math.sin(math.radians(q))) for q in range(9, 91, 9)]
        return group([turned(cap, m1, smooth=60), turned([(r * 1.03, -z) for r, z in cap], m2, smooth=60)], loc, rot)
    pill(coral(), porcelain(), (0.95, -0.35, 0.27), (0, 90, 28))
    pill(glass('#ffffff'), lavender(), (0.72, 0.42, 0.62), (0, 14, 0))
    for x, y in ((-1.2, -0.6), (0.1, -0.85), (-0.82, -0.9)): ball(0.11, porcelain(), (x, y, 0.07), (1, 1, 0.6))


@scene('ind-retail', 'Two shopping bags with chrome handles', 'indigo', turn=24)
def _():
    def bag(w, d, h, m, loc, rot, hm):
        parts = [box((w, d, h), m, (0, 0, h / 2), r=0.035), box((w - 0.1, d - 0.1, 0.03), ink(), (0, 0, h), r=0.01)]
        for y in (-d / 2 + 0.03, d / 2 - 0.03): parts.append(tube([(-w * 0.24, y, h - 0.04), (-w * 0.22, y, h + 0.26), (0, y, h + 0.44), (w * 0.22, y, h + 0.26), (w * 0.24, y, h - 0.04)], 0.026, hm))
        return group(parts, loc, rot)
    bag(1.15, 0.56, 1.5, porcelain(), (-0.4, 0.2, 0), (0, 0, 8), chrome())
    bag(0.85, 0.46, 0.98, coral(), (0.68, -0.42, 0), (0, 0, -12), chrome())
    ball(0.2, chrome(), (-0.35, -0.72, 0.2))


@scene('ind-hospitality', 'A chrome serving dome lifted off a plate, a coral sphere beneath it', 'dusk', turn=0)
def _():
    turned([(0, 0.02), (0.7, 0.02), (1.25, 0.12), (1.27, 0.15), (0.72, 0.07), (0, 0.07)], porcelain(), smooth=50)
    ball(0.26, coral(), (0, -0.1, 0.33))
    for a in (20, 140, 260): ball(0.12, indigo(), (0.45 * math.cos(math.radians(a)), 0.45 * math.sin(math.radians(a)) - 0.1, 0.19))
    dome = [turned([(1.02, 0), (1.05, 0.02), (1.05, 0.06), (0.98, 0.08)] + [(0.96 * math.cos(math.radians(a)), 0.08 + 0.86 * math.sin(math.radians(a))) for a in range(4, 91, 4)], chrome(), smooth=50), ball(0.1, chrome(), (0, 0, 1.06)), cyl(0.04, 0.12, chrome(), (0, 0, 0.98))]
    group(dome, (0.18, 0.15, 1.02), (0, 16, 0))


@scene('ind-education', 'A graduation cap resting on two books', 'pearl', turn=26, height=3.2)
def _():
    for z, m, a in ((0, indigo(), -4), (0.3, lavender(), 6)):
        group([box((1.7, 1.25, 0.05), m, (0, 0, 0.025), r=0.02), box((1.7, 1.25, 0.05), m, (0, 0, 0.265), r=0.02), box((0.06, 1.25, 0.29), m, (-0.82, 0, 0.145), r=0.025), box((1.58, 1.15, 0.2), matte('#f3f1ec'), (0.01, 0, 0.145), r=0.01)], (0, 0, z), (0, 0, a))
    turned([(0.5, 0), (0.52, 0.02), (0.48, 0.42), (0, 0.44)], ink(), (0, 0, 0.6), smooth=50)
    group([box((1.55, 1.55, 0.07), ink(), r=0.025), cyl(0.06, 0.06, coral(), (0, 0, 0.05))], (0, 0, 1.07), (0, 0, 40))
    tube([(0, 0, 1.13), (0.4, -0.36, 1.13), (0.76, -0.68, 1.1), (0.8, -0.74, 0.86), (0.8, -0.74, 0.66)], 0.022, coral())
    turned([(0.03, 0.3), (0.06, 0.22), (0.09, 0), (0, 0)], coral(), (0.8, -0.74, 0.4), smooth=60)


@scene('ind-logistics', 'Shipping containers stacked in three colours', 'lavender', turn=32, height=3.2)
def _():
    def crate(m, x, y, z, a=0):
        L, W, H = 1.7, 0.62, 0.6
        parts = [box((L, W, H), m, (0, 0, H / 2), r=0.02)]
        for i in range(17):
            for s in (-1, 1): parts.append(box((0.045, 0.03, H - 0.1), m, (-L / 2 + 0.1 + i * 0.094, s * (W / 2 + 0.008), H / 2), r=0.012))
        for i in range(4): parts.append(cyl(0.013, H - 0.08, chrome(), (L / 2 + 0.02, -0.21 + i * 0.14, H / 2)))
        for z0 in (0.02, H - 0.02):
            for s in (-1, 1): parts.append(box((L + 0.04, 0.06, 0.06), m, (0, s * W / 2, z0), r=0.012))
        return group(parts, (x, y, z), (0, 0, a))
    crate(indigo(), 0, -0.36, 0)
    crate(porcelain(), 0.12, 0.36, 0)
    crate(coral(), -0.1, -0.34, 0.63, 0)
    crate(ink(), 0.2, 0.36, 0.63)
    crate(porcelain(), 0.12, -0.05, 1.26, 9)


@scene('ind-media', 'A camera in porcelain and ink with a deep glass lens', 'night', turn=-26)
def _():
    box((2.1, 0.7, 1.3), porcelain(), (0, 0, 0.65), r=0.14)
    box((2.12, 0.72, 0.62), ink(), (0, 0, 0.6), r=0.05)
    box((0.7, 0.55, 0.3), porcelain(), (0, 0, 1.36), r=0.08)
    cyl(0.16, 0.14, coral(), (0.74, 0, 1.36), r=0.04)
    cyl(0.2, 0.12, chrome(), (-0.72, 0, 1.35), r=0.03)
    cyl(0.56, 0.5, ink(), (0, -0.52, 0.66), (90, 0, 0), r=0.05)
    for y, r, t in ((-0.42, 0.57, 0.03), (-0.78, 0.5, 0.05)): ring(r, t, chrome(), (0, y, 0.66), (90, 0, 0))
    ball(0.45, metal('#5663f2', 0.07), (0, -0.7, 0.66), (1, 0.3, 1))
    ring(0.3, 0.016, chrome(), (0, -0.815, 0.66), (90, 0, 0))
    ball(0.16, metal('#b4baf0', 0.05), (0, -0.8, 0.66), (1, 0.4, 1))


@scene('ind-professionals', 'An indigo briefcase with chrome clasps', 'dusk', turn=24)
def _():
    box((2.2, 0.62, 1.45), indigo(), (0, 0, 0.725), r=0.13)
    box((2.22, 0.64, 0.05), ink(), (0, 0, 0.92), r=0.015)
    tube([(-0.38, 0, 1.42), (-0.36, 0, 1.66), (-0.24, 0, 1.76), (0.24, 0, 1.76), (0.36, 0, 1.66), (0.38, 0, 1.42)], 0.065, chrome())
    for x in (-0.62, 0.62): box((0.2, 0.08, 0.3), chrome(), (x, -0.32, 0.92), r=0.03)
    slab(arch(0.34, 0.4), 0.06, coral(), (0, -0.33, 0.74), r=0.025)
    ball(0.17, porcelain(), (1.42, -0.5, 0.17))


# ---------- the full-screen picture on the home page ----------
@scene('home-firm', 'Many loose glass and chrome strands gathering into one straight cable', 'night', fixed=True, size=(1600, 1067), large=1600, aim=(0, 0, 1.35))
def _():
    import random
    rnd = random.Random(11)
    ms = [porcelain(), chrome(), glass('#cfd5ff'), indigo(), lavender(), iris(), chrome(), porcelain()]
    n = 26
    for i in range(n):
        a = i * 2.399
        q = 0.05 + 0.15 * math.sqrt(i / n)
        y0, z0 = q * math.cos(a), 1.35 + q * math.sin(a)
        spread = 0.5 + 1.5 * math.sqrt(i / n)
        pts = [(5.6, y0, z0), (2.4, y0, z0), (1.1, y0, z0)]
        for x, k in ((-0.2, 0.3), (-1.4, 0.72), (-2.7, 0.95), (-4.2, 1.15), (-6.0, 1.5)):
            pts.append((x, y0 + k * spread * math.cos(a) * 1.1 + rnd.uniform(-0.14, 0.14) * k, max(0.1, z0 + k * spread * math.sin(a) * 0.95 + rnd.uniform(-0.2, 0.2) * k)))
        tube(pts, rnd.choice([0.03, 0.042, 0.055, 0.07]), glow(CORAL, 2.6) if i == 7 else ms[i % len(ms)])
    ring(0.3, 0.07, chrome(), (1.25, 0, 1.35), (0, 90, 0))
    ring(0.3, 0.035, porcelain(), (1.5, 0, 1.35), (0, 90, 0))


# ---------- output ----------
FONT = os.environ.get('SCENE_FONT', 'C:/Windows/Fonts/seguisb.ttf')   # only for the letters on the glossary page


SAMPLES = int(os.environ.get('SCENE_SAMPLES', 20))


def main():
    args = sys.argv[1:]
    draft = '--draft' in args
    out = args[args.index('--out') + 1] if '--out' in args else os.path.join(ROOT, 'src', 'assets', 'img', 'scenes')
    keys = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] != '--out')] or list(SCENES)
    os.makedirs(out, exist_ok=True)
    if '--missing' in args: keys = [k for k in keys if not os.path.exists(os.path.join(out, k + '-960.jpg'))]
    reg_path = os.path.join(ROOT, 'content', 'scenes.json')
    for key in keys:
        fn, alt, mood, opts = SCENES[key]
        opts = dict(opts)
        large, size = opts.pop('large', None), opts.pop('size', (960, 640))
        begin()
        fn()
        png = os.path.join(out, key + '.png')
        shoot(os.path.abspath(png), mood, size=(330, 220) if draft else size, samples=8 if draft else SAMPLES, **opts)
        print('done', key, flush=True)
        if draft: continue
        from PIL import Image
        im = Image.open(png).convert('RGB')
        for w in [480, 960] + ([large] if large else []):
            r = im if im.width == w else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
            r.save(os.path.join(out, f'{key}-{w}.webp'), 'WEBP', quality=84, method=6)
            r.save(os.path.join(out, f'{key}-{w}.jpg'), 'JPEG', quality=86, optimize=True, progressive=True)
        im.close()
        os.remove(png)
        reg = json.load(open(reg_path, encoding='utf-8')) if os.path.exists(reg_path) else {}
        reg[key] = {'alt': alt, 'width': 960, 'height': 640, **({'large': large} if large else {})}
        ordered = {k: reg[k] for k in SCENES if k in reg}
        with open(reg_path, 'w', encoding='utf-8', newline='\n') as f: json.dump(ordered, f, ensure_ascii=False, indent=1); f.write('\n')


main()
