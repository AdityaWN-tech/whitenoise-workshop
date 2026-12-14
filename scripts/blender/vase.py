# Generic example object for the landing story (not an episode project): a twisted faceted vase.
# Run: blender -b --python scripts/blender/vase.py -- <public dir>
# Writes models/vase.glb, img/story/concept-1..3.png and img/story/final.png inside <public dir>.
import sys, math, os
import bpy, bmesh

PUB = sys.argv[sys.argv.index('--') + 1]
os.makedirs(f'{PUB}/img/story', exist_ok=True)
os.makedirs(f'{PUB}/models', exist_ok=True)
MM = 0.001


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def material(name, hexcol, rough=0.6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb(hexcol), 1)
    b.inputs['Roughness'].default_value = rough
    return m


def vase(name, height, radius, sides, twist, bulge, neck, col, rings=28):
    """Faceted vase: `sides` flat facets, rotated by `twist` degrees from foot to lip, profile shaped by bulge/neck."""
    bm = bmesh.new()
    loops = []
    for i in range(rings + 1):
        t = i / rings
        r = radius * (0.62 + bulge * math.sin(math.pi * min(1, t * 1.15)) - neck * max(0, t - 0.7) ** 2 * 6)
        a0 = math.radians(twist) * t
        loops.append([bm.verts.new((r * math.cos(a0 + 2 * math.pi * k / sides) * MM, r * math.sin(a0 + 2 * math.pi * k / sides) * MM, height * t * MM)) for k in range(sides)])
    for i in range(rings):
        for k in range(sides):
            a, b = loops[i][k], loops[i][(k + 1) % sides]
            c, d = loops[i + 1][(k + 1) % sides], loops[i + 1][k]
            bm.faces.new((a, b, c, d))
    bm.faces.new(list(reversed(loops[0])))  # closed foot, open lip
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('wall', 'SOLIDIFY')
    s.thickness, s.offset = 2.4 * MM, -1
    o.data.materials.append(col)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def stage():
    scene = bpy.context.scene
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    scene.collection.objects.link(cam)
    cam.data.lens = 70
    scene.camera = cam
    key = bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA'))
    key.data.energy, key.data.size = 14, 0.6
    key.location = (0.35, -0.45, 0.55)
    key.rotation_euler = (math.radians(50), 0, math.radians(35))
    rim = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'AREA'))
    rim.data.energy, rim.data.size = 7, 0.5
    rim.location = (-0.4, 0.3, 0.4)
    rim.rotation_euler = (math.radians(-55), 0, math.radians(-140))
    for l in (key, rim):
        scene.collection.objects.link(l)
    world = bpy.data.worlds.new('w')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*srgb('#F3EDE3'), 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35
    scene.world = world
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    return cam


def shoot(obj, path, size=(720, 900)):
    scene = bpy.context.scene
    for o in scene.objects:
        if o.type == 'MESH':
            o.hide_render = o is not obj
    h = obj.dimensions.z
    cam = scene.camera
    cam.location = (0, -h * 4.4, h * 0.82)
    cam.rotation_euler = (math.radians(85), 0, 0)
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print('rendered', path)


bpy.ops.wm.read_factory_settings(use_empty=True)
stage()
concepts = [
    vase('concept_a', 190, 52, 12, 70, 0.32, 0.10, material('sage', '#8FA38A')),
    vase('concept_b', 150, 64, 9, 40, 0.42, 0.18, material('sand', '#D8C3A0')),
    vase('concept_c', 175, 50, 16, 110, 0.25, 0.06, material('charcoal', '#2C2B2A')),
]
for i, o in enumerate(concepts):
    shoot(o, f'{PUB}/img/story/concept-{i + 1}.png', (600, 760))

final = vase('vase', 190, 52, 12, 70, 0.32, 0.10, material('burgundy PLA', '#7A1E2B', 0.55))
shoot(final, f'{PUB}/img/story/final.png', (900, 1100))

for o in bpy.context.scene.objects:
    o.select_set(o is final)
bpy.context.view_layer.objects.active = final
bpy.ops.export_scene.gltf(filepath=f'{PUB}/models/vase.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
print('exported vase.glb')
