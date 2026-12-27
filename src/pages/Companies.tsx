import { useEffect, useRef, useState } from 'react'
import { Arrow, Page } from '../components/Bits'
import { Audit } from '../components/Audit'
import { Go, Out } from '../lib/router'
import { calm, goTo, gsap } from '../lib/motion'
import { phone, wa } from '../data/links'
import { cities, partnerWays, tracks } from '../data/partners'
import { fame, metrics, who } from '../data/people'

function Brief() {
  const [t, setT] = useState(tracks[0].id), [c, setC] = useState<string[]>([]), [goal, setGoal] = useState(''), [when, setWhen] = useState(''), [who, setWho] = useState({ org: '', mail: '' }), [ok, setOk] = useState(false), ref = useRef<HTMLDivElement>(null)
  const k = tracks.find(x => x.id === t)!
  useEffect(() => { if (!calm) gsap.fromTo(ref.current!.children, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'expo.out', overwrite: true }) }, [t])
  useEffect(() => { const f = (e: Event) => { setT('mystery'); setGoal((e as CustomEvent<string>).detail) }; addEventListener('brief-audit', f); return () => removeEventListener('brief-audit', f) }, [])
  const text = `Hi InteractUp! Here is a brief from ${who.org || 'our company'}${who.mail ? ` (${who.mail})` : ''}.\n\nWhat we need: ${k.t}\nWhere: ${c.join(', ') || 'To be decided'}\nWhen: ${when || 'To be decided'}\nWhat good looks like: ${goal || 'Let us discuss.'}`
  const copy = async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2000) } catch {} }
  return <section className="band wine over" id="brief"><div className="headrow"><h2 className="h2" data-say>Give a student team a project</h2><p>Choose the work, add a few details and send it to InteractUp on WhatsApp.</p></div>
    <div className="tracks"><div className="tracklist" role="group" aria-label="Kinds of project">{tracks.map(x => <button key={x.id} aria-pressed={x.id === t} onClick={() => setT(x.id)}>{x.t}</button>)}</div>
      <div className="trackinfo" ref={ref}><p className="lead">{k.d}</p><p>{k.past ? 'Already delivered in several Indian cities.' : 'Open track across India.'} Run by the {k.by.charAt(0).toLowerCase() + k.by.slice(1).replace(/^45/, '45')}.</p></div>
      <form className="brief" onSubmit={e => { e.preventDefault(); open(wa(text), '_blank', 'noopener') }}>
        <fieldset><legend>Where?</legend><div className="chips">{cities.map(x => <button type="button" key={x} aria-pressed={c.includes(x)} onClick={() => setC(c.includes(x) ? c.filter(y => y !== x) : [...c, x])}>{x}</button>)}</div></fieldset>
        <fieldset><legend>When?</legend><div className="chips">{['In the next month', 'This quarter', 'Just exploring'].map(x => <button type="button" key={x} aria-pressed={when === x} onClick={() => setWhen(x)}>{x}</button>)}</div></fieldset>
        <label htmlFor="goal">What would a good result look like?</label><textarea id="goal" rows={3} value={goal} onChange={e => setGoal(e.target.value)} placeholder="Know how our 40 stores treat a first-time customer" />
        <div className="two"><div><label htmlFor="org">Company</label><input id="org" required value={who.org} onChange={e => setWho({ ...who, org: e.target.value })} autoComplete="organization" /></div><div><label htmlFor="om">Work email</label><input id="om" type="email" required value={who.mail} onChange={e => setWho({ ...who, mail: e.target.value })} autoComplete="email" /></div></div>
        <div className="row"><button className="btn coral">Send the brief on WhatsApp <Arrow /></button><button type="button" className="btn line" onClick={copy}>{ok ? 'Copied' : 'Copy it'}</button></div></form></div></section>
}
/** Someone usually has to convince a manager, so the case fits in one message they can forward. */
function Partner() {
  const [ok, setOk] = useState(false)
  const note = `InteractUp in short\n\n${who}\n\nFigures published by InteractUp:\n${metrics.map(([n, l, d]) => `- ${n} ${l}. ${d}.`).join('\n')}\n\nWays to partner:\n${partnerWays.map(w => `- ${w.t}: ${w.give} You get: ${w.get}`).join('\n')}\n- Send a speaker for an InspireTalk session.\n\nWhatsApp: ${phone}`
  const copy = async () => { try { await navigator.clipboard.writeText(note); setOk(true); setTimeout(() => setOk(false), 2200) } catch {} }
  return <section className="band pink" id="partner"><h2 className="h2" data-say>Partner with us</h2><p className="lead">Partnering means your company, college or NGO works with InteractUp to run something for students. There are three ways to do it. For a campus launch or workshop, use the project form above.</p>
    <ul className="deals">{partnerWays.map(w => <li key={w.t}><small>{w.who}</small><h3>{w.t}</h3><p><b>You do:</b> {w.give}</p><p><b>You get:</b> {w.get}</p><Out className="btn dark" href={wa(`Hi InteractUp! We would like to ${w.ask}. Our organisation is: `)}>Ask on WhatsApp <Arrow /></Out></li>)}</ul>
    <h3 className="howto">What happens next</h3><ol className="how"><li><b>1. Choose</b>Pick the option closest to what you want. You can change it later.</li><li><b>2. Send</b>WhatsApp opens with a message ready. Add your organisation’s name and send it.</li><li><b>3. Talk</b>The InteractUp team replies, and you agree the details and any cost together.</li></ol>
    <div className="row"><button className="btn lineDark" onClick={copy}>{ok ? 'Copied' : 'Copy a summary for my team'}</button><p className="sub">Need to ask your manager first? This copies who InteractUp is, its numbers and these options, ready to paste into an email.</p></div></section>
}
export default function Companies() {
  return <Page label="For companies">
    <section className="hero coralbg duo"><div className="heroin"><h1 className="h1" data-say data-w="125">Hear what young India really thinks.</h1><p className="lead">Student teams go where your customers are and tell you what they find.</p><div className="row"><button className="btn dark" onClick={() => goTo('brief', 0)}>Ask for a project or store check <Arrow /></button><button className="btn lineDark" onClick={() => goTo('partner', 0)}>Partner with us</button></div></div><Audit /></section>
    <Brief />
    <section className="band white" id="impact"><div className="headrow"><h2 className="h2" data-say>Work we’re proud of</h2><Go className="btn lineDark" to="about" at="numbers">See the numbers <Arrow /></Go></div><div className="fame">{fame.map(([t, d, k]) => <article key={t} data-up><h3>{t}</h3><p>{d}</p><small>{k}</small></article>)}</div></section>
    <Partner />
    <section className="band lemonbg" id="speakers"><div className="split"><div><h2 className="h2" data-say>Offer a speaker</h2><p className="lead">Leaders from these companies have already spoken to InteractUp members and answered their questions. Someone from your team could be next.</p><div className="row"><Out className="btn dark" href={wa("Hi InteractUp! I'd like to offer a speaker for an InspireTalk session.")}>Offer a speaker <Arrow /></Out><Go className="btn lineDark" to="about" at="wall">See their nights in the museum</Go></div></div><ul className="guests"><li>Bain & Company</li><li>Paytm</li><li>Volvo</li></ul></div></section>
  </Page>
}
