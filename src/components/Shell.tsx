import { useEffect, useRef, useState } from 'react'
import { Go, Out } from '../lib/router'
import { lenis } from '../lib/motion'
import { stamps, usePass } from '../lib/pass'
import { instagram, linkedin, media, phone, wa } from '../data/links'
import { Mark } from './Bits'
import { Pass } from './Next'

const menu: [string, string, string?][] = [['speak', 'Speak'], ['floor', 'Open Floor'], ['circles', 'Circles'], ['colleges', 'Colleges'], ['companies', 'Companies'], ['home', 'Events', 'events'], ['about', 'About']]
/** Every feature by its plain name, grouped by who needs it. */
const foot: [string, [string, string, string?][]][] = [
  ['For students', [['speak', 'Practise speaking', 'booth'], ['floor', 'Practise with AI people'], ['circles', 'Find a circle', 'match'], ['circles', 'See all 13 circles', 'ring'], ['home', 'Upcoming events', 'events'], ['speak', 'Certificates and levels', 'ladder'], ['speak', 'Streak Arena', 'arena'], ['speak', 'LinkedIn post builder', 'post'], ['circles', 'Startup help', 'startup']]],
  ['Colleges and partners', [['colleges', 'Open a college chapter', 'chapter'], ['colleges', 'New Delhi study trip', 'planner'], ['companies', 'Partner with us', 'partner'], ['companies', 'Give a student team a project', 'brief'], ['companies', 'Offer a speaker', 'speakers']]],
  ['About InteractUp', [['about', 'Who we are', 'who'], ['about', 'Impact numbers', 'numbers'], ['about', 'The team', 'team'], ['about', 'Museum of past nights', 'wall'], ['about', 'Volunteer', 'volunteer'], ['about', 'Internship', 'intern'], ['about', 'Past news', 'news'], ['home', 'Common questions and costs', 'faq']]],
]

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
    <nav id="menu" aria-label="Main"><button className="mapbtn" onClick={() => { setOpen(false); onMap() }}>Map</button>{menu.map(([p, n, at], i) => <Go key={n} to={p} at={at} aria-current={page === p && !at ? 'page' : undefined} style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms' }} onClickCapture={() => setOpen(false)}>{n}</Go>)}<Go className="joinbtn" to="home" at="join" onClickCapture={() => setOpen(false)}>Join free</Go></nav>
    <button className="say" aria-label={`My stamps: ${got.length} of ${stamps.length}`} onClick={() => { setOpen(false); lenis?.start(); onPass() }}><span className="word">Stamps</span> {got.length}/{stamps.length}</button>
    <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /><i /></button>
  </header>
}

export function Footer() {
  return <footer className="foot">
    <Pass />
    <div className="end">
      <div className="endlogo"><img src={media('logo.webp')} alt="InteractUp logo: a speaker's podium and two speech bubbles" width="240" height="200" loading="lazy" decoding="async" /><p>A registered national-level NGO helping young people speak, lead and grow.</p></div>
      {foot.map(([t, l]) => <nav key={t} aria-label={t}><b>{t}</b>{l.map(([p, n, at]) => <Go key={n} to={p} at={at}>{n}</Go>)}</nav>)}
      <nav aria-label="Contact"><b>Contact</b><Go to="home" at="join">How to join free</Go><Out href={wa('Hi InteractUp! I have a question.')}>Message {phone}</Out><Out href={linkedin}>LinkedIn</Out><Out href={instagram}>Instagram</Out><button className="flink" onClick={() => dispatchEvent(new Event('mika'))}>Ask Mika, the site guide</button></nav>
    </div>
    <details className="privacy"><summary>Your privacy on this site<i /></summary><p>This site does not record your voice and has no tracking. The sound meter runs on your own device. Turning speech into text is done by your browser, which may use its own online service to do it.</p><p>What you say to Mika and on the Open Floor is sent as text to an AI service, Groq, to get a reply. This site does not save it, but please keep private details out of it.</p><p>The forms here do not store anything. They open WhatsApp with your message ready, and you decide whether to send it. Your stamps are kept only on this device.</p></details>
    <p className="fine">© 2026 InteractUp Community. A concept redesign made for the InteractUp Nexus National Hackathon, not the official site. Map outline: @svg-maps/india, CC BY 4.0.</p>
  </footer>
}
