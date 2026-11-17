"""Builds the Tirana scene from tirana-geo.json (prepare.py) and renders the website's scroll-story frames.

blender -b -P scene.py -- <geo.json> <out_dir> [--test F,F,..] [--stills] [--size PX] [--samples N] [--fstop F] [--engine EEVEE|CYCLES]
"""
import bpy, bmesh, json, math, sys
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:]
GEO, OUT = argv[0], argv[1]
TEST = [int(f) for f in argv[argv.index('--test') + 1].split(',')] if '--test' in argv else None   # e.g. --test 1,48,96
SIZE = int(argv[argv.index('--size') + 1]) if '--size' in argv else 2560   # width; frames are 16:10
ENGINE = argv[argv.index('--engine') + 1] if '--engine' in argv else 'CYCLES'
SAMPLES = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 48
FRAMES = 96
RADIUS = 820          # the city fades into the page colour beyond this
LOOP = 288            # frames rendered: the story's 96 stretched over a 12 s loop at 24 fps
# The camera makes one full, even turn round the centre per loop, so the last frame runs into the first:
# where it starts (azimuth from the centre, 0 = east, -90 = south), its elevation and its distance.
AZ0, EL, DIST = -100, 32, 2800
SHIFT_Y = -0.075       # lens shift: the city sits low in the frame, like an island; the page sets its headline above it
FSTOP = float(argv[argv.index('--fstop') + 1]) if '--fstop' in argv else 0.012   # small, for a light tilt-shift at city scale
SUN, SKY, SUN_TILT, EXPOSURE = 6.0, 0.5, 68, 0.3   # tilt from straight down: 68 = sun 22 degrees up
GLOW = 9000           # W; the runner's light on the street

import os
os.makedirs(OUT, exist_ok=True)
geo = json.load(open(GEO))
story = geo['story']


def hexrgb(h, a=1.0):
    h = h.lstrip('#')
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


PAGE = '#073F3A'      # page background; encode.py lays the transparent frames on it
# The city wears the brand: real materials, Vitalis hues (deep green, logo teal, mint, paper white).
GROUND = '#5FA89C'    # pavement between buildings, as brand teal
ROAD = '#0C4741'      # asphalt, as dark green
PARK = '#2E8C6C'
WATER = '#0A4E5A'
# Painted plaster, one colour per building: paper whites and mints, a few teals
PLASTER = ['#F7F5F0', '#EEF3F0', '#DCEBE6', '#C9E2DB', '#F2EEE6', '#BFD8D5', '#E4ECE8', '#9FE3D8', '#F7F5F0', '#D3E4DE', '#8CCABF', '#E9F0ED']
ROOFS = ((0.0, '#0E8B7F'), (0.3, '#8FA7A2'), (0.58, '#CBD8D4'), (0.8, '#0C5D57'))   # logo teal, slate, pale concrete, deep green
CARS = ['#F7F5F0', '#C9D6D2', '#8FA39F', '#13201F', '#0C5D57', '#F7F5F0', '#5B6F6C', '#9FE3D8']
SOS = '#E14545'
R1 = '#FFFFFF'
R2 = '#FFC24B'


# ---------- reset ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, LOOP


