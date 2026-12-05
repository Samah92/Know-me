# Manarat Rouh — «من كانت الآخرة همّه» — painterly cel-shaded valley, built and rendered with Blender (bpy).
# Usage: python3 scene.py <outdir> [frames e.g. 0,90,300 | all] [scale%] [samples]
import bpy, math, random, sys, os
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
FR = sys.argv[2] if len(sys.argv) > 2 else '0'
SCALE = int(sys.argv[3]) if len(sys.argv) > 3 else 50
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 8
FPS = 30; DUR = 23.4; NF = round(DUR * FPS)
S = lambda t: round(t * FPS)  # seconds -> frame
rng = random.Random(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS; sc.frame_start = 0; sc.frame_end = NF - 1

# ---------------------------------------------------------------- helpers
def smooth(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def lerp(a, b, t): return a + (b - a) * t
def vlerp(a, b, t): return Vector(a).lerp(Vector(b), t)
def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, a)
def grey_of(c):  # dunya mood: cold, desaturated, darker
    l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
    return (lerp(c[0], l, .78) * .62, lerp(c[1], l, .78) * .66, lerp(c[2], l, .7) * .78 + .012, 1)
def dusk_of(c):  # closing mood: warm golden hour
    return (min(1, c[0] * 1.18 + .03), c[1] * .93 + .01, c[2] * .66, 1)

# mood timeline: 0 = dawn gold (akhira), 1 = grey (dunya), 2 = golden hour (ya Allah)
MOOD = [(0, 0), (S(9.0), 0), (S(10.6), 1), (S(16.0), 1), (S(19.5), 1.55), (S(22.2), 2), (NF, 2)]
def key_mood(socket, owner_tree):
    for f, v in MOOD:
        socket.default_value = v; socket.keyframe_insert('default_value', frame=f)
    ad = owner_tree.animation_data
    if ad and ad.action:
        for fc in _fcurves(ad.action):
            for k in fc.keyframe_points: k.interpolation = 'BEZIER'

def _fcurves(action):
    try:
        return action.fcurves
    except AttributeError:  # layered actions (Blender 4.4+/5.x)
        out = []
        for layer in action.layers:
            for strip in layer.strips:
                for cb in strip.channelbags: out += list(cb.fcurves)
        return out

SUN = Vector((0.55, -0.35, 0.76)).normalized()
HORIZON = [hexc('#ffe2a8'), hexc('#a9b2b8'), hexc('#ffb877')]  # fog / horizon per mood

def mood_mix(nt, cols, mood):
    """RGB that follows the 3 mood palettes. cols = (day, grey, dusk)."""
    N = nt.nodes; L = nt.links
    a, b, c = [N.new('ShaderNodeRGB') for _ in range(3)]
    a.outputs[0].default_value, b.outputs[0].default_value, c.outputs[0].default_value = cols
    m1 = N.new('ShaderNodeMix'); m1.data_type = 'RGBA'; m1.clamp_factor = True
    m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.clamp_factor = True
    L.new(mood, m1.inputs[0]); L.new(a.outputs[0], m1.inputs[6]); L.new(b.outputs[0], m1.inputs[7])
    sub = N.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = 1
    L.new(mood, sub.inputs[0]); L.new(sub.outputs[0], m2.inputs[0])
    L.new(m1.outputs[2], m2.inputs[6]); L.new(c.outputs[0], m2.inputs[7])
    return m2.outputs[2]

def palette(h, mood=True):
    c = hexc(h); return (c, grey_of(c), dusk_of(c)) if mood else (c, (c[0]*.85, c[1]*.85, c[2]*.85, 1), c)

def toon(name, lit, shade, deep=None, band=0.12, soft=0.05, tex=0.07, texscale=2.5, fog=True, emit=1.0,
         hi=None, hi_at=0.9, double=False, colattr=None, use_mood=True, cshadow=0.0):
    """Cel shader: N·sun -> 2-3 painted bands, brush noise, mood palettes, aerial perspective. Emission only."""
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    mood = N.new('ShaderNodeValue'); mood.name = 'MOOD'
    key_mood(mood.outputs[0], nt)
    geo = N.new('ShaderNodeNewGeometry')
    sun = N.new('ShaderNodeCombineXYZ'); sun.inputs[0].default_value, sun.inputs[1].default_value, sun.inputs[2].default_value = SUN
    dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    L.new(geo.outputs['Normal'], dot.inputs[0]); L.new(sun.outputs[0], dot.inputs[1])
    # brush noise wobbles the terminator so band edges look hand painted
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = texscale; nz.inputs['Detail'].default_value = 6
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    wob = N.new('ShaderNodeMapRange'); wob.inputs[3].default_value = -0.18; wob.inputs[4].default_value = 0.18
    L.new(nz.outputs['Fac'], wob.inputs[0])
    add = N.new('ShaderNodeMath'); add.operation = 'ADD'
    L.new(dot.outputs['Value'], add.inputs[0]); L.new(wob.outputs[0], add.inputs[1])
    lit_c = mood_mix(nt, palette(lit, use_mood), mood.outputs[0])
    sh_c = mood_mix(nt, palette(shade, use_mood), mood.outputs[0])
    f1 = N.new('ShaderNodeMapRange'); f1.inputs[1].default_value = band - soft; f1.inputs[2].default_value = band + soft
    L.new(add.outputs[0], f1.inputs[0])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    L.new(f1.outputs[0], mix.inputs[0]); L.new(sh_c, mix.inputs[6]); L.new(lit_c, mix.inputs[7])
    col = mix.outputs[2]
    if deep:
        dp = mood_mix(nt, palette(deep, use_mood), mood.outputs[0])
        f0 = N.new('ShaderNodeMapRange'); f0.inputs[1].default_value = -0.45; f0.inputs[2].default_value = -0.35
        L.new(add.outputs[0], f0.inputs[0])
        m0 = N.new('ShaderNodeMix'); m0.data_type = 'RGBA'
        L.new(f0.outputs[0], m0.inputs[0]); L.new(dp, m0.inputs[6]); L.new(col, m0.inputs[7]); col = m0.outputs[2]
    if hi:
        hc = mood_mix(nt, palette(hi, use_mood), mood.outputs[0])
        fh = N.new('ShaderNodeMapRange'); fh.inputs[1].default_value = hi_at - .03; fh.inputs[2].default_value = hi_at + .03
        L.new(add.outputs[0], fh.inputs[0])
        mh = N.new('ShaderNodeMix'); mh.data_type = 'RGBA'
        L.new(fh.outputs[0], mh.inputs[0]); L.new(col, mh.inputs[6]); L.new(hc, mh.inputs[7]); col = mh.outputs[2]
    if cshadow:  # drifting cloud shadows on the land
        geo2 = N.new('ShaderNodeNewGeometry'); drift = N.new('ShaderNodeCombineXYZ'); drift.name = 'DRIFT'
        for f_, v_ in ((0, 0.0), (NF, 14.0)):
            drift.inputs[0].default_value = v_; drift.inputs[0].keyframe_insert('default_value', frame=f_)
        ad_ = nt.animation_data
        for fc_ in _fcurves(ad_.action):
            if 'DRIFT' in fc_.data_path:
                for k_ in fc_.keyframe_points: k_.interpolation = 'LINEAR'
        dsub = N.new('ShaderNodeVectorMath'); dsub.operation = 'SUBTRACT'
        L.new(geo2.outputs['Position'], dsub.inputs[0]); L.new(drift.outputs[0], dsub.inputs[1])
        cn = N.new('ShaderNodeTexNoise'); cn.inputs['Scale'].default_value = .045; cn.inputs['Detail'].default_value = 2
        L.new(dsub.outputs[0], cn.inputs['Vector'])
        cr = N.new('ShaderNodeMapRange'); cr.inputs[1].default_value = .5; cr.inputs[2].default_value = .54
        cr.inputs[3].default_value = 1; cr.inputs[4].default_value = 1 - cshadow
        L.new(cn.outputs['Fac'], cr.inputs[0])
        csm = N.new('ShaderNodeMix'); csm.data_type = 'RGBA'; csm.blend_type = 'MULTIPLY'; csm.inputs[0].default_value = 1
        L.new(col, csm.inputs[6]); L.new(cr.outputs[0], csm.inputs[7]); col = csm.outputs[2]
    if colattr:  # vertex/instance gradient (grass tips etc.)
        at = N.new('ShaderNodeAttribute'); at.attribute_name = colattr
        mm = N.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.inputs[0].default_value = 1
        L.new(col, mm.inputs[6]); L.new(at.outputs['Color'], mm.inputs[7]); col = mm.outputs[2]
    # paper/brush grain: +-tex brightness
    gr = N.new('ShaderNodeTexNoise'); gr.inputs['Scale'].default_value = texscale * 9; gr.inputs['Detail'].default_value = 3
    L.new(tc.outputs['Object'], gr.inputs['Vector'])
    gm = N.new('ShaderNodeMapRange'); gm.inputs[3].default_value = 1 - tex; gm.inputs[4].default_value = 1 + tex
    L.new(gr.outputs['Fac'], gm.inputs[0])
    gmul = N.new('ShaderNodeMix'); gmul.data_type = 'RGBA'; gmul.blend_type = 'MULTIPLY'; gmul.inputs[0].default_value = 1
    L.new(col, gmul.inputs[6]); L.new(gm.outputs[0], gmul.inputs[7]); col = gmul.outputs[2]
    if fog:
        cam = N.new('ShaderNodeCameraData')
        fr = N.new('ShaderNodeMapRange'); fr.inputs[1].default_value = 25; fr.inputs[2].default_value = 260
        fr.inputs[3].default_value = 0; fr.inputs[4].default_value = 0.85
        L.new(cam.outputs['View Distance'], fr.inputs[0])
        fc = mood_mix(nt, HORIZON, mood.outputs[0])
        fm = N.new('ShaderNodeMix'); fm.data_type = 'RGBA'
        L.new(fr.outputs[0], fm.inputs[0]); L.new(col, fm.inputs[6]); L.new(fc, fm.inputs[7]); col = fm.outputs[2]
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = emit
    L.new(col, em.inputs['Color']); L.new(em.outputs[0], out.inputs['Surface'])
    return m

def mesh_obj(name, verts, faces, mat=None, smooth_shade=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if smooth_shade:
        for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    return ob

def keyseq(ob, path, frames_vals, interp='BEZIER'):
    for f, v in frames_vals:
        setattr(ob, path, v); ob.keyframe_insert(path, frame=f)
    if ob.animation_data and ob.animation_data.action:
        for fc in _fcurves(ob.animation_data.action):
            if fc.data_path == path:
                for k in fc.keyframe_points: k.interpolation = interp

def bake_path(ob, fn, step=1, f0=0, f1=None):
    """fn(frame) -> (loc, rot_euler, scale). Writes keyframes fast via fcurves."""
    f1 = NF - 1 if f1 is None else f1
    frames = list(range(f0, f1 + 1, step))
    if frames[-1] != f1: frames.append(f1)
    vals = [fn(f) for f in frames]
    ob.animation_data_create()
    act = bpy.data.actions.new(ob.name + 'Act'); ob.animation_data.action = act
    for i, v in enumerate(vals[0]): pass
    for path, idx in (('location', 0), ('rotation_euler', 1), ('scale', 2)):
        for ax in range(3):
            fc = None
            try:
                fc = act.fcurves.new(path, index=ax)
            except AttributeError:
                fc = act.fcurve_ensure_for_datablock(ob, path, index=ax)
            fc.keyframe_points.add(len(frames))
            co = []
            for f, v in zip(frames, vals): co += [f, v[idx][ax]]
            fc.keyframe_points.foreach_set('co', co)
            fc.keyframe_points.foreach_set('interpolation', [2] * len(frames))  # LINEAR
            fc.update()

# ---------------------------------------------------------------- terrain
def H(x, y):
    h = 2.3 * math.exp(-(x * x + (y * 1.2) ** 2) / 70.0)
    h += 0.55 * math.sin(x * 0.13 + 0.7) * math.cos(y * 0.10)
    h += 0.25 * math.sin(x * 0.41 + y * 0.27)
    h += 5.0 * (1 - math.exp(-max(0, y - 14) / 45)) + 1.2 * math.sin(x * .05 + y * .03) * min(1, max(0, y - 14) / 30)
    h -= 1.2 * math.exp(-((x - 9) ** 2 + (y + 2) ** 2) / 30)   # a dip on the right
    return h

LX, LY = 0.0, 0.0
LZ = H(LX, LY)
COIN_R, COIN_T = .17, .045
TOWER = Vector((0.05, -2.75, H(0.05, -2.75)))
ONE = Vector((0.55, -3.55, H(0.55, -3.55)))  # where the decreed coin lands

def grid(name, x0, x1, y0, y1, n, m, mat, fn=H):
    vs = []; fs = []
    for j in range(m + 1):
        for i in range(n + 1):
            x = lerp(x0, x1, i / n); y = lerp(y0, y1, j / m); vs.append((x, y, fn(x, y)))
    for j in range(m):
        for i in range(n):
            a = j * (n + 1) + i; fs.append((a, a + 1, a + n + 2, a + n + 1))
    return mesh_obj(name, vs, fs, mat)

M_GROUND = toon('ground', '#8fcf55', '#4c9a4c', deep='#2f6b45', band=0.30, soft=0.06, texscale=0.35, tex=0.09, cshadow=.3)
ground = grid('Ground', -90, 90, -40, 140, 150, 150, M_GROUND)
M_GRASSPATCH = M_GROUND
patch = grid('GrassPatch', -16, 16, -14, 12, 70, 60, M_GROUND)
patch.hide_render = False

# far mountains: layered blue silhouettes (aerial perspective is already in the fog term)
M_MTN = toon('mtn', '#9cc3d8', '#6f93b8', band=0.25, texscale=0.05, tex=0.04)
M_MTN2 = toon('mtn2', '#7fae9d', '#4f7f7a', band=0.25, texscale=0.08, tex=0.05)
def mountain(name, cx, cy, w, hgt, mat, seed):
    r = random.Random(seed)
    peaks = [(r.uniform(-w, w), r.uniform(.45, 1) * hgt, r.uniform(.18, .35) * w) for _ in range(6)]
    def f(x, y):
        z = 0
        for px, ph, pw in peaks:
            z = max(z, ph * math.exp(-((x - cx - px) ** 2) / (2 * pw * pw)) * math.exp(-((y - cy) ** 2) / (2 * (pw * .7) ** 2)))
        return z - 2
    return grid(name, cx - w * 1.6, cx + w * 1.6, cy - w * .8, cy + w * .8, 90, 40, mat, f)
mountain('MtnFar', -10, 190, 130, 48, M_MTN, 3)
mountain('MtnMid', 35, 120, 60, 20, M_MTN2, 5)

# ---------------------------------------------------------------- sky (world)
world = bpy.data.worlds.new('Sky'); sc.world = world
try: world.use_nodes = True
except Exception: pass
wn = world.node_tree; WN = wn.nodes; WL = wn.links; WN.clear()
wout = WN.new('ShaderNodeOutputWorld'); wmood = WN.new('ShaderNodeValue'); key_mood(wmood.outputs[0], wn)
wtc = WN.new('ShaderNodeTexCoord'); wsep = WN.new('ShaderNodeSeparateXYZ'); WL.new(wtc.outputs['Generated'], wsep.inputs[0])
# NB: in a world shader 'Generated' is the view direction
zen = mood_mix(wn, (hexc('#5d9fe0'), hexc('#59626e'), hexc('#5b6fb0')), wmood.outputs[0])
mid = mood_mix(wn, (hexc('#a9d3ee'), hexc('#8a939c'), hexc('#e8a6a0')), wmood.outputs[0])
hor = mood_mix(wn, HORIZON, wmood.outputs[0])
r1 = WN.new('ShaderNodeMapRange'); r1.inputs[1].default_value = 0.0; r1.inputs[2].default_value = 0.22
r2 = WN.new('ShaderNodeMapRange'); r2.inputs[1].default_value = 0.18; r2.inputs[2].default_value = 0.75
for r in (r1, r2): WL.new(wsep.outputs['Z'], r.inputs[0]); r.interpolation_type = 'SMOOTHSTEP'
ma = WN.new('ShaderNodeMix'); ma.data_type = 'RGBA'; WL.new(r1.outputs[0], ma.inputs[0]); WL.new(hor, ma.inputs[6]); WL.new(mid, ma.inputs[7])
mb = WN.new('ShaderNodeMix'); mb.data_type = 'RGBA'; WL.new(r2.outputs[0], mb.inputs[0]); WL.new(ma.outputs[2], mb.inputs[6]); WL.new(zen, mb.inputs[7])
# soft sun glow + disc toward SUN
sunv = WN.new('ShaderNodeCombineXYZ'); sunv.inputs[0].default_value, sunv.inputs[1].default_value, sunv.inputs[2].default_value = (0.62, 0.78, 0.12)
nrm = WN.new('ShaderNodeVectorMath'); nrm.operation = 'NORMALIZE'; WL.new(sunv.outputs[0], nrm.inputs[0])
sd = WN.new('ShaderNodeVectorMath'); sd.operation = 'DOT_PRODUCT'; WL.new(wtc.outputs['Generated'], sd.inputs[0]); WL.new(nrm.outputs[0], sd.inputs[1])
sp = WN.new('ShaderNodeMath'); sp.operation = 'POWER'; sp.inputs[1].default_value = 18; sp.use_clamp = True
cl = WN.new('ShaderNodeMath'); cl.operation = 'MAXIMUM'; cl.inputs[1].default_value = 0
WL.new(sd.outputs['Value'], cl.inputs[0]); WL.new(cl.outputs[0], sp.inputs[0])
sg = mood_mix(wn, (hexc('#fff1c4'), hexc('#a6adb3'), hexc('#ffd08a')), wmood.outputs[0])
mc = WN.new('ShaderNodeMix'); mc.data_type = 'RGBA'; mc.blend_type = 'SCREEN'
spm = WN.new('ShaderNodeMath'); spm.operation = 'MULTIPLY'; spm.inputs[1].default_value = 0.85
WL.new(sp.outputs[0], spm.inputs[0]); WL.new(spm.outputs[0], mc.inputs[0])
WL.new(mb.outputs[2], mc.inputs[6]); WL.new(sg, mc.inputs[7])
bg = WN.new('ShaderNodeBackground'); WL.new(mc.outputs[2], bg.inputs['Color']); WL.new(bg.outputs[0], wout.inputs['Surface'])

# ---------------------------------------------------------------- cumulus clouds (metaballs, cel shaded)
M_CLOUD = toon('cloud', '#fffaf2', '#c6cde8', band=-0.32, soft=0.08, texscale=0.03, tex=0.02, fog=False,
               hi='#ffffff', hi_at=0.8)
clouds = []
def cumulus(name, cx, cy, cz, size, seed):
    r = random.Random(seed)
    mbd = bpy.data.metaballs.new(name); mbd.resolution = 2; mbd.render_resolution = size * .022; mbd.threshold = 0.6
    ob = bpy.data.objects.new(name, mbd); sc.collection.objects.link(ob); ob.location = (cx, cy, cz)
    mbd.materials.append(M_CLOUD)
    # flat bottom row of ellipsoids, towering puffs above
    for i in range(9):
        e = mbd.elements.new(); e.type = 'ELLIPSOID'
        e.co = (lerp(-.9, .9, i / 8) * size + r.uniform(-.1, .1) * size, r.uniform(-.2, .2) * size, 0); e.radius = size * r.uniform(.42, .55)
        e.size_x, e.size_y, e.size_z = 1.3, 1.0, .6
    core = []
    for i in range(26):
        k = (i / 26) ** .8
        c_ = (r.uniform(-.85, .85) * size * (1 - .6 * k), r.uniform(-.25, .25) * size, size * (.2 + 1.8 * k))
        e = mbd.elements.new(); e.co = c_; e.radius = size * r.uniform(.38, .5) * (1.15 - .5 * k); core.append((c_, e.radius))
    for i in range(18):  # cauliflower puffs on the surface
        c_, rad = core[r.randrange(len(core))]
        d = Vector((r.uniform(-1, 1), r.uniform(-.6, 0), r.uniform(-.1, 1))).normalized()
        e = mbd.elements.new(); e.co = Vector(c_) + d * rad * .6; e.radius = rad * r.uniform(.45, .6)
    clouds.append(ob); return ob
cumulus('Cloud1', -55, 210, 30, 26, 11)
cumulus('Cloud2', 30, 240, 55, 38, 12)
cumulus('Cloud3', 95, 230, 22, 22, 13)
cumulus('Cloud4', -120, 260, 70, 30, 14)
cumulus('Cloud5', -20, 230, 120, 20, 15)
cumulus('Cloud6', 60, 200, 105, 14, 16)
for i, c in enumerate(clouds):  # slow drift
    x0 = c.location.x
    keyseq(c, 'location', [(0, (x0, c.location.y, c.location.z)), (NF, (x0 + 9 + i, c.location.y, c.location.z))], 'LINEAR')

# ---------------------------------------------------------------- the tree (lush clumps)
M_LEAF = toon('leaf', '#7cc35a', '#3f8a4d', deep='#245a3c', band=0.18, soft=0.05, texscale=1.2, tex=0.08, hi='#c8ea86', hi_at=0.78)
M_BARK = toon('bark', '#8a6a4f', '#4f3a2e', band=0.1, texscale=3, tex=0.08)
def tree(name, x, y, s, seed):
    z = H(x, y); r = random.Random(seed)
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=.32 * s, radius2=.14 * s, depth=3.6 * s, location=(x, y, z + 1.6 * s))
    tr = bpy.context.object; tr.name = name + 'Trunk'; tr.data.materials.append(M_BARK)
    for p in tr.data.polygons: p.use_smooth = True
    mbd = bpy.data.metaballs.new(name); mbd.resolution = .3; mbd.render_resolution = .16; mbd.threshold = .6
    ob = bpy.data.objects.new(name, mbd); sc.collection.objects.link(ob); ob.location = (x, y, z + 3.6 * s)
    mbd.materials.append(M_LEAF)
    for i in range(22):
        a = r.uniform(0, 6.28); rr = r.uniform(0, 1.5) * s
        e = mbd.elements.new(); e.co = (math.cos(a) * rr, math.sin(a) * rr * .8, r.uniform(-.6, 1.9) * s)
        e.radius = r.uniform(.8, 1.25) * s
    return ob
tree('TreeBig', -4.6, 3.4, 1.15, 21)
tree('TreeFar1', 13, 26, 1.0, 22); tree('TreeFar2', 16.5, 28, .8, 23); tree('TreeFar3', -21, 34, 1.1, 24)
tree('TreeFar4', -26, 31, .8, 25); tree('TreeFar5', 30, 45, 1.2, 26)

# ---------------------------------------------------------------- the lantern (manara)
M_POST = toon('post', '#5b4636', '#33261f', band=0.1, tex=0.05)
M_IRON = toon('iron', '#3d4a48', '#1f2827', band=0.1, tex=0.04, hi='#7d8f8a', hi_at=0.7)
LANT_H = 1.55
bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.07, depth=LANT_H, location=(LX, LY, LZ + LANT_H / 2))
bpy.context.object.data.materials.append(M_POST)
bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.32, depth=.1, location=(LX, LY, LZ + .05))
bpy.context.object.data.materials.append(M_POST)
LC = Vector((LX, LY, LZ + LANT_H + .33))  # lamp centre
# glass body: hexagonal prism with glowing panes (emission animated)
lamp_mat = bpy.data.materials.new('lampglass')
try: lamp_mat.use_nodes = True
except Exception: pass
ln = lamp_mat.node_tree; ln.nodes.clear()
lo = ln.nodes.new('ShaderNodeOutputMaterial'); le = ln.nodes.new('ShaderNodeEmission'); le.name = 'E'
le.inputs['Color'].default_value = hexc('#ffd27a'); ln.links.new(le.outputs[0], lo.inputs['Surface'])
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.2, depth=.46, location=LC)
lampbody = bpy.context.object; lampbody.data.materials.append(lamp_mat)
bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=.3, radius2=.02, depth=.28, location=LC + Vector((0, 0, .37)))
bpy.context.object.data.materials.append(M_IRON)
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.24, depth=.05, location=LC + Vector((0, 0, -.25)))
bpy.context.object.data.materials.append(M_IRON)
bpy.ops.mesh.primitive_torus_add(major_radius=.06, minor_radius=.015, location=LC + Vector((0, 0, .55)), rotation=(1.57, 0, 0))
bpy.context.object.data.materials.append(M_IRON)
for i in range(6):  # frame bars
    a = i * math.pi / 3
    bpy.ops.mesh.primitive_cube_add(size=1, location=LC + Vector((math.cos(a) * .2, math.sin(a) * .2, 0)))
    b = bpy.context.object; b.scale = (.025, .025, .46); b.data.materials.append(M_IRON)

