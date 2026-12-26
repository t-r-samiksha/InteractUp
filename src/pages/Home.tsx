import { useEffect, useRef, useState } from 'react'
import { Go, Out } from '../lib/router'
import { calm, gsap } from '../lib/motion'
import { voice } from '../lib/voice'
import { Arrow, Drag, LoudText, MicIcon, Page } from '../components/Bits'
import { Ring } from '../components/Ring'
import { Ums } from '../components/Ums'
import { topics } from '../data/speak'
import { events } from '../data/circles'
import { faq, quotes, shots } from '../data/people'
import { media } from '../data/links'

export function Shuffle() {
  const [n, setN] = useState(0), [roll, setRoll] = useState(false), ref = useRef<HTMLParagraphElement>(null)
  const go = () => {
    if (roll) return
    const next = (n + 1 + Math.floor(Math.random() * (topics.length - 1))) % topics.length
    if (calm) { setN(next); return }
    setRoll(true); let k = 0
    const spin = () => { k++; const last = k > 7; gsap.fromTo(ref.current, { yPercent: 0, autoAlpha: 1 }, { yPercent: -70, autoAlpha: 0, duration: 0.05 + k * 0.007, ease: 'none', onComplete: () => { setN(last ? next : (n + k) % topics.length); gsap.fromTo(ref.current, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: last ? 0.6 : 0.05 + k * 0.007, ease: last ? 'elastic.out(1,.6)' : 'none', onComplete: last ? () => setRoll(false) : spin }) } }) }
    spin()
  }
  return <div className="shuffle"><div className="bubble"><p ref={ref}>{topics[n]}</p></div><div className="row"><button className="btn line" onClick={go}>Another topic</button><Go className="btn coral" to="speak" at="booth" onClickCapture={() => { try { sessionStorage.setItem('topic', topics[n]) } catch {} }}>Speak on it <Arrow /></Go></div></div>
}

function Story() {
  const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), map = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false), [msg, setMsg] = useState('')
  useEffect(() => voice.sub(() => setLive(voice.live)), [])
  useEffect(() => {
    let stage: import('../stage/Stage').Stage | undefined, dead = false, seen = true
    const el = root.current!, acts = [...el.querySelectorAll<HTMLElement>('.act')], ins = acts.map(a => a.firstElementChild as HTMLElement)
    const mp = map.current!, canvas = cv.current!, tags = [...mp.children] as HTMLElement[]
    let tops: number[] = [], hs: number[] = []
    const measure = () => { const b = el.getBoundingClientRect().top + scrollY; tops = acts.map(a => a.offsetTop + b); hs = acts.map(a => a.offsetHeight) }
    measure(); const ro = new ResizeObserver(measure); ro.observe(el)
    import('../stage/Stage').then(m => { if (dead) return; try { stage = new m.Stage(canvas); stage.on = seen; canvas.classList.add('in') } catch { canvas.style.display = 'none' } })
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
      if (!stage) return
      stage.target = p; stage.frame(Math.min(0.05, d / 1000))
      const mo = ss(3.7, 4, p); mp.style.opacity = String(mo)
      if (mo > 0) stage.cities().forEach((c, i) => { tags[i].style.transform = `translate3d(${c.x}px,${c.y}px,0)` })
    }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (stage) stage.on = seen }); io.observe(el)
    gsap.ticker.add(tick)
    return () => { dead = true; gsap.ticker.remove(tick); io.disconnect(); ro.disconnect(); stage?.dispose(); if (voice.live) voice.stop() }
  }, [])
  const speak = async () => { if (voice.live) { voice.stop(); setMsg(''); return } setMsg((await voice.start()) ? 'Listening. Say anything and watch the floor.' : 'No microphone here, so move your pointer or finger. That counts as noise too.') }
  return <div className="story" ref={root}>
    <div className="stagebox"><canvas ref={cv} className="stage" aria-hidden="true" />
      <div ref={map} className="cities" aria-hidden="true">{['Delhi NCR', 'Mumbai', 'Pune', 'Bengaluru', 'Kolkata'].map(c => <span key={c} className={c === 'Mumbai' || c === 'Pune' ? 'lft' : ''}><em>{c}</em></span>)}</div></div>
    <section className="act a0"><div className="in">
      <LoudText className="loud" lines={['Find your', 'voice.']} />
      <div className="herofoot"><p>InteractUp is a free public speaking and leadership community for students and professionals, run by a registered national NGO. 6,000+ members. 45+ campuses.</p>
        <div className="row"><button className={`btn coral mic ${live ? 'on' : ''}`} onClick={speak}><MicIcon />{live ? 'Stop listening' : 'Make some noise'}</button><Go className="btn line" to="circles" at="match">Find your circle</Go></div>
        <p className="note" role="status">{msg}</p></div>
    </div></section>
    <section className="act a1"><div className="in full"><Ums /></div></section>
    <section className="act a2"><div className="in mid"><h2 className="h2">Thirty seconds is enough to begin.</h2><Shuffle /></div></section>
    <section className="act a3"><div className="in side"><h2 className="h2">Then strangers become your people.</h2><p>Connect Circles hold 10 to 12 peers. Fluency batches stop at 4. Small enough that somebody notices when you go quiet.</p><Go className="btn lemon" to="circles" at="match">Find your circle <Arrow /></Go></div></section>
    <section className="act a4"><div className="in side"><h2 className="h2">And the room becomes a country.</h2>
      <dl className="nums"><div><dt>6,000+</dt><dd>members</dd></div><div><dt>45+</dt><dd>campuses</dd></div><div><dt>120+</dt><dd>national showcases</dd></div></dl>
      <p>Live projects have run in these cities and in Tier 2 and 3 hubs. Monthly global meets take it further.</p></div></section>
  </div>
}