def material(name, color, rough=0.6, emission=None, strength=0.0, fade=True, alpha=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = hexrgb(color)
    bsdf.inputs['Roughness'].default_value = rough
    if emission:
        bsdf.inputs['Emission Color'].default_value = hexrgb(emission)
        bsdf.inputs['Emission Strength'].default_value = strength
    out = nt.nodes['Material Output']
    if fade:
        # Distance from the centre on the ground plane -> transparent, so the city melts into the page.
        geo_n = nt.nodes.new('ShaderNodeNewGeometry')
        sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(geo_n.outputs['Position'], sep.inputs[0])
        comb = nt.nodes.new('ShaderNodeCombineXYZ')
        nt.links.new(sep.outputs['X'], comb.inputs['X'])
        nt.links.new(sep.outputs['Y'], comb.inputs['Y'])
        length = nt.nodes.new('ShaderNodeVectorMath'); length.operation = 'LENGTH'
        nt.links.new(comb.outputs[0], length.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
        mr.inputs['From Min'].default_value = RADIUS * 0.64
        mr.inputs['From Max'].default_value = RADIUS
        nt.links.new(length.outputs['Value'], mr.inputs['Value'])
        bg = nt.nodes.new('ShaderNodeBsdfTransparent')
        mix = nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(mr.outputs['Result'], mix.inputs['Fac'])
        nt.links.new(bsdf.outputs['BSDF'], mix.inputs[1])
        nt.links.new(bg.outputs['BSDF'], mix.inputs[2])
        nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    if alpha is not None:
        bsdf.inputs['Alpha'].default_value = alpha
        try: m.surface_render_method = 'BLENDED'
        except AttributeError: m.blend_method = 'BLEND'
    return m


def nodes(m):
    """(node(kind, op, *inputs), link) for building small shader graphs on material m."""
    nt = m.node_tree
    def node(kind, op=None, *vals):
        n = nt.nodes.new(kind)
        if op: n.operation = op
        for i, v in enumerate(vals):
            if v is not None: n.inputs[i].default_value = v
        return n
    return node, nt.links.new


def swatches(node, colors):
    """A colour ramp with hard steps: one of `colors` per equal slice of 0..1."""
    ramp = node('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    for i, c in enumerate(colors):
        e = ramp.color_ramp.elements[i] if i < 2 else ramp.color_ramp.elements.new(i / len(colors))
        e.position = i / len(colors); e.color = hexrgb(c)
    return ramp


def noisy(m, a, b, scale):
    """Base colour wobbling between a and b over world space: worn asphalt, patchy grass."""
    node, link = nodes(m)
    tex = node('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = scale; tex.inputs['Detail'].default_value = 6
    g = node('ShaderNodeNewGeometry'); link(g.outputs['Position'], tex.inputs['Vector'])
    mix = node('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs['A'].default_value = hexrgb(a); mix.inputs['B'].default_value = hexrgb(b)
    link(tex.outputs['Fac'], mix.inputs['Factor'])
    link(mix.outputs['Result'], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    return m


def mesh_object(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    me.materials.append(mat)
    return ob


def stamp(name, template, placements, mat):
    """One mesh made of many copies of a template bmesh, each placed by a 4x4 Matrix.
    (Thousands of bmesh.ops on one growing mesh get slower with every copy; this stays linear.)"""
    template.verts.index_update()
    tv = [v.co.copy() for v in template.verts]
    tf = [[v.index for v in f.verts] for f in template.faces]
    template.free()
    verts, faces = [], []
    for m in placements:
        o = len(verts)
        verts.extend(m @ v for v in tv)
        faces.extend([o + i for i in f] for f in tf)
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob)
    me.materials.append(mat)
    return ob


def inside(p, r=RADIUS + 40):
    return p[0] * p[0] + p[1] * p[1] < r * r


# ---------- ground ----------
bm = bmesh.new()
bmesh.ops.create_circle(bm, cap_ends=True, radius=RADIUS + 400, segments=96)
mesh_object('ground', bm, noisy(material('ground', GROUND, rough=0.9), GROUND, '#4F988C', 0.05))


def ribbons(name, lines, mat, z):
    bm = bmesh.new()
    for line in lines:
        pts, w = line['p'], line['w']
        for a, b in zip(pts, pts[1:]):
            if not (inside(a) or inside(b)): continue
            a, b = Vector((a[0], a[1], 0)), Vector((b[0], b[1], 0))
            d = b - a
            if d.length < 0.01: continue
            n = Vector((-d.y, d.x, 0)).normalized() * (w / 2)
            vs = [bm.verts.new((v.x, v.y, z)) for v in (a + n, b + n, b - n, a - n)]
            bm.faces.new(vs)
            # round joints on the wide roads only (on footpaths they show as dots)
            if w >= 9:
                c = bmesh.ops.create_circle(bm, cap_ends=True, radius=w / 2, segments=12)
                bmesh.ops.translate(bm, verts=c['verts'], vec=(b.x, b.y, z + 0.004))
    return mesh_object(name, bm, mat)


def polygons(name, polys, mat, z):
    bm = bmesh.new()
    for p in polys:
        if not any(inside(q) for q in p): continue
        try: bm.faces.new([bm.verts.new((q[0], q[1], z)) for q in p])
        except ValueError: pass
    return mesh_object(name, bm, mat)


polygons('parks', geo['parks'], noisy(material('park', PARK, rough=0.95), PARK, '#23755A', 0.04), 0.05)
ribbons('roads', geo['roads'], noisy(material('road', ROAD, rough=0.8), ROAD, '#123733', 0.12), 0.08)
ribbons('water', geo['water'], material('water', WATER, rough=0.08), 0.11)

# ---------- buildings ----------
bm = bmesh.new()
for b in geo['buildings']:
    p = b['p']
    if not any(inside(q) for q in p): continue
    try:
        f = bm.faces.new([bm.verts.new((q[0], q[1], 0.1)) for q in p])
    except ValueError:
        continue
    if f.normal.z < 0: f.normal_flip()
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    top = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top, vec=(0, 0, b['h']))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)


def facade():
    """Plaster walls in one colour per building, a grid of dark windows a floor apart, teal or slate roofs."""
    m = material('facade', PLASTER[0], rough=0.85)
    node, link = nodes(m)
    bsdf = m.node_tree.nodes['Principled BSDF']
    g = node('ShaderNodeNewGeometry')
    pos = node('ShaderNodeSeparateXYZ'); link(g.outputs['Position'], pos.inputs[0])
    nrm = node('ShaderNodeSeparateXYZ'); link(g.outputs['Normal'], nrm.inputs[0])
    plaster = swatches(node, PLASTER); link(g.outputs['Random Per Island'], plaster.inputs['Fac'])
    # along the wall: x on walls facing north/south, y on walls facing east/west
    ax, ay = node('ShaderNodeMath', 'ABSOLUTE'), node('ShaderNodeMath', 'ABSOLUTE')
    link(nrm.outputs['Y'], ax.inputs[0]); link(nrm.outputs['X'], ay.inputs[0])
    ux, uy = node('ShaderNodeMath', 'MULTIPLY'), node('ShaderNodeMath', 'MULTIPLY')
    link(ax.outputs[0], ux.inputs[0]); link(pos.outputs['X'], ux.inputs[1])
    link(ay.outputs[0], uy.inputs[0]); link(pos.outputs['Y'], uy.inputs[1])
    along = node('ShaderNodeMath', 'ADD'); link(ux.outputs[0], along.inputs[0]); link(uy.outputs[0], along.inputs[1])

    def band(value, period, lo, hi):
        """1 where value / period falls between lo and hi within each period."""
        f = node('ShaderNodeMath', 'WRAP', None, period, 0.0); link(value, f.inputs[0])
        a = node('ShaderNodeMath', 'GREATER_THAN', None, lo * period); link(f.outputs[0], a.inputs[0])
        b = node('ShaderNodeMath', 'LESS_THAN', None, hi * period); link(f.outputs[0], b.inputs[0])
        both = node('ShaderNodeMath', 'MULTIPLY'); link(a.outputs[0], both.inputs[0]); link(b.outputs[0], both.inputs[1])
        return both.outputs[0]
    az = node('ShaderNodeMath', 'ABSOLUTE'); link(nrm.outputs['Z'], az.inputs[0])
    wall = node('ShaderNodeMath', 'LESS_THAN', None, 0.3); link(az.outputs[0], wall.inputs[0])
    w1 = node('ShaderNodeMath', 'MULTIPLY'); link(band(pos.outputs['Z'], 3.3, 0.32, 0.78), w1.inputs[0])
    link(band(along.outputs[0], 3.6, 0.22, 0.74), w1.inputs[1])
    win = node('ShaderNodeMath', 'MULTIPLY'); link(w1.outputs[0], win.inputs[0]); link(wall.outputs[0], win.inputs[1])
    roof = node('ShaderNodeMath', 'GREATER_THAN', None, 0.7); link(nrm.outputs['Z'], roof.inputs[0])
    glass = node('ShaderNodeMix'); glass.data_type = 'RGBA'; glass.inputs['B'].default_value = hexrgb('#123B3A')
    link(win.outputs[0], glass.inputs['Factor']); link(plaster.outputs['Color'], glass.inputs['A'])
    # roofs: teal and deep green on some, slate or pale concrete on the rest, a little weathered
    # ponytail: roof type is random per building, not by height; pick by height if that bothers anyone
    pick = node('ShaderNodeMath', 'MULTIPLY', None, 7.31); link(g.outputs['Random Per Island'], pick.inputs[0])
    frac = node('ShaderNodeMath', 'FRACT'); link(pick.outputs[0], frac.inputs[0])
    roofs = node('ShaderNodeValToRGB'); roofs.color_ramp.interpolation = 'CONSTANT'
    for i, (at, c) in enumerate(ROOFS):
        e = roofs.color_ramp.elements[i] if i < 2 else roofs.color_ramp.elements.new(at)
        e.position = at; e.color = hexrgb(c)
    link(frac.outputs[0], roofs.inputs['Fac'])
    tex = node('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 0.9; link(g.outputs['Position'], tex.inputs['Vector'])
    rc = node('ShaderNodeMix'); rc.data_type = 'RGBA'; rc.blend_type = 'MULTIPLY'
    rc.inputs['B'].default_value = hexrgb('#B4BEBB')
    link(tex.outputs['Fac'], rc.inputs['Factor']); link(roofs.outputs['Color'], rc.inputs['A'])
    col = node('ShaderNodeMix'); col.data_type = 'RGBA'
    link(roof.outputs[0], col.inputs['Factor']); link(glass.outputs['Result'], col.inputs['A']); link(rc.outputs['Result'], col.inputs['B'])
    link(col.outputs['Result'], bsdf.inputs['Base Color'])
    rough = node('ShaderNodeMapRange', None, None, 0.0, 1.0, 0.85, 0.12); link(win.outputs[0], rough.inputs[0])
    link(rough.outputs[0], bsdf.inputs['Roughness'])
    return m


city = mesh_object('buildings', bm, facade())
bev = city.modifiers.new('bevel', 'BEVEL'); bev.width = 0.2; bev.segments = 2; bev.limit_method = 'ANGLE'
bev.harden_normals = True


# ---------- trees: in the parks and along the boulevards ----------
import random
rng = random.Random(7)


def in_poly(x, y, poly):
    hit = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1 + 1e-9) + x1: hit = not hit
    return hit


spots = []
for poly in geo['parks']:
    if not any(inside(q) for q in poly): continue
    xs, ys = [q[0] for q in poly], [q[1] for q in poly]
    x = min(xs)
    while x < max(xs):
        y = min(ys)
        while y < max(ys):
            px, py = x + rng.uniform(-4, 4), y + rng.uniform(-4, 4)
            if inside((px, py), RADIUS) and in_poly(px, py, poly) and rng.random() < 0.8: spots.append((px, py))
            y += 13
        x += 13
for line in geo['roads']:
    if line['w'] < 11: continue
    pts = line['p']
    for a, b in zip(pts, pts[1:]):
        a, b = Vector((a[0], a[1], 0)), Vector((b[0], b[1], 0)); d = b - a
        if d.length < 1 or not inside(a, RADIUS): continue
        n = Vector((-d.y, d.x, 0)).normalized() * (line['w'] / 2 + 3)
        for k in range(int(d.length // 15)):
            c = a + d * ((k + 0.5) * 15 / d.length)
            for side in (n, -n): spots.append((c.x + side.x, c.y + side.y))
crowns, trunks = [], []
for x, y in spots:
    r = rng.uniform(3.0, 5.2); h = rng.uniform(3.0, 4.5)
    # a crown of two or three overlapping lumps on a trunk, not a lollipop
    for k in range(rng.choice((2, 3))):
        rr = r * rng.uniform(0.6, 0.85)
        at = (x + rng.uniform(-r, r) * 0.35, y + rng.uniform(-r, r) * 0.35, h + r * 0.7 + rng.uniform(-0.5, 1.2))
        crowns.append(Matrix.Translation(at) @ Matrix.Diagonal((rr, rr, rr * rng.uniform(0.8, 1.05), 1)))
    trunks.append(Matrix.Translation((x, y, 0)) @ Matrix.Diagonal((1, 1, h + r * 0.5, 1)))
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
trees = stamp('trees', bm, crowns, material('canopy', '#1F7A5C', rough=0.9))
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=0.35, radius2=0.25, depth=1)
bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, 0.5))
stamp('trunks', bm, trunks, material('bark', '#3F4A44', rough=0.9))
for poly in trees.data.polygons: poly.use_smooth = True
canopy = trees.data.materials[0]
node, link = nodes(canopy)
g = node('ShaderNodeNewGeometry')
tone = node('ShaderNodeMix'); tone.data_type = 'RGBA'
tone.inputs['A'].default_value = hexrgb('#17694F'); tone.inputs['B'].default_value = hexrgb('#4FAE8A')
link(g.outputs['Random Per Island'], tone.inputs['Factor'])
link(tone.outputs['Result'], canopy.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
leaves = node('ShaderNodeTexVoronoi'); leaves.inputs['Scale'].default_value = 1.6; link(g.outputs['Position'], leaves.inputs['Vector'])
bump = node('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.6; link(leaves.outputs['Distance'], bump.inputs['Height'])
link(bump.outputs['Normal'], canopy.node_tree.nodes['Principled BSDF'].inputs['Normal'])
print(len(spots), 'trees')

# ---------- traffic: parked cars on the bigger roads (static; they read as a living street) ----------
parked = []
for line in geo['roads']:
    w = line['w']
    if w < 9: continue
    for a, b in zip(line['p'], line['p'][1:]):
        a, b = Vector((a[0], a[1], 0)), Vector((b[0], b[1], 0)); d = b - a
        if d.length < 8 or not inside(a, RADIUS): continue
        side = Vector((-d.y, d.x, 0)).normalized()
        for k in range(int(d.length // 11)):
            if rng.random() > 0.3: continue
            c = a + d * ((k + 0.5) * 11 / d.length) + side * (w / 4 * rng.choice((-1, 1)))
            parked.append(Matrix.Translation((c.x, c.y, 0.85)) @ Matrix.Rotation(math.atan2(d.y, d.x), 4, 'Z') @ Matrix.Diagonal((4.4, 1.85, 1.45, 1)))
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
cars = stamp('cars', bm, parked, material('paint', CARS[0], rough=0.3))
paint = cars.data.materials[0]
node, link = nodes(paint)
g = node('ShaderNodeNewGeometry')
ramp = swatches(node, CARS); link(g.outputs['Random Per Island'], ramp.inputs['Fac'])
link(ramp.outputs['Color'], paint.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
cb = cars.modifiers.new('bevel', 'BEVEL'); cb.width = 0.35; cb.segments = 2
print(len(parked), 'cars')


# ---------- story ----------
def keys(target, path, pairs, index=-1):
    for frame, value in pairs:
        if index >= 0: getattr(target, path)[index] = value
        else: setattr(target, path, value)
        target.keyframe_insert(path, frame=frame, index=index)


def route(name, pts, color, start, end, z=4.0):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, q in enumerate(pts): sp.points[i].co = (q[0], q[1], z, 1)
    cu.bevel_depth = 3.0; cu.bevel_resolution = 4; cu.use_fill_caps = True
    ob = bpy.data.objects.new(name, cu); scene.collection.objects.link(ob)
    cu.materials.append(material(name + '-m', color, emission=color, strength=1.6, fade=False))
    keys(cu, 'bevel_factor_end', [(1, 0.0), (start, 0.0), (end, 1.0)])
    halo = cu.copy(); halo.bevel_depth = 6; halo.materials.clear()
    halo.materials.append(material(name + '-halo', color, emission=color, strength=0.9, fade=False, alpha=0.14))
    hob = bpy.data.objects.new(name + '-halo', halo); scene.collection.objects.link(hob)
    keys(halo, 'bevel_factor_end', [(1, 0.0), (start, 0.0), (end, 1.0)])
    # the runner: a bright dot at the head of the line
    dot = bpy.data.objects.new(name + '-dot', bpy.data.meshes.new(name + '-dot'))
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=11)
    bm.to_mesh(dot.data); bm.free(); scene.collection.objects.link(dot)
    dot.data.materials.append(material(name + '-dm', color, emission=color, strength=2.2, fade=False))
    c = dot.constraints.new('FOLLOW_PATH'); c.target = ob; c.use_fixed_location = True
    keys(c, 'offset_factor', [(1, 0.0), (start, 0.0), (end, 1.0)])
    keys(dot, 'scale', [(start - 1, (0, 0, 0)), (start, (1, 1, 1))], -1)
    # the runner lights the street around it
    glow = bpy.data.objects.new(name + '-glow', bpy.data.lights.new(name + '-glow', 'POINT'))
    glow.data.color = hexrgb(color)[:3]; glow.data.shadow_soft_size = 6
    glow.parent = dot; glow.location = (0, 0, 14); scene.collection.objects.link(glow)
    keys(glow.data, 'energy', [(start - 1, 0.0), (start, GLOW)])
    return ob


def beam(name, x, y, color, height, frm, to, strength=3.0):
    """A soft column of light, brightest at the ground and gone at the top, rising between frm and to."""
    ob = bpy.data.objects.new(name, bpy.data.meshes.new(name))
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=24, radius1=5, radius2=5, depth=1)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, 0.5))
    bm.to_mesh(ob.data); bm.free(); scene.collection.objects.link(ob)
    ob.location = (x, y, 0)
    m = bpy.data.materials.new(name + '-m'); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_MATERIAL': nt.nodes.remove(n)
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    fall = nt.nodes.new('ShaderNodeMapRange'); fall.interpolation_type = 'SMOOTHSTEP'
    fall.inputs['To Min'].default_value = 0.55; fall.inputs['To Max'].default_value = 0.0
    nt.links.new(sep.outputs['Z'], fall.inputs['Value'])
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = hexrgb(color)
    em.inputs['Strength'].default_value = strength
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(fall.outputs['Result'], mix.inputs['Fac'])
    nt.links.new(tr.outputs['BSDF'], mix.inputs[1]); nt.links.new(em.outputs['Emission'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], nt.nodes['Material Output'].inputs['Surface'])
    ob.data.materials.append(m)
    ob.visible_shadow = False
    keys(ob, 'scale', [(1, (0, 0, 0)), (frm, (0.2, 0.2, 0.0)), (to, (1, 1, height))])
    return ob


sx, sy = story['sos']
# pin
pin = bpy.data.objects.new('sos-pin', bpy.data.meshes.new('sos-pin'))
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=0.0, radius2=9, depth=26)
bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, 13))
sph = bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=9)
bmesh.ops.translate(bm, verts=sph['verts'], vec=(0, 0, 28))
bm.to_mesh(pin.data); bm.free(); scene.collection.objects.link(pin)
pin.location = (sx, sy, 0)
pin.data.materials.append(material('sos-m', SOS, emission=SOS, strength=0.7, fade=False))
keys(pin, 'scale', [(1, (0, 0, 0)), (14, (0, 0, 0)), (20, (1, 1, 1))])
beam('sos-beam', sx, sy, SOS, 260, 14, 24, strength=1.3)

