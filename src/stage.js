// Shared Three.js stage for the scroll scenes: renders only when asked (scroll-driven), never in a busy loop.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function webglOK() {
  try {
    const c = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch { return false }
}

export function createStage(canvas, { fov = 30, shadows = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.5 : 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.localClippingEnabled = true
  if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap }
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.01, 20)
  let queued = false
  let before = () => {}
  const stage = {
    renderer, scene, camera,
    onFrame(fn) { before = fn },
    // Coalesce many scroll updates into one frame.
    render() {
      if (queued) return
      queued = true
      requestAnimationFrame(() => { queued = false; before(); renderer.render(scene, camera) })
    },
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      stage.view?.(w, h)
      camera.updateProjectionMatrix()
      stage.render()
    },
  }
  new ResizeObserver(() => stage.resize()).observe(canvas)
  return stage
}

export function studioLights(scene, { warm = 0xfff1e0, intensity = 1, shadows = false } = {}) {
  scene.add(new THREE.HemisphereLight(0xfff8ee, 0x3a302a, 0.9 * intensity))
  const key = new THREE.DirectionalLight(warm, 2.4 * intensity)
  key.position.set(0.6, 1.1, 0.9)
  if (shadows) {
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    Object.assign(key.shadow.camera, { left: -0.5, right: 0.5, top: 0.5, bottom: -0.5, near: 0.1, far: 3 })
    key.shadow.bias = -0.0005
  }
  const rim = new THREE.DirectionalLight(0xffd9c4, 1.1 * intensity)
  rim.position.set(-0.8, 0.6, -0.7)
  scene.add(key, rim)
  return { key, rim }
}

export const loadModel = (url) => new GLTFLoader().loadAsync(url).then((g) => g.scene)

export const clamp01 = (v) => Math.min(1, Math.max(0, v))

export { smoothScroll, splitWords } from './smooth.js'
