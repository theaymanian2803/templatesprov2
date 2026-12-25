import { createServerFn } from '@tanstack/react-start'
import { db } from '../db/client'
import { orders, order_items, reviews, templates, template_downloads, all_access_passes } from '../db/schema'
import { eq, and, desc, inArray, count } from 'drizzle-orm'
import { requireUser, isAdmin } from '../admin'
import { getUserEntitlements } from '../entitlements'

const asUrl = (value: string | null | undefined) => (value ?? '').trim()

export const getPurchasedTemplates = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await requireUser()
  const reviewRows = await db.select({ template_id: reviews.template_id }).from(reviews).where(eq(reviews.user_id, user.id))
  const reviewedSet = new Set(reviewRows.map((r) => r.template_id))
  const entitlements = await getUserEntitlements(user.id)
  const pass = entitlements.hasPass

  const allTemplates = await db.select().from(templates)
  const templateMap = new Map(allTemplates.map((t) => [t.id, t]))
  const downloads = await db.select().from(template_downloads)
  const fileMap = new Map(downloads.map((d) => [d.template_id, d]))

  const buildRow = (
    templateId: string,
    base: {
      id: string
      template_title: string
      license_type: string
      price: number
      purchased_at: string
      order_id: string
      order_status: string
    },
  ) => {
    const t = templateMap.get(templateId)
    const file = fileMap.get(templateId)
    const hasSource = entitlements.sourceTemplateIds.has(templateId)
    return {
      ...base,
      license_type: hasSource && base.license_type !== 'pass' ? 'extended' : base.license_type,
      package_file_url: asUrl(file?.package_file_url) || null,
      source_file_url: hasSource ? asUrl(file?.source_file_url) || null : null,
      has_source: hasSource,
      source_price: Number(t?.source_price ?? 0),
      image_url: t?.image_url ?? '',
      has_review: reviewedSet.has(templateId),
    }
  }

  if (pass) {
    const passRow = (
      await db.select().from(all_access_passes).where(eq(all_access_passes.user_id, user.id)).limit(1)
    )[0]
    return allTemplates.map((t) =>
      buildRow(t.id, {
        id: `pass-${t.id}`,
        template_title: t.title,
        license_type: 'pass',
        price: 0,
        purchased_at: passRow?.created_at.toISOString() ?? new Date().toISOString(),
        order_id: `pass-${passRow?.id ?? t.id}`,
        order_status: 'completed',
      }),
    )
  }

  const completedOrders = await db
    .select()
    .from(orders)
    .where(and(eq(orders.user_id, user.id), eq(orders.status, 'completed')))
    .orderBy(desc(orders.created_at))
  if (completedOrders.length === 0) return []
  const orderIds = completedOrders.map((o) => o.id)
  const items = await db.select().from(order_items).where(inArray(order_items.order_id, orderIds))
  const orderMap = new Map(completedOrders.map((o) => [o.id, o]))

  // Collapse rows per template so a later source-code add-on updates the
  // template's single card instead of creating a duplicate entry.
  const byTemplate = new Map<string, (typeof items)[number][]>()
  for (const item of items) {
    const list = byTemplate.get(item.template_id) ?? []
    list.push(item)
    byTemplate.set(item.template_id, list)
  }

  const rows = []
  for (const [templateId, group] of byTemplate) {
    const base = group.find((i) => i.license_type !== 'source') ?? group[0]
    const order = orderMap.get(base.order_id)
    rows.push(
      buildRow(templateId, {
        id: base.id,
        template_title: base.template_title,
        license_type: base.license_type,
        price: group.reduce((sum, i) => sum + Number(i.price), 0),
        purchased_at: order?.created_at.toISOString() ?? base.created_at.toISOString(),
        order_id: base.order_id,
        order_status: order?.status ?? 'completed',
      }),
    )
  }
  return rows
})

export const getTemplateDownloadUrl = createServerFn({ method: 'GET' })
  .validator((templateId: string) => templateId)
  .handler(async ({ data: templateId }) => {
    const user = await requireUser()
    const entitlements = await getUserEntitlements(user.id)
    if (!entitlements.hasPass && !entitlements.ownedTemplateIds.has(templateId)) return null
    const row = (
      await db.select().from(template_downloads).where(eq(template_downloads.template_id, templateId)).limit(1)
    )[0]
    const hasSource = entitlements.sourceTemplateIds.has(templateId)
    return {
      package_file_url: asUrl(row?.package_file_url) || null,
      source_file_url: hasSource ? asUrl(row?.source_file_url) || null : null,
      has_source: hasSource,
    }
  })

export const getOrderItemsWithDownloads = createServerFn({ method: 'GET' })
  .validator((orderId: string) => orderId)
  .handler(async ({ data: orderId }) => {
    const user = await requireUser()
    const order = (await db.select().from(orders).where(eq(orders.id, orderId)).limit(1))[0]
    if (!order) throw new Error('Order not found')
    if (order.user_id !== user.id && !(await isAdmin(user.id))) {
      throw new Error('Not authorized to view this order')
    }
    const items = await db.select().from(order_items).where(eq(order_items.order_id, orderId))
    const templateIds = items.map((i) => i.template_id)
    const downloads = templateIds.length
      ? await db.select().from(template_downloads).where(inArray(template_downloads.template_id, templateIds))
      : []
    const fileMap = new Map(downloads.map((d) => [d.template_id, d]))
    const entitlements = await getUserEntitlements(order.user_id)
    const ownsAnyTemplate = (templateId: string) =>
      entitlements.hasPass || entitlements.ownedTemplateIds.has(templateId)
    return items.map((item) => {
      const file = fileMap.get(item.template_id)
      const hasSource = entitlements.sourceTemplateIds.has(item.template_id)
      return {
        ...item,
        package_file_url: ownsAnyTemplate(item.template_id) ? asUrl(file?.package_file_url) || null : null,
        source_file_url: hasSource ? asUrl(file?.source_file_url) || null : null,
        has_source: hasSource,
      }
    })
  })

export const getDashboardStats = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await requireUser()
  const orderRows = await db.select().from(orders).where(eq(orders.user_id, user.id))
  const completed = orderRows.filter((o) => o.status === 'completed')
  const totalSpent = completed.reduce((s, o) => s + Number(o.total_amount), 0)
  const completedIds = completed.map((o) => o.id)
  const itemRows = completedIds.length
    ? await db.select().from(order_items).where(inArray(order_items.order_id, completedIds))
    : []
  const purchasedIds = new Set(itemRows.map((i) => i.template_id))
  const reviewRows = await db.select({ template_id: reviews.template_id }).from(reviews).where(eq(reviews.user_id, user.id))
  const reviewedIds = new Set(reviewRows.map((r) => r.template_id))
  const pendingReviews = [...purchasedIds].filter((id) => !reviewedIds.has(id)).length
  const [{ value: catalogCount }] = await db.select({ value: count() }).from(templates)
  const pass = (await db.select().from(all_access_passes).where(eq(all_access_passes.user_id, user.id)).limit(1))[0]
  return {
    totalOrders: orderRows.length,
    totalSpent,
    totalDownloads: pass ? (catalogCount ?? 0) : purchasedIds.size,
    pendingReviews: pass ? 0 : pendingReviews,
  }
})
