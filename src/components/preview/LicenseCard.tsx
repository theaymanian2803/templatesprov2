import { useTranslation } from 'react-i18next'
import { ArrowRight, BadgeCheck, Check } from 'lucide-react'
import { Link } from '@/lib/router'

/**
 * What the buyer is allowed to do with this template, next to the buy button.
 *
 * Mirrors the Standard license on /license: three live websites on three
 * domains, local development free, one slot wording everywhere.
 */
const LicenseCard = () => {
  const { t } = useTranslation()

  const points = [
    t('preview.licensePoint1'),
    t('preview.licensePoint2'),
    t('preview.licensePoint3'),
  ]

  return (
    <section
      aria-labelledby="template-license-title"
      className="mb-8 rounded-xl border border-border/60 bg-card px-4 py-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <p id="template-license-title" className="text-sm font-semibold text-foreground">
              {t('preview.licenseTitle')}
            </p>
            <p className="text-xs text-muted-foreground">{t('preview.licenseSites')}</p>
          </div>
        </div>

        {/* Three slots: the whole point of the rule, readable at a glance. */}
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((slot) => (
            <span
              key={slot}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-600/25 bg-emerald-500/10 text-[11px] font-bold text-emerald-700"
            >
              {slot}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t('preview.licenseIntro')}</p>

      <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-1.5">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>

      <Link
        to="/license"
        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#e85a2d] hover:underline"
      >
        {t('preview.licenseLink')}
        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
      </Link>
    </section>
  )
}

export default LicenseCard