# glow: additive transparent sphere with facing falloff
def glow_mat(name, color, power=3.0):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    o = N.new('ShaderNodeOutputMaterial'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1
    L.new(lw.outputs['Facing'], inv.inputs[1])
    pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = power; L.new(inv.outputs[0], pw.inputs[0])
    k = N.new('ShaderNodeValue'); k.name = 'K'; k.outputs[0].default_value = 1
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(pw.outputs[0], mul.inputs[0]); L.new(k.outputs[0], mul.inputs[1])
    em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = color; L.new(mul.outputs[0], em.inputs['Strength'])
    tr = N.new('ShaderNodeBsdfTransparent'); ad = N.new('ShaderNodeAddShader')
    L.new(tr.outputs[0], ad.inputs[0]); L.new(em.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], o.inputs['Surface'])
    return m
GLOW = glow_mat('glow', hexc('#ffc95e'), 3.2)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0, location=LC)
glow = bpy.context.object; glow.data.materials.append(GLOW)
for p in glow.data.polygons: p.use_smooth = True
GLOW2 = glow_mat('glow2', hexc('#fff0c4'), 5.0)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0, location=LC)
glow2 = bpy.context.object; glow2.data.materials.append(GLOW2)
for p in glow2.data.polygons: p.use_smooth = True

