import { describe, expect, it } from 'vitest'
import { isTemplateSnapshot } from '@/lib/snapshot'

const valid = {
  avif: { w720: 'https://cdn/a-720.avif', w1440: 'https://cdn/a-1440.avif' },
  webp: { w720: 'https://cdn/a-720.webp', w1440: 'https://cdn/a-1440.webp' },
  width: 1440,
  height: 900,
}

describe('isTemplateSnapshot', () => {
  it('accepts a complete snapshot record', () => {
    expect(isTemplateSnapshot(valid)).toBe(true)
  })

  it('rejects null, primitives, and partial records', () => {
    expect(isTemplateSnapshot(null)).toBe(false)
    expect(isTemplateSnapshot('snapshot')).toBe(false)
    expect(isTemplateSnapshot({ ...valid, avif: { w720: 'only-one' } })).toBe(false)
    expect(isTemplateSnapshot({ ...valid, webp: { w720: '', w1440: valid.webp.w1440 } })).toBe(false)
    expect(isTemplateSnapshot({ ...valid, width: 0 })).toBe(false)
  })
})
