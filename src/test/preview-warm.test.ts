import { describe, expect, it } from 'vitest'
import { shouldAutoWarmPreview } from '@/lib/previewWarm'

describe('shouldAutoWarmPreview', () => {
  it('allows warming on a normal connection', () => {
    expect(shouldAutoWarmPreview({ connection: { effectiveType: '4g' }, reducedData: false })).toBe(true)
  })

  it('skips warming when the visitor enabled save-data', () => {
    expect(shouldAutoWarmPreview({ connection: { saveData: true }, reducedData: false })).toBe(false)
  })

  it('skips warming on 2G and slow-2G connections', () => {
    expect(shouldAutoWarmPreview({ connection: { effectiveType: '2g' }, reducedData: false })).toBe(false)
    expect(shouldAutoWarmPreview({ connection: { effectiveType: 'slow-2g' }, reducedData: false })).toBe(false)
    expect(shouldAutoWarmPreview({ connection: { effectiveType: '3g' }, reducedData: false })).toBe(true)
  })

  it('skips warming when the browser prefers reduced data', () => {
    expect(shouldAutoWarmPreview({ connection: { effectiveType: '4g' }, reducedData: true })).toBe(false)
  })
})
