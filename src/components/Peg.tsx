/** The site's people as flat drawings, for places where 3D would only make the page heavier. Feet sit at 0,0 and they are about 100 tall. */
export const shirts = ['#ff4b33', '#ffb9c9', '#f3ee6b', '#ffffff', '#b42e55', '#ffa36e'], skins = ['#8d5a3b', '#c98a5e', '#6d4029', '#e0a67a']
type P = { x?: number; y?: number; s?: number; i?: number; shirt?: string; hair?: 0 | 1 | 2; look?: number; blind?: boolean; phone?: boolean; cls?: string; wait?: number }
export function Peg({ x = 0, y = 0, s = 1, i = 0, shirt = shirts[i % 6], hair = (i % 3) as 0 | 1 | 2, look = 0, blind, phone, cls = '', wait = 0 }: P) {
  const skin = skins[(i * 3 + 1) % 4], f = look * 6
  return <g transform={`translate(${x} ${y}) scale(${s})`}><g className={`peg ${cls}`} style={{ '--d': `${wait}s` } as React.CSSProperties}>
    {hair === 2 && <path d="M-19-76C-23-52-20-44-14-42H14C20-44 23-52 19-76Z" fill="#2a1512" />}
    <path d="M-18 0C-22-30-16-52-9-61H9C16-52 22-30 18 0Q0 6-18 0Z" fill={shirt} />
    {hair === 1 && <circle cy="-97" r="7" fill="#2a1512" />}
    <circle cy="-75" r="18.500" fill={skin} /><path d="M-19-75C-20-100 20-100 19-75Q0-87-19-75Z" fill="#2a1512" />
    <g transform={`translate(${f})`}>{blind ? <rect x="-17" y="-79" width="34" height="9" rx="4" fill="#ff4b33" /> : <><ellipse cx="-6.500" cy="-73" rx="2.300" ry="3" fill="#1d0b0c" /><ellipse cx="6.500" cy="-73" rx="2.300" ry="3" fill="#1d0b0c" /></>}<path d="M-5.500-66q5.500 5 11 0" fill="none" stroke="#1d0b0c" strokeWidth="2" strokeLinecap="round" /></g>
    <circle className="hl" cx="-17" cy="-28" r="5" fill={skin} /><circle className="hr" cx="17" cy="-28" r="5" fill={skin} />
    {phone && <rect className="ph" x="-6" y="-46" width="12" height="17" rx="2" fill="#cfe6ff" />}
  </g></g>
}
export const Plant = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0-22C-22-30-22-52-14-60C-4-50 0-40 0-22C0-46 4-62 12-68C22-54 18-34 0-22Z" fill="#4c8a5f" /><path d="M-13-24H13L9 0H-9Z" fill="#ff8a5c" /></g>
