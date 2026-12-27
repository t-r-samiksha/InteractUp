import { Peg } from './Peg'

/** Twelve stools. People arrive as you answer, and the one nearest to you stays free. */
const seats = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); return { i, x: 300 + x * 208, y: 258 + z * 96, z, s: 0.98 + z * 0.2, look: -x * 0.8, order: (i * 7) % 11 } }).sort((a, b) => a.z - b.z)
export function CircleArt({ full }: { full: number }) {
  const n = [0, 4, 8, 11][full]
  return <svg className={`circleart ${full === 3 ? 'done' : ''}`} viewBox="20 60 560 400" role="img" aria-label={`A circle of twelve seats, ${n} of them taken`}>
    <ellipse cx="300" cy="272" rx="272" ry="136" fill="#2b0616" /><ellipse cx="300" cy="272" rx="248" ry="122" fill="none" stroke="#b42e55" strokeWidth="5" /><ellipse cx="300" cy="272" rx="112" ry="54" fill="none" stroke="#ff4b33" strokeWidth="5" />
    <path className="beam" d="M262 372L236 60H364L338 372Z" fill="#f3ee6b" />
    {seats.map(q => <g key={q.i}><g className={q.i ? '' : 'mine'} transform={`translate(${q.x} ${q.y})`}><path d={`M${-26 * q.s}-4V${15 * q.s}Q0 ${28 * q.s} ${26 * q.s} ${15 * q.s}V-4Z`} fill={q.i ? '#e0708a' : '#d9d34a'} /><ellipse cy="-4" rx={26 * q.s} ry={9 * q.s} fill={q.i ? '#ff9fb4' : '#f3ee6b'} /></g>
      {q.i > 0 && <Peg x={q.x} y={q.y - 2} s={q.s} i={q.i} look={q.look} cls={`seat ${q.order < n ? 'here' : ''}`} wait={(q.order % 4) * 0.12} />}</g>)}
  </svg>
}
