// Landing page motion: hero lamp, ticker, "What is" panels, the IDEA → CREATE story, and the possibilities gallery.
import * as THREE from 'three'
import { gsap, ScrollTrigger, createStage, loadModel, reducedMotion, webglOK, smoothScroll, splitWords } from './stage.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

if (!reducedMotion() && webglOK()) start()

function start() {
  document.documentElement.classList.add('motion')
  smoothScroll()
  hero()
  ticker()
  headings()
  whatIs()
  journey()
  gallery()
  stack()
  addEventListener('load', () => ScrollTrigger.refresh())
}

// ---------- full-screen stacking: the hero stays put and fades back while each section
// rises over the previous one as a rounded card that grows to fill the screen ----------
function stack() {
  document.body.style.background = 'var(--night)' // the dark stage the rounded cards rise against
  for (const el of document.querySelectorAll('.what, .journey, .gal, .explore')) {
    // px, not %: the pinned sections are many screens tall, so a % inset would hide whole screens
    gsap.fromTo(el, { clipPath: () => `inset(${innerHeight * 0.1}px ${innerWidth * 0.05}px 0px ${innerWidth * 0.05}px round 56px)` }, {
      clipPath: 'inset(0px 0px 0px 0px round 0px)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true,
        onLeave: () => { el.style.clipPath = 'none' } }, // nothing left to clip; keeps pinned children unclipped
    })
  }
}

// ---------- the lamp rig, shared by the hero and the story ----------

// A soft additive cone of light from the bulb along the head's mouth (+Y in the head's frame).
function beam(h = 0.62, r = 0.3) {
  const geo = new THREE.ConeGeometry(r, h, 64, 1, true)
  geo.translate(0, -h / 2, 0)
  geo.rotateX(Math.PI)
  const mat = new THREE.ShaderMaterial({
    uniforms: { o: { value: 0 }, c: { value: new THREE.Color(0xffc27a) } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ vY = position.y / ${h.toFixed(3)}; vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float o; uniform vec3 c; varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float a = o * 0.26 * edge * pow(1.0 - vY, 1.4) * smoothstep(0.0, 0.08, vY); gl_FragColor = vec4(c, a); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    // Add light only: keep the canvas alpha untouched, or the page behind the beam goes dark.
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  })
  return new THREE.Mesh(geo, mat)
}

// A floor that fades out at the edges, so only the pool of light shows.
function floor(size = 3) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, '#fff'); grad.addColorStop(0.35, '#777'); grad.addColorStop(0.75, '#000')
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256)
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ color: 0x241c17, roughness: 0.9, transparent: true, alphaMap: new THREE.CanvasTexture(c) }))
  mesh.rotation.x = -Math.PI / 2
  mesh.receiveShadow = true
  return mesh
}

function rig(model, { shadows = false } = {}) {
  const node = (n) => model.getObjectByName(n)
  const head = node('head'), swivel = node('swivel'), bulb = node('bulb')
  let bulbMat
  node('glass').traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); bulbMat = o.material } })
  bulbMat.emissive.set(0xffd58a)
  const spot = new THREE.SpotLight(0xffc98a, 0, 5, 0.62, 0.65, 1.4)
  bulb.add(spot, spot.target)
  spot.target.position.set(0, 1, 0)
  if (shadows) {
    spot.castShadow = true
    spot.shadow.mapSize.set(1024, 1024)
    spot.shadow.bias = -0.0004
    model.traverse((o) => { if (o.isMesh && o.material !== bulbMat) o.castShadow = true })
  }
  const glow = new THREE.PointLight(0xffb070, 0, 0.6, 1.5)
  bulb.add(glow)
  const cone = beam()
  bulb.add(cone)
  return {
    head, swivel, head0: head.rotation.x, swivel0: swivel.rotation.y,
    lit(v) { bulbMat.emissiveIntensity = 0.15 + v * 16; spot.intensity = v * 14; glow.intensity = v * 0.6; cone.material.uniforms.o.value = v },
  }
}

