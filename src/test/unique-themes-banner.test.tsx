import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import '@/i18n'

vi.mock('@/lib/router', () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => vi.fn(),
}))

const { bannerState } = vi.hoisted(() => ({ bannerState: { templates: [] as unknown[] } }))
vi.mock('@/hooks/useTemplates', () => ({
  useTemplates: () => ({ data: bannerState.templates, isLoading: false }),
}))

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

const template = (i: number) => ({
  id: `t-${i}`,
  title: `Template ${i}`,
  category: 'SaaS',
  price: 49,
  image_url: `/t-${i}.webp`,
})

describe('UniqueThemesBanner', () => {
  it('renders the redesigned section with badge, copy, CTA, and four highlight features', () => {
    bannerState.templates = Array.from({ length: 6 }, (_, i) => template(i + 1))
    render(<UniqueThemesBanner />)

    expect(screen.getByText('Variété artisanale')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Un thème pour chaque budget et chaque projet.',
    )
    expect(screen.getByRole('link', { name: /Voir tous les thèmes/ })).toHaveAttribute(
      'href',
      '/templates',
    )

    for (const label of ['Modernes', 'Responsive', 'Personnalisables', 'Fiables']) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }

    expect(screen.getAllByRole('img')).toHaveLength(6)
  })
})
