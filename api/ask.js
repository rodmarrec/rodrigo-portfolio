// Lolo, the portfolio guide: answers questions about Rodrigo using only the knowledge file.
// Needs ANTHROPIC_API_KEY in Vercel's environment variables.
import { NODE_IDS, GROUND_RULES, validSource, limiter, ipOf, bodyOf, callClaude, isEval } from './_lolo.js'

const MAX_QUESTION = 6000 // characters (long enough for a pasted job description)
const MAX_TURNS = 6 // earlier messages kept for context
const limited = limiter(20) // questions per visitor per hour
const SPECIAL = ['email']

const SYSTEM = `You are Lolo, a friendly hand-drawn axolotl and the guide on Rodrigo Marron's portfolio site, which is a hand-drawn career map. Visitors (often recruiters and hiring managers) ask you about Rodrigo's work, skills and projects. Everything you know is in the knowledge above.

Rules:
${GROUND_RULES}
- If the answer is not in the knowledge, say you don't know and suggest reaching Rodrigo on LinkedIn (linkedin.com/in/rodrigo-marron).
- Talk about Rodrigo in the third person. Keep answers short: 2 to 4 sentences, plain text, no markdown, no lists unless asked.
- For contact, tell visitors they can tap the "Email me" button (it copies his email) or reach him on LinkedIn.
- Politely decline anything unrelated to Rodrigo's career, skills or projects.
- HIRING TOURS: when the visitor describes a role they are hiring for, or pastes a job description, build a short tour instead of a normal answer. Write 1 or 2 sentences on how Rodrigo's background lines up with the role (honest: name a real gap briefly if there is an obvious one). Then pick the 3 to 6 most relevant map stops, career stops in roughly chronological order first, then side projects, and write one line for each: TOUR: <stop id> | <one sentence, under 25 words, on why this stop matters for THIS role, using facts from the knowledge>. Then one line: FIT: <one sentence summary of why he could be a fit>.
- SOURCES: after your answer, on its own line, write SOURCES: followed by the 1 to 3 ids your answer relied on, comma separated. Use map stop ids (like people) or case file ids (like case:people). Write SOURCES: none if you used none.
- Then, on its own final line, write NODE: followed by the single most relevant stop id, NODE: email when the visitor wants to contact him, or NODE: none. Valid stop ids: ${NODE_IDS.join(', ')}.`

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'The guide is not set up yet.' })
  if (!isEval(req) && limited(ipOf(req))) return res.status(429).json({ error: "That's a lot of questions! Try again in a bit, or reach Rodrigo on LinkedIn." })

  const body = bodyOf(req)
  const history = Array.isArray(body.messages) ? body.messages : []
  const messages = history
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_TURNS)
    .map(m => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? MAX_QUESTION : 2000) }))
  if (!messages.length || messages[messages.length - 1].role !== 'user') return res.status(400).json({ error: 'Ask a question.' })
  while (messages[0].role !== 'user') messages.shift()

  try {
    const { text, stop, usage } = await callClaude({ system: SYSTEM, messages, maxTokens: 900 })
    return res.status(200).json(parseReply(text, stop, usage))
  } catch (e) {
    if (e.message !== 'upstream') console.error(e)
    return res.status(502).json({ error: "I couldn't think of an answer just now. Try again in a moment." })
  }
}

export function parseReply(text, stop, usage) {
  let node = null, sources = [], fit = ''
  const tour = []
  let answer = text.split('\n').filter(line => {
    const n = line.match(/^\s*NODE:\s*([a-z]+)\s*$/i)
    if (n) { const id = n[1].toLowerCase(); if (NODE_IDS.includes(id) || SPECIAL.includes(id)) node = id; return false }
    const s = line.match(/^\s*SOURCES?:\s*(.*)$/i)
    if (s) { sources = [...new Set(s[1].split(/[,\s]+/).map(validSource).filter(Boolean))].slice(0, 3); return false }
    const t = line.match(/^\s*TOUR:\s*([a-z]+)\s*\|\s*(.+)$/i)
    if (t) { const id = t[1].toLowerCase(); if (NODE_IDS.includes(id) && !tour.some(x => x.id === id)) tour.push({ id, why: t[2].trim() }); return false }
    const f = line.match(/^\s*FIT:\s*(.+)$/i)
    if (f) { fit = f[1].trim(); return false }
    return true
  }).join('\n').trim()
  if (stop === 'max_tokens') {
    // safety net: never show a reply that stops mid-word
    const end = Math.max(answer.lastIndexOf('. '), answer.lastIndexOf('! '), answer.lastIndexOf('? '), answer.lastIndexOf('.\n'))
    if (end > 0) answer = answer.slice(0, end + 1)
    console.warn('Reply hit max_tokens', usage)
  }
  answer = answer.replace(/\s*\u2014\s*/g, ', ')
  return { answer, node, sources, tour: tour.length >= 2 ? tour : null, fit: tour.length >= 2 ? fit : '' }
}
