import { eq } from 'drizzle-orm'
import { db } from '../db/client'
import { site_settings } from '../db/schema'
import {
  HOSTING_PLATFORMS_KEY,
  SETUP_QUEUE_KEY,
  isSetupOffered,
  normalizeProServiceSettings,
  normalizeSetupQueueSettings,
  type ProServiceSettings,
  type SetupQueueSettings,
} from './settings-core'

export * from './settings-core'

/** Read the `setup_queue` capacity row, with defaults applied when absent. */
export async function getSetupQueueSettings(): Promise<SetupQueueSettings> {
  const rows = await db
    .select()
    .from(site_settings)
    .where(eq(site_settings.key, SETUP_QUEUE_KEY))
    .limit(1)
  return normalizeSetupQueueSettings(rows[0]?.value)
}

export async function getProServiceSettings(): Promise<ProServiceSettings> {
  const rows = await db
    .select()
    .from(site_settings)
    .where(eq(site_settings.key, HOSTING_PLATFORMS_KEY))
    .limit(1)
  const value = (rows[0]?.value ?? {}) as { pro_service?: unknown }
  return normalizeProServiceSettings(value.pro_service)
}

export async function getSetupOffered(): Promise<{
  offered: boolean
  queue: SetupQueueSettings
  pro: ProServiceSettings
}> {
  const [queue, pro] = await Promise.all([getSetupQueueSettings(), getProServiceSettings()])
  return { offered: isSetupOffered(queue, pro), queue, pro }
}
