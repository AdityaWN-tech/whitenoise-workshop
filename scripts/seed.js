// Adds Episode 01 and the starting tool library. Safe to run twice: it skips if episode 1 exists.
// Everything here can be edited afterwards in /admin.
import { readFile } from 'node:fs/promises'
import { put } from '@vercel/blob'
import { db } from '../lib/db.js'
import { slugify } from '../lib/util.js'

const [exists] = await db()`SELECT id FROM episodes WHERE number = 1`
if (exists) { console.log('Episode 01 already exists, nothing to do.'); process.exit(0) }

const img = async (name) =>
  (await put(`images/${name}.jpg`, await readFile(new URL(`../seed-images/${name}.jpg`, import.meta.url)), { access: 'public', addRandomSuffix: true, contentType: 'image/jpeg' })).url

const tools = [
  ['ChatGPT', 'https://chatgpt.com', 'An AI assistant for research and writing. Useful for turning a messy problem into a clear list of needs and for drafting prompts for the 3D tools.'],
  ['Pinterest', 'https://www.pinterest.com', 'A visual search engine. Good for collecting reference photos of existing products, materials and finishes before designing your own.'],
  ['Tripo AI', 'https://www.tripo3d.ai', 'Generates 3D models from a text description or a single image (text → 3D, image → 3D). Fast way to see a first 3D concept.'],
  ['Meshy AI', 'https://www.meshy.ai', 'AI tool for 3D models and textures. Lets you try different materials and finishes on a concept before modelling it properly.'],
  ['Autodesk Fusion', 'https://www.autodesk.com/products/fusion-360', 'Professional CAD software for designing parts with exact dimensions, ready for 3D printing. Free for personal use.'],
  ['FreeCAD', 'https://www.freecad.org', 'Free, open-source CAD software. A no-cost alternative to Fusion for precise, measured part design.'],
  ['Blender', 'https://www.blender.org', 'Free, open-source 3D software for modelling, texturing and realistic renders.'],
  ['OrcaSlicer', 'https://github.com/SoftFever/OrcaSlicer', 'Free slicer that turns a 3D model into printer instructions (G-code), with control over layers, supports and infill.'],
  ['UltiMaker Cura', 'https://ultimaker.com/software/ultimaker-cura/', 'Popular free slicer for 3D printing. An alternative to OrcaSlicer.'],
]
const toolId = {}
for (const [name, url, description] of tools) {
  const [row] = await db()`INSERT INTO tools (name, url, description) VALUES (${name}, ${url}, ${description})
    ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`
  toolId[name] = row.id
}

console.log('Uploading Episode 01 pictures…')
const pics = Object.fromEntries(await Promise.all(
  ['organiser', 'problem', 'tripo', 'meshy', 'blueprint', 'render', 'slicer', 'testloop'].map(async (n) => [n, await img(n)]),
))

const title = 'Modular Smart Desk Organiser'
const [ep] = await db()`INSERT INTO episodes (number, slug, title, summary, overview, thumbnail_url, published)
  VALUES (1, ${slugify(1, title)}, ${title},
  ${'A desk organiser made of modules you add or remove as you need: phone dock, stationery holder, cable management, storage tray and sticky-notes holder.'},
  ${`The problem isn't that we have too much stuff on our desks. It's that nothing has a fixed place: the phone, pens, charging cables, earbuds and sticky notes all end up in one pile.

So we decided to build one organiser with a dedicated space for each thing. It is modular: five modules sit on a 420 mm base, and you add or remove modules to match your own desk.

In this episode we take it through all five stages: Discover, Explore, Design, Visualise and Build. You'll see how AI tools speed up the concept, why the AI model is not the final design, and how CAD, rendering and 3D printing turn the idea into a real product.`},
  ${pics.organiser}, true) RETURNING id`

const used = [
  ['ChatGPT', 'Turned the messy-desk problem into five clear needs: phone, stationery, cables, storage and sticky notes.', null],
  ['Pinterest', 'Collected reference organisers and finishes, instead of copying one design.', null],
  ['Tripo AI', 'Generated the first 3D concepts of the organiser from text and from a reference image.', pics.tripo],
  ['Meshy AI', 'Tried different textures and finishes on the concept, such as matte black.', pics.meshy],
  ['Autodesk Fusion', 'Designed each module with real measurements and connections: a 420 mm base and a cable module of about 80 × 132 × 53 mm.', pics.blueprint],
  ['Blender', 'Rendered the design on a real-looking desk to judge size and finish before printing.', pics.render],
  ['OrcaSlicer', 'Sliced the final modules and prepared them for printing (Cura works the same way).', pics.slicer],
]
for (const [i, [name, usage, image]] of used.entries()) {
  await db()`INSERT INTO episode_tools (episode_id, tool_id, position, usage, image_url) VALUES (${ep.id}, ${toolId[name]}, ${i + 1}, ${usage}, ${image})`
}

const steps = [
  ['Discover: find the real problem', 'Look at your own desk and write down what keeps getting lost. For us: phone, stationery, cables, storage and sticky notes. These five needs become the five modules.', pics.problem],
  ['Explore: AI concepts', "Use text-to-3D and image-to-3D tools to see many concepts quickly. Don't search Pinterest for one organiser to copy; explore options and finishes instead.", pics.tripo],
  ['Design: CAD with real measurements', "Don't treat an AI-generated model as the final. Rebuild it in CAD with dimensions, measurements and connections, so every module fits the base and the things it holds.", pics.blueprint],
  ['Visualise: render it', 'It can be hard to imagine the final product from a grey model. Render it on a desk with real materials to check proportions and colour before printing.', pics.render],
  ['Build: slice and print', 'Export the modules, import them into OrcaSlicer or Cura, and print.', pics.slicer],
  ['Test, feedback, changes, improve', 'Version 1 is never the last. Use it, get feedback, change the design and print again.', pics.testloop],
]
for (const [i, [t, body, image]] of steps.entries()) {
  await db()`INSERT INTO steps (episode_id, position, title, body, image_url) VALUES (${ep.id}, ${i + 1}, ${t}, ${body}, ${image})`
}

const resources = [
  ['prompt', 'Tripo AI: text to 3D prompt', '', '[Paste the exact prompt you used in Tripo AI here, from /admin.]'],
  ['prompt', 'ChatGPT: list the needs', '', '[Paste the prompt you used to plan the organiser modules here, from /admin.]'],
  ['link', 'Tripo AI', 'https://www.tripo3d.ai', 'Text → 3D and image → 3D'],
  ['link', 'Meshy AI', 'https://www.meshy.ai', '3D models and textures'],
  ['link', 'Autodesk Fusion (free for personal use)', 'https://www.autodesk.com/products/fusion-360', ''],
  ['link', 'FreeCAD', 'https://www.freecad.org', 'Free CAD alternative'],
  ['link', 'Blender', 'https://www.blender.org', ''],
  ['link', 'OrcaSlicer', 'https://github.com/SoftFever/OrcaSlicer', ''],
  ['link', 'UltiMaker Cura', 'https://ultimaker.com/software/ultimaker-cura/', ''],
]
for (const [i, [kind, t, url, body]] of resources.entries()) {
  await db()`INSERT INTO resources (episode_id, kind, position, title, url, body) VALUES (${ep.id}, ${kind}, ${i + 1}, ${t}, ${url}, ${body})`
}
console.log('Episode 01 added.')
