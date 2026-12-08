import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { db } from '../db/client'
import { setup_credentials, setup_jobs } from '../db/schema'
import { requireUser } from '../admin'
import { isCredentialsReady } from '../setup/readiness'
import { buildPortalUrl, findLatestJobForClient, findSetupClientByEmail } from '../setup/jobs'
import {
  computeEstimatedWaitHours,
  positionAmongReadyJobs,
  type SetupAvailability,
} from '../setup/availability-core'
import { getProServiceSettings, getSetupQueueSettings, isSetupOffered } from '../setup/settings'

export {
  computeEstimatedWaitHours,
  positionAmongReadyJobs,
  type SetupAvailability,
} from '../setup/availability-core'

async function loadAvailability(): Promise<SetupAvailability> {
  const [queue, pro] = await Promise.all([getSetupQueueSettings(), getProServiceSettings()])

  const [queuedRows, activeRows] = await Promise.all([
    db
      .select({
        id: setup_jobs.id,
        access_method: setup_credentials.access_method,
        invite_email: setup_credentials.invite_email,
        target_domain: setup_credentials.target_domain,
        api_token_ciphertext: setup_credentials.api_token_ciphertext,
      })
      .from(setup_jobs)
      .leftJoin(setup_credentials, eq(setup_credentials.job_id, setup_jobs.id))
      .where(eq(setup_jobs.status, 'QUEUED')),
    db.select({ id: setup_jobs.id }).from(setup_jobs).where(eq(setup_jobs.status, 'ACTIVE')),
  ])

  // Un-ready jobs are excluded from the count and the ETA, exactly as §5.1
  // requires, because promotion will not honour a place they cannot use.
  const queued = queuedRows.filter((row) => isCredentialsReady(row)).length
  const activeSlotsUsed = activeRows.length

  return {
    accepting: isSetupOffered(queue, pro),
    queued,
    activeSlotsUsed,
    maxActiveSlots: queue.max_active_slots,
    estimatedWaitHours: computeEstimatedWaitHours({
      position: queued + 1,
      activeSlotsUsed,
      maxActiveSlots: queue.max_active_slots,
      hoursPerSetup: queue.estimated_hours_per_setup,
    }),
  }
}

export async function loadSetupAvailability(): Promise<SetupAvailability> {
  return loadAvailability()
}

/**
 * The single availability read used by the product page, /hosting and
 * /checkout/pro-hosting, with a 60s staleTime on the client (§8 edit 1-2).
 */
export const getSetupAvailability = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SetupAvailability> => loadSetupAvailability(),
)

/** Latest job for the signed-in buyer, used by dashboard/profile order history. */
export const getMySetup = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await requireUser()
  const client = await findSetupClientByEmail(user.email)
  if (!client || client.token_revoked_at) return null
  const job = await findLatestJobForClient(client.id)
  if (!job) return null
  return {
    jobId: job.id,
    status: job.status,
    templateName: job.template_name,
    portalUrl: buildPortalUrl(client.magic_token),
  }
})
