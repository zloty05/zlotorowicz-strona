# Renderuje izometryczne grafiki realizacji w Blenderze -> assets-src/projects/<slug>.png
# Styl jak w docs/prompty-grafiki-jasne.md: kremowe bryly, zloto jako material, miekkie cienie.
#
# Uruchom (jedna scena na proces, mozna puscic kilka naraz):
#   blender -b --factory-startup -P scripts/render-project-images.py -- <slug> [szerokosc] [probki] [katalog]
# Potem: npm run graphics
#
# Uklad: P(u, v, z) - u w prawo na ekranie, v w glab, z w gore. Bryly stoja rownolegle
# do osi swiata, wiec kamera widzi ich gore, lewa scianke (-y) i prawa scianke (+x).
import math
import os
import random
import sys

import bpy
from mathutils import Euler, Matrix, Vector

args = sys.argv[sys.argv.index('--') + 1:]
SLUG = args[0]
WIDTH = int(args[1]) if len(args) > 1 else 1280
SAMPLES = int(args[2]) if len(args) > 2 else 64
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = args[3] if len(args) > 3 else os.path.join(ROOT, 'assets-src', 'projects')
LAMPA_STL = os.environ.get('LAMPA_STL', 'C:/dev/Lampka/obudowa')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
S = math.sqrt(0.5)


def P(u, v, z=0.0):
    return Vector((S * (u - v), S * (u + v), z))


def material(name, rgb, rough, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


CREAM = material('cream', srgb('EBE6DD'), 0.6)
GREY = material('grey', srgb('C4BCAE'), 0.65)
DARK = material('dark', srgb('80796E'), 0.6)
GOLD = material('gold', srgb('C4922A'), 0.38, 0.35)


def finish(o, mat, bevel=0.05, smooth=True):
    o.data.materials.clear()
    o.data.materials.append(mat)
    if bevel:
        m = o.modifiers.new('b', 'BEVEL')
        m.width, m.segments, m.limit_method = bevel, 4, 'ANGLE'
    if smooth and o.type == 'MESH':
        for p in o.data.polygons:
            p.use_smooth = True
        w = o.modifiers.new('n', 'WEIGHTED_NORMAL')
        w.keep_sharp = True
    return o


def box(pos, size, mat=CREAM, bevel=0.05, rot=(0, 0, 0)):
    """pos = srodek podstawy bryly."""
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.data.transform(Matrix.Diagonal((*size, 1)))
    o.data.transform(Matrix.Translation((0, 0, size[2] / 2)))
    o.location, o.rotation_euler = pos, rot
    return finish(o, mat, bevel)


def cyl(pos, r, h, mat=CREAM, axis='z', bevel=0.04):
    """axis: 'z' stoi; 'y' to dysk zwrocony ku lewej sciance. pos = srodek bryly."""
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=96, location=pos)
    o = bpy.context.object
    if axis == 'y':
        o.rotation_euler = (math.pi / 2, 0, 0)
    if axis == 'x':
        o.rotation_euler = (0, math.pi / 2, 0)
    return finish(o, mat, bevel)


def ball(pos, r, mat=CREAM):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=64, ring_count=32, location=pos)
    return finish(bpy.context.object, mat, 0)


def prism(pts, depth, pos, mat, plane='xz', bevel=0.04):
    """Wielokat 2D wyciagniety na grubosc. plane 'xz' = tarcza zwrocona ku -y."""
    n = len(pts)
    area = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    if area < 0:
        pts = pts[::-1]
    verts = [(a, b, 0) for a, b in pts] + [(a, b, depth) for a, b in pts]
    faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    faces += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new('p')
    me.from_pydata(verts, [], faces)
    o = bpy.data.objects.new('p', me)
    scene.collection.objects.link(o)
    o.location = pos
    if plane == 'xz':
        o.rotation_euler = (math.pi / 2, 0, 0)
    return finish(o, mat, bevel)


