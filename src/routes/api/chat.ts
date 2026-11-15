import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../server/db/client'
import { templates, site_settings } from '../../server/db/schema'
import { desc, eq } from 'drizzle-orm'
import {
  buildSystemPrompt,
  parseChatRequest,
  type ChatRequest,
  type SiteKnowledge,
} from '@/lib/chat'

const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions'
const DEFAULT_MODEL = 'deepseek/deepseek-v3.2'
const REQUEST_TIMEOUT_MS = 40000
const MAX_TOKENS = 700

const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX_REQUESTS = 30
const rateBuckets = new Map<string, { count: number; resetAt: number }>()

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for') ?? ''
  return forwarded.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'local'
}

function rateLimited(key: string): boolean {
  const now = Date.now()
  const bucket = rateBuckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return false
  }
  bucket.count += 1
  return bucket.count > RATE_MAX_REQUESTS
}

function money(value: unknown): string {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? `$${number}` : 'free'
}

async function loadKnowledge(input: ChatRequest): Promise<SiteKnowledge> {
  const [rows, hosting] = await Promise.all([
    db
      .select({
        title: templates.title,
        category: templates.category,
        price: templates.price,
        extended_price: templates.extended_price,
        demo_url: templates.demo_url,
        tech_stack: templates.tech_stack,
        features: templates.features,
      })
      .from(templates)
      .orderBy(desc(templates.featured), desc(templates.created_at))
      .limit(60),
    db
      .select()
      .from(site_settings)
      .where(eq(site_settings.key, 'hosting_platforms'))
      .limit(1),
  ])

  const catalog = rows
    .map((row) => {
      const stack = Array.isArray(row.tech_stack) ? row.tech_stack.slice(0, 4).join(', ') : ''
      const features = Array.isArray(row.features) ? row.features.slice(0, 4).join(', ') : ''
      const extended = row.extended_price ? `, extended ${money(row.extended_price)}` : ''
      return `- ${row.title} — ${row.category} — ${money(row.price)}${extended} — demo: ${
        row.demo_url ? 'yes' : 'no'
      }${stack ? ` — stack: ${stack}` : ''}${features ? ` — includes: ${features}` : ''}`
    })
    .join('\n')

  const proPrice = Number(
    (hosting[0]?.value as { pro_service?: { price?: number } } | undefined)?.pro_service?.price ?? 0,
  )

  let currentTemplate: string | undefined
  const match = input.page?.match(/^\/template\/([^/?#]+)/)
  if (match?.[1]) {
    const id = decodeURIComponent(match[1])
    const [row] = await db.select().from(templates).where(eq(templates.id, id)).limit(1)
    if (row) {
      const extended = row.extended_price ? `, extended ${money(row.extended_price)}` : ''
      currentTemplate = [
        `${row.title} — ${row.category} — ${money(row.price)}${extended}`,
        row.demo_url ? `demo: ${row.demo_url}` : 'no live demo',
        row.description ? `description: ${row.description.slice(0, 700)}` : '',
        Array.isArray(row.features) && row.features.length
          ? `includes: ${row.features.slice(0, 6).join(', ')}`
          : '',
      ]
        .filter(Boolean)
        .join(' — ')
    }
  }

  return {
    catalog,
    ...(currentTemplate ? { currentTemplate } : {}),
    allAccessPrice: 300,
    hostingPrice: Number.isFinite(proPrice) ? proPrice : 0,
    supportEmail: process.env.SUPPORT_EMAIL || 'uncacademycode@gmail.com',
    whatsapp: process.env.WHATSAPP_SUPPORT_NUMBER || '212694784176',
  }
}

async function chat(
  input: ChatRequest,
): Promise<{ status: number; body: Record<string, unknown> }> {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return {
      status: 503,
      body: { error: 'The assistant is not configured yet. Add OPENROUTER_API_KEY on the server.' },
    }
  }

  const knowledge = await loadKnowledge(input)
  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.SITE_URL || 'https://unccodestore.com',
        'X-Title': 'Unccodestore',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: buildSystemPrompt(knowledge, input) },
          ...input.messages.map((turn) => ({ role: turn.role, content: turn.content })),
        ],
        max_tokens: MAX_TOKENS,
        temperature: 0.4,
      }),
      signal: controller.signal,
    })

    const data = (await response.json().catch(() => null)) as {
      choices?: Array<{ message?: { content?: unknown } }>
    } | null

    if (!response.ok) {
      if (response.status === 429) {
        return { status: 429, body: { error: 'The assistant is busy right now. Try again shortly.' } }
      }
      return { status: 502, body: { error: 'The assistant is unavailable right now.' } }
    }

    const reply = data?.choices?.[0]?.message?.content
    if (typeof reply !== 'string' || !reply.trim()) {
      return { status: 502, body: { error: 'The assistant sent an empty reply.' } }
    }
    return { status: 200, body: { reply: reply.trim() } }
  } catch (error) {
    const timedOut =
      typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
    return {
      status: timedOut ? 504 : 502,
      body: {
        error: timedOut
          ? 'The assistant took too long to reply. Try again.'
          : 'The assistant is unavailable right now.',
      },
    }
  } finally {
    clearTimeout(timer)
  }
}

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      GET: () =>
        Response.json({ configured: Boolean(process.env.OPENROUTER_API_KEY) }),
      POST: async ({ request }) => {
        if (rateLimited(clientKey(request))) {
          return Response.json(
            { error: 'Too many messages in a short time. Try again in a few minutes.' },
            { status: 429 },
          )
        }

        let body: unknown
        try {
          body = await request.json()
        } catch {
          return Response.json({ error: 'Invalid JSON' }, { status: 400 })
        }

        const input = parseChatRequest(body)
        if (!input) {
          return Response.json({ error: 'Invalid chat request' }, { status: 400 })
        }

        const result = await chat(input)
        return Response.json(result.body, { status: result.status })
      },
    },
  },
})
