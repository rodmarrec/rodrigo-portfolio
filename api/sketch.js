// Sketch my system: a visitor describes a messy process, Lolo drafts a first-pass Airtable
// architecture the way Rodrigo runs discovery (Discover, Simplify, Build, Hand off).
import { GROUND_RULES, limiter, ipOf, bodyOf, callClaude, parseJSON, clip } from './_lolo.js'

const MAX_PROCESS = 2500
const limited = limiter(10) // sketches per visitor per hour

const SYSTEM = `You are Lolo, the guide on Rodrigo Marron's portfolio. Rodrigo is a solutions architect who designs Airtable systems for operations teams. A visitor has described a messy process from their work. Sketch a first-pass Airtable system for it, the way Rodrigo would after a first discovery chat: simplify first, then structure.

Rules:
${GROUND_RULES}
- This is a quick, friendly first sketch, not a deliverable. Keep it small and practical: 3 to 5 tables, 3 to 6 key fields each, 2 to 4 automations, 1 to 3 interfaces.
- Use real Airtable field types: single line text, long text, single select, multiple select, date, checkbox, number, currency, percent, user (collaborator), attachment, link to another table, lookup, rollup, formula, created time, last modified time.
- Name tables in plain words from the visitor's world (for example "Vendors", "Onboarding steps"), not technical jargon.
- Keep every string short (field names under 4 words, sentences under 25 words). Don't mention Rodrigo's employers or clients.
- If the text isn't a work process, return {"error":"short friendly note asking them to describe a process"} and nothing else. Don't repeat personal data they may have pasted.

Reply with ONLY a JSON object, no prose before or after, in this shape:
{"title":"short name for the system, max 6 words",
 "summary":"one sentence: what this system replaces and what it gives them",
 "tables":[{"name":"Table name","purpose":"one short sentence","fields":[{"name":"Field","type":"field type"}]}],
 "links":[{"from":"Table name","to":"Table name","label":"2 to 4 words, e.g. has many"}],
 "automations":[{"when":"trigger in plain words","then":"what happens"}],
 "interfaces":[{"name":"Interface page name","for":"who uses it and why, short"}],
 "steps":{"discover":"one sentence","simplify":"one sentence: what to cut or standardize before building","build":"one sentence","handoff":"one sentence: owner, docs, training"},
 "ask":"one question Rodrigo would ask in a real discovery call"}`

const STEPS = ['discover', 'simplify', 'build', 'handoff']

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'Sketching is not set up yet.' })
  if (limited(ipOf(req))) return res.status(429).json({ error: "That's a lot of sketches! Try again in a bit." })
  const text = String(bodyOf(req).process || '').trim()
  if (text.length < 25) return res.status(400).json({ error: 'Tell me a little more: who does what, and where it lives today.' })

  try {
    const { text: out } = await callClaude({ system: SYSTEM, messages: [{ role: 'user', content: `Our process:\n\n${text.slice(0, MAX_PROCESS)}` }], maxTokens: 1800 })
    const sketch = clean(parseJSON(out))
    if (!sketch) return res.status(502).json({ error: "My pencil slipped. Try again, or describe the process a little differently." })
    return res.status(200).json(sketch)
  } catch (e) {
    if (e.message !== 'upstream') console.error(e)
    return res.status(502).json({ error: "I couldn't sketch that just now. Try again in a moment." })
  }
}

export function clean(s) {
  if (!s || typeof s !== 'object') return null
  if (s.error) return { error: clip(s.error, 200) }
  const tables = (Array.isArray(s.tables) ? s.tables : []).slice(0, 5).map(t => ({
    name: clip(t && t.name, 40),
    purpose: clip(t && t.purpose, 140),
    fields: (Array.isArray(t && t.fields) ? t.fields : []).slice(0, 6).map(f => ({ name: clip(f && f.name, 32), type: clip(f && f.type, 28) })).filter(f => f.name),
  })).filter(t => t.name)
  if (tables.length < 2) return null
  const names = new Set(tables.map(t => t.name))
  const steps = {}
  for (const k of STEPS) steps[k] = clip(s.steps && s.steps[k], 200)
  return {
    title: clip(s.title, 60),
    summary: clip(s.summary, 240),
    tables,
    links: (Array.isArray(s.links) ? s.links : []).map(l => ({ from: clip(l && l.from, 40), to: clip(l && l.to, 40), label: clip(l && l.label, 30) })).filter(l => names.has(l.from) && names.has(l.to) && l.from !== l.to).slice(0, 8),
    automations: (Array.isArray(s.automations) ? s.automations : []).map(a => ({ when: clip(a && a.when, 140), then: clip(a && a.then, 160) })).filter(a => a.when && a.then).slice(0, 4),
    interfaces: (Array.isArray(s.interfaces) ? s.interfaces : []).map(i => ({ name: clip(i && i.name, 40), for: clip(i && i.for, 120) })).filter(i => i.name).slice(0, 3),
    steps,
    ask: clip(s.ask, 200),
  }
}