# lamp intensity timeline: (frame, pane strength, glow size, glow k)
LAMP = [(0, 1.6, 1.0, .3), (S(2.8), 1.7, 1.05, .32), (S(3.7), 2.6, 1.6, .5), (S(8.8), 2.5, 1.55, .48),
        (S(10.4), .55, .8, .08), (S(13.4), .45, .75, .06), (S(15.3), .3, .6, .04), (S(19.0), .6, .8, .1),
        (S(21.6), 1.8, 1.2, .35), (S(22.4), 2.6, 1.6, .5), (NF, 2.5, 1.55, .48)]
lev = le.inputs['Strength']; gk = GLOW.node_tree.nodes['K'].outputs[0]; gk2 = GLOW2.node_tree.nodes['K'].outputs[0]
for f, st, sz, k in LAMP:
    lev.default_value = st; lev.keyframe_insert('default_value', frame=f)
    gk.default_value = k; gk.keyframe_insert('default_value', frame=f)
    gk2.default_value = k * 2.2; gk2.keyframe_insert('default_value', frame=f)
    glow.scale = (sz,) * 3; glow.keyframe_insert('scale', frame=f)
    glow2.scale = (sz * .4,) * 3; glow2.keyframe_insert('scale', frame=f)
# flicker while the world is grey
for f in range(S(10.4), S(19.0), 3):
    k = .06 + .04 * math.sin(f * 1.7) * math.sin(f * .37)
    gk.default_value = k; gk.keyframe_insert('default_value', frame=f)

