import { describe, expect, it } from 'vitest'
import { selectRealEstateTemplates } from '@/lib/realEstateTemplates'

describe('selectRealEstateTemplates', () => {
  it('matches common real estate category spellings', () => {
    const rows = [
      { id: 'a', category: 'Real Estate' },
      { id: 'b', category: 'real-estate' },
      { id: 'c', category: 'RealEstate' },
      { id: 'd', category: 'SaaS' },
    ]

    expect(selectRealEstateTemplates(rows).map((t) => t.id)).toEqual(['a', 'b', 'c'])
  })

  it('returns every matching template', () => {
    const rows = Array.from({ length: 12 }, (_, i) => ({ id: String(i), category: 'Real Estate' }))

    expect(selectRealEstateTemplates(rows)).toHaveLength(12)
  })
})
