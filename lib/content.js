// Story text and per-episode 3D experience content, kept apart from the templates.
// Episode titles, summaries, tools, steps, resources and PDFs live in the database and are edited in /admin.
// Edit this file to change the landing story or an episode's 3D components.

export const SCENES = [
  { key: 'idea', n: '01', label: 'Idea', title: 'Every great creation starts with an idea.', text: 'A pencil, a grid and a rough shape. Rough is fine: it only has to start.' },
  { key: 'ai', n: '02', label: 'AI generation', title: 'Prompt. Generate. Explore.', text: 'AI turns the sketch into many 3D concepts in minutes, so we explore options instead of copying one design.' },
  { key: 'model', n: '03', label: '3D modelling', title: 'From concept to geometry.', text: 'The chosen concept becomes clean 3D geometry: every facet, every edge, every wall.' },
  { key: 'refine', n: '04', label: 'Design & refinement', title: 'Measured. Detailed. Rendered.', text: 'Real dimensions in CAD, then materials and light in Blender, to judge size and finish before printing.' },
  { key: 'print', n: '05', label: '3D printing', title: 'Layer by layer, it becomes real.', text: 'The slicer turns the model into printer instructions, and the object is printed one thin layer at a time.' },
  { key: 'create', n: '06', label: 'Final creation', title: 'From Imagination to Creation.', text: 'One idea, designed with AI, CAD and Blender, printed and real enough to hold.' },
]

// The landing story uses a generic example object (a faceted vase from scripts/blender/vase.py), not an episode's project:
// project models and images appear only on episode pages.
export const STORY_OBJECT = {
  model: '/models/vase.glb',
  name: 'Faceted vase',
  prompt: 'a twisted faceted vase, 12 sides, matte finish, printable without supports',
  concepts: [
    { img: '/img/story/concept-1.png', label: 'Concept A · tall twist' },
    { img: '/img/story/concept-2.png', label: 'Concept B · wide base' },
    { img: '/img/story/concept-3.png', label: 'Concept C · soft facets' },
  ],
  final: '/img/story/final.png',
}

// AI tools and the workshop steps they belong to, named in the story as examples of the process.
export const STORY_TOOLS = {
  ai: [{ name: 'Tripo AI', use: 'text → 3D and image → 3D' }, { name: 'Meshy AI', use: 'textures and finishes' }],
  refine: [{ name: 'Autodesk Fusion', use: 'real measurements' }, { name: 'Blender', use: 'materials, light, render' }],
  print: [{ name: 'OrcaSlicer', use: 'slicing into layers' }],
}

// 3D experience per episode slug. `model` is a GLB whose top-level objects are named by each component `key`.
// To use your real CAD model, export a GLB with the same object names and point `model` at it.
export const EXPERIENCES = {
  'ep-01-modular-smart-desk-organiser': {
    model: '/models/organiser.glb',
    modelNote: 'Interactive 3D model rebuilt in Blender from the episode design. Sizes are approximate.',
    closing: 'One Idea. Multiple Components. One Complete Creation.',
    components: [
      { key: 'dock', n: '01', title: 'Phone Dock', purpose: 'Holds the phone upright, so it is visible and never lost in the pile.', details: ['Leaning back support', 'Front lip keeps the phone in place', 'First module on the base'] },
      { key: 'pens', n: '02', title: 'Pen & Stationery Holder', purpose: 'One place for pens, markers and small tools.', details: ['Tall open cup', 'Grid of holes on the front', 'Pens stay upright and easy to grab'] },
      { key: 'cables', n: '03', title: 'Cable Management', purpose: 'Keeps charging cables arranged instead of tangled.', details: ['Five slots, one cable each', 'About 80 × 132 × 53 mm in the CAD design', 'Cables stay ready at the desk edge'] },
      { key: 'tray', n: '04', title: 'Mini Storage Tray', purpose: 'Small things like earbuds and keys get a fixed spot.', details: ['Open tray with a divider', 'Two compartments', 'Sized for everyday small items'] },
      { key: 'sticky', n: '05', title: 'Sticky Notes Holder', purpose: 'Sticky notes always within reach at the end of the base.', details: ['Low cradle for a standard pad', 'Sits at the right end', 'Add or remove it as you need'] },
    ],
  },
}

// "What is Custom Designe Workshop?" panels on the landing page; `art` picks an illustration from lib/illustrations.js.
export const ABOUT = {
  title: 'What is Custom Designe Workshop?',
  intro: 'A free, hands-on video series where one real idea becomes one real product, and you see every step.',
  panels: [
    { art: 'idea', n: '01', title: 'Start with a real idea', text: 'Every episode begins with an everyday problem and turns it into a clear idea worth making.' },
    { art: 'design', n: '02', title: 'Design it with AI and 3D', text: 'We explore concepts with AI tools, then model and measure them properly in 3D and CAD.' },
    { art: 'make', n: '03', title: 'Make it real', text: 'Sliced, 3D printed and tested, until the object works in real life, not just on screen.' },
    { art: 'share', n: '04', title: 'Learn it, then make your own', text: 'Each episode comes with its tools, prompts, process and a complete PDF guide, free.' },
  ],
}
