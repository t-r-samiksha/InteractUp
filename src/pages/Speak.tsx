import { useRef, useState } from 'react'
import { Arrow, Page } from '../components/Bits'
import { Booth } from '../components/Booth'
import { Out } from '../lib/router'
import { calm, gsap } from '../lib/motion'
import { formats, levels, posts } from '../data/speak'
import { wa } from '../data/links'

function Ladder() {
  const [lv, setLv] = useState(0), [run, setRun] = useState(0), [hold, setHold] = useState(false), [say, setSay] = useState('Win a match to climb the first step.'), box = useRef<HTMLDivElement>(null)
  const win = () => { setRun(run + 1); if (hold) { setHold(false); setRun(1); setSay(`You defended ${levels[lv]}. The climb continues from here.`) } else if (lv < 6) { setLv(lv + 1); setSay(`Up to ${levels[lv + 1]}. Your certificate carries a verification ID.`) } else setSay('Gold 1 is the top. Keep the streak alive.') }
  const lose = () => { setRun(0); if (lv) { setHold(true); setSay(`You lost, and you are still ${levels[lv]}. Win the next one to carry on.`) } else setSay('Lost that one. Nothing to lose yet, so go again.'); if (!calm) gsap.fromTo(box.current!.querySelector('.here'), { x: -9 }, { x: 0, duration: 0.7, ease: 'elastic.out(1,.2)' }) }
  return <section className="band lemonbg" id="ladder"><div className="headrow"><h2 className="h2" data-say>Losing never sends you back</h2><p>Win speaking contests to climb six certificate levels. A loss pauses you. It does not reset you.</p></div>
    <div className="ladder" ref={box}>{levels.map((l, i) => <div key={l} className={`step ${i <= lv ? 'lit' : ''} ${i === lv ? 'here' : ''}`} style={{ height: `${18 + i * 13.5}%` }}><b>{l}</b>{i === lv && <i className={hold ? 'hold' : ''} />}</div>)}</div>
    <div className="laddertools"><div className="row"><button className="btn dark" onClick={win}>Win a match</button><button className="btn lineDark" onClick={lose}>Lose a match</button><button className="link" onClick={() => { setLv(0); setRun(0); setHold(false); setSay('Win a match to climb the first step.') }}>Start over</button></div><p role="status"><b>Streak {run}.</b> {say}</p></div>
    <Check />
  </section>
}
/** The records are InteractUp's own, so a person on their team checks the ID. */
function Check() {
  const [id, setId] = useState('')
  return <form className="certcheck" onSubmit={e => { e.preventDefault(); if (id.trim()) window.open(wa(`Hi InteractUp! Please verify this certificate for me. ID: ${id.trim()}`), '_blank', 'noopener') }}><label htmlFor="cert">Check a certificate</label><div className="row"><input id="cert" value={id} onChange={e => setId(e.target.value)} placeholder="IU-CERT-2026-0001" maxLength={40} autoComplete="off" /><button className="btn dark" disabled={!id.trim()}>Ask InteractUp to verify it</button></div><p className="sub">Every certificate has an ID. This opens WhatsApp with your message ready, and their team replies.</p></form>
}
function Post() {
  const [k, setK] = useState(0), [w, setW] = useState(''), [ok, setOk] = useState(false), [ed, setEd] = useState<string | null>(null)
  const text = ed ?? posts[k].make(w.trim() || 'I spoke for a full minute without stopping.')
  const copy = async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2200) } catch { document.querySelector<HTMLTextAreaElement>('#post-text')?.select() } }
  return <section className="band white" id="post"><div className="split"><div><h2 className="h2" data-say>Say it on LinkedIn too</h2><p>Pick what you did, add one honest line, and edit the draft until it sounds like you.</p>
    <div className="opts">{posts.map((p, i) => <button key={p.label} aria-pressed={i === k} onClick={() => { setK(i); setEd(null) }}>{p.label}</button>)}</div>
    <label htmlFor="win">Your win, in one sentence</label><input id="win" value={w} onChange={e => { setW(e.target.value); setEd(null) }} placeholder="I spoke for a full minute without stopping." maxLength={160} /></div>
    <div className="bubble draft"><textarea id="post-text" aria-label="Your post" value={text} onChange={e => setEd(e.target.value)} rows={13} /><div className="row"><button className="btn coral" onClick={copy}>{ok ? 'Copied' : 'Copy the post'}</button><Out className="btn lineDark" href="https://www.linkedin.com/feed/">Open LinkedIn <Arrow /></Out></div></div></div></section>
}
export default function Speak() {
  return <Page label="Speak"><Booth />
    <section className="band coralbg over"><h2 className="h2" data-say>Ready for a real room?</h2><p className="lead" data-up>These are the formats members play every week.</p><ul className="formats">{formats.map(([t, d]) => <li key={t} tabIndex={0}><b>{t}</b><span>{d}</span></li>)}</ul></section>
    <Ladder /><Post /></Page>
}
