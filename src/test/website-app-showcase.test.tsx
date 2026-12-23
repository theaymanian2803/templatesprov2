import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import '@/i18n'

vi.mock('@/lib/router', () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}))

import WebsiteAppShowcase from '@/components/WebsiteAppShowcase'

describe('WebsiteAppShowcase', () => {
  it('shows a static AVIF/WebP snapshot instead of a live iframe', () => {
    const { container } = render(<WebsiteAppShowcase />)

    expect(container.querySelector('iframe')).toBeNull()

    const img = screen.getByRole('img', { name: 'Site web' })
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
    expect(img).toHaveAttribute('width', '1440')
    expect(img).toHaveAttribute('height', '900')
    expect(img.getAttribute('src')).toMatch(/\/snapshots\/showcase-[a-f0-9]+-1440\.webp$/)
    expect(img.getAttribute('srcset')).toMatch(
      /\/snapshots\/showcase-[a-f0-9]+-720\.webp 720w, https:\/\/[^ ]+\/snapshots\/showcase-[a-f0-9]+-1440\.webp 1440w$/,
    )

    const avif = container.querySelector('source[type="image/avif"]')
    const webp = container.querySelector('source[type="image/webp"]')
    expect(avif?.getAttribute('srcset')).toMatch(
      /\/snapshots\/showcase-[a-f0-9]+-720\.avif 720w, https:\/\/[^ ]+\/snapshots\/showcase-[a-f0-9]+-1440\.avif 1440w$/,
    )
    expect(webp?.getAttribute('srcset')).toMatch(
      /\/snapshots\/showcase-[a-f0-9]+-720\.webp 720w, https:\/\/[^ ]+\/snapshots\/showcase-[a-f0-9]+-1440\.webp 1440w$/,
    )
  })
})
