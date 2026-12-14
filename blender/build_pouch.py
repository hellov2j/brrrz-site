"""BRRRZ hero product scene — Blender 5.2, Cycles.

Run headless:
  blender -b -P build_pouch.py -- --flavour strawberry --out renders/test.png --pct 50 --samples 128 [--save]

Builds: tall frosted stand-up pouch (heat-sealed seams, printed smile + wordmark), grainy layered
shaved-ice slush with subsurface, heaped sugared gummy rings, stacked ring lolly on a stick, two
striped straws, an upside-down 50 ml mini rum bottle (own BRRRZ label), orange studio cyclorama.
Real-world scale in metres.
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default):
    return argv[argv.index(name) + 1] if name in argv else default
FLAVOUR = arg('--flavour', 'strawberry')
OUT = arg('--out', 'renders/test.png')
PCT = int(arg('--pct', '50'))
SAMPLES = int(arg('--samples', '128'))
SAVE = '--save' in argv
CUTOUT = '--cutout' in argv
GLB = arg('--glb', '')  # export the product as a web model instead of rendering
TURN = int(arg('--turntable', '0'))
SWING = int(arg('--swing', '0'))         # N frames sweeping the product -DEG..+DEG (web hero sequence)
SWING_DEG = float(arg('--swing-deg', '24'))
RES = tuple(int(v) for v in arg('--res', '1080x1350').split('x'))
HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, 'tex')
random.seed(7)

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, a)

FLAVOURS = {
    'strawberry': [(0.0, '#d01c36'), (0.11, '#d8243a'), (0.17, '#f2ea52'), (0.39, '#ecec55'),
                   (0.44, '#dc2a3c'), (0.53, '#df2f3e'), (0.585, '#f2ea52'), (0.82, '#dbef55'), (1.0, '#cdea4c')],
    'mango':      [(0.0, '#ff6a1a'), (0.2, '#ff8a1c'), (0.42, '#ffb21e'), (0.5, '#ff6a5a'), (0.6, '#ff8a2a'),
                   (0.8, '#ffc02a'), (1.0, '#ffd84a')],
    'rainbow':    [(0.0, '#9b4dff'), (0.16, '#ff4f9a'), (0.33, '#ff7a1c'), (0.5, '#ffe14a'), (0.67, '#78d83c'),
                   (0.84, '#3ec8ff'), (1.0, '#7f8cff')],
    'blueraz':    [(0.0, '#1f5fff'), (0.15, '#2a73ff'), (0.22, '#e9f6ff'), (0.42, '#bfe6ff'), (0.48, '#2a6dff'),
                   (0.58, '#3b8cff'), (0.65, '#dff2ff'), (0.85, '#58c8ff'), (1.0, '#3fb4ff')],
    'watermelon': [(0.0, '#2f9e44'), (0.08, '#43b649'), (0.14, '#ff4d6d'), (0.45, '#ff5c7a'), (0.5, '#ffd6de'),
                   (0.56, '#ff4d6d'), (0.85, '#ff6f8a'), (1.0, '#ff8aa0')],
    'pinacolada': [(0.0, '#ffd23f'), (0.2, '#ffe066'), (0.3, '#fff6e0'), (0.5, '#fff1cc'), (0.56, '#ffcf3a'),
                   (0.66, '#ffe580'), (0.8, '#fffaf0'), (1.0, '#fff3d6')],
    'grape':      [(0.0, '#5b1fa6'), (0.18, '#7a2fd0'), (0.26, '#c79bff'), (0.44, '#9b5cff'), (0.5, '#e05ad6'),
                   (0.6, '#8a3ff0'), (0.82, '#b07cff'), (1.0, '#d2b4ff')],
    'colalime':   [(0.0, '#5a2a12'), (0.2, '#7a3a18'), (0.3, '#a2561f'), (0.5, '#8a4519'), (0.56, '#c6e44a'),
                   (0.64, '#b8dc3f'), (0.7, '#7a3a18'), (1.0, '#9a4e1e')],
}
# gummy and lolly colours that match each flavour
TOPPINGS = {
    'strawberry': ['#d61f37', '#3aa33a', '#f0bd22', '#6fc43a', '#e0283c', '#ff8a1c'],
    'mango':      ['#ff8a1c', '#f0bd22', '#ff5f6d', '#ffd84a', '#e0283c', '#6fc43a'],
    'rainbow':    ['#9b4dff', '#ff4f9a', '#ff8a1c', '#f0bd22', '#6fc43a', '#3ec8ff'],
    'blueraz':    ['#2a6dff', '#58c8ff', '#ffffff', '#e0283c', '#2a6dff', '#9b4dff'],
    'watermelon': ['#ff4d6d', '#3aa33a', '#ff8aa0', '#6fc43a', '#e0283c', '#ffffff'],
    'pinacolada': ['#ffd23f', '#fff3d6', '#ff8a1c', '#6fc43a', '#f0bd22', '#ffffff'],
    'grape':      ['#7a2fd0', '#c79bff', '#e05ad6', '#3aa33a', '#9b5cff', '#ff4f9a'],
    'colalime':   ['#7a3a18', '#c6e44a', '#e0283c', '#6fc43a', '#a2561f', '#f0bd22'],
}

# ---------------------------------------------------------------- reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection

def link(obj):
    col.objects.link(obj); return obj

def smooth(obj):
    for p in obj.data.polygons: p.use_smooth = True

def principled(name, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m, b

# ---------------------------------------------------------------- pouch shape
H = 0.23            # pouch height
S = 0.068           # cross-section scale
FILL = 0.86

def width_at(t): return (0.76 + 0.26 * t ** 2.2 + 0.035 * math.sin(t * math.pi * 1.6) - 0.03 * math.sin(t * math.pi * 3.2)) * S
def depth_at(t): return (0.5 - 0.1 * t + 0.04 * math.sin(t * math.pi)) * S
def bottom_round(t, r=0.06): return 1.0 if t >= r else math.sqrt(max(0.0, 1 - ((r - t) / r) ** 2))

def section(a, w, d):
    c, s = math.cos(a), math.sin(a)
    return (w * c, d * math.copysign(abs(s) ** 0.72, s) * (0.86 + 0.14 * abs(s)))

def body_mesh(name, inset=1.0, t1=1.0, seg_a=160, seg_y=110, mound=0.0, crinkle=0.0):
    verts, uvs_by_vert, faces = [], [], []
    for j in range(seg_y + 1):
        t = j / seg_y * t1; k = bottom_round(t)
        ring = [section(i / seg_a * 2 * math.pi, width_at(t) * inset * k, depth_at(t) * inset * k) for i in range(seg_a + 1)]
        L = [0.0]
        for i in range(1, seg_a + 1):
            L.append(L[-1] + math.dist(ring[i], ring[i - 1]))
        for i in range(seg_a + 1):
            x, y, z = ring[i][0], ring[i][1], t * H
            if crinkle and t > 0.8:
                k2 = ((t - 0.8) / 0.2) ** 2
                a = i / seg_a * 2 * math.pi
                wob = math.sin(a * 7 + 1.3) * 0.6 + math.sin(a * 13 + 0.4) * 0.4
                x *= 1 + crinkle * 0.08 * k2 * wob; y *= 1 + crinkle * 0.15 * k2 * math.sin(a * 9 + 2.1)
                if j == seg_y: z += crinkle * 0.004 * (math.sin(a * 5) + 0.5 * math.sin(a * 17))
            verts.append((x, y, z)); uvs_by_vert.append((L[i] / (L[-1] or 1), t))
    for j in range(seg_y):
        for i in range(seg_a):
            a = j * (seg_a + 1) + i; b = a + seg_a + 1
            faces.append((a, a + 1, b + 1, b))
    if mound:
        rings = 14; top = seg_y * (seg_a + 1); base = len(verts)
        for r in range(1, rings + 1):
            kk = 1 - r / rings
            for i in range(seg_a + 1):
                a = i / seg_a * 2 * math.pi
                x, y = section(a, width_at(t1) * inset * max(kk, 0.001), depth_at(t1) * inset * max(kk, 0.001))
                lump = (math.sin(a * 5 + r) * 0.5 + math.sin(a * 11 - r * 2) * 0.3 + random.uniform(-0.3, 0.3)) * 0.004 * (1 - kk)
                verts.append((x, y, t1 * H + mound * (1 - kk * kk) + lump)); uvs_by_vert.append((i / seg_a, t1 + (1 - kk) * 0.05))
        for r in range(rings):
            r0 = top if r == 0 else base + (r - 1) * (seg_a + 1); r1 = base + r * (seg_a + 1)
            for i in range(seg_a):
                faces.append((r0 + i, r0 + i + 1, r1 + i + 1, r1 + i))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:
            uv.data[li].uv = uvs_by_vert[me.loops[li].vertex_index]
    ob = link(bpy.data.objects.new(name, me)); smooth(ob)
    return ob

def seam_mesh(name, width=0.009, seg_y=110):
    verts, faces = [], []
    for side in (-1, 1):
        base = len(verts)
        for j in range(seg_y + 1):
            t = j / seg_y; w = width_at(t) * bottom_round(t)
            verts += [(side * w * 0.995, 0, t * H), (side * (w + width * max(bottom_round(t), 0.25)), 0, t * H)]
        for j in range(seg_y):
            a = base + j * 2
            faces.append((a, a + 1, a + 3, a + 2) if side > 0 else (a, a + 2, a + 3, a + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    ob = link(bpy.data.objects.new(name, me))
    sol = ob.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.0006
    return ob

# ---------------------------------------------------------------- materials
def mat_film():
    m, b = principled('MAT-film', **{'Base Color': hexc('#fbfbf6'), 'Roughness': 0.32, 'IOR': 1.45,
                                       'Transmission Weight': 1.0, 'Specular IOR Level': 0.55})
    nt = m.node_tree; N = nt.nodes; Lk = nt.links
    # frosted micro texture → roughness variation + bump
    tc = N.new('ShaderNodeTexCoord')
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; nz.inputs['Detail'].default_value = 6
    Lk.new(tc.outputs['Object'], nz.inputs['Vector'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.12; mr.inputs['To Max'].default_value = 0.3
    Lk.new(nz.outputs['Fac'], mr.inputs['Value']); Lk.new(mr.outputs['Result'], b.inputs['Roughness'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.45; bump.inputs['Distance'].default_value = 0.0002
    Lk.new(nz.outputs['Fac'], bump.inputs['Height']); Lk.new(bump.outputs['Normal'], b.inputs['Normal'])
    # printed ink (smile, windows, wordmark) mixed on top
    img = N.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(os.path.join(TEX, 'pouch_print.png'))
    uvn = N.new('ShaderNodeUVMap'); uvn.uv_map = 'UVMap'; Lk.new(uvn.outputs['UV'], img.inputs['Vector'])
    ink = N.new('ShaderNodeBsdfPrincipled'); ink.inputs['Roughness'].default_value = 0.45
    Lk.new(img.outputs['Color'], ink.inputs['Base Color'])
    mix = N.new('ShaderNodeMixShader')
    out = N['Material Output']
    Lk.new(img.outputs['Alpha'], mix.inputs['Fac']); Lk.new(b.outputs['BSDF'], mix.inputs[1]); Lk.new(ink.outputs['BSDF'], mix.inputs[2])
    Lk.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m

def mat_seam():
    m, b = principled('MAT-seam', **{'Base Color': hexc('#f4f4ee'), 'Roughness': 0.5, 'IOR': 1.45,
                                       'Transmission Weight': 0.8})
    return m

def mat_slush(stops):
    m, b = principled('MAT-slush', **{'Roughness': 0.35, 'Subsurface Weight': 0.45, 'Subsurface Scale': 0.004,
                                        'Specular IOR Level': 0.6})
    b.inputs['Subsurface Radius'].default_value = (1.0, 0.75, 0.5)
    nt = m.node_tree; N = nt.nodes; Lk = nt.links
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Object'], sep.inputs['Vector'])
    # wavy band edges: offset height by low-frequency noise
    wav = N.new('ShaderNodeTexNoise'); wav.inputs['Scale'].default_value = 18; wav.inputs['Detail'].default_value = 3
    Lk.new(tc.outputs['Object'], wav.inputs['Vector'])
    off = N.new('ShaderNodeMath'); off.operation = 'MULTIPLY_ADD'
    off.inputs[1].default_value = 0.03 * H; off.inputs[2].default_value = -0.015 * H
    Lk.new(wav.outputs['Fac'], off.inputs[0])
    zz = N.new('ShaderNodeMath'); zz.operation = 'ADD'; Lk.new(sep.outputs['Z'], zz.inputs[0]); Lk.new(off.outputs['Value'], zz.inputs[1])
    norm = N.new('ShaderNodeMath'); norm.operation = 'DIVIDE'; norm.inputs[1].default_value = H
    Lk.new(zz.outputs['Value'], norm.inputs[0])
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'LINEAR'
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = stops[0][0], hexc(stops[0][1])
    els[1].position, els[1].color = stops[-1][0], hexc(stops[-1][1])
    for p, c in stops[1:-1]:
        e = els.new(p); e.color = hexc(c)
    Lk.new(norm.outputs['Value'], ramp.inputs['Fac'])
    # shaved-ice grains: voronoi cells → bump domes + brightness variation + glints
    vor = N.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 210; vor.inputs['Randomness'].default_value = 1
    Lk.new(tc.outputs['Object'], vor.inputs['Vector'])
    # real snow photo maps (ambientCG Snow004, CC0), tiled ~1 per 12 cm via the pouch UVs
    uvn = N.new('ShaderNodeUVMap'); uvn.uv_map = 'UVMap'
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 0.95, 1)
    Lk.new(uvn.outputs['UV'], mp.inputs['Vector'])
    def img(name, colour=False):
        n = N.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(os.path.join(TEX, 'Snow004', f'Snow004_2K-JPG_{name}.jpg'))
        if not colour: n.image.colorspace_settings.name = 'Non-Color'
        Lk.new(mp.outputs['Vector'], n.inputs['Vector']); return n
    snow_c, snow_n, snow_r = img('Color', True), img('NormalGL'), img('Roughness')
    vor2 = N.new('ShaderNodeTexVoronoi'); vor2.feature = 'DISTANCE_TO_EDGE'; vor2.inputs['Scale'].default_value = 210
    Lk.new(tc.outputs['Object'], vor2.inputs['Vector'])
    bri = N.new('ShaderNodeMapRange'); bri.inputs['To Min'].default_value = 0.72; bri.inputs['To Max'].default_value = 1.3
    sepc = N.new('ShaderNodeSeparateColor'); Lk.new(vor.outputs['Color'], sepc.inputs['Color'])
    Lk.new(sepc.outputs[0], bri.inputs['Value'])
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.0
    gray = N.new('ShaderNodeCombineColor')
    for i in range(3): Lk.new(bri.outputs['Result'], gray.inputs[i])
    Lk.new(ramp.outputs['Color'], mul.inputs[6]); Lk.new(gray.outputs['Color'], mul.inputs[7])
    # lighter frost in the cracks between grains
    edge = N.new('ShaderNodeMapRange'); edge.inputs['From Max'].default_value = 0.12
    edge.inputs['To Min'].default_value = 0.35; edge.inputs['To Max'].default_value = 0.0
    Lk.new(vor2.outputs['Distance'], edge.inputs['Value'])
    frost = N.new('ShaderNodeMix'); frost.data_type = 'RGBA'; frost.inputs[7].default_value = (1, 1, 0.95, 1)
    Lk.new(edge.outputs['Result'], frost.inputs['Factor']); Lk.new(mul.outputs[2], frost.inputs[6])
    Lk.new(frost.outputs[2], b.inputs['Base Color']); Lk.new(frost.outputs[2], b.inputs['Subsurface Radius'])
    rough = N.new('ShaderNodeMapRange'); rough.inputs['To Min'].default_value = 0.12; rough.inputs['To Max'].default_value = 0.6
    Lk.new(vor2.outputs['Distance'], rough.inputs['Value']); rough.inputs['From Max'].default_value = 0.3
    rmix = N.new('ShaderNodeMath'); rmix.operation = 'MULTIPLY'
    Lk.new(rough.outputs['Result'], rmix.inputs[0]); Lk.new(snow_r.outputs['Color'], rmix.inputs[1])
    Lk.new(rmix.outputs['Value'], b.inputs['Roughness'])
    # colour: flavour ramp × real snow luminance (lights the crystals the way real ice does)
    sv = N.new('ShaderNodeMix'); sv.data_type = 'RGBA'; sv.blend_type = 'OVERLAY'; sv.inputs['Factor'].default_value = 0.3
    Lk.new(frost.outputs[2], sv.inputs[6]); Lk.new(snow_c.outputs['Color'], sv.inputs[7])
    Lk.new(sv.outputs[2], b.inputs['Base Color'])
    nmap = N.new('ShaderNodeNormalMap'); nmap.inputs['Strength'].default_value = 1.4
    Lk.new(snow_n.outputs['Color'], nmap.inputs['Color'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.9; bump.inputs['Distance'].default_value = 0.003
    Lk.new(nmap.outputs['Normal'], bump.inputs['Normal'])
    Lk.new(vor2.outputs['Distance'], bump.inputs['Height']); Lk.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m

def mat_gummy(hexcol):
    m, b = principled(f'MAT-gummy-{hexcol}', **{'Base Color': hexc(hexcol), 'Roughness': 0.62, 'Subsurface Weight': 0.7,
                                                  'Subsurface Scale': 0.006, 'Specular IOR Level': 0.35})
    b.inputs['Subsurface Radius'].default_value = (1.0, 0.4, 0.3)
    nt = m.node_tree; N = nt.nodes; Lk = nt.links
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1500
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.3; bump.inputs['Distance'].default_value = 0.0003
    Lk.new(nz.outputs['Fac'], bump.inputs['Height']); Lk.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m

SUGAR_MAT, _ = principled('MAT-sugar', **{'Base Color': hexc('#ffffff'), 'Roughness': 0.04, 'Transmission Weight': 0.97, 'IOR': 1.56, 'Specular IOR Level': 0.8})

def make_sugar():
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -5))
    s = bpy.context.active_object; s.name = 'GEO-sugar_grain'; s.scale = (0.0011, 0.0009, 0.0008)
    bpy.ops.object.transform_apply(scale=True)
    bev = s.modifiers.new('bev', 'BEVEL'); bev.width = 0.00008; bev.segments = 1
    s.data.materials.append(SUGAR_MAT)
    return s
SUGAR = make_sugar()

def sugar_coat(ob, count, R, r):
    """Real sugar crystals: small bevelled cubes scattered over the torus surface, one mesh per ring."""
    from mathutils import Matrix
    if GLB: count = min(count, 450)  # web model: lighter sugar
    bm = bmesh.new()
    for _ in range(count):
        u = random.uniform(0, 2 * math.pi); v = random.uniform(0, 2 * math.pi)
        n = Vector((math.cos(v) * math.cos(u), math.cos(v) * math.sin(u), math.sin(v)))
        p = Vector(((R + r * math.cos(v)) * math.cos(u), (R + r * math.cos(v)) * math.sin(u), r * math.sin(v))) + n * 0.0002
        s = random.uniform(0.00035, 0.0006)
        m = Matrix.Translation(p) @ Euler((random.uniform(0, 6.3), random.uniform(0, 6.3), random.uniform(0, 6.3))).to_matrix().to_4x4() @ Matrix.Diagonal((s, s * random.uniform(0.7, 1.1), s * random.uniform(0.6, 1.0), 1))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    me = bpy.data.meshes.new(ob.name + '_sugar'); bm.to_mesh(me); bm.free()
    so = link(bpy.data.objects.new(ob.name + '_sugar', me)); so.data.materials.append(SUGAR_MAT)
    so.parent = ob

def gummy_ring(hexcol, major=0.0155, minor=0.0068, loc=(0, 0, 0), rot=(0, 0, 0), sugar=3200):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=64, minor_segments=24, location=loc, rotation=rot)
    t = bpy.context.active_object; t.name = 'GEO-gummy'
    smooth(t); t.data.materials.append(mat_gummy(hexcol)); t['col'] = hexcol
    sugar_coat(t, sugar, major, minor)
    return t

# ---------------------------------------------------------------- build product
film = body_mesh('GEO-pouch_film', crinkle=1.0)
film.data.materials.append(mat_film())
wtex = bpy.data.textures.new('TEX-wrinkle', 'CLOUDS'); wtex.noise_scale = 0.018; wtex.noise_depth = 3
wr = film.modifiers.new('wrinkle', 'DISPLACE'); wr.texture = wtex; wr.strength = 0.0024; wr.mid_level = 0.5; wr.texture_coords = 'OBJECT'
sol = film.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.0004; sol.offset = 1
seam = seam_mesh('GEO-pouch_seams'); seam.data.materials.append(mat_seam())
slush = body_mesh('GEO-slush', inset=0.972, t1=FILL, mound=0.018)
slush.data.materials.append(mat_slush(FLAVOURS[FLAVOUR]))

top_z = H * FILL + 0.012
# heaped sugared gummy rings
ring_cols = [TOPPINGS[FLAVOUR][i % 6] for i in range(18)]
for i, c in enumerate(ring_cols):
    a = i / len(ring_cols) * 2 * math.pi * 1.6 + random.uniform(-0.3, 0.3)
    rad = 0.01 + (i % 3) * 0.019
    z = top_z + (0.012 if i > 7 else 0.0) + random.uniform(0, 0.012)
    gummy_ring(c, loc=(math.cos(a) * rad * 1.5, math.sin(a) * rad * 0.7, z),
               rot=(random.uniform(0.3, 1.6), random.uniform(-1.2, 1.2), random.uniform(0, 3)))

# ring lolly: stacked candy rings on a wooden stick
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
stick = bpy.context.active_object; stick.name = 'GEO-lolly_stick'; stick.scale = (0.012, 0.0024, 0.085)
bpy.ops.object.transform_apply(scale=True)
bv = stick.modifiers.new('bev', 'BEVEL'); bv.width = 0.0018; bv.segments = 4
wood, wb = principled('MAT-wood', **{'Base Color': hexc('#e5c28c'), 'Roughness': 0.8})
_wn = wood.node_tree.nodes; _wl = wood.node_tree.links
_wtc = _wn.new('ShaderNodeTexCoord'); _wmp = _wn.new('ShaderNodeMapping'); _wmp.inputs['Scale'].default_value = (6, 6, 6)
_wmp.inputs['Rotation'].default_value = (0, math.radians(90), 0)
_wl.new(_wtc.outputs['Object'], _wmp.inputs['Vector'])
_wc = _wn.new('ShaderNodeTexImage'); _wc.image = bpy.data.images.load(os.path.join(TEX, 'Wood049', 'Wood049_2K-JPG_Color.jpg')); _wc.projection = 'BOX'
_wnrm = _wn.new('ShaderNodeTexImage'); _wnrm.image = bpy.data.images.load(os.path.join(TEX, 'Wood049', 'Wood049_2K-JPG_NormalGL.jpg')); _wnrm.image.colorspace_settings.name = 'Non-Color'; _wnrm.projection = 'BOX'
for _n in (_wc, _wnrm): _wl.new(_wmp.outputs['Vector'], _n.inputs['Vector'])
_wmix = _wn.new('ShaderNodeMix'); _wmix.data_type = 'RGBA'; _wmix.inputs['Factor'].default_value = 0.55; _wmix.inputs[7].default_value = hexc('#f1dcb4')
_wl.new(_wc.outputs['Color'], _wmix.inputs[6]); _wl.new(_wmix.outputs[2], wb.inputs['Base Color'])
_wnm = _wn.new('ShaderNodeNormalMap'); _wl.new(_wnrm.outputs['Color'], _wnm.inputs['Color']); _wl.new(_wnm.outputs['Normal'], wb.inputs['Normal'])
stick.data.materials.append(wood)
lolly = bpy.data.objects.new('GRP-lolly', None); link(lolly)
stick.parent = lolly; stick.location = (0, 0, 0.036)
for i, c in enumerate([TOPPINGS[FLAVOUR][0], '#f3efd6', TOPPINGS[FLAVOUR][1], '#f5e6a3', TOPPINGS[FLAVOUR][0]]):
    r = gummy_ring(c, major=0.0115, minor=0.0068, loc=(0, 0, -0.012 + i * 0.0118), rot=(0, 0, random.uniform(0, 3)), sugar=3600)
    r.scale = (1, 1, 1.12); r.parent = lolly
lolly.scale = (1.35, 1.35, 1.35)
lolly.location = (-0.034, 0.004, top_z + 0.036); lolly.rotation_euler = (0.05, math.radians(-14), 0)

# striped straws
def straw(c1, loc, rot):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0032, depth=0.2, vertices=32, location=loc, rotation=rot)
    s = bpy.context.active_object; s.name = 'GEO-straw'; smooth(s)
    m, b = principled(f'MAT-straw-{c1}', **{'Roughness': 0.3, 'Coat Weight': 0.4})
    N = m.node_tree.nodes; Lk = m.node_tree.links
    tc = N.new('ShaderNodeTexCoord'); wv = N.new('ShaderNodeTexWave')
    wv.wave_type = 'BANDS'; wv.bands_direction = 'DIAGONAL'; wv.inputs['Scale'].default_value = 60
    wv.inputs['Distortion'].default_value = 0
    Lk.new(tc.outputs['Object'], wv.inputs['Vector'])
    st = N.new('ShaderNodeMath'); st.operation = 'GREATER_THAN'; st.inputs[1].default_value = 0.55
    Lk.new(wv.outputs['Fac'], st.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = hexc('#ffffff'); mx.inputs[7].default_value = hexc(c1)
    Lk.new(st.outputs['Value'], mx.inputs['Factor']); Lk.new(mx.outputs[2], b.inputs['Base Color'])
    s.data.materials.append(m)
straw('#d8243a', (0.008, 0.014, top_z + 0.07), (math.radians(-8), math.radians(10), 0))
straw('#2f9e44', (0.016, 0.016, top_z + 0.066), (math.radians(-6), math.radians(16), 0))

# upside-down 50 ml mini rum bottle (own label)
def revolve(name, prof, flat=0.62, segs=128):
    verts, faces = [], []
    for i in range(segs):
        a = i / segs * 2 * math.pi
        for r, z in prof: verts.append((r * math.cos(a), r * math.sin(a) * flat, z))
    n = len(prof)
    for i in range(segs):
        i2 = (i + 1) % segs
        for j in range(n - 1):
            faces.append((i * n + j, i2 * n + j, i2 * n + j + 1, i * n + j + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    ob = link(bpy.data.objects.new(name, me)); smooth(ob)
    return ob

prof = [(0.0001, 0.0), (0.017, 0.0005), (0.0185, 0.003), (0.0185, 0.058), (0.016, 0.066), (0.0075, 0.076),
        (0.0062, 0.08), (0.0062, 0.098), (0.0001, 0.098)]
bottle = bpy.data.objects.new('GRP-bottle', None); link(bottle)
glass = revolve('GEO-bottle_glass', prof)
gs = glass.modifiers.new('sub', 'SUBSURF'); gs.levels = gs.render_levels = 2
glass.data.materials.append(principled('MAT-glass', **{'Base Color': hexc('#ffffff'), 'Roughness': 0.015,
                                                         'Transmission Weight': 1.0, 'IOR': 1.5})[0])
liq_prof = [(0.0001, 0.03), (0.0172, 0.03), (0.0172, 0.057), (0.0148, 0.065), (0.0068, 0.075), (0.0054, 0.082), (0.0001, 0.082)]
liquid = revolve('GEO-bottle_liquid', liq_prof)
liquid.data.materials.append(principled('MAT-rum', **{'Base Color': hexc('#fff6dc'), 'Roughness': 0.0,
                                                        'Transmission Weight': 1.0, 'IOR': 1.36})[0])
def band(name, r, z0, z1, flat=0.62, segs=128):
    verts, faces, uvv = [], [], []
    for i in range(segs + 1):
        a = i / segs * 2 * math.pi
        for z in (z0, z1): verts.append((r * math.cos(a), r * math.sin(a) * flat, z)); uvv.append((i / segs, 0 if z == z0 else 1))
    for i in range(segs):
        faces.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    uvl = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices: uvl.data[li].uv = uvv[me.loops[li].vertex_index]
    ob = link(bpy.data.objects.new(name, me)); smooth(ob); return ob
label = band('GEO-bottle_label', 0.0187, 0.012, 0.052)
lm, lb = principled('MAT-label', **{'Roughness': 0.5})
_ln = lm.node_tree.nodes; _ll = lm.node_tree.links
li = _ln.new('ShaderNodeTexImage'); li.image = bpy.data.images.load(os.path.join(TEX, 'bottle_label.png'))
pap = _ln.new('ShaderNodeTexImage'); pap.image = bpy.data.images.load(os.path.join(TEX, 'Paper001', 'Paper001_2K-JPG_Color.jpg'))
papn = _ln.new('ShaderNodeTexImage'); papn.image = bpy.data.images.load(os.path.join(TEX, 'Paper001', 'Paper001_2K-JPG_NormalGL.jpg')); papn.image.colorspace_settings.name = 'Non-Color'
_pm = _ln.new('ShaderNodeMapping'); _pm.inputs['Scale'].default_value = (3, 0.75, 1); _uv = _ln.new('ShaderNodeUVMap')
_ll.new(_uv.outputs['UV'], _pm.inputs['Vector']); _ll.new(_pm.outputs['Vector'], pap.inputs['Vector']); _ll.new(_pm.outputs['Vector'], papn.inputs['Vector'])
_mul = _ln.new('ShaderNodeMix'); _mul.data_type = 'RGBA'; _mul.blend_type = 'MULTIPLY'; _mul.inputs['Factor'].default_value = 0.35
_ll.new(li.outputs['Color'], _mul.inputs[6]); _ll.new(pap.outputs['Color'], _mul.inputs[7]); _ll.new(_mul.outputs[2], lb.inputs['Base Color'])
_lnm = _ln.new('ShaderNodeNormalMap'); _lnm.inputs['Strength'].default_value = 0.5
_ll.new(papn.outputs['Color'], _lnm.inputs['Color']); _ll.new(_lnm.outputs['Normal'], lb.inputs['Normal'])
label.data.materials.append(lm)
bpy.ops.mesh.primitive_cylinder_add(radius=0.0072, depth=0.014, vertices=48, location=(0, 0, 0.1))
cap = bpy.context.active_object; cap.name = 'GEO-bottle_cap'; smooth(cap)
cap.data.materials.append(principled('MAT-cap', **{'Base Color': hexc('#d9d9d9'), 'Metallic': 1.0, 'Roughness': 0.25})[0])
for o in (glass, liquid, label, cap): o.parent = bottle
bottle.scale = (1.25, 1.25, 1.25)
bottle.location = (0.03, -0.008, top_z + 0.082)
bottle.rotation_euler = (math.radians(4), math.radians(180 + 20), math.radians(-4))   # inverted, neck into the slush

# ---------------------------------------------------------------- studio
def cyclorama():
    verts, faces = [], []
    prof = [(-1.2, 0.0), (0.15, 0.0)]
    R = 0.35
    for k in range(1, 13):
        a = k / 12 * math.pi / 2
        prof.append((0.15 + math.sin(a) * R, R - math.cos(a) * R))
    prof.append((0.15 + R, 2.0))
    xs = (-2.5, 2.5)
    for y, z in prof:
        for x in xs: verts.append((x, y, z))
    for j in range(len(prof) - 1):
        a = j * 2; faces.append((a, a + 1, a + 3, a + 2))
    me = bpy.data.meshes.new('GEO-cyc'); me.from_pydata(verts, [], faces); me.update()
    ob = link(bpy.data.objects.new('GEO-cyc', me)); smooth(ob)
    ob.data.materials.append(principled('MAT-backdrop', **{'Base Color': hexc('#e8441a'), 'Roughness': 0.9})[0])
    return ob
cyc = cyclorama(); cyc.location.y = 0.25
# everything that is product turns together
product = bpy.data.objects.new('GRP-product', None); link(product)
for o in list(scene.objects):
    if o is product or o.parent or o.type != 'MESH' or o.name in ('GEO-cyc', 'GEO-sugar_grain'): continue
    o.parent = product
for o in list(scene.objects):
    if o.type == 'EMPTY' and o is not product and not o.parent: o.parent = product
if GLB:
    # Web model: product only, modifiers applied; the site assigns materials by object name.
    for o in list(scene.objects):
        if o.name in ('GEO-cyc', 'GEO-sugar_grain'): bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in scene.objects: o.select_set(o.type in ('MESH', 'EMPTY'))
    out = os.path.join(HERE, GLB); os.makedirs(os.path.dirname(out), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True,
                              export_extras=True, export_yup=True, export_draco_mesh_compression_enable=True,
                              export_image_format='NONE', export_materials='PLACEHOLDER')
    print('EXPORTED', out); raise SystemExit(0)
if CUTOUT:
    # Clean cut-out, no shadow: backdrop only lends its orange bounce to the film.
    scene.render.film_transparent = True
    cyc.visible_camera = False

def area(name, energy, size, loc, color='#ffffff', shape='RECTANGLE', size_y=None):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.shape = shape; d.size = size
    if size_y: d.size_y = size_y
    d.color = hexc(color)[:3]
    o = link(bpy.data.objects.new(name, d)); o.location = loc
    tgt = Vector((0, 0, 0.14)); o.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
area('LGT-key', 40, 0.35, (-0.55, -0.6, 0.75), '#fff3e4')
area('LGT-fill', 8, 1.2, (0.8, -0.7, 0.3), '#ffe2cc', 'RECTANGLE', 0.8)
area('LGT-rim', 30, 0.5, (0.25, 0.55, 0.6), '#ffffff')
area('LGT-top', 10, 0.6, (0.0, -0.05, 0.9), '#ffffff')

world = bpy.data.worlds.new('WRL'); scene.world = world; world.use_nodes = True
_env = world.node_tree.nodes.new('ShaderNodeTexEnvironment'); _env.image = bpy.data.images.load(os.path.join(TEX, 'studio_small_09_2k.hdr'))
world.node_tree.links.new(_env.outputs['Color'], world.node_tree.nodes['Background'].inputs['Color'])
world.node_tree.nodes['Background'].inputs['Color'].default_value = hexc('#ff7a4a')
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.45

cam_d = bpy.data.cameras.new('CAM-hero'); cam_d.lens = 85
cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 8
cam = link(bpy.data.objects.new('CAM-hero', cam_d)); scene.camera = cam
cam.location = (0.0, -1.08, 0.28)
aim = Vector((0, 0, 0.165))
if '--closeup' in argv:
    cam.location = (0.0, -0.32, 0.26); aim = Vector((0, 0, 0.215))
cam.rotation_euler = (aim - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam_d.dof.focus_distance = (aim - cam.location).length - 0.03

# ---------------------------------------------------------------- render settings
scene.render.engine = 'CYCLES'
cy = scene.cycles
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'CUDA'; prefs.get_devices()
    for d in prefs.devices: d.use = True
    cy.device = 'GPU'
except Exception as e:
    print('GPU setup failed, CPU:', e)
cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
cy.use_denoising = True
cy.max_bounces = 24; cy.transmission_bounces = 16; cy.transparent_max_bounces = 16; cy.glossy_bounces = 8
cy.sample_clamp_indirect = 8
scene.render.resolution_x, scene.render.resolution_y = RES
scene.render.resolution_percentage = PCT
try:
    scene.view_settings.view_transform = 'Standard'; scene.view_settings.look = 'None'; scene.view_settings.exposure = -0.35
except Exception as e:
    print('look:', e)
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = os.path.join(HERE, OUT)
if not TURN: os.makedirs(os.path.dirname(scene.render.filepath), exist_ok=True)
if SAVE:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, f'brrrz_pouch_{FLAVOUR}.blend'))
if SWING:
    # one build, N stills: the product sweeps -DEG..+DEG; the web player ping-pongs and crossfades them
    scene.render.use_persistent_data = True
    d = os.path.join(HERE, OUT); os.makedirs(d, exist_ok=True)
    for i in range(SWING):
        product.rotation_euler.z = math.radians(-SWING_DEG + 2 * SWING_DEG * i / max(1, SWING - 1))
        scene.render.filepath = os.path.join(d, f'f{i:02d}.png')
        bpy.ops.render.render(write_still=True)
        print('FRAME', i, flush=True)
elif TURN:
    scene.frame_start, scene.frame_end = 1, TURN
    product.rotation_euler.z = 0; product.keyframe_insert('rotation_euler', index=2, frame=1)
    product.rotation_euler.z = 2 * math.pi * TURN / (TURN + 0); product.keyframe_insert('rotation_euler', index=2, frame=TURN + 1)
    for fc in product.animation_data.action.fcurves if hasattr(product.animation_data.action, 'fcurves') else []:
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
    scene.render.filepath = os.path.join(HERE, OUT, '')
    os.makedirs(scene.render.filepath, exist_ok=True)
    scene.render.filepath += '####'
    bpy.ops.render.render(animation=True)
else:
    bpy.ops.render.render(write_still=True)
print('RENDERED', scene.render.filepath)
