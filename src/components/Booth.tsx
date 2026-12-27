import { useCallback, useEffect, useRef, useState } from 'react'
import { topics } from '../data/speak'
import { analyse, voiceprint, type Result } from '../lib/speech'
import { voice } from '../lib/voice'
import { calm, goTo, gsap, painted } from '../lib/motion'
import { Arrow, MicIcon, Show3D, Still } from './Bits'
import { Go, Out, href } from '../lib/router'
import type HallScene from '../stage/Hall'
import type { Room } from '../stage/Hall'
import { usePlaying, useScene } from '../lib/scene'
import { applause } from '../lib/sound'
import { stamp } from '../lib/pass'
import { round, useRank } from '../lib/rank'

type State = 'ready' | 'asking' | 'count' | 'live' | 'type' | 'done'
const SECS = 30
const rooms: [Room, string][] = [[4, '4 friends'], [12, 'A circle of 12'], [120, 'Full hall']]
/** A dare arrives in the link: the topic and the score to beat. */
const readDare = () => { const q = new URLSearchParams(location.search || location.hash.split('?')[1] || ''), t = (q.get('dare') ?? '').trim().slice(0, 120), s = Number(q.get('score')); return t ? { t, s: Number.isFinite(s) ? Math.min(100, Math.max(0, Math.round(s))) : 0 } : null }
type Log = { d: string; s: number; w: number | null }
const readLog = (): Log[] => { try { return JSON.parse(localStorage.getItem('iu-voice') ?? '[]') } catch { return [] } }

