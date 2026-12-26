import { useEffect, useRef, useState } from 'react'
import { fillers } from '../data/speak'
import { calm, gsap } from '../lib/motion'

/** Filler words float around and dodge the pointer. Pop them all. */
export function Ums() {
  const box = useRef<HTMLDivElement>(null), [gone, setGone] = useState<string[]>([]), dead = useRef(new Set<string>())
  useEffect(() => {
    if (calm) return
    const el = box.current!, ns = [...el.querySelectorAll<HTMLElement>('button[data-w]')]
    let W = el.clientWidth, H = el.clientHeight, mx = -999, my = -999, seen = false, t = 0
    const small = W < 760
    const b = ns.map((n, i) => { const a = (i / ns.length) * 6.283; return { n, x: W / 2 + Math.cos(a) * W * (small ? 0.32 : 0.36), y: H / 2 + Math.sin(a) * H * 0.36, vx: 0, vy: 0, w: n.offsetWidth / 2, h: n.offsetHeight / 2, s: Math.random() * 9 } })
    const mv = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top }
    const tick = (_: number, d: number) => {
      if (!seen) return
      const k = Math.min(2, d / 16.7); t += d / 1000
      for (const p of b) {
        if (dead.current.has(p.n.dataset.w!)) continue
        p.vx += Math.sin(t * 0.9 + p.s * 3) * 0.045 * k; p.vy += Math.cos(t * 0.8 + p.s * 5) * 0.045 * k
        const dx = p.x - mx, dy = p.y - my, q = Math.hypot(dx, dy)
        if (q < 105 && q > 34) { p.vx += (dx / q) * 0.42 * k; p.vy += (dy / q) * 0.42 * k }
        for (const o of b) { if (o === p || dead.current.has(o.n.dataset.w!)) continue; const ex = p.x - o.x, ey = p.y - o.y, z = Math.hypot(ex, ey) || 1, m = p.w + o.w; if (z < m) { p.vx += (ex / z) * 0.12 * k; p.vy += (ey / z) * 0.12 * k } }
        // keep the headline in the middle readable
        const cx = p.x - W / 2, cy = p.y - H / 2; if (Math.abs(cx) < W * (small ? 0.42 : 0.27) && Math.abs(cy) < H * 0.2) p.vy += (cy >= 0 ? 1 : -1) * 0.13 * k
        p.vx *= 0.965; p.vy *= 0.965; p.x += p.vx * k; p.y += p.vy * k
        if (p.x < p.w + 10) { p.x = p.w + 10; p.vx = Math.abs(p.vx) } if (p.x > W - p.w - 10) { p.x = W - p.w - 10; p.vx = -Math.abs(p.vx) }
        if (p.y < p.h + 84) { p.y = p.h + 84; p.vy = Math.abs(p.vy) } if (p.y > H - p.h - 14) { p.y = H - p.h - 14; p.vy = -Math.abs(p.vy) }
        p.n.style.transform = `translate3d(${p.x - p.w}px,${p.y - p.h}px,0) rotate(${(p.vx * 5).toFixed(1)}deg)`
      }
    }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); io.observe(el)
    const rs = () => { W = el.clientWidth; H = el.clientHeight }
    addEventListener('pointermove', mv, { passive: true }); addEventListener('resize', rs); gsap.ticker.add(tick)
    return () => { io.disconnect(); removeEventListener('pointermove', mv); removeEventListener('resize', rs); gsap.ticker.remove(tick) }
  }, [])
  const pop = (w: string, n: HTMLElement) => {
    if (dead.current.has(w)) return
    dead.current.add(w); setGone([...dead.current])
    const s = n.firstElementChild!
    calm ? (n.style.visibility = 'hidden') : gsap.timeline().to(s, { scale: 1.45, duration: 0.09, ease: 'power2.out' }).to(s, { scale: 0, autoAlpha: 0, duration: 0.2, ease: 'back.in(3)' })
  }
  const back = () => { dead.current.clear(); setGone([]); const s = box.current!.querySelectorAll('button[data-w]'); s.forEach(n => ((n as HTMLElement).style.visibility = '')); if (!calm) gsap.to(box.current!.querySelectorAll('button[data-w] span'), { scale: 1, autoAlpha: 1, duration: 0.7, stagger: 0.03, ease: 'elastic.out(1,.5)' }) }
  const all = gone.length === fillers.length
  return <div ref={box} className={`ums ${calm ? 'still' : ''}`}>
    <div className="umtext"><h2 style={{ fontVariationSettings: `"wdth" ${66 + (gone.length / fillers.length) * 59}, "wght" ${230 + (gone.length / fillers.length) * 620}` }}>{all ? 'There you are.' : 'Everyone starts with “um”.'}</h2>
      <p aria-live="polite">{all ? 'That is what a few weeks of practice feels like. ' : gone.length ? `${gone.length} of ${fillers.length} gone. The headline is finding its voice. ` : 'Shaky hands, filler words, a blank mind. Go on, pop them.'}{all && <button className="link" onClick={back}>Bring them back</button>}</p></div>
    {fillers.map(w => <button key={w} data-w={w} aria-label={`Pop the filler word ${w}`} tabIndex={gone.includes(w) ? -1 : 0} onClick={e => pop(w, e.currentTarget)}><span>{w}</span></button>)}
  </div>
}
