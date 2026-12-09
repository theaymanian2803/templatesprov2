import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Layers,
  ListOrdered,
  Rocket,
  Server,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Link } from '@/lib/router'
import { getSetupAvailability } from '@/server/functions/setup-availability'

/**
 * "How deployment works" — the buyer-facing explanation of the setup queue.
 *
 * The four steps mirror the tracker the ops portal renders
 * (`Order confirmed / In the queue / Deploying / Live & delivered`), so the
 * marketing copy cannot drift from what a buyer sees after booking.
 */
const DeploymentSection = () => {
  const { t } = useTranslation()

  const { data } = useQuery({
    queryKey: ['setup-availability'],
    queryFn: () => getSetupAvailability(),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  })

  const accepting = data?.accepting === true
  const hours = data?.estimatedWaitHours ?? null
  const estimate = !data
    ? t('deployment.estUnknown')
    : !accepting
      ? t('deployment.estUnknown')
      : hours && hours > 0
        ? t('deployment.estHours', { hours })
        : t('deployment.estNow')

  const steps = [
    {
      icon: BadgeCheck,
      tag: t('deployment.s1Tag'),
      title: t('deployment.s1Title'),
      body: t('deployment.s1Body'),
    },
    {
      icon: ListOrdered,
      tag: t('deployment.s2Tag'),
      title: t('deployment.s2Title'),
      body: t('deployment.s2Body'),
    },
    {
      icon: Server,
      tag: t('deployment.s3Tag'),
      title: t('deployment.s3Title'),
      body: t('deployment.s3Body'),
    },
    {
      icon: Rocket,
      tag: t('deployment.s4Tag'),
      title: t('deployment.s4Title'),
      body: t('deployment.s4Body'),
    },
  ]

  const stats = [
    {
      icon: accepting ? CheckCircle2 : Clock,
      label: accepting ? t('deployment.queueOpen') : t('deployment.queueClosed'),
      value: data ? (accepting ? t('deployment.queueOpenValue') : t('deployment.queueClosedValue')) : '—',
      tone: accepting ? 'text-emerald-600' : 'text-amber-600',
    },
    {
      icon: Layers,
      label: t('deployment.inQueue'),
      value: data ? String(data.queued) : '—',
      tone: 'text-[#111111]',
    },
    {
      icon: Server,
      label: t('deployment.lanes'),
      value: data ? t('deployment.lanesValue', { active: data.activeSlotsUsed, max: data.maxActiveSlots }) : '—',
      tone: 'text-[#111111]',
    },
    {
      icon: Clock,
      label: t('deployment.estStart'),
      value: estimate,
      tone: 'text-[#111111]',
    },
  ]

  return (
    <section id="deployment" className="relative paper-lines py-20 md:py-28 text-[#111111]">
      <div className="absolute top-24 end-1/4 h-72 w-72 rounded-full bg-primary/5 blur-[80px]" aria-hidden="true" />
      <div className="absolute bottom-16 start-1/4 h-64 w-64 rounded-full bg-accent/5 blur-[70px]" aria-hidden="true" />

      <div className="container relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-10 max-w-2xl text-center md:mb-12"
        >
          <span className="text-sm font-semibold uppercase tracking-wider text-[#e85a2d]">
            {t('deployment.badge')}
          </span>
          <h2 className="mt-3 mb-3 font-slab text-3xl font-bold md:text-4xl">
            {t('deployment.title1')}{' '}
            <span className="text-[#e85a2d]">{t('deployment.title2')}</span>
          </h2>
          <p className="text-base text-[#787774] md:text-lg">{t('deployment.subtitle')}</p>
        </motion.div>

        {/* Live queue strip — real numbers from the same read the product page uses. */}
        <div className="mb-10 overflow-hidden rounded-2xl border border-black/[0.07] bg-white/85 shadow-[0_18px_40px_-32px_rgba(17,17,17,0.45)]">
          <div className="grid grid-cols-2 divide-y divide-black/[0.06] sm:grid-cols-4 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-start gap-3 px-5 py-4">
                <stat.icon className={`mt-0.5 h-4 w-4 shrink-0 ${stat.tone}`} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase leading-tight tracking-wide text-[#787774]">
                    {stat.label}
                  </p>
                  <p className={`mt-0.5 font-slab text-lg font-bold ${stat.tone}`}>{stat.value}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="border-t border-black/[0.06] px-5 py-3 text-xs leading-relaxed text-[#787774]">
            {t('deployment.queueNote')}
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="relative flex flex-col rounded-2xl border border-black/[0.07] bg-white/85 p-5 shadow-[0_10px_30px_-26px_rgba(17,17,17,0.5)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e85a2d] font-slab text-sm font-bold text-white"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <step.icon className="h-4 w-4 text-[#e85a2d]" aria-hidden="true" />
              </div>

              <p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-[#787774]">
                {step.tag}
              </p>
              <h3 className="mt-1 font-slab text-lg font-bold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#787774]">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/hosting">
              <Button size="lg" className="gap-2">
                {t('deployment.ctaPrimary')}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/templates">
              <Button size="lg" variant="outline">
                {t('deployment.ctaSecondary')}
              </Button>
            </Link>
          </div>
          <p className="max-w-xl text-xs leading-relaxed text-[#787774]">{t('deployment.selfServe')}</p>
        </div>
      </div>
    </section>
  )
}

export default DeploymentSection
