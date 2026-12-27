import { useEffect, useRef, useState } from 'react'
import { Lift, LiftArt } from './LiftArt'
import { usePlaying } from '../lib/scene'
import { applause, bell } from '../lib/sound'
import { voice } from '../lib/voice'
import { calm, gsap, lenis } from '../lib/motion'
import { wa } from '../data/links'
import { Out } from '../lib/router'
import { MicIcon } from './Bits'

const asks = ['What is broken today, and for whom?', 'What are you building to fix it?', 'What do you need next?'], heads = ['The problem', 'The idea', 'The ask'], SECS = 60
const clean = (s: string) => { const t = s.replace(/\s+/g, ' ').trim(); return t ? t[0].toUpperCase() + t.slice(1) : '' }

function drawCard(a: string[], secs: number | null) {
  const c = document.createElement('canvas'), W = (c.width = 1080), H = (c.height = 1350), g = c.getContext('2d')!, f = (s: number, w = 600, wide = false) => { g.font = `${w} ${s}px "Archivo Variable",sans-serif`; (g as any).fontStretch = wide ? 'expanded' : 'normal' }
  g.fillStyle = '#2b0616'; g.fillRect(0, 0, W, H); g.fillStyle = '#f3ee6b'; f(96, 850, true); g.fillText('My pitch', 70, 165); let y = 235
  a.forEach((t, i) => {
    g.fillStyle = ['#ff4b33', '#ffb9c9', '#ffffff'][i]; g.beginPath(); g.roundRect(70, y, W - 140, 310, [40, 40, 40, 10]); g.fill(); g.fillStyle = '#2b0616'; f(34, 800); g.fillText(heads[i], 110, y + 62)
    let s = 44, lines: string[] = []; for (; s > 22; s -= 2) { f(s, 560); lines = []; let l = ''; for (const w of t.split(' ')) { if (g.measureText(l + w).width > W - 220 && l) { lines.push(l); l = '' } l += w + ' ' } lines.push(l); if (lines.length * s * 1.2 < 215) break } lines.slice(0, 8).forEach((l, k) => g.fillText(l, 110, y + 118 + k * s * 1.2)); y += 335
  })
  g.fillStyle = '#f3ee6b'; f(32, 650); g.fillText(secs ? `Pitched in ${secs} seconds` : 'InteractUp elevator pitch', 70, H - 55); g.textAlign = 'right'; g.fillText('InteractUp', W - 70, H - 55)
  c.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = 'my-pitch.png'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000) })
}

