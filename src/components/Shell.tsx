import { useEffect, useMemo, useRef, useState } from 'react'
import { Go, Out, useGo } from '../lib/router'
import { gsap, lenis } from '../lib/motion'
import { voice } from '../lib/voice'
import { community, instagram, linkedin, media, official, phone, wa } from '../data/links'
import { circles } from '../data/circles'
import { Arrow, Mark, MicIcon } from './Bits'

const menu = [['speak', 'Speak'], ['circles', 'Circles'], ['colleges', 'Colleges'], ['companies', 'Companies'], ['people', 'People']]

export function Header({ page, onSay }: { page: string; onSay: () => void }) {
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
    <nav id="menu" aria-label="Main">{menu.map(([p, n], i) => <Go key={p} to={p} aria-current={page === p ? 'page' : undefined} style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms' }} onClickCapture={() => setOpen(false)}>{n}</Go>)}</nav>
    <button className="say" aria-label="Say where to go" onClick={() => { setOpen(false); onSay() }}><MicIcon /><span>Say where to go</span></button>
    <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /><i /></button>
  </header>
}

type Hit = { t: string; d: string; page: string; at?: string; k: string }
const base: Hit[] = [
  { t: 'Try the 30-second booth', d: 'Speak on a surprise topic', page: 'speak', at: 'booth', k: 'speak talk practice booth mic record public speaking stage fear nervous anxiety confidence scared shy' },
  { t: 'Find my circle', d: 'Three questions, three matches', page: 'circles', at: 'match', k: 'match quiz circle friends lonely join community find where start student' },
  { t: 'Plan a campus immersion', d: 'Cost, days and activities for your cohort', page: 'colleges', at: 'planner', k: 'college university campus immersion delhi cost price budget faculty dean trip estimate plan professor' },
  { t: 'Start a college chapter', d: 'What your campus gets', page: 'colleges', at: 'chapter', k: 'chapter campus college partner launch benefits' },
  { t: 'Brief a live project', d: 'Audits, research, activation, contests', page: 'companies', at: 'brief', k: 'company brand business audit research stock mystery activation sponsor partner hire project corporate' },
  { t: 'See the impact', d: 'Numbers and milestones', page: 'companies', at: 'impact', k: 'impact numbers members results statistics proof metrics' },
  { t: 'Meet the core committee', d: 'The people who run InteractUp', page: 'people', at: 'team', k: 'team committee president people leaders who members nayna megha' },
  { t: 'Volunteer', d: 'Join the National Core Committee', page: 'people', at: 'volunteer', k: 'volunteer ngo help join committee benefits lor certificate' },
  { t: 'Browse past events', d: 'Talks, battles, workshops and reels', page: 'people', at: 'wall', k: 'gallery events photos past talks videos reels posters' },
  { t: 'Read the news', d: 'Latest announcements', page: 'people', at: 'news', k: 'news announcements update latest' },
  { t: 'Climb the streak ladder', d: 'Six levels, and losing never resets you', page: 'speak', at: 'ladder', k: 'streak ladder certificate gold silver bronze win arena verify' },
  { t: 'Write a LinkedIn post', d: 'Turn a win into a post', page: 'speak', at: 'post', k: 'linkedin post brand write share portfolio' },
]
const hits: Hit[] = [...base, ...circles.map(c => ({ t: c.name, d: c.line, page: 'circles', at: 'ring', k: `${c.name} ${c.line} ${c.more} ${c.family}`.toLowerCase() }))]
const common = new Set('i a an the to for of in on my me am is are we want need would like can you your with at it and go show take please how do does'.split(' '))
const find = (q: string) => {
  const ws = q.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !common.has(w))
  if (!ws.length) return base.slice(0, 5)
  return hits.map(h => { const hay = ` ${h.k} ${h.t.toLowerCase()} `; return { h, s: ws.reduce((n, w) => n + (hay.includes(` ${w}`) ? 3 : hay.includes(w.slice(0, 5)) ? 1.5 : 0), 0) } }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map(x => x.h)
}

/** Navigation by voice, or by typing. */
export function SayIt({ open, close }: { open: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), inp = useRef<HTMLInputElement>(null), rec = useRef<any>(null)
  const [q, setQ] = useState(''), [on, setOn] = useState(false), [note, setNote] = useState('')
  const go = useGo(), found = useMemo(() => find(q), [q])
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) { setQ(''); setNote(''); d.showModal(); lenis?.stop(); gsap.fromTo(d.querySelectorAll('[data-in]'), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, duration: 0.7, ease: 'expo.out' }); inp.current?.focus() }
    if (!open && d.open) { rec.current?.abort(); d.close(); lenis?.start() }
  }, [open])
  const listen = () => {
    if (on) { rec.current?.stop(); return }
    const r = new SR(); rec.current = r; r.lang = 'en-IN'; r.interimResults = true
    r.onresult = (e: any) => { const s = [...e.results].map((x: any) => x[0].transcript).join(' '); setQ(s); voice.poke(0.7) }
    r.onend = () => setOn(false); r.onerror = (e: any) => { setOn(false); setNote(e.error === 'no-speech' ? "I didn't catch that. Try again, or type it." : 'The microphone is not available here. Typing works just as well.') }
    try { r.start(); setOn(true); setNote('') } catch { setNote('Typing works just as well.') }
  }
  const pick = (h: Hit) => { close(); go(h.page, h.at) }
  return <dialog ref={ref} className="sayit" onClose={close} onClick={e => e.target === e.currentTarget && close()} aria-label="Say where to go">
    <div className="sayin">
      <button className="round x" onClick={close} aria-label="Close" data-in>×</button>
      <p data-in>Say it or type it. Try “I’m scared of speaking” or “bring this to my college”.</p>
      <form data-in onSubmit={e => { e.preventDefault(); found[0] && pick(found[0]) }}>
        <input id="say-q" ref={inp} value={q} onChange={e => setQ(e.target.value)} placeholder="I want to…" autoComplete="off" aria-label="Where do you want to go?" />
        {SR && <button type="button" className={`micbtn ${on ? 'on' : ''}`} onClick={listen} aria-label={on ? 'Stop listening' : 'Speak'}><MicIcon /></button>}
      </form>
      <p className="note" role="status">{on ? 'Listening…' : note}</p>
      <ul data-in>{found.map(h => <li key={h.t}><button onClick={() => pick(h)}><b>{h.t}</b><span>{h.d}</span><Arrow /></button></li>)}</ul>
      {!found.length && <p className="note">Nothing matches that yet. Try “friends”, “startup”, “immersion” or “audit”.</p>}
    </div>
  </dialog>
}

