import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { voice } from './voice'
import { pace } from './device'

gsap.registerPlugin(ScrollTrigger, SplitText)
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export let lenis: Lenis | null = null

export function boot() {
  if (!calm) { lenis = new Lenis({ lerp: 0.11, anchors: true }); lenis.on('scroll', ScrollTrigger.update) }
  gsap.ticker.add((t, d) => { pace(d); lenis?.raf(t * 1000); voice.tick(Math.min(0.05, d / 1000)) })
  gsap.ticker.lagSmoothing(0)
  let lx = 0, ly = 0, lt = 0
  addEventListener('pointermove', e => {
    const now = e.timeStamp, dt = Math.max(8, now - lt), v = Math.hypot(e.clientX - lx, e.clientY - ly) / dt
    if (lt && dt < 120) voice.poke(Math.min(0.75, v * 0.22))
    lx = e.clientX; ly = e.clientY; lt = now
  }, { passive: true })
}
export const toTop = () => { lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0) }
export const goTo = (el: HTMLElement | string, offset = -80) => {
  const n = typeof el === 'string' ? document.getElementById(el) : el
  if (n) lenis ? lenis.scrollTo(n, { offset, duration: 1.2 }) : scrollTo(0, n.getBoundingClientRect().top + scrollY + offset)
}

/** True while the first page is one that arrived as ready-made text. What is already on screen must not animate in again. */
export const painted = { on: false }

/** Reveals headings line by line and lifts [data-up] blocks inside a page. Content stays visible if motion is off. */
export function reveal(root: HTMLElement) {
  if (calm) return () => {}
  const read = (el: HTMLElement) => painted.on && el.getBoundingClientRect().top < innerHeight
  const ctx = gsap.context(() => {
    root.querySelectorAll<HTMLElement>('[data-say]').forEach(el => {
      if (read(el)) return
      SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: s => gsap.from(s.lines, { force3D: true, yPercent: 110, rotate: 2.5, transformOrigin: '0 100%', duration: 1.1, stagger: 0.09, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) })
      // reshaping letters is costly, so only the big page titles do it. The rest move on the graphics card.
      if (el.dataset.w && el.tagName === 'H1') gsap.fromTo(el, { fontVariationSettings: '"wdth" 68, "wght" 250' }, { fontVariationSettings: `"wdth" ${el.dataset.w ?? 108}, "wght" 780`, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
    })
    root.querySelectorAll<HTMLElement>('[data-up]').forEach(el => read(el) || gsap.from(el, { force3D: true, y: 56, autoAlpha: 0, duration: 1, delay: +(el.dataset.up || 0) * 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }))
  }, root)
  return () => ctx.revert()
}
export { gsap, ScrollTrigger }
