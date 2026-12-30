import { useState, type ComponentType, type CSSProperties } from 'react'
import {
  ArrowRight,
  Building2,
  Check,
  Crown,
  Download,
  ExternalLink,
  Layers,
  LayoutDashboard,
  Maximize2,
  Package,
  Palette,
  Rocket,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Star,
} from '@/components/ui/icons'
import { Link, useNavigate } from '@/lib/router'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { useCart } from '@/contexts/CartContext'
import FreeGiftBadge from '@/components/FreeGiftBadge'
import { Skeleton } from '@/components/ui/skeleton'
import { motion } from 'framer-motion'
import { formatPrice } from '@/lib/format'
import {
  formatSales,
  getDisplayRating,
  getDisplayReviewCount,
  getDisplaySales,
} from '@/lib/seeded'

export type Template = {
  id: string
  title: string
  price: number | string
  image_url?: string | null
  demo_url?: string | null
  category?: string | null
  subcategory?: string | null
  rating?: number | null
  review_count?: number | null
  sales?: number | null
  featured?: boolean | null
  features?: string[] | null
}

type CardIcon = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>

const getCategoryIcon = (category?: string | null): CardIcon => {
  const c = (category || '').toLowerCase()
  if (c.includes('commerce') || c.includes('shop') || c.includes('store')) return ShoppingBag
  if (c.includes('real')) return Building2
  if (c.includes('portfolio') || c.includes('design') || c.includes('ui')) return Palette
  if (c.includes('landing') || c.includes('marketing')) return Rocket
  if (c.includes('mobile') || c.includes('app')) return Smartphone
  if (c.includes('saas') || c.includes('admin') || c.includes('dashboard') || c.includes('wordpress') || c.includes('cms')) return Layers
  if (c.includes('blog')) return LayoutDashboard
  return Package
}

const splitTitle = (title: string) => {
  const parts = title.split(/\s+[—–-]\s+/)
  if (parts.length > 1 && parts[0].trim()) {
    return { name: parts[0].trim(), subtitle: parts.slice(1).join(' — ').trim() }
  }
  return { name: title.trim(), subtitle: '' }
}

