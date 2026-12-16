import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  Check,
  Cloud,
  Globe,
  Layers,
  MessageCircle,
  Rocket,
  Server,
  ShieldCheck,
} from '@/components/ui/icons'

import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { seoHead, WHATSAPP_NUMBER } from '@/lib/site'
import { SetupOfferPanel } from '@/components/setup/SetupPanels'

interface LocalizedPlatform {
  tagline: string
  steps: { title: string; description: string; details: string[]; linkLabel?: string }[]
}

const platformMeta = [
  { name: 'Vercel', icon: Globe, recommended: true, commands: ['git init && git add . && git commit -m "Initial commit"', '', ''] },
  {
    name: 'Cloudflare Pages',
    icon: Layers,
    recommended: false,
    commands: ['', 'NITRO_PRESET=cloudflare_pages npm run build', ''],
  },
  {
    name: 'Cloudflare Workers',
    icon: Server,
    recommended: false,
    commands: ['bun install && bun run build', 'npx wrangler login', 'npx wrangler deploy'],
  },
]

const HostingPage = () => {
  const { t } = useTranslation()
  const platforms = t('hosting.platforms', { returnObjects: true }) as unknown as LocalizedPlatform[]

  const included = [
    t('hostingPage.included1'),
    t('hostingPage.included2'),
    t('hostingPage.included3'),
    t('hostingPage.included4'),
    t('hostingPage.included5'),
  ]

  const process = [
    t('hostingPage.process1'),
    t('hostingPage.process2'),
    t('hostingPage.process3'),
    t('hostingPage.process4'),
  ]

  const faq = [
    { q: t('hostingPage.faq1q'), a: t('hostingPage.faq1a') },
    { q: t('hostingPage.faq2q'), a: t('hostingPage.faq2a') },
    { q: t('hostingPage.faq3q'), a: t('hostingPage.faq3a') },
    { q: t('hostingPage.faq4q'), a: t('hostingPage.faq4a') },
  ]

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t('hosting.waIntro'))}`

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <section className="border-b border-border/40 bg-muted/30">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
              <Cloud className="h-3.5 w-3.5" />
              {t('hostingPage.badge')}
            </span>
            <h1 className="font-display mt-5 text-4xl font-bold text-foreground md:text-6xl">
              {t('hostingPage.title')}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
              {t('hostingPage.subtitle')}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="accent" className="gap-2">
                  <MessageCircle className="h-4 w-4" />
                  {t('hostingPage.ctaWhatsapp')}
                </Button>
              </a>
              <Link to="/templates">
                <Button variant="outline" className="gap-2">
                  {t('hostingPage.ctaBrowse')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="mt-6 flex justify-center">
              <SetupOfferPanel />
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
            {t('hostingPage.platformsHeading')}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{t('hostingPage.platformsNote')}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {platformMeta.map((platform, index) => {
            const Icon = platform.icon
            const data = platforms[index]
            return (
              <div
                key={platform.name}
                className="flex flex-col rounded-2xl border border-border/50 bg-card p-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{platform.name}</h3>
                    {platform.recommended && (
                      <span className="text-[10px] font-bold uppercase tracking-wide text-accent">
                        {t('hosting.recommended')}
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{data?.tagline}</p>

                <ol className="mt-5 space-y-4">
                  {(data?.steps ?? []).map((step, stepIndex) => (
                    <li key={step.title} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {stepIndex + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">{step.title}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {step.description}
                        </p>
                        {platform.commands[stepIndex] && (
                          <code className="mt-2 block overflow-x-auto rounded-lg bg-muted px-2.5 py-2 text-[11px] text-foreground">
                            {platform.commands[stepIndex]}
                          </code>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )
          })}
        </div>
      </section>

      <section className="border-y border-border/40 bg-muted/20">
        <div className="container mx-auto grid gap-10 px-4 py-16 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
              {t('hostingPage.includedHeading')}
            </h2>
            <ul className="mt-6 space-y-3">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-accent" />
              {t('hostingPage.ctaDesc')}
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
              {t('hostingPage.processHeading')}
            </h2>
            <ol className="mt-6 space-y-5">
              {process.map((step, index) => {
                const [title, ...rest] = step.split(' — ')
                return (
                  <li key={step} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm font-bold text-accent">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{title}</p>
                      {rest.length > 0 && (
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          {rest.join(' — ')}
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <h2 className="font-display text-center text-2xl font-bold text-foreground md:text-3xl">
          {t('hostingPage.faqHeading')}
        </h2>
        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          {faq.map((item) => (
            <details
              key={item.q}
              className="group rounded-xl border border-border/50 bg-card px-5 py-4"
            >
              <summary className="cursor-pointer list-none text-sm font-medium text-foreground">
                {item.q}
              </summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="border-t border-border/40 bg-primary/5">
        <div className="container mx-auto px-4 py-16 text-center">
          <Rocket className="mx-auto h-8 w-8 text-accent" />
          <h2 className="font-display mt-4 text-2xl font-bold text-foreground md:text-3xl">
            {t('hostingPage.ctaTitle')}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            {t('hostingPage.ctaDesc')}
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block"
          >
            <Button variant="accent" className="gap-2">
              <MessageCircle className="h-4 w-4" />
              {t('hostingPage.ctaWhatsapp')}
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </main>
  )
}

export const Route = createFileRoute('/hosting')({
  component: HostingPage,
  head: () =>
    seoHead({
      title: 'Hosting',
      description:
        'How every template is deployed: Vercel, Cloudflare Pages or Cloudflare Workers. Free setup with every paid template.',
      path: '/hosting',
    }),
})
