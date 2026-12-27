import { byId, circles, type Circle } from '../data/circles'
import { fillers } from '../data/speak'
import { notes, spots, type Note, type Spot } from '../data/mika'
import type { Guest } from '../data/floor'
import { voice } from './voice'

/** Somebody to walk straight up to when the Open Floor opens. */
export const door: { who?: Guest } = {}

export type Reply = { say: string; meet?: Guest; go?: Spot; now?: boolean; chips?: string[]; act?: 'tour'; link?: { t: string; url: string } }
export type Turn = { role: 'user' | 'assistant'; content: string }

/* ---------- speaking ---------- */
const open: Record<string, number> = { a: 1, o: 0.8, e: 0.62, i: 0.45, u: 0.5, y: 0.4, m: 0, b: 0, p: 0, f: 0.14, v: 0.14, w: 0.35, l: 0.3, r: 0.3 }
const nap = (ms: number) => new Promise(r => setTimeout(r, ms))

/** Speaks with the browser's own voice and works out the mouth shape from the letter being said. */
class Talk {
  /** 0 closed, 1 wide open. The 3D face reads this every frame. */
  mouth = 0
  on = false
  private run = 0; private dumb = false
  private tone = { pitch: 1.18, rate: 1.04 }
  private text = ''; private from = 0; private pos = 0; private cap = 0
  private pick() {
    const all = speechSynthesis.getVoices(), en = all.filter(v => v.lang.startsWith('en'))
    return en.find(v => /en[-_]IN/.test(v.lang) && /natural|neerja|heera|google/i.test(v.name)) ?? en.find(v => /en[-_]IN/.test(v.lang)) ?? en.find(v => /natural|google/i.test(v.name)) ?? en[0]
  }
  stop() { this.run++; this.on = false; this.mouth = 0; try { speechSynthesis.cancel() } catch {} }
  /** Resolves true if it got to the end, false if it was interrupted. */
  async say(text: string, sound: boolean, at: (chars: number) => void, tone = { pitch: 1.18, rate: 1.04 }) {
    this.tone = tone
    this.stop(); const me = this.run; this.on = true; this.text = text; this.pos = 0
    // Short pieces: Chrome cuts off long ones.
    const bits = text.match(/[^.!?।]+[.!?।]*\s*/g) ?? [text]; let base = 0
    for (const b of bits) {
      if (me !== this.run) return false
      this.from = base; this.pos = base; this.cap = base
      const heard = sound && !this.dumb && 'speechSynthesis' in window && (await this.aloud(b, base, me, at))
      if (!heard && me === this.run) await this.silent(b, base, me, at)
      base += b.length
    }
    if (me !== this.run) return false
    at(text.length); this.on = false; this.mouth = 0; return true
  }
  private aloud(b: string, base: number, me: number, at: (n: number) => void) {
    return new Promise<boolean>(done => {
      const u = new SpeechSynthesisUtterance(b), v = this.pick(); let began = false, over = false
      if (v) { u.voice = v; u.lang = v.lang } else u.lang = 'en-IN'
      if (/[\u0900-\u097F]/.test(b)) { u.lang = 'hi-IN'; const h = speechSynthesis.getVoices().find(x => /hi[-_]IN/.test(x.lang)); if (h) u.voice = h }
      u.pitch = this.tone.pitch; u.rate = this.tone.rate
      const end = (ok: boolean) => { if (over) return; over = true; clearTimeout(late); clearTimeout(stuck); done(ok) }
      const late = setTimeout(() => { if (!began && !over) { this.dumb = me === this.run; speechSynthesis.cancel(); end(false) } }, 2500)
      const stuck = setTimeout(() => { speechSynthesis.cancel(); end(began) }, 5000 + b.length * 130)
      u.onstart = () => { began = true; this.cap = base + b.length }
      u.onboundary = e => { if (me !== this.run) return; this.pos = base + e.charIndex; const w = b.slice(e.charIndex).search(/\s|$/); this.cap = this.pos + Math.max(1, w); at(this.cap) }
      u.onend = () => end(began); u.onerror = () => end(began)
      speechSynthesis.speak(u)
    })
  }
  private async silent(b: string, base: number, me: number, at: (n: number) => void) {
    this.cap = base + b.length
    for (let i = 0; i <= b.length && me === this.run; i += 2) { this.pos = base + i; at(this.pos); await nap(105) }
    if (me === this.run) await nap(220)
  }
  /** Called once a frame. Also nudges the shared voice, so the whole site moves when Mika speaks. */
  tick(dt: number) {
    let want = 0
    if (this.on) {
      this.pos = Math.min(this.cap, this.pos + dt * 14.5)
      if (this.pos < this.cap) { const c = this.text[Math.floor(this.pos)]?.toLowerCase() ?? ' '; want = /[\s.,!?]/.test(c) ? 0 : open[c] ?? 0.24 }
      voice.poke(want * 0.55)
    }
    this.mouth += (want - this.mouth) * (1 - Math.pow(1e-6, dt))
  }
}
export const talk = new Talk()