def line(points, r=0.045, mat=GOLD, round_=0.35):
    """Zloty przewod po lamanej, z zaokraglonymi zalamaniami."""
    pts = [Vector(p) for p in points]
    path = [pts[0]]
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        d = min(round_, (a - b).length / 2, (c - b).length / 2)
        p, q = b + (a - b).normalized() * d, b + (c - b).normalized() * d
        for i in range(9):
            t = i / 8
            path.append(p * (1 - t) ** 2 + b * 2 * t * (1 - t) + q * t * t)
    path.append(pts[-1])
    cu = bpy.data.curves.new('l', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', r, 6
    sp = cu.splines.new('POLY')
    sp.points.add(len(path) - 1)
    for s, p in zip(sp.points, path):
        s.co = (*p, 1)
    o = bpy.data.objects.new('l', cu)
    scene.collection.objects.link(o)
    cu.materials.append(mat)
    return o


def panel(pos, w, h, t=0.16, mat=CREAM):
    """Stojaca karta zwrocona ku lewej (-y). Zwraca funkcje kladaca element na froncie."""
    box(pos, (w, t, h), mat, 0.05)

    def on(x, z, sx, sz, m=GREY, d=0.05):
        return box(Vector(pos) + Vector((x, -t / 2 - d / 2 + 0.01, z - sz / 2)), (sx, d, sz), m, 0.02)
    return on


def rounded(w, h, r, tail=None):
    pts = []
    for cx, cy, a0 in ((w - r, r, -90), (w - r, h - r, 0), (r, h - r, 90), (r, r, 180)):
        for i in range(13):
            a = math.radians(a0 + 90 * i / 12)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    if tail:
        pts += tail
    return pts


def wave(pos, heights, mat, step=0.3, w=0.13, d=0.1):
    x0 = -step * (len(heights) - 1) / 2
    for i, h in enumerate(heights):
        box(Vector(pos) + Vector((x0 + i * step, 0, -h / 2)), (w, d, h), mat, 0.045)


def star(r, k=0.45, n=5):
    return [((r if i % 2 == 0 else r * k) * math.sin(math.pi * i / n),
             (r if i % 2 == 0 else r * k) * math.cos(math.pi * i / n)) for i in range(2 * n)]


# ---------------------------------------------------------------- sceny

def klientai():
    """Handlowiec i klient AI: dwa dymki rozmowy, obok karta z ocena."""
    def bubble(pos, w, h, mat, bars, left):
        tail = [(0.55, 0.0), (0.45, -0.75), (1.3, 0.0)] if left else \
               [(w - 1.3, 0.0), (w - 0.45, -0.75), (w - 0.55, 0.0)]
        prism(rounded(w, h, 0.5, tail), 0.5, pos, mat, bevel=0.07)
        wave(Vector(pos) + Vector((w / 2, -0.52, h / 2)), bars,
             CREAM if mat is GOLD else DARK)
    bubble(P(-6.7, 0.6, 1.0), 3.9, 2.3, CREAM, [0.35, 0.8, 1.2, 0.7, 1.35, 0.9, 0.5, 0.3], True)
    bubble(P(-2.5, 0.4, 0.95), 3.9, 2.3, GOLD, [0.4, 0.7, 1.3, 1.0, 0.55, 1.15, 0.65, 0.35], False)
    base = P(4.9, -0.6)
    on = panel(base, 3.4, 4.5, 0.2)
    on(-0.55, 4.0, 1.7, 0.16, DARK)
    for i, f in enumerate((0.85, 0.6, 0.95, 0.45, 0.72)):
        z = 3.3 - i * 0.56
        on(-0.95, z, 0.9, 0.12)
        on(0.5, z, 1.7, 0.2, GREY)
        on(0.5 - 1.7 * (1 - f) / 2, z, 1.7 * f, 0.2, GOLD, 0.1)
    for u in (1.35, 1.85, 2.35):   # trzy punkty: rozmowa przechodzi w ocene
        ball(P(u, -0.6, 1.75), 0.11, GOLD)


def lampa():
    """Prawdziwa obudowa z plikow STL, rozstrzelona: podstawa, plytka, pokrywa + tasma LED."""
    k = 0.105
    origin = P(-3.5, -1.7)

    def stl(name, matrix, mat):
        bpy.ops.wm.stl_import(filepath=f'{LAMPA_STL}/{name}')
        o = bpy.context.object
        o.data.transform(matrix)
        o.data.transform(Matrix.Scale(k, 4))
        o.location = origin
        finish(o, mat, 0, smooth=False)
    stl('obudowa_podstawa.stl', Matrix.Identity(4), CREAM)
    stl('obudowa_pokrywa.stl', Matrix.Translation((0, 0, 45)) @ Matrix.Rotation(math.pi, 4, 'X'), CREAM)

    def part(x0, y0, x1, y1, z, h, mat, bevel=0.02):
        c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, z)) * k
        box(origin + c, ((x1 - x0) * k, (y1 - y0) * k, h * k), mat, bevel)
    z = 17.0
    part(0, 0, 31.5, 34, z, 1.6, GOLD, 0.03)
    t = z + 1.6
    part(17, 17.8, 30.2, 28.4, t, 2.2, CREAM)          # ESP32-C6
    part(18, 18.8, 27.0, 27.4, t + 2.2, 0.25, GREY)
    part(1.6, 0.4, 3.6, 14.4, t, 4.4, CREAM)           # zlaczki
    part(5.8, 0.4, 12.6, 14.4, t, 4.4, CREAM)
    part(14.6, 0.4, 25.2, 14.4, t, 4.4, CREAM)
    for x in (2.6, 7.4, 11.1, 16.2, 19.9, 23.6):
        part(x - 0.7, 7.6, x + 0.7, 12.6, t + 4.4, 0.35, GREY, 0.01)
    for x, y, a, b in ((27, 4, 29.5, 7), (27, 9, 29.5, 11.5), (4, 20.5, 6.5, 22.5), (8.6, 17, 11, 20),
                       (6.4, 23.6, 8.8, 26.6), (9.5, 24, 11.2, 26.8), (2, 24.5, 3.6, 27.5),
                       (12.4, 20, 14.4, 22), (12.4, 24, 14, 26), (1, 30, 4, 33)):
        part(x, y, a, b, t, 1.3, DARK if (x > 26 or x < 2) else GREY, 0.01)

    # przewod i tasma LED: zwoj po prawej
    def strip(pt_fn, n, z0=0.0, h=0.42):
        me = bpy.data.meshes.new('s')
        pts = [pt_fn(i / n) for i in range(n + 1)]
        v = [(p.x, p.y, z0) for p in pts] + [(p.x, p.y, z0 + h) for p in pts]
        f = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]
        me.from_pydata(v, [], f)
        o = bpy.data.objects.new('s', me)
        scene.collection.objects.link(o)
        m = o.modifiers.new('s', 'SOLIDIFY')
        m.thickness, m.offset = 0.06, 0
        finish(o, CREAM, 0, True)
        return pts
    c = P(4.3, 0.3)

    def spiral(t_):
        a = math.radians(260) + t_ * 2 * math.pi * 3.0
        r = 2.35 - t_ * 1.35
        return c + Vector((math.cos(a) * r, math.sin(a) * r, 0))
    n = 720
    strip(spiral, n)
    for i in range(3, 250, 11):
        p, q = spiral(i / n), spiral((i + 1) / n)
        d = (q - p).normalized()
        out = Vector((d.y, -d.x, 0))
        box(p + out * 0.05 + Vector((0, 0, 0.11)), (0.16, 0.07, 0.2), GOLD, 0.01,
            (0, 0, math.atan2(d.y, d.x)))
    start = spiral(0)
    end = origin + Vector((19.9 * k, -1.9 * k, 6.0 * k))
    line([end, end + Vector((0, -0.45, 0)), (end.x, end.y - 0.95, 0.06), (3.9, end.y - 0.95, 0.06),
          (3.9, -0.6, 0.06), (start.x, 0.1, 0.06), start + Vector((0, 0, 0.12))], 0.05, GOLD, 0.6)


