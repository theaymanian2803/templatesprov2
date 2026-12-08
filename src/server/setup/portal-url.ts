export const DEFAULT_OPS_BASE_URL = 'https://ops.unccode.site'

/** The ops app owns the portal; the shop only builds links to it. */
export function getOpsBaseUrl(): string {
  return (process.env.OPS_BASE_URL || DEFAULT_OPS_BASE_URL).replace(/\/+$/, '')
}

export function buildPortalUrl(token: string): string {
  return `${getOpsBaseUrl()}/portal/${encodeURIComponent(token)}`
}