/* ---------- listening ---------- */
export const canHear = typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
export type Heard = { text: string; secs: number; error?: string }
/** Listens once. `long` keeps going through pauses until stop() is called. */
export function hear(long: boolean, live: (t: string) => void, done: (h: Heard) => void) {
  const r = new ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)()
  let text = '', t0 = 0, dropped = false, error: string | undefined
  r.lang = 'en-IN'; r.interimResults = true; r.continuous = long
  r.onresult = (e: any) => { if (!t0) t0 = performance.now(); text = [...e.results].map((x: any) => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); voice.poke(0.7); live(text) }
  r.onerror = (e: any) => { error = e.error }
  r.onend = () => { if (!dropped) done({ text, secs: t0 ? (performance.now() - t0) / 1000 : 0, error }) }
  try { r.start() } catch { error = 'busy'; setTimeout(() => r.onend(), 0) }
  return { stop: () => r.stop(), drop: () => { dropped = true; r.abort() } }
}

/* ---------- thinking ---------- */
const danger = /\b(suicid\w*|kill (myself|me)|end (my|it) (life|all)|(want|wanna) to die|self[- ]?harm|hurt(ing)? myself|cut(ting)? myself)\b/i
const help: Reply = { say: 'I am really glad you told me, and I am only software, so please talk to a person now. In India, Tele-MANAS is free at any hour on 14416. If you are in danger, call 112.', chips: [], link: { t: 'Call 14416', url: 'tel:14416' } }

const skip = new Set('i a an the to for of in on my me am is are we want need would like can you your with at it and go show take please how do does what tell about this that there have has be so um uh'.split(' '))
const words = (q: string) => q.toLowerCase().replace(/[^a-z0-9₹ -]/g, ' ').split(/\s+/).filter(Boolean)
let last: { note?: Note; circle?: Circle; go?: Spot } = {}
export const forget = () => { last = {} }

const names: [RegExp, string][] = [[/fluency|weekend session/, 'fluency'], [/theat(re|er)|acting/, 'theatre-group'], [/mind nutrients?/, 'mind-nutrients'], [/inspire ?talk/, 'inspire-talk'], [/linkedin (circle|branding|personal)/, 'linkedin-branding'], [/professionals? (circle|network)|working professional/, 'professionals'], [/live projects?/, 'live-projects'], [/start-?up group/, 'startup-group'], [/blueprint/, 'blueprint-syndicate'], [/connect circle/, 'connect-circle'], [/interactup social|welfare/, 'interactup-social'], [/interactup international/, 'interactup-international'], [/core (student )?community/, 'core-community']]

