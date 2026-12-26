import { useEffect, useRef, useState } from 'react'
import { Arrow, Page } from '../components/Bits'
import { Audit } from '../components/Audit'
import { Out } from '../lib/router'
import { calm, goTo, gsap } from '../lib/motion'
import { linkedin, media, wa } from '../data/links'
import { cities, tracks } from '../data/partners'
import { fame, metrics } from '../data/people'

function Brief() {
  const [t, setT] = useState(tracks[0].id), [c, setC] = useState<string[]>(['Delhi NCR', 'Mumbai']), [goal, setGoal] = useState(''), [when, setWhen] = useState('In the next month'), [who, setWho] = useState({ org: '', mail: '' }), [ok, setOk] = useState(false), ref = useRef<HTMLDivElement>(null)
  const k = tracks.find(x => x.id === t)!
  useEffect(() => { if (!calm) gsap.fromTo(ref.current!.children, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'expo.out', overwrite: true }) }, [t])
  useEffect(() => { const f = (e: Event) => { setT('mystery'); setGoal((e as CustomEvent<string>).detail) }; addEventListener('brief-audit', f); return () => removeEventListener('brief-audit', f) }, [])
  const text = `Hi InteractUp! Here is a brief from ${who.org || 'our company'}${who.mail ? ` (${who.mail})` : ''}.\n\nWhat we need: ${k.t}\nWhere: ${c.join(', ') || 'To be decided'}\nWhen: ${when}\nWhat good looks like: ${goal || 'Let us discuss.'}`
  const copy = async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2000) } catch {} }
  return <section className="band wine over" id="brief"><div className="headrow"><h2 className="h2" data-say>What do you need done?</h2><p>Choose the work, add a few details and send a clear brief in under a minute.</p></div>
    <div className="tracks"><div className="tracklist" role="group" aria-label="Kinds of project">{tracks.map(x => <button key={x.id} aria-pressed={x.id === t} onClick={() => setT(x.id)}>{x.t}</button>)}</div>
      <div className="trackinfo" ref={ref}><p className="lead">{k.d}</p><p>{k.past ? 'Already delivered in several Indian cities.' : 'Open track across India.'} Run by the {k.by.charAt(0).toLowerCase() + k.by.slice(1).replace(/^45/, '45')}.</p></div>
      <form className="brief" onSubmit={e => { e.preventDefault(); open(wa(text), '_blank', 'noopener') }}>
        <fieldset><legend>Where?</legend><div className="chips">{cities.map(x => <button type="button" key={x} aria-pressed={c.includes(x)} onClick={() => setC(c.includes(x) ? c.filter(y => y !== x) : [...c, x])}>{x}</button>)}</div></fieldset>
        <fieldset><legend>When?</legend><div className="chips">{['In the next month', 'This quarter', 'Just exploring'].map(x => <button type="button" key={x} aria-pressed={when === x} onClick={() => setWhen(x)}>{x}</button>)}</div></fieldset>
        <label htmlFor="goal">What would a good result look like?</label><textarea id="goal" rows={3} value={goal} onChange={e => setGoal(e.target.value)} placeholder="Know how our 40 stores treat a first-time customer" />
        <div className="two"><div><label htmlFor="org">Company</label><input id="org" required value={who.org} onChange={e => setWho({ ...who, org: e.target.value })} autoComplete="organization" /></div><div><label htmlFor="om">Work email</label><input id="om" type="email" required value={who.mail} onChange={e => setWho({ ...who, mail: e.target.value })} autoComplete="email" /></div></div>
        <div className="row"><button className="btn coral">Send the brief on WhatsApp <Arrow /></button><button type="button" className="btn line" onClick={copy}>{ok ? 'Copied' : 'Copy it'}</button></div></form></div></section>
}
export default function Companies() {
  return <Page label="For companies">
    <section className="hero coralbg duo"><div className="heroin"><h1 className="h1" data-say data-w="125">Hear what young India really thinks.</h1><p className="lead">Trained student teams for audits, research, activations and national contests.</p><div className="row"><button className="btn dark" onClick={() => goTo('brief', 0)}>Write a brief <Arrow /></button><button className="btn lineDark" onClick={() => goTo('impact', 0)}>See the impact</button></div></div><Audit /></section>
    <Brief />
    <section className="band pink" id="impact"><h2 className="h2" data-say>Why it gets heard</h2><dl className="metrics">{metrics.map(([n, l], i) => <div key={l} data-up={i}><dt>{n}</dt><dd>{l}</dd></div>)}</dl><p className="sub">Figures as published by InteractUp.</p></section>
    <section className="band white"><h2 className="h2" data-say>Work we’re proud of</h2><div className="fame">{fame.map(([t, d, k]) => <article key={t} data-up><h3>{t}</h3><p>{d}</p><small>{k}</small></article>)}</div></section>
    <section className="band lemonbg"><div className="split"><div><h2 className="h2" data-say>Leaders already speak here</h2><p className="lead">Guests from Bain & Company, Paytm and Volvo have taken questions from our members. Lend your team’s voice next.</p><div className="row"><Out className="btn dark" href={wa("Hi InteractUp! I'd like to offer a speaker for an InspireTalk session.")}>Offer a speaker <Arrow /></Out><Out className="btn lineDark" href={linkedin}>Follow on LinkedIn</Out></div></div><div className="fan">{['volvo_talk', 'paytm_talk', 'bain_talk'].map((f, i) => <img key={f} src={media(`gallery/${f}.webp`)} alt={['Aravind Warrier, HR Lead, Volvo', 'Ashish Agarwal, Vice President, Paytm', 'Shailendra Singh, Vice President, Bain & Company'][i]} loading="lazy" decoding="async" />)}</div></div></section>
  </Page>
}