/** Sixty seconds in a lift with an investor. It climbs while you talk, or while you type. */
export function Pitch() {
  const [st, setSt] = useState<'ready' | 'ride' | 'done'>('ready'), [typed, setTyped] = useState(false), [left, setLeft] = useState(SECS), [part, setPart] = useState(0), [floor, setFloor] = useState(0), [ans, setAns] = useState(['', '', '']), [top, setTop] = useState(false), [note, setNote] = useState(''), [secs, setSecs] = useState<number | null>(null)
  const r = useRef({ on: false, t0: 0, last: 0, typed: false, part: 0, rec: null as any, heard: ['', '', ''], floor: 0, base: 0 }), inp = useRef<HTMLTextAreaElement>(null), root = useRef<HTMLDivElement>(null)
  const art = useRef<HTMLDivElement>(null), scene = useRef<Lift | null>(null), onFloor = useRef<(f: number) => void>(() => {})
  onFloor.current = f => { if (!r.current.on) return; r.current.floor = f; setFloor(f); const p = f >= 14 ? 2 : f >= 7 ? 1 : 0; if (p !== r.current.part && r.current.on) { r.current.part = p; setPart(p); bell(); requestAnimationFrame(() => inp.current?.focus({ preventScroll: true })) } if (f >= 20 && r.current.on) finish(true) }
  useEffect(() => { const s = (scene.current = new Lift(art.current!, calm)); s.onFloor = f => onFloor.current(f); let seen = false; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }), f = (_: number, d: number) => { if (seen || r.current.on) s.frame(Math.min(0.07, d / 1000)) }; io.observe(art.current!); gsap.ticker.add(f); return () => { gsap.ticker.remove(f); io.disconnect() } }, [])
  usePlaying(st === 'ride')
  // keep the whole lift in view, clear of the header
  useEffect(() => { const d = root.current; if (st === 'ready' || !d) return; const b = d.getBoundingClientRect(), low = 92; if (b.top >= low && b.bottom <= innerHeight) return; const y = scrollY + b.top - Math.max(low, (innerHeight - b.height) / 2); if (lenis) lenis.scrollTo(y, { duration: 0.8 }); else scrollTo(0, y) }, [st])
  const quiet = () => { const x = r.current; x.on = false; const c = x.rec; x.rec = null; try { c?.abort() } catch {} voice.stop() }
  useEffect(() => { const tick = () => { const x = r.current, s = scene.current; if (!x.on || !s) return; const now = performance.now(); s.talking = x.typed ? now - x.last < 1100 : voice.level > 0.07; if (!x.typed) { const l = Math.max(0, Math.ceil(SECS - (now - x.t0) / 1000)); setLeft(l); if (l <= 0) finish(false) } }; gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); quiet() } }, [])
  const finish = (won: boolean) => { const x = r.current; if (!x.on) return; const s = Math.round((performance.now() - x.t0) / 1000); const said = x.heard.map(clean); quiet(); setTop(won); setSecs(won && !x.typed ? s : null); if (!x.typed) setAns(said); scene.current?.end(won); if (won) { applause(18, 0.8); setTimeout(() => setSt('done'), 2300) } else setSt('done') }
  const start = async (by: 'mic' | 'keys') => {
    let keys = by === 'keys'; setNote(''); if (!keys && !(await voice.start())) { keys = true; setNote('No microphone here, so type your pitch. The lift climbs while you type.') }
    const x = r.current; Object.assign(x, { on: true, typed: keys, t0: performance.now(), last: 0, part: 0, heard: ['', '', ''], floor: 0 }); setTyped(keys); setAns(['', '', '']); setPart(0); setFloor(0); setLeft(SECS); setSt('ride'); scene.current?.ride()
    if (keys) { requestAnimationFrame(() => inp.current?.focus({ preventScroll: true })); return }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition; if (!SR) { setNote('This browser cannot write down your words. You can add them at the end.'); return }
    const go = () => { const c = new SR(); x.rec = c; c.lang = 'en-IN'; c.continuous = c.interimResults = true; const cuts: [number, number][][] = [], had: number[] = []; const before = [...x.heard]; c.onresult = (e: any) => { const now = ['', '', '']; for (let i = 0; i < e.results.length; i++) { const ws = e.results[i][0].transcript.trim().split(/\s+/), k = (cuts[i] ??= [[x.part, 0]]); if (i === e.results.length - 1 && k[k.length - 1][0] !== x.part) k.push([x.part, had[i] ?? 0]); had[i] = ws.length; k.forEach(([q, from], j) => { now[q] += ' ' + ws.slice(from, k[j + 1]?.[1]).join(' ') }) } x.heard = before.map((b, i) => `${b} ${now[i]}`.trim()); setAns([...x.heard]) }; c.onend = () => { if (x.rec === c && x.on) { try { go() } catch {} } }; c.onerror = (e: any) => { if (e.error === 'no-speech' || e.error === 'aborted') return; x.rec = null; if (x.on) setNote('Your words cannot be written down here. Keep talking, and add them at the end.') }; c.start() }
    try { go() } catch {}
  }
  const type = (v: string) => { const x = r.current; if (v.length > ans[part].length) x.last = performance.now(); setAns(ans.map((a, i) => (i === part ? v : a))) }
  const full = ans.every(a => a.trim()), text = `Hi InteractUp! My 60-second pitch:\n\n${heads.map((h, i) => `${h}: ${ans[i].trim()}`).join('\n\n')}`
  return <div className={`lift l-${st}`} id="pitch" ref={root} role="group" aria-label="Elevator pitch, a sixty-second game"><LiftArt ref={art} />
    {st === 'ride' && <><div className="hud"><b className="clock">{typed ? floor || 'G' : left}</b><span>{typed ? 'floor of 20' : `Floor ${floor || 'G'} of 20`}</span></div><div className="ask"><h3>{asks[part]}</h3>{typed ? <textarea ref={inp} key={part} rows={3} value={ans[part]} onChange={e => type(e.target.value)} maxLength={400} aria-label={asks[part]} placeholder="Keep typing to keep climbing" /> : <p aria-live="off">{ans[part].trim().split(' ').slice(-16).join(' ') || 'Talk. The lift only moves when you do.'}</p>}<button className="link" onClick={() => finish(false)}>Finish here</button></div></>}
    {st === 'ready' && <div className="playcard"><h2>Going up?</h2><p>You are in a lift with an investor. It climbs only while you talk. Reach floor 20 in 60 seconds.</p><div className="row"><button className="btn coral" onClick={() => start('mic')}><MicIcon />Start pitching</button><button className="btn lineDark" onClick={() => start('keys')}>Type instead</button></div></div>}
    {st === 'done' && <div className="playcard pitchcard" role="status"><h2>{top ? 'Doors open. They want to hear more.' : `You got to floor ${floor || 'G'}.`}</h2>{heads.map((h, i) => <label key={h}>{h}<textarea rows={2} value={ans[i]} maxLength={400} onChange={e => setAns(ans.map((a, k) => (k === i ? e.target.value : a)))} placeholder={asks[i]} /></label>)}<div className="row"><button className="btn coral" disabled={!full} onClick={() => drawCard(ans.map(clean), secs)}>Save my pitch card</button>{full && <Out className="btn lineDark" href={wa(text)}>Send to InteractUp</Out>}<button className="link" onClick={() => { scene.current?.end(false); setSt('ready') }}>Ride again</button></div></div>}
    {note && st !== 'ready' && <p className="playnote low" role="status">{note}</p>}</div>
}
