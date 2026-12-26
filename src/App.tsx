import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Nav, href, read } from './lib/router'
import { ScrollTrigger, calm, goTo, gsap, lenis, toTop } from './lib/motion'
import { Footer, Header, SayIt } from './components/Shell'
import Home from './pages/Home'

const load = { speak: () => import('./pages/Speak'), circles: () => import('./pages/Circles'), colleges: () => import('./pages/Colleges'), companies: () => import('./pages/Companies'), people: () => import('./pages/People') }
const pages: Record<string, React.ComponentType> = { home: Home, speak: lazy(load.speak), circles: lazy(load.circles), colleges: lazy(load.colleges), companies: lazy(load.companies), people: lazy(load.people) }
const titles: Record<string, string> = { home: 'InteractUp: find your voice', speak: 'Speak for 30 seconds | InteractUp', circles: 'Find your circle | InteractUp', colleges: 'For colleges | InteractUp', companies: 'For companies | InteractUp', people: 'People and events | InteractUp' }
const names: Record<string, string> = { home: 'InteractUp', speak: 'Speak', circles: 'Circles', colleges: 'Colleges', companies: 'Companies', people: 'People' }
const known = (p: string) => (pages[p] ? p : 'home')

export default function App() {
  const [page, setPage] = useState(() => known(read())), [say, setSay] = useState(false)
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
    const pre = load[next as keyof typeof load]?.()
    if (!calm) { cur.current!.querySelector('b')!.textContent = names[next]; await curtain(true) }
    await pre; if (push) history.pushState(null, '', href(next)); setPage(next)
  }, [curtain])

  const first = useRef(true)
  useLayoutEffect(() => {
    document.title = titles[page]
    if (first.current) { first.current = false; if (calm) { cur.current!.style.visibility = 'hidden' } else gsap.delayedCall(0.35, () => curtain(false)); return }
    toTop()
    const id = setTimeout(() => {
      ScrollTrigger.refresh(); if (at.current) { const n = document.getElementById(at.current); if (n) { const y = n.getBoundingClientRect().top + scrollY - 70; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y) } }
      document.getElementById('main')?.focus({ preventScroll: true })
      if (!calm) curtain(false); busy.current = false
    }, 90)
    return () => clearTimeout(id)
  }, [page, curtain])

  useEffect(() => {
    const back = () => { const p = known(read()); if (p !== now.current) show(p, undefined, false) }
    const key = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (((e.metaKey || e.ctrlKey) && e.key === 'k') || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName))) { e.preventDefault(); setSay(true) } }
    addEventListener('popstate', back); addEventListener('hashchange', back); addEventListener('keydown', key)
    const idle = setTimeout(() => Object.values(load).forEach(f => f()), 3500)
    return () => { removeEventListener('popstate', back); removeEventListener('hashchange', back); removeEventListener('keydown', key); clearTimeout(idle) }
  }, [show])

  const P = pages[page]
  return <Nav.Provider value={show}>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
    <Header page={page} onSay={() => setSay(true)} />
    <Suspense fallback={<div style={{ height: '100vh' }} />}><P key={page} /><FooterKey key={'f' + page} /></Suspense>
    <SayIt open={say} close={() => setSay(false)} />
    <div ref={cur} className="curtain" aria-hidden="true"><div className="half l" /><div className="half r" /><b>InteractUp</b></div>
  </Nav.Provider>
}
import { reveal } from './lib/motion'
function FooterKey() { const r = useRef<HTMLDivElement>(null); useEffect(() => reveal(r.current!), []); return <div ref={r}><Footer /></div> }
