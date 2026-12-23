export interface TemplateSnapshot {
  avif: { w720: string; w1440: string }
  webp: { w720: string; w1440: string }
  width: number
  height: number
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

const isVariantPair = (value: unknown): value is { w720: string; w1440: string } => {
  if (!value || typeof value !== 'object') return false
  const pair = value as Record<string, unknown>
  return isNonEmptyString(pair.w720) && isNonEmptyString(pair.w1440)
}

/** Runtime guard for the JSON `snapshot` column; safe to import on client and server. */
export function isTemplateSnapshot(value: unknown): value is TemplateSnapshot {
  if (!value || typeof value !== 'object') return false
  const snapshot = value as Record<string, unknown>
  return (
    isVariantPair(snapshot.avif) &&
    isVariantPair(snapshot.webp) &&
    typeof snapshot.width === 'number' &&
    snapshot.width > 0 &&
    typeof snapshot.height === 'number' &&
    snapshot.height > 0
  )
}