export function Booth() {
  const [dare] = useState(readDare), [room, setRoom] = useState<Room>(12), [kept, setKept] = useState<number | null>(null)
  const [cv, hall, ok, load] = useScene<HallScene>(() => import('../stage/Hall'), s => { if (where.current !== 12) s.enter(where.current); if (run.current.live) s.begin() }), where = useRef<Room>(12), ums = useRef(0)
  const [topic, setTopic] = useState(() => { return dare?.t ?? ((painted.on && document.querySelector('.topic')?.textContent) || topics[Math.floor(Math.random() * topics.length)]) })
  const [st, setSt] = useState<State>('ready'), [left, setLeft] = useState(SECS), [n, setN] = useState(3), [text, setText] = useState(''), [typed, setTyped] = useState(''), [res, setRes] = useState<Result | null>(null), [log, setLog] = useState(readLog), [note, setNote] = useState('')
  const run = useRef({ t0: 0, levels: [] as number[], text: '', timer: 0, rec: null as any, live: false }), ring = useRef<SVGCircleElement>(null), print = useRef<HTMLCanvasElement>(null), card = useRef<HTMLDivElement>(null), tt = useRef<HTMLParagraphElement>(null)

  const rank = useRank()
  const quiet = () => { const r = run.current; r.live = false; clearInterval(r.timer); try { r.rec?.stop() } catch {} voice.stop() }
  useEffect(() => quiet, [])
  usePlaying(st === 'live' || st === 'count')
  const pickRoom = (r: Room) => { setRoom(r); where.current = r; hall.current?.enter(r) }
  useEffect(() => { const h = hall.current; if (h && st !== 'live' && st !== 'done') h.act = st === 'count' ? 'hush' : 'idle' }, [st, ok])
  const newTopic = () => { const k = topics.filter(t => t !== topic); const t = k[Math.floor(Math.random() * k.length)]; if (calm) return setTopic(t); gsap.to(tt.current, { yPercent: -40, autoAlpha: 0, duration: 0.16, onComplete: () => { setTopic(t); gsap.fromTo(tt.current, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'elastic.out(1,.7)' }) } }) }

  const finish = useCallback((r: Result) => {
    setRes(r); setSt('done'); if (r.words >= 5) { stamp('speak'); round(r) }
    const h = hall.current; if (h) { setKept(r.typed || !h.kept ? null : h.kept); if (r.words >= 5) { h.finish(r.score / 100); applause(h.room, r.score / 100) } else h.act = 'idle' }
    if (r.words >= 5) { const l = [...readLog(), { d: new Date().toLocaleDateString('en-CA'), s: r.score, w: r.wpm }].slice(-30); try { localStorage.setItem('iu-voice', JSON.stringify(l)) } catch {} setLog(l) }
  }, [])
  const end = useCallback(() => {
    const r = run.current; if (!r.live) return
    const secs = Math.min(SECS, (performance.now() - r.t0) / 1000); quiet()
    setTimeout(() => { const said = r.text.trim(); if (!said) setNote('We could measure your voice, but this browser did not turn it into words. Chrome or Edge gives the full reading.'); finish(analyse(topic, said, secs, r.levels, false)) }, 450)
  }, [topic, finish])

  const start = async () => {
    setKept(null); ums.current = 0; setNote(''); setRes(null); setText(''); setSt('asking')
    if (!(await voice.start())) { setSt('type'); setNote('We can’t reach a microphone here. Type it the way you would say it, fillers and all.'); return }
    setSt('count')
    for (let k = 3; k > 0; k--) { setN(k); await new Promise(r => setTimeout(r, 750)); if (!voice.live) return }
    const r = run.current; r.levels = []; r.text = ''; r.t0 = performance.now(); r.live = true; setLeft(SECS); setSt('live'); hall.current?.begin()
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SR) {
      let base = ''
      const go = () => { const s = new SR(); r.rec = s; s.lang = 'en-IN'; s.continuous = true; s.interimResults = true; let cur = ''; s.onresult = (e: any) => { cur = [...e.results].map((x: any) => x[0].transcript).join(' '); r.text = `${base} ${cur}`; setText(r.text); const u = (r.text.match(/\b(um+|uh+|er+m?|basically|literally|you know)\b/gi) ?? []).length; if (u > ums.current) hall.current?.um(); ums.current = u }; s.onend = () => { base = `${base} ${cur}`; if (r.live) { try { go() } catch {} } }; s.onerror = (e: any) => { if (e.error === 'not-allowed' || e.error === 'network' || e.error === 'service-not-allowed') s.onend = null }; s.start() }
      try { go() } catch {}
    }
    r.timer = window.setInterval(() => { r.levels.push(voice.level); const s = (performance.now() - r.t0) / 1000; setLeft(Math.max(0, Math.ceil(SECS - s))); ring.current?.style.setProperty('stroke-dashoffset', String(Math.min(1, s / SECS))); if (s >= SECS) end() }, 100)
  }
  useEffect(() => {
    if (st !== 'done' || !res) return
    voiceprint(print.current!, res); const go = setTimeout(() => goTo(card.current!, -90), hall.current && !calm && res.words >= 5 ? 2600 : 0)
    if (!calm) { gsap.from(card.current!.querySelectorAll('[data-b]'), { scaleX: 0, transformOrigin: '0 50%', duration: 1.1, stagger: 0.09, ease: 'expo.out', delay: 0.35 }); gsap.from(print.current, { rotate: -9, y: 70, autoAlpha: 0, duration: 1.2, ease: 'expo.out', delay: 0.1 }) }
    return () => clearTimeout(go)
  }, [st, res])
  const save = () => print.current!.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'my-speaking-result.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000) })
  const again = (same: boolean) => { if (!same) newTopic(); setSt('ready'); setRes(null); setText(''); setTyped(''); setNote(''); goTo('booth', 0) }
  const days = new Set(log.map(l => l.d)).size, best = Math.max(0, ...log.map(l => l.s))
  const link = res && `${location.origin}${import.meta.env.VITE_HASH ? location.pathname : ''}${href('speak')}?dare=${encodeURIComponent(res.topic)}&score=${res.score}`
  const share = res && `I spoke for 30 seconds on "${res.topic}" in front of ${room} people${res.score ? ` and scored ${res.score}/100` : ''}. I dare you to beat it: ${link}`

  return <>
    <section id="booth" className={`booth s-${st}`}>
      <Still of="hall" gone={ok === 'on'} first /><canvas ref={cv} className={`hall ${ok === 'on' ? 'in' : ''}`} role="img" aria-label="An audience, seen from the stage" />
      {st !== 'live' && <Show3D st={ok} load={load} />}
      <div className="boothin">
        <div className="boothtop"><h1 className="boothtitle">{dare && dare.t === topic && st !== 'live' ? `You have been dared. Beat ${dare.s} out of 100` : 'Speak for 30 seconds'}</h1>
        <p ref={tt} className="topic">{topic}</p>
        {(st === 'ready' || st === 'asking') && <div className="roomrow"><div className="chips" role="group" aria-label="Size of the audience">{rooms.map(([r, l]) => <button key={r} aria-pressed={room === r} onClick={() => pickRoom(r)}>{l}</button>)}</div>{ok !== 'off' && ok !== 'idle' && <p className="react">This audience reacts to your voice. Go quiet and they look at their phones.</p>}</div>}</div>
        <div className="ctl">
          {(st === 'ready' || st === 'asking') && <><button className="bigmic" onClick={start} disabled={st === 'asking'}><MicIcon /><span>{st === 'asking' ? 'Allow the mic' : 'Start'}</span></button><div className="row under"><button className="btn line" onClick={newTopic}>Another topic</button><button className="btn line" onClick={() => { setNote(''); setSt('type') }}>Type instead</button></div></>}
          {st === 'count' && <div className="count" key={n} aria-live="assertive">{n}</div>}
          {st === 'live' && <><button className="bigmic rec" onClick={end} aria-label="Finish early"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" pathLength="1" /><circle ref={ring} className="p" cx="60" cy="60" r="56" pathLength="1" /></svg><b>{left}</b><span>Finish</span></button><p className="cap" aria-live="off">{text.trim() ? text.trim().split(' ').slice(-22).join(' ') : 'Go. Say the first thing you think.'}</p></>}
          {st === 'type' && <form className="typer" onSubmit={e => { e.preventDefault(); finish(analyse(topic, typed, 0, [], true)) }}><textarea id="typed" value={typed} onChange={e => { setTyped(e.target.value); voice.poke(0.6) }} rows={4} placeholder="So, um, I think…" aria-label="Your speech" autoFocus /><div className="row"><button className="btn coral" disabled={!typed.trim()}>Show my result <Arrow /></button><button type="button" className="btn line" onClick={() => setSt('ready')}>Back to the mic</button></div></form>}
        </div>
        <p className="note" role="status">{st === 'done' ? '' : note || (st === 'ready' ? 'We never store your audio. Your browser turns speech into text, and some browsers use their own online service for that.' : '')}</p>
      </div>
    </section>
    {res && <section className="band pink over result" ref={card}><div className="resgrid">
      <div className="print"><canvas ref={print} role="img" aria-label="Your result card" /><div className="row"><button className="btn dark" onClick={save}>Save my result card</button><Out className="btn lineDark" href={`https://wa.me/?text=${encodeURIComponent(share!)}`}>Dare a friend</Out></div></div>
      <div><h2 className="h2">{res.words < 5 ? 'That was a start.' : res.score >= 80 ? 'They would listen to you.' : res.score >= 55 ? 'You have something here.' : 'The hard part is done.'}</h2>{dare && dare.t === res.topic && res.words >= 5 && <p className="lead">{res.score > dare.s ? `You beat the dare, ${res.score} to ${dare.s}.` : `The score to beat is ${dare.s}. You are at ${res.score}.`}</p>}{kept !== null && <p className="lead">On average, {kept}% of the room was with you.</p>}{res.words >= 5 && <p className="lead"><b>{res.score} out of 100.</b> That is the points below, added up and turned into a score out of 100.</p>}{res.words >= 5 && <p className="lvl"><b>Practice level.</b> {rank.say} <Go to="speak" at="ladder">{rank.lv ? 'See my level and certificate' : 'See the levels'}</Go></p>}<p className="tip">{res.tip}</p>
        <div className="bars">{res.parts.map(([k, v, m, w]) => <div key={k}><p><b>{k}</b><span>{v} of {m}</span></p><div className="bar"><i data-b style={{ width: `${(v / m) * 100}%` }} /></div><p className="why">{w}</p></div>)}</div>
        {!!res.fill.length && <p className="caught">Caught: {res.fill.map(([f, c]) => <span key={f} className="um">{f}{c > 1 ? ` × ${c}` : ''}</span>)}</p>}
        {note && <p className="note">{note}</p>}
        {res.text && <details><summary>What we heard<i /></summary><p>{res.text}</p></details>}
        <p className="logline">{log.length ? `${log.length} ${log.length === 1 ? 'attempt' : 'attempts'} on ${days} ${days === 1 ? 'day' : 'days'}. Best score: ${best}. Saved only on this device.` : ''}</p>
        <div className="row"><button className="btn dark" onClick={() => again(true)}>Try it again</button><button className="btn lineDark" onClick={() => again(false)}>New topic</button><Go className="btn lineDark" to="circles" at="ring">Practise with people</Go></div></div>
    </div></section>}
  </>
}