def bajkomowka():
    """Glos rodzica (mikrofon) -> zlota fala -> otwarta ksiazka z ksiezycem."""
    m = P(-5.6, -0.3)
    cyl(m + Vector((0, 0, 0.12)), 0.95, 0.24)
    cyl(m + Vector((0, 0, 1.0)), 0.1, 1.7, GREY)
    cyl(m + Vector((0, 0, 2.05)), 0.42, 0.7, CREAM, bevel=0.08)
    cyl(m + Vector((0, 0, 2.48)), 0.6, 0.16, GREY)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.62, segments=64, ring_count=32,
                                         location=m + Vector((0, 0, 3.05)))
    head = bpy.context.object
    head.scale = (1, 1, 1.15)
    finish(head, CREAM, 0)
    for z, r in ((2.8, 0.61), (3.05, 0.635), (3.3, 0.6)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.028,
                                         major_segments=96, location=m + Vector((0, 0, z)))
        finish(bpy.context.object, GREY, 0)
    hs = [0.4, 0.8, 1.5, 0.95, 1.9, 1.25, 0.7, 1.45, 0.9, 0.5, 0.3]
    for i, h in enumerate(hs):
        cyl(P(-3.75 + i * 0.4, -0.35, 1.55), 0.09, h, GOLD, bevel=0.08)

    # ksiazka: przekroj stron wyciagniety wzdluz osi y
    b = P(4.1, -0.9)
    depth, half = 3.5, 2.35
    box(b, (half * 2 + 0.25, depth + 0.25, 0.12), GREY, 0.04)

    def page(side):
        top = []
        for i in range(25):
            t = i / 24
            top.append((side * t * half, 0.16 + 0.55 * math.sin(math.pi * min(1, t * 0.9 + 0.12)) ** 0.8 * (1 - 0.35 * t)))
        prof = top + [(side * half, 0.12), (0, 0.12)]
        prism(prof, depth, b + Vector((0, depth / 2, 0)), CREAM, bevel=0.015)

        def height(x):
            t = abs(x) / half
            return 0.16 + 0.55 * math.sin(math.pi * min(1, t * 0.9 + 0.12)) ** 0.8 * (1 - 0.35 * t)
        for r in range(7):
            y = 1.2 - r * 0.38
            x1 = 1.95 if r not in (3, 6) else 1.3
            pts = [b + Vector((side * (0.45 + (x1 - 0.45) * i / 12), y, height(0.45 + (x1 - 0.45) * i / 12) + 0.012))
                   for i in range(13)]
            line(pts, 0.03, GREY, 0.01)
    page(-1)
    page(1)
    # ksiezyc: dwa luki, tarcza ku kamerze
    R, moon = 0.95, []
    for i in range(49):
        a = math.radians(50 + 260 * i / 48)
        moon.append((R * math.cos(a), R * math.sin(a)))
    a0, a1 = moon[0], moon[-1]
    cx, r2 = 0.42, math.hypot(a0[0] - 0.42, a0[1])
    s0, s1 = math.atan2(a1[1], a1[0] - cx) + 2 * math.pi, math.atan2(a0[1], a0[0] - cx)
    for i in range(1, 40):
        a = s0 + (s1 - s0) * i / 40
        moon.append((cx + r2 * math.cos(a), r2 * math.sin(a)))
    o = prism(moon, 0.3, P(4.0, -0.6, 3.0), GOLD, bevel=0.06)
    o.rotation_euler = (math.pi / 2, 0, math.radians(35))
    for u, v, z, r in ((5.6, -0.6, 3.6, 0.3), (2.55, -0.5, 2.6, 0.22), (5.35, -0.8, 2.1, 0.19)):
        s = prism(star(r), 0.13, P(u, v, z), GREY, bevel=0.03)
        s.rotation_euler = (math.pi / 2, 0, math.radians(35))


