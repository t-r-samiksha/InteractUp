import { useEffect, useRef, useState } from 'react'
import type TheatreScene from '../stage/Theatre'
import { map } from '../data/rooms'
import { calm, gsap, lenis } from '../lib/motion'
import { useGo } from '../lib/router'
import { useScene } from '../lib/scene'
import { Arrow } from './Bits'

/** The site as a building. Point at a room to light it, press it to go in. */
export function Theatre({ done }: { done?: () => void }) {
  const go = useGo(), [i, setI] = useState(2), rooms = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), busy = useRef(false)
  const [cv, scene, ok] = useScene<TheatreScene>(() => import('../stage/Theatre'), s => { s.on_ = now.current; s.onPlace = rs => { const d = rooms.current; if (!d) return; rs.forEach((r, k) => { const b = d.children[k] as HTMLElement; b.style.transform = `translate(${r.x}px,${r.y}px)`; b.style.width = `${r.w}px`; b.style.height = `${r.h}px` }); d.classList.add('in') } }), now = useRef(i)
  now.current = i
  const light = (k: number) => { if (busy.current) return; setI(k); if (scene.current) scene.current.on_ = k }
  useEffect(() => { if (!calm && card.current) gsap.fromTo(card.current.children, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.04, ease: 'expo.out', overwrite: true }) }, [i])
  const enter = (k: number) => { if (busy.current) return; light(k); const m = map[k], leave = () => { busy.current = false; done?.(); go(m.to, m.at) }; if (scene.current && !calm) { busy.current = true; scene.current.into = k; setTimeout(leave, 620); setTimeout(() => { if (scene.current) scene.current.into = -1 }, 2200) } else leave() }
  const m = map[i]
  return <div className="theatre">
    <div className="thstage"><canvas ref={cv} className={ok === 'on' ? 'in' : ''} aria-hidden="true" />
      <div ref={rooms} className={`throoms ${ok === 'on' ? '' : 'plain'}`}>{map.map((r, k) => <button key={r.id} className={k === i ? 'on' : ''} onPointerEnter={e => e.pointerType === 'mouse' && light(k)} onFocus={() => light(k)} onPointerDown={e => { (e.currentTarget as HTMLElement).dataset.was = String(now.current === k) }} onClick={e => { const t = (e.nativeEvent as PointerEvent).pointerType === 'touch'; if (t && e.currentTarget.dataset.was !== 'true') { light(k); return } enter(k) }} aria-label={`${r.name}, for ${r.who.toLowerCase()}`}><span>{r.name}</span></button>)}</div></div>
    <div className="thcard" ref={card}><h3>{m.who}</h3><p>{m.d}</p><button className="btn dark" onClick={() => enter(i)}>{m.c} <Arrow /></button></div>
    <p className="thmore">There is a crowd out front too. <button className="link" onClick={() => { done?.(); go('floor') }}>Join them on the Open Floor</button></p>
  </div>
}
export function MapDialog({ open, close }: { open: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (open && !d.open) { d.showModal(); lenis?.stop() } if (!open && d.open) { d.close(); lenis?.start() } }, [open])
  return <dialog ref={ref} className="mapdlg" onClose={close} aria-label="Theatre map">{open && <div className="mapin" data-lenis-prevent><div className="maptop"><h2>Where to?</h2><button className="btn dark" onClick={close}>Close the map</button></div><Theatre done={close} /></div>}</dialog>
}
