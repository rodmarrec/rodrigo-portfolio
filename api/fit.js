// Fit check: a recruiter pastes a job description, Lolo returns an honest report card
// where every strength points to a source on the site.
import { NODE_IDS, CASE_IDS, GROUND_RULES, validSource, limiter, ipOf, bodyOf, callClaude, parseJSON, clip } from './_lolo.js'

const MAX_JD = 8000
const limited = limiter(8) // fit checks per visitor per hour

const SYSTEM = `You are Lolo, the guide on Rodrigo Marron's portfolio. A recruiter or hiring manager has pasted a job description. Compare it with Rodrigo's background in the knowledge above and write an honest fit report.

Rules:
${GROUND_RULES}
- Be honest. Recruiters trust a report that names real gaps. Never claim a skill, years of experience or a credential the knowledge doesn't support. If the job needs something he doesn't have, it is a gap.
- Every hard requirement he doesn't clearly meet must be its own gap, especially years of experience, managing people, required languages and required platforms. List hard requirements before nice-to-haves.
- Never mention "the knowledge", "the data" or "the context". Say "his background" or "his CV" instead.
- Write about Rodrigo in the third person, in plain, direct sentences.
- Every strength must cite one source: a map stop id (${NODE_IDS.join(', ')}) or a case file id (${CASE_IDS.map(c => 'case:' + c).join(', ')}). Prefer a case file when one covers the point.
- If the text is not a job description or role, return {"error":"short friendly note"} and nothing else.

Reply with ONLY a JSON object, no prose before or after, in this shape:
{"role":"role title from the JD, max 8 words","company":"company name if stated, else empty",
 "match":"Strong match" | "Good match" | "Partial match" | "Stretch",
 "summary":"2 sentences on how his background lines up with this role",
 "strengths":[{"point":"one sentence tied to a requirement in the JD","source":"id"}],
 "gaps":[{"point":"a requirement he doesn't clearly meet","note":"one sentence: the closest thing he has done, or what to ask him"}],
 "questions":["question for the screening call"],
 "tour":["stop ids for a short tour of the map, 3 to 5, most relevant first"]}
Give 3 to 5 strengths, 1 to 5 gaps (at least one unless it is truly a perfect match), and 2 or 3 questions.`

const MATCHES = ['Strong match', 'Good match', 'Partial match', 'Stretch']

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'The fit check is not set up yet.' })
  if (limited(ipOf(req))) return res.status(429).json({ error: "That's a lot of fit checks! Try again in a bit, or reach Rodrigo on LinkedIn." })
  const jd = String(bodyOf(req).jd || '').trim()
  if (jd.length < 40) return res.status(400).json({ error: 'Paste a bit more of the job description so I have something to go on.' })

  try {
    const { text } = await callClaude({ system: SYSTEM, messages: [{ role: 'user', content: `Job description:\n\n${jd.slice(0, MAX_JD)}` }], maxTokens: 1600 })
    const report = clean(parseJSON(text))
    if (!report) return res.status(502).json({ error: "I couldn't read that one properly. Try again, or paste just the requirements section." })
    return res.status(200).json(report)
  } catch (e) {
    if (e.message !== 'upstream') console.error(e)
    return res.status(502).json({ error: "I couldn't check the fit just now. Try again in a moment." })
  }
}

// Keep only well-formed parts, so the page never shows broken links or invented ids.
export function clean(r) {
  if (!r || typeof r !== 'object') return null
  if (r.error) return { error: clip(r.error, 200) }
  const strengths = (Array.isArray(r.strengths) ? r.strengths : []).map(s => ({ point: clip(s && s.point, 260), source: validSource(s && s.source) })).filter(s => s.point).slice(0, 5)
  if (!strengths.length) return null
  return {
    role: clip(r.role, 80),
    company: clip(r.company, 60),
    match: MATCHES.includes(r.match) ? r.match : 'Partial match',
    summary: clip(r.summary, 420),
    strengths,
    gaps: (Array.isArray(r.gaps) ? r.gaps : []).map(g => ({ point: clip(g && g.point, 200), note: clip(g && g.note, 260) })).filter(g => g.point).slice(0, 5),
    questions: (Array.isArray(r.questions) ? r.questions : []).map(q => clip(q, 200)).filter(Boolean).slice(0, 3),
    tour: [...new Set((Array.isArray(r.tour) ? r.tour : []).map(s => String(s).toLowerCase()).filter(id => NODE_IDS.includes(id)))].slice(0, 5),
  }
}
