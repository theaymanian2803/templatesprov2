/**
 * Estimated wait and derived queue positions. Pure functions, no database.
 */
export interface SetupAvailability {
  accepting: boolean
  queued: number
  activeSlotsUsed: number
  maxActiveSlots: number
  estimatedWaitHours: number
}

/**
 * Hours before a job can start.
 *
 * `position` is the 1-based place among READY queued jobs (1 = next). Each
 * running slot clears one setup per `hoursPerSetup`, so the wait is the jobs
 * ahead divided across the available lanes.
 */
export function computeEstimatedWaitHours(input: {
  position: number
  activeSlotsUsed: number
  maxActiveSlots: number
  hoursPerSetup: number
}): number {
  const lanes = Math.max(1, Math.min(3, Math.trunc(input.maxActiveSlots) || 1))
  const ahead = Math.max(0, Math.trunc(input.position) - 1) + Math.max(0, input.activeSlotsUsed)
  const hours =
    Number.isFinite(input.hoursPerSetup) && input.hoursPerSetup > 0 ? input.hoursPerSetup : 24
  return Math.ceil(ahead / lanes) * hours
}

/** Position of a ready job among ready queued jobs, ordered `priority desc, queued_at asc`. */
export function positionAmongReadyJobs(
  rows: { id: string; priority: number; queued_at: Date; ready: boolean }[],
  jobId: string,
): number | null {
  const ready = rows
    .filter((row) => row.ready)
    .sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority
      return a.queued_at.getTime() - b.queued_at.getTime()
    })
  const index = ready.findIndex((row) => row.id === jobId)
  return index === -1 ? null : index + 1
}
