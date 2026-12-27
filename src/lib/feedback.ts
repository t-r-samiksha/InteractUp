import { guests, talks, stories, type Guest } from '../data/floor'
import { review } from './mika'

export type Said = { by: Guest | 'you'; t: string }
/** What people get when an activity on the Open Floor ends. The AI writes it when it is on. Otherwise it is worked out here from their own words. */
export type Report = { title: string; end: string; good: string; next: string }
const big = (t: string) => new Set(t.toLowerCase().match(/[a-z]{5,}/g) ?? [])
const count = (t: string) => t.trim().split(/\s+/).length
const quote = (t: string) => { const w = t.trim().replace(/[.!?]+$/, '').split(/\s+/); return `“${w.slice(0, 14).join(' ')}${w.length > 14 ? '…' : ''}”` }
const best = (l: string[], score: (t: string) => number) => [...l].sort((a, b) => score(b) - score(a))[0] ?? ''

/** Spoken words arrive without question marks, so the wording counts too. */
export const asks = (t: string) => /\?|\b(what|why|how|where|when|who|do|did|does|would|could|can|will|have|are|were|should)( \w+){0,2} (you|your)\b|\b(hear from|your (view|turn|thoughts|opinion))\b/i.test(t)

/** What you did in a group discussion, counted from the words themselves. */
export function marks(log: Said[]) {
  let mine = 0, points = 0, built = 0, words = 0, all = 0; const asked = new Set<string>()
  log.forEach((l, i) => {
    const n = count(l.t); all += n; if (l.by !== 'you') return
    words += n; mine++; const t = l.t.toLowerCase(), before = log.slice(0, i).filter(x => x.by !== 'you').slice(-2), names = guests.filter(g => t.includes(g.name.toLowerCase()))
    if (asks(t)) names.forEach(g => asked.add(g.id))
    if (n > 7 && /\b(because|so that|for example|which means|once|when i|if|since|\d+)\b/.test(t)) points++
    const w = big(t); if ((names.length && n > 6) || /\b(agree|disagree|your point|you said|building on|adding to|what .* said)\b/.test(t) || before.some(b => [...big(b.t)].filter(x => w.has(x)).length > 1)) built++
  })
  return { mine, points, built, asked: asked.size, share: all ? Math.round((words / all) * 100) : 0 }
}
export function groupReport(log: Said[], n: number): Report {
  const m = marks(log), mine = log.filter(l => l.by === 'you').map(l => l.t), end = talks[n].close
  if (!m.mine) return { title: 'You listened to the whole thing.', end, good: 'You let everyone finish, and listening is half of a group discussion.', next: 'Say one sentence early. The first one is the hardest. Try: “I agree with Leela, because…”' }
  return { title: m.points && m.built && m.asked ? 'They would want you in the group.' : 'You were part of it.', end,
    good: m.asked ? 'You brought somebody else into the discussion, which most people forget to do.' : m.built ? 'You built on what somebody had just said, so the discussion moved forward.' : m.points ? `You gave a reason with your view: ${quote(best(mine, t => count(t)))}.` : 'You spoke up, and that is the hardest part.',
    next: !m.asked ? 'Ask somebody quiet what they think. Try: “Tara, what do you think?”' : !m.built ? 'Begin with what somebody just said, then add to it. Try: “Kabir said… and I would add…”' : !m.points ? 'Give a reason with your view, using the word because.' : m.share > 45 ? 'Leave a little more room for the others.' : 'Try to sum up the discussion in one sentence at the end.' }
}
export function debateReport(log: Said[], won: number, withYou: number): Report {
  const mine = log.filter(l => l.by === 'you').map(l => l.t), top = best(mine, t => review(t, 0).good * 100 + count(t)), r = review(top, 0)
  return { title: !won ? 'Nobody moved. Yet.' : withYou === guests.length ? 'The whole room is with you.' : `You moved ${won} ${won === 1 ? 'person' : 'people'}.`, end: `${withYou} of ${guests.length} people ended on your side.`, good: `Your strongest argument was ${quote(top)}. ${r.plus}`, next: r.fix.replace('I would hire that answer. Keep it.', 'Answer the other side’s best point before you make your own.') }
}
export function chatReport(log: Said[], name: string): Report {
  const mine = log.filter(l => l.by === 'you').map(l => l.t), words = mine.reduce((n, t) => n + count(t), 0), r = review(mine.join('. '), 0), asked = mine.filter(asks).length, interview = name === 'Leela'
  return { title: interview ? 'You finished the practice interview.' : `You had a real talk with ${name}.`, end: `You spoke ${mine.length} ${mine.length === 1 ? 'time' : 'times'} and used ${words} words.`, good: asked && !interview ? 'You asked a question back, and that keeps a conversation alive.' : `${r.plus} Your fullest answer was ${quote(best(mine, count))}.`, next: !asked && !interview ? `Ask ${name} something back, so both of you are talking.` : r.fix.replace('I would hire that answer. Keep it.', 'Try the same answers again in fewer words.') }
}
export function storyReport(log: Said[], n: number): Report {
  const linked = (t: string) => { const i = log.findIndex(l => l.by === 'you' && l.t === t), w = big(t); return i > 0 ? [...big(log[i - 1].t)].filter(x => w.has(x)).length : 0 }
  const detail = (t: string) => (/["“”']/.test(t) ? 1 : 0) + (/\d|\b(two|three|four|five|six|ten)\b/i.test(t) ? 1 : 0) + (t.match(/\b(red|blue|green|yellow|black|white|old|cold|warm|wet|loud|quiet|smell\w*|sound\w*|heard|saw|whisper\w*|laugh\w*|smil\w*|light|dark|rain\w*)\b/gi)?.length ?? 0)
  const turn = /\b(but|suddenly|until|instead|except|however|then)\b/i, mine = log.filter(l => l.by === 'you').map(l => l.t), top = best(mine, t => detail(t) * 3 + linked(t) * 3 + Math.min(count(t), 20) / 5)
  return { title: stories[n].title, end: '',
    good: `Your strongest line was ${quote(top)}. ${detail(top) ? 'It has a detail people can picture.' : linked(top) ? 'It picked up the line before it, so the story held together.' : 'It kept the story moving.'}`,
    next: mine.every(t => count(t) < 7) ? 'Make one line longer, with something people can see, hear or smell.' : !mine.some(t => detail(t)) ? 'Add one detail people can see, hear or smell, such as a colour, a sound or a number.' : !mine.some(t => turn.test(t)) ? 'Bring in a problem. Start one line with “But then…”' : !mine.some(t => linked(t)) ? 'Pick up a word from the line before yours, so the story holds together.' : 'Tell the whole story aloud in one minute, from memory.' }
}