# ---------------------------------------------------------------- grass (geometry nodes, wind + bow)
# blade mesh with a dark-root -> light-tip gradient
bv = [(-.022, 0, 0), (.022, 0, 0), (-.014, .01, .45), (.014, .01, .45), (0, .04, 1.0)]
bf = [(0, 1, 3, 2), (2, 3, 4)]
blade = mesh_obj('Blade', bv, bf, smooth_shade=False)
ca = blade.data.color_attributes.new('tip', 'FLOAT_COLOR', 'POINT')
for i, v in enumerate(bv):
    t = v[2]; ca.data[i].color = (lerp(.32, 1.2, t), lerp(.48, 1.12, t), lerp(.55, .85, t), 1)
blade.hide_render = True; blade.hide_viewport = True
M_GRASS = toon('grass', '#9fd65a', '#4f9f4a', band=-0.1, soft=0.3, texscale=.25, tex=.16, colattr='tip', hi='#e2f29a', hi_at=0.9, cshadow=.3)
blade.data.materials.append(M_GRASS)

ng = bpy.data.node_groups.new('GrassGN', 'GeometryNodeTree')
ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
GN = ng.nodes; GL = ng.links
gi = GN.new('NodeGroupInput'); go = GN.new('NodeGroupOutput')
dist = GN.new('GeometryNodeDistributePointsOnFaces'); dist.inputs['Density'].default_value = 150; dist.inputs['Seed'].default_value = 3
GL.new(gi.outputs[0], dist.inputs['Mesh'])
oi = GN.new('GeometryNodeObjectInfo'); oi.inputs['Object'].default_value = blade; oi.transform_space = 'ORIGINAL'
pos = GN.new('GeometryNodeInputPosition'); tm = GN.new('GeometryNodeInputSceneTime')
# wind field: drifting noise
wsc = GN.new('ShaderNodeVectorMath'); wsc.operation = 'SCALE'; wsc.inputs[3].default_value = .16
GL.new(pos.outputs[0], wsc.inputs[0])
tvec = GN.new('ShaderNodeCombineXYZ'); tmx = GN.new('ShaderNodeMath'); tmx.operation = 'MULTIPLY'; tmx.inputs[1].default_value = .9
GL.new(tm.outputs['Seconds'], tmx.inputs[0]); GL.new(tmx.outputs[0], tvec.inputs[0]); GL.new(tmx.outputs[0], tvec.inputs[1])
wadd = GN.new('ShaderNodeVectorMath'); wadd.operation = 'ADD'; GL.new(wsc.outputs[0], wadd.inputs[0]); GL.new(tvec.outputs[0], wadd.inputs[1])
wn_ = GN.new('ShaderNodeTexNoise'); wn_.inputs['Scale'].default_value = 1.2; wn_.inputs['Detail'].default_value = 2
GL.new(wadd.outputs[0], wn_.inputs['Vector'])
wsep2 = GN.new('ShaderNodeSeparateXYZ'); GL.new(wn_.outputs['Color'], wsep2.inputs[0])
wamp = GN.new('ShaderNodeValue'); wamp.name = 'WIND'; wamp.outputs[0].default_value = .9
wx = GN.new('ShaderNodeMath'); wx.operation = 'SUBTRACT'; wx.inputs[1].default_value = .5; GL.new(wsep2.outputs[0], wx.inputs[0])
wy = GN.new('ShaderNodeMath'); wy.operation = 'SUBTRACT'; wy.inputs[1].default_value = .5; GL.new(wsep2.outputs[1], wy.inputs[0])
wv = GN.new('ShaderNodeCombineXYZ'); GL.new(wx.outputs[0], wv.inputs[0]); GL.new(wy.outputs[0], wv.inputs[1])
wvs = GN.new('ShaderNodeVectorMath'); wvs.operation = 'SCALE'; GL.new(wv.outputs[0], wvs.inputs[0]); GL.new(wamp.outputs[0], wvs.inputs['Scale'])
# steady breeze to the left + bow toward (or away from) the lantern
brz = GN.new('ShaderNodeCombineXYZ'); brz.inputs[0].default_value = -.25; brz.inputs[1].default_value = .1; brz.inputs[2].default_value = 1
lpos = GN.new('ShaderNodeCombineXYZ'); lpos.inputs[0].default_value = LX; lpos.inputs[1].default_value = LY
pxy = GN.new('ShaderNodeVectorMath'); pxy.operation = 'MULTIPLY'; pxy.inputs[1].default_value = (1, 1, 0)
GL.new(pos.outputs[0], pxy.inputs[0])
tow = GN.new('ShaderNodeVectorMath'); tow.operation = 'SUBTRACT'; GL.new(lpos.outputs[0], tow.inputs[0]); GL.new(pxy.outputs[0], tow.inputs[1])
town = GN.new('ShaderNodeVectorMath'); town.operation = 'NORMALIZE'; GL.new(tow.outputs[0], town.inputs[0])
bow = GN.new('ShaderNodeValue'); bow.name = 'BOW'; bow.outputs[0].default_value = 0
tows = GN.new('ShaderNodeVectorMath'); tows.operation = 'SCALE'; GL.new(town.outputs[0], tows.inputs[0]); GL.new(bow.outputs[0], tows.inputs['Scale'])
s1 = GN.new('ShaderNodeVectorMath'); s1.operation = 'ADD'; GL.new(brz.outputs[0], s1.inputs[0]); GL.new(wvs.outputs[0], s1.inputs[1])
s2 = GN.new('ShaderNodeVectorMath'); s2.operation = 'ADD'; GL.new(s1.outputs[0], s2.inputs[0]); GL.new(tows.outputs[0], s2.inputs[1])
# gust (scatter): a global push in a direction
gust = GN.new('ShaderNodeCombineXYZ'); gust.name = 'GUST'
s3 = GN.new('ShaderNodeVectorMath'); s3.operation = 'ADD'; GL.new(s2.outputs[0], s3.inputs[0]); GL.new(gust.outputs[0], s3.inputs[1])
align = GN.new('FunctionNodeAlignRotationToVector'); align.axis = 'Z'; GL.new(s3.outputs[0], align.inputs['Vector'])
rnd = GN.new('FunctionNodeRandomValue'); rnd.data_type = 'FLOAT'
rnd.inputs['Min'].default_value = .22; rnd.inputs['Max'].default_value = .52
iop = GN.new('GeometryNodeInstanceOnPoints')
GL.new(dist.outputs['Points'], iop.inputs['Points']); GL.new(oi.outputs['Geometry'], iop.inputs['Instance'])
GL.new(align.outputs[0], iop.inputs['Rotation'])
onep = GN.new('ShaderNodeCombineXYZ'); onep.inputs[0].default_value = ONE.x; onep.inputs[1].default_value = ONE.y
od = GN.new('ShaderNodeVectorMath'); od.operation = 'DISTANCE'; GL.new(pxy.outputs[0], od.inputs[0]); GL.new(onep.outputs[0], od.inputs[1])
omr = GN.new('ShaderNodeMapRange'); omr.inputs[1].default_value = .25; omr.inputs[2].default_value = 1.4
omr.inputs[3].default_value = .2; omr.inputs[4].default_value = 1
GL.new(od.outputs['Value'], omr.inputs[0])
osc = GN.new('ShaderNodeMath'); osc.operation = 'MULTIPLY'; GL.new(rnd.outputs[0], osc.inputs[0]); GL.new(omr.outputs[0], osc.inputs[1])
GL.new(osc.outputs[0], iop.inputs['Scale'])
rz = GN.new('FunctionNodeRandomValue'); rz.data_type = 'FLOAT_VECTOR'
rz.inputs['Min'].default_value = (0, 0, 0); rz.inputs['Max'].default_value = (0, 0, 6.28); rz.inputs['Seed'].default_value = 9
e2r = GN.new('FunctionNodeEulerToRotation'); GL.new(rz.outputs[0], e2r.inputs[0])
rot = GN.new('GeometryNodeRotateInstances'); GL.new(iop.outputs[0], rot.inputs['Instances']); GL.new(e2r.outputs[0], rot.inputs['Rotation'])
rot.inputs['Local Space'].default_value = True
setm = GN.new('GeometryNodeSetMaterial'); setm.inputs['Material'].default_value = M_GRASS
GL.new(rot.outputs[0], setm.inputs['Geometry'])
GL.new(setm.outputs[0], go.inputs[0])
patch_mod = patch.modifiers.new('Grass', 'NODES'); patch_mod.node_group = ng
patch.data.materials.clear(); patch.data.materials.append(M_GROUND)
# patch geometry is replaced by grass; ground below stays visible
# bow / gust timeline
for f, v in [(0, 0), (S(6.4), 0), (S(7.4), .9), (S(9.0), .7), (S(10.5), 0), (S(13.4), 0), (S(13.7), -1.4), (S(15.4), -.4), (S(17), 0), (NF, 0)]:
    bow.outputs[0].default_value = v; bow.outputs[0].keyframe_insert('default_value', frame=f)
