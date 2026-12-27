import { useEffect, useRef, useState } from 'react'
import { Go, Out } from '../lib/router'
import { calm, gsap } from '../lib/motion'
import { quiet, saver, weak } from '../lib/device'
import { voice } from '../lib/voice'
import { Arrow, LoudText, MicIcon, Page, Show3D, Still } from '../components/Bits'
import { Theatre } from '../components/Theatre'
import { Ums } from '../components/Ums'
import { events } from '../data/circles'
import { offers } from '../data/offers'
import { community, membership } from '../data/links'
import { faq, quotes } from '../data/people'

function Story() {
  const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), map = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false), [msg, setMsg] = useState(''), [td, setTd] = useState<'idle' | 'wait' | 'on' | 'off'>(() => (saver() ? 'idle' : 'wait')), begin = useRef(() => {}), pic = useRef<HTMLDivElement>(null)
  useEffect(() => voice.sub(() => setLive(voice.live)), [])
  useEffect(() => {
    let stage: import('../stage/Stage').Stage | undefined, made: import('../stage/Stage').Stage | undefined, dead = false, seen = true, acc = 0
    const el = root.current!, acts = [...el.querySelectorAll<HTMLElement>('.act')], ins = acts.map(a => a.firstElementChild as HTMLElement)
    const mp = map.current!, canvas = cv.current!, tags = [...mp.children] as HTMLElement[]
    let tops: number[] = [], hs: number[] = []
    const measure = () => { const b = el.getBoundingClientRect().top + scrollY; tops = acts.map(a => a.offsetTop + b); hs = acts.map(a => a.offsetHeight) }
    measure(); const ro = new ResizeObserver(measure); ro.observe(el)
    let asked = false
    begin.current = () => { if (asked || dead) return; asked = true; setTd('wait'); import('../stage/Stage').then(async m => { await quiet(); if (dead) return; try { const st = new m.Stage(canvas); made = st; await st.prepare(); if (dead) return; stage = st; stage.on = seen; canvas.classList.add('in'); setTd('on') } catch { canvas.style.display = 'none'; setTd('off') } }).catch(() => setTd('off')) }
    if (!saver()) begin.current()
    const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
    const tick = (_: number, d: number) => {
      const y = scrollY, H = innerHeight; if (!seen) return
      let p = 0
      acts.forEach((_a, i) => {
        const f = (y - tops[i]) / (hs[i] - H * 0.0)
        if (i < acts.length - 1) p += ss(0.42, 0.98, f)
        const room = (hs[i] - H) / hs[i], inn = i ? ss(-0.42, -0.02, f) : 1, out = i < acts.length - 1 ? 1 - ss(room + 0.05, room + 0.36, f) : 1
        const o = Math.min(inn, out); ins[i].style.opacity = o.toFixed(3); ins[i].style.transform = calm ? '' : `translate3d(0,${((1 - inn) * 70 - (1 - out) * 70).toFixed(1)}px,0)`; ins[i].style.visibility = o < 0.02 ? 'hidden' : 'visible'
      })
      if (!stage) { const [a, b] = pic.current!.children as unknown as HTMLElement[]; a.style.opacity = String(1 - ss(0, 0.9, p) * 0.72 - ss(3.2, 3.8, p) * 0.28); b.style.opacity = String(ss(3.3, 3.9, p)); return }
      stage.target = p; acc += d; if (!weak() || acc >= 30) { stage.frame(Math.min(0.07, acc / 1000)); acc = 0 }
      const mo = ss(3.7, 4, p); mp.style.opacity = String(mo)
      if (mo > 0) stage.cities().forEach((c, i) => { tags[i].style.transform = `translate3d(${c.x}px,${c.y}px,0)` })
    }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (stage) stage.on = seen }); io.observe(el)
    gsap.ticker.add(tick)
    return () => { dead = true; gsap.ticker.remove(tick); io.disconnect(); ro.disconnect(); made?.dispose(); if (voice.live) voice.stop() }
  }, [])
  const speak = async () => { if (voice.live) { voice.stop(); setMsg(''); return } setMsg((await voice.start()) ? 'Listening. Say anything and watch the floor.' : 'No microphone here, so move your pointer or finger. That counts as noise too.') }
  return <div className="story" ref={root}>
    <div className="stagebox"><div ref={pic} className={`pics ${td === 'on' ? 'gone' : ''}`}><Still of="home0" first /><Still of="home4" /></div><canvas ref={cv} className="stage" aria-hidden="true" />
      <div ref={map} className="cities" aria-hidden="true">{['Delhi NCR', 'Mumbai', 'Pune', 'Bengaluru', 'Kolkata'].map(c => <span key={c} className={c === 'Mumbai' || c === 'Pune' ? 'lft' : ''}><em>{c}</em></span>)}</div></div>
    <section className="act a0"><div className="in">
      <LoudText className="loud" lines={['Find your', 'voice.']} />
      <div className="herofoot"><p>InteractUp is a free public speaking and leadership community for students and professionals, run by a registered national NGO.</p>
        <div className="row"><Go className="btn coral" to="speak" at="booth"><MicIcon />Practise speaking now</Go><Go className="btn lemon" to="home" at="offers">See everything we do</Go><button className={`btn line mic ${live ? 'on' : ''}`} onClick={speak}>{live ? 'Stop listening' : 'Move the stage with my voice'}</button><Show3D st={td} load={() => begin.current()} /></div>
        <p className="note" role="status">{msg}</p></div>
    </div></section>
    <section className="act a1"><div className="in full"><Ums /></div></section>
    <section className="act a2"><div className="in mid"><h2 className="h2">Thirty seconds is enough to begin.</h2><div className="stepup"><p>One surprise topic. A room that listens back.</p><Go className="btn coral" to="speak" at="booth">Take the stage <Arrow /></Go></div></div></section>
    <section className="act a3"><div className="in side"><h2 className="h2">Then strangers become your people.</h2><p>Connect Circles hold about 7 to 12 peers. Fluency batches stop at 4. Small enough that somebody notices when you go quiet.</p><Go className="btn lemon" to="circles" at="match">Find your circle <Arrow /></Go></div></section>
    <section className="act a4"><div className="in side"><h2 className="h2">And the room becomes a country.</h2>
      <dl className="nums"><div><dt>6,000+</dt><dd>members</dd></div><div><dt>45+</dt><dd>campuses</dd></div><div><dt>120+</dt><dd>national showcases</dd></div></dl>
      <p>Live projects have run in these cities and in smaller ones too. Monthly international meets take it further.</p></div></section>
  </div>
}

