import { sql } from 'drizzle-orm'
import { db } from './db/client'
import { templates } from './db/schema'

/**
 * Catalog reads that are not server functions.
 *
 * This module exists so `server/functions/templates.ts` can stay a
 * server-function module. A plain export next to `createServerFn` keeps the
 * whole module - and `db/client` - in the browser bundle, which crashes every
 * page that imports it with `URL_INVALID: The URL 'undefined' is not in a valid
 * format`. Keep helpers here, keep `server/functions/*` exports server
 * functions only.
 */
export async function findTemplateIdByProduct(
  product: string,
  deps?: { find?: (product: string) => Promise<string | null> },
): Promise<string | null> {
  const normalizedProduct = product.trim().toLowerCase()
  if (!normalizedProduct) return null
  if (deps?.find) return deps.find(normalizedProduct)

  const rows = await db
    .select({ id: templates.id })
    .from(templates)
    .where(sql`lower(${templates.license_product}) = lower(${normalizedProduct})`)
    .limit(1)
  return rows[0]?.id ?? null
}
