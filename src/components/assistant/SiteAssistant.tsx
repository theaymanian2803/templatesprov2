import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bot, Loader2, Send, Sparkles, X } from '@/components/ui/icons'

import type { ChatTurn } from '@/lib/chat'

function readPageText(): string {
  const main = document.querySelector('main') ?? document.body
  const text = (main as HTMLElement).innerText ?? ''
  return text.replace(/\n{3,}/g, '\n\n').trim().slice(0, 6000)
}

const MAX_HISTORY = 10

export function SiteAssistant() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [messages, setMessages] = useState<ChatTurn[]>([])
  const [error, setError] = useState('')
  const [configured, setConfigured] = useState<boolean | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    fetch('/api/chat')
      .then((response) => response.json())
      .then((data: { configured?: unknown }) => {
        if (active) setConfigured(Boolean(data.configured))
      })
      .catch(() => {
        if (active) setConfigured(false)
      })
    return () => {
      active = false
    }
  }, [])

  const greeting = t('assistant.greeting')
  const thread: ChatTurn[] = messages.length
    ? messages
    : [{ role: 'assistant', content: greeting }]

  useEffect(() => {
    if (!open) return
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [open, messages, pending])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  async function send(text: string) {
    const question = text.trim()
    if (!question || pending) return

    const next: ChatTurn[] = [...messages, { role: 'user', content: question }]
    setMessages(next)
    setInput('')
    setError('')
    setPending(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: next.slice(-MAX_HISTORY),
          page: window.location.pathname,
          pageText: readPageText(),
        }),
      })
      const data = (await response.json().catch(() => null)) as {
        reply?: unknown
        error?: unknown
      } | null

      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : t('assistant.error'),
        )
      }
      if (typeof data?.reply !== 'string' || !data.reply.trim()) {
        throw new Error(t('assistant.error'))
      }
      setMessages((current) => [...current, { role: 'assistant', content: data.reply as string }])
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('assistant.error'))
    } finally {
      setPending(false)
    }
  }

  const suggestions = [
    t('assistant.suggestion1'),
    t('assistant.suggestion2'),
    t('assistant.suggestion3'),
  ]

  // No key on the server: hide the widget instead of shipping a broken button.
  if (!configured) return null

  return (
    <div className="fixed bottom-24 right-4 z-30 sm:right-6">
      {open && (
        <div
          id="site-assistant-panel"
          className="absolute bottom-16 right-0 flex max-h-[calc(100dvh-11rem)] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border/50 bg-card shadow-2xl">
          <div className="flex shrink-0 items-center gap-3 bg-primary px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/15">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-primary-foreground">
                {t('assistant.title')}
              </h3>
              <p className="text-xs text-primary-foreground/70">{t('assistant.subtitle')}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-primary-foreground/80 transition-colors hover:bg-white/15 hover:text-primary-foreground"
              aria-label={t('assistant.close')}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {thread.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted/60 text-foreground'
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {pending && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl bg-muted/60 px-3.5 py-2.5 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {t('assistant.thinking')}
                  </div>
                </div>
              )}
            </div>

            {messages.length === 0 && !pending && (
              <div className="mt-4 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void send(suggestion)}
                    className="rounded-full border border-border/60 px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-[#A0C213]/50 hover:text-[#2F4A0D]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              void send(input)
            }}
            className="flex shrink-0 items-end gap-2 border-t border-border/50 p-3"
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  void send(input)
                }
              }}
              rows={1}
              placeholder={t('assistant.placeholder')}
              className="max-h-24 min-h-10 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/60"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              className="btn-brand flex h-10 w-10 items-center justify-center rounded-xl disabled:opacity-40"
              aria-label={t('assistant.send')}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          <p className="shrink-0 px-4 pb-3 text-[10px] leading-4 text-muted-foreground">
            {t('assistant.disclaimer')}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="btn-brand flex h-14 w-14 items-center justify-center gap-2 rounded-full px-0 transition-transform hover:scale-105 sm:w-auto sm:px-4"
        aria-label={t('assistant.launcher')}
        aria-expanded={open}
        aria-controls="site-assistant-panel"
      >
        <Sparkles className="h-5 w-5 shrink-0" />
        <span className="hidden text-sm font-semibold sm:inline">{t('assistant.launcher')}</span>
      </button>
    </div>
  )
}

export default SiteAssistant