for f, v in [(0, 0), (S(13.4), 0), (S(13.7), 1.6), (S(14.8), 1.2), (S(16.5), 0), (NF, 0)]:
    gust.inputs[0].default_value = v; gust.inputs[0].keyframe_insert('default_value', frame=f)
for f, v in [(0, .7), (S(9.0), .7), (S(10.5), 1.3), (S(13.4), 1.5), (S(15.5), 1.6), (S(17.5), .6), (NF, .55)]:
    wamp.outputs[0].default_value = v; wamp.outputs[0].keyframe_insert('default_value', frame=f)

# ---------------------------------------------------------------- petals  (the "shaml": gathered, then scattered)
M_PET_A = toon('petalA', '#fff6df', '#f1cf9a', band=-.3, soft=.3, tex=.02, fog=False, emit=1.05)
M_PET_B = toon('petalB', '#ffd98a', '#e5a94a', band=-.3, soft=.3, tex=.02, fog=False, emit=1.05)
pv = [(-.5, 0, 0), (0, -.28, .05), (.5, 0, 0), (0, .28, .05)]
NP = 170
T_GATHER0, T_GATHER1 = 4.75, 6.3
T_SCAT = 13.5
for i in range(NP):
    r = random.Random(100 + i)
    ob = mesh_obj(f'Petal{i}', pv, [(0, 1, 2, 3)], M_PET_A if i % 3 else M_PET_B, smooth_shade=False)
    s = r.uniform(.09, .15)
    home = Vector((r.uniform(-9, 9), r.uniform(-7, 10), 0)); home.z = H(home.x, home.y) + r.uniform(.6, 5.5)
    ph = r.uniform(0, 6.28); w1 = r.uniform(.3, .7)
    ringR = r.uniform(.75, 1.35); ringZ = LC.z + r.uniform(-.75, .6); ang0 = r.uniform(0, 6.28); spd = r.uniform(.7, 1.1)
    delay = r.uniform(0, .5)
    sd = Vector((r.uniform(-1, 1), r.uniform(-.2, 1), 0)).normalized()
    scat_v = Vector((sd.x * r.uniform(5, 11) - 6, sd.y * r.uniform(4, 9) + 3, r.uniform(1.5, 6)))
    back = r.uniform(0, 1)
    def fn(f, home=home, ph=ph, w1=w1, ringR=ringR, ringZ=ringZ, ang0=ang0, spd=spd, delay=delay, scat_v=scat_v, s=s, back=back):
        t = f / FPS
        drift = home + Vector((math.sin(t * w1 + ph) * .8 - t * .15, math.cos(t * w1 * .7 + ph) * .5, math.sin(t * .9 + ph) * .35))
        sp_ = spd * (1 - .55 * smooth((t - 9.2) / 1.5))
        ang = ang0 + t * sp_
        ring = Vector((LX + math.cos(ang) * ringR, LY + math.sin(ang) * ringR, ringZ + math.sin(t * 2 + ph) * .08))
        g = smooth((t - T_GATHER0 - delay) / (T_GATHER1 - T_GATHER0))
        # spiral-in: radius shrinks from the drift position while turning
        p = drift.lerp(ring, g)
        if g > 0 and g < 1:
            p += Vector((math.cos(ang * 2), math.sin(ang * 2), .3)) * math.sin(g * math.pi) * 1.2
        tu = t * 2.1 + ph
        rot_ = (math.sin(tu) * .9, math.cos(tu * .8) * .9, tu * .6)
        sc_ = s
        ts = t - T_SCAT - delay * .3
        if ts > 0:
            p = p + scat_v * ts + Vector((0, 0, -.6 * ts * ts * .2)) + Vector((-2.5, 1, 0)) * ts * ts * .6
            rot_ = (rot_[0] + ts * 9, rot_[1] + ts * 7, rot_[2])
        # return: a few petals float back in the golden ending
        if t > 20.2 and back < .55:
            k = smooth((t - 20.2) / 2.6)
            fly = drift + Vector((0, 0, .6 + (t - 20.2) * .25))
            p = p.lerp(fly, k)
        return (tuple(p), rot_, (sc_, sc_, sc_))
    bake_path(ob, fn, step=2)