def studio_kursow():
    """Sterownik -> ekran z nagraniem -> karty dokumentacji krok po kroku."""
    c = P(-5.6, -0.2)
    box(c + Vector((0, 0.35, 0.9)), (3.4, 0.12, 0.5), GREY, 0.02)
    for i in range(6):
        w = 0.95 if i == 0 else 0.42
        x = -1.3 if i == 0 else -0.55 + (i - 1) * 0.47
        box(c + Vector((x, -0.25, 0)), (w, 1.05, 2.3), CREAM, 0.04)
        for j in range(4):
            box(c + Vector((x, -0.79, 1.75 - j * 0.42)), (w * 0.55, 0.05, 0.2), GREY if j else DARK, 0.01)
    s = P(0.1, -0.1)
    box(s, (1.9, 1.3, 0.14))
    box(s + Vector((0, 0.15, 0.1)), (0.5, 0.2, 0.9))
    f = s + Vector((0, 0, 0.8))
    box(f, (4.6, 0.26, 3.0), CREAM, 0.08)
    box(f + Vector((0, -0.13, 0.42)), (4.2, 0.05, 2.38), GREY, 0.03)
    cyl(f + Vector((0, -0.2, 1.68)), 0.72, 0.16, GOLD, 'y', 0.05)
    prism([(-0.22, -0.34), (-0.22, 0.34), (0.38, 0)], 0.1, f + Vector((0, -0.26, 1.68)), CREAM, bevel=0.03)
    box(f + Vector((0, -0.17, 0.6)), (3.7, 0.05, 0.1), CREAM, 0.02)
    box(f + Vector((-0.95, -0.2, 0.6)), (1.8, 0.07, 0.1), GOLD, 0.02)
    line([P(-3.85, -1.1, 0.05), P(-3.0, -1.6, 0.05), P(-1.9, -1.6, 0.05), P(-1.2, -0.95, 0.05)])
    line([P(1.6, -0.75, 0.05), P(2.3, -1.3, 0.05), P(3.3, -1.3, 0.05)])
    for i in range(4):
        on = panel(P(4.5 + i * 0.62, -1.3 + i * 0.95), 2.0, 2.7, 0.12)
        on(0, 2.1, 1.55, 0.75, GREY)
        for j in range(4):
            on(-0.68, 1.35 - j * 0.3, 0.16, 0.16, DARK)
            on(0.15, 1.35 - j * 0.3, 1.2 if j != 3 else 0.8, 0.09, GREY)


