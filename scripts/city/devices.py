"""Product renders for the website: two phones and two watches showing the real app screens.

blender -b -P devices.py -- <out_dir> <public_dir> [--test] [--lang en|sq] [--phones | --watches]

Reads the screenshots from <public_dir>/screens/<lang>/ and <public_dir>/watch-*.png and writes
transparent PNGs (soft contact shadows included) to <out_dir>: phones-<lang>.png, watches.png.
Units are millimetres.
"""
import bpy, bmesh, math, os, sys
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, PUB = argv[0], argv[1]
TEST = '--test' in argv
LANGS = [argv[argv.index('--lang') + 1]] if '--lang' in argv else ['en', 'sq']
os.makedirs(OUT, exist_ok=True)


def hexrgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 24 if TEST else 160
    s.cycles.use_denoising = True
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'; prefs.refresh_devices()
    for d in prefs.devices: d.use = d.type != 'CPU'
    s.cycles.device = 'GPU'
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'   # screens keep their exact colours
    s.unit_settings.scale_length = 0.001
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = hexrgb('#DCE9E6'); bg.inputs['Strength'].default_value = 0.45
    return s


def rounded_rect(w, h, r, seg=12):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def slab(name, w, h, r, depth, mat, bevel=0.0, z=0.0):
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, y, z)) for x, y in rounded_rect(w, h, r)])
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)], vec=(0, 0, depth))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    if bevel:
        m = ob.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = 6; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(60)
        ob.modifiers.new('wn', 'WEIGHTED_NORMAL')
    return ob


def disc(name, radius, depth, mat, bevel=0.0, z=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=96, radius1=radius, radius2=radius, depth=depth)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, z + depth / 2))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    if bevel:
        m = ob.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = 6; m.limit_method = 'ANGLE'
        ob.modifiers.new('wn', 'WEIGHTED_NORMAL')
    return ob


