import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { map } from '../data/rooms'
import { calm, gsap, lenis } from '../lib/motion'
import { useGo } from '../lib/router'
import { Arrow } from './Bits'
import { BOX, TheatreArt } from './TheatreArt'

const pc = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`
/** The site as a building. Point at a room to light it, press it to go in. A drawing, so it is there at once. */
export function Theatre({ done }: { done?: () => void }) {
  const go = useGo(), [i, setI] = useState(2), [into, setInto] = useState(-1), card = useRef<HTMLDivElement>(null), busy = useRef(false), now = useRef(i)
  now.current = i
  const light = (k: number) => { if (!busy.current) setI(k) }
  useEffect(() => { if (!calm && card.current) gsap.fromTo(card.current.children, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.04, ease: 'expo.out', overwrite: true }) }, [i])
  const enter = (k: number) => { if (busy.current) return; light(k); const m = map[k], leave = () => { busy.current = false; done?.(); go(m.to, m.at) }; if (calm) return leave(); busy.current = true; setInto(k); setTimeout(leave, 520); setTimeout(() => setInto(-1), 2200) }
  const m = map[i], z = map[Math.max(0, into)]
  return <div className="theatre">
    <div className="thstage"><div className={`thbox ${into >= 0 ? 'into' : ''}`} style={{ transformOrigin: `${pc((z.x + z.w / 2) * 100 - BOX.x, BOX.w)} ${pc(-(z.y + z.h / 2) * 100 - BOX.y, BOX.h)}` }}><TheatreArt on={i} />
      <div className="throoms">{map.map((r, k) => <button key={r.id} className={k === i ? 'on' : ''} style={{ left: pc(r.x * 100 - BOX.x, BOX.w), top: pc(-(r.y + r.h) * 100 - BOX.y, BOX.h), width: pc(r.w * 100, BOX.w), height: pc(r.h * 100, BOX.h) } as CSSProperties} onPointerEnter={e => e.pointerType === 'mouse' && light(k)} onFocus={() => light(k)} onPointerDown={e => { (e.currentTarget as HTMLElement).dataset.was = String(now.current === k) }} onClick={e => { const t = (e.nativeEvent as PointerEvent).pointerType === 'touch'; if (t && e.currentTarget.dataset.was !== 'true') { light(k); return } enter(k) }} aria-label={`${r.name}, for ${r.who.toLowerCase()}`}><span>{r.name}</span></button>)}</div></div></div>
    <div className="thcard" ref={card}><h3>{m.who}</h3><p>{m.d}</p><button className="btn dark" onClick={() => enter(i)}>{m.c} <Arrow /></button></div>
    <p className="thmore">There is a crowd out front too. <button className="link" onClick={() => { done?.(); go('floor') }}>Join them on the Open Floor</button></p>
  </div>
}
export function MapDialog({ open, close }: { open: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (open && !d.open) { d.showModal(); lenis?.stop() } if (!open && d.open) { d.close(); lenis?.start() } }, [open])
  return <dialog ref={ref} className="mapdlg" onClose={close} aria-label="Theatre map">{open && <div className="mapin" data-lenis-prevent><div className="maptop"><h2>Where to?</h2><button className="btn dark" onClick={close}>Close the map</button></div><Theatre done={close} /></div>}</dialog>
}
