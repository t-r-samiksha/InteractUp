import { useState } from 'react'
import { ranking } from '../data/speak'
import { community } from '../data/links'
import { Out } from '../lib/router'
import { Arrow } from './Bits'

const W = 12, H = 6, YOU = 1, RIVAL = 2
const first = () => { const g = Array<number>(W * H).fill(0); [28, 29, 40, 41, 42, 53].forEach(i => (g[i] = RIVAL)); return g }
const around = (i: number) => [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(k => k >= 0 && k < W * H)
/** Streak Arena in miniature. New land always grows from land that is already there. */
export function Arena() {
  const [g, setG] = useState(first), [say, setSay] = useState('You have no blocks yet. Win a Central Event to get your first one.'), [last, setLast] = useState(-1)
  const mine = g.filter(x => x === YOU).length, pick = (l: number[]) => l[Math.floor(Math.random() * l.length)]
  const put = (i: number, v: number, t: string) => { setG(g.map((x, k) => (k === i ? v : x))); setLast(i); setSay(t) }
  const where = (v: number) => g.flatMap((x, i) => (x === v ? [i] : []))
  const event = () => { const free = where(0).filter(i => around(i).some(k => g[k])), near = free.filter(i => around(i).some(k => g[k] === YOU)), i = pick(near.length ? near : free); if (i === undefined) return setSay('Every block here is taken. From now on, blocks only change hands through challenges.'); put(i, YOU, 'You won a Central Event, so a brand new block was added to the map. It is yours.') }
  const duel = (won: boolean) => {
    if (won) { const l = where(RIVAL), near = l.filter(i => around(i).some(k => g[k] === YOU)), i = pick(near.length ? near : l); return i === undefined ? setSay('No rivals left on this map. You own it all.') : put(i, YOU, 'You won the challenge, so your opponent’s block is now yours.') }
    const i = pick(where(YOU)); i === undefined ? setSay('You have no block to lose yet. Win a Central Event first.') : put(i, RIVAL, 'You lost the challenge, so your block went to your opponent.')
  }
  return <section className="band wine" id="arena"><div className="split top"><div><h2 className="h2" data-say>Streak Arena: win blocks on the map</h2><p className="lead">This is InteractUp’s leaderboard, drawn as a map. It has room for 10,000 blocks. The more you win by speaking, the higher you rank.</p>
    <ul className="arenarules"><li><b>Win a Central Event</b>, one of InteractUp’s official contests, and one new block is added to the map with your name on it.</li><li><b>Win a one-on-one challenge</b> and you take a block from your opponent.</li><li><b>Your rank</b> depends on {ranking.map(r => r.toLowerCase().replace('central events', 'Central Events')).join(', then ')}.</li></ul>
    <p>To play for real, enter an event. The certificate you earn comes with a code that opens your player account.</p><div className="row"><Out className="btn coral" href={community}>Join the group for the next event <Arrow /></Out></div></div>
    <div><div className="arenamap" role="img" aria-label={`Practice map. You own ${mine} blocks and rivals own ${where(RIVAL).length}.`}>{g.map((x, i) => <i key={i} className={`${['', 'own', 'rival'][x]} ${i === last ? 'new' : ''}`} />)}</div>
      <p className="arenakey" aria-hidden="true"><span><i className="own" />You: {mine}</span><span><i className="rival" />Rivals: {where(RIVAL).length}</span><span><i />Empty</span></p>
      <div className="row"><button className="btn lemon" onClick={event}>Pretend I won an event</button><button className="btn line" onClick={() => duel(true)}>Pretend I won a challenge</button><button className="btn line" onClick={() => duel(false)}>Pretend I lost a challenge</button></div>
      <p role="status">{say}</p><p className="sub">This is a small practice map, so nothing here is saved or counted.</p></div></div></section>
}
