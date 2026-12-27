import { useEffect, useRef, useState } from 'react'
import type FloorScene from '../stage/Floor'
import { beats, guests, motions, murmurs, nods, stories, talks, type Guest } from '../data/floor'
import { chatReport, debateReport, groupReport, marks, storyReport, type Report, type Said } from '../lib/feedback'
import { canHear, door, hear, inRoom, review, talk, urgent, type Turn } from '../lib/mika'
import { usePlaying, useScene } from '../lib/scene'
import { applause } from '../lib/sound'
import { voice } from '../lib/voice'
import { Arrow, MicIcon, Page, Show3D, Still } from '../components/Bits'
import { Go } from '../lib/router'
import { debate } from '../lib/rank'

type Mode = 'door' | 'roam' | 'chat' | 'floor' | 'huddle'
type Menu = '' | 'debate' | 'group' | 'story'
/** Group discussion and story relay. `by` is 'you' or a guest. */
type Huddle = { kind: 'group' | 'story'; n: number; log: Said[]; turns: number }
type Side = { motion: number; mine: boolean; on: boolean[]; turn: number; won: number }
const board = (t: string) => t.replace(/^(.{10,22}?) (?=.{8,})/, '$1\n').replace(/\n(.{12,24}?) (?=.{6,})/, '\n$1\n')
const TURNS = 3, MINE = 4, idx = (id: string) => guests.findIndex(g => g.id === id)

