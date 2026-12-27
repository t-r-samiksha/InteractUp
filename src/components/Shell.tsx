import { useEffect, useRef, useState } from 'react'
import { Go, Out } from '../lib/router'
import { lenis } from '../lib/motion'
import { stamps, usePass } from '../lib/pass'
import { community, instagram, linkedin, media, phone, wa } from '../data/links'
import { Mark } from './Bits'

const menu = [['about', 'About'], ['events', 'Events'], ['practice', 'Practice'], ['circles', 'Circles'], ['colleges', 'Colleges'], ['companies', 'Companies']]
const inside: Record<string, string> = { speak: 'practice', floor: 'practice' }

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
    <nav id="menu" aria-label="Main">{menu.map(([p, n], i) => <Go key={p} to={p} aria-current={page === p ? 'page' : inside[page] === p ? 'true' : undefined} style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms' }} onClickCapture={() => setOpen(false)}>{n}</Go>)}<div className="navmore"><button className="btn dark" onClick={() => { setOpen(false); onMap() }}>Site map</button><Out className="btn lemon" href={community}>Join free</Out></div></nav>
    <button className="say" aria-label={`My progress: ${got.length} of ${stamps.length} stamps`} onClick={() => { setOpen(false); lenis?.start(); onPass() }}><span>My progress</span><i className="pips" aria-hidden="true">{stamps.map(s => <i key={s.id} className={got.includes(s.id) ? 'y' : ''} />)}</i></button>
    <Out className="btn coral joinbtn" href={community}>Join free</Out>
    <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /><i /></button>
  </header>
}

export function Footer({ onMap }: { onMap: () => void }) {
  return <footer className="foot">
    <div className="end">
      <div className="endlogo"><img src={media('logo.webp')} alt="InteractUp logo: a speaker's podium and two speech bubbles" width="240" height="200" loading="lazy" decoding="async" /><p>A registered national-level NGO helping young people speak, lead and grow.</p><Out className="btn coral" href={community}>Join free on WhatsApp</Out></div>
      <nav aria-label="Get to know us"><b>InteractUp</b><Go to="about">About</Go><Go to="events">Events</Go><Go to="circles">Circles</Go><Go to="about" at="volunteer">Volunteer</Go><Go to="about" at="faq">Common questions</Go></nav>
      <nav aria-label="More pages"><b>Use this site</b><Go to="practice">Practice</Go><Go to="practice" at="progress">My progress</Go><Go to="speak" at="ladder">Certificates</Go><button className="flink" onClick={onMap}>Site map</button><button className="flink" onClick={() => dispatchEvent(new Event('mika'))}>Ask Mika</button></nav>
      <nav aria-label="Contact"><b>Contact</b><Out href={wa('Hi InteractUp! I have a question.')}>WhatsApp {phone}</Out><Out href={linkedin}>LinkedIn</Out><Out href={instagram}>Instagram</Out><Go to="colleges" at="chapter">For colleges</Go><Go to="companies" at="brief">For companies</Go></nav>
    </div>
    <p className="fine">© 2026 InteractUp Community. A concept redesign made for the InteractUp Nexus National Hackathon, not the official site. Map outline: @svg-maps/india, CC BY 4.0.</p>
  </footer>
}
