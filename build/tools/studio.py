"""The photographic studio behind the site's pictures: materials, lights, shapes and framing. Used by scenes.py.

Needs Blender's Python module (pip install bpy). Everything is drawn from code: there are no model files or textures."""
import math
import bpy
from mathutils import Euler, Matrix, Vector

# ---------- palette (the site's own, plus one warm accent used sparingly) ----------
INK, NIGHT, INDIGO, IRIS, LAVENDER, MIST, WHITE = '#0a0b16', '#0b0d22', '#202cad', '#6f7ae6', '#b4baf0', '#e3e6fb', '#ffffff'
CORAL = '#ff6a45'


def rgb(h, a=1.0):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [a]


# ---------- materials ----------
def _mat(name, **inputs):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for k, v in inputs.items():
        b.inputs[k.replace('_', ' ')].default_value = v
    return m


def lacquer(col, rough=0.22, coat=1.0):
    return _mat(f'lacquer{col}{rough}', Base_Color=rgb(col), Roughness=rough, Coat_Weight=coat, Coat_Roughness=0.04)


def matte(col, rough=0.62):
    return _mat(f'matte{col}{rough}', Base_Color=rgb(col), Roughness=rough)


def metal(col='#e9ebfb', rough=0.1):
    return _mat(f'metal{col}{rough}', Base_Color=rgb(col), Metallic=1.0, Roughness=rough)


def glow(col=CORAL, power=6.0):
    m = _mat(f'glow{col}{power}', Base_Color=rgb(col))
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = rgb(col)
    b.inputs['Emission Strength'].default_value = power * 0.55
    return m


def glass(tint='#f4f5ff', rough=0.015, film=420.0):
    """Clear glass with a faint oil-film shimmer. Shadow rays pass through it, so it never drops a black shadow."""
    name = f'glass{tint}{rough}{film}'
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = _mat(name, Base_Color=rgb(tint), Roughness=rough, Transmission_Weight=1.0, IOR=1.42, Thin_Film_Thickness=film, Thin_Film_IOR=1.36)
    t = m.node_tree
    out, bsdf = t.nodes['Material Output'], t.nodes['Principled BSDF']
    path, clear, mix = t.nodes.new('ShaderNodeLightPath'), t.nodes.new('ShaderNodeBsdfTransparent'), t.nodes.new('ShaderNodeMixShader')
    clear.inputs[0].default_value = [0.55 + 0.45 * c for c in rgb(tint)[:3]] + [1]
    t.links.new(path.outputs['Is Shadow Ray'], mix.inputs[0])
    t.links.new(bsdf.outputs[0], mix.inputs[1])
    t.links.new(clear.outputs[0], mix.inputs[2])
    t.links.new(mix.outputs[0], out.inputs['Surface'])
    return m


def porcelain(): return lacquer('#eef0fb', 0.3, 0.7)
def indigo(): return lacquer(INDIGO, 0.24)
def iris(): return lacquer(IRIS, 0.26)
def lavender(): return lacquer(LAVENDER, 0.32, 0.6)
def ink(): return lacquer(INK, 0.2)
def coral(): return lacquer(CORAL, 0.28)
def chrome(): return metal()
def frost(tint='#dfe3ff'): return glass(tint, 0.32, 0.0)


# ---------- shapes: the camera looks along +Y, so "front" is -Y and Z is up ----------
def _finish(o, mat, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True):
    o.location = loc
    o.rotation_euler = [math.radians(a) for a in rot]
    o.data.materials.clear()
    o.data.materials.append(mat)
    if smooth and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
    return o


def _bevel(o, w, seg=4):
    if w:
        b = o.modifiers.new('b', 'BEVEL')
        b.width, b.segments, b.limit_method, b.angle_limit = w, seg, 'ANGLE', math.radians(40)
        b.harden_normals = False
        o.modifiers.new('n', 'WEIGHTED_NORMAL').keep_sharp = True
    return o


def box(size, mat, loc=(0, 0, 0), rot=(0, 0, 0), r=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.data.transform(Matrix.Diagonal((*size, 1)))
    return _finish(_bevel(o, min(r, min(size) * 0.49), 5), mat, loc, rot)


def cyl(rad, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), r=0.03, sides=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=rad, depth=h, vertices=sides)
    return _finish(_bevel(bpy.context.object, min(r, h * 0.49, rad * 0.9), 4), mat, loc, rot)


