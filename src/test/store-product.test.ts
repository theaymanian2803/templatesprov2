import { describe, expect, it, vi } from 'vitest'

vi.mock('@/server/db/client', () => ({ db: {} }))
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    const handler = (fn: unknown) => fn
    return { validator: () => ({ handler }), handler }
  },
}))

import { findTemplateIdByProduct } from '@/server/functions/templates'

describe('findTemplateIdByProduct', () => {
  it('returns the injected template id for an exact product', async () => {
    const find = vi.fn().mockResolvedValue('template-1')

    await expect(findTemplateIdByProduct('tracksuitsites', { find })).resolves.toBe('template-1')
    expect(find).toHaveBeenCalledWith('tracksuitsites')
  })

  it('trims and lowercases the product before lookup', async () => {
    const find = vi.fn().mockResolvedValue('template-1')

    await findTemplateIdByProduct('  TrackSuitSites  ', { find })

    expect(find).toHaveBeenCalledWith('tracksuitsites')
  })

  it('returns null when the injected finder misses', async () => {
    const find = vi.fn().mockResolvedValue(null)

    await expect(findTemplateIdByProduct('missing-product', { find })).resolves.toBeNull()
  })
})