def multiplatform():
    """Jedna zlota platforma, na niej moduly: terminy, kursy, egzaminy, certyfikaty."""
    o = P(0, 0.4)
    L, W = 6.4, 6.4
    box(o, (L, W, 0.5), GOLD, 0.1)
    top = o + Vector((0, 0, 0.5))
    q = 1.62
    for x in (-q, q):
        for y in (-q, q):
            box(top + Vector((x, y, 0)), (2.9, 2.9, 0.16), CREAM, 0.05)
    z = 0.16
    # kalendarz (lewy przod)
    a = top + Vector((-q, -q - 0.1, z))
    on = panel(a, 2.2, 2.0, 0.2)
    on(0, 1.72, 2.2, 0.34, DARK)
    for r in range(3):
        for c in range(5):
            on(-0.8 + c * 0.4, 1.2 - r * 0.42, 0.26, 0.26, GOLD if (r, c) == (1, 3) else GREY)
    # ekran kursu (prawy przod)
    b = top + Vector((q, -q - 0.1, z))
    on = panel(b, 2.3, 1.7, 0.2)
    on(0, 0.9, 1.95, 1.3, GREY)
    prism([(-0.25, -0.36), (-0.25, 0.36), (0.4, 0)], 0.1, b + Vector((0, -0.14, 0.92)), GOLD, bevel=0.03)
    # egzamin: lista z zaznaczeniami (lewy tyl)
    c_ = top + Vector((-q, q, z))
    on = panel(c_, 2.0, 3.3, 0.2)
    for i in range(5):
        on(-0.65, 2.85 - i * 0.52, 0.28, 0.28, GOLD if i in (0, 1, 3) else GREY)
        on(0.25, 2.85 - i * 0.52, 1.1, 0.12, GREY)
    # certyfikat z pieczecia (prawy tyl)
    d = top + Vector((q, q, z))
    on = panel(d, 2.5, 2.7, 0.2)
    on(0, 2.25, 1.5, 0.18, DARK)
    for i in range(3):
        on(0, 1.8 - i * 0.28, 1.9 - 0.3 * (i == 2), 0.09)
    cyl(d + Vector((0.7, -0.16, 0.62)), 0.33, 0.14, GOLD, 'y', 0.04)
    # osobne adresy klientow: male kafle polaczone z platforma
    for u, v in ((-6.4, 1.7), (-6.0, -1.9), (6.4, 1.7), (6.0, -1.9)):
        side = -1 if u < 0 else 1
        p = P(u, v)
        box(p, (1.2, 1.2, 0.8), CREAM, 0.08)
        box(p + Vector((0, 0, 0.8)), (0.75, 0.75, 0.12), GREY, 0.03)
        line([P(u - side * 0.75, v, 0.05), P(side * 3.6, v * 0.45 + 0.2, 0.05), P(side * 2.9, v * 0.3 + 0.3, 0.05)])


