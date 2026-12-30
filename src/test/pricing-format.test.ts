import { describe, expect, it } from 'vitest'
import { ALL_ACCESS_PRICE, USD_TO_MAD } from '@/lib/pricing'
import { convertPrice, formatPrice } from '@/lib/format'
import { createI18n } from '@/i18n'

describe('pricing and Arabic currency display', () => {
  it('prices the All-Access Pass at 699 USD', () => {
    expect(ALL_ACCESS_PRICE).toBe(699)
  })

  it('formats English prices in USD', () => {
    expect(formatPrice(ALL_ACCESS_PRICE, { locale: 'en' })).toBe('$699')
  })

  it('converts prices to Moroccan dirham for Arabic', () => {
    expect(convertPrice(ALL_ACCESS_PRICE, 'ar')).toBe(Math.round(699 * USD_TO_MAD))
    const formatted = formatPrice(ALL_ACCESS_PRICE, { locale: 'ar' })
    expect(formatted).toContain('7')
    expect(formatted).toContain('د.م')
    expect(formatted).not.toContain('$')
  })

  it('keeps non-Arabic locales in USD', () => {
    expect(formatPrice(699, { locale: 'fr' })).toContain('699')
    expect(formatPrice(699, { locale: 'fr' })).not.toContain('د.م')
  })

  it('interpolates the pass price into the localized license text', () => {
    const arabicPrice = formatPrice(ALL_ACCESS_PRICE, { locale: 'ar' })
    const arSections = createI18n('ar').t('legal.license.sections', {
      returnObjects: true,
      price: arabicPrice,
    }) as { intro?: string }[]
    expect(arSections[2].intro).toContain(arabicPrice)
    expect(arSections[2].intro).not.toContain('{{price}}')

    const enSections = createI18n('en').t('legal.license.sections', {
      returnObjects: true,
      price: formatPrice(ALL_ACCESS_PRICE, { locale: 'en' }),
    }) as { intro?: string }[]
    expect(enSections[2].intro).toContain('$699')
  })
})
