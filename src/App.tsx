import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Nav, href, read } from './lib/router'
import { ScrollTrigger, calm, goTo, painted, gsap, lenis, toTop } from './lib/motion'
import { Footer, Header } from './components/Shell'
import { Next } from './components/Next'
import { MapDialog } from './components/Theatre'
import { Mika } from './components/Mika'
import { Offline, Safe } from './components/Safe'
import { saver } from './lib/device'
import Home from './pages/Home'

const load = { about: () => import('./pages/About'), events: () => import('./pages/Events'), practice: () => import('./pages/Practice'), speak: () => import('./pages/Speak'), floor: () => import('./pages/Floor'), circles: () => import('./pages/Circles'), colleges: () => import('./pages/Colleges'), companies: () => import('./pages/Companies') }
const pages: Record<string, React.ComponentType> = { home: Home, about: lazy(load.about), events: lazy(load.events), practice: lazy(load.practice), speak: lazy(load.speak), floor: lazy(load.floor), circles: lazy(load.circles), colleges: lazy(load.colleges), companies: lazy(load.companies) }
/** Fetches a page's file and puts it in place, so it can be drawn without a gap. */
export const warm = async (p: string) => { const f = load[p as keyof typeof load]; if (f) pages[p] = (await f()).default }
export const titles: Record<string, string> = { home: 'InteractUp: find your voice', about: 'About | InteractUp', events: 'Events | InteractUp', practice: 'Practise speaking | InteractUp', speak: 'Speak for 30 seconds | InteractUp', floor: 'The Open Floor | InteractUp', circles: 'Find your circle | InteractUp', colleges: 'For colleges | InteractUp', companies: 'For companies | InteractUp' }
const names: Record<string, string> = { home: 'InteractUp', about: 'About', events: 'Events', practice: 'Practice', speak: 'Speak', floor: 'Open Floor', circles: 'Circles', colleges: 'Colleges', companies: 'Companies' }
/** Addresses from the first version still work. */
const moved: Record<string, string> = { people: 'about' }
export const known = (p: string) => (pages[p] ? p : moved[p] ?? 'home')

/** Jumps to an anchor and keeps it in place while images above it load. Lets go the moment the visitor scrolls. */
function hold(anchor: string) {
  const n = document.getElementById(anchor), main = document.getElementById('main'); if (!n || !main) return () => {}
  const jump = () => { lenis?.resize(); const y = n.getBoundingClientRect().top + scrollY - 70; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y) }
  const ro = new ResizeObserver(jump), evs = ['wheel', 'touchmove', 'pointerdown', 'keydown'], end = () => { ro.disconnect(); clearTimeout(t); evs.forEach(e => removeEventListener(e, end)) }
  const t = setTimeout(end, 4000); evs.forEach(e => addEventListener(e, end, { passive: true })); jump(); ro.observe(main)
  return end
}

export default function App() {
  const [page, setPage] = useState(() => known(read())), [map, setMap] = useState(false)
  const cur = useRef<HTMLDivElement>(null), busy = useRef(false), at = useRef<string | undefined>(undefined), now = useRef(page)
  now.current = page

  const curtain = useCallback((shut: boolean) => {
    const [l, r] = cur.current!.querySelectorAll('.half'), tag = cur.current!.querySelector('b')
    const tl = gsap.timeline()
    if (shut) tl.set(cur.current, { visibility: 'visible' }).to([l, r], { scaleX: 1, duration: 0.55, ease: 'power3.inOut' }).fromTo(tag, { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: 'back.out(2)' }, 0.28)
    else tl.to(tag, { scale: 1.2, autoAlpha: 0, duration: 0.25 }).to([l, r], { scaleX: 0, duration: 1.05, ease: 'expo.inOut' }, 0.05).set(cur.current, { visibility: 'hidden' })
    return tl
  }, [])

  const show = useCallback(async (next: string, anchor?: string, push = true) => {
    next = known(next)
    if (next === now.current) { anchor ? goTo(anchor) : lenis ? lenis.scrollTo(0) : toTop(); return }
    if (busy.current) return
    busy.current = true; at.current = anchor
    const pre = warm(next).then(() => true, () => false)
    if (!calm) { cur.current!.querySelector('b')!.textContent = names[next]; await curtain(true) }
    // the file is missing, often because a new version was released: open the page afresh, once
    if ((await pre) === false && navigator.onLine) try { const k = 'iu-try-' + next; if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); location.assign(href(next)); return } } catch {}
    if (push) history.pushState(null, '', href(next)); setPage(next)
  }, [curtain])

  const first = useRef(true)
  useLayoutEffect(() => {
    document.title = titles[page]
    if (first.current) { first.current = false; if (calm || painted.on) { cur.current!.style.visibility = 'hidden' } else gsap.delayedCall(0.35, () => curtain(false)); return }
    painted.on = false; toTop()
    let id = 0, tries = 0, free = () => {}
    // a lazy page can take a moment to render, so wait for it before looking for the anchor
    const settle = () => {
      if (tries++ < 130 && (!document.getElementById('main') || (at.current && !document.getElementById(at.current)))) { id = window.setTimeout(settle, 60); return }
      lenis?.resize(); ScrollTrigger.refresh(); if (at.current) free = hold(at.current)
      document.getElementById('main')?.focus({ preventScroll: true })
      if (!calm) curtain(false); busy.current = false
    }
    id = window.setTimeout(settle, 90)
    return () => { clearTimeout(id); free() }
  }, [page, curtain])

  useEffect(() => {
    if (moved[read()]) history.replaceState(null, '', href(known(read())))
    const back = () => { const p = known(read()); if (p !== now.current) show(p, undefined, false) }
    const key = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (((e.metaKey || e.ctrlKey) && e.key === 'k') || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName))) { e.preventDefault(); dispatchEvent(new Event('mika')) } }
    addEventListener('popstate', back); addEventListener('hashchange', back); addEventListener('keydown', key)
    const idle = setTimeout(() => { if (!saver()) Object.values(load).forEach(f => f().catch(() => {})) }, 3500)
    return () => { removeEventListener('popstate', back); removeEventListener('hashchange', back); removeEventListener('keydown', key); clearTimeout(idle) }
  }, [show])

  const P = pages[page]
  return <Nav.Provider value={show}>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
    <Header page={page} onPass={() => show('practice', 'progress')} onMap={() => setMap(true)} />
    <Safe key={'s' + page}><Suspense fallback={<div style={{ height: '100vh' }} />}><P key={page} /><Next key={'n' + page} page={page} /><FooterKey key={'f' + page} onMap={() => setMap(true)} /></Suspense></Safe>
    <MapDialog open={map} close={() => setMap(false)} />
    <Mika page={page} />
    <Offline />
    <div ref={cur} className="curtain" style={painted.on || import.meta.env.SSR ? { visibility: 'hidden' } : undefined} aria-hidden="true"><div className="half l" /><div className="half r" /><b>InteractUp</b></div>
  </Nav.Provider>
}
import { reveal } from './lib/motion'
function FooterKey({ onMap }: { onMap: () => void }) { const r = useRef<HTMLDivElement>(null); useEffect(() => reveal(r.current!), []); return <div ref={r}><Footer onMap={onMap} /></div> }