SCENES = {'klientai': klientai, 'lampa-zar': lampa, 'bajkomowka': bajkomowka,
          'studio-kursow': studio_kursow, 'multiplatform': multiplatform}
SCENES[SLUG]()

# ---------------------------------------------------------------- podloga, swiatlo, kamera
bpy.ops.mesh.primitive_plane_add(size=200)
floor = bpy.context.object
floor.is_shadow_catcher = True

world = bpy.data.worlds.new('w')
scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (1.0, 0.985, 0.96, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 0.78


def sun(energy, angle, rot):
    l = bpy.data.lights.new('s', 'SUN')
    l.energy, l.angle = energy, math.radians(angle)
    l.color = (1.0, 0.97, 0.92)
    o = bpy.data.objects.new('s', l)
    o.rotation_euler = rot
    scene.collection.objects.link(o)


# z lewej-gory; cien pada w prawo
direction = P(0.75, 0.35, -1.25)
sun(1.05, 28, direction.to_track_quat('-Z', 'Y').to_euler())

SHIFT = {'klientai': 1.75, 'lampa-zar': 1.25, 'bajkomowka': 1.6, 'studio-kursow': 1.4, 'multiplatform': 1.3}
SCALE = {'multiplatform': 17.0, 'lampa-zar': 17.0}
cam = bpy.data.cameras.new('c')
cam.type, cam.ortho_scale, cam.clip_end = 'ORTHO', SCALE.get(SLUG, 16.6), 200
co = bpy.data.objects.new('c', cam)
co.rotation_euler = Euler((math.radians(60), 0, math.radians(45)))
back = co.rotation_euler.to_matrix() @ Vector((0, 0, 1))
co.location = P(1.3 if SLUG == 'lampa-zar' else 0, 0, SHIFT[SLUG]) + back * 60
scene.collection.objects.link(co)
scene.camera = co

scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.render.threads_mode = 'FIXED'
scene.render.threads = int(os.environ.get('RENDER_THREADS', '2'))
scene.render.resolution_x, scene.render.resolution_y = WIDTH, WIDTH * 9 // 16
scene.render.film_transparent = True
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
os.makedirs(OUT, exist_ok=True)
scene.render.filepath = os.path.abspath(os.path.join(OUT, f'{SLUG}.png'))
bpy.ops.render.render(write_still=True)
