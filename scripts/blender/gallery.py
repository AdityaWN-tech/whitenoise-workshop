# Landing-page "Infinite possibilities" gallery: more example objects (not episode projects).
# Run: blender -b --python scripts/blender/gallery.py -- <public dir>   → img/gallery/*.png
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
import bpy, bmesh
from common import MM, material, empty, mesh, cyl, ball, faceted, solidify, stage, frame

PUB = sys.argv[sys.argv.index('--') + 1]
OUT = f'{PUB}/img/gallery'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
stage()

# Twisted vase
vase = empty('vase', loc=(-1, 0, 0))
o = solidify(mesh('vase_body', faceted(190, 52, 12, 70, 0.32, 0.10), material('cobalt', '#73A5CA', 0.45), vase, smooth=False), 2.4)

# Faceted planter with a succulent
planter = empty('planter', loc=(0, 0, 0))
solidify(mesh('pot', faceted(95, 78, 7, 25, 0.18, 0.0, rings=10), material('bone', '#FFE9A9', 0.55), planter, smooth=False), 3)
mesh('soil', cyl(42, 4), material('soil', '#3B2A20', 0.9), planter, (0, 0, 82 * MM))
leaf = material('leaf', '#5E8C5A', 0.5)
for ring, (n, tilt, length) in enumerate(((7, 1.0, 62), (5, 0.6, 52), (3, 0.25, 40))):
    for k in range(n):
        a = 2 * math.pi * k / n + ring * 0.5
        mesh(f'leaf{ring}{k}', cyl(10, length, 1, seg=12), leaf, planter,
             (math.cos(a) * (14 - ring * 4) * MM, math.sin(a) * (14 - ring * 4) * MM, (86 + length / 2 * math.cos(tilt)) * MM),
             (0, tilt, a)).rotation_mode = 'XYZ'

# Headphone stand
stand = empty('stand', loc=(1, 0, 0))
char, volt = material('charcoal', '#1C1C22', 0.5), material('volt', '#FFCB56', 0.45)
mesh('stand_base', cyl(60, 14), char, stand, (0, 0, 7 * MM))
solidify(mesh('stand_col', faceted(240, 26, 6, 120, 0.0, 0.0, rings=24, floor=False), volt, stand, (0, 0, 14 * MM), smooth=False), 4)
top = mesh('stand_top', lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=70 * MM, radius2=70 * MM, depth=34 * MM), char, stand, (0, 0, 262 * MM), (math.pi / 2, 0, 0))
top.scale = (1, 0.42, 1)

# Key bowl
bowl = empty('bowl', loc=(2, 0, 0))
solidify(mesh('bowl_body', faceted(46, 110, 9, 30, 0.35, 0.0, rings=8), material('orange', '#FF933E', 0.45), bowl, smooth=False), 3)

for root, name, az in ((vase, 'vase', 30), (planter, 'planter', 30), (stand, 'headphone-stand', 40), (bowl, 'key-bowl', 25)):
    frame([root], f'{OUT}/{name}.png', (800, 1000) if name != 'key-bowl' else (900, 700), azim=az, elev=14 if name != 'key-bowl' else 30)
