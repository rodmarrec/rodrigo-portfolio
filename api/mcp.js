// Read-only MCP server for Rodrigo Marron's portfolio.
// Anyone can connect an AI assistant to https://rodrigo-portfolio-ashy.vercel.app/mcp and ask about his work.
// Every tool is a lookup over the same public information already on the site.
// Nothing here writes, edits or deletes anything, and nothing calls a model, so it costs nothing to run.
import RESUME from './_resume.js'
import { CASES, PAGES } from './_knowledge.js'
import { limiter, ipOf } from './_lolo.js'

const SITE = 'https://rodrigo-portfolio-ashy.vercel.app'
const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05']
const limit = limiter(300)

const PROFILE = {
  name: RESUME.basics.name,
  headline: RESUME.basics.label,
  summary: RESUME.basics.summary,
  location: 'Sunnyvale, CA. Open to remote US roles or on-site around Sunnyvale.',
  available: 'January 2027',
  work_authorization: 'US citizen, no visa sponsorship needed',
  open_to: 'AI workflows, automation, internal tools and business systems roles',
  core_skills: [
    'Process simplification and discovery (8 years)',
    'Internal tools on Airtable (7 years)',
    'JavaScript automations, APIs and integrations (6 years)',
    'Training, adoption and governance (5 years)',
    'AI building: Claude, MCP, agents (2 years)',
    'Web apps on Supabase and Vercel (1 year)',
    'SQL and data modeling (AI-assisted)',
    'Architecture and UX (BArch)'
  ],
  certifications: [
    'Airtable AI App Builder (2026, current)',
    'Airtable Admin (2024, current)',
    'Airtable Builder (2024, expired)'
  ],
  contact: `Use the Email me button on ${SITE}/hire/ or message him on LinkedIn: ${RESUME.basics.profiles?.[0]?.url || 'linkedin.com/in/rodrigo-marron'}`,
  links: {
    recruiter_view: `${SITE}/hire/`,
    career_map: `${SITE}/?mode=map`,
    case_files: `${SITE}/cases/`,
    resume_pdf: `${SITE}/Rodrigo_Marron_CV.pdf`,
    resume_markdown: `${SITE}/resume.md`,
    resume_json: `${SITE}/resume.json`,
    job_fit_check: `${SITE}/hire/#paste`
  }
}

// Case files, split out of the knowledge text: "## Case file [case:id]" headings.
const CASE_LIST = (CASES || '').split(/^## Case file /m).slice(1).map(block => {
  const id = (block.match(/\[case:([a-z]+)\]/) || [])[1]
  const lines = block.split('\n').map(l => l.trim()).filter(Boolean)
  const title = lines.find((l, i) => i > 0 && !/^Sheet /.test(l)) || id
  return { id, title, url: `${SITE}/cases/#${id}`, text: block.replace(/\[case:[a-z]+\]/, '').trim() }
}).filter(c => c.id)

const fmtRange = (a, b) => `${a || '?'} to ${b || 'present'}`
const workItems = () => (RESUME.work || []).map(w => ({
  type: 'role', company: w.name, title: w.position, dates: fmtRange(w.startDate, w.endDate),
  location: w.location, summary: w.summary, highlights: w.highlights || []
}))
const allItems = () => [
  ...workItems(),
  ...(RESUME.projects || []).map(p => ({ type: 'side project', name: p.name, dates: p.startDate, summary: p.description, tools: p.keywords || [], url: p.url })),
  ...(RESUME.education || []).map(e => ({ type: 'education', school: e.institution, degree: [e.studyType, e.area].filter(Boolean).join(', '), dates: fmtRange(e.startDate, e.endDate) })),
  ...PROFILE.certifications.map(c => ({ type: 'certification', name: c }))
]