# pulse rings on the ground: three discs expanding and fading, staggered
for i in range(3):
    ring = bpy.data.objects.new(f'pulse{i}', bpy.data.meshes.new(f'pulse{i}'))
    bm = bmesh.new()
    outer = bmesh.ops.create_circle(bm, cap_ends=False, radius=1.0, segments=64)['verts']
    inner = bmesh.ops.create_circle(bm, cap_ends=False, radius=0.86, segments=64)['verts']
    for k in range(64):
        bm.faces.new([outer[k], outer[(k + 1) % 64], inner[(k + 1) % 64], inner[k]])
    bm.to_mesh(ring.data); bm.free(); scene.collection.objects.link(ring)
    ring.location = (sx, sy, 0.6)
    m = material(f'pulse{i}-m', SOS, emission=SOS, strength=1.6, fade=False, alpha=1.0)
    ring.data.materials.append(m)
    alpha = m.node_tree.nodes['Principled BSDF'].inputs['Alpha']
    period, offset = 24, i * 8
    for f in range(14 + offset, 72, period):   # the last ring is gone before the story clears away
        ring.scale = (0.01, 0.01, 1); ring.keyframe_insert('scale', frame=f)
        alpha.default_value = 0.0; alpha.keyframe_insert('default_value', frame=f - 1)
        alpha.default_value = 0.9; alpha.keyframe_insert('default_value', frame=f)
        ring.scale = (120, 120, 1); ring.keyframe_insert('scale', frame=f + period - 1)
        alpha.default_value = 0.0; alpha.keyframe_insert('default_value', frame=f + period - 1)
    if ring.animation_data is None:
        ring.scale = (0, 0, 1)