export default function Floor() {
  const [mode, setMode] = useState<Mode>('door'), [who, setWho] = useState(-1), [near, setNear] = useState(-1), [line, setLine] = useState(''), [said, setSaid] = useState(1e9), [mine, setMine] = useState(''), [chips, setChips] = useState<readonly string[]>([]), [q, setQ] = useState(''), [busy, setBusy] = useState(false), [on, setOn] = useState(false), [note, setNote] = useState(''), [pick, setPick] = useState(0), [menu, setMenu] = useState<Menu>(''), [hud, setHudS] = useState<Huddle | null>(null), [copied, setCopied] = useState(false), [side, setSideS] = useState<Side | null>(null), [mur, setMur] = useState<{ i: number; t: string } | null>(null), [rep, setRep] = useState<Report | null>(null), [closing, setClosingS] = useState(''), [call, setCall] = useState<{ t: string; url: string } | null>(null)
  const [sound, setSound] = useState(() => { try { return localStorage.getItem('mika-sound') !== 'off' } catch { return true } })
  const root = useRef<HTMLDivElement>(null), tags = useRef<HTMLDivElement>(null), inp = useRef<HTMLInputElement>(null), snd = useRef(sound), md = useRef<Mode>(mode), sideR = useRef<Side | null>(null), hudR = useRef<Huddle | null>(null), whoR = useRef(-1), qR = useRef(''), gap = useRef(0), spoke = useRef(0), logs = useRef<Record<string, Turn[]>>({}), step = useRef<Record<string, number>>({}), turn = useRef(0), stop = useRef<AbortController | null>(null), ear = useRef<ReturnType<typeof hear> | null>(null), seen = useRef(false), used = useRef(0), shut = useRef(false)
  snd.current = sound; md.current = mode; whoR.current = who; qR.current = q
  const setSide = (s: Side | null) => { sideR.current = s; setSideS(s) }
  const setHud = (h: Huddle | null) => { hudR.current = h; setHudS(h) }
  /** From here to the feedback nothing can be sent, so an ending can never be interrupted halfway. */
  const setClosing = (t: string) => { shut.current = !!t; setClosingS(t) }
  const [cv, scene, ok, load] = useScene<FloorScene>(() => import('../stage/Floor'), s => {
    s.onNear = setNear
    s.onTags = ts => { const d = tags.current; if (!d) return; ts.forEach((p, i) => { const b = d.children[i] as HTMLElement; b.style.visibility = p.show ? 'visible' : 'hidden'; if (p.show) b.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) translate(-50%,-100%)` }) }
    // the visitor may already be inside by the time the scene arrives
    if (md.current === 'door') return; s.arrive(); const d = sideR.current, h = hudR.current
    if (md.current === 'chat') s.meet(whoR.current); else if (d) { s.write(board(motions[d.motion].t)); s.sides(d.mine, d.on) } else if (h) { s.write(h.kind === 'group' ? board(talks[h.n].t) : 'One line\neach'); s.huddle() }
  })
  usePlaying(mode === 'chat' || mode === 'floor' || mode === 'huddle' || !!menu)

  const hush = () => { turn.current++; clearTimeout(gap.current); talk.stop(); ear.current?.drop(); ear.current = null; stop.current?.abort(); setOn(false); setBusy(false); setSaid(1e9); setClosing('') }
  useEffect(() => { const io = new IntersectionObserver(([e]) => { seen.current = e.intersectionRatio > 0.6 }, { threshold: [0, 0.6, 1] }); io.observe(root.current!); return () => { io.disconnect(); hush() } }, [])
  const speak = async (i: number, t: string) => { const me = turn.current, g = guests[i]; setWho(i); setLine(t); setSaid(0); setMur(null); scene.current?.heed(i); const done = await talk.say(t, snd.current, n => { if (me === turn.current) setSaid(n) }, { pitch: g.pitch, rate: g.rate }); if (me === turn.current) setSaid(1e9); return done && me === turn.current }

  const enter = () => { setMode('roam'); scene.current?.enter(); requestAnimationFrame(() => root.current?.focus({ preventScroll: true })) }
  const leave = () => { hush(); scene.current?.leave(); scene.current?.write('Say hello\nto someone'); setMode('roam'); setWho(-1); setLine(''); setMine(''); setNote(''); setSide(null); setHud(null); setRep(null); setMenu(''); setChips([]); setCall(null); requestAnimationFrame(() => root.current?.focus({ preventScroll: true })) }
  const meet = (i: number) => {
    if (md.current === 'floor' || md.current === 'huddle') return
    hush(); const g = guests[i], log = (logs.current[g.id] ??= []), first = !log.length; setMode('chat'); setRep(null); setMine(''); setNote(''); setMenu(''); setChips(g.ask); setCall(null); scene.current?.meet(i)
    const t = first ? g.hello : 'You came back. Where were we?'; log.push({ role: 'assistant', content: t }); speak(i, t)
    if (matchMedia('(pointer: fine)').matches) requestAnimationFrame(() => inp.current?.focus({ preventScroll: true }))
  }
  const reply = async (text: string, secs: number) => {
    const g = guests[who], log = logs.current[g.id]; hush(); const me = turn.current; log.push({ role: 'user', content: text }); setMine(text); setBusy(true); setChips([])
    const sos = urgent(text), c = (stop.current = new AbortController())
    const first = log.find(l => l.role === 'assistant')!.content, r = sos ?? (await inRoom<{ say: string; chips: string[] }>({ kind: 'chat', who: g.id }, log.length < 9 ? ([{ role: 'user', content: `(The visitor walks up. You already said: "${first}")` }, ...log.slice(1)] as Turn[]).reduce<Turn[]>((a, t) => { const l = a[a.length - 1]; if (l?.role === t.role) l.content += '\n' + t.content; else a.push({ ...t }); return a }, []) : log, c.signal)); if (me !== turn.current) return
    const k = (step.current[g.id] = (step.current[g.id] ?? -1) + 1), say = r?.say ?? (g.id === 'leela' && text.split(' ').length > 5 ? `${review(text, secs).say} ` : '') + g.lines[k % g.lines.length]
    setBusy(false); setCall(sos?.link ?? null); log.push({ role: 'assistant', content: say }); setChips(r?.chips ?? []); speak(who, say)
    if (log.filter(l => l.role === 'user').length >= 4) setNote('A good moment to finish and get your feedback.')
  }

  const take = (motion: number, agree: boolean) => {
    hush(); const m = motions[motion], stands = m.lean.map(Boolean); for (let i = 0; i < stands.length && stands.filter(s => s !== agree).length < 3; i++) if (stands[i] === agree) stands[i] = !agree
    used.current = 0; setMode('floor'); setMenu(''); setMine(''); setNote(''); setCall(null); setChips([]); setRep(null); setSide({ motion, mine: agree, on: stands, turn: 0, won: 0 }); scene.current?.write(board(m.t)); scene.current?.sides(agree, stands)
    logs.current.floor = []; const i = stands.findIndex(s => s !== agree), t = (agree ? m.no : m.yes)[used.current++]; logs.current.floor.push({ role: 'assistant', content: t }); const me = turn.current; setTimeout(() => { if (me === turn.current) speak(i, t) }, 1500)
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => inp.current?.focus({ preventScroll: true }), 80)
  }
  const argue = async (text: string, secs: number) => {
    const s = sideR.current; if (!s) return
    hush(); const me = turn.current, log = logs.current.floor, against = guests.filter((_, i) => s.on[i] !== s.mine).map(g => g.id); log.push({ role: 'user', content: text }); setMine(text); setBusy(true); setCall(null)
    const sos = urgent(text); if (sos) { log.pop(); setBusy(false); setCall(sos.link ?? null); speak(idx(against[0]), sos.say); return }
    const c = (stop.current = new AbortController()), r = await inRoom<{ say: string; by: string; moved: string[] }>({ kind: 'floor', motion: s.motion, side: s.mine, against }, log, c.signal); if (me !== turn.current) return
    const mark = review(text, secs), pool = s.mine ? motions[s.motion].no : motions[s.motion].yes
    const moved = r ? r.moved : against.slice(0, mark.good >= 4 ? 1 : 0), by = r ? r.by : against[moved.length ? 0 : against.length - 1]
    const say = r ? r.say : moved.length ? 'All right, that is a real reason. I am coming over to your side.' : pool[used.current++ % pool.length]
    log.push({ role: 'assistant', content: say }); setBusy(false)
    const on = s.on.map((v, i) => (moved.includes(guests[i].id) ? s.mine : v)), left = on.filter(v => v !== s.mine).length, n = s.turn + 1, end = n >= TURNS || !left
    const next = { ...s, on, turn: n, won: s.won + moved.length }; setSide(next); if (end) { debate(left * 2 < on.length); setClosing(`${guests[idx(by)].name} has the last word`) }
    const heard = speak(idx(by), say); if (moved.length) setTimeout(() => { if (me !== turn.current) return; moved.forEach(id => scene.current?.cross(idx(id), s.mine)); if (snd.current) applause(6 + moved.length * 6, 0.5) }, 700)
    await heard; if (me === turn.current && end) finish()
  }

  /* ---------- the ending: every activity finishes here, with feedback ---------- */
  const finish = async () => {
    const h = hudR.current, s = sideR.current, g = guests[whoR.current], from = h ? '' : s ? 'floor' : g.id
    const log: Said[] = h ? h.log : logs.current[from].map(l => ({ by: l.role === 'user' ? 'you' : s ? 'kabir' : g.id, t: l.content })), said = log.filter(l => l.by === 'you').map(l => l.t)
    hush(); const me = turn.current; setNote(''); setChips([]); scene.current?.heed(-1)
    const sos = said.map(urgent).find(Boolean); if (sos) { setCall(sos.link ?? null); setRep({ title: 'Let us pause here.', end: sos.say, good: '', next: '' }); return }
    setClosing('Getting your feedback'); setBusy(true)
    const plain = h ? (h.kind === 'group' ? groupReport(h.log, h.n) : storyReport(h.log, h.n)) : s ? debateReport(log, s.won, s.on.filter(v => v === s.mine).length) : chatReport(log, g.name)
    const room = h ? (h.kind === 'group' ? { of: 'group', topic: h.n } : { of: 'story' }) : s ? { of: 'floor', motion: s.motion, side: s.mine } : { of: 'chat', who: g.id }
    const text = log.map(l => `${l.by === 'you' ? 'You' : s ? 'Other side' : guests[idx(l.by)].name}: ${l.t}`).join('\n').slice(-1450), c = (stop.current = new AbortController())
    const r = said.length ? await inRoom<Report>({ kind: 'verdict', ...room }, [{ role: 'user', content: text }], c.signal) : null; if (me !== turn.current) return
    // who won is counted, so the headline of a debate is never left to the AI
    setBusy(false); setClosing(''); setRep(r ? { ...r, title: s ? plain.title : r.title } : plain); if (!h && !s) logs.current[g.id] = []; if (said.length && snd.current) applause(12, 0.6)
  }

  /* ---------- group discussion and story relay ---------- */
  const add = (by: Guest | 'you', t: string) => { const h = hudR.current!; setHud({ ...h, log: [...h.log, { by, t }], turns: h.turns + (by === 'you' ? 1 : 0) }) }
  const told = (h: Huddle) => h.log.map(l => `${l.by === 'you' ? 'You' : guests[idx(l.by)].name}: ${l.t}`).join('\n').slice(-1400)
  const huddle = (kind: Huddle['kind'], n: number) => {
    hush(); logs.current.floor = []; spoke.current = 1; setMode('huddle'); setMenu(''); setMine(''); setNote(''); setCall(null); setSide(null); setCopied(false); setWho(-1); setLine('')
    const [by, t] = kind === 'group' ? talks[n].lines[0] : (['omi', stories[n].open] as const)
    setRep(null); setHud({ kind, n, log: [{ by, t }], turns: 0 }); setChips(kind === 'group' ? ['Tara, what do you think?', 'Omi, have you seen this happen?'] : [])
    scene.current?.write(kind === 'group' ? board(talks[n].t) : 'One line\neach'); scene.current?.huddle(); const me = turn.current
    setTimeout(async () => { if (me === turn.current && (await speak(idx(by), t)) && kind === 'group') carryOn() }, 1500)
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => inp.current?.focus({ preventScroll: true }), 80)
  }
  // nobody jumped in, so somebody else does. Typing or speaking holds the floor for you.
  const carryOn = () => {
    clearTimeout(gap.current); const me = turn.current
    gap.current = window.setTimeout(async () => {
      const h = hudR.current; if (me !== turn.current || !h) return
      if (qR.current.trim()) return carryOn()
      const l = talks[h.n].lines[spoke.current]; if (!l) { setNote('They have all had their say. Add a last point, or finish.'); return }
      spoke.current++; add(l[0], l[1]); if (await speak(idx(l[0]), l[1])) carryOn()
    }, 8000)
  }
  /** The last line of the story, then the finished story. */
  const closeStory = async () => {
    const h = hudR.current; if (!h) return
    hush(); const me = turn.current, [by, plain] = stories[h.n].end; setNote(''); setClosing(`${guests[idx(by)].name} is ending the story`); setBusy(true)
    const c = (stop.current = new AbortController()), r = await inRoom<{ say: string }>({ kind: 'story', by, last: true }, [{ role: 'user', content: `The story so far:\n${storySoFar(h)}` }], c.signal); if (me !== turn.current) return
    const t = r?.say ?? plain; setBusy(false); add(by, t); await speak(idx(by), t); if (me === turn.current) finish()
  }
  const storySoFar = (h: Huddle) => { const l = h.log.map(x => x.t); return `${l[0]}\n${l.slice(1).join('\n').slice(-1200)}` }
  const join = async (text: string) => {
    const h0 = hudR.current; if (!h0) return
    hush(); const me = turn.current; setMine(text); setBusy(true); setCall(null); setNote('')
    const sos = urgent(text); if (sos) { setBusy(false); setCall(sos.link ?? null); speak(idx(h0.log[h0.log.length - 1].by === 'you' ? 'omi' : h0.log[h0.log.length - 1].by), sos.say); return }
    add('you', text); const h = hudR.current!, c = (stop.current = new AbortController())
    if (h.kind === 'story') {
      if (h.turns >= MINE) { closeStory(); return }
      const [by, plain] = stories[h.n].lines[h.turns - 1], r = await inRoom<{ say: string }>({ kind: 'story', by, line: h.turns, last: false }, [{ role: 'user', content: `The story so far:\n${storySoFar(h)}` }], c.signal); if (me !== turn.current) return
      const t = r?.say ?? plain; setBusy(false); add(by, t); speak(idx(by), t)
      return
    }
    // a person you name answers. Otherwise it goes round, and the quiet two wait to be asked.
    const named = guests.find(g => text.toLowerCase().includes(g.name.toLowerCase())), before = h.log[h.log.length - 2]?.by, loud = (['kabir', 'leela', 'zoya'] as const).filter(g => g !== before), by: Guest = named?.id ?? loud[h.turns % loud.length]
    const r = await inRoom<{ say: string }>({ kind: 'group', topic: h.n, by }, [{ role: 'user', content: told(h) }], c.signal); if (me !== turn.current) return
    const own = talks[h.n].asked[by], t = r?.say ?? (own && !h.log.some(l => l.t === own) ? own : nods[by][h.turns % 2]); setBusy(false); add(by, t); const end = h.turns >= MINE; if (end) setClosing(`${guests[idx(by)].name} has the last word`)
    setChips(end ? [] : guests.filter(g => (g.id === 'tara' || g.id === 'omi') && !hudR.current!.log.some(l => l.by === g.id)).map(g => (g.id === 'tara' ? 'Tara, what do you think?' : 'Omi, have you seen this happen?')))
    await speak(idx(by), t); if (me !== turn.current) return
    if (end) finish(); else carryOn()
  }
  const whole = `${rep ? `${rep.title}\n\n` : ''}${hud?.log.map(l => l.t).join(' ') ?? ''}`
  const copy = async () => { try { await navigator.clipboard.writeText(whole); setCopied(true) } catch { setNote('Copying is blocked here. Select the text instead.') } }
  // Mika can send somebody straight to a person
  useEffect(() => { const f = () => { const w = door.who; if (!w) return; door.who = undefined; if (md.current === 'floor' || md.current === 'huddle') leave(); md.current = 'roam'; scene.current?.arrive(); meet(idx(w)) }; addEventListener('floor-meet', f); if (door.who && !document.querySelector('.mika')) f(); return () => removeEventListener('floor-meet', f) }, [])

  const send = (t: string, secs = 0) => { const x = t.trim().slice(0, 900); if (!x || busy || shut.current) return; setQ(''); setNote(''); mode === 'huddle' ? join(x) : mode === 'floor' ? argue(x, secs) : reply(x, secs) }
  const sendNow = useRef(send); sendNow.current = send
  const listen = () => {
    if (on) { ear.current?.stop(); return }
    if (!canHear) { setNote('This browser cannot turn speech into text. Typing works just as well.'); return }
    hush(); if (voice.live) voice.stop(); setOn(true); setNote('')
    ear.current = hear(mode !== 'chat', setQ, h => { ear.current = null; setOn(false); if (h.text) { sendNow.current(h.text, h.secs); return } setNote(h.error === 'not-allowed' || h.error === 'service-not-allowed' ? 'The microphone is blocked. Allow it in your browser, or type instead.' : 'I didn’t catch that. Press the mic to try again.') })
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

  const drag = useRef({ on: false, x: 0, far: 0 }), talking = mode === 'chat' || mode === 'floor' || mode === 'huddle', over = !!rep, mk = rep && hud?.kind === 'group' && marks(hud.log), spoken = hud ? hud.turns : mode === 'chat' && who >= 0 ? (logs.current[guests[who].id] ?? []).filter(l => l.role === 'user').length : 0, count = side ? side.on.filter(v => v === side.mine).length : 0, m = side && motions[side.motion]
  return <Page label="The Open Floor">
    <section className={`openfloor f-${mode}`} ref={root} tabIndex={0} aria-label="The Open Floor. Walk with the arrow keys, or choose a person." onKeyDown={e => { if (e.key === 'Escape' && talking) leave() }}>
      <Still of="floor" gone={ok === 'on'} first /><canvas ref={cv} className={ok === 'on' ? 'in' : ''} aria-hidden="true" onPointerDown={e => { drag.current = { on: true, x: e.clientX, far: 0 }; if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={e => { const d = drag.current; if (!d.on || mode === 'door') return; const dx = e.clientX - d.x; d.x = e.clientX; d.far += Math.abs(dx); scene.current?.turn(dx * 0.0045) }} onPointerUp={() => (drag.current.on = false)} onPointerCancel={() => (drag.current.on = false)}
        onClick={e => { if (drag.current.far > 7 || mode === 'door' || mode === 'floor' || mode === 'huddle') return; const b = e.currentTarget.getBoundingClientRect(), i = scene.current?.tap(e.clientX - b.left, e.clientY - b.top) ?? -1; if (i >= 0 && !(mode === 'chat' && i === who)) meet(i) }} />
      {!talking && <Show3D st={ok} load={load} />}
      <div className="tags" ref={tags}>{guests.map((g, i) => <button key={g.id} tabIndex={-1} className={`${near === i ? 'near' : ''} ${talking && who === i ? 'off' : ''}`} onClick={() => meet(i)} aria-hidden="true">{mur?.i === i && mode === 'roam' ? <i>{mur.t}</i> : null}<b>{g.name}</b></button>)}</div>

      {mode === 'door' && <div className="doorcard"><h1 className="h1">The Open Floor</h1><p className="lead">A hall where you practise speaking with five AI characters. Chat with one, win a debate, try a group discussion or tell a story together.</p><button className="btn lemon" onClick={enter}>Walk in <Arrow /></button></div>}

      {mode === 'roam' && !menu && <div className="fdock roam"><div className="who5" role="group" aria-label="Walk up to someone">{guests.map((g, i) => <button key={g.id} className={near === i ? 'near' : ''} onClick={() => meet(i)}><b>{g.name}</b><span>{g.role}</span></button>)}</div>
        <div className="row acts"><button className="btn coral" onClick={() => { setPick(0); setMenu('debate') }}>Debate</button><button className="btn lemon" onClick={() => { setPick(0); setMenu('group') }}>Group discussion</button><button className="btn pinkb" onClick={() => { setPick(0); setMenu('story') }}>Story relay</button></div><div className="row"><button className="btn line" onClick={() => gesture('wave')}>Wave</button><button className="btn line" onClick={() => gesture('clap')}>Clap</button><Go className="btn line" to="home">Leave the hall</Go><p className="sub">Tap the floor<span> or use the arrow keys</span> to walk. Drag to look around.</p></div></div>}

      {mode === 'roam' && menu === 'debate' && <div className="fdock card"><h2>{motions[pick].t}</h2><p>Pick a side. You get three turns to bring people across, then you see who won and get feedback.</p><div className="row"><button className="btn coral" onClick={() => take(pick, true)}>I agree</button><button className="btn lemon" onClick={() => take(pick, false)}>I disagree</button><button className="btn lineDark" onClick={() => setPick((pick + 1) % motions.length)}>Another topic</button><button className="link" onClick={() => setMenu('')}>Not now</button></div></div>}
      {mode === 'roam' && menu === 'group' && <div className="fdock card"><h2>{talks[pick].t}</h2><p>Speak up to four times. Listen, add a point, and bring in whoever is quiet. Then you get feedback. You can finish sooner.</p><div className="row"><button className="btn coral" onClick={() => huddle('group', pick)}>Join the circle</button><button className="btn lineDark" onClick={() => setPick((pick + 1) % talks.length)}>Another topic</button><button className="link" onClick={() => setMenu('')}>Not now</button></div></div>}
      {mode === 'roam' && menu === 'story' && <div className="fdock card"><h2>One story, one line each</h2><p>You add four lines, and the AI characters add one after each. Then the story ends and you get the whole of it, with feedback. It starts like this: “{stories[pick].open}”</p><div className="row"><button className="btn coral" onClick={() => huddle('story', pick)}>Start the story</button><button className="btn lineDark" onClick={() => setPick((pick + 1) % stories.length)}>Another beginning</button><button className="link" onClick={() => setMenu('')}>Not now</button></div></div>}

      {talking && <div className="fsay" aria-hidden="true">{mode === 'floor' && side && <p className="tally"><b>{count}</b> of {guests.length} with you{!over && <span>Turn {Math.min(TURNS, side.turn + 1)} of {TURNS}</span>}</p>}{hud && !over && <p className="tally">{hud.kind === 'group' ? <>You have spoken <b>{hud.turns}</b> of {MINE} times</> : hud.turns >= MINE || closing ? 'The last line' : <>Your line <b>{hud.turns + 1}</b> of {MINE}<span>{beats[hud.turns]}</span></>}</p>}{who >= 0 && line && !over && <div className="bubble"><b>{guests[who].name}</b><p>{said < line.length ? <>{line.slice(0, said)}<span className="soon">{line.slice(said)}</span></> : line}</p></div>}</div>}
      <p className="sr" role="status">{busy ? 'Thinking' : line && said >= 1e9 && who >= 0 ? `${guests[who].name}: ${line}` : ''}</p>

      {talking && !over && <div className="fdock card talk">
        {mine && <p className="mine"><b>You</b> {mine}</p>}{busy && <div className="dots it" aria-hidden="true"><i /><i /><i /></div>}
        {closing && <p className="closing" role="status">{closing}…</p>}
        {!closing && !busy && !on && mode !== 'floor' && chips.length > 0 && <div className="mchips">{chips.map(c => <button key={c} onClick={() => send(c)}>{c}</button>)}</div>}{call && <a className="btn coral" href={call.url}>{call.t}</a>}
        {!closing && <form onSubmit={e => { e.preventDefault(); if (on) { ear.current?.stop(); return } send(q) }}><input ref={inp} value={q} maxLength={900} onChange={e => { setQ(e.target.value); if (on) { ear.current?.drop(); ear.current = null; setOn(false) } }} placeholder={on ? 'Listening…' : mode === 'floor' ? 'Give a reason and an example' : hud ? (hud.kind === 'group' ? 'Add to the discussion' : beats[Math.min(MINE - 1, hud.turns)]) : `Say something to ${guests[Math.max(0, who)].name}`} aria-label={mode === 'floor' ? 'Your argument' : hud?.kind === 'story' ? 'Your line of the story' : 'Your words'} autoComplete="off" />{q.trim() && !on ? <button className="msend" aria-label="Say it" disabled={busy}><Arrow /></button> : <button type="button" className={`msend ${on ? 'on' : ''}`} onClick={listen} disabled={busy} aria-label={on ? 'Finish speaking' : 'Speak'}><MicIcon /></button>}</form>}
        {!closing && mode !== 'floor' && (spoken > 0 || hud?.kind === 'group') && <button className="btn lineDark finish" onClick={hud?.kind === 'story' ? closeStory : finish} disabled={busy || on}>{hud?.kind === 'story' ? 'End the story now' : 'Finish and get feedback'}</button>}
        <div className="row tight"><button className="link" onClick={leave}>Walk away</button><button className="link" onClick={mute} aria-pressed={!sound}>{sound ? 'Mute voices' : 'Unmute voices'}</button><button className="link" onClick={() => gesture('clap')}>Clap</button><span className="sub" role="status">{note || 'AI characters. They can be wrong.'}</span></div></div>}

      {rep && <div className={`fdock card report ${hud?.kind === 'story' ? 'story' : ''}`} role="status" data-lenis-prevent><h2>{rep.title}</h2>
        {hud?.kind === 'story' && <p className="full" tabIndex={0}>{hud.log.map((l, i) => <span key={i} className={l.by === 'you' ? 'yours' : ''}>{l.t} </span>)}<b>The end.</b></p>}
        {rep.end && (hud?.kind !== 'story' || !rep.good) && <p>{rep.end}</p>}{call && <a className="btn coral" href={call.url}>{call.t}</a>}
        {side && m && <p><b>{count * 2 > guests.length ? 'You won the debate.' : 'You lost this one, because most of the hall still disagrees.'}</b> <Go to="speak" at="arena">See your Streak Arena map</Go></p>}
        {mk && mk.mine > 0 && <dl className="gd"><div><dt>{mk.points}</dt><dd>{mk.points === 1 ? 'point' : 'points'} with a reason</dd></div><div><dt>{mk.built}</dt><dd>built on what others said</dd></div><div><dt>{mk.asked}</dt><dd>{mk.asked === 1 ? 'person' : 'people'} you brought in</dd></div><div><dt>{mk.share}%</dt><dd>of the talking was you</dd></div></dl>}
        {rep.good && <div className="fb"><p><b>What worked</b>{rep.good}</p><p><b>Try next time</b>{rep.next}</p></div>}
        <div className="row">{hud?.kind === 'story' && <button className="btn coral" onClick={copy}>{copied ? 'Copied' : 'Copy the story'}</button>}
          {hud && <button className={`btn ${hud.kind === 'story' ? 'lineDark' : 'coral'}`} onClick={() => { const k = hud.kind, n = (hud.n + 1) % (k === 'group' ? talks : stories).length; leave(); setPick(n); setMenu(k) }}>{hud.kind === 'story' ? 'Tell another' : 'Another topic'}</button>}
          {side && <><button className="btn coral" onClick={() => { const n = (side.motion + 1) % motions.length; leave(); setPick(n); setMenu('debate') }}>Another topic</button><button className="btn lineDark" onClick={() => take(side.motion, !side.mine)}>Argue the other side</button></>}
          {mode === 'chat' && <button className="btn coral" onClick={() => meet(who)}>Talk to {guests[who].name} again</button>}
          <button className="link" onClick={leave}>Walk around</button></div>{note && <p className="sub">{note}</p>}</div>}
      {ok === 'off' && mode === 'door' && <p className="sr">The 3D view is not available here. You can still talk to everyone.</p>}
    </section>
    <section className="band white floornote"><h2 className="h2" data-say>Now try it with people who can shake your hand</h2><div><p className="lead">The Open Floor is practice. In a real circle, somebody remembers your name next week.</p><Go className="btn dark" to="circles" at="match">Find your circle <Arrow /></Go></div></section>
  </Page>
}
