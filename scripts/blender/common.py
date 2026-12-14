# Shared Blender helpers for the landing-page example objects (not episode projects).
import math
import bpy, bmesh

MM = 0.001


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def material(name, hexcol, rough=0.5, emit=None, strength=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb(hexcol), 1)
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*srgb(emit), 1)
        b.inputs['Emission Strength'].default_value = strength
    return m


def link(o, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.context.scene.collection.objects.link(o)
    o.parent = parent
    o.location = loc
    o.rotation_euler = rot
    return o


def empty(name, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    return link(bpy.data.objects.new(name, None), parent, loc, rot)


def mesh(name, build, mat, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True):
    bm = bmesh.new()
    build(bm)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = link(bpy.data.objects.new(name, me), parent, loc, rot)
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = smooth
    return o


def cyl(r, depth, r2=None, seg=40, caps=True):
    """bmesh builder: cylinder or cone along Z, centred on the origin (mm)."""
    return lambda bm: bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r * MM, radius2=(r if r2 is None else r2) * MM, depth=depth * MM)


def ball(r, seg=32):
    return lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r * MM)


def faceted(height, radius, sides, twist, bulge, neck, rings=28, floor=True):
    """bmesh builder: faceted twisted vessel (vase, bowl, planter), open at the top."""
    def build(bm):
        loops = []
        for i in range(rings + 1):
            t = i / rings
            r = radius * (0.62 + bulge * math.sin(math.pi * min(1, t * 1.15)) - neck * max(0, t - 0.7) ** 2 * 6)
            a0 = math.radians(twist) * t
            loops.append([bm.verts.new((r * math.cos(a0 + 2 * math.pi * k / sides) * MM, r * math.sin(a0 + 2 * math.pi * k / sides) * MM, height * t * MM)) for k in range(sides)])
        for i in range(rings):
            for k in range(sides):
                bm.faces.new((loops[i][k], loops[i][(k + 1) % sides], loops[i + 1][(k + 1) % sides], loops[i + 1][k]))
        if floor:
            bm.faces.new(list(reversed(loops[0])))
    return build


def solidify(o, mm):
    s = o.modifiers.new('wall', 'SOLIDIFY')
    s.thickness, s.offset = mm * MM, -1
    return o


def stage(world_hex='#F2EEE6', strength=0.35):
    scene = bpy.context.scene
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    scene.collection.objects.link(cam)
    cam.data.lens = 70
    scene.camera = cam
    for name, energy, size, loc, rot in (('key', 16, 0.7, (0.5, -0.5, 0.7), (50, 0, 40)), ('rim', 9, 0.5, (-0.5, 0.4, 0.5), (-55, 0, -140))):
        l = bpy.data.objects.new(name, bpy.data.lights.new(name, 'AREA'))
        l.data.energy, l.data.size = energy, size
        l.location = loc
        l.rotation_euler = tuple(math.radians(a) for a in rot)
        scene.collection.objects.link(l)
    world = bpy.data.worlds.new('w')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*srgb(world_hex), 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = strength
    scene.world = world
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    return cam


def frame(roots, path, size=(800, 1000), azim=35, elev=12, margin=1.25):
    """Render only `roots` (and their children) from a 3/4 view, framed to their bounds."""
    from mathutils import Vector
    scene = bpy.context.scene
    bpy.context.view_layer.update()  # world matrices are stale until the scene updates
    keep = set()
    for r in roots:
        keep.add(r)
        keep.update(r.children_recursive)
    pts = []
    for o in scene.objects:
        if o.type == 'MESH':
            o.hide_render = o not in keep
            if o in keep:
                pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    c, ext = (lo + hi) / 2, max((hi - lo).length, 0.05)
    a, e = math.radians(azim), math.radians(elev)
    dist = ext * margin / (2 * math.tan(scene.camera.data.angle / 2))
    cam = scene.camera
    cam.location = c + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
    cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print('rendered', path)
