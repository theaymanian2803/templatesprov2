import { USD_TO_MAD } from './pricing'

const env = import.meta.env as unknown as Record<string, string | undefined>

/** Display currency for prices. PayPal settlement is USD today; override via VITE_CURRENCY. */
export const CURRENCY = env.VITE_CURRENCY || 'USD'

const madRate = Number(env.VITE_USD_TO_MAD)
const MAD_RATE = Number.isFinite(madRate) && madRate > 0 ? madRate : USD_TO_MAD

/** Arabic visitors see prices in Moroccan dirham (MAD). */
export const isMoroccanArabic = (locale?: string): boolean =>
  !!locale && locale.toLowerCase().startsWith('ar')

export const displayCurrency = (locale?: string): string =>
  isMoroccanArabic(locale) ? 'MAD' : CURRENCY

/** Convert a USD base price into the display currency (rounded to whole dirhams for MAD). */
export function convertPrice(amount: number | string, locale?: string): number {
  const value = Number(amount) || 0
  if (displayCurrency(locale) === 'MAD') return Math.round(value * MAD_RATE)
  return value
}

const intlLocale = (locale?: string): string | undefined => {
  if (!locale) return undefined
  if (locale.toLowerCase().startsWith('ar')) return 'ar-MA'
  if (locale === 'fr') return 'fr-FR'
  if (locale === 'en') return 'en-US'
  return locale
}

/**
 * Format a USD base price for display using Intl. Strips decimals for whole
 * amounts (e.g. $59) and keeps two for fractional ones (e.g. $59.50).
 * Pass `locale` (e.g. i18n.language) to show the price in that language's
 * currency — Arabic renders in MAD.
 */
export function formatPrice(
  amount: number | string,
  opts?: { currency?: string; locale?: string },
): string {
  const value = Number(amount) || 0
  const locale = opts?.locale
  const currency = opts?.currency ?? displayCurrency(locale)
  const displayValue = currency === 'MAD' ? Math.round(value * MAD_RATE) : value
  try {
    return new Intl.NumberFormat(intlLocale(locale), {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: currency === 'MAD' || Number.isInteger(displayValue) ? 0 : 2,
    }).format(displayValue)
  } catch {
    return `$${displayValue}`
  }
}