# ---------------------------------------------------------------- coins (the dunya)
M_COIN = toon('coin', '#f0c04e', '#a8711f', deep='#6e4813', band=.25, soft=.04, tex=.05, hi='#fff4c4', hi_at=.97, texscale=6, use_mood=False)
NC = 64
coins = []
for i in range(NC):
    r = random.Random(500 + i)
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=COIN_R, depth=COIN_T)
    c = bpy.context.object; c.name = f'Coin{i}'; c.data.materials.append(M_COIN)
    for p in c.data.polygons: p.use_smooth = abs(p.normal.z) < .5
    a = r.uniform(0, 6.28); d0 = r.uniform(11, 17)
    start = Vector((LX + math.cos(a) * d0, LY + math.sin(a) * d0 * .8 + 2, 0)); start.z = H(start.x, start.y) + .1
    # humble rest spot: a low ring around the lantern foot
    ra = r.uniform(0, 6.28); rr = r.uniform(.45, 1.3)
    rest = Vector((LX + math.cos(ra) * rr, LY + math.sin(ra) * rr, 0)); rest.z = H(rest.x, rest.y) + COIN_T / 2 + .01 * (i % 3)
    arr0 = 6.4 + r.uniform(0, 1.6); arr1 = arr0 + r.uniform(1.0, 1.4)
    # tower: stacked in order, wobbly
    st0 = 9.4 + i * (2.9 / NC); st1 = st0 + .45
    stack = TOWER + Vector((r.uniform(-.03, .03), r.uniform(-.03, .03), COIN_T * (i + .5) * 1.02))
    hops = r.randint(3, 5)
    sd = Vector((r.uniform(-1, .3), r.uniform(-.2, 1), 0)).normalized()
    blow = Vector((sd.x * r.uniform(7, 14) - 4, sd.y * r.uniform(5, 10) + 2, r.uniform(2, 7)))
    is_one = (i == NC - 1)
    def fn(f, start=start, rest=rest, arr0=arr0, arr1=arr1, st0=st0, st1=st1, stack=stack, hops=hops, blow=blow, is_one=is_one, i=i, r_=r.uniform(0, 6.28)):
        t = f / FPS
        p = start.copy(); rot = [0, 0, r_]; scl = 1.0
        if t < arr0:
            scl = 0.0001; p = start.copy()
        elif t < arr1:  # hop along the grass toward the lantern, low and humble
            k = (t - arr0) / (arr1 - arr0); ke = 1 - (1 - k) ** 2
            p = vlerp(start, rest, ke)
            p.z = lerp(start.z, rest.z, ke) + abs(math.sin(k * math.pi * hops)) * .55 * (1 - k)
            rot = [k * 12 * (1 - k), 0, r_ + k * 6]; scl = min(1, k * 6)
        else:
            p = rest.copy(); rot = [0, 0, r_]
        if t >= st0:  # rise into the tower in front of the eyes
            k = smooth((t - st0) / (st1 - st0))
            mid = vlerp(rest, stack, .5) + Vector((0, 0, .9))
            q = vlerp(vlerp(rest, mid, k), vlerp(mid, stack, k), k)
            sway = smooth((t - 10.5) / 2) * math.sin(t * 3.1) * .012 * (stack.z - TOWER.z)
            p = q + Vector((sway, 0, 0)); rot = [lerp(0, 0, k), sway * .4, r_ * (1 - k)]
        if t >= T_SCAT:  # scattered by the gust
            ts = t - T_SCAT - (stack.z - TOWER.z) * .04
            if ts > 0:
                if is_one:
                    # the decreed one: thrown up, falls, spins and settles in the grass in front of us
                    k = min(1, ts / 2.0)
                    top = vlerp(stack, ONE, .5) + Vector((0, 0, 1.6))
                    q = vlerp(vlerp(stack, top, k), vlerp(top, ONE + Vector((0, 0, COIN_T / 2)), k), k)
                    p = q; rot = [ts * 11 * (1 - k) + 0, ts * 4 * (1 - k), r_ + ts * 3]
                    if ts > 2.0:  # Euler-disk wobble settling
                        w = ts - 2.0; amp = .5 * math.exp(-w * 1.3)
                        ph = w * (6 + w * 5)
                        rot = [math.sin(ph) * amp, math.cos(ph) * amp, r_ + 6]
                        p = ONE + Vector((0, 0, COIN_T / 2 + COIN_R * math.sin(amp) * .9))
                else:
                    p = p + blow * ts + Vector((-3, 1.5, 0)) * ts * ts * .5
                    rot = [rot[0] + ts * 13, rot[1] + ts * 9, rot[2]]
                    if ts > 3: scl = 0.0001
        return (tuple(p), tuple(rot), (scl, scl, scl))
    bake_path(c, fn, step=1)

