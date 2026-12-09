import { eq } from 'drizzle-orm'
import { db } from '../db/client'
import { setup_credentials, setup_jobs } from '../db/schema'
import { isCredentialsReady } from './readiness'
import { computeEstimatedWaitHours, type SetupAvailability } from './availability-core'
import { getProServiceSettings, getSetupQueueSettings, isSetupOffered } from './settings'

/**
 * The single availability read behind `/hosting`, the product page and
 * `/checkout/pro-hosting`.
 *
 * It lives here, not in `server/functions`, because a server-function module
 * must export server functions and nothing else: one plain export makes the
 * bundler keep the whole module in the browser bundle, which pulls
 * `db/client` into the page and crashes it with `URL_INVALID` on render.
 */
export async function loadSetupAvailability(): Promise<SetupAvailability> {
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
