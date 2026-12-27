import { useEffect, useRef, useState } from 'react'
import { Arrow, Page } from '../components/Bits'
import { Pitch } from '../components/Pitch'
import { Ring } from '../components/Ring'
import { Out } from '../lib/router'
import { calm, gsap } from '../lib/motion'
import { alsoOpen, byId, match, questions } from '../data/circles'
import { media, wa } from '../data/links'
import { stamp } from '../lib/pass'
import { CircleArt } from '../components/CircleArt'

function Match() {
  const [a, setA] = useState<string[]>([]), box = useRef<HTMLDivElement>(null), step = a.length, res = step === 3 ? match(a) : []
  useEffect(() => { if (step === 3) stamp('circle') }, [step])
  useEffect(() => { if (!calm && box.current) gsap.fromTo(box.current.querySelectorAll('[data-q]'), { y: 36, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: 'back.out(1.5)' }) }, [step])
  return <section className="band pink match" id="match"><div className="matchgrid">
    <div className="seatbox"><CircleArt full={step} /><p aria-live="polite">{step === 3 ? 'The last seat is yours' : ['Your seat is waiting', 'People are arriving', 'Nearly full'][step]}</p></div>
    <div ref={box} key={step}>{step < 3 ? <>{step === 0 && <p className="lead" data-q>A circle is a small InteractUp group that meets regularly. There are 13. Answer three questions and we will suggest the ones that suit you.</p>}<h1 className="h2" data-q>{questions[step].q}</h1><div className="answers">{questions[step].options.map(([k, l]) => <button key={k} data-q className="bubble" onClick={() => setA([...a, k])}>{l}</button>)}</div>{step > 0 && <button data-q className="link" onClick={() => setA(a.slice(0, -1))}>Back one question</button>}</>
      : <><h1 className="h2" data-q>We saved you a seat.</h1><div className="picks">{res.map((c, i) => <article key={c.id} data-q className={i ? '' : 'first'}><img src={media(`circles/${c.id}.webp`)} alt="" width="560" height="316" /><div><h3>{c.name}</h3><p>{c.line}</p><p className="meta">{c.rhythm}. {c.cost}.</p><Out className={`btn ${i ? 'lineDark' : 'dark'}`} href={c.apply}>{c.cta}</Out></div></article>)}</div><button data-q className="link" onClick={() => setA([])}>Start again</button></>}</div>
  </div></section>
}
export default function Circles() {
  const s = byId('startup-group'), m = byId('mind-nutrients')
  return <Page label="Circles"><Match />
    <section className="band wine over" id="ring"><h2 className="h2 center" data-say>Or see all 13 circles</h2><Ring start={10} /></section>
    <section className="band lemonbg" id="startup"><div className="split"><div><h2 className="h2" data-say>Startup help: bring your idea</h2><p className="lead">The Start-Up Group helps you do three things. To warm up, try the lift: it only climbs while you are pitching.</p><div className="row"><Out className="btn dark" href={wa("Hi! I'd like to submit a pitch deck to the InteractUp Startup Launchpad.")}>Send a pitch deck <Arrow /></Out><Out className="btn lineDark" href={byId('blueprint-syndicate').apply}>Co-create with the core team</Out></div></div><Pitch /></div>
      <ol className="steps"><li data-up><b>Test it</b>Put a simple working mock-up in front of the community.</li><li data-up="1"><b>Find your other half</b>Match with builders in engineering, medicine, law, design and business who are good at what you are not.</li><li data-up="2"><b>Pitch it</b>Share outlines and decks in safe weekend showcases before the real ones.</li></ol></section>
    <section className="band coralbg" id="nutrients"><div className="split rev"><Timer /><div><h2 className="h2" data-say>Mind Nutrients: learn it, then teach it</h2><p className="lead">Six people, six topics, one hour. Tap a slice to see how a session runs.</p><p>It sharpens your structure under a strict timer, and you learn five other topics by listening. Batches are invite only: come to a weekend showcase first to earn yours.</p><Out className="btn dark" href={m.apply}>Apply for an invite <Arrow /></Out></div></div></section>
    <section className="band white"><h2 className="h2" data-say>For working professionals</h2><p className="lead">InteractUp Professionals has two free groups. Pick yours, fill the form and the team adds you.</p><ul className="plain">{alsoOpen.map(x => <li key={x.name}><Out href={x.url}>{x.name}<Arrow /></Out></li>)}</ul></section>
  </Page>
}
const subjects = ['AI workflows', 'Valuation', 'Policy and law', 'Healthcare systems', 'Strategy', 'Your topic']
function Timer() {
  const [i, setI] = useState(0)
  return <div className="timer" role="group" aria-label="One session, six speakers"><div className="dial"><svg viewBox="0 0 400 400" aria-hidden="true">{subjects.map((_, k) => { const a0 = (k / 6) * 6.283 - 1.571 + 0.03, a1 = ((k + 1) / 6) * 6.283 - 1.571 - 0.03, p = (r: number, a: number) => `${200 + r * Math.cos(a)} ${200 + r * Math.sin(a)}`; const R = k === i ? 196 : 180; return <path key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} onPointerEnter={() => setI(k)} d={`M${p(R, a0)}A${R} ${R} 0 0 1 ${p(R, a1)}L${p(104, a1)}A104 104 0 0 0 ${p(104, a0)}Z`} /> })}</svg><p><b>{i * 10}–{i * 10 + 10} min</b><span>{subjects[i]}</span></p></div><div className="tbtn">{subjects.map((s, k) => <button key={s} aria-pressed={k === i} onClick={() => setI(k)}>{s}</button>)}</div></div>
}
