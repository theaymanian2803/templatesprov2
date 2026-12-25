import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import '@/i18n'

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

vi.mock('@/lib/router', () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode; className?: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}))

import CategoriesSection from './CategoriesSection'

const colorFromClass = (className: string, prefix: 'bg' | 'text') => {
  const match = className.match(new RegExp(`(?:^|\\s)${prefix}-\\[#([0-9a-fA-F]{6})\\]`))
  if (!match) throw new Error(`Missing ${prefix} color in class list: ${className}`)
  return `#${match[1]}`
}

const relativeLuminance = (hex: string) => {
  const channels = [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255)
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

const contrastRatio = (foreground: string, background: string) => {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (a, b) => b - a,
  )
  return (lighter + 0.05) / (darker + 0.05)
}

describe('CategoriesSection', () => {
  it('shows the translated category introduction and subtitle', () => {
    render(<CategoriesSection />)

    expect(screen.getByText('Parcourir par catégorie')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Des catégories, pensées avec intention.',
    )
    expect(
      screen.getByText(
        'Des solutions et ressources sélectionnées pour créer, lancer et développer vos projets digitaux.',
      ),
    ).toBeInTheDocument()
  })

  it('starts the emphasized headline phrase on a new desktop line', () => {
    render(<CategoriesSection />)

    const headingBreak = screen.getByRole('heading', { level: 2 }).querySelector('br')

    expect(headingBreak?.nextElementSibling).toHaveTextContent('pensées')
  })

  it('renders all six categories with filtered-list links', () => {
    render(<CategoriesSection />)

    const categories = [
      ['SaaS', '/templates?category=SaaS'],
      ['Portfolio', '/templates?category=Portfolio'],
      ['Business', '/templates?category=Business'],
      ['Agency', '/templates?category=Agency'],
      ['E-Commerce', '/templates?category=E-Commerce'],
      ['Blogging', '/templates?category=Blogging'],
    ] as const

    for (const [name, href] of categories) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  it('preserves newest, bestseller, and view-all destinations', () => {
    render(<CategoriesSection />)

    expect(screen.getAllByRole('link', { name: 'Plus récents' })).toHaveLength(6)
    expect(screen.getAllByRole('link', { name: 'Meilleures ventes' })).toHaveLength(6)
    expect(screen.getByRole('link', { name: 'Voir toutes les catégories' })).toHaveAttribute(
      'href',
      '/templates',
    )
  })

  it('marks local hero and category artwork as decorative', () => {
    const { container } = render(<CategoriesSection />)
    const images = Array.from(container.querySelectorAll('img'))

    expect(images.map((image) => image.getAttribute('src'))).toEqual([
      '/category-art/hero-laptop-plant.webp',
      '/category-art/saas-cloud.webp',
      '/category-art/portfolio-sites.webp',
      '/category-art/business-growth.webp',
      '/category-art/agency-team.webp',
      '/category-art/ecommerce-bag.webp',
      '/category-art/blogging-layout.webp',
    ])
    expect(images.every((image) => image.getAttribute('alt') === '')).toBe(true)
    expect(images.every((image) => image.getAttribute('aria-hidden') === 'true')).toBe(true)
  })

  it('moves decorative category art to the opposite side in RTL layouts', () => {
    const { container } = render(
      <div dir="rtl">
        <CategoriesSection />
      </div>,
    )
    const categoryArt = container.querySelector('img[src="/category-art/saas-cloud.webp"]')

    expect(categoryArt).toHaveClass('rtl:left-0', 'rtl:right-auto', 'rtl:object-left-bottom')
  })

  it('uses lime-tinted cream surfaces that blend with the cropped artwork', () => {
    const { container } = render(<CategoriesSection />)

    expect(container.querySelector('#catalog')).toHaveClass('bg-[#F6F9EC]')
    expect(container.querySelector('article')).toHaveClass('bg-[#FDFEF9]')
  })

  it('reserves mobile bottom space so the CTA clears fixed assistant controls', () => {
    const { container } = render(<CategoriesSection />)

    expect(container.querySelector('#catalog')).toHaveClass('pb-40', 'sm:pb-24')
  })

  it('keeps small category navigation links at AA text contrast', () => {
    render(<CategoriesSection />)

    const categoryLinks = screen.getAllByRole('link', { name: /Plus récents|Meilleures ventes/ })
    for (const link of categoryLinks) {
      const card = link.closest('article')
      if (!card) throw new Error('Category filter link must belong to a category card')

      const foreground = colorFromClass(link.className, 'text')
      const background = colorFromClass(card.className, 'bg')
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5)
    }
  })
})
