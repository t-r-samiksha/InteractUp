import { useEffect, useRef, useState } from 'react'
import { Arrow, Page } from '../components/Bits'
import { Go, Out } from '../lib/router'
import { calm, gsap } from '../lib/motion'
import { conduct, costs, faq, perks, pillars, team } from '../data/people'
import { community, instagram, linkedin, media, phone, volunteer, wa } from '../data/links'

function Team() {
  const [i, setI] = useState(0), p = team[i], big = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!calm) gsap.fromTo(big.current!.querySelector('.who1'), { y: 60, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.7, ease: 'expo.out' }) }, [i])
  return <section className="hero coralbg team" id="team"><div className="teamin"><div><h2 className="h1" data-say data-w="120">The people who run it.</h2><p className="lead">The National Core Committee, 2026–27.</p>
    <div className="names" role="group" aria-label="Committee members">{team.map((m, k) => <button key={m.n} aria-pressed={k === i} onPointerEnter={e => e.pointerType === 'mouse' && setI(k)} onFocus={() => setI(k)} onClick={() => setI(k)}>{m.n}</button>)}</div></div>
    <div className="spot" ref={big}><div className="who1" key={p.n}>{p.img ? <img src={media(`people/${p.img}.webp`)} alt={`${p.n}, ${p.r}`} width="640" height="640" loading="lazy" /> : <span className="init" aria-hidden="true">{p.n[0]}</span>}</div><div className="bubble say1" aria-live="polite"><b>{p.n}, {p.r}</b><span>{p.t}</span></div></div></div></section>
}
const paths = [
  ['Students', 'Every stream and every year. Most members start here.', 'circles', 'Find your circle'],
  ['Working professionals', 'Meet people from other industries, in cities and online.', 'circles', 'Find your circle'],
  ['Founders', 'Test an idea, find a co-founder and practise the pitch.', 'circles', 'Pitch in the lift', 'startup'],
  ['Colleges', 'Open a chapter, or bring a cohort to New Delhi.', 'colleges', 'See what colleges get'],
  ['Companies', 'Put a trained student team on a real problem.', 'companies', 'See the work'],
]
const steps = [
  ['Practise alone', 'Speak for 30 seconds on this site. Nobody is watching.', 'practice', 'Practise now'],
  ['Join a circle', 'Three questions find the group that suits you.', 'circles', 'Find a circle'],
  ['Turn up', 'Come to a debate, a mixer or a talk.', 'events', 'See the events'],
  ['Help run it', 'Volunteer and lead the next one.', 'about', 'Volunteer', 'volunteer'],
]
export default function About() {
  return <Page label="About">
    <section className="band wine abouthero"><h1 className="h1" data-say data-w="118">We help quiet people get heard.</h1><p className="lead">InteractUp is a registered national NGO and a free community. Students and working professionals practise public speaking here, work on real projects and make real friends.</p><div className="row"><Out className="btn coral" href={community}>Join free on WhatsApp <Arrow /></Out><Go className="btn line" to="about" at="volunteer">Volunteer</Go></div></section>
    <section className="band white" id="who"><h2 className="h2" data-say>Who it is for</h2><ul className="rows">{paths.map(([t, d, to, c, at]) => <li key={t}><h3>{t}</h3><p>{d}</p><Go className="link" to={to} at={at}>{c}</Go></li>)}</ul></section>
    <section className="band lemonbg" id="how"><h2 className="h2" data-say>How it works</h2><ol className="walkin">{steps.map(([t, d, to, c, at], i) => <li key={t} data-up={i}><h3>{t}</h3><p>{d}</p><Go className="link" to={to} at={at}>{c}</Go></li>)}</ol></section>
    <section className="band white" id="cost"><div className="split top"><div><h2 className="h2" data-say>What it costs</h2><p className="lead">Joining is free, and so is almost everything else.</p></div><dl className="costs">{costs.map(([t, c]) => <div key={t}><dt>{t}</dt><dd>{c}</dd></div>)}</dl></div></section>
    <section className="band pink" id="believe"><h2 className="h2" data-say>What makes it different</h2><div className="pillars">{pillars.map(([t, d], i) => <div key={t} data-up={i}><h3>{t}</h3><p>{d}</p></div>)}</div></section>
    <Team />
    <section className="band lemonbg" id="volunteer"><div className="split top"><div className="stick"><h2 className="h2" data-say>Take a seat on the committee</h2><p className="lead">Volunteer with the NGO, run real programmes, and leave with more than a certificate.</p><Out className="btn dark" href={volunteer}>Volunteer on WhatsApp <Arrow /></Out><details className="conduct"><summary>How we hold each other accountable<i /></summary>{conduct.map(([t, d]) => <p key={t}><b>{t}.</b> {d}</p>)}</details></div><ul className="perks">{perks.map(([t, d]) => <li key={t} data-up><b>{t}</b><span>{d}</span></li>)}</ul></div></section>
    <section className="band white faq" id="faq"><h2 className="h2" data-say>Before you ask out loud</h2><div>{faq.map(([q, a]) => <details key={q} name="faq"><summary>{q}<i /></summary><p>{a}</p></details>)}</div></section>
    <section className="band coralbg" id="contact"><h2 className="h2" data-say>Talk to a person</h2><ul className="plain"><li><Out href={wa('Hi InteractUp! I have a question.')}>WhatsApp {phone}<Arrow /></Out></li><li><Out href={linkedin}>LinkedIn<Arrow /></Out></li><li><Out href={instagram}>Instagram<Arrow /></Out></li></ul></section>
  </Page>
}