export function Footer() {
  return <footer className="foot">
    <div className="turn"><h2 data-say data-w="125">Your turn to speak.</h2>
      <div className="row"><Out className="btn dark" href={community}>Join on WhatsApp <Arrow /></Out><Go className="btn line" to="speak" at="booth">Warm up in the booth</Go></div></div>
    <div className="end">
      <div className="endlogo"><img src={media('logo.webp')} alt="InteractUp logo: a speaker's podium and two speech bubbles" width="240" height="200" loading="lazy" /><p>A registered national-level NGO helping young people speak, lead and grow.</p></div>
      <nav aria-label="Footer"><b>Explore</b>{menu.map(([p, n]) => <Go key={p} to={p}>{n}</Go>)}</nav>
      <nav aria-label="Members"><b>Members</b><Out href={`${official}/streak`}>Streak Arena and certificates</Out><Out href={official}>Team login</Out><Go to="people" at="volunteer">Volunteer</Go></nav>
      <nav aria-label="Contact"><b>Say hello</b><Out href={wa('Hi InteractUp! I have a question.')}>WhatsApp {phone}</Out><Out href={linkedin}>LinkedIn</Out><Out href={instagram}>Instagram</Out></nav>
    </div>
    <p className="fine">© 2026 InteractUp Community. A concept redesign made for the InteractUp Nexus National Hackathon. The official site is <Out href={official}>interactup.in</Out>. Map outline: @svg-maps/india, CC BY 4.0.</p>
  </footer>
}
