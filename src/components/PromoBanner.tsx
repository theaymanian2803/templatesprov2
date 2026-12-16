import { ArrowRight, Check, Crown } from '@/components/ui/icons'
import { useNavigate } from '@/lib/router'
import { useTranslation } from 'react-i18next'
import { useCart } from '@/contexts/CartContext'

const PromoBanner = () => {
  const { t } = useTranslation()
  const { setAllAccess } = useCart()
  const navigate = useNavigate()
  const inclusions = [
    t('promo.inc1'),
    t('promo.inc2'),
    t('promo.inc3'),
    t('promo.inc4'),
  ]

  const handleGetPass = () => {
    setAllAccess(true)
    navigate('/checkout')
  }

  // The Pass surface stays glassy but uses the shared brand button palette.
  return (
    <section className="relative overflow-hidden py-20 text-[#111111] md:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#FBFBFA]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[8%] top-16 h-72 w-72 rounded-full bg-[#F6C8B4]/40 blur-3xl" />
        <div className="absolute right-[6%] top-8 h-96 w-96 rounded-full bg-[#E85A2D]/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-[50rem] -translate-x-1/2 rounded-full bg-[#F2D9C9]/50 blur-3xl" />
      </div>

      <div className="relative container mx-auto">
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
          <h2 className="font-slab text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">
            {t('promo.title1')}
            <span className="block text-[#e85a2d]">{t('promo.title2')}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-[1.7] text-[#6f6a64] md:text-lg">
            {t('promo.subtitle')}
          </p>
        </div>

        <div className="relative mx-auto max-w-5xl">
          <div
            aria-hidden
            className="absolute -inset-x-8 -top-10 bottom-0 rounded-[3rem] bg-gradient-to-br from-[#FFE7DA]/40 via-white/20 to-[#F2E4DC]/30 blur-2xl"
          />

          <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/55 shadow-[0_4px_16px_-8px_rgba(55,38,26,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/70 via-white/25 to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#ef7a52]/15 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[#F7D8C7]/60 blur-3xl"
            />

            <div className="relative grid gap-0 md:grid-cols-[1.35fr_0.95fr]">
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#e85a2d]/20 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-[#b83d18] backdrop-blur">
                    <Crown className="h-3.5 w-3.5" />
                    {t('promo.badge')}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-white/80 bg-white/50 px-3 py-1.5 font-mono text-[11px] font-medium tracking-wide text-[#6f6a64] backdrop-blur">
                    {t('promo.lifetime')}
                  </span>
                </div>

                <p className="font-slab text-2xl font-bold leading-tight tracking-tight text-[#111111] sm:text-[1.75rem]">
                  {t('promo.ownCatalog')}
                </p>

                <div className="my-6 h-px bg-gradient-to-r from-[#e85a2d]/20 via-[#111111]/10 to-transparent" />

                <ul className="grid gap-3 sm:grid-cols-2 sm:gap-x-5">
                  {inclusions.map((inc) => (
                    <li
                      key={inc}
                      className="flex items-start gap-3 rounded-2xl border border-white/70 bg-white/45 px-3.5 py-3 text-sm font-medium text-[#2F3437] backdrop-blur-sm"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#e85a2d] to-[#c4471f] text-white">
                        <Check className="h-3 w-3" weight="bold" />
                      </span>
                      <span className="leading-snug">{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative flex flex-col justify-between border-t border-white/70 bg-gradient-to-br from-white/65 via-white/40 to-[#fff3ec]/65 p-6 backdrop-blur-xl sm:p-8 md:border-l md:border-t-0 rtl:md:border-l-0 rtl:md:border-r lg:p-9">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#111111]">{t('promo.allAccess')}</span>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#e85a2d]"
                    />
                  </div>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="font-slab text-5xl font-bold leading-none tracking-tight text-[#111111] sm:text-[3.4rem]">
                      $300
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#6f6a64]">{t('promo.oneTime')}</p>
                </div>

                <button
                  type="button"
                  onClick={handleGetPass}
                  className="btn-brand group mt-8 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c4471f]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white/60 sm:text-base"
                >
                  <span>{t('promo.getAccess')}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PromoBanner
