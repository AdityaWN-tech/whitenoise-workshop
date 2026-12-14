// Smooth scrolling and heading helpers, shared by every page script (no Three.js here).
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Weighted smooth scrolling (mouse/trackpad; touch stays native), driven by GSAP's ticker so ScrollTrigger stays in sync.
export function smoothScroll() {
  const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, anchors: { offset: 0 } })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

// Wrap each word of a heading so it can rise into view (keeps <em> accents).
export function splitWords(el) {
  const walk = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment()
      n.textContent.split(/(\s+)/).forEach((w) => {
        if (!w.trim()) return frag.append(w)
        const outer = document.createElement('span'); outer.className = 'wd'
        const inner = document.createElement('span'); inner.textContent = w
        outer.append(inner); frag.append(outer)
      })
      n.replaceWith(frag)
    } else walk(n)
  })
  walk(el)
  return el.querySelectorAll('.wd > span')
}