const ThemeCard = ({ template, index = 0 }: { template: Template; index?: number }) => {
  const [imgOk, setImgOk] = useState(true)
  const { addToCart, isInCart } = useCart()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()

  const handleReadMore = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(`/template/${template.id}`)
  }

  const handleExpand = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (template.demo_url) {
      window.open(template.demo_url, '_blank', 'noopener,noreferrer')
      return
    }
    navigate(`/template/${template.id}`)
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isInCart(template.id)) {
      toast.info(t('themeCard.alreadyInCart'), { description: template.title })
      return
    }
    addToCart({
      id: template.id,
      title: template.title,
      image: template.image_url || '',
      price: Number(template.price),
      license: 'regular',
    })
    toast.success(t('themeCard.addedToCart'), { description: template.title })
  }

  const rating = getDisplayRating(template.id, template.rating)
  const reviewCount = getDisplayReviewCount(template.id, template.review_count)
  const displaySales = getDisplaySales(template.id, template.sales)
  const isFree = Number(template.price) <= 0
  const inCart = isInCart(template.id)
  const CategoryIcon = getCategoryIcon(template.category)
  const { name, subtitle } = splitTitle(template.title)
  const subtitleText = subtitle || template.subcategory || template.category || t('nav.allTemplates')
  const categoryLabel = template.category?.trim() || t('nav.allTemplates')
  const showBestseller = !isFree && (Boolean(template.featured) || displaySales >= 22)

  return (
    <motion.div
      initial={false}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="group relative h-full"
    >
      {/* Small plants tucked behind each card corner */}
      <CardSprig
        className="pointer-events-none absolute -right-3 -top-5 z-0 w-16 opacity-95 sm:-right-5 sm:-top-6 sm:w-20"
        style={{ transform: `rotate(${((index % 3) - 1) * 5}deg)` }}
      />
      <div className="theme-card relative z-10 flex h-full flex-col rounded-[24px] p-2 sm:rounded-[28px] sm:p-2.5">
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-[#EEF3E4] ring-1 ring-inset ring-black/[0.06] sm:rounded-[20px]">
        <Link
          to={`/template/${template.id}`}
          aria-label={t('card.view', { title: template.title })}
          className="absolute inset-0 z-0 block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7FA600]"
        >
          {template.image_url && imgOk ? (
            <img
              src={template.image_url}
              alt={template.title}
              loading="lazy"
              decoding="async"
              width={1200}
              height={750}
              onError={() => setImgOk(false)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.045]"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E4FF9E] via-[#F3F6EC] to-[#D1FE17]/40"
            >
              <Package className="h-10 w-10 text-[#7FA600]/60" />
            </span>
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/15"
          />
        </Link>

        {/* Top-left badge */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex items-center gap-1.5 sm:left-3.5 sm:top-3.5">
          {isFree ? (
            <FreeGiftBadge className="origin-top-left scale-90 sm:scale-100" />
          ) : showBestseller ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6F58F] bg-gradient-to-b from-[#E7FF82] to-[#D1FE17] px-2.5 py-1 text-[10px] font-bold leading-none text-[#0f140b] shadow-[0_4px_12px_-4px_rgba(209,254,23,0.85),inset_0_1px_0_rgba(255,255,255,0.65)] sm:px-3 sm:py-1.5 sm:text-[11px]">
              <Crown className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
              {t('themeCard.bestseller')}
            </span>
          ) : null}
        </div>

        {/* Top-right expand / live preview */}
        <button
          type="button"
          onClick={handleExpand}
          aria-label={t('card.view', { title: template.title })}
          className="absolute right-2.5 top-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-[11px] border border-white/25 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D1FE17] sm:right-3.5 sm:top-3.5 sm:h-9 sm:w-9 sm:rounded-xl"
        >
          <Maximize2 className="h-4 w-4" weight="bold" aria-hidden="true" />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-2.5 pb-3 pt-3.5 sm:px-4 sm:pb-4 sm:pt-4">
        {/* Title + subtitle + plain typographic price */}
        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-2.5">
            <Link
              to={`/template/${template.id}`}
              className="min-w-0 flex-1 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60"
            >
              <h3 className="line-clamp-2 font-slab text-[15.5px] font-bold leading-[1.15] tracking-[-0.02em] text-[#10140C] sm:text-[19px]">
                {name}
              </h3>
            </Link>
            <span
              className={`shrink-0 whitespace-nowrap font-slab font-bold leading-none tracking-tight text-[#10140C] ${
                isFree ? 'text-[14px] sm:text-[17px]' : 'text-[17px] sm:text-[21px]'
              }`}
            >
              {isFree ? t('card.free') : formatPrice(template.price, { locale: i18n.language })}
            </span>
          </div>
          <p className="mt-1.5 truncate text-[11px] font-medium text-[#626A5B] sm:mt-2 sm:text-[13px]">
            {subtitleText}
          </p>
        </div>

        {/* Rating + sales */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 sm:mt-3 sm:gap-x-2.5">
          <div className="flex items-center gap-0.5" aria-label={`${rating} / 5`}>
            {Array.from({ length: 5 }).map((_, s) => (
              <Star
                key={s}
                weight="fill"
                aria-hidden="true"
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                  s < Math.round(rating) ? 'text-[#F4B400]' : 'text-[#DDE5D0]'
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] font-medium text-[#626A5B] sm:text-[12px]">
            {t('reviews.count', { count: reviewCount })}
          </span>
          <span className="hidden h-3.5 w-px bg-[#DCE5CE] sm:block" aria-hidden="true" />
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#5F6657] sm:text-[12px]">
            <Download className="h-3.5 w-3.5 text-[#7A8B5A]" aria-hidden="true" />
            {t('card.sales', { count: formatSales(displaySales) })}
          </span>
        </div>

        {/* Feature chips */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1 sm:mt-3 sm:gap-1.5">
          <span className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-[#E4ECDA] bg-[#F5F9EC] px-1 py-1 text-[8.5px] font-semibold leading-none text-[#3D4A30] sm:gap-1 sm:px-1.5 sm:text-[9.5px]">
            <CategoryIcon className="h-2.5 w-2.5 shrink-0 text-[#7A8F4E] sm:h-3 sm:w-3" aria-hidden="true" />
            <span className="truncate">{categoryLabel}</span>
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-full border border-[#E4ECDA] bg-[#F5F9EC] px-1 py-1 text-[8.5px] font-semibold leading-none text-[#3D4A30] sm:gap-1 sm:px-1.5 sm:text-[9.5px]">
            <Layers className="h-2.5 w-2.5 shrink-0 text-[#7A8F4E] sm:h-3 sm:w-3" aria-hidden="true" />
            {t('themeCard.adminPanel')}
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-full border border-[#E4ECDA] bg-[#F5F9EC] px-1 py-1 text-[8.5px] font-semibold leading-none text-[#3D4A30] sm:gap-1 sm:px-1.5 sm:text-[9.5px]">
            <Smartphone className="h-2.5 w-2.5 shrink-0 text-[#7A8F4E] sm:h-3 sm:w-3" aria-hidden="true" />
            {t('unique.responsive')}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-auto flex items-center gap-1.5 pt-4 sm:gap-2.5 sm:pt-5">
          <button
            type="button"
            onClick={handleReadMore}
            className="theme-card-cta inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-0.5 rounded-[14px] px-1 text-[10px] font-bold tracking-[-0.01em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/70 focus-visible:ring-offset-2 sm:h-[52px] sm:gap-2 sm:rounded-[18px] sm:px-4 sm:text-[15px]"
          >
            <ExternalLink className="relative z-10 hidden h-4 w-4 shrink-0 sm:block" weight="bold" aria-hidden="true" />
            <span className="relative z-10 truncate">{t('themeCard.readMore')}</span>
            <ArrowRight className="relative z-10 h-2.5 w-2.5 shrink-0 rtl:rotate-180 sm:h-4 sm:w-4" weight="bold" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={inCart ? t('themeCard.inCart') : t('themeCard.addToCart')}
            aria-pressed={inCart}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/70 focus-visible:ring-offset-2 sm:h-[52px] sm:w-[52px] sm:rounded-[18px] ${
              inCart
                ? 'border-[#A9D400] bg-gradient-to-b from-[#E7FF7E] to-[#D1FE17] text-[#0f140b] shadow-[0_8px_16px_-10px_rgba(100,140,0,0.7),inset_0_1px_0_rgba(255,255,255,0.7)]'
                : 'border-[#DCE6CC] bg-gradient-to-b from-white to-[#F5F8EE] text-[#262D20] shadow-[0_6px_12px_-10px_rgba(30,42,20,0.5),inset_0_1px_0_rgba(255,255,255,0.9)] hover:border-[#A0C213] hover:bg-[#F3FFD3] hover:text-[#2F4A0D]'
            }`}
          >
            {inCart ? (
              <Check className="h-[18px] w-[18px] sm:h-5 sm:w-5" weight="bold" aria-hidden="true" />
            ) : (
              <ShoppingCart className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      </div>
    </motion.div>
  )
}

/** Small leafy sprig that peeks out from behind a card's top-right corner. */
const CardSprig = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <span aria-hidden="true" className={className} style={style}>
    <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-auto w-full overflow-visible">
      <path d="M20 90 C34 68 52 44 86 16" stroke="#88AA5C" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M78 22 C64 20 50 28 44 42 C60 42 72 36 78 22 Z" fill="#8FC548" />
      <path d="M66 34 C72 20 84 12 94 12 C92 26 82 34 66 34 Z" fill="#D1FE17" />
      <path d="M54 56 C40 48 34 34 36 20 C50 28 58 42 54 56 Z" fill="#6FAE3A" />
      <path d="M56 46 C70 44 82 48 92 58 C78 60 64 56 56 46 Z" fill="#B8E444" />
      <path d="M44 62 C40 74 32 82 20 88 C20 76 28 66 44 62 Z" fill="#9ACB4C" />
      <circle cx="86" cy="20" r="3" fill="#D1FE17" />
    </svg>
  </span>
)

export const ThemeCardSkeleton = () => (
  <div className="theme-card flex h-full flex-col rounded-[24px] p-2 sm:rounded-[28px] sm:p-2.5">
    <Skeleton className="aspect-[16/10] w-full rounded-[18px] bg-[#EEF3E4] sm:rounded-[20px]" />
    <div className="flex flex-1 flex-col px-2.5 pb-3 pt-3.5 sm:px-4 sm:pb-4 sm:pt-4">
      <div className="flex items-baseline justify-between gap-2.5">
        <Skeleton className="h-4 w-1/2 bg-[#EEF3E4] sm:h-5" />
        <Skeleton className="h-4 w-10 shrink-0 rounded bg-[#EEF3E4] sm:h-5 sm:w-12" />
      </div>
      <Skeleton className="mt-2 h-3 w-2/3 bg-[#EEF3E4]" />
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-3 w-24 bg-[#EEF3E4]" />
        <Skeleton className="h-3 w-20 bg-[#EEF3E4]" />
      </div>
      <div className="mt-3 flex gap-1.5 sm:gap-2">
        <Skeleton className="h-5 w-20 rounded-full bg-[#EEF3E4]" />
        <Skeleton className="h-5 w-20 rounded-full bg-[#EEF3E4]" />
        <Skeleton className="hidden h-5 w-20 rounded-full bg-[#EEF3E4] sm:block" />
      </div>
      <div className="mt-auto flex gap-2 pt-4 sm:pt-5">
        <Skeleton className="h-11 flex-1 rounded-[16px] bg-[#EEF3E4] sm:h-[52px] sm:rounded-[18px]" />
        <Skeleton className="h-11 w-11 rounded-[16px] bg-[#EEF3E4] sm:h-[52px] sm:w-[52px] sm:rounded-[18px]" />
      </div>
    </div>
  </div>
)

export default ThemeCard