def ball(rad, mat, loc=(0, 0, 0), squash=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=rad, segments=96, ring_count=48)
    o = _finish(bpy.context.object, mat, loc)
    o.scale = squash
    return o


def ring(rad, thick, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=rad, minor_radius=thick, major_segments=160, minor_segments=40)
    return _finish(bpy.context.object, mat, loc, rot)


def turned(profile, mat, loc=(0, 0, 0), rot=(0, 0, 0), sides=128, smooth=30):
    """A shape turned on a lathe: profile is [(radius, height), ...] from bottom to top."""
    vs, fs, n = [], [], len(profile)
    for i in range(sides):
        a = 2 * math.pi * i / sides
        vs += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for i in range(sides):
        j = (i + 1) % sides
        fs += [(i * n + k, j * n + k, j * n + k + 1, i * n + k + 1) for k in range(n - 1)]
    me = bpy.data.meshes.new('turned')
    me.from_pydata(vs, [], fs)
    me.validate()
    o = bpy.data.objects.new('turned', me)
    bpy.context.collection.objects.link(o)
    w = o.modifiers.new('w', 'WELD')
    w.merge_threshold = 0.0004
    _finish(o, mat, loc, rot)
    bpy.context.view_layer.objects.active = o
    e = o.modifiers.new('e', 'EDGE_SPLIT')
    e.split_angle = math.radians(smooth)
    return o


