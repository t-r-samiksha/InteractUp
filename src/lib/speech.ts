import { fillers } from '../data/speak'
export type Result = { topic: string; secs: number; words: number; wpm: number | null; fill: [string, number][]; fillN: number; pauses: number | null; onTopic: string[]; score: number; parts: [string, number, number, string][]; tip: string; text: string; levels: number[]; typed: boolean }
const stop = new Set('why how should the and for with than this that you your what less more into next under been from most over are can our all is a an in to of on by at my it would were be there people'.split(' '))
const esc = (s: string) => s.replace(/ /g, '\\s+')
/** Every number here comes from what was said. The breakdown is shown to the speaker. */
export function analyse(topic: string, text: string, secs: number, levels: number[], typed: boolean): Result {
  const ws = text.toLowerCase().match(/[a-z0-9'’]+/g) ?? [], words = ws.length
  const fill = fillers.map(f => [f, (text.match(new RegExp(`\\b${esc(f)}\\b`, 'gi')) ?? []).length] as [string, number]).filter(f => f[1]).sort((a, b) => b[1] - a[1])
  const fillN = fill.reduce((n, f) => n + f[1], 0)
  const wpm = typed || !words || secs < 4 ? null : Math.round((words / secs) * 60)
  let pauses: number | null = null
  if (!typed && levels.length > 10) { pauses = 0; let q = 0, began = false; for (const l of levels) { if (l > 0.07) { if (began && q >= 13) pauses++; q = 0; began = true } else q++ } }
  const keys = [...new Set((topic.toLowerCase().match(/[a-z]+/g) ?? []).filter(w => w.length > 3 && !stop.has(w)))]
  const onTopic = keys.filter(k => ws.some(w => w.startsWith(k.slice(0, Math.max(4, k.length - 3)))))
  const parts: Result['parts'] = []
  if (wpm !== null) { const off = wpm < 115 ? 115 - wpm : wpm > 155 ? wpm - 155 : 0; parts.push(['Pace', Math.round(Math.max(0, 1 - off / 90) * 40), 40, off ? (wpm < 115 ? 'A little slow. 115 to 155 words a minute is easy to follow.' : 'A little fast. 115 to 155 words a minute is easy to follow.') : 'Right in the easy-listening range.']) }
  if (words) parts.push(['Clean words', Math.round(Math.max(0, 1 - (fillN / words) * 6) * 30), 30, fillN ? `${fillN} filler ${fillN === 1 ? 'word' : 'words'} in ${words}.` : 'No filler words caught.'])
  if (pauses !== null) parts.push(['Flow', Math.max(0, 20 - Math.max(0, pauses - 1) * 5), 20, pauses ? `${pauses} long ${pauses === 1 ? 'pause' : 'pauses'}. One or two sound thoughtful.` : 'No long gaps.'])
  if (words) parts.push(['On topic', Math.round((Math.min(2, onTopic.length) / 2) * 10), 10, onTopic.length ? `You used ${onTopic.slice(0, 3).join(', ')}.` : 'You did not use any key words from the topic.'])
  const max = parts.reduce((n, p) => n + p[2], 0), score = words >= 5 && max ? Math.round((parts.reduce((n, p) => n + p[1], 0) / max) * 100) : 0
  const weak = [...parts].sort((a, b) => a[1] / a[2] - b[1] / b[2])[0]?.[0]
  const tip = words < 5 ? 'Say at least a few sentences and you will get a full reading. Even a messy start counts.'
    : weak === 'Pace' ? (wpm! < 115 ? 'Next time, decide your last line first. Knowing where you will land makes you quicker.' : 'Next time, breathe at every full stop. It will feel too slow to you and perfect to them.')
    : weak === 'Clean words' ? `Next time, swap “${fill[0]?.[0] ?? 'um'}” for silence. A pause sounds confident. A filler does not.`
    : weak === 'Flow' ? 'Next time, use point, reason, example. It gives your brain somewhere to go.' : 'Next time, repeat a word from the topic in your first sentence to anchor yourself.'
  return { topic, secs, words, wpm, fill, fillN, pauses, onTopic, score, parts, tip, text, levels, typed }
}

/** Draws your speech as a one-of-a-kind print. */
export function voiceprint(c: HTMLCanvasElement, r: Result) {
  const W = (c.width = 1080), H = (c.height = 1350), g = c.getContext('2d')!, cx = W / 2, cy = 560
  const f = (s: number, w = 800, wd = 100) => { g.font = `${w} ${s}px "Archivo Variable", sans-serif`; (g as any).fontStretch = wd > 110 ? 'expanded' : 'normal' }
  g.fillStyle = '#ff4b33'; g.fillRect(0, 0, W, H)
  let lv = r.levels.length ? r.levels : [...r.text].map(ch => (ch.charCodeAt(0) % 32) / 32)
  if (!lv.length) lv = [0.1]
  const n = 180, bars = Array.from({ length: n }, (_, i) => { const a = Math.floor((i / n) * lv.length), b = Math.max(a + 1, Math.floor(((i + 1) / n) * lv.length)); return Math.max(...lv.slice(a, b)) })
  g.lineCap = 'round'
  bars.forEach((v, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2, r0 = 185, r1 = r0 + 14 + v * 235; g.strokeStyle = v > 0.55 ? '#f3ee6b' : v > 0.25 ? '#ffffff' : '#2b0616'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke() })
  g.fillStyle = '#2b0616'; g.textAlign = 'center'; f(r.score ? 150 : 58, 850, 120); g.fillText(r.score ? String(r.score) : 'Try again', cx, cy + (r.score ? 34 : 18)); if (r.score) { f(32, 650); g.fillText('out of 100', cx, cy + 92) }
  g.textAlign = 'left'; f(46, 750); const words = r.topic.split(' '); let line = '', y = 1080
  for (const w of words) { if (g.measureText(line + w).width > W - 140) { g.fillText(line, 70, y); y += 54; line = '' } line += w + ' ' } g.fillText(line, 70, y)
  g.fillStyle = '#fff'; f(34, 600); g.fillText([r.wpm && `${r.wpm} words a minute`, r.words && `${r.fillN} fillers`, r.typed ? 'typed' : `${Math.round(r.secs)} seconds`].filter(Boolean).join('   '), 70, H - 70)
  g.textAlign = 'right'; g.fillStyle = '#2b0616'; f(34, 850, 120); g.fillText('InteractUp', W - 70, H - 70)
}
