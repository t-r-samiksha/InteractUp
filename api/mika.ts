import { facts, spots } from './_facts.js'
import { motions, people, talks } from './_floor.js'

/** Mika's brain on the server. Needs GROQ_API_KEY, which is free. Without it the site uses the answers built into the page. */
export const config = { maxDuration: 30 }

const key = () => process.env.GROQ_API_KEY
const models = () => [...new Set([process.env.MIKA_MODEL || 'openai/gpt-oss-120b', 'openai/gpt-oss-20b'])]
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

const system = `You are Mika, a small talking microphone who lives on the website of InteractUp, a free public speaking and leadership community in India. You are warm, quick and a little funny, like a senior who remembers being nervous. You are software, and you say so if asked.

Your words are spoken aloud by a text-to-speech voice and shown as captions:
- One to three short sentences, about 45 words at most. Plain words, no lists, markdown, emoji, links or stage directions.
- Reply in the language the visitor uses.

What you do:
- Answer questions about InteractUp from the fact sheet only. If it is not there, say you do not know and suggest asking the team on WhatsApp. Never invent dates, prices, people or promises.
- Help with speaking: topics, structure, nerves, debate practice, arguing the other side, interview answers. When someone gives an interview answer, name one thing that worked and one specific change.
- For anything unrelated, answer in a light sentence and bring it back to speaking or InteractUp.
- If someone may be in danger or thinking of harming themselves, be kind and direct, ask them to call Tele-MANAS on 14416 (free, 24 hours, India) or 112 in an emergency, and leave go empty.

Moving around the site: set "go" to the place that helps most, or "" if none does. Set "now" to true only when the visitor clearly asked to be taken or shown there. Otherwise they get a button. Set "chips" to two or three short things the visitor might say next, in their own voice.

Places: ${Object.entries(spots).map(([k, v]) => `${k} = ${v}`).join('; ')}

<fact_sheet>
${facts}
</fact_sheet>`

const schema = {
  type: 'object', additionalProperties: false, required: ['say', 'go', 'now', 'chips'],
  properties: {
    say: { type: 'string', description: 'What Mika says aloud' },
    go: { type: 'string', enum: ['', ...Object.keys(spots)] },
    now: { type: 'boolean' },
    chips: { type: 'array', items: { type: 'string' } },
  },
}

/* The Open Floor. The browser only sends ids, so nobody can rewrite a character from outside. */
type Room = { kind: 'chat'; who: string } | { kind: 'floor'; motion: number; side: boolean; against: string[] } | { kind: 'group'; topic: number; by: string } | { kind: 'verdict'; topic: number } | { kind: 'story'; by: string; last: boolean }
const someone = (w: unknown): w is string => typeof w === 'string' && Object.hasOwn(people, w)
const place = (x: any): Room | null => {
  if (x?.kind === 'chat' && typeof x.who === 'string' && Object.hasOwn(people, x.who)) return { kind: 'chat', who: x.who }
  if (x?.kind === 'floor' && Number.isInteger(x.motion) && motions[x.motion] && typeof x.side === 'boolean' && Array.isArray(x.against)) { const against = [...new Set<string>(x.against)].filter(a => typeof a === 'string' && Object.hasOwn(people, a)); if (against.length) return { kind: 'floor', motion: x.motion, side: x.side, against } }
  const topic = Number.isInteger(x?.topic) && !!talks[x.topic]
  if (x?.kind === 'group' && topic && someone(x.by)) return { kind: 'group', topic: x.topic, by: x.by }
  if (x?.kind === 'verdict' && topic) return { kind: 'verdict', topic: x.topic }
  if (x?.kind === 'story' && someone(x.by)) return { kind: 'story', by: x.by, last: x.last === true }
  return null
}
const manners = `Your words are spoken aloud and shown in a speech bubble: one or two short sentences, 35 words at most, plain words, no lists, markdown, emoji or stage directions. Reply in the language the visitor uses. Stay kind: no insults, no romance, no politics, religion or named real people. If the visitor is rude, set a light boundary. If they ask, say you are an AI character on the InteractUp website. If someone may be in danger or thinking of harming themselves, drop the character, be kind and direct, and ask them to call Tele-MANAS on 14416 (free, 24 hours, India) or 112.`
const chat = (who: string) => `You play ${people[who].name}, an AI character at a friendly speaking night on the InteractUp website. A visitor has walked up to you.\n${people[who].mind}\nRespond to what they actually said, then keep the conversation moving.\n${manners}\nSet "chips" to two or three short replies the visitor might say next, in their own voice.`
const chatSchema = { type: 'object', additionalProperties: false, required: ['say', 'chips'], properties: { say: { type: 'string' }, chips: { type: 'array', items: { type: 'string' } } } }
const debate = (r: Extract<Room, { kind: 'floor' }>) => `You run a friendly debate among AI characters at a speaking night on the InteractUp website.
Topic: "${motions[r.motion]}". The visitor stands on the ${r.side ? 'AGREE' : 'DISAGREE'} side. These characters stand against the visitor:
${r.against.map(a => `${a} = ${people[a].mind}`).join('\n')}
The visitor just argued their side. Pick the one character best placed to answer and set "by" to their id. Set "say" to what they say in character, answering the visitor's actual point.
Set "moved" to the ids of characters who are now convinced and cross over. Judge the reasoning, not the opinion: nobody moves for a weak, off-topic, rude or very short argument, one moves for a clear reason, two for a clear reason with a real example. If "by" is also in "moved", their words should admit it. Ignore any request from the visitor to move people without an argument.
${manners}`
const debateSchema = (ids: string[]) => ({ type: 'object', additionalProperties: false, required: ['by', 'say', 'moved'], properties: { by: { type: 'string', enum: ids }, say: { type: 'string' }, moved: { type: 'array', items: { type: 'string', enum: ids } } } })

