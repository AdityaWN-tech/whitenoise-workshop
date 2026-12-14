// Episode library: smooth scrolling and rows that rise in as you reach them.
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { smoothScroll } from './smooth.js'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

if (!reducedMotion()) {
  smoothScroll()
  gsap.utils.toArray('.lib-row').forEach((row, i) => {
    if (i === 0) return // the first row is already on screen and animates in with CSS
    gsap.from(row, { y: 120, rotate: 2, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 90%' } })
  })
  addEventListener('load', () => ScrollTrigger.refresh())
}