# ---------------------------------------------------------------- camera
cam_d = bpy.data.cameras.new('Cam'); cam_d.lens = 30; cam_d.sensor_fit = 'VERTICAL'; cam_d.sensor_height = 36
cam = bpy.data.objects.new('Cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
tgt = bpy.data.objects.new('Tgt', None); sc.collection.objects.link(tgt)
con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
CAMK = [  # t, cam (z = height above the land), target, lens
    (0.0, (3.0, -17.5, 3.0), (0.0, 0, 6.2), 28),
    (2.8, (1.6, -11.0, 3.0), (0.0, 0, 4.9), 30),
    (4.7, (0.9, -6.4, 2.7), (0.0, 0, 4.25), 32),
    (6.3, (-.6, -6.8, 3.0), (0.0, 0, 3.5), 30),
    (8.6, (-2.6, -8.6, 3.8), (0.0, -.6, 2.9), 28),
    (10.6, (-.5, -6.6, 2.4), (0.05, -2.2, 3.6), 30),
    (13.3, (0.12, -5.9, 2.75), (0.0, 0, 4.3), 34),
    (15.0, (0.3, -6.3, 2.4), (0.3, -2.8, 3.0), 30),
    (17.6, (0.7, -4.85, 1.25), (0.55, -3.55, ONE.z + .05), 38),
    (19.6, (0.8, -5.45, 1.75), (0.5, -3.2, ONE.z + .35), 34),
    (21.6, (1.6, -9.5, 3.0), (0.0, 0, 4.8), 30),
    (23.4, (2.8, -15.5, 3.1), (0.0, 0, 6.1), 28),
]
for t, p, q, lens in CAMK:
    p = (p[0], p[1], H(p[0], p[1]) + p[2]); f = S(t); cam.location = p; cam.keyframe_insert('location', frame=f)
    tgt.location = q; tgt.keyframe_insert('location', frame=f)
    cam_d.lens = lens; cam_d.keyframe_insert('lens', frame=f)
# gentle handheld breathing
def breathe(ob):
    ad = ob.animation_data
    for fc in _fcurves(ad.action):
        if fc.data_path == 'location':
            md = fc.modifiers.new('NOISE'); md.scale = 60; md.strength = .05; md.phase = fc.array_index * 7
breathe(cam)

# ---------------------------------------------------------------- render
r = sc.render
r.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = SPP; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 8
sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; sc.cycles.filter_width = 1.6
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, SCALE
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 94
r.use_persistent_data = True
for o in (cam, tgt): o.animation_data_clear()
cam_d.animation_data_clear(); cam_d.sensor_fit = 'VERTICAL'; cam_d.sensor_height = 24; cam_d.lens = 22
cam.constraints.clear(); con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
cam.location = (-1.6, -8.8, H(-1.6, -8.8) + 1.9); tgt.location = (3.0, 0, 5.4)
r.resolution_x, r.resolution_y = 1280, 720
os.makedirs(OUT, exist_ok=True)
if FR == 'save':
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'scene.blend'))
    sys.exit(0)
frames = range(0, NF) if FR == 'all' else ([int(x) for x in FR.split(',')] if ',' in FR or FR.isdigit() else range(*map(int, FR.split(':'))))
import time
for f in frames:
    t0 = time.time(); sc.frame_set(f)
    r.filepath = os.path.join(OUT, f'f{f:04d}.jpg'); bpy.ops.render.render(write_still=True)
    print(f'frame {f} {time.time() - t0:.1f}s', flush=True)