# defibrillator marker: an amber tower with a rounded cap, appears as runner 2 approaches
ax, ay = story['aed']
aed = bpy.data.objects.new('aed', bpy.data.meshes.new('aed'))
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=8, radius2=8, depth=26)
bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, 13))
cap = bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=8)
bmesh.ops.translate(bm, verts=cap['verts'], vec=(0, 0, 26))
bm.to_mesh(aed.data); bm.free(); scene.collection.objects.link(aed)
aed.location = (ax, ay, 0)
aed.data.materials.append(material('aed-m', R2, emission=R2, strength=1.2, fade=False))
for poly in aed.data.polygons: poly.use_smooth = True
keys(aed, 'scale', [(1, (0, 0, 0)), (44, (0, 0, 0)), (50, (1, 1, 1))])
beam('aed-beam', ax, ay, R2, 150, 44, 54, strength=1.2)

# routes: responder 1 draws 28->66, runner 2 draws 44->84 (via the defibrillator)
route('r1', story['r1'], R1, 28, 66)
route('r2', story['r2'], R2, 44, 84)

# The loop closes: from frame 88 the story clears away (markers sink, the lines draw in behind the
# runners), so frame 96 shows the city as frame 1 did.
CLEAR = (88, 95)
for ob, full in ((pin, (1, 1, 1)), (aed, (1, 1, 1)), (bpy.data.objects['r1-dot'], (1, 1, 1)), (bpy.data.objects['r2-dot'], (1, 1, 1)),
                 (bpy.data.objects['sos-beam'], (1, 1, 260)), (bpy.data.objects['aed-beam'], (1, 1, 150))):
    keys(ob, 'scale', [(CLEAR[0], full), (CLEAR[1], (0, 0, 0))])