def tube(points, rad, mat, loc=(0, 0, 0), rot=(0, 0, 0), closed=False, soft=True, taper=None):
    cu = bpy.data.curves.new('tube', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u, cu.use_fill_caps = '3D', rad, 10, 24, True
    if soft:
        s = cu.splines.new('BEZIER')
        s.bezier_points.add(len(points) - 1)
        for i, (p, q) in enumerate(zip(s.bezier_points, points)):
            p.co, p.handle_left_type, p.handle_right_type = q, 'AUTO', 'AUTO'
            if taper: p.radius = taper[i]
    else:
        s = cu.splines.new('POLY')
        s.points.add(len(points) - 1)
        for p, q in zip(s.points, points): p.co = (*q, 1)
    s.use_cyclic_u = closed
    o = bpy.data.objects.new('tube', cu)
    bpy.context.collection.objects.link(o)
    return _finish(o, mat, loc, rot)


def slab(outline, depth, mat, loc=(0, 0, 0), rot=(0, 0, 0), r=0.04, holes=(), soft=False):
    """A flat outline in the X-Z plane, pushed back along Y, with rounded edges. Outlines are lists of (x, z)."""
    cu = bpy.data.curves.new('slab', 'CURVE')
    cu.dimensions, cu.fill_mode, cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.offset, cu.resolution_u = '2D', 'BOTH', max(0.001, depth / 2 - r), r, 5, -r, 24
    for ln in [outline, *holes]:
        s = cu.splines.new('BEZIER' if soft else 'POLY')
        if soft:
            s.bezier_points.add(len(ln) - 1)
            for p, q in zip(s.bezier_points, ln): p.co, p.handle_left_type, p.handle_right_type = (q[0], q[1], 0), 'AUTO', 'AUTO'
        else:
            s.points.add(len(ln) - 1)
            for p, q in zip(s.points, ln): p.co = (q[0], q[1], 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new('slab', cu)
    bpy.context.collection.objects.link(o)
    _finish(o, mat, loc)
    o.rotation_mode = 'XYZ'
    o.rotation_euler = (math.radians(90), 0, 0)
    if any(rot):
        o.rotation_euler = (Euler([math.radians(a) for a in rot]).to_matrix() @ Euler((math.radians(90), 0, 0)).to_matrix()).to_euler()
    return o


def puffed(outline, depth, mat, loc=(0, 0, 0), rings=24):
    """An outline blown up like a balloon: full in the middle, closing to a seam along its edge."""
    n, vs, fs = len(outline), [], []
    for k in range(rings + 1):
        a = math.pi * (k / rings - 0.5)
        vs += [(x * math.cos(a), depth * math.sin(a), z * math.cos(a)) for x, z in outline]
    for k in range(rings): fs += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    me = bpy.data.meshes.new('puffed')
    me.from_pydata(vs, [], fs)
    o = bpy.data.objects.new('puffed', me)
    bpy.context.collection.objects.link(o)
    o.modifiers.new('w', 'WELD').merge_threshold = 0.0005
    return _finish(o, mat, loc)


def arc(cx, cz, r, a0, a1, n=40):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def rrect(w, h, r, x=0, z=0):
    a, b = w / 2 - r, h / 2 - r
    return arc(x + a, z + b, r, 0, 90, 10) + arc(x - a, z + b, r, 90, 180, 10) + arc(x - a, z - b, r, 180, 270, 10) + arc(x + a, z - b, r, 270, 360, 10)


def arch(w, h, x=0, z=0):
    return [(x - w / 2, z)] + [(x + w / 2, z)] + arc(x, z + h - w / 2, w / 2, 0, 180)


def letters(text, size, depth, mat, font, loc=(0, 0, 0), rot=(0, 0, 0), r=0.03):
    cu = bpy.data.curves.new('text', 'FONT')
    cu.body, cu.size, cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.align_x, cu.resolution_u = text, size, depth / 2, r, 4, 'CENTER', 16
    cu.offset = -r * 0.5
    cu.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new('text', cu)
    bpy.context.collection.objects.link(o)
    return _finish(o, mat, loc, (90 + rot[0], rot[1], rot[2]))


def group(objs, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    e = bpy.data.objects.new('group', None)
    bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent = e
    e.location, e.rotation_euler, e.scale = loc, [math.radians(a) for a in rot], (scale,) * 3
    return e


# ---------- sets: a seamless backdrop and its lights ----------
#            backdrop   gloss  key light (colour, power)  left rim            right rim           ambient
SETS = {
    'night': ('#0a0c1e', 0.32, ('#ffffff', 460), ('#5a68ff', 900), ('#c9cfff', 420), ('#141a4a', 0.55)),
    'indigo': ('#28329a', 0.42, ('#ffffff', 430), ('#b4baf0', 420), ('#ffffff', 340), ('#8f98dd', 0.42)),
    'lavender': ('#aab2f2', 0.6, ('#ffffff', 640), ('#ffffff', 240), ('#8f9bff', 300), ('#d7dcff', 0.6)),
    'pearl': ('#e6e8f5', 0.55, ('#ffffff', 620), ('#dfe3ff', 200), ('#9aa5ff', 240), ('#f2f3ff', 0.62)),
    'dusk': ('#c3c6ee', 0.6, ('#ffe0d2', 520), ('#ff9a78', 620), ('#4452ff', 620), ('#c5c9ff', 0.42)),
    'ember': ('#0d0f26', 0.34, ('#fff1ea', 260), ('#ff7d55', 620), ('#5a68ff', 900), ('#161b4c', 0.55)),
}


def _light(loc, target, size, col, power):
    d = bpy.data.lights.new('l', 'AREA')
    d.shape, d.size, d.size_y, d.color, d.energy = 'RECTANGLE', size[0], size[1], rgb(col)[:3], power
    o = bpy.data.objects.new('l', d)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    return o


def _backdrop(col, rough):
    pts = [(-9, 0), (3.2, 0)] + [(3.2 + 2.6 * math.sin(math.radians(a)), 2.6 - 2.6 * math.cos(math.radians(a))) for a in range(6, 91, 6)] + [(5.8, 12)]
    vs = [(x, y, z) for x in (-16, 16) for y, z in pts]
    n = len(pts)
    me = bpy.data.meshes.new('sweep')
    me.from_pydata(vs, [], [(i, n + i, n + i + 1, i + 1) for i in range(n - 1)])
    o = bpy.data.objects.new('sweep', me)
    bpy.context.collection.objects.link(o)
    return _finish(o, _mat(f'sweep{col}', Base_Color=rgb(col), Roughness=rough, Specular_IOR_Level=0.45))


def svg_outline(d, k=0.01, n=24):
    """An SVG path (M L C A Z, circular arcs) as an outline for slab(): y is flipped, k scales it."""
    import re
    t = re.findall(r'[MLCAZ]|-?\d*\.?\d+', d)
    i, cmd, p, out = 0, None, (0, 0), []
    while i < len(t):
        if t[i].isalpha(): cmd, i = t[i], i + 1
        if cmd == 'Z': continue
        take = {'M': 2, 'L': 2, 'C': 6, 'A': 7}[cmd]
        v, i = [float(x) for x in t[i:i + take]], i + take
        q = (v[-2], v[-1])
        if cmd == 'C':
            for j in range(1, n + 1):
                u = j / n
                out.append(tuple((1 - u) ** 3 * p[a] + 3 * (1 - u) ** 2 * u * v[a] + 3 * (1 - u) * u * u * v[2 + a] + u ** 3 * q[a] for a in (0, 1)))
        elif cmd == 'A':
            r, big, sweep = v[0], v[3], v[4]
            mx, my, dx, dy = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, q[0] - p[0], q[1] - p[1]
            dist = math.hypot(dx, dy)
            h = math.sqrt(max(0, r * r - dist * dist / 4)) * (1 if big != sweep else -1)
            cx, cy = mx - dy / dist * h, my + dx / dist * h
            a0, a1 = math.atan2(p[1] - cy, p[0] - cx), math.atan2(q[1] - cy, q[0] - cx)
            if sweep and a1 < a0: a1 += 2 * math.pi
            if not sweep and a1 > a0: a1 -= 2 * math.pi
            out += [(cx + r * math.cos(a0 + (a1 - a0) * j / n), cy + r * math.sin(a0 + (a1 - a0) * j / n)) for j in range(1, n + 1)]
        else: out.append(q)
        p = q
    pts = [(x * k, -y * k) for x, y in out]
    return [q for j, q in enumerate(pts) if math.dist(q, pts[j - 1]) > 1e-4]


def begin():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def shoot(path, mood, turn=0, fit=(3.0, 2.25), lift=0.0, size=(960, 640), samples=64, height=2.6, zoom=1.0, fixed=False, aim=None):
    """Frame everything built so far, light it, render it. The subject is scaled to `fit` (width, height) around the centre,
    because the site crops the same picture to 2:1, 3:2 and nearly square."""
    sc = bpy.context.scene
    subject = [o for o in bpy.context.collection.objects if o.parent is None]
    hub = group(subject, rot=(0, 0, turn))
    bpy.context.view_layer.update()
    if not fixed:
        dg = bpy.context.evaluated_depsgraph_get()
        lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
        for o in list(bpy.context.collection.objects):
            if o.type not in ('MESH', 'CURVE', 'FONT'): continue
            ev = o.evaluated_get(dg)
            for v in ev.to_mesh().vertices:
                w = ev.matrix_world @ v.co
                lo, hi = Vector(map(min, lo, w)), Vector(map(max, hi, w))
            ev.to_mesh_clear()
        s = min(fit[0] / (hi.x - lo.x), fit[1] / (hi.z - lo.z)) * zoom
        hub.scale = (s,) * 3
        hub.location = (-(lo.x + hi.x) / 2 * s, -(lo.y + hi.y) / 2 * s, -lo.z * s + lift + 0.002)
        tall = (hi.z - lo.z) * s + lift
    else:
        tall = 2.2

    bg, gloss, key, left, right, amb = SETS[mood]
    _backdrop(bg, gloss)
    _light((2.6, -4.6, 6.2), (0, 0, 0.8), (3.2, 3.2), *key)
    _light((-5.4, 1.4, 3.0), (0, 0, 1.0), (1.2, 4.6), *left)
    _light((5.6, 0.6, 2.4), (0, 0, 1.0), (0.9, 4.2), *right)
    wd = bpy.data.worlds.new('w')
    sc.world = wd
    wd.use_nodes = True
    wd.node_tree.nodes['Background'].inputs[0].default_value = rgb(amb[0])
    wd.node_tree.nodes['Background'].inputs[1].default_value = amb[1]

    cam = bpy.data.cameras.new('c')
    cam.lens = 70
    co = bpy.data.objects.new('c', cam)
    bpy.context.collection.objects.link(co)
    look = Vector(aim or (0, 0, tall / 2))
    co.location = (0, -10.2, height + look.z * 0.55)
    co.rotation_euler = (look - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = co

    sc.render.engine = 'CYCLES'
    cy = sc.cycles
    cy.device, cy.samples, cy.use_adaptive_sampling, cy.adaptive_threshold = 'CPU', samples, True, 0.06
    cy.adaptive_min_samples = 8
    cy.use_denoising, cy.denoiser = True, 'OPENIMAGEDENOISE'
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.transparent_max_bounces = 8, 2, 3, 8, 6
    cy.caustics_reflective = cy.caustics_refractive = False
    cy.sample_clamp_indirect = 4
    sc.render.threads_mode = 'FIXED'
    sc.render.threads = 3                                       # leave one for whoever is using the computer
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = *size, 100
    sc.view_settings.view_transform = 'Khronos PBR Neutral'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
