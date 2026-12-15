# Builds the Episode 01 modular desk organiser and exports public/models/organiser.glb.
# Run: blender -b --python scripts/blender/organiser.py -- <out.glb> [preview.png]
# Modelled to match the episode render (approximate sizes in mm). Replace the GLB with the real CAD export any time:
# keep the top-level object names (base, dock, pens, cables, tray, sticky) so the website can still animate them.
import sys, math
import bpy

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, PREVIEW = argv[0], (argv[1] if len(argv) > 1 else None)
MM = 0.001

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(name, rgb, rough=0.55, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


PLA = mat('PLA black', srgb('#1E1E21'), 0.62)
WOOD = mat('Walnut', srgb('#5B341F'), 0.45)
ORANGE = mat('Orange PLA', srgb('#D0311E'), 0.5)
BLUE = mat('Phone screen', srgb('#BE1A1A'), 0.25)
WHITE = mat('White', srgb('#EDEAE2'), 0.4)
YELLOW = mat('Sticky notes', srgb('#F7D87F'), 0.7)
NAVY = mat('Navy', srgb('#22324F'), 0.5)
FELT = mat('Felt pad', srgb('#3A3A3C'), 0.9)


def box(name, size, loc, material, bevel=1.2, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=[v * MM for v in loc])
    o = bpy.context.object
    o.name = name
    o.scale = [v * MM for v in size]
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    if bevel:
        m = o.modifiers.new('bevel', 'BEVEL')
        m.width, m.segments, m.limit_method = bevel * MM, 2, 'ANGLE'
    if parent:
        o.parent = parent
    return o


def cut(target, cutter):
    m = target.modifiers.new('cut', 'BOOLEAN')
    m.operation, m.object, m.solver = 'DIFFERENCE', cutter, 'EXACT'
    # Booleans must run before the bevel so edges stay soft.
    target.modifiers.move(len(target.modifiers) - 1, 0)
    cutter.hide_render = True
    cutter.display_type = 'WIRE'
    cutter['cutter'] = True
    return cutter


def cyl(name, r, h, loc, material, rot=(0, 0, 0), parent=None, verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r * MM, depth=h * MM, location=[v * MM for v in loc], rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(material)
    bpy.ops.object.shade_smooth()
    if parent:
        o.parent = parent
    return o


def group(name, loc):
    e = bpy.data.objects.new(name, None)
    scene.collection.objects.link(e)
    e.location = [v * MM for v in loc]
    bpy.context.view_layer.update()
    return e


def place(o, parent):
    """Re-parent keeping world position: children are built in world space."""
    o.parent = parent
    o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o


BASE_TOP = 18
cutters = []

# ---- base: 420 x 150 walnut board with orange inlay stripe and a felt pad slot
base = group('base', (0, 0, 0))
place(box('base_board', (420, 150, 14), (0, 0, 11), WOOD, 2), base)
place(box('base_plinth', (414, 144, 4), (0, 0, 2), PLA, 1), base)
place(box('base_stripe', (380, 1.5, 3), (0, -75.6, 9), ORANGE, 0), base)
place(box('base_pad', (34, 70, 0.8), (178, 0, BASE_TOP + 0.4), FELT, 0), base)

# ---- phone dock
dx = -165
dock = group('dock', (dx, 0, BASE_TOP))
place(box('dock_foot', (82, 92, 22), (dx, 4, BASE_TOP + 11), PLA, 2.5), dock)
place(box('dock_lip', (82, 10, 12), (dx, -38, BASE_TOP + 28), PLA, 2), dock)
back = place(box('dock_back', (64, 12, 120), (dx, 24, BASE_TOP + 78), PLA, 3), dock)
back.rotation_euler.x = math.radians(-14)
phone = place(box('phone', (72, 8, 150), (dx, 8, BASE_TOP + 100), NAVY, 3), dock)
phone.rotation_euler.x = math.radians(-14)
screen = place(box('phone_screen', (66, 1, 142), (dx, 3.6, BASE_TOP + 101.2), BLUE, 0), dock)
screen.rotation_euler.x = math.radians(-14)
place(cyl('phone_dot', 9, 1.2, (dx, 2.5, BASE_TOP + 104), WHITE, rot=(math.radians(76), 0, 0)), dock)

# ---- stationery holder: hollow 66 x 66 x 100 cup with a hole grid
px = -88
pens = group('pens', (px, 0, BASE_TOP))
cup = place(box('pens_cup', (66, 66, 100), (px, 0, BASE_TOP + 50), PLA, 3), pens)
cut(cup, box('pens_hollow', (58, 58, 100), (px, 0, BASE_TOP + 56), PLA, 0))
for row in range(5):
    for col in range(3):
        h = cyl('pens_hole', 3.4, 20, (px - 14 + col * 14, -33, BASE_TOP + 22 + row * 15), PLA, rot=(math.radians(90), 0, 0), verts=16)
        cut(cup, h)
for i, (ox, oy, ht, m) in enumerate([(-14, -8, 120, WHITE), (-4, 10, 135, WHITE), (6, -10, 112, ORANGE), (14, 6, 125, NAVY), (-12, 14, 118, WHITE)]):
    p = place(cyl(f'pen_{i}', 4.2, ht, (px + ox, oy, BASE_TOP + 6 + ht / 2), m), pens)
    p.rotation_euler.x = math.radians(oy * 0.4)

# ---- cable clips: block with five slots, coloured cables lying in them
cx = -5
cables = group('cables', (cx, 0, BASE_TOP))
blk = place(box('cables_block', (84, 70, 40), (cx, 0, BASE_TOP + 20), PLA, 4), cables)
for i in range(5):
    cut(blk, box('cables_slot', (6, 80, 26), (cx - 32 + i * 16, 0, BASE_TOP + 34), PLA, 0))
for i, m in enumerate([WHITE, PLA, WHITE, ORANGE, WHITE]):
    if m is PLA:
        continue
    c = place(cyl(f'cable_{i}', 2.6, 96, (cx - 32 + i * 16, -6, BASE_TOP + 24), m, rot=(math.radians(90), 0, 0), verts=12), cables)

# ---- storage tray with divider, earbuds case
tx = 95
tray = group('tray', (tx, 0, BASE_TOP))
t = place(box('tray_body', (88, 82, 34), (tx, 0, BASE_TOP + 17), PLA, 3), tray)
cut(t, box('tray_hollow', (80, 74, 34), (tx, 0, BASE_TOP + 21), PLA, 0))
place(box('tray_divider', (80, 2.5, 26), (tx, 6, BASE_TOP + 15), PLA, 0.5), tray)
place(box('earbuds', (30, 22, 18), (tx, 24, BASE_TOP + 13), WHITE, 6), tray)

# ---- sticky notes holder: angled cradle with a yellow pad
sx = 178
sticky = group('sticky', (sx, 0, BASE_TOP))
place(box('sticky_cradle', (50, 70, 10), (sx, 0, BASE_TOP + 5), PLA, 2.5), sticky)
pad = place(box('sticky_pad', (40, 56, 14), (sx, -2, BASE_TOP + 15), YELLOW, 1), sticky)

# Apply modifiers on export; hidden boolean cutters are left out.
for o in scene.objects:
    o.select_set(not o.get('cutter'))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
print('exported', OUT)

if PREVIEW:
    cam_data = bpy.data.cameras.new('cam')
    cam = bpy.data.objects.new('cam', cam_data)
    scene.collection.objects.link(cam)
    cam.location = (0.0, -0.78, 0.36)
    cam.rotation_euler = (math.radians(66), 0, 0)
    cam_data.lens = 50
    scene.camera = cam
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy = 3.5
    sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(-30))
    scene.collection.objects.link(sun)
    world = bpy.data.worlds.new('w')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*srgb('#EFE9DE'), 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9
    scene.world = world
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 24
    scene.cycles.device = 'CPU'
    scene.render.resolution_x, scene.render.resolution_y = 1200, 600
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)
    print('preview', PREVIEW)
