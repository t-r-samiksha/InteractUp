import { useCallback, useEffect, useRef, useState } from 'react'
import { drills, spots, starters, tour, type Drill, type Spot } from '../data/mika'
import { awake, canHear, forget, hear, review, talk, think, type Heard, type Reply, type Turn } from '../lib/mika'
import type { Mika3D, Mood } from '../stage/Mika3D'
import { useGo } from '../lib/router'
import { calm, gsap } from '../lib/motion'
import { voice } from '../lib/voice'
import { Arrow, MicIcon } from './Bits'
import { Out } from '../lib/router'

/** Mika's face as a drawing: used on the button, and when 3D is not available. */
function Face({ look = true }: { look?: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (!look || calm) return
    const mv = (e: PointerEvent) => { const b = ref.current!.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 160); ref.current!.style.setProperty('--ex', `${(dx / d) * m * 4}px`); ref.current!.style.setProperty('--ey', `${(dy / d) * m * 4}px`) }
    addEventListener('pointermove', mv, { passive: true }); return () => removeEventListener('pointermove', mv)
  }, [look])
  return <svg ref={ref} viewBox="0 0 100 100" className="mface" aria-hidden="true">
    <defs><pattern id="mesh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#e9c9cb" /><path d="M0 0H7M0 0V7" stroke="#fff" strokeWidth="3.400" /></pattern></defs>
    <path d="M27 70H73L67 100H33Z" fill="#ff4b33" /><circle cx="50" cy="43" r="36" fill="url(#mesh)" /><rect x="24" y="68" width="52" height="8" rx="4" fill="#fff" />
    <g className="meyes"><ellipse cx="37" cy="37" rx="10" ry="12" fill="#fff" /><ellipse cx="63" cy="37" rx="10" ry="12" fill="#fff" /><g className="mpup"><circle cx="37" cy="37" r="5.500" fill="#2b0616" /><circle cx="63" cy="37" r="5.500" fill="#2b0616" /></g></g>
    <path d="M41 56q9 8 18 0" fill="none" stroke="#2b0616" strokeWidth="3.600" strokeLinecap="round" />
  </svg>
}

type Line = Turn & { r?: Reply }
type Job = { kind: 'tour'; i: number } | { kind: Drill; i: number; marks: number[] } | null
const hello = 'Hi, I’m Mika. Talk to me or type. I can answer questions, walk you around, or help you practise.'

