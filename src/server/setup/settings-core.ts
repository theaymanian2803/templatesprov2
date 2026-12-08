/**
 * Pure capacity logic for the managed setup queue. No database import here so
 * it can be unit tested without a Turso connection.
 *
 * `setupOffered = setup_queue.accepting && (pro_service.price === 0 || pro_service.enabled)`
 */
export const SETUP_QUEUE_KEY = 'setup_queue'
export const HOSTING_PLATFORMS_KEY = 'hosting_platforms'

export interface SetupQueueSettings {
  accepting: boolean
  max_active_slots: number
  estimated_hours_per_setup: number
}

export interface ProServiceSettings {
  enabled: boolean
  price: number
}

export const DEFAULT_SETUP_QUEUE_SETTINGS: SetupQueueSettings = {
  accepting: true,
  max_active_slots: 1,
  estimated_hours_per_setup: 24,
}

export const DEFAULT_PRO_SERVICE_SETTINGS: ProServiceSettings = {
  enabled: true,
  price: 0,
}

export function clampMaxActiveSlots(value: unknown): number {
  const n = Math.trunc(Number(value))
  if (!Number.isFinite(n)) return DEFAULT_SETUP_QUEUE_SETTINGS.max_active_slots
  return Math.min(3, Math.max(1, n))
}

/** Apply the documented defaults to a raw (possibly absent or partial) setting. */
export function normalizeSetupQueueSettings(raw: unknown): SetupQueueSettings {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const hours = Number(value.estimated_hours_per_setup)
  return {
    accepting:
      typeof value.accepting === 'boolean'
        ? value.accepting
        : DEFAULT_SETUP_QUEUE_SETTINGS.accepting,
    max_active_slots: clampMaxActiveSlots(value.max_active_slots),
    estimated_hours_per_setup:
      Number.isFinite(hours) && hours > 0
        ? hours
        : DEFAULT_SETUP_QUEUE_SETTINGS.estimated_hours_per_setup,
  }
}

export function normalizeProServiceSettings(raw: unknown): ProServiceSettings {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const price = Number(value.price)
  return {
    enabled:
      typeof value.enabled === 'boolean' ? value.enabled : DEFAULT_PRO_SERVICE_SETTINGS.enabled,
    price: Number.isFinite(price) && price > 0 ? price : 0,
  }
}

/**
 * The precedence matrix from §5 in one place. A free (price 0) service is
 * offered whenever the queue accepts, regardless of the shop toggle; a paid
 * service additionally needs `enabled`.
 */
export function isSetupOffered(
  queue: SetupQueueSettings,
  pro: ProServiceSettings,
): boolean {
  return queue.accepting && (pro.price === 0 || pro.enabled)
}
