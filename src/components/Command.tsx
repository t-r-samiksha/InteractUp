import { useEffect, useRef, useState } from 'react'
import type CommandScene from '../stage/Command'
import type { Ev } from '../stage/Command'
import { parse, type Move } from '../data/maze'
import { usePlaying, useScene } from '../lib/scene'
import { applause } from '../lib/sound'
import { stamp } from '../lib/pass'
import { goTo } from '../lib/motion'
import { MicIcon, Still } from './Bits'

const SR = () => (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
const T = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="arr" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>

/** One minute of Blind Commander. Say it, tap it, or use the arrow keys. */
export function Command() {
  const [st, setSt] = useState<'ready' | 'live' | 'won' | 'lost'>('ready'), [ev, setEv] = useState<Ev | null>(null), [ear, setEar] = useState(false), [msg, setMsg] = useState(''), rec = useRef<any>(null), box = useRef<HTMLDivElement>(null)
  const [cv, scene, ok, load] = useScene<CommandScene>(() => import('../stage/Command'), s => { s.say = on }, true), want = useRef(false)
  const deaf = () => { const r = rec.current; rec.current = null; try { r?.abort() } catch {} setEar(false) }
  const on = (e: Ev) => {
    setEv(e)
    if (e.type === 'bump') setMsg('Bump! That cost 3 seconds.')
    if (e.type === 'move') setMsg('')
    if (e.type === 'won' || e.type === 'lost') { setSt(e.type); deaf(); if (e.type === 'won') { applause(20, 0.8); stamp('command') } }
  }
  usePlaying(st === 'live')
  useEffect(() => deaf, [])
  const start = () => { const s = scene.current; if (!s) return; if (st !== 'ready') s.reset(); setEv(null); setMsg('Your teammate faces the right wall. Start with “forward”.'); s.go(); setSt('live'); box.current?.focus({ preventScroll: true }) }
  // the 3D room is fetched only when somebody wants to play
  const play = () => { if (box.current) goTo(box.current, -84); if (ok === 'on') return start(); want.current = true; load() }
  useEffect(() => { if (ok === 'on' && want.current) { want.current = false; start() } }, [ok])
  const tell = (m: Move) => { if (st === 'live') scene.current?.tell(m) }
  const listen = () => {
    if (rec.current) { deaf(); return }
    const go = () => {
      const r = new (SR())(); rec.current = r; r.lang = 'en-IN'; r.continuous = true; r.interimResults = true; const done: number[] = []
      r.onresult = (e: any) => { for (let i = e.resultIndex; i < e.results.length; i++) { const s = e.results[i][0].transcript as string; if (/\b(stop|wait)\b/i.test(s) && e.results[i].isFinal) scene.current?.halt(); const all = parse(s); all.slice(done[i] ?? 0).forEach(m => scene.current?.tell(m)); done[i] = Math.max(done[i] ?? 0, all.length); setMsg(`Heard: ${s.trim().split(' ').slice(-6).join(' ')}`) } }
      r.onerror = (e: any) => { if (e.error === 'no-speech' || e.error === 'aborted') return; rec.current = null; setEar(false); setMsg('No microphone here. The buttons and arrow keys work too.') }
      r.onend = () => { if (rec.current === r) { try { go() } catch { deaf() } } }
      r.start()
    }
    try { go(); setEar(true) } catch { deaf(); setMsg('No microphone here. The buttons and arrow keys work too.') }
  }
  const key = (e: React.KeyboardEvent) => { const m = ({ ArrowUp: 'go', ArrowLeft: 'left', ArrowRight: 'right' } as Record<string, Move>)[e.key]; if (m && st === 'live') { e.preventDefault(); tell(m) } }
  const add = () => { dispatchEvent(new CustomEvent('plan-game', { detail: 'Blind Commander' })); goTo('planner', 0) }
  const over = st === 'won' || st === 'lost', extra = ev ? ev.used - ev.best : 0
  return <div className="game" id="command" ref={box} tabIndex={-1} onKeyDown={key} role="group" aria-label="Blind Commander, a one-minute game">
    <Still of="command" gone={ok === 'on'} /><canvas ref={cv} className={ok === 'on' ? 'in' : ''} role="img" aria-label="A blindfolded person in a room full of furniture, with a microphone in the far corner" />
    {st === 'live' && <div className="hud"><b className="clock">{ev?.left ?? 60}</b><span>{ev?.used ?? 0} instructions</span></div>}
    {ok === 'off' ? <p className="playnote">This game needs 3D graphics, which this browser has turned off.</p>
      : st === 'ready' ? <div className="playcard"><h2>Blind Commander</h2><p>Your teammate can’t see. You can. Guide them to the mic in 60 seconds.</p><button className="btn coral" onClick={play} disabled={ok === 'wait'}>{ok === 'wait' ? 'Getting it ready…' : 'Take command'}</button></div>
      : over ? <div className="playcard" role="status"><h2>{st === 'won' ? 'They made it.' : 'Time ran out.'}</h2><p>{st === 'won' ? `${ev!.used} instructions, ${ev!.bumps} ${ev!.bumps === 1 ? 'bump' : 'bumps'}. ${extra <= 0 ? 'That is the shortest route there is.' : `The shortest route takes ${ev!.best}.`}` : `The shortest route takes ${ev!.best} instructions. Try short, exact words.`} Teams play the full version on campus.</p><div className="row"><button className="btn coral" onClick={start}>New room</button><button className="btn lineDark" onClick={add}>Add it to my immersion</button></div></div>
      : <div className="pad"><button onClick={() => tell('left')} aria-label="Turn left"><T d="M9 5L4 10l5 5M4 10h9a6 6 0 016 6v3" /></button><button className="big" onClick={() => tell('go')} aria-label="One step forward"><T d="M12 20V5M6 11l6-6 6 6" /></button><button onClick={() => tell('right')} aria-label="Turn right"><T d="M15 5l5 5-5 5M20 10h-9a6 6 0 00-6 6v3" /></button>{SR() && <button className={`talk ${ear ? 'on' : ''}`} onClick={listen} aria-pressed={ear}><MicIcon />{ear ? 'Listening' : 'Use my voice'}</button>}</div>}
    {st === 'live' && <p className="playnote" role="status">{msg}</p>}
  </div>
}