export function Mika({ page }: { page: string }) {
  const go = useGo(), goNow = useRef(go); goNow.current = go
  const [open, setOpen] = useState(false), [small, setSmall] = useState(false), [log, setLog] = useState<Line[]>([]), [q, setQ] = useState(''), [mood, setMood] = useState<Mood>('wave'), [on, setOn] = useState(false), [busy, setBusy] = useState(false), [note, setNote] = useState(''), [ai, setAi] = useState(false), [job, setJobS] = useState<Job>(null), [flat, setFlat] = useState(false), [ready, setReady] = useState(false), [said, setSaid] = useState(1e9), [nudge, setNudge] = useState(false)
  const [sound, setSound] = useState(() => { try { return localStorage.getItem('mika-sound') !== 'off' } catch { return true } })
  const cv = useRef<HTMLCanvasElement>(null), body = useRef<Mika3D | null>(null), list = useRef<HTMLDivElement>(null), inp = useRef<HTMLInputElement>(null), btn = useRef<HTMLButtonElement>(null)
  const ear = useRef<{ stop: () => void; drop: () => void } | null>(null), stop = useRef<AbortController | null>(null), turn = useRef(0), jobR = useRef<Job>(null), logR = useRef<Line[]>([]), snd = useRef(sound), isOpen = useRef(false), wait = useRef(0)
  snd.current = sound
  const setJob = (j: Job) => { jobR.current = j; setJobS(j) }
  const push = (l: Line) => { logR.current = [...logR.current, l].slice(-40); setLog(logR.current) }

  // the 3D body only exists while the panel is open
  useEffect(() => {
    if (!open || flat) return
    let dead = false, m: Mika3D | undefined
    const tick = (_: number, d: number) => { if (!document.hidden) m?.frame(Math.min(0.05, d / 1000)) }
    import('../stage/Mika3D').then(x => { if (dead) return; m = new x.Mika3D(cv.current!); body.current = m; m.frame(0.001); setReady(true); gsap.ticker.add(tick) }).catch(() => { if (!dead) setFlat(true) })
    return () => { dead = true; gsap.ticker.remove(tick); m?.dispose(); body.current = null; setReady(false) }
  }, [open, flat])
  useEffect(() => { const f = (_: number, d: number) => talk.tick(Math.min(0.05, d / 1000)); gsap.ticker.add(f); return () => { gsap.ticker.remove(f); talk.stop(); ear.current?.drop(); clearTimeout(wait.current) } }, [])
  useEffect(() => { if (body.current) body.current.mood = mood })
  useEffect(() => { const l = list.current; if (l) l.scrollTo({ top: l.scrollHeight, behavior: calm ? 'auto' : 'smooth' }) }, [log, small, busy])
  // says hello as soon as the curtain is open, then steps back
  useEffect(() => { const t = setTimeout(() => { if (!isOpen.current) setNudge(true) }, calm ? 600 : 1700); return () => clearTimeout(t) }, [])
  useEffect(() => { if (!nudge) return; const t = setTimeout(() => setNudge(false), 12000), y = scrollY, f = () => { if (Math.abs(scrollY - y) > innerHeight * 0.4) setNudge(false) }; addEventListener('scroll', f, { passive: true }); return () => { clearTimeout(t); removeEventListener('scroll', f) } }, [nudge])

  const hush = () => { turn.current++; clearTimeout(wait.current); talk.stop(); ear.current?.drop(); ear.current = null; stop.current?.abort(); setOn(false); setBusy(false); setSaid(1e9) }
  /** Says a line. Resolves true only if nobody interrupted. */
  const speak = async (r: Reply, m: Mood = 'talk') => {
    const me = turn.current
    push({ role: 'assistant', content: r.say, r }); setMood(m); setSaid(0)
    const ok = await talk.say(r.say, snd.current, n => { if (me === turn.current) setSaid(n) })
    if (me !== turn.current) return false
    setMood('idle'); setSaid(1e9); return ok
  }
  const walk = (s: Spot) => { const p = spots[s]; setSmall(true); goNow.current(p.page, p.at) }

  const stopAt = async (i: number) => {
    hush(); const me = turn.current; setJob({ kind: 'tour', i }); setMood('point'); walk(tour[i].go)
    await new Promise(r => (wait.current = window.setTimeout(r, calm ? 500 : 1900))); if (me !== turn.current) return
    const end = i === tour.length - 1
    if (!(await speak({ say: tour[i].say, chips: end ? ['Try the booth', 'Find my circle', 'Practise an interview'] : undefined }, end ? 'wave' : 'talk'))) return
    if (end) { setJob(null); setSmall(false); return }
    wait.current = window.setTimeout(() => { if (me === turn.current) stopAt(i + 1) }, 2600)
  }
  const drill = async (kind: Drill) => { hush(); setSmall(false); setJob({ kind, i: 0, marks: [] }); const me = turn.current; if (await speak({ say: `Let’s practise ${drills[kind].label}. Three questions. ${canHear ? 'Press the mic to answer, and press it again when you finish.' : 'Type your answers the way you would say them.'} First one. ${drills[kind].qs[0]}` }) && me === turn.current && matchMedia('(pointer: fine)').matches) inp.current?.focus({ preventScroll: true }) }
  const answer = async (a: string, secs: number) => {
    const j = jobR.current; if (!j || j.kind === 'tour') return
    hush(); const me = turn.current, qs = drills[j.kind].qs, r = review(a, secs); push({ role: 'user', content: a }); setBusy(true); setMood('think')
    let say = r.say
    if (ai) { const c = (stop.current = new AbortController()), x = await think([{ role: 'user', content: `We are practising ${drills[j.kind].label}. You asked: "${qs[j.i]}" My answer: "${a}"\nGive me feedback in two short sentences: what worked and one specific change. Do not ask another question.` }], c.signal); if (me !== turn.current) return; if (x.link) { setBusy(false); setJob(null); speak(x); return } if (x.say) say = x.say }
    else await new Promise(f => setTimeout(f, 600))
    if (me !== turn.current) return
    setBusy(false); const marks = [...j.marks, r.good], i = j.i + 1
    if (i < qs.length) { setJob({ kind: j.kind, i, marks }); await speak({ say: `${say} Next question. ${qs[i]}` }); return }
    setJob(null); const best = marks.indexOf(Math.max(...marks)) + 1
    await speak({ say: `${say} That was all three, and answer ${best} was your strongest. Do this once a week with real people and it stops being scary.`, chips: ['Practise an interview', 'How do I join?', 'Try the booth'], go: 'circles' })
  }

  const ask = async (text: string, byVoice = false, secs = 0) => {
    const t = text.trim().slice(0, 1200); if (!t) return
    setQ(''); setNote('')
    if (jobR.current && jobR.current.kind !== 'tour' && !/^(stop|quit|exit|cancel)\b/i.test(t)) return answer(t, secs)
    hush(); setJob(null); push({ role: 'user', content: t }); setBusy(true); setMood('think')
    if (/^(stop|quit|exit|cancel)\b/i.test(t)) { setBusy(false); speak({ say: 'Stopped. What next?', chips: starters.slice(0, 3) }); return }
    if (/^try the booth$/i.test(t)) { setBusy(false); setMood('point'); walk('booth'); speak({ say: 'Thirty seconds, one surprise topic. I will be quiet so you can shine.' }); return }
    if (/^find my circle$/i.test(t)) { setBusy(false); walk('match'); speak({ say: 'Three questions. Answer with your gut, not your CV.' }); return }
    const me = turn.current, c = (stop.current = new AbortController())
    const r = await think(logR.current.map(({ role, content }) => ({ role, content })), c.signal); if (me !== turn.current) return
    setBusy(false)
    if (r.act === 'tour') return void stopAt(0)
    if (r.act) return void drill(r.act)
    if (r.go && r.now) walk(r.go)
    const ok = await speak(r)
    if (ok && byVoice && isOpen.current && me === turn.current) listen()
  }
  const askNow = useRef(ask); askNow.current = ask

  const listen = () => {
    if (on) { ear.current?.stop(); return }
    if (!canHear) { setNote('This browser cannot turn speech into text. Typing works just as well.'); return }
    hush(); if (voice.live) voice.stop()
    const long = !!jobR.current && jobR.current.kind !== 'tour'
    setOn(true); setNote(''); setMood('hear')
    ear.current = hear(long, setQ, (h: Heard) => {
      ear.current = null; setOn(false); setMood('idle')
      if (h.text) { askNow.current(h.text, true, h.secs); return }
      setNote(h.error === 'not-allowed' || h.error === 'service-not-allowed' ? 'The microphone is blocked. Allow it in your browser, or type instead.' : h.error === 'network' ? 'Speech to text is not reachable. Type instead.' : 'I didn’t catch that. Press the mic to try again.')
    })
  }

  const show = useCallback(async () => {
    isOpen.current = true; setOpen(true); setNudge(false); setSmall(false); awake().then(setAi)
    requestAnimationFrame(() => (matchMedia('(pointer: fine)').matches ? inp.current : list.current)?.focus({ preventScroll: true }))
    if (!logR.current.length) { setMood('wave'); speak({ say: hello, chips: starters }, 'wave') }
  }, [])
  const hide = () => { hush(); isOpen.current = false; setJob(null); setOpen(false); setQ(''); setNote(''); requestAnimationFrame(() => btn.current?.focus({ preventScroll: true })) }
  const fresh = () => { hush(); setJob(null); forget(); logR.current = []; setLog([]); setNote(''); speak({ say: 'Clean slate. What is on your mind?', chips: starters }, 'wave') }
  const mute = () => { const v = !sound; setSound(v); snd.current = v; if (!v) { try { speechSynthesis.cancel() } catch {} } try { localStorage.setItem('mika-sound', v ? 'on' : 'off') } catch {} }

  // the booth needs a quiet room
  useEffect(() => voice.sub(() => { if (voice.live && isOpen.current) { hush(); setMood('hear') } }), [])
  useEffect(() => { const f = () => show(); addEventListener('mika', f); return () => removeEventListener('mika', f) }, [show])

  const lastA = log.map(l => l.role).lastIndexOf('assistant'), cur = log[lastA], touring = job?.kind === 'tour', asking = job && !touring
  const line = (l: Line, i: number) => i === lastA && said < l.content.length ? <>{l.content.slice(0, said)}<span className="soon">{l.content.slice(said)}</span></> : l.content
  if (!open) return <div className={`mfab p-${page}`}>{nudge && page !== 'floor' && <div className="mhi"><button onClick={show}><b>Hi, I’m Mika.</b><span>Ask me anything<em>, or let me show you around</em>.</span></button><button className="mhix" onClick={() => setNudge(false)} aria-label="Dismiss Mika’s hello"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg></button></div>}<button ref={btn} className={`mbtn ${nudge ? 'hey' : ''}`} onClick={show} aria-label="Talk to Mika, the site guide"><Face /></button></div>
  return <section className={`mika ${small ? 'small' : ''} m-${mood}`} role="dialog" aria-label="Mika, the site guide" data-lenis-prevent onKeyDown={e => e.key === 'Escape' && hide()}>
    <div className="mstage" onClick={() => small && setSmall(false)}>
      {!ready && <Face />}{!flat && <canvas ref={cv} className={ready ? 'in' : ''} aria-hidden="true" />}
      <div className="mtop"><b>Mika</b><div>
        {small ? <button onClick={e => { e.stopPropagation(); setSmall(false) }} aria-label="Make Mika bigger"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg></button> : <button onClick={fresh} aria-label="Start a new conversation"><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 107-7H7M10 1.500L6.500 5 10 8.500" /></svg></button>}
        <button onClick={e => { e.stopPropagation(); mute() }} aria-pressed={!sound} aria-label="Mute Mika"><svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" />{sound ? <path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a8 8 0 010 11" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}</svg></button>
        <button onClick={e => { e.stopPropagation(); hide() }} aria-label="Close Mika"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div></div>
      {touring && <p className="mstep">Stop {job.i + 1} of {tour.length}</p>}{asking && <p className="mstep">Question {job.i + 1} of 3</p>}
    </div>
    {small ? <p className="mcap">{cur && line(cur, lastA)}</p>
      : <div className="mlog" ref={list} tabIndex={0} aria-label="Conversation">{log.map((l, i) => <div key={i} className={l.role === 'user' ? 'me' : 'it'}><p>{line(l, i)}</p>
        {i === log.length - 1 && l.r && (l.r.link || (l.r.go && !l.r.now)) && <div className="macts">{l.r.link && <Out className="btn coral" href={l.r.link.url}>{l.r.link.t}</Out>}{l.r.go && !l.r.now && <button className="btn dark" onClick={() => { hush(); setMood('point'); walk(l.r!.go!) }}>Go to {spots[l.r.go].label}</button>}</div>}</div>)}
        {busy && <div className="it dots" aria-hidden="true"><i /><i /><i /></div>}</div>}
    <p className="sr" role="status">{busy ? 'Mika is thinking' : said >= 1e9 ? cur?.content : ''}</p>
    {touring ? <div className="mtour"><button className="btn dark" onClick={() => stopAt(job.i + 1)} disabled={job.i >= tour.length - 1}>Next stop <Arrow /></button><button className="btn lineDark" onClick={() => { hush(); setJob(null); setSmall(false); setMood('idle') }}>Stop the tour</button></div>
      : <div className="mfoot">
        {!small && !busy && !on && !asking && !!log[log.length - 1]?.r?.chips?.length && <div className="mchips">{log[log.length - 1].r!.chips!.map(c => <button key={c} onClick={() => ask(c)}>{c}</button>)}</div>}
        {asking && !busy && <div className="mchips"><button onClick={() => ask('Stop')}>Stop practising</button></div>}
        <form onSubmit={e => { e.preventDefault(); if (on) { ear.current?.stop(); return } ask(q) }}>
          <input ref={inp} value={q} onChange={e => { setQ(e.target.value); if (on) { ear.current?.drop(); ear.current = null; setOn(false); setMood('idle') } }} maxLength={1200} placeholder={on ? 'Listening…' : asking ? 'Your answer…' : 'Ask Mika anything'} aria-label="Message Mika" autoComplete="off" />
          {q.trim() && !on ? <button className="msend" aria-label="Send"><Arrow /></button> : <button type="button" className={`msend ${on ? 'on' : ''}`} onClick={listen} aria-label={on ? 'Finish speaking' : 'Speak to Mika'}><MicIcon /></button>}
        </form>
        {!small && <p className="mnote" role="status">{note || (ai ? 'Replies are written by an AI on Groq and can be wrong. Your browser turns speech into text.' : 'Answers come from this site. Your browser turns speech into text.')}</p>}</div>}
  </section>
}
