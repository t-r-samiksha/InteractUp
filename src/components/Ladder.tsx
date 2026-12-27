import { useState } from 'react'
import { levels, minWords } from '../data/speak'
import { wa } from '../data/links'
import { Go } from '../lib/router'
import { certId, drawCert, isPractice, readCert, startOver, target, useRank } from '../lib/rank'
import { Arrow, MicIcon } from './Bits'

export function Ladder() {
  const r = useRank(), top = r.lv === levels.length - 1, [name, setName] = useState(''), e = r.earned[r.lv]
  const goal = r.hold ? `Score ${target(r)} or more to defend ${levels[r.lv]}.` : top ? `Score ${target(r)} or more to keep your streak.` : `Score ${target(r)} or more to reach ${levels[r.lv + 1]}.`
  return <section className="band lemonbg" id="ladder"><div className="headrow"><h2 className="h2" data-say>Win contests, earn certificates</h2><p>Speakers at InteractUp climb six levels. Win and you move up, with a certificate for each level. Lose and you stay where you are. Practise the same climb here with your own voice.</p></div>
    <div className="ladder" role="img" aria-label={`Your practice level is ${levels[r.lv]}. The levels are ${levels.join(', ')}.`}>{levels.map((l, i) => <div key={l} className={`step ${i <= r.lv ? 'lit' : ''} ${i === r.lv ? 'here' : ''}`} style={{ height: `${18 + i * 13.5}%` }}><b>{l}</b>{i === r.lv && <i className={r.hold ? 'hold' : ''} />}</div>)}</div>
    <div className="climb"><div><h3>Your practice level: {levels[r.lv]}</h3><p role="status">{r.say || 'Speak for 30 seconds on a surprise topic and get a score out of 100.'}</p><p><b>Next:</b> {goal} Use at least {minWords} words.{r.streak > 1 && ` You have won ${r.streak} rounds in a row.`}</p>
      <div className="row"><Go className="btn dark" to="speak" at="booth"><MicIcon />Start a round</Go>{(r.lv > 0 || !!r.say) && <button className="link" onClick={() => { if (confirm('Clear your practice level, certificates and map on this device?')) startOver() }}>Start over</button>}</div></div>
      {e ? <form className="getcert" onSubmit={x => { x.preventDefault(); if (name.trim()) drawCert(r.lv, e, name) }}><h3>Your {levels[r.lv]} certificate</h3><label htmlFor="certname">Name to print on it</label><div className="row"><input id="certname" value={name} onChange={x => setName(x.target.value)} maxLength={48} autoComplete="name" /><button className="btn dark" disabled={!name.trim()}>Download</button></div>{!!name.trim() && <p className="sub">ID: {certId(r.lv, e, name)}</p>}</form>
        : <div className="getcert"><h3>Your certificate</h3><p>Win your first round and you can download a practice certificate with your name, score and an ID.</p></div>}</div>
    <p className="real">Practice levels are only for this site. To earn an official InteractUp certificate, enter one of the <Go to="home" at="events">upcoming events</Go>.</p>
    <Check />
  </section>
}
/** Practice IDs are checked here. Official records are InteractUp's own, so a person on their team checks those. */
function Check() {
  const [id, setId] = useState(''), [name, setName] = useState(''), [res, setRes] = useState<string>(''), mine = isPractice(id)
  const go = () => {
    if (!mine) { window.open(wa(`Hi InteractUp! Please verify this certificate for me. ID: ${id.trim()}`), '_blank', 'noopener'); return }
    const c = readCert(id, name); setRes(c ? `This ID matches. ${name.trim()} reached ${c.level} with ${c.score} out of 100 on ${c.day}. It is a practice certificate.` : 'This ID and name do not match. Check both and type them exactly as printed.')
  }
  return <form className="certcheck" onSubmit={e => { e.preventDefault(); go() }}><h3>Check a certificate</h3><div className="row"><div><label htmlFor="cert">Certificate ID</label><input id="cert" value={id} onChange={e => { setId(e.target.value); setRes('') }} maxLength={40} autoComplete="off" /></div>{mine && <div><label htmlFor="certwho">Name on it</label><input id="certwho" value={name} onChange={e => { setName(e.target.value); setRes('') }} maxLength={48} autoComplete="off" /></div>}<button className="btn dark" disabled={!id.trim() || (mine && !name.trim())}>{mine ? 'Check it now' : <>Ask InteractUp to verify it <Arrow /></>}</button></div><p role="status">{res}</p><p className="sub">Practice IDs start with PR and are checked here. For an official certificate, this opens WhatsApp with your message ready, and the InteractUp team replies.</p></form>
}