// ---------- hero: the lamp switches on and follows the cursor ----------
function hero() {
  const section = document.querySelector('.hero')
  const canvas = section?.querySelector('.hero-canvas')
  if (!canvas) return
  const stage = createStage(canvas, { fov: 30, shadows: true })
  stage.scene.add(new THREE.HemisphereLight(0xffe9d6, 0x0b0b0f, 0.35))
  const rim = new THREE.DirectionalLight(0xff7a40, 1.6)
  rim.position.set(-0.6, 0.8, -1)
  stage.scene.add(rim, floor(7))
  // HS: where the lamp sits (view offset as a fraction of the screen), how close the camera is, which way it faces.
  // The scroll sequence below tweens it: right + zoom in, left + zoom out, close-up, spin back out.
  const narrow = () => innerWidth < 900
  const HS = { ox: 0, oy: 0, z: 1, rot: -0.85, look: 0.17, seq: 0 }
  const baseX = () => (narrow() ? -0.1 : -0.4), baseY = () => (narrow() ? 0.3 : 0.02)
  stage.view = (w, h) => stage.camera.setViewOffset(w, h, w * (baseX() + HS.ox), h * (baseY() + HS.oy), w, h)

  const L = { v: 0 }
  const mouse = { x: 0.3, y: 0, tx: 0.3, ty: 0 }
  let R = null
  const holder = new THREE.Group()
  stage.scene.add(holder)
  loadModel(canvas.dataset.model).then((model) => {
    holder.add(model)
    R = rig(model, { shadows: true })
    // The lamp switches on with a flicker once the headline has landed.
    gsap.timeline({ delay: 1.1 }).to(L, { v: 1, duration: 0.06 }).to(L, { v: 0.1, duration: 0.07 }).to(L, { v: 0.9, duration: 0.05 })
      .to(L, { v: 0.25, duration: 0.12 }).to(L, { v: 1, duration: 0.5, ease: 'power2.in' })
  }).catch(() => canvas.remove())

  addEventListener('pointermove', (e) => { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = (e.clientY / innerHeight) * 2 - 1 }, { passive: true })
  // Scroll sequence: the hero stays pinned over an empty runway while the same lamp travels and zooms.
  const runway = document.createElement('div')
  runway.className = 'hero-runway'
  section.after(runway)
  ScrollTrigger.create({ trigger: section, start: 'top top', endTrigger: runway, end: 'bottom top', pin: true, pinSpacing: false })
  const say = (n) => section.querySelector('.s' + n)
  const seq = gsap.timeline({ defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: section, start: 'top top', endTrigger: runway, end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } })
  seq.to(section.querySelector('.hero-in'), { xPercent: -12, opacity: 0, duration: 0.6 }, 0)
    .to(section.querySelector('.ticker'), { yPercent: 160, opacity: 0, duration: 0.6 }, 0)
    .to(section.querySelector('.hero-hint'), { opacity: 0, duration: 0.3 }, 0)
    // 1 · far right, zoomed in
    .to(HS, { ox: () => (narrow() ? -0.15 : -0.16), oy: () => -baseY() + 0.04, z: 0.62, rot: -1.35, look: 0.22, duration: 1 }, 0)
    .fromTo(say(1), { opacity: 0, x: -80 }, { opacity: 1, x: 0, duration: 0.5 }, 0.45)
    .to(say(1), { opacity: 0, x: -80, duration: 0.4 }, 1.2)
    // 2 · swings to the left, zooms out
    .to(HS, { ox: () => (narrow() ? 0.35 : 0.78), z: 1.2, rot: 0.95, look: 0.17, duration: 1 }, 1.2)
    .fromTo(say(2), { opacity: 0, x: 80 }, { opacity: 1, x: 0, duration: 0.5 }, 1.75)
    .to(say(2), { opacity: 0, x: 80, duration: 0.4 }, 2.45)
    // 3 · centre, right into the shade
    .to(HS, { ox: () => -baseX() * 0.92, z: 0.42, rot: -0.3, look: 0.3, duration: 1 }, 2.45)
    .fromTo(say(3), { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.5 }, 3.65)
    // 4 · spins and pulls back out
    .to(HS, { z: 1.35, rot: Math.PI * 2 - 0.3, look: 0.17, duration: 1.1 }, 3.5)
    .to(say(3), { opacity: 0, duration: 0.4 }, 4.2)
    .to(HS, { seq: 1, duration: 4.6, ease: 'none' }, 0)
  // While the next section rises over it, the hero dims into a rounded frame.
  gsap.to(section, { clipPath: 'inset(4% 3% 4% 3% round 48px)', filter: 'brightness(.45)', ease: 'none',
    scrollTrigger: { trigger: runway, start: 'bottom bottom', end: 'bottom top', scrub: true } })

  stage.camera.position.set(0, 0.3, 1.3)
  stage.onFrame(() => {
    mouse.x += (mouse.tx - mouse.x) * 0.06
    mouse.y += (mouse.ty - mouse.y) * 0.06
    if (R) {
      const follow = 1 - HS.seq * 0.7 // cursor matters less once the sequence is running
      R.swivel.rotation.y = R.swivel0 - mouse.x * 0.5 * follow
      R.head.rotation.x = R.head0 + mouse.y * 0.35 * follow
      R.lit(L.v)
    }
    holder.rotation.y = HS.rot
    stage.view(canvas.clientWidth, canvas.clientHeight)
    stage.camera.updateProjectionMatrix()
    const zb = stage.camera.aspect < 0.6 ? 2.0 : stage.camera.aspect < 0.9 ? 2.35 : 1.08 // phone / tablet: lamp sits above the headline
    stage.camera.position.set(0, 0.3, zb * HS.z)
    stage.camera.lookAt(0, HS.look, 0)
  })
  stage.resize()
  // Render every frame only while the hero is on screen.
  let on = false
  const loop = () => { if (!on) return; stage.render(); requestAnimationFrame(loop) }
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) loop() }).observe(section)
}

