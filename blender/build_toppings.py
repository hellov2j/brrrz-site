"""BRRRZ click-toppings — Blender 5.2, Cycles, transparent sprites for the web hero.

  blender -b -P build_toppings.py -- --kind lime --frames 12 --res 480 --samples 64 --out renders/tops/lime

Kinds: gummy, lime, strawberry, ice, mango. Each renders N frames of one slow
tumble (360 deg) as cut-outs, lit by the same studio HDRI + area rig as the pouch.
Candy and sugar materials come from build_pouch.py (its definitions section only).
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Euler, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'build_pouch.py'), encoding='utf8').read()
exec(compile(_src.split('# ---------------------------------------------------------------- pouch shape')[0], 'build_pouch_head', 'exec'))
_mats = _src.split('# ---------------------------------------------------------------- materials')[1].split('# ---------------------------------------------------------------- build product')[0]
H = 0.23
exec(compile(_mats, 'build_pouch_mats', 'exec'))

KIND = arg('--kind', 'lime')
N = int(arg('--frames', '12'))
RESPX = int(arg('--res', '480'))
SAMP = int(arg('--samples', '64'))
OUTD = os.path.join(HERE, arg('--out', f'renders/tops/{KIND}'))
random.seed(11)

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']

def bevel(ob, w, seg=6):
    b = ob.modifiers.new('bev', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'NONE'
    return b

# ---------------------------------------------------------------- toppings
def lime():
    R, T = 0.024, 0.0075
    bpy.ops.mesh.primitive_cylinder_add(vertices=192, radius=R, depth=T)
    ob = bpy.context.active_object; ob.name = 'GEO-lime'; smooth(ob); bevel(ob, 0.0016, 8)
    m, N_, L, b = node_mat('MAT-lime')
    b.inputs['Roughness'].default_value = 0.22
    b.inputs['Subsurface Weight'].default_value = 0.6; b.inputs['Subsurface Scale'].default_value = 0.004
    b.inputs['Coat Weight'].default_value = 0.6; b.inputs['Coat Roughness'].default_value = 0.08   # wet cut face
    tc = N_.new('ShaderNodeTexCoord'); sep = N_.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs['Vector'])
    # polar coordinates on the face
    xx = N_.new('ShaderNodeMath'); xx.operation = 'MULTIPLY'; L.new(sep.outputs['X'], xx.inputs[0]); L.new(sep.outputs['X'], xx.inputs[1])
    yy = N_.new('ShaderNodeMath'); yy.operation = 'MULTIPLY'; L.new(sep.outputs['Y'], yy.inputs[0]); L.new(sep.outputs['Y'], yy.inputs[1])
    s2 = N_.new('ShaderNodeMath'); s2.operation = 'ADD'; L.new(xx.outputs[0], s2.inputs[0]); L.new(yy.outputs[0], s2.inputs[1])
    rr = N_.new('ShaderNodeMath'); rr.operation = 'SQRT'; L.new(s2.outputs[0], rr.inputs[0])
    rn = N_.new('ShaderNodeMath'); rn.operation = 'DIVIDE'; rn.inputs[1].default_value = R; L.new(rr.outputs[0], rn.inputs[0])
    ang = N_.new('ShaderNodeMath'); ang.operation = 'ARCTAN2'; L.new(sep.outputs['Y'], ang.inputs[0]); L.new(sep.outputs['X'], ang.inputs[1])
    seg = N_.new('ShaderNodeMath'); seg.operation = 'MULTIPLY'; seg.inputs[1].default_value = 10 / (2 * math.pi); L.new(ang.outputs[0], seg.inputs[0])
    fr = N_.new('ShaderNodeMath'); fr.operation = 'FRACT'; L.new(seg.outputs[0], fr.inputs[0])
    # membranes between the 10 segments
    md = N_.new('ShaderNodeMath'); md.operation = 'PINGPONG'; md.inputs[1].default_value = 0.5; L.new(fr.outputs[0], md.inputs[0])
    mem = N_.new('ShaderNodeMapRange'); mem.inputs['From Min'].default_value = 0.0; mem.inputs['From Max'].default_value = 0.035
    mem.inputs['To Min'].default_value = 1.0; mem.inputs['To Max'].default_value = 0.0; L.new(md.outputs[0], mem.inputs['Value'])
    # juice vesicles: voronoi stretched along the radius (polar space)
    cv = N_.new('ShaderNodeCombineXYZ'); rs = N_.new('ShaderNodeMath'); rs.operation = 'MULTIPLY'; rs.inputs[1].default_value = 9
    L.new(rn.outputs[0], rs.inputs[0]); L.new(rs.outputs[0], cv.inputs['X']); L.new(seg.outputs[0], cv.inputs['Y'])
    sc = N_.new('ShaderNodeMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = 6; L.new(seg.outputs[0], sc.inputs[0]); L.new(sc.outputs[0], cv.inputs['Y'])
    vor = N_.new('ShaderNodeTexVoronoi'); vor.feature = 'DISTANCE_TO_EDGE'; vor.inputs['Scale'].default_value = 1.0
    L.new(cv.outputs[0], vor.inputs['Vector'])
    ves = N_.new('ShaderNodeMapRange'); ves.inputs['From Max'].default_value = 0.25; L.new(vor.outputs['Distance'], ves.inputs['Value'])
    # flesh colour: ramp across the radius (core, flesh, pith, light rind, dark rind)
    ramp = N_.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, hexc('#f4f6df'); e[1].position, e[1].color = 1.0, hexc('#2c741c')
    for p, c in [(0.05, '#f4f6df'), (0.08, '#cfe56a'), (0.84, '#b7d84c'), (0.875, '#f1f3d8'), (0.925, '#eef1d2'), (0.94, '#6aaa3a'), (0.965, '#3a8a26')]:
        x = e.new(p); x.color = hexc(c)
    L.new(rn.outputs[0], ramp.inputs['Fac'])
    light = N_.new('ShaderNodeMix'); light.data_type = 'RGBA'; light.blend_type = 'SCREEN'
    L.new(ves.outputs['Result'], light.inputs['Factor']); light.inputs[7].default_value = hexc('#3a4010')
    L.new(ramp.outputs['Color'], light.inputs[6])
    inner = N_.new('ShaderNodeMath'); inner.operation = 'LESS_THAN'; inner.inputs[1].default_value = 0.86; L.new(rn.outputs[0], inner.inputs[0])
    mm = N_.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; L.new(mem.outputs['Result'], mm.inputs[0]); L.new(inner.outputs[0], mm.inputs[1])
    memc = N_.new('ShaderNodeMix'); memc.data_type = 'RGBA'; L.new(mm.outputs[0], memc.inputs['Factor'])
    L.new(light.outputs[2], memc.inputs[6]); memc.inputs[7].default_value = hexc('#f2f4dc')
    L.new(memc.outputs[2], b.inputs['Base Color']); L.new(memc.outputs[2], b.inputs['Subsurface Radius'])
    bmp = N_.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 0.6; bmp.inputs['Distance'].default_value = 0.0006
    hh = N_.new('ShaderNodeMath'); hh.operation = 'ADD'; L.new(ves.outputs['Result'], hh.inputs[0]); L.new(mm.outputs[0], hh.inputs[1])
    L.new(hh.outputs[0], bmp.inputs['Height']); L.new(bmp.outputs['Normal'], b.inputs['Normal'])
    ob.data.materials.append(m)
    ob.rotation_euler = (math.radians(70), 0, 0)
    return ob

def strawberry():
    ROWS, SEG = 72, 128
    rad = lambda t: 0.0195 * math.sin(math.pi * 0.5 * min(1, t * 1.12)) ** 0.85 * (1 - 0.32 * t ** 7) + 0.0004
    bm = bmesh.new(); rings = []
    for i in range(ROWS + 1):
        t = i / ROWS; ring = []
        for j in range(SEG):
            a = j / SEG * 2 * math.pi
            k = 1 + 0.045 * math.sin(a * 3 + t * 4) + 0.025 * math.sin(a * 7 - t * 9)
            ring.append(bm.verts.new((math.cos(a) * rad(t) * k, math.sin(a) * rad(t) * k, t * 0.042 - 0.021)))
        rings.append(ring)
    tip = bm.verts.new((0, 0, -0.0212)); top = bm.verts.new((0, 0, 0.0198))
    for i in range(ROWS):
        for j in range(SEG):
            bm.faces.new((rings[i][j], rings[i][(j + 1) % SEG], rings[i + 1][(j + 1) % SEG], rings[i + 1][j]))
    for j in range(SEG):
        bm.faces.new((tip, rings[0][(j + 1) % SEG], rings[0][j])); bm.faces.new((top, rings[-1][j], rings[-1][(j + 1) % SEG]))
    me = bpy.data.meshes.new('GEO-berry'); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new('GEO-berry', me)); smooth(ob)
    m, N_, L, b = node_mat('MAT-berry')
    b.inputs['Roughness'].default_value = 0.3; b.inputs['Subsurface Weight'].default_value = 0.5; b.inputs['Subsurface Scale'].default_value = 0.004
    b.inputs['Coat Weight'].default_value = 0.8; b.inputs['Coat Roughness'].default_value = 0.12
    tc = N_.new('ShaderNodeTexCoord'); sep = N_.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs['Vector'])
    zz = N_.new('ShaderNodeMapRange'); zz.inputs['From Min'].default_value = -0.021; zz.inputs['From Max'].default_value = 0.02
    L.new(sep.outputs['Z'], zz.inputs['Value'])
    ramp = N_.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    e[0].color = hexc('#9a0a1a'); e[1].color = hexc('#f2d6a6')
    for p, c in [(0.5, '#cc1428'), (0.86, '#e2443a'), (0.95, '#f0a070')]:
        x = e.new(p); x.color = hexc(c)
    L.new(zz.outputs['Result'], ramp.inputs['Fac'])
    L.new(ramp.outputs['Color'], b.inputs['Base Color']); L.new(ramp.outputs['Color'], b.inputs['Subsurface Radius'])
    nz = N_.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 600
    bmp = N_.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 0.15; bmp.inputs['Distance'].default_value = 0.0002
    L.new(nz.outputs['Fac'], bmp.inputs['Height']); L.new(bmp.outputs['Normal'], b.inputs['Normal'])
    ob.data.materials.append(m)
    # achenes in pits on a golden-angle lattice
    seed_m, _ = principled('MAT-achene', **{'Base Color': hexc('#e0bb3c'), 'Roughness': 0.35, 'Coat Weight': 0.5})
    pit_m, _ = principled('MAT-pit', **{'Base Color': hexc('#760716'), 'Roughness': 0.4, 'Coat Weight': 0.6})
    sb, pb = bmesh.new(), bmesh.new()
    for i in range(230):
        t = 0.06 + 0.82 * i / 230; a = i * 2.39996
        k = 1 + 0.045 * math.sin(a * 3 + t * 4) + 0.025 * math.sin(a * 7 - t * 9)
        p = Vector((math.cos(a) * rad(t) * k, math.sin(a) * rad(t) * k, t * 0.042 - 0.021))
        dr = (rad(t + 0.01) - rad(t - 0.01)) / 0.02
        n = Vector((math.cos(a) * 0.042, math.sin(a) * 0.042, -dr)).normalized()
        q = Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4()
        bmesh.ops.create_uvsphere(pb, u_segments=12, v_segments=8, radius=1, matrix=Matrix.Translation(p - n * 0.00025) @ q @ Matrix.Diagonal((0.0015, 0.0015, 0.0004, 1)))
        bmesh.ops.create_uvsphere(sb, u_segments=10, v_segments=8, radius=1, matrix=Matrix.Translation(p) @ q @ Euler((0.5, 0, 0)).to_matrix().to_4x4() @ Matrix.Diagonal((0.0005, 0.0005, 0.0009, 1)))
    for bmx, nm, mt in [(pb, 'GEO-pits', pit_m), (sb, 'GEO-achenes', seed_m)]:
        me = bpy.data.meshes.new(nm); bmx.to_mesh(me); bmx.free()
        o = link(bpy.data.objects.new(nm, me)); smooth(o); o.data.materials.append(mt); o.parent = ob
    # calyx: nine drooping sepals + stem
    leaf_m, lb = principled('MAT-calyx', **{'Base Color': hexc('#3a952a'), 'Roughness': 0.55, 'Sheen Weight': 0.15, 'Subsurface Weight': 0.3, 'Subsurface Scale': 0.002})
    for i in range(9):
        bpy.ops.mesh.primitive_plane_add(size=1)
        lf = bpy.context.active_object; lf.name = 'GEO-sepal'
        bm = bmesh.new(); bm.from_mesh(lf.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=12, use_grid_fill=True); bm.to_mesh(lf.data); bm.free()
        for v in lf.data.vertices:
            x, y = v.co.x, v.co.y + 0.5            # y: 0 base .. 1 tip
            w = math.sin(math.pi * min(1, y)) * (1 - 0.5 * y)
            v.co = Vector((x * w * 0.0075, y * 0.0235, 0.0018 * math.sin(math.pi * min(1, y)) - (y ** 3) * 0.0062 + (x * w) ** 2 * 0.002))  # reaches past the 17 mm shoulder, tip curls down
        sol = lf.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.0003
        lf.modifiers.new('sub', 'SUBSURF').levels = 1
        smooth(lf); lf.data.materials.append(leaf_m)
        lf.parent = ob; lf.location = (0, 0, 0.0212)
        lf.rotation_mode = 'ZXY'   # spin about the stem first, then tilt (set before the angles)
        lf.rotation_euler = (math.radians(4), 0, i / 9 * 2 * math.pi + random.uniform(-0.12, 0.12))
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.0009, depth=0.011, location=(0, 0, 0.025))
    st = bpy.context.active_object; smooth(st); st.data.materials.append(leaf_m); st.parent = ob
    ob.rotation_euler = (math.radians(-18), math.radians(10), 0)  # tip down, calyx up
    return ob

def ice():
    bpy.ops.mesh.primitive_cube_add(size=0.034)
    ob = bpy.context.active_object; ob.name = 'GEO-ice'; bevel(ob, 0.006, 8); smooth(ob)
    m, N_, L, b = node_mat('MAT-ice')
    b.inputs['Base Color'].default_value = hexc('#f4fbff'); b.inputs['Transmission Weight'].default_value = 1.0
    b.inputs['IOR'].default_value = 1.31; b.inputs['Roughness'].default_value = 0.04
    nz = N_.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 160; nz.inputs['Detail'].default_value = 4
    bmp = N_.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 0.25; bmp.inputs['Distance'].default_value = 0.0006
    L.new(nz.outputs['Fac'], bmp.inputs['Height']); L.new(bmp.outputs['Normal'], b.inputs['Normal'])
    rr = N_.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.02; rr.inputs['To Max'].default_value = 0.12
    L.new(nz.outputs['Fac'], rr.inputs['Value']); L.new(rr.outputs['Result'], b.inputs['Roughness'])
    ob.data.materials.append(m)
    # frosty core: volume scatter cloud, densest in the middle like a real freezer cube
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=0.0085)
    core = bpy.context.active_object; core.scale = (1, 1.15, 0.9)
    cm = bpy.data.materials.new('MAT-ice-core'); cm.use_nodes = True
    cn = cm.node_tree.nodes; cn.remove(cn['Principled BSDF'])
    vs = cn.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = 7  # milky haze, not a solid blob
    cm.node_tree.links.new(vs.outputs[0], cn['Material Output'].inputs['Volume'])
    core.data.materials.append(cm); core.parent = ob
    bub_m, _ = principled('MAT-bubble', **{'Base Color': hexc('#ffffff'), 'Transmission Weight': 1.0, 'IOR': 0.76, 'Roughness': 0.02})
    bb = bmesh.new()
    for _ in range(40):
        s = random.uniform(0.0003, 0.0009)
        bmesh.ops.create_icosphere(bb, subdivisions=2, radius=s, matrix=Matrix.Translation(Vector([random.uniform(-0.011, 0.011) for _ in range(3)])))
    me = bpy.data.meshes.new('GEO-bubbles'); bb.to_mesh(me); bb.free()
    bo = link(bpy.data.objects.new('GEO-bubbles', me)); smooth(bo); bo.data.materials.append(bub_m); bo.parent = ob
    return ob

def mango():
    bpy.ops.mesh.primitive_cube_add(size=0.028)
    ob = bpy.context.active_object; ob.name = 'GEO-mango'; bevel(ob, 0.0045, 8); smooth(ob)
    m, N_, L, b = node_mat('MAT-mango')
    b.inputs['Roughness'].default_value = 0.28
    b.inputs['Subsurface Weight'].default_value = 0.35; b.inputs['Subsurface Scale'].default_value = 0.004
    b.inputs['Coat Weight'].default_value = 0.7; b.inputs['Coat Roughness'].default_value = 0.1
    tc = N_.new('ShaderNodeTexCoord')
    wav = N_.new('ShaderNodeTexWave'); wav.wave_type = 'BANDS'; wav.bands_direction = 'Z'
    wav.inputs['Scale'].default_value = 300; wav.inputs['Distortion'].default_value = 3; wav.inputs['Detail'].default_value = 3
    L.new(tc.outputs['Object'], wav.inputs['Vector'])
    ramp = N_.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    e[0].color = hexc('#c24a00'); e[1].color = hexc('#d66000')
    L.new(wav.outputs['Fac'], ramp.inputs['Fac'])
    L.new(ramp.outputs['Color'], b.inputs['Base Color']); L.new(ramp.outputs['Color'], b.inputs['Subsurface Radius'])
    bmp = N_.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 0.12; bmp.inputs['Distance'].default_value = 0.0002
    L.new(wav.outputs['Fac'], bmp.inputs['Height']); L.new(bmp.outputs['Normal'], b.inputs['Normal'])
    ob.data.materials.append(m)
    return ob

def gummy():
    return gummy_ring(TOPPINGS['strawberry'][4], loc=(0, 0, 0), rot=(math.radians(60), 0, 0), sugar=3600)

ob = {'lime': lime, 'strawberry': strawberry, 'ice': ice, 'mango': mango, 'gummy': gummy}[KIND]()
pivot = link(bpy.data.objects.new('GRP-top', None))
ob.parent = pivot

# ---------------------------------------------------------------- light, camera, render (pouch studio)
def area(name, energy, size, loc, color='#ffffff'):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.size = size; d.color = hexc(color)[:3]
    o = link(bpy.data.objects.new(name, d)); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
k = 0.35  # the pouch rig, pulled in to topping scale
area('LGT-key', 40 * k * 0.45, 0.35 * k * 2, (-0.55 * k, -0.6 * k, 0.6 * k), '#fff3e4')
area('LGT-fill', 8 * k * 0.6, 1.2 * k, (0.8 * k, -0.7 * k, 0.1 * k), '#ffe2cc')
area('LGT-rim', 30 * k * 0.5, 0.5 * k, (0.25 * k, 0.55 * k, 0.45 * k), '#ffffff')
world = bpy.data.worlds.new('WRL'); scene.world = world; world.use_nodes = True
env = world.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(TEX, 'studio_small_09_2k.hdr'))
world.node_tree.links.new(env.outputs['Color'], world.node_tree.nodes['Background'].inputs['Color'])
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.45
cd = bpy.data.cameras.new('CAM'); cd.lens = 85
cam = link(bpy.data.objects.new('CAM', cd)); scene.camera = cam
cam.location = (0, -0.23, 0.03); cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()

scene.render.engine = 'CYCLES'; cy = scene.cycles
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'CUDA'; prefs.get_devices()
    for d in prefs.devices: d.use = True
    cy.device = 'GPU'
except Exception as e:
    print('GPU setup failed, CPU:', e)
cy.samples = SAMP; cy.use_adaptive_sampling = True; cy.use_denoising = True
cy.max_bounces = 16; cy.transmission_bounces = 16; cy.volume_bounces = 2
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = RESPX; scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'Standard'; scene.view_settings.look = 'None'; scene.view_settings.exposure = -0.35
scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'
scene.render.use_persistent_data = True
os.makedirs(OUTD, exist_ok=True)
if '--dry' in sys.argv:
    print('BUILT', KIND, len(bpy.data.objects)); raise SystemExit(0)
for i in range(N):
    a = i / N * 2 * math.pi
    pivot.rotation_euler = (math.sin(a) * 0.3, 0, a)  # one slow turn per loop, gently rocking
    scene.render.filepath = os.path.join(OUTD, f'f{i:02d}.png')
    bpy.ops.render.render(write_still=True)
    print('FRAME', KIND, i, flush=True)
