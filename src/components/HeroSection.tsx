import { topTemplates } from '@/data/topTemplates'
import { useTemplates } from '@/hooks/useTemplates'
import { BotanicalCorner } from '@/components/botanical/Botanical'
import {
  Armchair,
  ArrowRight,
  Building2,
  Check,
  Flower,
  PawPrint,
  Search,
  ShoppingBag,
  TShirt,
} from '@/components/ui/icons'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from '@/lib/router'
import { ALL_ACCESS_PRICE } from '@/lib/pricing'
import { formatPrice } from '@/lib/format'

/*
  HERO — sells websites + their companion mobile apps (iOS & Android).
  Two-column stage on desktop: copy on the left, a floating phone (with a
  website card peeking behind it) on a glass stage at the right. Search,
  actions, category tags and the trust line are preserved.

  Visual language: Higgsfield-inspired lime (#D1FE17) on minimalist white,
  with SVG plants growing in from the corners of the section.
*/

type HeroTag = {
  key: string
  labelKey: string
  icon: typeof ShoppingBag
  category?: string
  query?: string
}

const popularTags: HeroTag[] = [
  { key: 'ecommerce', labelKey: 'hero.tagEcommerce', icon: ShoppingBag, category: 'E-commerce' },
  { key: 'clothing', labelKey: 'hero.tagClothing', icon: TShirt, query: 'streetwear' },
  { key: 'pets', labelKey: 'hero.tagPets', icon: PawPrint, query: 'pet' },
  { key: 'home', labelKey: 'hero.tagHome', icon: Armchair, query: 'rug' },
  { key: 'beauty', labelKey: 'hero.tagBeauty', icon: Flower, query: 'perfume' },
  { key: 'realestate', labelKey: 'hero.tagRealEstate', icon: Building2, category: 'Real estate' },
]

type DeckCard = {
  id: string
  title: string
  image_url: string
  artist: string
}

export interface HeroOverrides {
  badge?: string
  title1?: string
  title2?: string
  subtitle1?: string
  subtitle2?: string
  web_image?: string
  phone_image?: string
}

