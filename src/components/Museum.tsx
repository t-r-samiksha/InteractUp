import { useEffect, useRef, useState } from 'react'
import type MuseumScene from '../stage/Museum'
import { doors, halls, LONG, pieces } from '../data/museum'
import { shots, type Shot } from '../data/people'
import { media, volunteer } from '../data/links'
import { calm, gsap, lenis } from '../lib/motion'
import { Out } from '../lib/router'
import { stamp } from '../lib/pass'
import { useScene } from '../lib/scene'
import { saver } from '../lib/device'
import { Arrow, Still } from './Bits'

/** Past events as a museum you walk through. The same pieces are also there as a plain list. */
export function Museum() {
  const [list, setList] = useState(() => calm || saver()), [open, setOpen] = useState<Shot | null>(null), dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (open) { dlg.current!.showModal(); lenis?.stop(); stamp('wall') } else { dlg.current!.close(); lenis?.start() } }, [open])
  const step = (d: number) => open && setOpen(shots[(shots.indexOf(open) + d + shots.length) % shots.length])
  return <section className={`museum ${list ? 'flat' : ''}`} id="wall" aria-label="The museum of past nights">
    {list ? <Flat open={setOpen} walk={() => setList(false)} /> : <Walk open={setOpen} flat={() => setList(true)} />}
    <dialog ref={dlg} className="lightbox" onClose={() => setOpen(null)} onClick={e => e.target === e.currentTarget && setOpen(null)} onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }} aria-label={open?.t}>{open && <div><div className="lightimg">{open.video ? <video key={open.f} src={media(`gallery/${open.f}.mp4`)} poster={media(`gallery/${open.f}.jpg`)} controls autoPlay playsInline /> : <img src={media(`gallery/${open.f}.webp`)} alt={open.t} />}</div><div className="lighttext"><h3>{open.t}</h3><p>{open.d}</p><div className="row"><button className="round" onClick={() => step(-1)} aria-label="Previous"><span className="flip"><Arrow /></span></button><button className="round" onClick={() => step(1)} aria-label="Next"><Arrow /></button><button className="btn light" onClick={() => setOpen(null)}>Close</button></div></div></div>}</dialog></section>
}
function Flat({ open, walk }: { open: (s: Shot) => void; walk: () => void }) {
  return <div className="flatin"><div className="headrow"><h2 className="h2">Past nights, as a list</h2><button className="btn line" onClick={walk}>Walk the museum</button></div>
    <div className="wall">{shots.map(s => <button key={s.f} onClick={() => open(s)}><img src={media(`gallery/${s.f}.${s.video ? 'jpg' : 'webp'}`)} alt="" loading="lazy" decoding="async" />{s.video && <i className="play" aria-hidden="true" />}<span>{s.t}</span></button>)}</div></div>
}
function Walk({ open, flat }: { open: (s: Shot) => void; flat: () => void }) {
  const root = useRef<HTMLDivElement>(null), title = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null), end = useRef<HTMLDivElement>(null), [k, setK] = useState(-1), [hall, setHall] = useState(-1), at = useRef(-1), cap = useRef<HTMLDivElement>(null)
  const [cv, scene, ok, load] = useScene<MuseumScene>(() => import('../stage/Museum'), s => { s.onNear = setK })
  // somebody who asked to walk has agreed to the download
  useEffect(() => { if (ok === 'idle') load() }, [])
  useEffect(() => { if (ok === 'off') flat() }, [ok])
  useEffect(() => {
    let seen = false; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); io.observe(root.current!)
    const tick = () => {
      const el = root.current; if (!el || !seen) return; const b = el.getBoundingClientRect(); if (b.top > innerHeight || b.bottom < 0) return
      const p = Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))), s = p * LONG; if (scene.current) scene.current.goal = p
      const t = Math.min(1, Math.max(0, p / 0.035)); title.current!.style.opacity = String(1 - t); title.current!.style.transform = `scale(${1 + t * 0.5})`; title.current!.style.visibility = t > 0.98 ? 'hidden' : 'visible'
      const e = Math.min(1, Math.max(0, (p - 0.95) / 0.035)); end.current!.style.opacity = String(e); end.current!.style.visibility = e < 0.02 ? 'hidden' : 'visible'
      bar.current!.style.transform = `scaleX(${p})`; let h = -1; doors.forEach((d, i) => { if (s > d - 1.5) h = i }); if (h !== at.current) { at.current = h; setHall(h) }
    }
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); io.disconnect() }
  }, [])
  useEffect(() => { if (k >= 0 && cap.current) gsap.fromTo(cap.current, { y: 26, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: 'expo.out', overwrite: true }) }, [k])
  /** Walks to a spot along the corridor. */
  const go = (s: number) => { const el = root.current!, y = el.getBoundingClientRect().top + scrollY + (Math.min(LONG, Math.max(0, s)) / LONG) * (el.offsetHeight - innerHeight) + 1, d = Math.abs(y - scrollY); lenis ? lenis.scrollTo(y, { duration: Math.min(3.6, 0.9 + d / 1700) }) : scrollTo(0, y) }
  const next = (d: number) => { const i = k < 0 ? (d > 0 ? pieces.findIndex(p => p.s > (scene.current?.goal ?? 0) * LONG + 1.7) : -1) : k + d; go(i < 0 ? (d > 0 ? LONG : 0) : i >= pieces.length ? LONG : pieces[i].s - 1.75) }
  const drag = useRef({ on: false, x: 0, far: 0 }), p = k >= 0 ? pieces[k] : null
  return <div className="walk" ref={root}><div className="walkpin" tabIndex={0} role="region" aria-label="Museum. Scroll to walk, or use the left and right arrow keys to go from piece to piece." onKeyDown={e => { if (e.target !== e.currentTarget) return; if (e.key === 'ArrowRight') { e.preventDefault(); next(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); next(-1) } if (e.key === 'Enter' && p) open(p.shot) }}>
    <Still of="museum" gone={ok === 'on'} /><canvas ref={cv} className={ok === 'on' ? 'in' : ''} aria-hidden="true" onPointerDown={e => { drag.current = { on: true, x: e.clientX, far: 0 }; if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={e => { const d = drag.current; if (!d.on) return; const dx = e.clientX - d.x; d.x = e.clientX; d.far += Math.abs(dx); scene.current?.turn(dx * 0.0042) }} onPointerUp={() => (drag.current.on = false)} onPointerCancel={() => (drag.current.on = false)}
      onClick={e => { if (drag.current.far > 7) return; const b = e.currentTarget.getBoundingClientRect(), i = scene.current?.pick(e.clientX - b.left, e.clientY - b.top) ?? -1; if (i >= 0) { if (i === k) open(pieces[i].shot); else go(pieces[i].s - 1.75) } }} />
    <div className="walktitle" ref={title}><h2>The museum of past nights</h2><p>Scroll to walk. Drag to look around.</p></div>
    <nav className="walkhalls chips" aria-label="Museum rooms">{halls.map((h, i) => <button key={h.c} aria-pressed={hall === i} onClick={() => go(doors[i] + 0.6)}>{h.t}</button>)}<button className="aslist" onClick={flat}>Show as a list</button></nav>
    {p && <div className="walkcap" ref={cap}><div><h3>{p.shot.t}</h3><p>{p.shot.d}</p></div><button className="btn lemon" onClick={() => open(p.shot)}>{p.shot.video ? 'Watch with sound' : 'Look closer'}</button></div>}
    <div className="walkend" ref={end}><h3>This frame is still empty.</h3><Out className="btn dark" href={volunteer}>Help make the next night <Arrow /></Out></div>
    <div className="walkbar" aria-hidden="true"><i ref={bar} /></div>
  </div></div>
}
