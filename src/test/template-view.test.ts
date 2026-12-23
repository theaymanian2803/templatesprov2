import { describe, expect, it } from 'vitest'
import { pickTemplate } from '@/lib/templateView'

type Row = { id: string; title: string }

describe('pickTemplate', () => {
  it('uses the loader template until fresh query data arrives', () => {
    const loader = { id: 'a', title: 'From loader' }
    expect(pickTemplate(undefined, loader)).toEqual(loader)
  })

  it('prefers fresh query data, including a null (deleted) result, over loader data', () => {
    const loader = { id: 'a', title: 'Stale loader' }
    const fresh = { id: 'a', title: 'Fresh query' }
    expect(pickTemplate<Row>(fresh, loader)).toEqual(fresh)
    expect(pickTemplate<Row>(null, loader)).toBeNull()
  })

  it('returns null when neither source has a template', () => {
    expect(pickTemplate<Row>(undefined, null)).toBeNull()
    expect(pickTemplate<Row>(undefined, undefined)).toBeNull()
  })
})
