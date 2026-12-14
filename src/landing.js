// Landing page scroll story: "What is" panels, then IDEA → AI → 3D → REFINE → PRINT → CREATE on one pinned stage.
import * as THREE from 'three'
import { gsap, ScrollTrigger, createStage, studioLights, loadModel, reducedMotion, webglOK } from './stage.js'

if (!reducedMotion() && webglOK()) start()

function start() {
  document.documentElement.classList.add('motion')
  whatIs()
  journey()
  addEventListener('load', () => ScrollTrigger.refresh())
}

// ---------- What is Custom Designe Workshop: panels slide sideways while pinned ----------
function whatIs() {
  const section = document.querySelector('.what')
  const track = section?.querySelector('.what-track')
  if (!track) return
  const distance = () => Math.max(0, track.scrollWidth - innerWidth + 48)
  const slide = gsap.to(track, {
    x: () => -distance(), ease: 'none',
    scrollTrigger: { trigger: section, pin: section.querySelector('.what-pin'), start: 'top top', end: () => `+=${distance() + innerHeight * 0.6}`, scrub: 0.6, invalidateOnRefresh: true },
  })
  gsap.to(section.querySelector('.what-progress i'), { scaleX: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance() + innerHeight * 0.6}`, scrub: true } })
  // Each illustration builds itself as its panel slides in.
  section.querySelectorAll('.what-panel').forEach((panel, i) => {
    const parts = [...panel.querySelectorAll('.ip')].sort((a, b) => a.dataset.i - b.dataset.i)
    const copy = panel.querySelector('.what-copy')
    const tl = gsap.timeline({
      scrollTrigger: i === 0
        ? { trigger: section, start: 'top 70%', end: 'top 10%', scrub: 0.6 }
        : { trigger: panel, containerAnimation: slide, start: 'left 85%', end: 'left 35%', scrub: 0.6 },
    })
    tl.from(parts, { opacity: 0, y: 28, scale: 0.92, transformOrigin: '50% 100%', stagger: 0.12, ease: 'back.out(1.6)' })
      .from(copy.children, { opacity: 0, y: 24, stagger: 0.1 }, 0.2)
  })
}

// ---------- The process journey ----------
function journey() {
  const root = document.querySelector('.journey')
  if (!root) return
  const $ = (s) => root.querySelector(s)
  const scenes = [...root.querySelectorAll('.j-scene')]
  const railItems = [...root.querySelectorAll('.j-rail li')]
  const layers = { idea: $('.j-idea'), ai: $('.j-ai'), refine: $('.j-refine'), print: $('.j-print'), final: $('.j-final') }
  const canvas = $('.j-canvas')

  // 3D: the example vase as wireframe → solid → printed layer by layer inside a simple printer frame.
  const stage = createStage(canvas, { fov: 28 })
  studioLights(stage.scene)
  const S = { show: 0, wire: 0, solid: 0, clip: 1, printer: 0, rot: -0.6, dist: 0.78 }
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1)
  const solidMat = new THREE.MeshStandardMaterial({ color: 0x7a1e2b, roughness: 0.55, flatShading: true, transparent: true, clippingPlanes: [clipPlane], side: THREE.DoubleSide })
  const wireMat = new THREE.LineBasicMaterial({ color: 0x1f1e1d, transparent: true })
  const holder = new THREE.Group()
  stage.scene.add(holder)

  const printer = new THREE.Group()
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4a4440, roughness: 0.5, transparent: true })
  const nozzleMat = new THREE.MeshStandardMaterial({ color: 0xe8590c, roughness: 0.4, transparent: true })
  const rod = (w, h, d, x, y, z, m = frameMat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); printer.add(b); return b }
  rod(0.3, 0.006, 0.18, 0, -0.003, 0)               // bed
  rod(0.005, 0.3, 0.005, -0.14, 0.15, -0.08); rod(0.005, 0.3, 0.005, 0.14, 0.15, -0.08)
  rod(0.29, 0.005, 0.005, 0, 0.3, -0.08)            // top bar
  const gantry = rod(0.28, 0.004, 0.006, 0, 0.1, 0.0)
  const head = rod(0.018, 0.022, 0.018, 0, 0.12, 0.0, nozzleMat)
  stage.scene.add(printer)

  loadModel(canvas.dataset.model).then((model) => {
    model.traverse((o) => {
      if (!o.isMesh) return
      o.material = solidMat
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 18), wireMat)
      o.add(edges)
    })
    holder.add(model)
    stage.render()
  }).catch(() => canvas.remove())

  const target = new THREE.Vector3(0, 0.1, 0)
  stage.onFrame(() => {
    holder.visible = printer.visible = S.show > 0.01
    canvas.style.opacity = S.show
    holder.rotation.y = S.rot
    wireMat.opacity = S.wire
    solidMat.opacity = S.solid
    solidMat.depthWrite = S.solid > 0.9
    clipPlane.constant = S.clip * 0.2 + 0.001
    frameMat.opacity = nozzleMat.opacity = S.printer
    printer.visible = S.printer > 0.01
    const y = S.clip * 0.19
    gantry.position.y = y + 0.03; head.position.set(Math.sin(S.clip * 90) * 0.05, y + 0.02, Math.cos(S.clip * 70) * 0.03)
    stage.camera.position.set(0, 0.16 + S.printer * 0.04, S.dist)
    stage.camera.lookAt(target.set(0, 0.1 + S.printer * 0.04, 0))
  })
  stage.resize()

  // Sketch strokes draw themselves.
  const strokes = (sel) => [...root.querySelectorAll(sel)].map((p) => { const L = p.getTotalLength?.() || 600; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; return p })
  const sk = { guide: strokes('.sk-guide > *'), rough: strokes('.sk-rough > *'), detail: strokes('.sk-detail > *'), dims: strokes('.sk-dims path') }
  const typed = $('.typed')
  const prompt = typed.dataset.text
  const typing = { n: 0 }
  const layerCount = $('[data-layer]')

  gsap.set(scenes, { autoAlpha: 0, y: 40 })
  gsap.set(Object.values(layers), { autoAlpha: 0 })
  gsap.set(root.querySelectorAll('.sk-dims text'), { opacity: 0 })

  const tl = gsap.timeline({
    defaults: { ease: 'power2.out' },
    scrollTrigger: { trigger: root, pin: $('.j-pin'), start: 'top top', end: '+=750%', scrub: 0.8, anticipatePin: 1 },
    onUpdate() {
      const i = Math.min(5, Math.floor(tl.time()))
      railItems.forEach((li, k) => li.classList.toggle('on', k === i))
      stage.render()
    },
  })
  // Scene copy: each title rises in at its scene and leaves before the next.
  scenes.forEach((el, i) => {
    tl.to(el, { autoAlpha: 1, y: 0, duration: 0.3 }, i + 0.05)
    if (i < scenes.length - 1) tl.to(el, { autoAlpha: 0, y: -40, duration: 0.25 }, i + 0.8)
  })

  // 01 IDEA: guide lines, rough outline, then details and measurements.
  tl.to(layers.idea, { autoAlpha: 1, duration: 0.15 }, 0)
    .to(sk.guide, { strokeDashoffset: 0, duration: 0.25, stagger: 0.03 }, 0.05)
    .to(sk.rough, { strokeDashoffset: 0, duration: 0.3, stagger: 0.05 }, 0.2)
    .to(sk.detail, { strokeDashoffset: 0, duration: 0.3, stagger: 0.03 }, 0.45)
    .to(sk.dims, { strokeDashoffset: 0, duration: 0.2, stagger: 0.02 }, 0.6)
    .to(root.querySelectorAll('.sk-dims text'), { opacity: 1, duration: 0.15, stagger: 0.03 }, 0.65)
    .to(layers.idea, { autoAlpha: 0, scale: 0.85, duration: 0.25 }, 0.95)

  // 02 AI: the prompt types itself, three concepts appear, concept A is chosen.
  const figs = root.querySelectorAll('.concepts figure')
  tl.to(layers.ai, { autoAlpha: 1, duration: 0.15 }, 1.05)
    .to(typing, { n: prompt.length, duration: 0.35, ease: 'none', onUpdate: () => { typed.textContent = prompt.slice(0, Math.round(typing.n)) } }, 1.1)
    .from(figs, { autoAlpha: 0, y: 60, rotate: (i) => (i - 1) * 6, stagger: 0.08, duration: 0.25 }, 1.4)
    .from(root.querySelectorAll('.j-ai .chips li'), { autoAlpha: 0, x: -20, stagger: 0.06, duration: 0.15 }, 1.55)
    .to(figs[0], { scale: 1.08, boxShadow: '0 0 0 3px #7A1E2B, 0 30px 60px rgba(31,30,29,.18)', duration: 0.15 }, 1.72)
    .to([figs[1], figs[2]], { autoAlpha: 0.25, duration: 0.15 }, 1.72)
    .to(layers.ai, { autoAlpha: 0, y: -30, duration: 0.2 }, 1.88)

  // 03 MODEL: the chosen concept becomes rotating wireframe geometry.
  tl.to(S, { show: 1, wire: 1, duration: 0.25 }, 2.0)
    .to(S, { rot: Math.PI * 1.4, duration: 3.6, ease: 'none' }, 2.0)

  // 04 REFINE: surfaces fill in, materials and dimensions appear.
  tl.to(layers.refine, { autoAlpha: 1, duration: 0.15 }, 3.05)
    .from(root.querySelectorAll('.j-refine .chips li, .dims li, .swatches li'), { autoAlpha: 0, y: 16, stagger: 0.05, duration: 0.15 }, 3.1)
    .to(S, { solid: 1, wire: 0.12, duration: 0.45 }, 3.15)
    .to(layers.refine, { autoAlpha: 0, duration: 0.2 }, 3.85)

  // 05 PRINT: printer frame appears, the vase is rebuilt from the bed up.
  tl.to(S, { printer: 1, dist: 1.0, wire: 0.35, duration: 0.25 }, 4.0)
    .set(S, { clip: 0 }, 4.12)
    .to(S, { clip: 1, duration: 0.65, ease: 'none', onUpdate: () => { layerCount.textContent = Math.round(S.clip * 790) } }, 4.15)
    .to(layers.print, { autoAlpha: 1, duration: 0.15 }, 4.05)
    .to(layers.print, { autoAlpha: 0, duration: 0.15 }, 4.85)
    .to(S, { printer: 0, wire: 0, dist: 0.78, duration: 0.2 }, 4.82)

  // 06 CREATE: the rendered final piece takes over.
  tl.to(S, { show: 0, duration: 0.2 }, 5.0)
    .to(layers.final, { autoAlpha: 1, duration: 0.2 }, 5.05)
    .from(root.querySelector('.j-final img'), { scale: 0.85, y: 40, duration: 0.35 }, 5.05)
    .from(root.querySelectorAll('.triad li'), { autoAlpha: 0, y: 14, stagger: 0.08, duration: 0.15 }, 5.3)
    .to({}, { duration: 0.4 }, 5.6)
}
