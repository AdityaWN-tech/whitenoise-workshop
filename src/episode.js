// Episode documentary: product → exploded view → each component → tools & workflow → assembly, all scroll-driven.
// The GLB's top-level objects must be named by the component keys in lib/content.js (plus "base").
import * as THREE from 'three'
import { gsap, ScrollTrigger, createStage, studioLights, loadModel, reducedMotion, webglOK, smoothScroll } from './stage.js'

const root = document.querySelector('.doc')
if (root && !reducedMotion() && webglOK()) start()

function start() {
  document.documentElement.classList.add('motion')
  smoothScroll()
  const $ = (s) => root.querySelector(s)
  const canvas = $('.d-canvas')
  const keys = canvas.dataset.keys.split(',')
  const panels = { intro: $('.d-intro'), explode: $('.d-explode'), close: $('.d-close'), tools: $('.d-tools') }
  const comps = [...root.querySelectorAll('.d-comp')]
  const rail = [...root.querySelectorAll('.d-rail li')]
  const track = $('.d-track')

  const stage = createStage(canvas, { fov: 26, shadows: true })
  const lights = studioLights(stage.scene, { shadows: true, intensity: 1.15 })
  // Two coloured lights circle the product (palette orange + blue).
  const warm = new THREE.PointLight(0xff933e, 0, 3), cool = new THREE.PointLight(0x73a5ca, 0, 3)
  stage.scene.add(warm, cool)
  const keyBase = lights.key.intensity
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.ShadowMaterial({ opacity: 0.35 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  stage.scene.add(floor)

  // Shift the picture so the product sits beside the text panels (right on desktop, lower on phones).
  stage.view = (w, h) => {
    const phone = w < 900
    stage.camera.setViewOffset(w, h, phone ? 0 : -w * 0.17, phone ? -h * 0.14 : 0, w, h)
  }

  const S = { rot: -0.7, explode: 0, focus: -1, dim: 0, dist: 1.05, lift: 0, glow: 0.5, spin: 0, flash: 0 }
  const parts = {} // key → { obj, home, dir, mats }
  const product = new THREE.Group()
  stage.scene.add(product)

  loadModel(canvas.dataset.model).then((model) => {
    product.add(model)
    for (const key of [...keys, 'base']) {
      const obj = model.getObjectByName(key)
      if (!obj) continue
      const mats = []
      obj.traverse((o) => {
        if (!o.isMesh) return
        o.castShadow = true
        o.material = o.material.clone() // own materials, so one module can fade without the others
        mats.push(o.material)
      })
      const i = keys.indexOf(key)
      // Exploded direction: lift every module, spread along the base, alternate a little in depth.
      const dir = key === 'base' ? new THREE.Vector3(0, -0.02, 0) : new THREE.Vector3((i - (keys.length - 1) / 2) * 0.05, 0.13 + (i % 2) * 0.05, (i % 2 ? -1 : 1) * 0.04)
      parts[key] = { obj, home: obj.position.clone(), dir, mats, center: new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3()) }
    }
    stage.render()
  }).catch(() => { canvas.remove(); document.documentElement.classList.remove('motion') })

  const target = new THREE.Vector3()
  const focusPoint = new THREE.Vector3()
  stage.onFrame(() => {
    product.rotation.y = S.rot
    warm.position.set(Math.cos(S.spin) * 0.55, 0.3, Math.sin(S.spin) * 0.55)
    cool.position.set(-Math.cos(S.spin) * 0.55, 0.2, -Math.sin(S.spin) * 0.55)
    warm.intensity = cool.intensity = S.glow * 1.6
    lights.key.intensity = keyBase * (1 + S.flash)
    for (const [key, p] of Object.entries(parts)) {
      p.obj.position.copy(p.home).addScaledVector(p.dir, S.explode)
      const k = keys.indexOf(key)
      const focused = Math.abs(S.focus - k) < 0.5
      const fade = S.focus >= 0 && !focused ? 0.12 : 1 - S.dim * 0.8
      for (const m of p.mats) { m.opacity = fade; m.transparent = fade < 0.999; m.depthWrite = fade > 0.5 }
      if (key !== 'base') p.obj.rotation.y = focused ? Math.sin(S.focus * Math.PI) * 0.35 : 0
    }
    // Camera: orbit the whole product, or close in on the focused module's exploded position.
    target.set(0, 0.07 + S.lift, 0)
    let dist = S.dist
    const f = Math.round(S.focus)
    if (S.focus >= 0 && parts[keys[f]]) {
      const p = parts[keys[f]]
      focusPoint.copy(p.center).addScaledVector(p.dir, S.explode).applyAxisAngle(new THREE.Vector3(0, 1, 0), S.rot)
      target.lerp(focusPoint, 0.85)
      dist = 0.72
    }
    dist *= Math.min(2, Math.max(1, 0.9 / stage.camera.aspect)) // tall phone screens need the camera further back
    stage.camera.position.set(target.x + dist * 0.15, target.y + dist * 0.35, target.z + dist)
    stage.camera.lookAt(target)
  })
  stage.resize()

  const show = (el, at, dur = 0.3) => tl.fromTo(el, { autoAlpha: 0, y: 70, rotate: 1.5 }, { autoAlpha: 1, y: 0, rotate: 0, duration: dur, ease: 'expo.out' }, at)
  const hide = (el, at, dur = 0.22) => tl.to(el, { autoAlpha: 0, y: -60, duration: dur, ease: 'power2.in' }, at)
  const glow = $('.d-glow'), wipe = $('.d-wipe')
  // Full-screen colour wipe that hides each chapter change.
  const wipeAt = (at) => tl.fromTo(wipe, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.14, ease: 'power3.in', immediateRender: false }, at - 0.14)
    .to(wipe, { clipPath: 'inset(0 0 0 100%)', duration: 0.16, ease: 'power3.out' }, at)
  const n = comps.length
  const T = { explode: 1, comps: 2, tools: 2 + n, assemble: 3.6 + n, end: 4.8 + n }

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: root, pin: $('.d-pin'), start: 'top top', end: `+=${(T.end + 1) * 165}%`, scrub: 1, anticipatePin: 1 },
    onUpdate() {
      const t = tl.time()
      const i = t < T.explode ? 0 : t < T.comps ? 1 : t < T.tools ? 2 : t < T.assemble ? 3 : 4
      rail.forEach((li, k) => li.classList.toggle('on', k === i))
      stage.render()
    },
  })

  // Lighting: the coloured lights orbit the whole way; the glow drifts per chapter.
  tl.to(S, { spin: Math.PI * 6, duration: T.end, ease: 'none' }, 0)
    .fromTo(S, { glow: 0.2 }, { glow: 0.8, duration: 0.8 }, 0)
    .fromTo(glow, { '--gx': '80%', '--ga': 0.15 }, { '--gx': '66%', '--ga': 0.45, duration: 0.8 }, 0)
  wipeAt(T.explode); wipeAt(T.tools); wipeAt(T.assemble)

  // Product introduction: slow rotation.
  tl.fromTo(panels.intro, { autoAlpha: 1, y: 0 }, { autoAlpha: 1, duration: 0.01 }, 0)
    .to(S, { rot: 0.5, duration: T.explode + 0.6, ease: 'none' }, 0)
  hide(panels.intro, 0.8)

  // Exploded view.
  tl.to(S, { explode: 1, dist: 1.2, lift: 0.05, duration: 0.8 }, T.explode)
  show(panels.explode, T.explode + 0.2)
  hide(panels.explode, T.comps - 0.15)

  // Each component in turn.
  comps.forEach((el, i) => {
    const at = T.comps + i
    tl.set(S, { focus: i }, at)
      .fromTo(S, { flash: 1.4 }, { flash: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, at)
      .to(glow, { '--gx': i % 2 ? '58%' : '74%', '--gy': i % 2 ? '40%' : '60%', duration: 0.6 }, at)
    show(el, at + 0.1)
    if (i < n - 1) hide(el, at + 0.85)
  })
  tl.to(S, { rot: 0.2, duration: n, ease: 'none' }, T.comps)
  hide(comps[n - 1], T.tools - 0.15)

  // Tools & workflow: the model steps back, tool cards travel across.
  const travel = () => -Math.max(0, track.scrollWidth - innerWidth + 48)
  tl.set(S, { focus: -1 }, T.tools)
    .to(S, { dim: 1, dist: 1.5, glow: 0.3, duration: 0.3 }, T.tools)
    .to(glow, { '--ga': 0.15, '--gb': 0.45, '--gx': '50%', duration: 0.3 }, T.tools)
  show(panels.tools, T.tools + 0.05, 0.2)
  tl.fromTo(track, { x: innerWidth * 0.3 }, { x: travel, duration: 1.3, ease: 'none' }, T.tools + 0.1)
  hide(panels.tools, T.assemble - 0.2)

  // Assembly.
  tl.to(S, { dim: 0, dist: 1.0, lift: 0, duration: 0.3 }, T.assemble)
    .to(S, { explode: 0, rot: -0.35, lift: 0.09, dist: 1.35, duration: 0.9 }, T.assemble + 0.1)
    .to(S, { glow: 1.2, duration: 0.9 }, T.assemble)
    .to(glow, { '--ga': 0.6, '--gb': 0.3, '--gx': '66%', '--gy': '55%', duration: 0.9 }, T.assemble)
    .fromTo(S, { flash: 0 }, { flash: 1, duration: 0.2, yoyo: true, repeat: 1, immediateRender: false }, T.assemble + 1)
  show(panels.close, T.assemble + 0.6)
  tl.to({}, { duration: 0.4 }, T.end - 0.2)

  addEventListener('load', () => ScrollTrigger.refresh())
}
