import { createServerFn } from '@tanstack/react-start'
import { requireUser } from '../admin'
import { buildPortalUrl, findLatestJobForClient, findSetupClientByEmail } from '../setup/jobs'
import { loadSetupAvailability } from '../setup/availability'
import type { SetupAvailability } from '../setup/availability-core'

/**
 * Server-function module: exports server functions only.
 *
 * Any plain value exported from here would keep the module - and `db/client` -
 * in the browser bundle, so the read itself lives in `setup/availability.ts`.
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
