import { useEffect, useRef, useState } from 'react'
import { Arrow, Page } from '../components/Bits'
import { Out } from '../lib/router'
import { calm, gsap } from '../lib/motion'
import { conduct, news, perks, pillars, team } from '../data/people'
import { media, volunteer } from '../data/links'
import { Museum } from '../components/Museum'

function Team() {
  const [i, setI] = useState(0), p = team[i], big = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!calm) gsap.fromTo(big.current!.querySelector('.who1'), { y: 60, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.7, ease: 'expo.out' }) }, [i])
  return <section className="hero coralbg team" id="team"><div className="teamin"><div><h1 className="h1" data-say data-w="120">Real people, holding the mic.</h1><p className="lead">The National Core Committee, 2026–27.</p>
    <div className="names" role="group" aria-label="Committee members">{team.map((m, k) => <button key={m.n} aria-pressed={k === i} onPointerEnter={e => e.pointerType === 'mouse' && setI(k)} onFocus={() => setI(k)} onClick={() => setI(k)}>{m.n}</button>)}</div></div>
    <div className="spot" ref={big}><div className="who1" key={p.n}>{p.img ? <img src={media(`people/${p.img}.webp`)} alt={`${p.n}, ${p.r}`} width="640" height="640" /> : <span className="init" aria-hidden="true">{p.n[0]}</span>}</div><div className="bubble say1" aria-live="polite"><b>{p.n}, {p.r}</b><span>{p.t}</span></div></div></div>
    <p className="sub">InteractUp is still gathering the rosters for 2025–26, 2024–25 and the founding team.</p></section>
}
export default function People() {
  return <Page label="People"><Team /><Museum />
    <section className="band white" id="about"><h2 className="h2" data-say>Where nervous talkers become national leaders</h2><div className="pillars">{pillars.map(([t, d], i) => <div key={t} data-up={i}><h3>{t}</h3><p>{d}</p></div>)}</div></section>
    <section className="band lemonbg" id="volunteer"><div className="split top"><div className="stick"><h2 className="h2" data-say>Take a seat on the committee</h2><p className="lead">Volunteer with the NGO, run real programmes, and leave with more than a certificate.</p><Out className="btn dark" href={volunteer}>Volunteer on WhatsApp <Arrow /></Out><details className="conduct"><summary>How we hold each other accountable<i /></summary>{conduct.map(([t, d]) => <p key={t}><b>{t}.</b> {d}</p>)}</details></div><ul className="perks">{perks.map(([t, d]) => <li key={t} data-up><b>{t}</b><span>{d}</span></li>)}</ul></div></section>
    <section className="band white" id="news"><h2 className="h2" data-say>Latest news</h2><div className="news">{news.map(([t, d, u, c]) => <article key={t}><small>May 2026</small><div><h3>{t}</h3><p>{d}</p></div>{u && <Out className="btn lineDark" href={u}>{c}</Out>}</article>)}</div></section>
  </Page>
}
