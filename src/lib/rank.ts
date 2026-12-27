import { useSyncExternalStore } from 'react'
import { levels, minWords, targets } from '../data/speak'

/** Practice levels and the practice map. Both move only when somebody really speaks or debates here. Kept on this device. */
export const W = 12, H = 6, YOU = 1, RIVAL = 2
export type Earned = { s: number; d: string; topic: string; typed: boolean }
type Rank = { lv: number; hold: boolean; streak: number; rounds: number; debates: number; earned: Record<number, Earned>; map: number[]; last: number; say: string; land: string }
const fresh = (): Rank => { const map = Array<number>(W * H).fill(0); [28, 29, 40, 41, 42, 53].forEach(i => (map[i] = RIVAL)); return { lv: 0, hold: false, streak: 0, rounds: 0, debates: 0, earned: {}, map, last: -1, say: '', land: '' } }
const KEY = 'iu-rank', subs = new Set<() => void>()
let now = fresh(); try { const x = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (x && Number.isInteger(x.lv) && x.lv >= 0 && x.lv < levels.length && x.earned && Array.isArray(x.map) && x.map.length === W * H) now = { ...now, ...x, last: -1 } } catch {}
const set = (n: Rank) => { now = n; try { localStorage.setItem(KEY, JSON.stringify(n)) } catch {} subs.forEach(f => f()) }
export const useRank = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => now, () => now)
export const startOver = () => set(fresh())
/** The score that wins the next round. After a loss, you first win again at your own level. */
export const target = (r: Rank) => targets[r.hold ? r.lv - 1 : Math.min(r.lv, targets.length - 1)]

const around = (i: number) => [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(k => k >= 0 && k < W * H)
/** Moves one block from `from` to `to`, next to land the new owner already has when there is some. */
const move = (map: number[], from: number, to: number) => {
  const all = map.flatMap((x, i) => (x === from ? [i] : [])), near = all.filter(i => around(i).some(k => map[k] === to)), l = near.length ? near : all, i = l.length ? l[Math.floor(Math.random() * l.length)] : -1
  return { map: map.map((x, k) => (k === i ? to : x)), last: i }
}
/** One finished 30-second round. */
let before = ''
export function round(x: { score: number; words: number; topic: string; typed: boolean; text: string }) {
  const r = now, need = target(r), was = levels[r.lv]
  if (x.words < minWords) return set({ ...r, last: -1, say: `That round had ${x.words} words. A round needs at least ${minWords} to count towards your level.` })
  const same = x.typed && x.text.trim() === before; if (x.typed) before = x.text.trim()
  if (same) return set({ ...r, last: -1, say: 'You already used those exact words. Write something new for this round to count.' })
  if (x.score < need) return set({ ...r, last: -1, streak: 0, hold: r.lv > 0, say: r.lv ? `You scored ${x.score} and needed ${need}. You keep ${was}. Win a round to start climbing again.` : `You scored ${x.score}. Reach ${need} to earn ${levels[1]}.` })
  const up = !r.hold && r.lv < levels.length - 1, lv = up ? r.lv + 1 : r.lv, old = r.earned[lv], d = new Date().toLocaleDateString('en-CA')
  const land = move(r.map, 0, YOU)
  set({ ...r, ...land, lv, hold: false, streak: r.streak + 1, rounds: r.rounds + 1, earned: old && old.s >= x.score ? r.earned : { ...r.earned, [lv]: { s: x.score, d, topic: x.topic, typed: x.typed } },
    say: up ? `You scored ${x.score} and reached ${levels[lv]}. Your practice certificate is ready.` : r.hold ? `You scored ${x.score} and defended ${was}. You can climb again from here.` : `You scored ${x.score}. ${was} is the top level, and you kept it.`,
    land: land.last < 0 ? 'You won a speaking round, but every block is taken. Win a debate to take one.' : 'You won a speaking round, so a new block is yours.' })
}
/** One finished debate on the Open Floor. */
export function debate(won: boolean) {
  const r = now, land = move(r.map, won ? RIVAL : YOU, won ? YOU : RIVAL)
  set({ ...r, ...land, debates: r.debates + (won ? 1 : 0), land: won ? (land.last < 0 ? 'You won the debate, and there are no AI blocks left to take.' : 'You won a debate, so you took a block from the AI team.') : land.last < 0 ? 'You lost a debate. You had no block to lose, so go again.' : 'You lost a debate, so the AI team took one of your blocks.' })
}

/* ---------- certificates ---------- */
const tidy = (s: string) => s.trim().replace(/\s+/g, ' ')
const mark = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619); return (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(-6) }
const day = (d: string) => new Date(`${d}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
export const certId = (lv: number, e: Pick<Earned, 's' | 'd'>, name: string) => { const a = `PR-${lv}${String(e.s).padStart(3, '0')}-${e.d.replace(/-/g, '')}`; return `${a}-${mark(`${a}|${tidy(name).toLowerCase()}`)}` }
export const isPractice = (id: string) => /^\s*pr-/i.test(id)
/** Reads a practice certificate ID. Null when the ID and the name do not belong together. */
export function readCert(id: string, name: string) {
  const m = id.trim().toUpperCase().match(/^PR-(\d)(\d{3})-(\d{4})(\d\d)(\d\d)-[0-9A-Z]{6}$/); if (!m) return null
  const lv = Number(m[1]), s = Number(m[2]), d = `${m[3]}-${m[4]}-${m[5]}`; if (!levels[lv] || !lv || certId(lv, { s, d }, name) !== id.trim().toUpperCase()) return null
  return { level: levels[lv], score: s, day: day(d) }
}
export async function drawCert(lv: number, e: Earned, who: string) {
  try { await document.fonts.load('800 60px "Archivo Variable"') } catch {}
  const name = tidy(who), c = document.createElement('canvas'), w = (c.width = 1600), h = (c.height = 1131), g = c.getContext('2d')!, col = lv < 3 ? '#ff4b33' : lv < 5 ? '#ffffff' : '#f3ee6b'
  const f = (s: number, b = 650) => { g.font = `${b} ${s}px "Archivo Variable", sans-serif` }, t = (s: string, x: number, y: number, room = w - 200) => g.fillText(s, x, y, room)
  g.fillStyle = '#2b0616'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffb9c9'; g.lineWidth = 4; g.strokeRect(44, 44, w - 88, h - 88)
  g.fillStyle = '#ffb9c9'; f(40, 750); t('Speaking practice certificate', 100, 160); g.fillStyle = '#fff'; let s = 120; f(s, 820); while (s > 54 && g.measureText(name).width > w - 200) f((s -= 4), 820); t(name, 100, 330)
  f(40, 500); t('reached the practice level', 100, 430); g.fillStyle = col; f(170, 850); t(levels[lv], 100, 610)
  g.fillStyle = '#fff'; f(40, 500); t(`by scoring ${e.s} out of 100 in a ${e.typed ? 'typed' : '30-second spoken'} round`, 100, 710); g.fillStyle = '#ffb9c9'; f(34, 500); t(`Topic: ${e.topic}`, 100, 770)
  g.fillStyle = '#fff'; f(34, 700); t(day(e.d), 100, 930); t(`ID: ${certId(lv, e, name)}`, 100, 985); g.fillStyle = '#ffb9c9'; f(26, 500); t('Earned on the practice site. This is not an official InteractUp contest certificate.', 100, 1040)
  await new Promise<void>(ok => c.toBlob(b => { if (b) { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = `practice-certificate-${levels[lv].toLowerCase().replace(' ', '-')}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000) } ok() }))
}
