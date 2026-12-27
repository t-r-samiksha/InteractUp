import { useEffect, useRef, useState } from 'react'
import { Arrow, Page } from '../components/Bits'
import { Go, Out } from '../lib/router'
import { calm, gsap } from '../lib/motion'
import { conduct, gains, intern, metrics, mission, motto, news, perks, pillars, team, who } from '../data/people'
import { internship, media, volunteer } from '../data/links'
import { Museum } from '../components/Museum'

function Team() {
  const [i, setI] = useState(0), p = team[i], big = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!calm) gsap.fromTo(big.current!.querySelector('.who1'), { y: 60, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.7, ease: 'expo.out' }) }, [i])
  return <section className="hero coralbg team" id="team"><div className="teamin"><div><h2 className="h1" data-say data-w="120">The team behind InteractUp</h2><p className="lead">The National Core Committee, 2026–27.</p>
    <div className="names" role="group" aria-label="Committee members">{team.map((m, k) => <button key={m.n} aria-pressed={k === i} onPointerEnter={e => e.pointerType === 'mouse' && setI(k)} onFocus={() => setI(k)} onClick={() => setI(k)}>{m.n}</button>)}</div></div>
    <div className="spot" ref={big}><div className="who1" key={p.n}>{p.img ? <img src={media(`people/${p.img}.webp`)} alt={`${p.n}, ${p.r}`} width="640" height="640" /> : <span className="init" aria-hidden="true">{p.n[0]}</span>}</div><div className="bubble say1" aria-live="polite"><b>{p.n}, {p.r}</b><span>{p.t}</span></div></div></div>
    <p className="sub">InteractUp is still gathering the rosters for 2025–26, 2024–25 and the founding team.</p></section>
}
/** Counts up once when it comes into view. The real number is in the page from the start. */
function Stat({ n }: { n: string }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!, to = Number(n.replace(/\D/g, '')), tail = n.replace(/[\d,]/g, ''); if (calm) return
    let t: gsap.core.Tween | undefined; const v = { x: 0 }
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); t = gsap.to(v, { x: to, duration: 1.5, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(v.x).toLocaleString('en-IN') + tail }, onComplete: () => { el.textContent = n } }) }, { threshold: 0.4 })
    io.observe(el); return () => { io.disconnect(); t?.kill(); el.textContent = n }
  }, [n])
  return <dt ref={ref}>{n}</dt>
}
export default function About() {
  return <Page label="About">
    <section className="band wine abouthero"><h1 className="h1" data-say data-w="118">Where nervous talkers become national leaders.</h1><p className="lead">{mission}</p><p className="motto">“{motto}”</p><div className="row"><Go className="btn coral" to="home" at="join">Join free <Arrow /></Go></div></section>
    <section className="band white" id="who"><h2 className="h2" data-say>Who we are</h2><p className="lead whowe">{who}</p></section>
    <section className="band pink" id="numbers"><h2 className="h2" data-say>InteractUp in numbers</h2><dl className="metrics">{metrics.map(([n, l, d]) => <div key={l}><Stat n={n} /><dd><b>{l}</b><br />{d}</dd></div>)}</dl><p className="sub">Figures published by InteractUp.</p></section>
    <section className="band white" id="gains"><h2 className="h2" data-say>What you get</h2><div className="gains">{gains.map(([t, d], i) => <div key={t} data-up={i}><h3>{t}</h3><p>{d}</p></div>)}</div></section>
    <Team />
    <Museum />
    <section className="band white" id="values"><h2 className="h2" data-say>What we believe</h2><div className="pillars">{pillars.map(([t, d], i) => <div key={t} data-up={i}><h3>{t}</h3><p>{d}</p></div>)}</div></section>
    <section className="band lemonbg" id="volunteer"><div className="split top"><div className="stick"><h2 className="h2" data-say>Volunteer with us</h2><p className="lead">Join the National Core Committee, the student team that runs InteractUp. Here is what members get.</p><Out className="btn dark" href={volunteer}>Volunteer on WhatsApp <Arrow /></Out><details className="conduct"><summary>How we hold each other accountable<i /></summary>{conduct.map(([t, d]) => <p key={t}><b>{t}.</b> {d}</p>)}</details></div><ul className="perks">{perks.map(([t, d]) => <li key={t} data-up><b>{t}</b><span>{d}</span></li>)}</ul></div></section>
    <section className="band pink" id="intern"><h2 className="h2" data-say>Intern with the core team</h2><dl className="internfacts">{intern.facts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      <div className="interncols"><div><h3>What you would do</h3><ul>{intern.work.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul></div><div><h3>What you get</h3><ul>{intern.get.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul></div></div>
      <div className="internend"><p><b>Is it paid?</b> {intern.pay}</p><p><b>Before you apply.</b> {intern.ready}</p><Out className="btn dark" href={internship}>Apply for the internship <Arrow /></Out></div></section>
    <section className="band white" id="news"><h2 className="h2" data-say>Past news, May 2026</h2><p className="lead">For what is coming next, see <Go to="home" at="events">upcoming events</Go>.</p><div className="news plainnews">{news.map(([t, d]) => <article key={t}><div><h3>{t}</h3><p>{d}</p></div></article>)}</div></section>
  </Page>
}