def metal(name, color, rough=0.32, aniso=0.0):
    """Metal; aniso > 0 brushes it (streaks run along the object's local X)."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexrgb(color); b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = rough
    b.inputs['Anisotropic'].default_value = aniso
    return m


def gloss(name, color, rough=0.12):
    """Hard glossy part: glass, sapphire, enamel."""
    m = matte(name, color, rough)
    m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 1.0
    return m


def matte(name, color, rough=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexrgb(color); b.inputs['Roughness'].default_value = rough
    return m


def screen_mat(name, image_path):
    """The screen glows with the screenshot under a glossy glass coat."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(image_path)
    tex.extension = 'EXTEND'   # a padded screen repeats the app's edge colours into the margin
    # OLED: true black where the app is black, the app's own light where it isn't; anti-reflective glass on top.
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = 0.08
    nt.links.new(tex.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.2
    b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.03; b.inputs['Coat IOR'].default_value = 1.52
    return m


def textured_face(ob, w, h, z, mat, round_screen=False, top=0.0):
    """A flat face carrying the screenshot. With top > 0 the image is scaled down to leave that many mm free at
    the top (a status-bar zone for the Dynamic Island), bottom-aligned and centred; the margins repeat its edges."""
    k = (h - top) / h
    bm = bmesh.new()
    pts = [(w / 2 * math.cos(a), h / 2 * math.sin(a)) for a in [i * 2 * math.pi / 128 for i in range(128)]] if round_screen else rounded_rect(w, h, min(w, h) * 0.13)
    f = bm.faces.new([bm.verts.new((x, y, z)) for x, y in pts])
    uv = bm.loops.layers.uv.new()
    for loop in f.loops:
        loop[uv].uv = (loop.vert.co.x / (w * k) + 0.5, (loop.vert.co.y + h / 2) / (h - top))
    me = bpy.data.meshes.new(ob + '-screen'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(ob + '-screen', me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat)
    return o


def group(name, objs, loc, rot):
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    for o in objs: o.parent = root
    root.location = loc; root.rotation_euler = [math.radians(a) for a in rot]
    return root


def side_button(name, side, y, length, W, D, mat, out=0.7, thick=None):
    """A pill-shaped button on a phone flank (side +1 right, -1 left), standing out of the band by `out` mm."""
    o = slab(name, thick or D * 0.42, length, (thick or D * 0.42) / 2, 1.6, mat, bevel=0.25)   # 0.25 mm chamfer
    o.rotation_euler = (0, math.radians(90 * side), 0)
    o.location = (side * (W / 2 - 1.6 + out), y, D / 2)
    return o


def phone(name, image, loc, rot):
    W, H, R, D = 70.6, 147.0, 10.5, 8.0
    ti = metal(name + '-ti', '#4A5154', 0.3, aniso=0.65)            # brushed titanium band
    band = slab(name + '-frame', W, H, R, D, ti, bevel=1.6)
    # Front glass: one sheet over the band with a micro-radius edge.
    glass = slab(name + '-glass', W - 1.4, H - 1.4, R - 0.7, 0.45, gloss(name + '-front', '#0A0C0D', 0.05), bevel=0.2, z=D - 0.2)
    # Antenna lines: four 0.4 mm polymer breaks across the band, near each corner of the long flanks.
    poly = matte(name + '-poly', '#20272A', 0.5)
    lines = []
    for sx in (1, -1):
        for y in (H / 2 - 13, -H / 2 + 13):
            ln = slab(name + '-ant', D - 1.2, 0.4, 0.15, 0.6, poly)
            ln.rotation_euler = (0, math.radians(90 * sx), 0); ln.location = (sx * (W / 2 - 0.55), y, D / 2)
            lines.append(ln)
    # The screen leaves a status-bar strip at the top, where the Dynamic Island sits.
    sw, top = 66.0, 7.5
    sh = sw * 1688 / 780
    scr = textured_face(name, sw, sh, D + 0.27, screen_mat(name + '-screen-m', image), top=top)
    island = slab(name + '-island', 19.0, 5.4, 2.7, 0.05, gloss(name + '-isl', '#000000', 0.2), z=D + 0.28)
    island.location.y = sh / 2 - 1.1 - 2.7
    # Buttons: side button and Camera Control (sapphire, flush-ish) on the right; Action button and volume on the left.
    parts = [
        side_button(name + '-side', 1, 22, 17, W, D, ti),
        side_button(name + '-camctl', 1, -22, 11, W, D, gloss(name + '-sapph', '#2A3134', 0.08), out=0.35),
        side_button(name + '-action', -1, 40, 7, W, D, ti),
        side_button(name + '-volup', -1, 27, 11, W, D, ti),
        side_button(name + '-voldn', -1, 13, 11, W, D, ti),
    ]
    return group(name, [band, glass, scr, island, *lines, *parts], loc, rot)


def strap(name, w, length, thick, mat, y_sign, ribs=0):
    """A strap leaving the case and curving away behind it. ribs > 0 raises that many ridges across its face."""
    bm = bmesh.new()
    steps, prev = (ribs * 4 if ribs else 24), None
    for i in range(steps + 1):
        t = i / steps
        ang = t * math.radians(110)
        bump = 0.9 * thick * max(0.0, math.sin(t * ribs * 2 * math.pi)) ** 2 if ribs and 0.08 < t < 0.95 else 0.0
        y = y_sign * (length * 0.35 * math.sin(ang) + 1.5)
        z = -length * 0.35 * (1 - math.cos(ang))
        # The outer face (away from the wrist) is the one that bulges, along the curve's outward normal.
        top = [bm.verts.new((x, y + y_sign * math.sin(ang) * bump, z + math.cos(ang) * bump)) for x in (-w / 2, w / 2)]
        row = top + [bm.verts.new((x, y, z - thick)) for x in (w / 2, -w / 2)]
        if prev:
            for k in range(4): bm.faces.new([prev[k], prev[(k + 1) % 4], row[(k + 1) % 4], row[k]])
        prev = row
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    ob.modifiers.new('sub', 'SUBSURF').levels = 2
    return ob


def ring(name, w, h, r, inner, depth, mat, z=0.0, seg=12, bevel=0.0):
    """A rounded-rectangle (or, with w == h == 2r, round) frame: outer w x h, `inner` mm wide."""
    bm = bmesh.new()
    outer = rounded_rect(w, h, r, seg)
    inn = rounded_rect(w - 2 * inner, h - 2 * inner, max(0.1, r - inner), seg)
    loops = []
    for zz in (z, z + depth):
        loops.append([bm.verts.new((x, y, zz)) for x, y in outer])
        loops.append([bm.verts.new((x, y, zz)) for x, y in inn])
    ob0, ib0, ot, it = loops
    n = len(outer)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([ot[i], ot[j], it[j], it[i]])        # top
        bm.faces.new([ob0[j], ob0[i], ib0[i], ib0[j]])    # bottom
        bm.faces.new([ob0[i], ob0[j], ot[j], ot[i]])      # outer wall
        bm.faces.new([ib0[j], ib0[i], it[i], it[j]])      # inner wall
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    if bevel:
        m = ob.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = 4; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(60)
        ob.modifiers.new('wn', 'WEIGHTED_NORMAL')
    return ob


def knurled_crown(name, radius, depth, grooves, mat):
    """A crown with `grooves` cuts round its edge: alternate rim vertices are pulled in."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=grooves * 2, radius1=radius, radius2=radius, depth=depth)
    for v in bm.verts:
        a = math.atan2(v.co.y, v.co.x)
        if round(a / (math.pi / grooves)) % 2:
            v.co.x *= 0.9; v.co.y *= 0.9
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, depth / 2))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    m = ob.modifiers.new('bev', 'BEVEL'); m.width = 0.12; m.segments = 2; m.limit_method = 'ANGLE'
    return ob


def apple_watch(loc, rot):
    """The rugged rectangular watch: titanium case, a raised bezel standing proud of the flat sapphire,
    a knurled crown, an orange action button, and a ribbed silicone strap."""
    W, H, R, D = 44.0, 49.0, 10.5, 12.0
    ti = metal('aw-ti', '#9BA2A3', 0.32, aniso=0.65)
    case = slab('aw-case', W, H, R, D, ti, bevel=2.2)
    sw, sh = 38.0, 38.0 * 514 / 422
    scr = textured_face('aw', sw, sh, D + 0.2, screen_mat('aw-screen', os.path.join(PUB, 'watch-apple.png')))
    # The raised lip: 1 mm above the screen, so a flat fall lands on titanium, not glass.
    lip = ring('aw-lip', sw + 3.4, sh + 3.4, 8.6, 2.0, 1.4, ti, z=D - 0.2, bevel=0.35)
    crown = knurled_crown('aw-crown', 3.8, 3.4, 32, metal('aw-crownm', '#8E9597', 0.36))
    crown.rotation_euler = (0, math.radians(90), 0); crown.location = (W / 2 - 0.3, 6, D / 2)
    guard = slab('aw-guard', D * 0.6, 14, 2.0, 1.6, ti, bevel=0.5)   # the case swells round the crown
    guard.rotation_euler = (0, math.radians(90), 0); guard.location = (W / 2 - 1.2, 6, D / 2)
    action = side_button('aw-action', -1, 2, 13, W, D, gloss('aw-orange', '#FF5A1F', 0.3), out=0.9, thick=D * 0.5)
    band = matte('aw-band', '#0E8B7F', 0.7)
    s1 = strap('aw-strap1', 34, 70, 3.2, band, 1, ribs=7); s1.location.y = H / 2 - 2; s1.location.z = D / 2 + 1.5
    s2 = strap('aw-strap2', 34, 70, 3.2, band, -1, ribs=7); s2.location.y = -H / 2 + 2; s2.location.z = D / 2 + 1.5
    return group('apple', [case, scr, lip, crown, guard, action, s1, s2], loc, rot)


def wear_watch(loc, rot):
    """The round watch: polished stainless case, a bezel with sixty minute ticks, curved lugs holding the strap."""
    R, D = 23.0, 12.0
    steel = metal('ww-steel', '#B7BDBF', 0.18)
    case = disc('ww-case', R, D, steel, bevel=2.0)
    bezel = disc('ww-bezel', R - 1.0, 0.6, matte('ww-bez', '#0B0F10', 0.3), z=D - 0.1)
    # Minute ticks on the bezel: one mesh, every fifth longer.
    bm = bmesh.new()
    for i in range(60):
        L = 1.1 if i % 5 == 0 else 0.55
        r0 = R - 1.4 - L / 2
        a = i * 2 * math.pi / 60
        res = bmesh.ops.create_cube(bm, size=1.0)
        vs = res['verts']
        bmesh.ops.scale(bm, vec=(L, 0.28 if i % 5 else 0.42, 0.08), verts=vs)
        bmesh.ops.translate(bm, vec=(r0, 0, D + 0.54), verts=vs)
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 3, 'Z'), verts=vs)
    me = bpy.data.meshes.new('ww-ticks'); bm.to_mesh(me); bm.free()
    ticks = bpy.data.objects.new('ww-ticks', me); bpy.context.scene.collection.objects.link(ticks)
    me.materials.append(matte('ww-tick', '#E8EEED', 0.4))
    scr = textured_face('ww', 2 * (R - 3.4), 2 * (R - 3.4), D + 0.6, screen_mat('ww-screen', os.path.join(PUB, 'watch-wear.png')), round_screen=True)
    crown = knurled_crown('ww-crown', 3.2, 3.6, 24, steel)
    crown.rotation_euler = (0, math.radians(90), 0); crown.location = (R - 0.4, 0, D / 2)
    # Lugs: four horns leaving the case and bending down towards the wrist, the strap pinned between each pair.
    lugs = []
    for sy in (1, -1):
        for sx in (1, -1):
            lug = slab('ww-lug', 3.0, 7, 1.4, D * 0.5, steel, bevel=0.8)
            lug.location = (sx * 13.4, sy * (R + 0.8), D * 0.22)
            lug.rotation_euler = (math.radians(-14 * sy), 0, 0)
            lugs.append(lug)
    band = matte('ww-band', '#0C5D57', 0.72)
    s1 = strap('ww-strap1', 24, 70, 3.2, band, 1); s1.location.y = R - 3; s1.location.z = D / 2 + 0.5
    s2 = strap('ww-strap2', 24, 70, 3.2, band, -1); s2.location.y = -R + 3; s2.location.z = D / 2 + 0.5
    return group('wear', [case, bezel, ticks, scr, crown, *lugs, s1, s2], loc, rot)


def stage(cam_loc, target, lens, res):
    s = bpy.context.scene
    # Shadow catcher: the transparent PNG keeps only the soft shadow on the floor.
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=600)
    me = bpy.data.meshes.new('floor'); bm.to_mesh(me); bm.free()
    floor = bpy.data.objects.new('floor', me); s.collection.objects.link(floor); floor.is_shadow_catcher = True
    floor.location.z = -0.5
    # Three softboxes: a 4500 K key from front-left, a cold mint rim behind-right that traces the metal edges,
    # and a broad low bounce standing in for light coming back off the floor.
    for name, loc, energy, size, color in (('key', (-260, -200, 420), 4.5e6, 260, '#FFDBBA'), ('rim', (300, 320, 220), 2.6e6, 140, '#9FE3D8'), ('bounce', (40, -380, 25), 7e5, 520, '#F4F1EA')):
        L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.size = size; L.color = hexrgb(color)[:3]
        o = bpy.data.objects.new(name, L); o.location = loc; s.collection.objects.link(o)
        t = o.constraints.new('TRACK_TO'); t.target = target; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam)
    cam.data.lens = lens; cam.data.clip_start = 1; cam.data.clip_end = 5000; cam.location = cam_loc
    t = cam.constraints.new('TRACK_TO'); t.target = target; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
    s.camera = cam
    s.render.resolution_x, s.render.resolution_y = res
    s.render.resolution_percentage = 35 if TEST else 100


for lang in ([] if '--watches' in argv else LANGS):
    reset()
    a = phone('caller', os.path.join(PUB, 'screens', lang, 'emergency.webp'), (-41, 10, 62), (52, 0, 9))
    b = phone('responder', os.path.join(PUB, 'screens', lang, 'responder.webp'), (41, -16, 58), (50, 0, -9))
    tgt = bpy.data.objects.new('t', None); bpy.context.scene.collection.objects.link(tgt); tgt.location = (0, -4, 60)
    stage((30, -420, 250), tgt, 66, (1800, 1800))
    bpy.context.scene.render.filepath = os.path.join(OUT, f'phones-{lang}.png')
    bpy.ops.render.render(write_still=True)

if '--phones' not in argv:
  reset()
  apple_watch((-30, 4, 26), (38, 0, 8))
  wear_watch((32, -6, 24), (36, 0, -10))
  tgt = bpy.data.objects.new('t', None); bpy.context.scene.collection.objects.link(tgt); tgt.location = (0, 0, 24)
  stage((10, -330, 200), tgt, 72, (1800, 1300))
  bpy.context.scene.render.filepath = os.path.join(OUT, 'watches.png')
  bpy.ops.render.render(write_still=True)
