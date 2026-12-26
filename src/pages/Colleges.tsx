import { useEffect, useMemo, useState } from 'react'
import { Arrow, Drag, Page } from '../components/Bits'
import { Command } from '../components/Command'
import { Out } from '../lib/router'
import { goTo } from '../lib/motion'
import { media, wa } from '../data/links'
import { arenas, chapterBenefits, competencies, covers, cycle, dayPlan, extraDays, games, outcomes, places } from '../data/partners'

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
function Planner() {
  const [size, setSize] = useState(40), [days, setDays] = useState(3), [g, setG] = useState<string[]>(['The Great Negotiation', 'Crisis Room Simulation']), [pl, setPl] = useState<string[]>(['India Gate', "Humayun's Tomb"]), [see, setSee] = useState(games[4]), [day, setDay] = useState(0)
  const [f, setF] = useState({ college: '', name: '', email: '', phone: '', month: '' }), [ok, setOk] = useState(false)
  const flip = (l: string[], set: (x: string[]) => void, v: string) => set(l.includes(v) ? l.filter(x => x !== v) : [...l, v])
  useEffect(() => { const f = (e: Event) => { const t = (e as CustomEvent<string>).detail; setG(l => l.includes(t) ? l : [...l, t]); setSee(games.find(x => x.t === t) ?? games[0]) }; addEventListener('plan-game', f); return () => removeEventListener('plan-game', f) }, [])
  const plan = useMemo(() => {
    const last = days - 1
    return Array.from({ length: days }, (_, i) => {
      if (days === 2) return { title: dayPlan[i].title, items: dayPlan[i].items }
      if (i === 0) return dayPlan[0]
      if (i === last) return { title: 'Grand finale and departure', items: ['Open-stage student talent showcase', 'Grand finale with awards and InteractUp Credits', 'Faculty cohort debrief', 'Check-out and departure'] }
      if (i === 1) return { title: 'Market mastery and mind games', items: dayPlan[1].items.slice(0, 3) }
      return { title: 'Deep immersion', items: [extraDays[(i - 2) % extraDays.length], extraDays[(i - 1) % extraDays.length]] }
    }).map((d, i, all) => {
      const mid = all.length === 2 ? [1] : Array.from({ length: all.length - 2 }, (_, k) => k + 1)
      if (!mid.includes(i)) return { ...d, add: [] as string[] }
      const k = mid.indexOf(i), n = mid.length
      return { ...d, add: [...g.filter((_, x) => x % n === k), ...pl.filter((_, x) => x % n === k)] }
    })
  }, [days, g, pl])
  const per = days * 3000, total = per * size, d = plan[Math.min(day, days - 1)], shown = Math.min(day, days - 1)
  const text = () => `New InteractUp immersion enquiry\nInstitution: ${f.college}\nCoordinator: ${f.name} (${f.phone}, ${f.email})\nCohort: ${size} students, ${days} days\nPreferred month: ${f.month || 'Flexible'}\nMind games: ${g.join(', ') || 'Open to suggestions'}\nPlaces: ${pl.join(', ') || 'Open to suggestions'}\nStarting estimate: ${inr(total)}`
  const copy = async () => { try { await navigator.clipboard.writeText(text()); setOk(true); setTimeout(() => setOk(false), 2000) } catch {} }
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  return <section className="band wine over" id="planner"><div className="headrow"><h2 className="h2" data-say>Build your New Delhi immersion</h2><p>Move things around. Your plan and the starting cost update as you go.</p></div>
    <div className="planner"><div className="pick">
      <div className="two"><div><label htmlFor="size">Students <b>{size}</b></label><input id="size" type="range" min={20} max={120} step={5} value={size} style={{ '--p': `${(size - 20)}%` } as React.CSSProperties} onChange={e => setSize(+e.target.value)} /></div><div><label htmlFor="days">Days <b>{days}</b></label><input id="days" type="range" min={2} max={7} value={days} style={{ '--p': `${(days - 2) * 20}%` } as React.CSSProperties} onChange={e => setDays(+e.target.value)} /></div></div>
      <fieldset><legend>Mind games</legend><div className="chips">{games.map(x => <button type="button" key={x.t} aria-pressed={g.includes(x.t)} onPointerEnter={() => setSee(x)} onFocus={() => setSee(x)} onClick={() => { setSee(x); flip(g, setG, x.t) }}>{x.t}</button>)}</div><p className="see"><b>{see.t}.</b> {see.d} Best for {see.fit.toLowerCase().replace('stem', 'STEM').replace('mba', 'MBA')}.</p></fieldset>
      <fieldset><legend>Places in Delhi</legend><div className="placerow">{places.filter(p => p.img).map(p => <button type="button" key={p.n} className="place" aria-pressed={pl.includes(p.n)} onClick={() => flip(pl, setPl, p.n)}><img src={media(`delhi/${p.img}.webp`)} alt="" width="720" height="538" loading="lazy" decoding="async" /><b>{p.n}</b><span>{p.t}</span></button>)}</div><div className="chips">{places.filter(p => !p.img).map(p => <button type="button" key={p.n} title={p.d} aria-pressed={pl.includes(p.n)} onClick={() => flip(pl, setPl, p.n)}>{p.n}</button>)}</div></fieldset></div>
      <div className="planout"><div className="daytabs" role="group" aria-label="Days">{plan.map((_, i) => <button key={i} aria-pressed={i === shown} onClick={() => setDay(i)}>Day {i + 1}</button>)}</div>
        <div className="daycard" key={shown + '-' + days}><h3>{d.title}</h3><ul>{d.items.map(x => <li key={x}>{x}</li>)}{d.add.map(x => <li key={x} className="add">{x}</li>)}</ul></div>
        <div className="cost"><p>Starting from</p><strong>{inr(total)}</strong><p>{inr(per)} a student for {days} days, all inclusive. The final quote depends on accommodation, custom workshops and industry visits.</p></div>
        <form onSubmit={e => { e.preventDefault(); open(wa(text()), '_blank', 'noopener') }}><div className="two"><div><label htmlFor="cu">College or university</label><input id="cu" required value={f.college} onChange={up('college')} autoComplete="organization" /></div><div><label htmlFor="cn">Your name</label><input id="cn" required value={f.name} onChange={up('name')} autoComplete="name" /></div><div><label htmlFor="ce">Official email</label><input id="ce" type="email" required value={f.email} onChange={up('email')} autoComplete="email" /></div><div><label htmlFor="cp">Phone or WhatsApp</label><input id="cp" type="tel" required value={f.phone} onChange={up('phone')} autoComplete="tel" /></div></div><label htmlFor="cm">Preferred month</label><input id="cm" value={f.month} onChange={up('month')} placeholder="Flexible" /><div className="row"><button className="btn coral">Send this plan on WhatsApp <Arrow /></button><button type="button" className="btn line" onClick={copy}>{ok ? 'Copied' : 'Copy it'}</button></div></form></div></div></section>
}
export default function Colleges() {
  return <Page label="For colleges">
    <section className="hero lemonbg duo"><div className="heroin"><h1 className="h1" data-say data-w="125">Put a stage on your campus.</h1><p className="lead">Open an InteractUp chapter, bring live projects and internships to students in every stream, or take a cohort to New Delhi.</p><div className="row"><button className="btn dark" onClick={() => goTo('planner', 0)}>Plan an immersion <Arrow /></button><Out className="btn lineDark" href={wa("Hi InteractUp! We'd like to open a College Chapter on our campus.")}>Open a chapter</Out></div></div><Command /></section>
    <Planner />
    <section className="band pink" id="chapter"><div className="headrow"><h2 className="h2" data-say>What a chapter brings</h2><Out className="btn dark" href={wa('Hi InteractUp! Please share the partner chapter details for our college.')}>Request chapter details</Out></div><Drag label="Chapter benefits" className="gives">{chapterBenefits.map(([t, d], i) => <article key={t} className={`bubble g${i % 3}`}><h3>{t}</h3><p>{d}</p></article>)}</Drag></section>
    <section className="band white"><h2 className="h2" data-say>How students actually learn</h2><ol className="cycle">{cycle.map(([t, d], i) => <li key={t} data-up={i}><b>{t}</b><p>{d}</p></li>)}</ol>
      <div className="split top"><div><h3>On stage and in the market</h3><div className="faq in">{arenas.map(([t, d], i) => <details key={t} name="ar" open={i === 0}><summary>{t}<i /></summary><p>{d}</p></details>)}</div></div><div><h3>Twelve skills we watch for</h3><p className="tags">{competencies.map(c => <span key={c}>{c}</span>)}</p><p>Every round earns InteractUp Credits, a fictional currency that decides resources, accountability and final honours.</p></div></div></section>
    <section className="band coralbg"><div className="split top"><div><h2 className="h2" data-say>Everything is covered</h2><ul className="ticks">{covers.map(c => <li key={c}>{c}</li>)}</ul></div><div><h2 className="h2" data-say>What they take home</h2><ul className="ticks">{outcomes.map(c => <li key={c}>{c}</li>)}</ul></div></div><p className="lead">Afterwards, standouts can move on to the International Youth Summit (December edition) and the Special Winners’ Arena, subject to eligibility and selection.</p></section>
  </Page>
}
