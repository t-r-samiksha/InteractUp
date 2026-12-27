import { ranking } from '../data/speak'
import { community } from '../data/links'
import { Go, Out } from '../lib/router'
import { RIVAL, YOU, useRank } from '../lib/rank'
import { Arrow, MicIcon } from './Bits'

/** Streak Arena in miniature, played with real rounds and debates. The rules live in lib/rank. */
export function Arena() {
  const r = useRank(), own = (v: number) => r.map.filter(x => x === v).length, mine = own(YOU), n = (k: number, one: string) => `${k} ${one}${k === 1 ? '' : 's'}`
  return <section className="band wine" id="arena"><div className="split top"><div><h2 className="h2" data-say>Streak Arena: win blocks on the map</h2><p className="lead">This is InteractUp’s leaderboard, drawn as a map. It has room for 10,000 blocks. The more you win by speaking, the higher you rank.</p>
    <ul className="arenarules"><li><b>Win a Central Event</b>, one of InteractUp’s official contests, and one new block is added to the map with your name on it.</li><li><b>Win a one-on-one challenge</b> and you take a block from your opponent.</li><li><b>Your rank</b> depends on {ranking.map(r => r.toLowerCase().replace('central events', 'Central Events')).join(', then ')}.</li></ul>
    <p>To play against other members, enter an event. The certificate you earn comes with a code that opens your player account.</p><div className="row"><Out className="btn coral" href={community}>Join the group for the next event <Arrow /></Out></div></div>
    <div><h3 className="arenah">Practise here against the AI team</h3><div className="arenamap" role="img" aria-label={`Practice map. You own ${n(mine, 'block')} and the AI team owns ${own(RIVAL)}.`}>{r.map.map((x, i) => <i key={i} className={`${['', 'own', 'rival'][x]} ${i === r.last ? 'new' : ''}`} />)}</div>
      <p className="arenakey" aria-hidden="true"><span><i className="own" />You: {mine}</span><span><i className="rival" />AI team: {own(RIVAL)}</span><span><i />Empty</span></p>
      <p role="status">{r.land || 'You have no blocks yet. Win a round or a debate to get your first one.'}{!!(r.rounds + r.debates) && ` So far: ${n(r.rounds, 'round')} and ${n(r.debates, 'debate')} won.`}</p>
      <div className="row"><Go className="btn lemon" to="speak" at="booth"><MicIcon />Speak to win a new block</Go><Go className="btn line" to="floor">Debate to take a block</Go></div>
      <p className="sub">Your round counts when it reaches the score shown in the levels above. You win a debate when most of the hall ends up agreeing with you. If you lose one, the AI team takes a block. The map is saved only on this device.</p></div></div></section>
}
