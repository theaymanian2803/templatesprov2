import { topTemplates } from '@/data/topTemplates'
import { useTemplates } from '@/hooks/useTemplates'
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

/*
  HERO — sells websites + their companion mobile apps (iOS & Android).
  Two-column stage on desktop: copy on the left, a floating phone (with a
  website card peeking behind it) on a glass stage at the right. Search,
  actions, category tags and the trust line are preserved.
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
  const { t } = useTranslation()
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
    <section id="hero" className="relative isolate overflow-hidden bg-[#FBFBFA] text-[#111111]">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-white via-[#FBFBFA] to-[#F7F4F0]" />
        <div className="absolute -left-24 top-16 h-[26rem] w-[26rem] rounded-full bg-[#F6C8B4]/45 blur-3xl" />
        <div className="absolute -right-24 top-6 h-[32rem] w-[32rem] rounded-full bg-[#E85A2D]/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-[36rem] rounded-full bg-[#F5DED2]/50 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-[1200px] items-center gap-8 px-5 pb-4 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 lg:px-10 lg:pt-12">
        <div className="text-center lg:text-left">
          <h1 className="hero-title font-slab text-[clamp(2.6rem,5vw,4.45rem)] font-bold leading-[0.98] tracking-[-0.035em] text-balance text-[#111111]">
            <span className="text-[#e85a2d]">{overrides?.title1 || t('hero.title1')}</span>{' '}
            {overrides?.title2 || t('hero.title2')}
          </h1>

          <p className="mx-auto mt-5 max-w-[34rem] text-[clamp(1.05rem,1.6vw,1.3rem)] font-semibold leading-[1.4] text-[#3f3d3a] lg:mx-0">
            <span className="block tracking-[-0.01em]">{overrides?.subtitle1 || t('hero.subtitle1')}</span>
            <span className="hero-accent block font-medium italic tracking-[-0.01em] text-[#b83d18]">
              {overrides?.subtitle2 || t('hero.subtitle2')}
            </span>
          </p>

          <form
            className="mx-auto mt-7 flex max-w-[580px] items-center gap-1 rounded-[1.35rem] border border-white/80 bg-white/75 p-1.5 pl-4 shadow-[0_1px_3px_rgba(55,38,26,0.07)] backdrop-blur-xl transition-all duration-200 focus-within:border-[#c4471f]/35 focus-within:bg-white/90 focus-within:shadow-[0_2px_6px_rgba(55,38,26,0.09)] lg:mx-0"
            onSubmit={onSearch}
            role="search"
          >
            <Search className="h-[18px] w-[18px] shrink-0 text-[#8a837c]" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('common.searchPlaceholder')}
              aria-label={t('common.search')}
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-[13px] text-[#111111] outline-none placeholder:text-[#6f6a64] sm:text-sm"
            />
            <button
              type="submit"
              className="btn-brand group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[1rem] px-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c4471f]/50 focus-visible:ring-offset-2 sm:px-5"
            >
              <span>{t('common.search')}</span>
              <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5 sm:flex rtl:group-hover:-translate-x-0.5">
                <ArrowRight className="h-3 w-3 rtl:rotate-180" />
              </span>
            </button>
          </form>

          <div className="mt-4 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
            <a
              href="#catalog"
              className="btn-brand group inline-flex min-h-[3.15rem] items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c4471f]/50 focus-visible:ring-offset-2"
            >
              {t('hero.discoverMore')}
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </a>
            <Link
              to="/templates"
              className="btn-brand-outline group inline-flex min-h-[3.15rem] items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c4471f]/45 focus-visible:ring-offset-2"
            >
              {t('hero.allCollections')}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <span className="mb-0.5 w-full text-center text-xs font-medium text-[#6f6a64] lg:mb-0 lg:me-1 lg:w-auto lg:text-left">
              {t('hero.popular')}
            </span>
            {popularTags.map((tag) => {
              const Icon = tag.icon
              return (
                <button
                  type="button"
                  key={tag.key}
                  onClick={() => goToTag(tag)}
                  className="group inline-flex items-center gap-2 rounded-full border border-[#E9E2DA] bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#2F3437] backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c4471f]/40 hover:bg-white hover:text-[#b83d18] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c4471f]/40"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#fff2ea] text-[#b83d18] transition-colors duration-200 group-hover:bg-[#e85a2d] group-hover:text-white">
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
            <div className="h-72 w-72 rounded-full bg-gradient-to-br from-[#F6C8B4]/65 via-[#F7E2D5]/40 to-transparent blur-3xl sm:h-[28rem] sm:w-[28rem]" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute h-72 w-72 rotate-6 rounded-[2.5rem] border border-white/80 bg-white/35 backdrop-blur-xl sm:h-[26rem] sm:w-[26rem] sm:rounded-[3rem]"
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

      <div className="relative mx-auto hidden max-w-[1200px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 pb-7 text-xs font-medium text-[#6f6a64] sm:flex sm:px-8 lg:justify-start lg:px-10">
        {[t('hero.trust1'), t('hero.trust2'), t('hero.trust3')].map((item) => (
          <span key={item} className="inline-flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#e85a2d]/10 text-[#b83d18]">
              <Check className="h-2.5 w-2.5" weight="bold" />
            </span>
            {item}
          </span>
        ))}
        <Link
          to="/templates"
          className="group inline-flex items-center gap-1.5 font-semibold text-[#b83d18] transition-colors hover:text-[#8f2f10] lg:ms-auto"
        >
          {t('hero.browseCatalog')}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Link>
      </div>
    </section>
  )
}

export default HeroSection
