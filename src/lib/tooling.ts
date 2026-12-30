/**
 * Deployed Tooling app URL. Override with VITE_TOOLING_URL when running Tooling
 * locally (for example http://localhost:5173).
 */
export const TOOLING_APP_URL = (
  (import.meta.env.VITE_TOOLING_URL as string | undefined) ||
  'https://tooling.unccode.site'
).replace(/\/+$/, '')

/** Opens a template demo (or its live deployment) in Tooling preview mode. */
export function toolingPreviewUrl(url: string): string {
  return `${TOOLING_APP_URL}/?url=${encodeURIComponent(url)}`
}