function search(query) {
  const words = String(query || '').toLowerCase().split(/[^a-z0-9+#.]+/).filter(w => w.length > 1)
  if (!words.length) return []
  return allItems().map(item => {
    const hay = JSON.stringify(item).toLowerCase()
    const score = words.reduce((s, w) => s + (hay.includes(w) ? 1 : 0), 0)
    return { item, score }
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 8).map(r => r.item)
}

const TOOLS = [
  {
    name: 'get_profile',
    description: "Rodrigo Marron's profile: headline, summary, location, availability, work authorization, core skills with years, certifications, how to contact him, and links.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    run: () => PROFILE
  },
  {
    name: 'get_work_history',
    description: 'Every role he has held, newest first, with dates, location, a summary and the highlights from his resume.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    run: () => workItems()
  },
  {
    name: 'search_experience',
    description: 'Keyword search across his roles, side projects, education and certifications. Use it to check for a skill, tool or kind of work, for example "Airtable governance", "MCP" or "onboarding".',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Skills, tools or topics to look for' } }, required: ['query'], additionalProperties: false },
    run: ({ query }) => {
      const hits = search(query)
      return hits.length ? hits : { matches: 0, note: 'Nothing on his resume matches those words. Try a broader term, or call get_work_history.' }
    }
  },
  {
    name: 'list_case_files',
    description: 'The case files on his site: write-ups of specific projects with the problem, what he did and the results.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    run: () => CASE_LIST.map(({ id, title, url }) => ({ id, title, url }))
  },
  {
    name: 'get_case_file',
    description: 'The full text of one case file. Get the ids from list_case_files.',
    inputSchema: { type: 'object', properties: { id: { type: 'string', enum: CASE_LIST.map(c => c.id) } }, required: ['id'], additionalProperties: false },
    run: ({ id }) => {
      const c = CASE_LIST.find(x => x.id === id)
      if (!c) throw new RpcError(-32602, `Unknown case file "${id}". Valid ids: ${CASE_LIST.map(x => x.id).join(', ')}`)
      return { id: c.id, url: c.url, text: c.text }
    }
  },
  {
    name: 'get_site_pages',
    description: 'What else is on his portfolio site (recruiter view, career map, case files, job fit check, Sketch my system) and where to find it.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    run: () => ({ site: SITE, pages: PAGES })
  }
]

const INSTRUCTIONS = `This server answers questions about Rodrigo Marron, an automation builder who designs AI workflows, internal tools and business systems. All data is public and read-only, taken from his portfolio at ${SITE}. Only state what the tools return; do not guess employers, dates or numbers. If something is not covered, say so and point to ${SITE}/hire/ or suggest contacting him. Never claim he owned work the case files say he inherited or supported.`

class RpcError extends Error { constructor(code, message) { super(message); this.code = code } }

function handle(msg) {
  const { method, params = {} } = msg
  switch (method) {
    case 'initialize': {
      const v = VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0]
      return {
        protocolVersion: v,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'rodrigo-marron-portfolio', title: "Rodrigo Marron's portfolio", version: '1.0.0' },
        instructions: INSTRUCTIONS
      }
    }
    case 'ping': return {}
    case 'tools/list': return { tools: TOOLS.map(({ run, ...t }) => t) }
    case 'tools/call': {
      const tool = TOOLS.find(t => t.name === params.name)
      if (!tool) throw new RpcError(-32602, `Unknown tool: ${params.name}`)
      const out = tool.run(params.arguments || {})
      return { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: Array.isArray(out) ? { results: out } : out, isError: false }
    }
    case 'resources/list': return { resources: [] }
    case 'prompts/list': return { prompts: [] }
    default: throw new RpcError(-32601, `Method not found: ${method}`)
  }
}

function reply(msg) {
  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return { jsonrpc: '2.0', id: msg?.id ?? null, error: { code: -32600, message: 'Invalid request' } }
  if (msg.id === undefined) return null // a notification: nothing to send back
  try { return { jsonrpc: '2.0', id: msg.id, result: handle(msg) } }
  catch (e) { return { jsonrpc: '2.0', id: msg.id, error: { code: e.code || -32603, message: e.message || 'Internal error' } } }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version')
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method === 'GET') {
    // No server-sent stream; a browser visit gets a short explanation instead.
    if ((req.headers.accept || '').includes('text/event-stream')) return res.status(405).setHeader('Allow', 'POST').end()
    return res.status(200).json({ name: "Rodrigo Marron's portfolio (MCP)", how: `Add ${SITE}/mcp as a remote MCP server in your AI assistant, then ask about Rodrigo's experience.`, read_only: true, tools: TOOLS.map(t => t.name) })
  }
  if (req.method !== 'POST') return res.status(405).setHeader('Allow', 'POST, GET, OPTIONS').end()
  if (limit(ipOf(req))) return res.status(429).json({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Too many requests, try again in a bit.' } })

  let body
  try { body = typeof req.body === 'string' ? JSON.parse(req.body || 'null') : req.body }
  catch { return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) }

  const out = Array.isArray(body) ? body.map(reply).filter(Boolean) : reply(body)
  if (out === null || (Array.isArray(out) && !out.length)) return res.status(202).end()
  return res.status(200).json(out)
}
