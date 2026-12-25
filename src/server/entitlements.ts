import { and, eq, inArray } from 'drizzle-orm'
import { db } from './db/client'
import { all_access_passes, order_items, orders } from './db/schema'

export type DownloadKind = 'package' | 'source'

/** Which purchased license types include the source-code download. */
export function licenseGrantsSource(licenseType: string): boolean {
  return licenseType === 'extended' || licenseType === 'source'
}

export type UserEntitlements = {
  hasPass: boolean
  items: (typeof order_items.$inferSelect)[]
  /** Templates the user has bought (any completed order item). */
  ownedTemplateIds: Set<string>
  /** Templates whose source code the user has paid for. */
  sourceTemplateIds: Set<string>
}

/**
 * All access decisions are derived from completed orders and passes on the
 * server. The browser only ever sees the resulting URLs it is entitled to.
 */
export async function getUserEntitlements(userId: string): Promise<UserEntitlements> {
  const pass = (
    await db.select().from(all_access_passes).where(eq(all_access_passes.user_id, userId)).limit(1)
  )[0]
  const completed = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.user_id, userId), eq(orders.status, 'completed')))
  const orderIds = completed.map((o) => o.id)
  const items = orderIds.length
    ? await db.select().from(order_items).where(inArray(order_items.order_id, orderIds))
    : []
  const ownedTemplateIds = new Set(items.map((i) => i.template_id))
  const sourceTemplateIds = new Set(
    items.filter((i) => licenseGrantsSource(i.license_type)).map((i) => i.template_id),
  )
  return { hasPass: !!pass, items, ownedTemplateIds, sourceTemplateIds }
}

export function canDownload(
  entitlements: Pick<UserEntitlements, 'hasPass' | 'ownedTemplateIds' | 'sourceTemplateIds'>,
  templateId: string,
  kind: DownloadKind,
): boolean {
  if (kind === 'source') return entitlements.sourceTemplateIds.has(templateId)
  return entitlements.hasPass || entitlements.ownedTemplateIds.has(templateId)
}
