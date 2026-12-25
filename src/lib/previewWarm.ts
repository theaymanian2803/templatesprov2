export interface NetworkConnectionHints {
  saveData?: boolean
  effectiveType?: string
}

/**
 * Whether it is responsible to warm the live demo iframe after the static
 * capture is already on screen. Respects save-data and slow 2G connections, and
 * returns true elsewhere so normal visitors get an instant fullscreen preview.
 */
export const shouldAutoWarmPreview = (options?: {
  connection?: NetworkConnectionHints | null
  reducedData?: boolean
}) => {
  const connection =
    options?.connection ??
    (typeof navigator !== 'undefined'
      ? (navigator as Navigator & { connection?: NetworkConnectionHints }).connection
      : undefined)

  if (connection?.saveData) return false
  if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return false

  const reducedData =
    options?.reducedData ??
    (typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-data: reduce)').matches)

  return !reducedData
}
