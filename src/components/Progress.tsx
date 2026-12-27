import { useEffect, useState } from 'react'
import { Go } from '../lib/router'
import { clearMonth, drawMonth, plan, readMonth } from '../lib/month'
import { readLog, type Log } from '../lib/speeches'
import { Out } from '../lib/router'
import { wa } from '../data/links'

const day = (d: string) => new Date(d + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
/** The first speech beside the latest. Both come from this device. */
export function ThenNow() {
  const [log, setLog] = useState<Log[]>([])
  useEffect(() => setLog(readLog()), [])
  const a = log[0], b = log[log.length - 1]
  if (!a) return <div className="tn empty"><h3>Then and now</h3><p>Speak once and it is saved here. Speak again next week and see what changed.</p><Go className="btn dark" to="speak">Record the first one</Go></div>
  const col = (t: string, x: Log) => <div><b>{t}</b><span>{day(x.d)}</span><dl><div><dt>Score</dt><dd>{x.s}</dd></div><div><dt>Words a minute</dt><dd>{x.w ?? 'typed'}</dd></div><div><dt>Filler words</dt><dd>{x.f ?? 'not saved'}</dd></div></dl></div>
  const up = b.s - a.s
  return <div className="tn"><h3>Then and now</h3><div className="tncols">{col('Your first', a)}{log.length > 1 ? col('Your latest', b) : <div className="wait"><b>Your latest</b><p>Speak once more to fill this side.</p></div>}</div>
    {log.length > 1 && <p>{up > 0 ? `You are ${up} points up since you started.` : up === 0 ? 'Same score as the day you started. Try a new topic.' : `${-up} points under your first. One round does not decide anything, so go again.`}</p>}
    <Go className="btn dark" to="speak">Speak again</Go></div>
}
export function Ticket({ answers, quiet }: { answers: string[]; quiet?: boolean }) {
  const p = plan(answers)
  return <div className="ticket"><h3>Your first month</h3><ol>
    <li><small>Week 1</small><b>{p.practice.t}</b><Go className="link" to={p.practice.to} at={p.practice.at}>Start it here</Go></li>
    <li><small>Week 2</small><b>Join {p.circle.name}</b>{quiet ? <Go className="link" to="circles" at="ring">See the circle</Go> : <span>{p.circle.rhythm}</span>}</li>
    <li><small>Weeks 3 and 4</small><b>Come to: {p.event.title}</b><Go className="link" to="events" at={`e-${p.event.id}`}>See the event</Go></li></ol>
    <div className="row"><Out className="btn dark" href={wa(`Hi InteractUp! I am new. I would like to join ${p.circle.name} and come to: ${p.event.title}. What are the next dates?`)}>Send it on WhatsApp</Out><button className="btn lineDark" onClick={() => drawMonth(answers)}>Save as a picture</button></div></div>
}
export function Month() {
  const [a, setA] = useState<string[] | null>(null)
  useEffect(() => setA(readMonth()), [])
  if (!a) return <div className="tn empty"><h3>Your first month</h3><p>Answer three questions in Circles. You get a practice, a circle and an event, in order.</p><Go className="btn dark" to="circles" at="match">Make my plan</Go></div>
  return <div><Ticket answers={a} quiet /><button className="link" onClick={() => { clearMonth(); setA(null) }}>Remove this plan</button></div>
}
