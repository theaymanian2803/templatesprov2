import { useCart } from '@/contexts/CartContext'
import { ArrowRight, Download, ShoppingCart, Star } from '@/components/ui/icons'
import { toast } from 'sonner'
import { Link, useNavigate } from '@/lib/router'
import { useTranslation } from 'react-i18next'
import {
  getDisplayReviewCount,
  getDisplaySales,
  getDisplayRating,
} from '@/lib/seeded'
import { formatPrice } from '@/lib/format'

interface TemplateCardProps {
  id: string
  image: string
  title: string
  category: string
  price: number
  rating?: number
  sales?: number
  reviewCount?: number
  featured?: boolean
  youtubeId?: string | null
  authorName?: string
  authorAvatar?: string
  downloadCount?: number
}

const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

const authorPool = ['Nimbus Studio', 'Pixel Forge', 'Lumen Labs', 'Cobalt Co.', 'Atlas Dev', 'North Peak']

const resolveAuthor = (id: string, fallbackTitle: string) => {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  const name = authorPool[hash % authorPool.length]
  return { name, avatarInitials: initials(name) || initials(fallbackTitle) || 'US' }
}

const TemplateCard = ({
  id,
  image,
  title,
  category,
  price,
  rating = 0,
  sales = 0,
  reviewCount,
  authorName,
  authorAvatar,
  downloadCount = 0,
}: TemplateCardProps) => {
  const { addToCart, isInCart } = useCart()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const isFree = Number(price) <= 0
  const displaySales = getDisplaySales(id, sales)
  const displayReviewCount = getDisplayReviewCount(id, reviewCount)
  const displayRating = getDisplayRating(id, rating)
  const author = authorName
    ? { name: authorName, avatarInitials: initials(authorName) || 'US' }
    : resolveAuthor(id, title)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isInCart(id)) {
      toast.info(t('card.alreadyInCart'), { description: title })
      return
    }
    addToCart({ id, title, image, price, license: 'regular' })
    toast.success(t('card.addedToCart'), { description: title })
  }

  const handleReadMore = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(`/template/${id}`)
  }

  return (
    <Link to={`/template/${id}`} className="group block h-full">
      <div className="flex flex-col h-full rounded-xl bg-card border border-border/70 overflow-hidden transition-all duration-300 group-hover:shadow-lg group-hover:border-primary/30 hover:-translate-y-1">
        {/* Thumbnail */}
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-muted/40">
          <img
            src={image || '/placeholder.svg'}
            alt={title}
            loading="lazy"
            decoding="async"
            width={1200}
            height={900}
            className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Category tag */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            {isFree && (
              <span className="px-2 py-1 rounded-md bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wide shadow-sm">
                {t('card.free', { defaultValue: 'Free' })}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-md bg-background/90 backdrop-blur-sm text-xs font-semibold text-foreground border border-border/50 shadow-sm">
              {category || 'Template'}
            </span>
            {displaySales > 100 && (
              <span className="px-2 py-1 rounded-md bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wide shadow-sm">
                {t('card.hot')}
              </span>
            )}
          </div>

          {/* Downloads */}
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-md bg-background/90 backdrop-blur-sm text-[11px] font-semibold text-foreground border border-border/50 shadow-sm">
            <Download className="w-3 h-3" />
            {downloadCount.toLocaleString()}
          </div>

          {/* Hover overlay: Read more + cart icon (desktop only — touch devices get the footer row below) */}
          <div className="absolute inset-0 bg-foreground/55 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:flex items-center justify-center gap-3 backdrop-blur-[2px]">
            <button
              onClick={handleReadMore}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-background text-foreground text-sm font-semibold shadow-md hover:bg-primary hover:text-primary-foreground active:scale-95 transition-all">
              <ArrowRight className="w-4 h-4" />
              {t('card.readMore')}
            </button>
            <button
              onClick={handleAddToCart}
              aria-label={isInCart(id) ? t('card.inCart') : t('card.addToCart')}
              className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 active:scale-95 transition-all">
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col p-4 flex-1">
          <h3 className="font-bold text-foreground text-base leading-snug line-clamp-1 group-hover:text-primary transition-colors">
            {title}
          </h3>

          {/* Author */}
          <div className="flex items-center gap-2 mt-2">
            {authorAvatar ? (
              <img
                src={authorAvatar}
                alt={author.name}
                loading="lazy"
                decoding="async"
                width={40}
                height={40}
                className="w-5 h-5 rounded-full object-cover"
              />
            ) : (
              <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-[10px] font-bold flex items-center justify-center">
                {author.avatarInitials}
              </span>
            )}
            <span className="text-xs font-medium text-muted-foreground">{author.name}</span>
          </div>

          {/* Rating + reviews + sales + price */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Star weight="fill" className="w-3.5 h-3.5 text-amber-400" />
                {displayRating.toFixed(1)}
              </span>
              <span className="text-border">·</span>
              <span className="flex items-center gap-0.5">
                ({displayReviewCount})
              </span>
              <span className="text-border">·</span>
              <span>{t('card.sales', { count: displaySales })}</span>
            </div>
            <div className={`font-extrabold text-lg tracking-tight ${isFree ? 'text-emerald-600' : 'text-foreground'}`}>
              {isFree ? t('card.free', { defaultValue: 'Free' }) : formatPrice(price)}
            </div>
          </div>

          {/* Mobile action row — always visible so actions are never hidden on touch */}
          <div className="flex sm:hidden items-center gap-2 mt-3">
            <button
              onClick={handleReadMore}
              className="inline-flex flex-1 items-center justify-center gap-2 h-10 rounded-lg border border-border/70 text-sm font-semibold text-foreground hover:bg-primary hover:text-primary-foreground active:scale-95 transition-all">
              <ArrowRight className="w-4 h-4" />
              {t('card.readMore')}
            </button>
            <button
              onClick={handleAddToCart}
              aria-label={isInCart(id) ? t('card.inCart') : t('card.addToCart')}
              className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center active:scale-95 transition-all">
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default TemplateCard
