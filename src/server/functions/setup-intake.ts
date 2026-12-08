import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '../db/client'
import { templates } from '../db/schema'
import { requireUser } from '../admin'
import { createBookingJob } from '../setup/jobs'
import { getSetupOffered } from '../setup/settings'

const requestSetupSchema = z.object({
  templateId: z.string().trim().min(1).max(120).nullish(),
  notes: z.string().trim().max(2000).nullish(),
})

export interface RequestSetupResult {
  jobId: string
  portalUrl: string
  created: boolean
}

/**
 * Free booking intake (§8 edit 3).
 *
 * Requires a session for the same reason `checkout/pro-hosting.tsx` does:
 * a public endpoint that mints a client, a queue position and a working portal
 * token on every POST is a queue-flooding hole. Anonymous visitors keep the
 * WhatsApp path they already have.
 */
export const requestSetup = createServerFn({ method: 'POST' })
  .validator((input: unknown) => requestSetupSchema.parse(input))
  .handler(async ({ data }): Promise<RequestSetupResult> => {
    const user = await requireUser()

    const { offered } = await getSetupOffered()
    if (!offered) {
      throw new Error('The setup queue is currently closed. You can still deploy it yourself.')
    }

    // Trust the database, not the client: a query-string title is spoofable.
    let templateId: string | null = null
    let templateName: string | null = null
    if (data.templateId) {
      const row = (
        await db.select().from(templates).where(eq(templates.id, data.templateId)).limit(1)
      )[0]
      if (row) {
        templateId = row.id
        templateName = row.title
      }
    }

    const ref = await createBookingJob({
      userId: user.id,
      email: user.email,
      templateId,
      templateName,
      notes: data.notes ?? null,
    })

    return { jobId: ref.jobId, portalUrl: ref.portalUrl, created: ref.created }
  })