for name in ('r1', 'r2'):
    for cu in (bpy.data.objects[name].data, bpy.data.objects[name + '-halo'].data):
        keys(cu, 'bevel_factor_start', [(1, 0.0), (CLEAR[0], 0.0), (CLEAR[1], 1.0)])
    keys(bpy.data.objects[name + '-glow'].data, 'energy', [(CLEAR[0], GLOW), (CLEAR[1], 0.0)])

# ---------- camera ----------
cam_data = bpy.data.cameras.new('cam'); cam_data.lens = 40; cam_data.clip_start = 5; cam_data.clip_end = 20000
cam_data.shift_y = SHIFT_Y
cam = bpy.data.objects.new('cam', cam_data); scene.collection.objects.link(cam); scene.camera = cam
target = bpy.data.objects.new('target', None); scene.collection.objects.link(target)
tc = cam.constraints.new('TRACK_TO'); tc.target = target; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
# Light tilt-shift: focus on the story, the rest of the city softens.
cam_data.dof.use_dof = True; cam_data.dof.focus_object = target; cam_data.dof.aperture_fstop = FSTOP
mid = ((sx + ax) / 2, (sy + ay) / 2)
target.location = (0, 0, 0)
for f in range(0, FRAMES + 2):   # one key either side of the story, so the turn is even through the loop point
    az, el = math.radians(AZ0 + 360 * f / FRAMES), math.radians(EL)
    cam.location = (DIST * math.cos(el) * math.cos(az), DIST * math.cos(el) * math.sin(az), DIST * math.sin(el))
    cam.keyframe_insert('location', frame=f)

