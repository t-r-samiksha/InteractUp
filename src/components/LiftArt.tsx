import { forwardRef, memo } from 'react'
import { Peg, Plant } from './Peg'

export const TOP = 20, FLOOR = 190
/** Moves the lift. It climbs only while somebody is talking, and falls quiet when they do. */
export class Lift {
  talking = false; onFloor: (f: number) => void = () => {}
  private mode: 'idle' | 'ride' | 'top' = 'idle'; private p = 0; private y = 0; private quiet = 0; private speed = 0; private f = 0; private was = ''
  constructor(private root: HTMLElement, private calm: boolean) {}
  ride() { this.mode = 'ride'; this.p = this.quiet = this.f = 0 }
  end(top: boolean) { this.mode = top ? 'top' : 'idle'; if (!top) this.p = 0 }
  frame(dt: number) {
    const ride = this.mode === 'ride'; if (ride) this.quiet = this.talking ? 0 : this.quiet + dt
    const go = ride && this.quiet < 1.1, k = (s: number) => (this.calm ? 1 : 1 - Math.exp(-s * dt)); this.speed += ((go ? 1 : 0) - this.speed) * k(go ? 3 : 5); if (ride) this.p = Math.min(1, this.p + (this.speed * dt) / 36)
    const y = this.y + (this.p * TOP * FLOOR - this.y) * k(ride ? 9 : 2.4); if (Math.abs(y - this.y) > 0.02) { this.y = y; (this.root.querySelector('.shaft') as HTMLElement).style.transform = `translate3d(-50%,${y.toFixed(1)}px,0)` }
    const fl = Math.min(TOP, Math.floor(this.p * TOP + 0.02)); if (fl !== this.f) { this.f = fl; this.onFloor(fl) }
    const now = this.mode === 'top' ? 'top' : ride ? (go ? 'go' : 'stall') : ''; if (now !== this.was) { this.was = now; this.root.dataset.lift = now }
  }
}
const walls = ['#b42e55', '#ff8a5c', '#ffb9c9', '#8a2148', '#f3ee6b', '#ff4b33']
const Shaft = memo(() => <svg className="shaft" width="900" height={(TOP + 1) * FLOOR + 400} viewBox={`0 ${-TOP * FLOOR - FLOOR - 400} 900 ${(TOP + 1) * FLOOR + 400}`}>
  <circle cx="450" cy={-TOP * FLOOR - 250} r="150" fill="#ffc04a" />
  {Array.from({ length: TOP + 1 }, (_, n) => { const w = walls[n % 6], left = n % 2 === 0; return <g key={n} transform={`translate(0 ${-n * FLOOR})`}>
    <rect y={-FLOOR} width="345" height={FLOOR - 12} fill={w} /><rect x="555" y={-FLOOR} width="345" height={FLOOR - 12} fill={w} /><rect y="-12" width="900" height="12" fill="#ffeede" /><rect x="345" y={-FLOOR} width="210" height={FLOOR - 12} fill="#3d0a20" />
    <rect x="60" y="-150" width="92" height="74" rx="6" fill="#ffe9b8" /><path d="M106-150V-76M60-113H152" stroke="#2b0616" strokeOpacity=".35" strokeWidth="5" /><rect x="736" y="-66" width="112" height="8" rx="4" fill="#fff" /><path d="M756-58V-12M828-58V-12" stroke="#2b0616" strokeWidth="7" /><rect x="766" y="-96" width="44" height="30" rx="3" fill="#2b0616" />
    <rect x="578" y="-164" width="56" height="56" rx="14" fill={n === TOP ? '#ff4b33' : '#fff'} /><text x="606" y="-125" textAnchor="middle" fontSize="32" fontWeight="800" fill="#2b0616">{n || 'G'}</text>
    {n === TOP ? [214, 280, 700].map((x, i) => <Peg key={x} x={x} y={-12} s={1.05} i={i + 1} look={x < 450 ? 0.5 : -0.5} cls="fan" wait={i * 0.12} />) : <Peg x={left ? 272 : 668} y={-12} s={1.05} i={n + 2} look={left ? 0.5 : -0.5} phone={n % 4 === 1} />}{n % 3 === 1 && <Plant x={left ? 700 : 210} y={-12} />}
  </g> })}
</svg>)
/** The cabin stays still and the building slides past it. */
export const LiftArt = forwardRef<HTMLDivElement>((_, ref) => <div className="liftart" ref={ref} role="img" aria-label="You and an investor standing in a lift"><Shaft />
  <svg className="cabin" viewBox="0 0 220 230"><path d="M110-900V20" stroke="#ffcf70" strokeWidth="5" /><rect x="8" y="14" width="204" height="210" rx="10" fill="#ffcf70" /><rect x="19" y="26" width="182" height="184" fill="#7a1a3c" /><path className="beam" d="M62 36H158L190 210H30Z" fill="#fff2c4" /><rect x="58" y="26" width="104" height="11" rx="4" fill="#fff6dc" /><path d="M19 138H201" stroke="#ffcf70" strokeWidth="5" /><Peg x={72} y={209} s={1.38} i={1} shirt="#ff4b33" look={0.7} cls="me" /><Peg x={148} y={209} s={1.38} i={3} shirt="#fff" hair={0} look={-0.7} phone cls="inv" /></svg>
  <div className="bits" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ['#ff4b33', '#ffb9c9', '#f3ee6b', '#fff'][i % 4], animationDelay: `${(i % 9) * 0.13}s` }} />)}</div></div>)
