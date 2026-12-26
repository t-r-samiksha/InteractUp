import { useCallback, useEffect, useRef, useState } from 'react'
import { topics } from '../data/speak'
import { analyse, voiceprint, type Result } from '../lib/speech'
import { voice } from '../lib/voice'
import { calm, goTo, gsap } from '../lib/motion'
import { Arrow, MicIcon, VoiceLines } from './Bits'
import { Go, Out } from '../lib/router'

type State = 'ready' | 'asking' | 'count' | 'live' | 'type' | 'done'
const SECS = 30
type Log = { d: string; s: number; w: number | null }
const readLog = (): Log[] => { try { return JSON.parse(localStorage.getItem('iu-voice') ?? '[]') } catch { return [] } }

export function Booth() {
  const [topic, setTopic] = useState(() => { try { return sessionStorage.getItem('topic') || topics[0] } catch { return topics[0] } })
  const [st, setSt] = useState<State>('ready'), [left, setLeft] = useState(SECS), [n, setN] = useState(3), [text, setText] = useState(''), [typed, setTyped] = useState(''), [res, setRes] = useState<Result | null>(null), [log, setLog] = useState(readLog), [note, setNote] = useState('')
  const run = useRef({ t0: 0, levels: [] as number[], text: '', timer: 0, rec: null as any, live: false }), ring = useRef<SVGCircleElement>(null), print = useRef<HTMLCanvasElement>(null), card = useRef<HTMLDivElement>(null), tt = useRef<HTMLParagraphElement>(null)

  const quiet = () => { const r = run.current; r.live = false; clearInterval(r.timer); try { r.rec?.stop() } catch {} voice.stop() }
  useEffect(() => quiet, [])
  const newTopic = () => { const k = topics.filter(t => t !== topic); const t = k[Math.floor(Math.random() * k.length)]; if (calm) return setTopic(t); gsap.to(tt.current, { yPercent: -40, autoAlpha: 0, duration: 0.16, onComplete: () => { setTopic(t); gsap.fromTo(tt.current, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'elastic.out(1,.7)' }) } }) }

  const finish = useCallback((r: Result) => {
    setRes(r); setSt('done')
    if (r.words >= 5) { const l = [...readLog(), { d: new Date().toLocaleDateString('en-CA'), s: r.score, w: r.wpm }].slice(-30); try { localStorage.setItem('iu-voice', JSON.stringify(l)) } catch {} setLog(l) }
  }, [])
  const end = useCallback(() => {
    const r = run.current; if (!r.live) return
    const secs = Math.min(SECS, (performance.now() - r.t0) / 1000); quiet()
    setTimeout(() => { const said = r.text.trim(); if (!said) setNote('We could measure your voice, but this browser did not turn it into words. Chrome or Edge gives the full reading.'); finish(analyse(topic, said, secs, r.levels, false)) }, 450)
  }, [topic, finish])

  const start = async () => {
    setNote(''); setRes(null); setText(''); setSt('asking')
    if (!(await voice.start())) { setSt('type'); setNote('We can’t reach a microphone here. Type it the way you would say it, fillers and all.'); return }
    setSt('count')
    for (let k = 3; k > 0; k--) { setN(k); await new Promise(r => setTimeout(r, 750)); if (!voice.live) return }
    const r = run.current; r.levels = []; r.text = ''; r.t0 = performance.now(); r.live = true; setLeft(SECS); setSt('live')
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SR) {
      let base = ''
      const go = () => { const s = new SR(); r.rec = s; s.lang = 'en-IN'; s.continuous = true; s.interimResults = true; let cur = ''; s.onresult = (e: any) => { cur = [...e.results].map((x: any) => x[0].transcript).join(' '); r.text = `${base} ${cur}`; setText(r.text) }; s.onend = () => { base = `${base} ${cur}`; if (r.live) { try { go() } catch {} } }; s.onerror = (e: any) => { if (e.error === 'not-allowed' || e.error === 'network' || e.error === 'service-not-allowed') s.onend = null }; s.start() }
      try { go() } catch {}
    }
    r.timer = window.setInterval(() => { r.levels.push(voice.level); const s = (performance.now() - r.t0) / 1000; setLeft(Math.max(0, Math.ceil(SECS - s))); ring.current?.style.setProperty('stroke-dashoffset', String(Math.min(1, s / SECS))); if (s >= SECS) end() }, 100)
  }
  useEffect(() => {
    if (st !== 'done' || !res) return
    voiceprint(print.current!, res); goTo(card.current!, -90)
    if (!calm) { gsap.from(card.current!.querySelectorAll('[data-b]'), { scaleX: 0, transformOrigin: '0 50%', duration: 1.1, stagger: 0.09, ease: 'expo.out', delay: 0.35 }); gsap.from(print.current, { rotate: -9, y: 70, autoAlpha: 0, duration: 1.2, ease: 'expo.out', delay: 0.1 }) }
  }, [st, res])
  const save = () => print.current!.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'my-voiceprint.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000) })
  const again = (same: boolean) => { if (!same) newTopic(); setSt('ready'); setRes(null); setText(''); setTyped(''); setNote(''); goTo('booth', 0) }
  const days = new Set(log.map(l => l.d)).size, best = Math.max(0, ...log.map(l => l.s))
  const share = res && `I spoke for 30 seconds on "${res.topic}" in the InteractUp booth${res.score ? ` and scored ${res.score}/100` : ''}. Your turn.`

  return <>
    <section id="booth" className={`booth s-${st}`}>
      <VoiceLines color="#ff4b33" count={17} tall={0.62} />
      <div className="boothin">
        <h1 className="boothtitle">Speak for 30 seconds</h1>
        <p ref={tt} className="topic">{topic}</p>
        <div className="ctl">
          {(st === 'ready' || st === 'asking') && <><button className="bigmic" onClick={start} disabled={st === 'asking'}><MicIcon /><span>{st === 'asking' ? 'Allow the mic' : 'Start'}</span></button><div className="row"><button className="btn line" onClick={newTopic}>Another topic</button><button className="btn line" onClick={() => { setNote(''); setSt('type') }}>Type instead</button></div></>}
          {st === 'count' && <div className="count" key={n} aria-live="assertive">{n}</div>}
          {st === 'live' && <><button className="bigmic rec" onClick={end} aria-label="Finish early"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" pathLength="1" /><circle ref={ring} className="p" cx="60" cy="60" r="56" pathLength="1" /></svg><b>{left}</b><span>Finish</span></button><p className="cap" aria-live="off">{text.trim() ? text.trim().split(' ').slice(-22).join(' ') : 'Go. Say the first thing you think.'}</p></>}
          {st === 'type' && <form className="typer" onSubmit={e => { e.preventDefault(); finish(analyse(topic, typed, 0, [], true)) }}><textarea id="typed" value={typed} onChange={e => { setTyped(e.target.value); voice.poke(0.6) }} rows={4} placeholder="So, um, I think…" aria-label="Your speech" autoFocus /><div className="row"><button className="btn coral" disabled={!typed.trim()}>Read it back to me <Arrow /></button><button type="button" className="btn line" onClick={() => setSt('ready')}>Back to the mic</button></div></form>}
        </div>
        <p className="note" role="status">{st === 'done' ? '' : note || (st === 'ready' ? 'We never store your audio. Your browser turns speech into text, and some browsers use their own online service for that.' : '')}</p>
      </div>
    </section>
    {res && <section className="band pink over result" ref={card}><div className="resgrid">
      <div className="print"><canvas ref={print} role="img" aria-label="Your voiceprint poster" /><div className="row"><button className="btn dark" onClick={save}>Save your voiceprint</button><Out className="btn lineDark" href={`https://wa.me/?text=${encodeURIComponent(share!)}`}>Dare a friend</Out></div></div>
      <div><h2 className="h2">{res.words < 5 ? 'That was a start.' : res.score >= 80 ? 'They would listen to you.' : res.score >= 55 ? 'You have something here.' : 'The hard part is done.'}</h2><p className="tip">{res.tip}</p>
        <div className="bars">{res.parts.map(([k, v, m, w]) => <div key={k}><p><b>{k}</b><span>{v} of {m}</span></p><div className="bar"><i data-b style={{ width: `${(v / m) * 100}%` }} /></div><p className="why">{w}</p></div>)}</div>
        {!!res.fill.length && <p className="caught">Caught: {res.fill.map(([f, c]) => <span key={f} className="um">{f}{c > 1 ? ` × ${c}` : ''}</span>)}</p>}
        {note && <p className="note">{note}</p>}
        {res.text && <details><summary>What we heard<i /></summary><p>{res.text}</p></details>}
        <p className="logline">{log.length ? `${log.length} ${log.length === 1 ? 'attempt' : 'attempts'} on ${days} ${days === 1 ? 'day' : 'days'}. Best score: ${best}. Saved only on this device.` : ''}</p>
        <div className="row"><button className="btn dark" onClick={() => again(true)}>Try it again</button><button className="btn lineDark" onClick={() => again(false)}>New topic</button><Go className="btn lineDark" to="circles" at="ring">Practise with people</Go></div></div>
    </div></section>}
  </>
}
