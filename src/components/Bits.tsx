import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { voice } from '../lib/voice'
import { calm, gsap, reveal } from '../lib/motion'
import { media } from '../data/links'

export const Mark = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true" className="mark"><path d="M8 29C8 16 18 8 32 8s24 8 24 21-10 21-24 21c-4 0-7-.6-10-1.700L10 55l3-10c-3.200-4-5-9-5-16z" fill="currentColor" /><g className="mark-dots"><circle cx="21" cy="29" r="4" /><circle cx="32" cy="29" r="4" /><circle cx="43" cy="29" r="4" /></g></svg>
)
export const Arrow = () => <svg viewBox="0 0 24 24" className="arr" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const MicIcon = () => <svg viewBox="0 0 24 24" className="ico" aria-hidden="true"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500" fill="currentColor" /><path d="M5 11.500a7 7 0 0014 0M12 18.500V22" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" /></svg>

/** Runs the scroll reveals for everything inside it. */
export function Page({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => reveal(ref.current!), [])
  return <main id="main" ref={ref} className={className} aria-label={label} tabIndex={-1}>{children}</main>
}

/** Each letter swells with the voice: loud ones get wider and heavier. Letters near the pointer swell too. */
export function LoudText({ lines, className }: { lines: string[]; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (calm) return
    const el = ref.current!, ls = [...el.querySelectorAll<HTMLElement>('i')], cur = ls.map(() => 0), was = ls.map(() => ''), touch = matchMedia('(hover: none)').matches
    let box: { x: number; y: number }[] = [], px = -9999, py = -9999, t = 0, seen = true, acc = 0
    const measure = () => { box = ls.map(l => { const r = l.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 + scrollY } }) }
    measure()
    const mv = (e: PointerEvent) => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY + scrollY } }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); io.observe(el)
    const tick = (_: number, d: number) => {
      // reshaping letters makes the browser lay the page out again. On touch screens it runs only for a live voice, and CSS does the breathing.
      acc += d; if (!seen || acc < 30 || (touch && !voice.live && cur.every(c => c < 0.01))) return
      t += acc / 1000; const k = 1 - Math.pow(0.84, acc / 16.7); acc = 0
      ls.forEach((l, i) => {
        const near = Math.max(0, 1 - Math.hypot(box[i].x - px, box[i].y - py) / 230)
        const said = voice.live ? voice.hist[Math.min(60, i * 3)] * 1.25 : 0
        const breath = touch ? 0 : 0.16 * Math.max(0, Math.sin(t * 1.5 - i * 0.42))
        const v = Math.min(1, Math.max(near * 0.95, said, breath))
        cur[i] += (v - cur[i]) * k
        const f = `"wdth" ${(76 + cur[i] * 49).toFixed(1)}, "wght" ${(430 + cur[i] * 470).toFixed(0)}`; if (f !== was[i]) l.style.fontVariationSettings = was[i] = f
      })
    }
    gsap.ticker.add(tick); addEventListener('pointermove', mv, { passive: true }); addEventListener('resize', measure)
    return () => { gsap.ticker.remove(tick); removeEventListener('pointermove', mv); removeEventListener('resize', measure); io.disconnect() }
  }, [])
  let n = 0
  return <h1 ref={ref} className={className} aria-label={lines.join(' ')}>{lines.map(l => <span key={l} aria-hidden="true">{[...l].map(c => <i key={n} style={{ '--i': n++ } as CSSProperties}>{c === ' ' ? '\u00a0' : c}</i>)}</span>)}</h1>
}

