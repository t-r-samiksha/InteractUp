import { useEffect, useRef, useState } from 'react'
import type ShopScene from '../stage/Shop'
import { checks, problems } from '../data/shop'
import { usePlaying, useScene } from '../lib/scene'
import { applause } from '../lib/sound'
import { stamp } from '../lib/pass'
import { goTo } from '../lib/motion'
import { Still } from './Bits'

const SECS = 45
/** Mystery shopper. Real buttons float over the 3D shop, so it works by mouse, touch and keyboard. */
export function Audit() {
  const [st, setSt] = useState<'ready' | 'live' | 'done'>('ready'), [left, setLeft] = useState(SECS), [got, setGot] = useState<string[]>([]), [fine, setFine] = useState<string[]>([]), [msg, setMsg] = useState(''), dots = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null)
  const [cv, scene, ok, load] = useScene<ShopScene>(() => import('../stage/Shop'), s => { s.onPlace = ps => { const d = dots.current; if (d) ps.forEach((p, i) => { (d.children[i] as HTMLElement).style.transform = `translate3d(${p.x}px,${p.y}px,0)` }) } }, true), want = useRef(false)
  usePlaying(st === 'live')
  const all5 = got.length === problems
  // the clock stops on the last find, so it cannot hold up the result
  useEffect(() => { if (st !== 'live' || all5) return; const t = setInterval(() => { if (!document.hidden) setLeft(l => Math.max(0, l - 1)) }, 1000); return () => clearInterval(t) }, [st, all5])
  useEffect(() => { if (st === 'live' && (left <= 0 || got.length === problems)) { const all = got.length === problems, t = setTimeout(() => { setSt('done'); if (scene.current) scene.current.live = false; if (all) { applause(16, 0.7); stamp('audit') } }, all ? 1300 : 0); return () => clearTimeout(t) } }, [left, got, st])
  const start = () => { scene.current?.reset(); setGot([]); setFine([]); setLeft(SECS); setMsg('Tap anything that looks wrong.'); setSt('live'); box.current?.focus({ preventScroll: true }) }
  // the 3D room is fetched only when somebody wants to play
  const play = () => { if (ok === 'on') return start(); want.current = true; load() }
  useEffect(() => { if (ok === 'on' && want.current) { want.current = false; start() } }, [ok])
  const tap = (id: string) => {
    if (st !== 'live' || got.includes(id) || fine.includes(id) || left <= 0) return
    const c = checks.find(x => x.id === id)!
    if (c.bad) { setGot([...got, id]); scene.current?.spot(id); setMsg(c.bad + '.') } else { setFine([...fine, id]); setLeft(l => Math.max(0, l - 3)); setMsg(c.ok! + ' Minus 3 seconds.') }
  }
  // targets sit close together on a phone, so a tap picks whichever open one is nearest to the finger
  const near = (e: React.MouseEvent, id: string) => {
    if (!e.detail) return id
    let best = id, min = 1e9
    ;[...dots.current!.children].forEach((n, i) => { const c = checks[i]; if (got.includes(c.id) || fine.includes(c.id)) return; const b = n.getBoundingClientRect(), d = Math.hypot(b.left - e.clientX, b.top - e.clientY); if (d < min) { min = d; best = c.id } })
    return best
  }
  const bad = checks.filter(c => c.bad), use = () => { dispatchEvent(new CustomEvent('brief-audit', { detail: `Check our stores for: ${bad.map(c => c.bad!.charAt(0).toLowerCase() + c.bad!.slice(1)).join('; ')}.` })); goTo('brief', 0) }
  return <div className="game shop" id="audit" ref={box} tabIndex={-1} role="group" aria-label="Mystery shopper, a 45-second game">
    <Still of="shop" gone={ok === 'on'} /><canvas ref={cv} className={ok === 'on' ? 'in' : ''} role="img" aria-label="A small shop seen from above, with staff, customers and shelves" />
    <div ref={dots} className="dotsover" hidden={st !== 'live'}>{checks.map(c => <button key={c.id} className={got.includes(c.id) ? 'yes' : fine.includes(c.id) ? 'no' : ''} onClick={e => tap(near(e, c.id))} aria-label={`${c.look}${got.includes(c.id) ? ': problem found' : fine.includes(c.id) ? ': nothing wrong' : ''}`}><i /></button>)}</div>
    {st === 'live' && <><div className="hud"><b className="clock">{left}</b><span>{got.length} of {problems} found</span></div><p className="playnote" role="status">{msg}</p></>}
    {ok === 'off' ? <p className="playnote">This game needs 3D graphics, which this browser has turned off.</p>
      : st === 'ready' ? <div className="playcard"><h2>Be our mystery shopper</h2><p>Five things are wrong in this shop. Find them in 45 seconds.</p><button className="btn dark" onClick={play} disabled={ok === 'wait'}>{ok === 'wait' ? 'Getting it ready…' : 'Walk in'}</button></div>
      : st === 'done' && <div className="playcard" role="status"><h2>{got.length === problems ? 'Sharp eyes. All five.' : `${got.length} of ${problems} found.`}</h2><ul className="found">{bad.map(c => <li key={c.id} className={got.includes(c.id) ? 'y' : ''}>{c.bad}{!got.includes(c.id) && ' (missed)'}</li>)}</ul><p>Our student teams do this in real stores and send you a report.</p><div className="row"><button className="btn dark" onClick={use}>Audit my stores</button><button className="btn lineDark" onClick={start}>Try again</button></div></div>}
  </div>
}