const HeroSection = ({ overrides }: { overrides?: HeroOverrides } = {}) => {
  const [query, setQuery] = useState('')
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({})
  const stageRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const passPrice = formatPrice(ALL_ACCESS_PRICE, { locale: i18n.language })
  const { data: templates } = useTemplates({ limit: 5 })

  const cards: DeckCard[] = [...(templates ?? []), ...topTemplates]
    .map((c) => ({ id: c.id, title: c.title, image_url: c.image_url, artist: c.category }))
    .filter((c, i, arr) => arr.findIndex((x) => x.id === c.id) === i)
    .slice(0, 5)

  const webImage = overrides?.web_image || cards[1]?.image_url || topTemplates[1]?.image_url
  const phoneImage = overrides?.phone_image || '/android.png'

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (!stageRef.current) return
        const y = Math.min(window.scrollY, 600)
        stageRef.current.style.transform = `translateY(${y * 0.08}px)`
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const goToTemplates = (value: string) => {
    const params = new URLSearchParams()
    if (value.trim()) params.set('q', value.trim())
    navigate(`/templates${params.toString() ? `?${params.toString()}` : ''}`)
  }

  const goToTag = (tag: HeroTag) => {
    const params = new URLSearchParams()
    if (tag.category) params.set('category', tag.category)
    if (tag.query) params.set('q', tag.query)
    navigate(`/templates${params.toString() ? `?${params.toString()}` : ''}`)
  }

  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    goToTemplates(query)
  }

  return (
    <section
      id="hero"
      className="relative isolate -mt-[84px] overflow-hidden bg-[#FAFCF5] text-[#10140C] lg:-mt-[100px]"
    >
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-white via-[#FAFCF5] to-[#F3F8E8]" />
        <div className="absolute -right-24 -top-10 h-[34rem] w-[34rem] rounded-full bg-[#D1FE17]/30 blur-3xl" />
        <div className="absolute -left-28 top-24 h-[26rem] w-[26rem] rounded-full bg-[#A0C213]/15 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-[36rem] rounded-full bg-[#E4FF9E]/50 blur-3xl" />
        <div
          className="absolute inset-x-[10%] top-24 hidden h-[320px] opacity-60 sm:block"
          style={{
            backgroundImage:
              'linear-gradient(rgba(63,98,18,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(63,98,18,.07) 1px, transparent 1px)',
            backgroundSize: '34px 34px',
            maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 20%, transparent 72%)',
          }}
        />
      </div>

      {/* Botanical corners — plants growing in from the edges */}
      <BotanicalCorner
        art="cluster"
        position="bottom-left"
        className="pointer-events-none -bottom-1 -left-2 w-[clamp(140px,14vw,210px)] opacity-95"
      />
      <BotanicalCorner
        art="vine"
        position="top-right"
        className="pointer-events-none w-[clamp(190px,21vw,330px)] opacity-90"
      />
      <BotanicalCorner
        art="sprig"
        position="top-left"
        className="pointer-events-none hidden w-[150px] opacity-70 lg:block xl:w-[190px]"
      />
      <BotanicalCorner
        art="sprig"
        position="bottom-right"
        className="pointer-events-none hidden w-[140px] opacity-65 xl:block"
      />

      <div className="relative z-10 mx-auto grid max-w-[1200px] items-center gap-8 px-5 pb-4 pt-[112px] sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 lg:px-10 lg:pt-[136px]">
        <div className="text-center lg:text-left">
          {/* Higgsfield-style pill badge */}
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C7E06A] bg-[#F4FFD6] px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#2F4A0D] shadow-[inset_0_0_0.7rem_rgba(209,254,23,0.5)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#A0C213] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#7FA600]" />
            </span>
            {overrides?.badge || t('hero.badge')}
          </span>

          <h1 className="hero-title font-slab text-[clamp(2.6rem,5vw,4.45rem)] font-bold leading-[1.04] tracking-[-0.04em] text-balance text-[#10140C]">
            {overrides?.title1 || t('hero.title1')}{' '}
            <span className="box-decoration-clone rounded-[0.2em] bg-[#D1FE17] px-[0.12em] py-[0.02em] text-[#0f140b] shadow-[0_2px_0_rgba(63,98,18,0.18)]">
              {overrides?.title2 || t('hero.title2')}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-[34rem] text-[clamp(1.05rem,1.6vw,1.3rem)] font-semibold leading-[1.4] text-[#3a4334] lg:mx-0">
            <span className="block tracking-[-0.01em]">{overrides?.subtitle1 || t('hero.subtitle1')}</span>
            <span className="hero-accent block font-medium italic tracking-[-0.01em] text-[#2F4A0D]">
              {overrides?.subtitle2 || t('hero.subtitle2')}
            </span>
          </p>

          <form
            className="mx-auto mt-7 flex max-w-[580px] items-center gap-1 rounded-[1.35rem] border border-[#DCE6CC] bg-white/85 p-1.5 pl-4 shadow-[0_1px_3px_rgba(30,42,20,0.07)] backdrop-blur-xl transition-all duration-200 focus-within:border-[#A0C213]/80 focus-within:bg-white focus-within:shadow-[0_10px_30px_-14px_rgba(160,194,19,0.5)] lg:mx-0"
            onSubmit={onSearch}
            role="search"
          >
            <Search className="h-[18px] w-[18px] shrink-0 text-[#6c755f]" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('common.searchPlaceholder')}
              aria-label={t('common.search')}
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-[13px] text-[#10140C] outline-none placeholder:text-[#6c755f] sm:text-sm"
            />
            <button
              type="submit"
              className="btn-brand group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[1rem] px-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 focus-visible:ring-offset-2 sm:px-5"
            >
              <span>{t('common.search')}</span>
              <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#0f140b]/10 transition-transform duration-200 group-hover:translate-x-0.5 sm:flex rtl:group-hover:-translate-x-0.5">
                <ArrowRight className="h-3 w-3 rtl:rotate-180" />
              </span>
            </button>
          </form>

          <div className="mt-4 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
            <a
              href="#catalog"
              className="btn-brand group inline-flex min-h-[3.15rem] items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 focus-visible:ring-offset-2"
            >
              {t('hero.discoverMore')}
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0f140b]/10 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </a>
            <Link
              to="/templates"
              className="btn-brand-outline group inline-flex min-h-[3.15rem] items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 focus-visible:ring-offset-2"
            >
              {t('hero.allCollections')}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <span className="mb-0.5 w-full text-center text-xs font-medium text-[#5F6657] lg:mb-0 lg:me-1 lg:w-auto lg:text-left">
              {t('hero.popular')}
            </span>
            {popularTags.map((tag) => {
              const Icon = tag.icon
              return (
                <button
                  type="button"
                  key={tag.key}
                  onClick={() => goToTag(tag)}
                  className="group inline-flex items-center gap-2 rounded-full border border-[#DCE6CC] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#262D20] backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A0C213]/80 hover:bg-white hover:text-[#2F4A0D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F1FFCD] text-[#2F4A0D] transition-colors duration-200 group-hover:bg-[#D1FE17] group-hover:text-[#0f140b]">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  {t(tag.labelKey)}
                </button>
              )
            })}
          </div>
        </div>

        <div className="relative flex items-center justify-center">
          <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-72 w-72 rounded-full bg-gradient-to-br from-[#D1FE17]/60 via-[#E4FF9E]/45 to-transparent blur-3xl sm:h-[28rem] sm:w-[28rem]" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute h-72 w-72 rotate-6 rounded-[2.5rem] border border-[#D9E7C4] bg-white/45 backdrop-blur-xl sm:h-[26rem] sm:w-[26rem] sm:rounded-[3rem]"
          />

          <div className="device-stage relative z-10" ref={stageRef}>
            <div className="device-inner">
              <div className="web-card" aria-hidden="true">
                <div className="web-card-top">
                  <span className="web-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="web-url">unccodestore.com</span>
                </div>
                <div className="web-card-body">
                  {failedImgs['web'] ? (
                    <span className="web-fallback" />
                  ) : (
                    <img
                      src={webImage}
                      alt="Website template preview"
                      loading="eager"
                      decoding="async"
                      {...{ fetchpriority: 'high' }}
                      width={1440}
                      height={900}
                      draggable={false}
                      onError={() => setFailedImgs((prev) => ({ ...prev, web: true }))}
                    />
                  )}
                </div>
              </div>

              <div className="phone">
                <div className="phone-notch" aria-hidden="true" />
                <div className="phone-screen">
                  {failedImgs['phone'] ? (
                    <span className="phone-fallback" />
                  ) : (
                    <picture>
                      {phoneImage === '/android.png' && (
                        <source srcSet="/android.webp" type="image/webp" />
                      )}
                      <img
                        className="phone-screen-img"
                        src={phoneImage}
                        alt="Android app preview"
                        loading="eager"
                        decoding="async"
                        {...{ fetchpriority: 'high' }}
                        width={1080}
                        height={2424}
                        draggable={false}
                        onError={() => setFailedImgs((prev) => ({ ...prev, phone: true }))}
                      />
                    </picture>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto hidden max-w-[1200px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 pb-7 text-xs font-medium text-[#5F6657] sm:flex sm:px-8 lg:justify-start lg:px-10">
        {[t('hero.trust1'), t('hero.trust2'), t('hero.trust3', { price: passPrice })].map((item) => (
          <span key={item} className="inline-flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#D1FE17]/45 text-[#2F4A0D]">
              <Check className="h-2.5 w-2.5" weight="bold" />
            </span>
            {item}
          </span>
        ))}
        <Link
          to="/templates"
          className="group inline-flex items-center gap-1.5 font-semibold text-[#2F4A0D] transition-colors hover:text-[#243B09] lg:ms-auto"
        >
          {t('hero.browseCatalog')}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Link>
      </div>
    </section>
  )
}

export default HeroSection