const doors = [
  { to: 'circles', n: 'Students and professionals', d: 'Beat stage fear, sharpen your skills and get real project experience. Free, in any stream.', c: 'Find your circle', img: 'fluency' },
  { to: 'colleges', n: 'Colleges', d: 'Open a chapter, bring live projects and internships to campus, or plan a New Delhi immersion.', c: 'Plan with us', img: 'core-community' },
  { to: 'companies', n: 'Companies and brands', d: 'Put trained student teams on audits, research, activations and national contests.', c: 'Write a brief', img: 'live-projects' },
  { to: 'circles', at: 'startup', n: 'Founders and communities', d: 'Test your idea with real users, find a co-founder and practise your pitch every weekend.', c: 'Bring your idea', img: 'startup-group' },
]
function Doors() {
  const [on, setOn] = useState(0)
  return <section className="band pink over" id="doors"><h2 className="h2" data-say>Who’s walking in?</h2>
    <div className="doors">{doors.map((d, i) => <Go key={d.n} to={d.to} at={d.at} className={`door ${on === i ? 'on' : ''}`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}>
      <strong>{d.n}</strong><span className="fold"><span><span className="foldin"><span>{d.d}</span><em>{d.c} <Arrow /></em></span></span></span><img src={media(`circles/${d.img}.webp`)} alt="" width="560" height="316" loading="lazy" /></Go>)}</div></section>
}

export function Quotes() {
  const [i, setI] = useState(0), ref = useRef<HTMLQuoteElement>(null)
  useEffect(() => { if (!calm) gsap.fromTo(ref.current, { scale: 0.86, rotate: -2.5, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.8, ease: 'elastic.out(1,.7)' }) }, [i])
  const q = quotes[i]
  return <section className="band pink quotes"><blockquote ref={ref} className="bubble huge"><p>{q.q}</p></blockquote>
    <div className="who"><p><b>{q.n}</b><br />{q.r}</p><div className="row">{quotes.map((x, k) => <button key={x.n} className="dot" aria-label={`Hear from ${x.n}`} aria-pressed={k === i} onClick={() => setI(k)} />)}<button className="btn dark" onClick={() => setI((i + 1) % quotes.length)}>Hear someone else</button></div></div></section>
}

export default function Home() {
  return <Page label="InteractUp home" className="home">
    <Story /><Doors />
    <section className="band white"><div className="headrow"><h2 className="h2" data-say>Open right now</h2><p>Pick one. You only need to turn up.</p></div>
      <div className="now">{events.map((e, i) => <Out key={e.title} href={e.url} className={`bubble ev e${i}`} data-up={i}><small>{e.kind}</small><h3>{e.title}</h3><p>{e.text}</p><em>{e.cta} <Arrow /></em></Out>)}</div></section>
    <section className="band wine" id="ring"><h2 className="h2 center" data-say>Thirteen circles. One is yours.</h2><Ring /></section>
    <section className="band coralbg bleed"><div className="headrow"><h2 className="h2" data-say>People who shared our stage</h2><Go className="btn dark" to="people" at="wall">See every event</Go></div>
      <Drag label="Event posters" className="posters">{shots.filter(s => !s.video).slice(0, 9).map(s => <figure key={s.f}><img src={media(`gallery/${s.f}.webp`)} alt={`Event poster: ${s.t}`} loading="lazy" draggable={false} /><figcaption>{s.t}</figcaption></figure>)}</Drag></section>
    <Quotes />
    <section className="band white faq"><h2 className="h2" data-say>Before you ask out loud</h2><div>{faq.map(([q, a]) => <details key={q} name="faq"><summary>{q}<i /></summary><p>{a}</p></details>)}</div></section>
  </Page>
}
