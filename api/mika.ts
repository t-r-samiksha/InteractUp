import { facts, spots } from './_facts.js'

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
  const messages = clean((await req.json().catch(() => null))?.messages)
  if (!messages) return json({ error: 'bad request' }, 400)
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
          messages: [{ role: 'system', content: system }, ...messages],
          response_format: { type: 'json_schema', json_schema: { name: 'mika_reply', strict: true, schema } },
        }),
      })
      if (r.status !== 429) break
    }
    if (!r?.ok) { console.error('mika', r?.status); return json({ error: 'unavailable' }, 502) }
    const pick = (await r.json()).choices?.[0]
    if (pick?.finish_reason !== 'stop') return json({ error: 'cut off' }, 502)
    const out = JSON.parse(pick.message.content)
    if (typeof out.say !== 'string' || !out.say.trim()) return json({ error: 'empty' }, 502)
    const go = out.go in spots ? out.go : undefined
    return json({ say: out.say.slice(0, 700), go, now: !!go && out.now === true, chips: Array.isArray(out.chips) ? out.chips.filter((c: unknown) => typeof c === 'string').slice(0, 3) : [] })
  } catch (e) {
    console.error('mika', e instanceof Error ? e.name : 'error')
    return json({ error: 'unavailable' }, 502)
  }
}