# ---------- light & world ----------
world = bpy.data.worlds.new('world'); scene.world = world
world.use_nodes = True
wn = world.node_tree.nodes
# The camera sees nothing (film is transparent); a mint sky fills the shadows with the brand's green, not blue.
sky = wn['Background']; sky.inputs['Color'].default_value = hexrgb('#9FE3D8'); sky.inputs['Strength'].default_value = SKY
# Late afternoon: low warm sun from the west-south-west, long shadows across the frame.
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy = SUN; sun.data.color = hexrgb('#FFC38A')[:3]; sun.data.angle = math.radians(1.5)
sun.rotation_euler = (math.radians(SUN_TILT), 0, math.radians(-72))
scene.collection.objects.link(sun)

# ---------- render ----------
r = scene.render
r.frame_map_old, r.frame_map_new = FRAMES, LOOP   # every key above is in story frames; rendering stretches them
r.resolution_x, r.resolution_y = SIZE, SIZE * 10 // 16
r.resolution_percentage = 100
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGBA'
r.film_transparent = True
if ENGINE == 'CYCLES':
    r.engine = 'CYCLES'
    scene.cycles.samples = SAMPLES
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    r.use_persistent_data = True
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'; prefs.refresh_devices()
    for d in prefs.devices: d.use = d.type != 'CPU'
    print('cycles devices:', [(d.name, d.type, d.use) for d in prefs.devices])
    scene.cycles.device = 'GPU'