/** Answers without a server, from what the site already says. */
export function local(q: string): Reply {
  const t = q.toLowerCase().trim(), move = /\b(take|show|open|go|bring me|visit|see|walk)\b/.test(t) && !/show me around/.test(t)
  if (/\b(show me around|tour|look around|guide me)\b/.test(t)) return { say: '', act: 'tour' }
  if (/\bpitch\b/.test(t) && /\b(practi[sc]e|mock|rehearse|try)\b/.test(t)) return { say: 'The lift is made for that. You, an investor and sixty seconds. It only climbs while you talk.', go: 'startup', now: true }
  if (/\b(practi[sc]e|mock|rehearse|prepare)\b/.test(t) && /\b(interview|placement|answer)/.test(t)) return { say: 'Leela interviews people for a living, and she is on the Open Floor right now. I will take you to her.', go: 'floor', now: true, meet: 'leela' }
  if (/^(hi+|hey+|hello|namaste|yo|good (morning|evening|afternoon))\b[\s!.]*(mika)?[\s!.]*$/.test(t)) return { say: 'Hey, good to hear you. What brings you here: speaking, people, or a project?', chips: ['I am scared of speaking', 'I want friends', 'I have a startup idea'] }
  if (/\b(thanks|thank you|bye|goodbye|see you)\b/.test(t)) return { say: 'Any time. Go and say something out loud today, even to a mirror.', chips: ['Try the booth'], go: 'booth' }
  if (last.go && /^(yes|yeah|yep|sure|ok|okay|haan|please|take me( there)?|go( there)?|show me|let'?s go)[\s.!]*$/.test(t)) return { say: `Come with me to ${spots[last.go].label}.`, go: last.go, now: true }
  const named = names.find(([r]) => r.test(t)), circle = named && byId(named[1])
  const about = circle ?? (/\b(it|that|this|cost|price|fee|when|often|join|get)\b/.test(t) && words(t).length < 7 ? last.circle : undefined)
  if (about) {
    last = { circle: about, go: 'circles' }
    const link = { t: about.cta, url: about.apply }
    if (/\b(cost|price|fee|free|pay|much)\b/.test(t)) return { say: `${about.name}: ${about.cost}.`, link, go: 'circles', now: false }
    if (/\b(when|often|time|day|days|schedule)\b/.test(t)) return { say: `${about.name} runs like this: ${about.rhythm.toLowerCase()}. Ask on WhatsApp for the exact slots.`, link }
    if (/\b(join|apply|sign|register)\b/.test(t)) return { say: `Here is the way in to ${about.name}.`, link }
    return { say: `${about.line} ${about.more.split(/(?<=\.)\s/)[0]}`, link, go: 'circles', now: move, chips: ['How do I join it?', 'How much does it cost?', 'What are the circles?'] }
  }
  const ws = words(t).filter(w => !skip.has(w) && w.length > 1)
  const best = notes.map(n => { const ks = n.k.split(' '); return { n, s: ws.reduce((a, w) => a + (ks.includes(w) ? 3 : w.length > 4 && ks.some(k => k.length > 4 && (k.startsWith(w.slice(0, 6)))) ? 1.6 : 0), 0) } }).sort((a, b) => b.s - a.s)[0]
  const note = /\b(who|what) are you\b|your name|are you (real|human|a |an )/.test(t) ? notes.find(n => n.id === 'you') : best.s >= 1.6 ? best.n : undefined
  if (note) { last = { note, go: note.go }; return { say: note.say, go: note.go, now: move && !!note.go, chips: note.next } }
  const c = circles.find(c => ws.some(w => w.length > 4 && `${c.name} ${c.line} ${c.more}`.toLowerCase().includes(w)))
  if (c) { last = { circle: c, go: 'circles' }; return { say: `That sounds like ${c.name}. ${c.line}`, link: { t: c.cta, url: c.apply }, go: 'circles', chips: ['How do I join it?', 'What are the circles?'] } }
  return { say: 'I do not know that one yet. The team on WhatsApp will. Or ask me about circles, colleges, companies or stage fear.', chips: ['What are the circles?', 'How do I reach the team?', 'Show me around'] }
}

// after one slow or failed answer, use the written words for a minute instead of making people wait again
let rest = 0
const resting = () => Date.now() < rest || !navigator.onLine
let brain: boolean | null = import.meta.env.VITE_HASH ? false : null
/** True when the server has an AI key. Static hosts and the offline file answer from the built-in notes. */
export async function awake() {
  if (brain !== null) return brain
  try { const r = await fetch('/api/mika', { signal: AbortSignal.timeout(4000) }); brain = r.ok && !!r.headers.get('content-type')?.includes('json') && (await r.json()).on === true } catch { brain = false }
  return brain
}
export async function think(log: Turn[], signal: AbortSignal): Promise<Reply> {
  const q = log[log.length - 1].content
  if (danger.test(q)) return help
  const plain = local(q)
  if (plain.act || plain.meet || resting() || !(await awake())) { if (!plain.act) await nap(450); return plain }
  const start = log.slice(-11); while (start[0]?.role === 'assistant') start.shift()
  try {
    const r = await fetch('/api/mika', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: start.map(m => ({ ...m, content: m.content.slice(0, 1500) })) }), signal: AbortSignal.any([signal, AbortSignal.timeout(9000)]) })
    if (!r.ok) return plain
    const out = (await r.json()) as Reply; if (out.go) last = { go: out.go }
    return out
  } catch { if (!signal.aborted) rest = Date.now() + 60_000; return plain }
}

