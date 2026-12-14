# Landing-page hero object (not an episode project): an articulated 3D-printable desk lamp.
# Run: blender -b --python scripts/blender/lamp.py -- <public dir>
# Writes models/lamp.glb (nodes base > swivel > arm1 > arm2 > head > bulb, so the page can pose it),
# img/story/lamp-concept-1..3.png and img/story/lamp-final.png.
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from common import MM, material, empty, mesh, cyl, ball, solidify, stage, frame

PUB = sys.argv[sys.argv.index('--') + 1]
os.makedirs(f'{PUB}/img/story', exist_ok=True)
os.makedirs(f'{PUB}/models', exist_ok=True)


def lamp(p, body, joint, shade='cone', lit=False, angles=(-0.45, 1.75, 1.15), x=0.0):
    n = (lambda s: s) if not p else (lambda s: f'{p}_{s}')
    bulb_mat = material(n('bulb'), '#FFF4DC', 0.2, emit='#FFD58A', strength=40 if lit else 0.6)
    inner = material(n('inner'), '#FFF7EA', 0.6)
    base = empty(n('base'), loc=(x, 0, 0))
    mesh(n('base_disc'), cyl(78, 16), joint, base, (0, 0, 8 * MM))
    mesh(n('base_top'), cyl(78, 4, 70), body, base, (0, 0, 18 * MM))
    swivel = empty(n('swivel'), base, (0, 0, 20 * MM))
    mesh(n('pivot'), cyl(13, 26), joint, swivel, (0, 0, 13 * MM))
    arm1 = empty(n('arm1'), swivel, (0, 0, 22 * MM), (angles[0], 0, 0))
    for s in (-1, 1):
        mesh(n(f'rod1{s}'), cyl(5, 210, seg=20), body, arm1, (s * 9 * MM, 0, 105 * MM))
    mesh(n('knuckle1'), cyl(12, 32), joint, arm1, (0, 0, 210 * MM), (0, math.pi / 2, 0))
    arm2 = empty(n('arm2'), arm1, (0, 0, 210 * MM), (angles[1], 0, 0))
    for s in (-1, 1):
        mesh(n(f'rod2{s}'), cyl(5, 190, seg=20), body, arm2, (s * 9 * MM, 0, 95 * MM))
    mesh(n('knuckle2'), cyl(11, 30), joint, arm2, (0, 0, 190 * MM), (0, math.pi / 2, 0))
    head = empty(n('head'), arm2, (0, 0, 190 * MM), (angles[2], 0, 0))
    mesh(n('neck'), cyl(7, 30, seg=20), joint, head, (0, 0, 15 * MM))
    if shade == 'cone':
        solidify(mesh(n('shade'), cyl(24, 95, 66, caps=False, seg=48), body, head, (0, 0, 78 * MM)), 1.8)
    elif shade == 'dome':
        solidify(mesh(n('shade'), cyl(20, 70, 74, caps=False, seg=48), body, head, (0, 0, 66 * MM)), 1.8)
    else:
        solidify(mesh(n('shade'), cyl(34, 110, 34, caps=False, seg=48), body, head, (0, 0, 86 * MM)), 1.8)
    mesh(n('cap'), cyl(26, 8), joint, head, (0, 0, 32 * MM))
    mesh(n('socket'), cyl(14, 14), inner, head, (0, 0, 42 * MM))
    bulb = empty(n('bulb'), head, (0, 0, 70 * MM))
    mesh(n('glass'), ball(24), bulb_mat, bulb)
    return base


bpy.ops.wm.read_factory_settings(use_empty=True)
stage()
orange = material('orange PLA', '#FF4F1A', 0.45)
charcoal = material('charcoal', '#1C1C22', 0.55)
concepts = [
    lamp('ca', orange, charcoal, 'cone', x=-2),
    lamp('cb', material('bone', '#EDE6D8', 0.5), material('walnut', '#5A3B28', 0.6), 'dome', angles=(-0.2, 1.55, 1.25), x=0),
    lamp('cc', material('cobalt', '#3A4DFF', 0.4), material('steel', '#C9CCD3', 0.3), 'tube', angles=(-0.6, 2.0, 0.9), x=2),
]
for i, root in enumerate(concepts):
    frame([root], f'{PUB}/img/story/lamp-concept-{i + 1}.png', (640, 800), azim=70)

final = lamp('', orange, charcoal, 'cone', lit=True, x=4)
frame([final], f'{PUB}/img/story/lamp-final.png', (1000, 1250), azim=28, elev=6)

final.location.x = 0
for o in bpy.context.scene.objects:
    o.select_set(o is final or final in o.parents if hasattr(o, 'parents') else False)
for o in final.children_recursive:
    o.select_set(True)
final.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'{PUB}/models/lamp.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
print('exported lamp.glb')
