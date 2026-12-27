import { useCallback, useEffect, useRef, useState } from 'react'
import { circles, type Family } from '../data/circles'
import { media } from '../data/links'
import { calm, gsap, lenis } from '../lib/motion'
import { saver } from '../lib/device'
import { Out } from '../lib/router'
import { Arrow } from './Bits'

const N = circles.length, STEP = 360 / N
const fams: (Family | 'All')[] = ['All', 'Speak', 'Build skills', 'Do real work', 'Belong']

/** Thirteen circles on one turning ring. Drag it, flick it, use the arrow keys, or pick a family. */
export function Ring({ start = 0 }: { start?: number }) {
  const wrap = useRef<HTMLDivElement>(null), drum = useRef<HTMLDivElement>(null), info = useRef<HTMLDivElement>(null)
  const st = useRef({ rot: -start * STEP - 50, goal: -start * STEP, down: false, x: 0, v: 0, moved: 0, w: 300, r: 700, seen: false })
  const [i, setI] = useState(start), [fam, setFam] = useState<Family | 'All'>('All'), [list, setList] = useState(false)
  const cur = useRef(start); cur.current = i
  const face = useCallback((k: number) => { const s = st.current; const now = Math.round(-s.goal / STEP); let d = ((k - now) % N + N) % N; if (d > N / 2) d -= N; s.goal = -(now + d) * STEP }, [])
  const turn = (d: number) => {
    let k = cur.current
    do k = (k + d + N) % N; while (fam !== 'All' && circles[k].family !== fam)
    face(k)
  }
  useEffect(() => {
    if (list) return
    const el = wrap.current!, s = st.current, cards = [...drum.current!.children] as HTMLElement[]
    const lay = () => { s.w = cards[0].offsetWidth; s.r = (s.w * 1.1) / (2 * Math.tan(Math.PI / N)); cards.forEach((c, k) => { c.style.transform = `translate(-50%,-50%) rotateY(${k * STEP}deg) translateZ(${s.r}px)` }) }
    lay()
    const tick = (_: number, d: number) => {
      if (!s.seen) return
      if (!s.down) s.rot += (s.goal - s.rot) * (calm ? 1 : 1 - Math.pow(0.004, d / 1000))
      drum.current!.style.transform = `translateZ(${-s.r}px) rotateX(-2.500deg) rotateY(${s.rot}deg)`
      const k = ((Math.round(-s.rot / STEP) % N) + N) % N
      if (k !== cur.current) { cur.current = k; setI(k) }
    }
    const dn = (e: PointerEvent) => { s.down = true; s.x = e.clientX; s.v = 0; s.moved = 0 }
    const mv = (e: PointerEvent) => { if (!s.down) return; const dx = e.clientX - s.x; s.x = e.clientX; s.moved += Math.abs(dx); s.v = s.v * 0.5 + dx * 0.5; s.rot += dx * (innerWidth < 760 ? 0.2 : 0.085) }
    const up = () => { if (!s.down) return; s.down = false; if (s.moved > 5) s.goal = Math.round((s.rot + s.v * 1.3) / STEP) * STEP }
    const ck = (e: MouseEvent) => { if (s.moved > 5) return; const c = (e.target as HTMLElement).closest<HTMLElement>('[data-k]'); if (c) face(+c.dataset.k!) }
    const io = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting }, { rootMargin: '100px' }); io.observe(el)
    el.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('click', ck); addEventListener('resize', lay); gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); io.disconnect(); el.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.removeEventListener('click', ck); removeEventListener('resize', lay) }
  }, [face, list])
  useEffect(() => {
    if (list) return
    drum.current?.querySelectorAll('video').forEach((v, k) => { if (k !== i) v.pause() })
    // start the clip once the ring has settled on screen, so it never interrupts a scroll
    const tm = setInterval(() => { const v = drum.current?.querySelectorAll('video')[i]; if (!v || calm || saver() || !st.current.seen || st.current.down || lenis?.isScrolling) return; clearInterval(tm); if (!v.src) v.src = v.dataset.src!; v.play().catch(() => {}) }, 500)
    if (!calm && info.current) gsap.fromTo(info.current.children, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.04, ease: 'expo.out', overwrite: true })
    return () => clearInterval(tm)
  }, [i, list])
  const pick = (f: Family | 'All') => { setFam(f); if (f !== 'All' && circles[cur.current].family !== f) face(circles.findIndex(c => c.family === f)) }
  const c = circles[i]
  return <div className="ringbox">
    <div className="chips" role="group" aria-label="Filter circles">{fams.map(f => <button key={f} aria-pressed={fam === f} onClick={() => pick(f)}>{f}</button>)}<button className="aslist" aria-pressed={list} onClick={() => setList(!list)}>{list ? 'Show the ring' : 'Show as a list'}</button></div>
    {list ? <ul className="circlelist">{circles.filter(x => fam === 'All' || x.family === fam).map(x => <li key={x.id}><img src={media(`circles/${x.id}.webp`)} alt="" width="560" height="316" loading="lazy" decoding="async" /><div><h3>{x.name}</h3><p>{x.line} {x.more}</p><p><b>You get:</b> {x.get}</p><p className="meta">{x.rhythm}. {x.cost}.</p></div><Out className="btn light" href={x.apply}>{x.cta}</Out></li>)}</ul> : <>
      <div ref={wrap} className="ring" role="region" aria-label="Circles. Use the left and right arrow keys to turn the ring." tabIndex={0} onKeyDown={e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1) }} onDragStart={e => e.preventDefault()}>
        <div ref={drum} className="drum">{circles.map((x, k) => <figure key={x.id} data-k={k} className={`${k === i ? 'front' : ''} ${fam !== 'All' && x.family !== fam ? 'dim' : ''}`}><img src={media(`circles/${x.id}.webp`)} alt="" loading="lazy" decoding="async" draggable={false} /><video data-src={media(`circles/${x.id}.mp4`)} muted loop playsInline preload="none" /><figcaption>{x.name}</figcaption></figure>)}</div>
      </div>
      <div className="ringinfo">
        <button className="round" onClick={() => turn(-1)} aria-label="Previous circle"><span className="flip"><Arrow /></span></button>
        <div ref={info} aria-live="polite"><h3>{c.name}</h3><p className="big">{c.line}</p><p>{c.more}</p><p><b>You get:</b> {c.get}</p><p className="meta"><b>{c.rhythm}</b><b>{c.cost}</b></p><Out className="btn coral" href={c.apply}>{c.cta} <Arrow /></Out></div>
        <button className="round" onClick={() => turn(1)} aria-label="Next circle"><Arrow /></button>
      </div></>}
  </div>
}