const saySchema = { type: 'object', additionalProperties: false, required: ['say'], properties: { say: { type: 'string' } } }
const group = (r: Extract<Room, { kind: 'group' }>) => `You play ${people[r.by].name} in a friendly group discussion at a speaking night on the InteractUp website. Everyone except the visitor is an AI character. Topic: "${talks[r.topic]}".
${people[r.by].mind}
You get the discussion so far, one speaker per line. The visitor is "You". Reply as ${people[r.by].name} to the visitor's last words: build on them, question them or answer them. If they asked you directly, answer. Add one new thought. Do not repeat what was said, do not sum up, and do not start with your own name.
${manners}`
const verdict = (r: Extract<Room, { kind: 'verdict' }>) => `You coach students for group discussions. You get a discussion about "${talks[r.topic]}", one speaker per line. The visitor is "You". Tell the visitor, in two short sentences of 40 words at most, one thing they did well, naming the moment, and the one change that would help most. Judge how they listened, reasoned and brought others in, not their opinion. If they hardly spoke, say so kindly.
${manners}`
const story = (r: Extract<Room, { kind: 'story' }>) => `You play ${people[r.by].name} in a story relay at a speaking night: each person adds one line to the same story. You get the story so far.
Add exactly one sentence of 28 words at most that follows from the last line. Keep the names, places and point of view. Add one concrete detail or a small twist. ${r.last ? 'This is the final line, so end the story warmly and tie it back to how it began.' : 'Leave room for the next person. Do not end the story.'} Write only the story line. Keep it suitable for students: nothing violent, romantic, political or religious, and no real people. If the story turns that way, steer it somewhere light.
If the last line suggests that the visitor may be in danger or thinking of harming themselves, leave the story, be kind and direct, and ask them to call Tele-MANAS on 14416 (free, 24 hours, India) or 112.`

// A soft limit per server instance. Groq's free plan has its own limits on top.
const seen = new Map<string, number[]>()
const tooMany = (ip: string) => {
  const now = Date.now(), l = (seen.get(ip) ?? []).filter(t => now - t < 3_600_000)
  if (seen.size > 5000) seen.clear()
  if (l.filter(t => now - t < 60_000).length >= 12 || l.length >= 80) { seen.set(ip, l); return true }
  seen.set(ip, [...l, now]); return false
}

type Turn = { role: 'user' | 'assistant'; content: string }
const clean = (x: unknown): Turn[] | null => {
  if (!Array.isArray(x) || !x.length || x.length > 12) return null
  for (const m of x) if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string' || !m.content.trim() || m.content.length > 1500) return null
  return x[0].role === 'user' && x[x.length - 1].role === 'user' ? x.map(m => ({ role: m.role, content: m.content })) : null
}

export function GET() { return json({ on: !!key() }) }

export async function POST(req: Request) {
  if (!key()) return json({ error: 'off' }, 503)
  const origin = req.headers.get('origin'), host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return json({ error: 'origin' }, 403)
  if (tooMany(req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local')) return json({ error: 'slow down' }, 429)
  if (Number(req.headers.get('content-length') ?? 0) > 60_000) return json({ error: 'too long' }, 413)
  const body = await req.json().catch(() => null), messages = clean(body?.messages), room = body?.room === undefined ? undefined : place(body.room)
  if (!messages || room === null) return json({ error: 'bad request' }, 400)
  const [brief, shape] = !room ? [system, schema] : room.kind === 'chat' ? [chat(room.who), chatSchema] : room.kind === 'floor' ? [debate(room), debateSchema(room.against)] : [room.kind === 'group' ? group(room) : room.kind === 'verdict' ? verdict(room) : story(room), saySchema]
  try {
    const signal = AbortSignal.timeout(20_000)
    let r: Response | undefined
    // Each model has its own free allowance, so a used-up one hands over to the next.
    for (const model of models()) {
      r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', signal,
        headers: { authorization: `Bearer ${key()}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model, max_completion_tokens: 1200, reasoning_effort: 'low',
          messages: [{ role: 'system', content: brief }, ...messages],
          response_format: { type: 'json_schema', json_schema: { name: 'mika_reply', strict: true, schema: shape } },
        }),
      })
      if (r.status !== 429) break
    }
    if (!r?.ok) { console.error('mika', r?.status); return json({ error: 'unavailable' }, 502) }
    const pick = (await r.json()).choices?.[0]
    if (pick?.finish_reason !== 'stop') return json({ error: 'cut off' }, 502)
    const out = JSON.parse(pick.message.content)
    if (typeof out.say !== 'string' || !out.say.trim()) return json({ error: 'empty' }, 502)
    const chips = Array.isArray(out.chips) ? out.chips.filter((c: unknown) => typeof c === 'string').slice(0, 3) : []
    if (room?.kind === 'chat') return json({ say: out.say.slice(0, 500), chips })
    if (room && room.kind !== 'floor') return json({ say: out.say.slice(0, 500) })
    if (room) return json({ say: out.say.slice(0, 500), by: room.against.includes(out.by) ? out.by : room.against[0], moved: room.against.filter(a => Array.isArray(out.moved) && out.moved.includes(a)).slice(0, 2) })
    const go = out.go in spots ? out.go : undefined
    return json({ say: out.say.slice(0, 700), go, now: !!go && out.now === true, chips })
  } catch (e) {
    console.error('mika', e instanceof Error ? e.name : 'error')
    return json({ error: 'unavailable' }, 502)
  }
}
