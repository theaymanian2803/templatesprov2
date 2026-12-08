import { randomBytes } from 'node:crypto'

/**
 * Portal tokens are 32 CSPRNG bytes, base64url encoded. They are minted
 * server-side only and are never derived from an order id (§8, §10).
 */
export function mintPortalToken(): string {
  return randomBytes(32).toString('base64url')
}
