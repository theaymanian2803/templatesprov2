import { createServerFn } from '@tanstack/react-start'
import { db } from '../db/client'
import { downloads, templates, template_downloads, user } from '../db/schema'
import { eq, desc, count, sql } from 'drizzle-orm'
import { requireUser, requireAdmin } from '../admin'
import { z } from 'zod'
import { canDownload, getUserEntitlements, type DownloadKind } from '../entitlements'

const downloadRequestSchema = z.object({
  templateId: z.string().min(1),
  kind: z.enum(['package', 'source']).default('package'),
})

/**
 * Returns the download URL for the requested artifact if (and only if) the
 * buyer is entitled to it:
 * - `package`  -> owns the template (or has the All-Access Pass)
 * - `source`   -> bought the source add-on / extended purchase for this template
 */
export const recordDownload = createServerFn({ method: 'POST' })
  .validator((v: unknown) => downloadRequestSchema.parse(v))
  .handler(async ({ data }) => {
    const currentUser = await requireUser()
    const kind: DownloadKind = data.kind
    const entitlements = await getUserEntitlements(currentUser.id)
    if (!canDownload(entitlements, data.templateId, kind)) {
      throw new Error(
        kind === 'source'
          ? 'The source code for this template is a paid add-on'
          : 'You do not have access to this template',
      )
    }

    const file = (
      await db.select().from(template_downloads).where(eq(template_downloads.template_id, data.templateId)).limit(1)
    )[0]
    const url = kind === 'source' ? (file?.source_file_url ?? '') : (file?.package_file_url ?? '')
    if (!url) {
      throw new Error(kind === 'source' ? 'Source file is not available yet' : 'Template files are not available yet')
    }

    await db.insert(downloads).values({ user_id: currentUser.id, template_id: data.templateId, kind })
    await db.update(templates).set({ download_count: sql`${templates.download_count} + 1` }).where(eq(templates.id, data.templateId))

    return { url, kind }
  })

export const adminGetDownloadStats = createServerFn({ method: 'GET' }).handler(async () => {
  await requireAdmin()

  const [{ value: total }] = await db.select({ value: count() }).from(downloads)

  const perTemplate = await db
    .select({ id: templates.id, title: templates.title, download_count: templates.download_count })
    .from(templates)
    .orderBy(desc(templates.download_count))

  const recent = await db
    .select({
      id: downloads.id,
      kind: downloads.kind,
      created_at: downloads.created_at,
      user_email: user.email,
      user_name: user.name,
      template_id: downloads.template_id,
      template_title: templates.title,
    })
    .from(downloads)
    .leftJoin(user, eq(user.id, downloads.user_id))
    .leftJoin(templates, eq(templates.id, downloads.template_id))
    .orderBy(desc(downloads.created_at))
    .limit(200)

  return { total: total ?? 0, perTemplate, recent }
})
