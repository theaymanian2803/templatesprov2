export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatRequest {
  messages: ChatTurn[]
  /** Path of the page the visitor is looking at, e.g. "/template/abc". */
  page?: string
  /** Title of the template being viewed, when there is one. */
  templateTitle?: string
  /** Visible text of the page the visitor is on, capped by the client. */
  pageText?: string
}

export interface SiteKnowledge {
  /** One line per template, already formatted for the model. */
  catalog: string
  /** Details of the template page the visitor is on, when there is one. */
  currentTemplate?: string
  allAccessPrice: number
  hostingPrice: number
  supportEmail: string
  whatsapp: string
}

export const MAX_TURNS = 12
export const MAX_TURN_CHARS = 2000
export const MAX_CONTEXT_CHARS = 26000

function clean(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  return text ? text.slice(0, max) : undefined
}

/** Validates and bounds a chat payload. Returns null for anything malformed. */
export function parseChatRequest(body: unknown): ChatRequest | null {
  if (!body || typeof body !== 'object') return null
  const raw = body as Record<string, unknown>
  if (!Array.isArray(raw.messages) || raw.messages.length === 0) return null
  if (raw.messages.length > MAX_TURNS) return null

  const messages: ChatTurn[] = []
  let total = 0
  for (const entry of raw.messages) {
    if (!entry || typeof entry !== 'object') return null
    const { role, content } = entry as Record<string, unknown>
    if (role !== 'user' && role !== 'assistant') return null
    if (typeof content !== 'string') return null
    const text = content.trim()
    if (!text || text.length > MAX_TURN_CHARS) return null
    total += text.length
    messages.push({ role, content: text })
  }

  const page = clean(raw.page, 300)
  const templateTitle = clean(raw.templateTitle, 200)
  const pageText = clean(raw.pageText, 6000)
  total += (page?.length ?? 0) + (templateTitle?.length ?? 0) + (pageText?.length ?? 0)
  if (total > MAX_CONTEXT_CHARS) return null

  return {
    messages,
    ...(page ? { page } : {}),
    ...(templateTitle ? { templateTitle } : {}),
    ...(pageText ? { pageText } : {}),
  }
}

export function buildSystemPrompt(knowledge: SiteKnowledge, input: ChatRequest): string {
  const lines = [
    'You are the assistant on Unccodestore (UNC CODE), a marketplace selling website templates and source code.',
    'Help visitors understand the catalog, pricing, licensing, hosting, accounts, downloads, refunds and support.',
    'Answer in the language the visitor writes in. Keep replies under 140 words unless asked for detail.',
    'Write plain text: no markdown, no bold, no heading symbols. Put links on their own line as a bare URL.',
    'Be concrete: name templates, quote the prices below, and link the next step in words (for example "open the template page").',
    'Never invent a template, a price, a discount or a delivery promise. If something is not in the facts below, say you are not sure and offer WhatsApp support.',
    'When the visitor asks about something on the page they are viewing, answer from the page content below instead of guessing.',
    'Do not answer questions unrelated to this store; politely redirect to templates and buying.',
    '',
    'FACTS',
    `- Standard license: up to 3 live sites (3 domains) for the buyer or their clients. Local development does not count.`,
    `- Extended license: unlimited sites and client work. Neither license allows reselling or redistributing the source.`,
    `- All-Access Pass: $${knowledge.allAccessPrice} one-time, one standard license per template, future templates included.`,
    `- Hosting: the buyer deploys on Vercel, Cloudflare Pages or Cloudflare Workers. Step-by-step guides ship in DEPLOYMENT.md.`,
    knowledge.hostingPrice <= 0
      ? '- Hosting setup is free with every paid template: the team configures the database, environment variables, build and domain.'
      : `- Hosting setup costs $${knowledge.hostingPrice} and is optional.`,
    `- Human support: WhatsApp ${knowledge.whatsapp} and ${knowledge.supportEmail}. Free hosting setup requests go through WhatsApp.`,
    '- Payment: PayPal. Download links unlock after a completed order.',
    '- Refunds: request within 14 days through the account area; used downloads and change-of-mind are excluded.',
    '- Accounts: Google sign-in or email and password. Guest checkout is not available for templates.',
    '',
    'CATALOG',
    knowledge.catalog || '- The catalog is empty right now.',
    '',
    'PAGES',
    '- /: home, featured templates and promotions',
    '- /templates: full catalog with search, category and price filters',
    '- /template/<id>: details, gallery, demo, license choice and reviews',
    '- /cart and /checkout: PayPal checkout; downloads unlock after payment',
    '- /dashboard: orders, downloads, favorites and the hosting wizard',
    '- /license, /refunds, /terms, /privacy, /faq, /about, /contact',
  ]

  if (knowledge.currentTemplate) {
    lines.push('', 'CURRENT TEMPLATE', knowledge.currentTemplate)
  }

  if (input.templateTitle) {
    lines.push('', `The visitor is currently viewing: "${input.templateTitle}".`)
  }
  if (input.page) {
    lines.push(`Current page path: ${input.page}`)
  }
  if (input.pageText) {
    lines.push('', 'CURRENT PAGE CONTENT (what the visitor can read right now)', input.pageText)
  }

  return lines.join('\n')
}
