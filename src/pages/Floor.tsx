import { useEffect, useRef, useState } from 'react'
import type FloorScene from '../stage/Floor'
import { guests, motions, murmurs } from '../data/floor'
import { canHear, hear, inRoom, review, talk, urgent, type Turn } from '../lib/mika'
import { usePlaying, useScene } from '../lib/scene'
import { applause } from '../lib/sound'
import { voice } from '../lib/voice'
import { Arrow, MicIcon, Page } from '../components/Bits'
import { Go } from '../lib/router'

type Mode = 'door' | 'roam' | 'chat' | 'floor'
type Side = { motion: number; mine: boolean; on: boolean[]; turn: number; won: number; end: boolean; tip: string }
const TURNS = 3, idx = (id: string) => guests.findIndex(g => g.id === id)

export default function Floor() {
  const [mode, setMode] = useState<Mode>('door'), [who, setWho] = useState(-1), [near, setNear] = useState(-1), [line, setLine] = useState(''), [said, setSaid] = useState(1e9), [mine, setMine] = useState(''), [chips, setChips] = useState<readonly string[]>([]), [q, setQ] = useState(''), [busy, setBusy] = useState(false), [on, setOn] = useState(false), [note, setNote] = useState(''), [pick, setPick] = useState(-1), [side, setSideS] = useState<Side | null>(null), [mur, setMur] = useState<{ i: number; t: string } | null>(null), [call, setCall] = useState<{ t: string; url: string } | null>(null)
  const [sound, setSound] = useState(() => { try { return localStorage.getItem('mika-sound') !== 'off' } catch { return true } })
  const root = useRef<HTMLDivElement>(null), tags = useRef<HTMLDivElement>(null), inp = useRef<HTMLInputElement>(null), snd = useRef(sound), md = useRef<Mode>(mode), sideR = useRef<Side | null>(null), logs = useRef<Record<string, Turn[]>>({}), step = useRef<Record<string, number>>({}), turn = useRef(0), stop = useRef<AbortController | null>(null), ear = useRef<ReturnType<typeof hear> | null>(null), seen = useRef(false), used = useRef(0)
  snd.current = sound; md.current = mode
  const setSide = (s: Side | null) => { sideR.current = s; setSideS(s) }
  const [cv, scene, ok] = useScene<FloorScene>(() => import('../stage/Floor'), s => {
    s.onNear = setNear
    s.onTags = ts => { const d = tags.current; if (!d) return; ts.forEach((p, i) => { const b = d.children[i] as HTMLElement; b.style.visibility = p.show ? 'visible' : 'hidden'; if (p.show) b.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) translate(-50%,-100%)` }) }
  })
  usePlaying(mode === 'chat' || mode === 'floor' || pick >= 0)

  const hush = () => { turn.current++; talk.stop(); ear.current?.drop(); ear.current = null; stop.current?.abort(); setOn(false); setBusy(false); setSaid(1e9) }
  useEffect(() => { const io = new IntersectionObserver(([e]) => { seen.current = e.intersectionRatio > 0.6 }, { threshold: [0, 0.6, 1] }); io.observe(root.current!); return () => { io.disconnect(); hush() } }, [])
  const speak = async (i: number, t: string) => { const me = turn.current, g = guests[i]; setWho(i); setLine(t); setSaid(0); setMur(null); scene.current?.heed(i); const done = await talk.say(t, snd.current, n => { if (me === turn.current) setSaid(n) }, { pitch: g.pitch, rate: g.rate }); if (me === turn.current) setSaid(1e9); return done && me === turn.current }

  const enter = () => { setMode('roam'); scene.current?.enter(); requestAnimationFrame(() => root.current?.focus({ preventScroll: true })) }
  const leave = () => { hush(); scene.current?.leave(); scene.current?.write('Say hello\nto someone'); setMode('roam'); setWho(-1); setLine(''); setMine(''); setNote(''); setSide(null); setPick(-1); setChips([]); setCall(null); requestAnimationFrame(() => root.current?.focus({ preventScroll: true })) }
  const meet = (i: number) => {
    if (md.current === 'floor') return
    hush(); const g = guests[i], log = (logs.current[g.id] ??= []), first = !log.length; setMode('chat'); setMine(''); setNote(''); setPick(-1); setChips(g.ask); setCall(null); scene.current?.meet(i)
    const t = first ? g.hello : 'You came back. Where were we?'; log.push({ role: 'assistant', content: t }); speak(i, t)
    if (matchMedia('(pointer: fine)').matches) requestAnimationFrame(() => inp.current?.focus({ preventScroll: true }))
  }
  const reply = async (text: string, secs: number) => {
    const g = guests[who], log = logs.current[g.id]; hush(); const me = turn.current; log.push({ role: 'user', content: text }); setMine(text); setBusy(true); setChips([])
    const sos = urgent(text), c = (stop.current = new AbortController())
    const first = log.find(l => l.role === 'assistant')!.content, r = sos ?? (await inRoom<{ say: string; chips: string[] }>({ kind: 'chat', who: g.id }, log.length < 9 ? ([{ role: 'user', content: `(The visitor walks up. You already said: "${first}")` }, ...log.slice(1)] as Turn[]).reduce<Turn[]>((a, t) => { const l = a[a.length - 1]; if (l?.role === t.role) l.content += '\n' + t.content; else a.push({ ...t }); return a }, []) : log, c.signal)); if (me !== turn.current) return
    const k = (step.current[g.id] = (step.current[g.id] ?? -1) + 1), say = r?.say ?? (g.id === 'leela' && text.split(' ').length > 5 ? `${review(text, secs).say} ` : '') + g.lines[k % g.lines.length]
    setBusy(false); setCall(sos?.link ?? null); log.push({ role: 'assistant', content: say }); setChips(r?.chips ?? []); speak(who, say)
  }

  const take = (motion: number, agree: boolean) => {
    hush(); const m = motions[motion], stands = m.lean.map(Boolean); for (let i = 0; i < stands.length && stands.filter(s => s !== agree).length < 3; i++) if (stands[i] === agree) stands[i] = !agree
    used.current = 0; setMode('floor'); setPick(-1); setMine(''); setNote(''); setCall(null); setChips([]); setSide({ motion, mine: agree, on: stands, turn: 0, won: 0, end: false, tip: '' }); scene.current?.write(m.t.replace(/^(.{10,22}?) (?=.{8,})/, '$1\n').replace(/\n(.{12,24}?) (?=.{6,})/, '\n$1\n')); scene.current?.sides(agree, stands)
    logs.current.floor = []; const i = stands.findIndex(s => s !== agree), t = (agree ? m.no : m.yes)[used.current++]; logs.current.floor.push({ role: 'assistant', content: t }); const me = turn.current; setTimeout(() => { if (me === turn.current) speak(i, t) }, 1500)
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => inp.current?.focus({ preventScroll: true }), 80)
  }
  const argue = async (text: string, secs: number) => {
    const s = sideR.current; if (!s || s.end) return
    hush(); const me = turn.current, log = logs.current.floor, against = guests.filter((_, i) => s.on[i] !== s.mine).map(g => g.id); log.push({ role: 'user', content: text }); setMine(text); setBusy(true); setCall(null)
    const sos = urgent(text); if (sos) { log.pop(); setBusy(false); setCall(sos.link ?? null); speak(idx(against[0]), sos.say); return }
    const c = (stop.current = new AbortController()), r = await inRoom<{ say: string; by: string; moved: string[] }>({ kind: 'floor', motion: s.motion, side: s.mine, against }, log, c.signal); if (me !== turn.current) return
    const mark = review(text, secs), pool = s.mine ? motions[s.motion].no : motions[s.motion].yes
    const moved = r ? r.moved : against.slice(0, mark.good >= 4 ? 1 : 0), by = r ? r.by : against[moved.length ? 0 : against.length - 1]
    const say = r ? r.say : moved.length ? 'All right, that is a real reason. I am coming over to your side.' : pool[used.current++ % pool.length]
    log.push({ role: 'assistant', content: say }); setBusy(false)
    const on = s.on.map((v, i) => (moved.includes(guests[i].id) ? s.mine : v)), left = on.filter(v => v !== s.mine).length, n = s.turn + 1, end = n >= TURNS || !left
    const next = { ...s, on, turn: n, won: s.won + moved.length, end: false, tip: mark.say.replace('I would hire that answer. Keep it.', 'That is how you change a mind.') }; setSide(next)
    const heard = speak(idx(by), say); if (moved.length) setTimeout(() => { if (me !== turn.current) return; moved.forEach(id => scene.current?.cross(idx(id), s.mine)); if (snd.current) applause(6 + moved.length * 6, 0.5) }, 700)
    await heard; if (me === turn.current && end) { setSide({ ...next, end: true }); scene.current?.heed(-1) }
  }
  const send = (t: string, secs = 0) => { const x = t.trim().slice(0, 900); if (!x || busy) return; setQ(''); setNote(''); mode === 'floor' ? argue(x, secs) : reply(x, secs) }
  const sendNow = useRef(send); sendNow.current = send
  const listen = () => {
    if (on) { ear.current?.stop(); return }
    if (!canHear) { setNote('This browser cannot turn speech into text. Typing works just as well.'); return }
    hush(); if (voice.live) voice.stop(); setOn(true); setNote('')
    ear.current = hear(mode === 'floor', setQ, h => { ear.current = null; setOn(false); if (h.text) { sendNow.current(h.text, h.secs); return } setNote(h.error === 'not-allowed' || h.error === 'service-not-allowed' ? 'The microphone is blocked. Allow it in your browser, or type instead.' : 'I didn’t catch that. Press the mic to try again.') })
  }
  const mute = () => { const v = !sound; setSound(v); if (!v) try { speechSynthesis.cancel() } catch {} try { localStorage.setItem('mika-sound', v ? 'on' : 'off') } catch {} }
  const gesture = (k: 'wave' | 'clap') => { scene.current?.gesture(k); if (k === 'clap' && snd.current) applause(3, 0.2) }

  // walking with the keyboard
  useEffect(() => {
    const down = new Set<string>(), sync = () => { const h = (...k: string[]) => k.some(x => down.has(x)), s = scene.current; if (s) s.keys = { f: (h('arrowup', 'w') ? 1 : 0) - (h('arrowdown', 's') ? 1 : 0), t: (h('arrowright', 'd') ? 1 : 0) - (h('arrowleft', 'a') ? 1 : 0) } }
    const kd = (e: KeyboardEvent) => { const k = e.key.toLowerCase(); if (/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName) || e.ctrlKey || e.metaKey || !seen.current || md.current !== 'roam' || !/^(arrow(up|down|left|right)|[wasd])$/.test(k)) return; e.preventDefault(); down.add(k); sync() }, ku = (e: KeyboardEvent) => { down.delete(e.key.toLowerCase()); sync() }, off = () => { down.clear(); sync() }
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', off); return () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', off) }
  }, [])
  // people mutter while you walk around
  useEffect(() => { if (mode !== 'roam') { setMur(null); return } let n = 0, h = 0; const t = setInterval(() => { if (!seen.current) return; const i = (n * 2 + 1) % guests.length, l = murmurs[guests[i].id]; setMur({ i, t: l[Math.floor(n / guests.length) % l.length] }); n++; h = window.setTimeout(() => setMur(null), 3200) }, 6500); return () => { clearInterval(t); clearTimeout(h) } }, [mode])

  const drag = useRef({ on: false, x: 0, far: 0 }), talking = mode === 'chat' || mode === 'floor', count = side ? side.on.filter(v => v === side.mine).length : 0, m = side && motions[side.motion]
  return <Page label="The Open Floor">
    <section className={`openfloor f-${mode}`} ref={root} tabIndex={0} aria-label="The Open Floor. Walk with the arrow keys, or choose a person." onKeyDown={e => { if (e.key === 'Escape' && talking) leave() }}>
      <canvas ref={cv} className={ok === 'on' ? 'in' : ''} aria-hidden="true" onPointerDown={e => { drag.current = { on: true, x: e.clientX, far: 0 }; if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={e => { const d = drag.current; if (!d.on || mode === 'door') return; const dx = e.clientX - d.x; d.x = e.clientX; d.far += Math.abs(dx); scene.current?.turn(dx * 0.0045) }} onPointerUp={() => (drag.current.on = false)} onPointerCancel={() => (drag.current.on = false)}
        onClick={e => { if (drag.current.far > 7 || mode === 'door' || mode === 'floor') return; const b = e.currentTarget.getBoundingClientRect(), i = scene.current?.tap(e.clientX - b.left, e.clientY - b.top) ?? -1; if (i >= 0 && !(mode === 'chat' && i === who)) meet(i) }} />
      <div className="tags" ref={tags}>{guests.map((g, i) => <button key={g.id} tabIndex={-1} className={`${near === i ? 'near' : ''} ${talking && who === i ? 'off' : ''}`} onClick={() => meet(i)} aria-hidden="true">{mur?.i === i && mode === 'roam' ? <i>{mur.t}</i> : null}<b>{g.name}</b></button>)}</div>

      {mode === 'door' && <div className="doorcard"><h1 className="h1">The Open Floor</h1><p className="lead">Five people are inside. Walk up to one and talk, or pick a side and win the whole room.</p><button className="btn lemon" onClick={enter}>Walk in <Arrow /></button><p className="sub">Everyone in here is an AI character.</p></div>}

      {mode === 'roam' && pick < 0 && <div className="fdock roam"><div className="who5" role="group" aria-label="Walk up to someone">{guests.map((g, i) => <button key={g.id} className={near === i ? 'near' : ''} onClick={() => meet(i)}><b>{g.name}</b><span>{g.role}</span></button>)}</div>
        <div className="row"><button className="btn coral" onClick={() => setPick(0)}>Start a debate</button><button className="btn line" onClick={() => gesture('wave')}>Wave</button><button className="btn line" onClick={() => gesture('clap')}>Clap</button><p className="sub">Tap the floor<span> or use the arrow keys</span> to walk. Drag to look around.</p></div></div>}

      {mode === 'roam' && pick >= 0 && <div className="fdock card"><h2>{motions[pick].t}</h2><p>Pick a side. You get three turns to bring people across.</p><div className="row"><button className="btn coral" onClick={() => take(pick, true)}>I agree</button><button className="btn lemon" onClick={() => take(pick, false)}>I disagree</button><button className="btn lineDark" onClick={() => setPick((pick + 1) % motions.length)}>Another topic</button><button className="link" onClick={() => setPick(-1)}>Not now</button></div></div>}

      {talking && <div className="fsay" aria-hidden="true">{mode === 'floor' && side && <p className="tally"><b>{count}</b> of {guests.length} with you{!side.end && <span>Turn {Math.min(TURNS, side.turn + 1)} of {TURNS}</span>}</p>}{who >= 0 && line && !side?.end && <div className="bubble"><b>{guests[who].name}</b><p>{said < line.length ? <>{line.slice(0, said)}<span className="soon">{line.slice(said)}</span></> : line}</p></div>}</div>}
      <p className="sr" role="status">{busy ? 'Thinking' : line && said >= 1e9 && who >= 0 ? `${guests[who].name}: ${line}` : ''}</p>

      {talking && !(side?.end) && <div className="fdock card talk">
        {mine && <p className="mine"><b>You</b> {mine}</p>}{busy && <div className="dots it" aria-hidden="true"><i /><i /><i /></div>}
        {!busy && !on && mode === 'chat' && chips.length > 0 && <div className="mchips">{chips.map(c => <button key={c} onClick={() => send(c)}>{c}</button>)}</div>}{call && <a className="btn coral" href={call.url}>{call.t}</a>}
        <form onSubmit={e => { e.preventDefault(); if (on) { ear.current?.stop(); return } send(q) }}><input ref={inp} value={q} maxLength={900} onChange={e => { setQ(e.target.value); if (on) { ear.current?.drop(); ear.current = null; setOn(false) } }} placeholder={on ? 'Listening…' : mode === 'floor' ? 'Give a reason and an example' : `Say something to ${guests[Math.max(0, who)].name}`} aria-label={mode === 'floor' ? 'Your argument' : 'Your words'} autoComplete="off" />{q.trim() && !on ? <button className="msend" aria-label="Say it" disabled={busy}><Arrow /></button> : <button type="button" className={`msend ${on ? 'on' : ''}`} onClick={listen} disabled={busy} aria-label={on ? 'Finish speaking' : 'Speak'}><MicIcon /></button>}</form>
        <div className="row tight"><button className="link" onClick={leave}>Walk away</button><button className="link" onClick={mute} aria-pressed={!sound}>{sound ? 'Mute voices' : 'Unmute voices'}</button><button className="link" onClick={() => gesture('clap')}>Clap</button><span className="sub" role="status">{note || 'AI characters. They can be wrong.'}</span></div></div>}

      {side?.end && m && <div className="fdock card" role="status"><h2>{!side.won ? 'Nobody moved. Yet.' : count === guests.length ? 'The whole room is with you.' : `You moved ${side.won} ${side.won === 1 ? 'person' : 'people'}.`}</h2><p>{side.tip}</p><div className="row"><button className="btn coral" onClick={() => { const n = (side.motion + 1) % motions.length; leave(); setPick(n) }}>Another topic</button><button className="btn lineDark" onClick={() => take(side.motion, !side.mine)}>Argue the other side</button><button className="link" onClick={leave}>Walk around</button></div></div>}
      {ok === 'off' && mode === 'door' && <p className="sr">The 3D view is not available here. You can still talk to everyone.</p>}
    </section>
    <section className="band white floornote"><h2 className="h2" data-say>Now try it with people who can shake your hand</h2><div><p className="lead">The Open Floor is practice. In a real circle, somebody remembers your name next week.</p><Go className="btn dark" to="circles" at="match">Find your circle <Arrow /></Go></div></section>
  </Page>
}
