import { describe, it, expect } from 'vitest'
import { buildSystemPrompt, parseChatRequest, MAX_TURNS, MAX_TURN_CHARS } from '@/lib/chat'

const knowledge = {
  catalog: '- PetPaw — E-commerce — $98.99 — demo: yes',
  allAccessPrice: 300,
  hostingPrice: 0,
  supportEmail: 'uncacademycode@gmail.com',
  whatsapp: '212694784176',
}

describe('parseChatRequest', () => {
  it('accepts a normal conversation', () => {
    const parsed = parseChatRequest({
      messages: [
        { role: 'user', content: 'Which template is best for a store?' },
        { role: 'assistant', content: 'PetPaw is a good fit.' },
      ],
      page: '/templates',
    })
    expect(parsed?.messages).toHaveLength(2)
    expect(parsed?.page).toBe('/templates')
  })

  it('rejects empty payloads, unknown roles and oversized turns', () => {
    expect(parseChatRequest(null)).toBeNull()
    expect(parseChatRequest({ messages: [] })).toBeNull()
    expect(parseChatRequest({ messages: [{ role: 'system', content: 'hi' }] })).toBeNull()
    expect(
      parseChatRequest({
        messages: [{ role: 'user', content: 'x'.repeat(MAX_TURN_CHARS + 1) }],
      }),
    ).toBeNull()
  })

  it('rejects more than the maximum number of turns', () => {
    const messages = Array.from({ length: MAX_TURNS + 1 }, () => ({
      role: 'user',
      content: 'hello',
    }))
    expect(parseChatRequest({ messages })).toBeNull()
  })
})

describe('buildSystemPrompt', () => {
  const prompt = buildSystemPrompt(knowledge, {
    messages: [{ role: 'user', content: 'How much is everything?' }],
    templateTitle: 'PetPaw',
    page: '/template/petpaw',
  })

  it('describes the catalog and the three-site license', () => {
    expect(prompt).toContain('PetPaw — E-commerce — $98.99')
    expect(prompt).toContain('up to 3 live sites')
  })

  it('states that hosting setup is free and names the human channels', () => {
    expect(prompt).toContain('free with every paid template')
    expect(prompt).toContain('212694784176')
    expect(prompt).toContain('uncacademycode@gmail.com')
  })

  it('includes the current page and template context', () => {
    expect(prompt).toContain('"PetPaw"')
    expect(prompt).toContain('/template/petpaw')
  })

  it('carries the visible page text into the prompt', () => {
    const parsed = parseChatRequest({
      messages: [{ role: 'user', content: 'What does this page say?' }],
      page: '/hosting',
      pageText: 'Hosting setup is included with every paid template.',
    })
    expect(parsed?.pageText).toContain('included with every paid template')

    const withText = buildSystemPrompt(knowledge, parsed!)
    expect(withText).toContain('CURRENT PAGE CONTENT')
    expect(withText).toContain('included with every paid template')
  })

  it('prices the All-Access Pass from the knowledge passed in', () => {
    expect(prompt).toContain('$300 one-time')
  })

  it('adds the current template details when the visitor is on a template page', () => {
    const withTemplate = buildSystemPrompt(
      { ...knowledge, currentTemplate: 'PetPaw — E-commerce — $98.99 — demo: https://demo.test' },
      { messages: [{ role: 'user', content: 'Is this good for a pet shop?' }], page: '/template/petpaw' },
    )
    expect(withTemplate).toContain('CURRENT TEMPLATE')
    expect(withTemplate).toContain('demo: https://demo.test')
  })
})
