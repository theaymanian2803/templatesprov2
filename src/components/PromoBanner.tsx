import { ArrowRight, Check, Crown } from '@/components/ui/icons'
import { BotanicalCorner } from '@/components/botanical/Botanical'
import { useNavigate } from '@/lib/router'
import { useTranslation } from 'react-i18next'
import { useCart } from '@/contexts/CartContext'
import { ALL_ACCESS_PRICE } from '@/lib/pricing'
import { formatPrice } from '@/lib/format'

const PromoBanner = () => {
  const { t, i18n } = useTranslation()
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

  // The Pass surface stays glassy over minimalist white with the lime accent.
  return (
    <section className="relative overflow-hidden py-20 text-[#10140C] md:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#FAFCF5]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[8%] top-16 h-72 w-72 rounded-full bg-[#D1FE17]/25 blur-3xl" />
        <div className="absolute right-[6%] top-8 h-96 w-96 rounded-full bg-[#A0C213]/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-[50rem] -translate-x-1/2 rounded-full bg-[#E9F7C8]/60 blur-3xl" />
      </div>

      {/* Corner plants */}
      <BotanicalCorner
        art="vine"
        position="top-right"
        className="pointer-events-none hidden w-[210px] opacity-75 md:block"
      />
      <BotanicalCorner
        art="cluster"
        position="bottom-left"
        className="pointer-events-none hidden w-[230px] opacity-65 sm:block"
      />

      <div className="relative z-10 container mx-auto">
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
          <h2 className="font-slab text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">
            {t('promo.title1')}
            <span className="relative isolate mt-1 block">
              <span
                aria-hidden="true"
                className="absolute inset-x-[18%] bottom-[0.08em] -z-10 h-[0.28em] -rotate-[0.6deg] rounded-sm bg-[#D1FE17]"
              />
              <span className="text-[#141A0F]">{t('promo.title2')}</span>
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-[1.7] text-[#5F6657] md:text-lg">
            {t('promo.subtitle')}
          </p>
        </div>

        <div className="relative mx-auto max-w-5xl">
          <div
            aria-hidden
            className="absolute -inset-x-8 -top-10 bottom-0 rounded-[3rem] bg-gradient-to-br from-[#E4FF9E]/40 via-white/20 to-[#E9F7C8]/40 blur-2xl"
          />

          <div className="relative overflow-hidden rounded-[2rem] border border-white/85 bg-white/65 shadow-[0_4px_16px_-8px_rgba(30,42,20,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/75 via-white/25 to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#D1FE17]/20 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[#E4FF9E]/60 blur-3xl"
            />

            <div className="relative grid gap-0 md:grid-cols-[1.35fr_0.95fr]">
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#C7E06A] bg-[#F4FFD6] px-3.5 py-1.5 text-xs font-semibold text-[#2F4A0D] shadow-[inset_0_0_0.7rem_rgba(209,254,23,0.45)] backdrop-blur">
                    <Crown className="h-3.5 w-3.5" />
                    {t('promo.badge')}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-white/80 bg-white/60 px-3 py-1.5 font-mono text-[11px] font-medium tracking-wide text-[#5F6657] backdrop-blur">
                    {t('promo.lifetime')}
                  </span>
                </div>

                <p className="font-slab text-2xl font-bold leading-tight tracking-tight text-[#10140C] sm:text-[1.75rem]">
                  {t('promo.ownCatalog')}
                </p>

                <div className="my-6 h-px bg-gradient-to-r from-[#A0C213]/40 via-[#10140C]/10 to-transparent" />

                <ul className="grid gap-3 sm:grid-cols-2 sm:gap-x-5">
                  {inclusions.map((inc) => (
                    <li
                      key={inc}
                      className="flex items-start gap-3 rounded-2xl border border-[#E1E9D4] bg-white/60 px-3.5 py-3 text-sm font-medium text-[#262D20] backdrop-blur-sm"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D1FE17] to-[#A0C213] text-[#0f140b]">
                        <Check className="h-3 w-3" weight="bold" />
                      </span>
                      <span className="leading-snug">{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative flex flex-col justify-between border-t border-[#E1E9D4] bg-gradient-to-br from-white/70 via-white/45 to-[#F4FFD6]/70 p-6 backdrop-blur-xl sm:p-8 md:border-l md:border-t-0 rtl:md:border-l-0 rtl:md:border-r lg:p-9">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#10140C]">{t('promo.allAccess')}</span>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#93BB00] ring-4 ring-[#D1FE17]/40"
                    />
                  </div>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="font-slab text-5xl font-bold leading-none tracking-tight text-[#10140C] sm:text-[3.4rem]">
                      {formatPrice(ALL_ACCESS_PRICE, { locale: i18n.language })}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#5F6657]">{t('promo.oneTime')}</p>
                </div>

                <button
                  type="button"
                  onClick={handleGetPass}
                  className="btn-brand group mt-8 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white/60 sm:text-base"
                >
                  <span>{t('promo.getAccess')}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0f140b]/10 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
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
