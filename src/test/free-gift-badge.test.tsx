import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import '@/i18n'
import { CartProvider } from '@/contexts/CartContext'

vi.mock('@/lib/router', () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => vi.fn(),
}))

vi.mock('@/contexts/FavoritesContext', () => ({
  useFavorites: () => ({
    favorites: [],
    loading: false,
    toggleFavorite: vi.fn(),
    isFavorite: () => false,
  }),
}))

const { bannerState } = vi.hoisted(() => ({ bannerState: { templates: [] as unknown[] } }))
vi.mock('@/hooks/useTemplates', () => ({
  useTemplates: () => ({ data: bannerState.templates, isLoading: false }),
}))

import ThemeCard from '@/components/ThemeCard'
import TemplateCard from '@/components/TemplateCard'
import ShopProductCard from '@/components/shop/ShopProductCard'
import UniqueThemesBanner from '@/components/UniqueThemesBanner'

class ImmediateIntersectionObserver {
  constructor(private readonly callback: IntersectionObserverCallback) {}
  observe = (target: Element) =>
    this.callback(
      [{ target, isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    )
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return []
  }
}

beforeAll(() => vi.stubGlobal('IntersectionObserver', ImmediateIntersectionObserver))
afterAll(() => vi.unstubAllGlobals())

const paidTemplate = {
  id: 'paid-1',
  title: 'Paid Template',
  description: 'desc',
  category: 'SaaS',
  price: 49,
  extended_price: 149,
  image_url: '/paid.jpg',
  rating: 0,
  sales: 0,
  featured: false,
  features: [],
  demo_url: null,
  youtube_id: null,
  created_at: new Date(),
  updated_at: new Date(),
  download_count: 0,
}

const freeTemplate = { ...paidTemplate, id: 'free-1', title: 'Free Template', price: 0 }

const wrap = (ui: ReactNode) => render(<CartProvider>{ui}</CartProvider>)

beforeEach(() => {
  bannerState.templates = []
})

describe('FreeGiftBadge on template thumbnails', () => {
  it('shows a gift badge with "Free" text on a free ThemeCard only', () => {
    const { rerender } = wrap(<ThemeCard template={freeTemplate} />)
    const badge = screen.getByTestId('free-gift-badge')
    expect(badge).toHaveTextContent('Gratuit')
    expect(badge.querySelector('svg')).toBeInTheDocument()

    rerender(
      <CartProvider>
        <ThemeCard template={paidTemplate} />
      </CartProvider>,
    )
    expect(screen.queryByTestId('free-gift-badge')).not.toBeInTheDocument()
  })

  it('shows the gift badge on a free TemplateCard only', () => {
    const { rerender } = wrap(
      <TemplateCard
        id={freeTemplate.id}
        image={freeTemplate.image_url}
        title={freeTemplate.title}
        category={freeTemplate.category}
        price={freeTemplate.price}
      />,
    )
    const badge = screen.getByTestId('free-gift-badge')
    expect(badge).toHaveTextContent('Gratuit')
    expect(badge.querySelector('svg')).toBeInTheDocument()

    rerender(
      <CartProvider>
        <TemplateCard
          id={paidTemplate.id}
          image={paidTemplate.image_url}
          title={paidTemplate.title}
          category={paidTemplate.category}
          price={paidTemplate.price}
        />
      </CartProvider>,
    )
    expect(screen.queryByTestId('free-gift-badge')).not.toBeInTheDocument()
  })

  it('shows the gift badge on free ShopProductCard thumbnails in grid and list views', () => {
    const { rerender } = wrap(<ShopProductCard template={freeTemplate} cardView />)
    expect(screen.getByTestId('free-gift-badge')).toHaveTextContent('Gratuit')

    rerender(
      <CartProvider>
        <ShopProductCard template={freeTemplate} />
      </CartProvider>,
    )
    expect(screen.getByTestId('free-gift-badge')).toHaveTextContent('Gratuit')

    rerender(
      <CartProvider>
        <ShopProductCard template={paidTemplate} />
      </CartProvider>,
    )
    expect(screen.queryByTestId('free-gift-badge')).not.toBeInTheDocument()
  })

  it('shows the gift badge on free thumbnails in UniqueThemesBanner', () => {
    bannerState.templates = [freeTemplate, paidTemplate]
    wrap(<UniqueThemesBanner />)

    const badges = screen.getAllByTestId('free-gift-badge')
    expect(badges).toHaveLength(1)
    expect(badges[0]).toHaveTextContent('Gratuit')
  })
})
