import { events, match, questions } from '../data/circles'

/** A first month from the same three answers that pick the circle: practise, join, turn up. */
const practices: Record<string, { t: string; to: string; at?: string }> = {
  speak: { t: 'Speak for 30 seconds', to: 'speak' }, brand: { t: 'Write your first LinkedIn post', to: 'speak', at: 'post' },
  friends: { t: 'Talk to Tara on the Open Floor', to: 'floor' }, think: { t: 'Try a group discussion on the Open Floor', to: 'floor' }, pitch: { t: 'Pitch in the lift', to: 'circles', at: 'startup' },
}
const evs: Record<string, string> = { speak: 'debates', brand: 'talks', friends: 'mixer', think: 'casing', pitch: 'talks' }
export const plan = ([who, want]: string[]) => { const id = who === 'pro' && want !== 'speak' && want !== 'think' ? 'meetup' : evs[want] ?? 'debates'; return { practice: practices[want] ?? practices.speak, circle: match([who, want])[0], event: events.find(e => e.id === id)! } }

const KEY = 'iu-month', fine = (x: unknown): x is string[] => Array.isArray(x) && x.length === 3 && questions.every((q, i) => q.options.some(o => o[0] === x[i]))
export const readMonth = () => { try { const x = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return fine(x) ? x : null } catch { return null } }
export const keepMonth = (a: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(a)) } catch {} }
export const clearMonth = () => { try { localStorage.removeItem(KEY) } catch {} }

export function drawMonth(a: string[]) {
  const p = plan(a), c = document.createElement('canvas'), W = (c.width = 1080), H = (c.height = 1350), g = c.getContext('2d')!, f = (s: number, w = 700) => { g.font = `${w} ${s}px "Archivo Variable", sans-serif` }
  g.fillStyle = '#ff4b33'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(60, 60, W - 120, H - 120, 70); g.fill()
  g.fillStyle = '#2b0616'; f(104, 850); g.fillText('My first month', 120, 215)
  const rows = [['Week 1', p.practice.t], ['Week 2', `Join ${p.circle.name}`], ['Weeks 3 and 4', p.event.title]]
  rows.forEach(([w, t], i) => {
    const y = 300 + i * 290; g.fillStyle = ['#f3ee6b', '#ffb9c9', '#f3ee6b'][i]; g.beginPath(); g.roundRect(120, y, W - 240, 255, [60, 60, 60, 14]); g.fill(); g.fillStyle = '#2b0616'; f(34, 600); g.fillText(w, 165, y + 68); f(56, 800)
    let line = '', k = 0; for (const word of t.split(' ')) { if (g.measureText(`${line} ${word}`).width > W - 340 && line) { g.fillText(line, 165, y + 142 + k++ * 62); line = word } else line = line ? `${line} ${word}` : word } g.fillText(line, 165, y + 142 + k * 62)
  })
  f(36, 650); g.fillText('InteractUp', 120, H - 110)
  c.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b), x = document.createElement('a'); x.href = u; x.download = 'my-first-month.png'; x.click(); setTimeout(() => URL.revokeObjectURL(u), 4000) })
}