// ---------- ticker: speeds up and reverses with your scrolling ----------
function ticker() {
  const el = document.querySelector('.ticker-in')
  const anim = el?.getAnimations()[0]
  if (!anim) return
  let boost = 0, dir = 1
  ScrollTrigger.create({ onUpdate: (s) => { boost = Math.min(6, Math.abs(s.getVelocity()) / 350); dir = s.direction } })
  let rate = 1
  gsap.ticker.add(() => {
    boost *= 0.94
    rate += ((1 + boost) * dir - rate) * 0.08
    anim.playbackRate = rate
  })
}

// ---------- headings rise word by word ----------
function headings() {
  document.querySelectorAll('.split').forEach((h) => {
    const words = splitWords(h)
    gsap.from(words, { yPercent: 115, rotate: 7, duration: 1.2, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 88%' } })
  })
  gsap.from('.explore-gate, .explore-open', { y: 80, opacity: 0, rotate: -2, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.explore', start: 'top 70%' } })
}

// ---------- What is Custom Designe Workshop: panels slide sideways while pinned ----------
function whatIs() {
  const section = document.querySelector('.what')
  const track = section?.querySelector('.what-track')
  if (!track) return
  const distance = () => Math.max(0, track.scrollWidth - innerWidth + 56)
  const length = () => `+=${distance() * 1.25 + innerHeight * 0.6}`
  const slide = gsap.to(track, {
    x: () => -distance(), ease: 'none',
    scrollTrigger: { trigger: section, pin: section.querySelector('.what-pin'), start: 'top top', end: length, scrub: 0.9, invalidateOnRefresh: true },
  })
  gsap.to(section.querySelector('.what-progress i'), { scaleX: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: length, scrub: true, invalidateOnRefresh: true } })
  section.querySelectorAll('.what-panel').forEach((panel, i) => {
    const parts = [...panel.querySelectorAll('.ip')].sort((a, b) => a.dataset.i - b.dataset.i)
    const copy = panel.querySelector('.what-copy')
    const st = i === 0
      ? { trigger: section, start: 'top 75%', end: 'top 5%', scrub: 1 }
      : { trigger: panel, containerAnimation: slide, start: 'left 95%', end: 'left 30%', scrub: 1 }
    gsap.timeline({ scrollTrigger: st })
      .from(panel, { rotate: i ? 4 : 0, y: i ? 60 : 0, duration: 0.5 }, 0)
      .from(parts, { opacity: 0, y: 34, scale: 0.85, transformOrigin: '50% 100%', stagger: 0.1, ease: 'back.out(1.8)' }, 0)
      .from(copy.children, { opacity: 0, y: 30, stagger: 0.1 }, 0.25)
      .from(panel.querySelector('.what-n'), { xPercent: 60, opacity: 0, duration: 0.8 }, 0)
  })
}

// ---------- The process story ----------
function journey() {
  const root = document.querySelector('.journey')
  if (!root) return
  const $ = (s) => root.querySelector(s)
  const scenes = [...root.querySelectorAll('.j-scene')]
  const railItems = [...root.querySelectorAll('.j-rail li')]
  const bigs = [...root.querySelectorAll('.j-big span')]
  const bar = $('.j-bar')
  const layers = { idea: $('.j-idea'), ai: $('.j-ai'), refine: $('.j-refine'), print: $('.j-print'), final: $('.j-final') }
  const canvas = $('.j-canvas')

  // 3D: the example lamp as wireframe → solid → printed layer by layer inside a printer frame → switched on.
  const stage = createStage(canvas, { fov: 28, shadows: true })
  const hemi = new THREE.HemisphereLight(0xfff8ee, 0x3a302a, 1.1)
  const key = new THREE.DirectionalLight(0xfff1e0, 2.2)
  key.position.set(0.8, 1.2, 1)
  stage.scene.add(hemi, key)
  // The canvas spans the whole stage (so light never stops at an edge); the lamp sits right of the copy on wide screens.
  stage.view = (w, h) => stage.camera.setViewOffset(w, h, w < 900 ? 0 : -w * 0.17, w < 900 ? h * 0.07 : 0, w, h) // narrow: lift the lamp clear of the swatches
  const S = { show: 0, wire: 0, solid: 0, clip: 1, printer: 0, rot: -0.9, dist: 1, lit: 0, nod: 0 }
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1)
  const wireMat = new THREE.LineBasicMaterial({ color: 0x0b0b0f, transparent: true })
  const mats = []
  const holder = new THREE.Group()
  const ground = floor(1.1)
  ground.material.opacity = 0
  stage.scene.add(holder, ground)

  const printer = new THREE.Group()
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a2a33, roughness: 0.5, transparent: true })
  const nozzleMat = new THREE.MeshStandardMaterial({ color: 0xff4f1a, roughness: 0.4, transparent: true })
  const rod = (w, h, d, x, y, z, m = frameMat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); printer.add(b); return b }
  rod(0.3, 0.006, 0.18, 0, -0.003, 0)
  rod(0.005, 0.3, 0.005, -0.14, 0.15, -0.08); rod(0.005, 0.3, 0.005, 0.14, 0.15, -0.08)
  rod(0.29, 0.005, 0.005, 0, 0.3, -0.08)
  const gantry = rod(0.28, 0.004, 0.006, 0, 0.1, 0)
  const head = rod(0.018, 0.022, 0.018, 0, 0.12, 0, nozzleMat)
  stage.scene.add(printer)

  let H = 0.4, fit = 1.2, R = null
  loadModel(canvas.dataset.model).then((model) => {
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3())
    model.position.set(-c.x, -box.min.y, -c.z)
    H = size.y
    fit = Math.max(size.x, size.y, size.z) / (2 * Math.tan(THREE.MathUtils.degToRad(14))) * 1.55
    printer.scale.setScalar((Math.max(size.x, size.z, size.y) * 1.25) / 0.3)
    model.traverse((o) => {
      if (!o.isMesh) return
      o.material = o.material.clone()
      Object.assign(o.material, { transparent: true, clippingPlanes: [clipPlane] })
      mats.push(o.material)
      o.add(new THREE.LineSegments(new THREE.WireframeGeometry(o.geometry), wireMat))
    })
    holder.add(model)
    R = rig(model, { shadows: true })
    stage.render()
  }).catch(() => canvas.remove())

  stage.onFrame(() => {
    holder.visible = S.show > 0.01
    canvas.style.opacity = S.show
    holder.rotation.y = S.rot
    wireMat.opacity = S.wire
    for (const m of mats) { m.opacity = S.solid; m.depthWrite = S.solid > 0.9 }
    clipPlane.constant = S.clip * H * 1.02 + 0.001
    frameMat.opacity = nozzleMat.opacity = S.printer
    printer.visible = S.printer > 0.01
    const y = S.clip * H
    gantry.position.y = y / printer.scale.y + 0.03
    head.position.set(Math.sin(S.clip * 90) * 0.05, y / printer.scale.y + 0.02, Math.cos(S.clip * 70) * 0.03)
    hemi.intensity = 1.1 * (1 - S.lit * 0.85)
    key.intensity = 2.2 * (1 - S.lit * 0.9)
    ground.material.opacity = S.lit
    if (R) { R.lit(S.lit); R.head.rotation.x = R.head0 + Math.sin(S.nod * Math.PI) * 0.25 }
    const d = fit * S.dist
    stage.camera.position.set(Math.sin(S.lit * 0.6) * d * 0.4, H * 0.55 + d * 0.12, d)
    stage.camera.lookAt(0, H * 0.48, 0)
  })
  stage.resize()

  // Sketch strokes draw themselves.
  const strokes = (sel) => [...root.querySelectorAll(sel)].map((p) => { const len = p.getTotalLength?.() || 600; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; return p })
  const sk = { guide: strokes('.sk-guide > *'), rough: strokes('.sk-rough > *'), detail: strokes('.sk-detail > *'), dims: strokes('.sk-dims path') }
  const typed = $('.typed')
  const prompt = typed.dataset.text
  const typing = { n: 0 }
  const layerCount = $('[data-layer]')
  const total = Number(layerCount.parentElement.textContent.match(/\/\s*(\d+)/)?.[1] || 1000)

  gsap.set(scenes, { autoAlpha: 0, y: 60 })
  gsap.set(Object.values(layers), { autoAlpha: 0 })
  gsap.set(bigs, { opacity: 0, yPercent: 20 })
  gsap.set(root.querySelectorAll('.sk-dims text'), { opacity: 0 })

  const tl = gsap.timeline({
    defaults: { ease: 'power2.out' },
    scrollTrigger: { trigger: root, pin: $('.j-pin'), start: 'top top', end: '+=1050%', scrub: 0.9, anticipatePin: 1 },
    onUpdate() {
      const t = tl.time()
      const i = Math.min(5, Math.floor(t))
      railItems.forEach((li, k) => li.classList.toggle('on', k === i))
      bar.style.transform = `scaleX(${tl.progress()})`
      root.classList.toggle('night', t > 4.97)
      stage.render()
    },
  })
  scenes.forEach((el, i) => {
    tl.to(el, { autoAlpha: 1, y: 0, duration: 0.3 }, i + 0.05)
    if (i < scenes.length - 1) tl.to(el, { autoAlpha: 0, y: -60, duration: 0.25 }, i + 0.82)
  })
  bigs.forEach((el, i) => {
    tl.to(el, { opacity: 1, yPercent: 0, duration: 0.35 }, i)
    if (i < bigs.length - 1) tl.to(el, { opacity: 0, yPercent: -20, duration: 0.3 }, i + 0.75)
  })

  // 01 IDEA: guide lines, rough outline, details, light rays, measurements.
  tl.to(layers.idea, { autoAlpha: 1, duration: 0.15 }, 0)
    .to(sk.guide, { strokeDashoffset: 0, duration: 0.25, stagger: 0.03 }, 0.05)
    .to(sk.rough, { strokeDashoffset: 0, duration: 0.35, stagger: 0.04 }, 0.18)
    .to(sk.detail, { strokeDashoffset: 0, duration: 0.3, stagger: 0.03 }, 0.45)
    .to(sk.dims, { strokeDashoffset: 0, duration: 0.2, stagger: 0.02 }, 0.62)
    .to(root.querySelectorAll('.sk-dims text'), { opacity: 1, duration: 0.15, stagger: 0.03 }, 0.66)
    .to(layers.idea, { autoAlpha: 0, scale: 0.85, rotate: -4, duration: 0.25 }, 0.93)

  // 02 AI: the prompt types itself, three concepts fan in, concept A is chosen.
  const figs = root.querySelectorAll('.concepts figure')
  tl.to(layers.ai, { autoAlpha: 1, duration: 0.15 }, 1.05)
    .to(typing, { n: prompt.length, duration: 0.35, ease: 'none', onUpdate: () => { typed.textContent = prompt.slice(0, Math.round(typing.n)) } }, 1.1)
    .from(figs, { autoAlpha: 0, y: 90, rotate: (i) => (i - 1) * 10, scale: 0.8, stagger: 0.08, duration: 0.3, ease: 'back.out(1.6)' }, 1.38)
    .from(root.querySelectorAll('.j-ai .chips li'), { autoAlpha: 0, x: -24, stagger: 0.06, duration: 0.15 }, 1.55)
    .to(figs[0], { scale: 1.1, rotate: -3, boxShadow: '0 0 0 4px #FF4F1A, 0 40px 70px -20px rgba(11,11,15,.35)', duration: 0.15 }, 1.72)
    .to([figs[1], figs[2]], { autoAlpha: 0.2, scale: 0.92, duration: 0.15 }, 1.72)
    .to(layers.ai, { autoAlpha: 0, y: -40, duration: 0.2 }, 1.88)

  // 03 MODEL: the chosen concept becomes rotating wireframe geometry.
  tl.to(S, { show: 1, wire: 0.55, duration: 0.25 }, 2.0)
    .fromTo(S, { dist: 1.25 }, { dist: 1, duration: 0.8 }, 2.0)
    .to(S, { rot: Math.PI * 1.6, duration: 2.8, ease: 'none' }, 2.0)

  // 04 REFINE: surfaces fill in, materials and dimensions appear.
  tl.to(layers.refine, { autoAlpha: 1, duration: 0.15 }, 3.05)
    .from(root.querySelectorAll('.j-refine .chips li, .dims li, .swatches li'), { autoAlpha: 0, y: 20, stagger: 0.05, duration: 0.15 }, 3.1)
    .to(S, { solid: 1, wire: 0.06, duration: 0.45 }, 3.15)
    .to(layers.refine, { autoAlpha: 0, duration: 0.2 }, 3.85)

  // 05 PRINT: printer frame appears, the lamp is rebuilt from the bed up.
  tl.to(S, { printer: 1, dist: 1.3, wire: 0.25, duration: 0.25 }, 4.0)
    .set(S, { clip: 0 }, 4.12)
    .to(S, { clip: 1, duration: 0.65, ease: 'none', onUpdate: () => { layerCount.textContent = Math.round(S.clip * total) } }, 4.15)
    .to(layers.print, { autoAlpha: 1, duration: 0.15 }, 4.05)
    .to(layers.print, { autoAlpha: 0, duration: 0.15 }, 4.85)
    .to(S, { printer: 0, wire: 0, dist: 1.05, duration: 0.2 }, 4.82)

  // 06 CREATE: the room goes dark and the lamp switches on.
  tl.to($('.j-night'), { opacity: 1, duration: 0.25 }, 4.95)
    .to(S, { lit: 1, duration: 0.05 }, 5.08).to(S, { lit: 0.15, duration: 0.04 }, 5.13).to(S, { lit: 1, duration: 0.12 }, 5.17)
    .to(S, { nod: 1, duration: 0.5, ease: 'sine.inOut' }, 5.1)
    .to(S, { rot: Math.PI * 1.6 + 0.6, dist: 0.95, duration: 0.9, ease: 'none' }, 5.0)
    .to(layers.final, { autoAlpha: 1, duration: 0.2 }, 5.2)
    .from(root.querySelectorAll('.triad li'), { autoAlpha: 0, y: 30, stagger: 0.08, duration: 0.2, ease: 'back.out(2)' }, 5.3)
    .to({}, { duration: 0.4 }, 5.6)
}

// ---------- Possibilities gallery: sideways, cards lean with scroll speed ----------
function gallery() {
  const section = document.querySelector('.gal')
  const track = section?.querySelector('.gal-track')
  if (!track) return
  const cards = [...track.children]
  const distance = () => Math.max(0, track.scrollWidth - innerWidth + 56)
  const lean = gsap.quickTo(cards, 'skewX', { duration: 0.6, ease: 'power3' })
  const slide = gsap.to(track, {
    x: () => -distance(), ease: 'none',
    scrollTrigger: {
      trigger: section, pin: section.querySelector('.gal-pin'), start: 'top top', end: () => `+=${distance() * 1.15 + innerHeight * 0.4}`, scrub: 0.9, invalidateOnRefresh: true,
      onUpdate: (s) => lean(clamp(s.getVelocity() / -260, -9, 9)),
    },
  })
  ScrollTrigger.addEventListener('scrollEnd', () => lean(0))
  cards.forEach((card) => {
    gsap.from(card, { y: 120, rotate: 8, opacity: 0, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left 100%', end: 'left 65%', scrub: 1 } })
    const img = card.querySelector('img')
    if (img) gsap.fromTo(img, { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } })
  })
}