function Doors() {
  return <section className="band pink over" id="doors"><div className="headrow"><h2 className="h2" data-say>Choose where to go</h2><p>Each room in this building is one page of the site. Tap a room to open it.</p></div><Theatre /></section>
}

function Offers() {
  return <section className="band lemonbg" id="offers"><div className="headrow"><h2 className="h2" data-say>Everything InteractUp does</h2><p>Everything in one list. Tap a line to go straight to it.</p></div>
    <ul className="offers">{offers.map(o => <li key={o.t}><Go to={o.to} at={o.at}><b>{o.t}</b><span>{o.d}</span><Arrow /></Go></li>)}</ul></section>
}

function Join() {
  return <section className="band coralbg" id="join"><h2 className="h2" data-say>Join free in two steps</h2><p className="lead">Come for skills, placements, networking, friends or business opportunities. Any stream, any profession.</p>
    <ol className="how joins"><li><b>1. Fill the membership form</b>Your name, city, WhatsApp number and what you hope to get. Nine short questions.<Out className="btn dark" href={membership}>Open the form <Arrow /></Out></li><li><b>2. Join the WhatsApp group</b>Event dates, session links and news are shared there.<Out className="btn dark" href={community}>Join the group <Arrow /></Out></li></ol></section>
}

function Quotes() {
  const [i, setI] = useState(0), ref = useRef<HTMLQuoteElement>(null)
  useEffect(() => { if (!calm) gsap.fromTo(ref.current, { scale: 0.86, rotate: -2.5, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.8, ease: 'elastic.out(1,.7)' }) }, [i])
  const q = quotes[i]
  return <section className="band pink quotes"><blockquote ref={ref} className="bubble huge"><p>{q.q}</p></blockquote>
    <div className="who"><p><b>{q.n}</b><br />{q.r}</p><div className="row">{quotes.map((x, k) => <button key={x.n} className="dot" aria-label={`Hear from ${x.n}`} aria-pressed={k === i} onClick={() => setI(k)} />)}<button className="btn dark" onClick={() => setI((i + 1) % quotes.length)}>Hear someone else</button></div></div></section>
}

export default function Home() {
  return <Page label="InteractUp home" className="home">
    <Story /><Doors /><Offers />
    <section className="band white" id="events"><div className="headrow"><h2 className="h2" data-say>Upcoming events</h2><p>To attend: join the WhatsApp group, watch for the date there, then reply to take part.</p></div>
      <div className="now">{events.map((e, i) => <Out key={e.title} href={e.url} className={`bubble ev e${i % 3}`} data-up={i % 3}><small>{e.kind}</small><h3>{e.title}</h3><p><b>When:</b> {e.when}</p><p>{e.text}</p><em>{e.cta} <Arrow /></em></Out>)}</div></section>
    <Join />
    <Quotes />
    <section className="band white faq" id="faq"><h2 className="h2" data-say>Common questions</h2><div>{faq.map(([q, a]) => <details key={q} name="faq"><summary>{q}<i /></summary><p>{a}</p></details>)}</div></section>
  </Page>
}
