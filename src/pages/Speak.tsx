import { useState } from 'react'
import { Arrow, Page } from '../components/Bits'
import { Arena } from '../components/Arena'
import { Booth } from '../components/Booth'
import { Ladder } from '../components/Ladder'
import { Out } from '../lib/router'
import { formats, posts } from '../data/speak'

function Post() {
  const [k, setK] = useState(0), [w, setW] = useState(''), [ok, setOk] = useState(false), [ed, setEd] = useState<string | null>(null)
  const text = ed ?? posts[k].make(w.trim() || 'I spoke for a full minute without stopping.')
  const copy = async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2200) } catch { document.querySelector<HTMLTextAreaElement>('#post-text')?.select() } }
  return <section className="band white" id="post"><div className="split"><div><h2 className="h2" data-say>LinkedIn post builder</h2><p>Pick what you did, add one honest line, and edit the draft until it sounds like you.</p>
    <div className="opts">{posts.map((p, i) => <button key={p.label} aria-pressed={i === k} onClick={() => { setK(i); setEd(null) }}>{p.label}</button>)}</div>
    <label htmlFor="win">Your win, in one sentence</label><input id="win" value={w} onChange={e => { setW(e.target.value); setEd(null) }} placeholder="I spoke for a full minute without stopping." maxLength={160} /></div>
    <div className="bubble draft"><textarea id="post-text" aria-label="Your post" value={text} onChange={e => setEd(e.target.value)} rows={13} /><div className="row"><button className="btn coral" onClick={copy}>{ok ? 'Copied' : 'Copy the post'}</button><Out className="btn lineDark" href="https://www.linkedin.com/feed/">Open LinkedIn <Arrow /></Out></div></div></div></section>
}
export default function Speak() {
  return <Page label="Speak"><Booth />
    <section className="band coralbg over"><h2 className="h2" data-say>What members practise every week</h2><p className="lead" data-up>Six kinds of speaking round, from one minute to a full debate.</p><ul className="formats">{formats.map(([t, d]) => <li key={t} tabIndex={0}><b>{t}</b><span>{d}</span></li>)}</ul></section>
    <Ladder /><Arena /><Post /></Page>
}