else:
    for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: r.engine = eng; break
        except TypeError: pass
    ee = scene.eevee
    for attr, val in (('taa_render_samples', 48), ('use_shadows', True), ('use_raytracing', True),
                      ('use_gtao', True), ('use_bloom', True), ('shadow_ray_count', 2)):
        if hasattr(ee, attr): setattr(ee, attr, val)
# AgX keeps sunlit walls from clipping to flat white.
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = EXPOSURE

# Where the story's points land on screen in every frame, for the page's HTML labels.
from bpy_extras.object_utils import world_to_camera_view
deps = bpy.context.evaluated_depsgraph_get()
track = {'sos': pin, 'aed': aed, 'r1': bpy.data.objects['r1-dot'], 'r2': bpy.data.objects['r2-dot']}
labels = []
for f in range(1, FRAMES + 1):
    scene.frame_set(f * LOOP // FRAMES)   # one row per story frame
    row = {}
    for k, ob in track.items():
        w = ob.matrix_world.translation.copy()
        if k in ('sos', 'aed'): w.z += 40 if k == 'sos' else 38
        v = world_to_camera_view(scene, cam, w)
        row[k] = [round(v.x, 4), round(1 - v.y, 4), round(max(ob.scale), 2)]
    labels.append(row)
json.dump(labels, open(f'{OUT}/labels.json', 'w'))

if '--stills' in argv:
    # Backdrops for the page's later sections: the same city at one moment of the story, from a new camera.
    # name: (story frame, look-at, azimuth, elevation, distance, lens shift, f-stop)
    STILLS = {
        'map': (1, (-60, -40), -90, 76, 1500, 0.0, 0.2),          # before anything happens, almost top-down
        'aed': (58, (ax, ay), -72, 20, 340, -0.2, 0.02),          # the defibrillator on Skanderbeg Square, up close
        'wide': (86, mid, -58, 26, 1500, 0.0, 0.03),              # everyone has arrived; the whole centre
    }
    cam.animation_data_clear(); target.animation_data_clear()
    for name, (f, look, a, e, d, shift, fstop) in STILLS.items():
        scene.frame_set(f * LOOP // FRAMES)
        a, e = math.radians(a), math.radians(e)
        target.location = (look[0], look[1], 0)
        cam.location = (look[0] + d * math.cos(e) * math.cos(a), look[1] + d * math.cos(e) * math.sin(a), d * math.sin(e))
        cam_data.shift_x, cam_data.shift_y = shift, 0; cam_data.dof.aperture_fstop = fstop
        r.filepath = f'{OUT}/{name}.png'
        bpy.ops.render.render(write_still=True)
elif TEST:
    for f in TEST:
        scene.frame_set(f)
        r.filepath = f'{OUT}/test-{f:03d}.png'
        bpy.ops.render.render(write_still=True)
else:
    r.filepath = f'{OUT}/frame-'
    bpy.ops.render.render(animation=True)
