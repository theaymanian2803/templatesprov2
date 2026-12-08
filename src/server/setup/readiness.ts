/**
 * Readiness is a function of the credentials row only (§5.1): a job is ready
 * when we have an invite email, a target domain, or a stored API token.
 * Only ready QUEUED jobs can be promoted, so an un-ready job never burns a
 * slot and never blocks the line, while keeping its original `queued_at`.
 */
export interface ReadinessInput {
  access_method?: string | null
  invite_email?: string | null
  target_domain?: string | null
  api_token_ciphertext?: string | null
}

export type ReadinessReason =
  | 'NO_CREDENTIALS'
  | 'MISSING_INVITE_EMAIL'
  | 'MISSING_TARGET_DOMAIN'
  | 'MISSING_API_TOKEN'

function present(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

export function isCredentialsReady(creds: ReadinessInput | null | undefined): boolean {
  if (!creds) return false
  if (present(creds.invite_email)) return true
  if (present(creds.target_domain)) return true
  if (creds.access_method === 'API_TOKEN' && present(creds.api_token_ciphertext)) return true
  return false
}

/** What the buyer still owes us, phrased for the portal. */
export function readinessReason(creds: ReadinessInput | null | undefined): ReadinessReason {
  if (!creds) return 'NO_CREDENTIALS'
  if (creds.access_method === 'API_TOKEN') {
    return present(creds.api_token_ciphertext) ? 'MISSING_INVITE_EMAIL' : 'MISSING_API_TOKEN'
  }
  if (creds.access_method === 'DNS_ONLY') return 'MISSING_TARGET_DOMAIN'
  return 'MISSING_INVITE_EMAIL'
}