/** The Open Floor asks the same server, in someone else's voice. Null means: use the words built into the page. */
export async function inRoom<T>(room: object, log: Turn[], signal: AbortSignal): Promise<T | null> {
  if (resting() || !(await awake())) { await nap(500); return null }
  const start = log.slice(-11); while (start[0]?.role === 'assistant') start.shift()
  try { const r = await fetch('/api/mika', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ room, messages: start.map(m => ({ role: m.role, content: m.content.slice(0, 1500) })) }), signal: AbortSignal.any([signal, AbortSignal.timeout(7000)]) }); return r.ok ? ((await r.json()) as T) : null } catch { if (!signal.aborted) rest = Date.now() + 60_000; return null }
}
export const urgent = (q: string) => (danger.test(q) ? help : null)

/** Feedback on one practice answer, worked out only from what was said. */
export function review(a: string, secs: number) {
  const n = words(a).length, um = fillers.filter(f => !['so', 'like', 'right'].includes(f)).reduce((s, f) => s + (a.match(new RegExp(`\\b${f.replace(/ /g, '\\s+')}\\b`, 'gi'))?.length ?? 0), 0)
  const story = /\b(for example|for instance|once|last (year|month|week|semester)|when i|i (built|led|made|ran|started|organi[sz]ed|learn(ed|t)|fixed|designed|wrote))\b/i.test(a), number = /\d|\b(two|three|four|five|six|ten|twenty|hundred|thousand)\b/i.test(a), why = /\b(because|so that|which meant|as a result|therefore)\b/i.test(a)
  const wpm = secs > 5 ? Math.round((n / secs) * 60) : 0
  if (n < 12) return { good: 0, plus: 'You said something, and starting is the hardest part.', fix: 'Say a little more next time. Give one real moment: what happened, what you did, and what changed.', say: 'That was short. Give me one real moment: what happened, what you did, and what changed.' }
  const plus = story ? 'You gave me a real moment, so I believe you.' : number ? 'You used a number, and numbers stick.' : why ? 'You explained why, which most people skip.' : 'You answered directly and kept going.'
  const fix = !story ? 'Next time, add one real example.' : um > 2 ? `I caught ${um} filler words. Try a silent breath instead.` : wpm > 170 ? `You ran at ${wpm} words a minute. Slow down at the full stops.` : !number ? 'Now add one number, so the size of it is clear.' : !why ? 'Now finish with the result, using the word because.' : n > 170 ? 'Strong. Now try it in half the words.' : 'I would hire that answer. Keep it.'
  return { good: [story, number, why, um < 3, n < 171].filter(Boolean).length, plus, fix, say: `${plus} ${fix}` }
}
