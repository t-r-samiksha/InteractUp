import { useEffect, useRef, useState } from 'react'
import { Go, Out } from '../lib/router'
import { lenis } from '../lib/motion'
import { stamps, usePass } from '../lib/pass'
import { instagram, linkedin, media, official, phone, wa } from '../data/links'
import { Mark } from './Bits'
import { Pass } from './Next'

const menu = [['speak', 'Speak'], ['floor', 'Open Floor'], ['circles', 'Circles'], ['colleges', 'Colleges'], ['companies', 'Companies'], ['people', 'People']]

export function Header({ page, onPass, onMap }: { page: string; onPass: () => void; onMap: () => void }) {
  const got = usePass()
  const [open, setOpen] = useState(false), ref = useRef<HTMLElement>(null)
  useEffect(() => setOpen(false), [page])
  useEffect(() => { open ? lenis?.stop() : lenis?.start(); document.body.classList.toggle('lock', open) }, [open])
  useEffect(() => {
    let last = scrollY
    const f = () => { const y = scrollY; ref.current?.classList.toggle('up', y > last && y > 300); last = y }
    addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [])
  return <header ref={ref} className={`hdr p-${page} ${open ? 'open' : ''}`}>
    <Go to="home" className="brand" aria-label="InteractUp home"><Mark /><b>InteractUp</b></Go>
    <nav id="menu" aria-label="Main"><button className="mapbtn" onClick={() => { setOpen(false); onMap() }}>Map</button>{menu.map(([p, n], i) => <Go key={p} to={p} aria-current={page === p ? 'page' : undefined} style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms' }} onClickCapture={() => setOpen(false)}>{n}</Go>)}</nav>
    <button className="say" aria-label={`Your night: ${got.length} of ${stamps.length} stamps`} onClick={() => { setOpen(false); lenis?.start(); onPass() }}><span>Your night</span><i className="pips" aria-hidden="true">{stamps.map(s => <i key={s.id} className={got.includes(s.id) ? 'y' : ''} />)}</i></button>
    <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /><i /></button>
  </header>
}

export function Footer() {
  return <footer className="foot">
    <Pass />
    <div className="end">
      <div className="endlogo"><img src={media('logo.webp')} alt="InteractUp logo: a speaker's podium and two speech bubbles" width="240" height="200" loading="lazy" decoding="async" /><p>A registered national-level NGO helping young people speak, lead and grow.</p></div>
      <nav aria-label="Footer"><b>Explore</b>{menu.map(([p, n]) => <Go key={p} to={p}>{n}</Go>)}</nav>
      <nav aria-label="Members"><b>Members</b><Out href={`${official}/streak`}>Streak Arena and certificates</Out><Out href={official}>Team login</Out><Go to="people" at="volunteer">Volunteer</Go><button className="flink" onClick={() => dispatchEvent(new Event('mika'))}>Talk to Mika</button></nav>
      <nav aria-label="Contact"><b>Say hello</b><Out href={wa('Hi InteractUp! I have a question.')}>WhatsApp {phone}</Out><Out href={linkedin}>LinkedIn</Out><Out href={instagram}>Instagram</Out></nav>
    </div>
    <p className="fine">© 2026 InteractUp Community. A concept redesign made for the InteractUp Nexus National Hackathon. The official site is <Out href={official}>interactup.in</Out>. Map outline: @svg-maps/india, CC BY 4.0.</p>
  </footer>
}
