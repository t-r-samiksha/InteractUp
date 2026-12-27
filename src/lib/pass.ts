import { useSyncExternalStore } from 'react'

/** Your night at InteractUp: one stamp for one thing done on each page. Kept on this device only. */
export const stamps = [
  { id: 'speak', t: 'Took the mic', page: 'speak', at: 'booth', todo: 'Speak for 30 seconds' },
  { id: 'circle', t: 'Found a circle', page: 'circles', at: 'match', todo: 'Take your seat' },
  { id: 'command', t: 'Led the way', page: 'colleges', at: 'command', todo: 'Guide a blindfolded teammate' },
  { id: 'audit', t: 'Spotted the problems', page: 'companies', at: 'audit', todo: 'Audit a shop' },
  { id: 'wall', t: 'Met the room', page: 'about', at: 'wall', todo: 'Look closer in the museum' },
] as const
export type Stamp = (typeof stamps)[number]['id']
let got: string[] = []; try { const x = JSON.parse(localStorage.getItem('iu-pass') ?? '[]'); if (Array.isArray(x)) got = x.filter(i => stamps.some(s => s.id === i)) } catch {}
const subs = new Set<() => void>()
export const stamp = (id: Stamp) => { if (got.includes(id)) return; got = [...got, id]; try { localStorage.setItem('iu-pass', JSON.stringify(got)) } catch {} subs.forEach(f => f()) }
export const usePass = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => got, () => got)

export function drawPass() {
  const c = document.createElement('canvas'), W = (c.width = 1080), H = (c.height = 1350), g = c.getContext('2d')!
  const f = (s: number, w = 800, wide = false) => { g.font = `${w} ${s}px "Archivo Variable", sans-serif`; (g as any).fontStretch = wide ? 'expanded' : 'normal' }
  g.fillStyle = '#f3ee6b'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b0616'; f(132, 850, true); g.fillText('I found', 70, 200); g.fillText('my voice.', 70, 325)
  const col = ['#ff4b33', '#ffb9c9', '#ffffff', '#2b0616', '#ff4b33']
  stamps.forEach((s, i) => { const x = [250, 640, 860, 330, 700][i], y = [560, 520, 770, 860, 1010][i], r = [165, 140, 125, 140, 150][i]; g.save(); g.translate(x, y); g.rotate([-0.12, 0.1, 0.16, 0.08, -0.1][i]); g.fillStyle = col[i]; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.beginPath(); g.moveTo(-r * 0.75, r * 0.4); g.lineTo(-r * 0.95, r * 1.1); g.lineTo(-r * 0.1, r * 0.8); g.fill(); g.fillStyle = i === 3 ? '#fff' : '#2b0616'; g.textAlign = 'center'; f(r * 0.27, 780); const w = s.t.split(' '), h = Math.ceil(w.length / 2); g.fillText(w.slice(0, h).join(' '), 0, -r * 0.04); g.fillText(w.slice(h).join(' '), 0, r * 0.26); g.restore() })
  g.fillStyle = '#2b0616'; f(38, 650); g.fillText('One night at InteractUp', 70, H - 75); g.textAlign = 'right'; g.fillText('Find your voice', W - 70, H - 75)
  c.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'my-night-at-interactup.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000) })
}
