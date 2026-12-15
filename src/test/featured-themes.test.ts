import { describe, expect, it } from 'vitest'
import { SAAS_SECTION_LIMIT, selectSaasTemplates } from '@/lib/saasTemplates'

describe('selectSaasTemplates', () => {
  it('matches SaaS categories case-insensitively, including legacy sass spelling', () => {
    const rows = [
      { id: 'a', category: 'SaaS' },
      { id: 'b', category: 'saas' },
      { id: 'c', category: 'sass' },
      { id: 'd', category: 'E-Commerce' },
    ]

    expect(selectSaasTemplates(rows).map((t) => t.id)).toEqual(['a', 'b', 'c'])
  })

  it('limits the result to 8 themes', () => {
    const rows = Array.from({ length: 12 }, (_, i) => ({ id: String(i), category: 'SaaS' }))

    expect(SAAS_SECTION_LIMIT).toBe(8)
    expect(selectSaasTemplates(rows)).toHaveLength(8)
  })
})