/** A field of sound lines that answers the pointer and the mic. Drawn on a plain 2D canvas, so inner pages stay light. */
export function VoiceLines({ color = '#2b0616', count = 15, tall = 0.5, className = '' }: { color?: string; count?: number; tall?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!; let W = 0, H = 0, t = 0, seen = true, mx = 0.68
    const size = () => { const d = Math.min(2, devicePixelRatio); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); draw(0, 0) }
    const draw = (_: number, d: number) => {
      if (!seen) return
      t += d / 1000; g.clearRect(0, 0, W, H); g.strokeStyle = color; g.lineWidth = 2; g.lineJoin = 'round'
      const step = W < 700 ? 9 : 11
      for (let k = 0; k < count; k++) {
        const f = k / (count - 1), y = H * (0.5 + (f - 0.5) * 0.9); g.globalAlpha = 0.25 + 0.75 * f; g.beginPath()
        for (let x = -step; x <= W + step; x += step) {
          const u = x / W, dist = Math.abs(u - mx), env = Math.exp(-dist * dist * 14)
          const h = voice.hist[Math.min(63, Math.floor(dist * 70 + k * 0.8))]
          const a = (0.13 + h * 1.15) * env * H * tall
          const yy = y - Math.abs(Math.sin(u * 21 + k * 0.55 + t * 1.1) * Math.cos(u * 9 - t * 0.7 + k * 0.3)) * a
          x < 0 ? g.moveTo(x, yy) : g.lineTo(x, yy)
        }
        g.stroke()
      }
    }
    const mv = (e: PointerEvent) => { if (e.pointerType === 'mouse') gsap.to(o, { v: e.clientX / innerWidth, duration: 1.2, ease: 'power3.out', onUpdate: () => { mx = o.v } }) }
    const o = { v: mx }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); io.observe(c)
    const ro = new ResizeObserver(size); ro.observe(c); size()
    if (!calm) { gsap.ticker.add(draw); addEventListener('pointermove', mv, { passive: true }) }
    return () => { gsap.ticker.remove(draw); removeEventListener('pointermove', mv); ro.disconnect(); io.disconnect() }
  }, [color, count, tall])
  return <canvas ref={ref} className={`vlines ${className}`} aria-hidden="true" />
}

/** A horizontal strip you can drag, swipe, scroll or arrow through. */
export function Drag({ children, className = '', label }: { children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!; let down = false, sx = 0, sl = 0, v = 0, last = 0, moved = false
    const dn = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = last = e.clientX; sl = el.scrollLeft; v = 0; gsap.killTweensOf(el); el.classList.add('grab') }
    const mv = (e: PointerEvent) => { if (!down) return; if (Math.abs(e.clientX - sx) > 5) moved = true; el.scrollLeft = sl - (e.clientX - sx); v = v * 0.6 + (e.clientX - last) * 0.4; last = e.clientX }
    const up = () => { if (!down) return; down = false; el.classList.remove('grab'); gsap.to(el, { scrollLeft: el.scrollLeft - v * 18, duration: 1.1, ease: 'expo.out' }) }
    const ck = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }
    el.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); el.addEventListener('click', ck, true)
    return () => { el.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); el.removeEventListener('click', ck, true) }
  }, [])
  const by = (d: number) => gsap.to(ref.current, { scrollLeft: ref.current!.scrollLeft + d * Math.min(720, innerWidth * 0.8), duration: 0.9, ease: 'expo.out' })
  return <div className="dragwrap"><div ref={ref} className={`drag ${className}`} role="region" aria-label={label} tabIndex={0} onDragStart={e => e.preventDefault()}>{children}</div>
    <div className="dragbtns"><button className="round" aria-label="Previous" onClick={() => by(-1)}><span className="flip"><Arrow /></span></button><button className="round" aria-label="Next" onClick={() => by(1)}><Arrow /></button></div></div>
}

/** A small picture of a 3D scene. It shows at once and fades when the real scene is ready, or stays if 3D is not wanted. */
export const Still = ({ of, gone, first }: { of: string; gone?: boolean; first?: boolean }) => <picture className={`shot3d ${gone ? 'gone' : ''}`} aria-hidden="true"><source media="(max-aspect-ratio: 1/1)" srcSet={media(`still/${of}-tall.webp`)} /><img src={media(`still/${of}-wide.webp`)} alt="" decoding="async" loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : 'auto'} /></picture>
/** On a slow connection the visitor decides when to spend data on 3D. */
export const Show3D = ({ st, load }: { st: string; load: () => void }) => st === 'idle' ? <button className="show3d" onClick={load}>Show in 3D</button> : null
