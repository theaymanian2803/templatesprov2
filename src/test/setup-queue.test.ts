import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SETUP_QUEUE_SETTINGS,
  clampMaxActiveSlots,
  isSetupOffered,
  normalizeProServiceSettings,
  normalizeSetupQueueSettings,
} from '@/server/setup/settings-core'
import { isCredentialsReady } from '@/server/setup/readiness'
import {
  computeEstimatedWaitHours,
  positionAmongReadyJobs,
} from '@/server/setup/availability-core'

describe('setup queue settings', () => {
  it('applies the documented defaults when the row is absent', () => {
    expect(normalizeSetupQueueSettings(undefined)).toEqual({
      accepting: true,
      max_active_slots: 1,
      estimated_hours_per_setup: 24,
    })
    expect(DEFAULT_SETUP_QUEUE_SETTINGS).toEqual({
      accepting: true,
      max_active_slots: 1,
      estimated_hours_per_setup: 24,
    })
  })

  it('keeps valid values and clamps slots to 1..3', () => {
    expect(
      normalizeSetupQueueSettings({ accepting: false, max_active_slots: 2, estimated_hours_per_setup: 12 }),
    ).toEqual({ accepting: false, max_active_slots: 2, estimated_hours_per_setup: 12 })
    expect(clampMaxActiveSlots(0)).toBe(1)
    expect(clampMaxActiveSlots(9)).toBe(3)
    expect(clampMaxActiveSlots('2')).toBe(2)
  })

  it('falls back on nonsense values', () => {
    expect(
      normalizeSetupQueueSettings({ accepting: 'yes', max_active_slots: 'x', estimated_hours_per_setup: -5 }),
    ).toEqual({ accepting: true, max_active_slots: 1, estimated_hours_per_setup: 24 })
  })

  it('treats an absent pro_service as enabled and free', () => {
    expect(normalizeProServiceSettings(undefined)).toEqual({ enabled: true, price: 0 })
    expect(normalizeProServiceSettings({ enabled: false, price: 99 })).toEqual({ enabled: false, price: 99 })
  })
})

describe('setupOffered precedence matrix (§5)', () => {
  const queue = (accepting: boolean) => ({
    accepting,
    max_active_slots: 1,
    estimated_hours_per_setup: 24,
  })

  it('offers a free service whenever the queue accepts, whatever the toggle', () => {
    expect(isSetupOffered(queue(true), { enabled: false, price: 0 })).toBe(true)
    expect(isSetupOffered(queue(true), { enabled: true, price: 0 })).toBe(true)
  })

  it('closes a free service when the queue is closed', () => {
    expect(isSetupOffered(queue(false), { enabled: true, price: 0 })).toBe(false)
  })

  it('requires enabled for a paid service', () => {
    expect(isSetupOffered(queue(true), { enabled: false, price: 99 })).toBe(false)
    expect(isSetupOffered(queue(true), { enabled: true, price: 99 })).toBe(true)
    expect(isSetupOffered(queue(false), { enabled: true, price: 99 })).toBe(false)
  })
})

describe('readiness', () => {
  it('is ready with an invite email, a domain, or a stored token', () => {
    expect(isCredentialsReady({ invite_email: 'me@host.com' })).toBe(true)
    expect(isCredentialsReady({ target_domain: 'shop.example' })).toBe(true)
    expect(isCredentialsReady({ access_method: 'API_TOKEN', api_token_ciphertext: 'abc' })).toBe(true)
  })

  it('is not ready with nothing usable', () => {
    expect(isCredentialsReady(null)).toBe(false)
    expect(isCredentialsReady({ invite_email: '   ' })).toBe(false)
    expect(isCredentialsReady({ access_method: 'API_TOKEN' })).toBe(false)
  })
})

describe('wait estimates', () => {
  it('counts queued jobs and running slots across lanes', () => {
    const base = { maxActiveSlots: 1, hoursPerSetup: 24 }
    expect(computeEstimatedWaitHours({ ...base, position: 1, activeSlotsUsed: 0 })).toBe(0)
    expect(computeEstimatedWaitHours({ ...base, position: 1, activeSlotsUsed: 1 })).toBe(24)
    expect(computeEstimatedWaitHours({ ...base, position: 3, activeSlotsUsed: 1 })).toBe(72)
    expect(
      computeEstimatedWaitHours({ position: 3, activeSlotsUsed: 1, maxActiveSlots: 2, hoursPerSetup: 24 }),
    ).toBe(48)
  })

  it('derives position from priority desc then queued_at asc, counting only ready jobs', () => {
    const rows = [
      { id: 'a', priority: 0, queued_at: new Date('2026-01-01T00:00:00Z'), ready: true },
      { id: 'b', priority: 5, queued_at: new Date('2026-01-02T00:00:00Z'), ready: true },
      { id: 'c', priority: 0, queued_at: new Date('2026-01-03T00:00:00Z'), ready: false },
      { id: 'd', priority: 0, queued_at: new Date('2026-01-04T00:00:00Z'), ready: true },
    ]
    expect(positionAmongReadyJobs(rows, 'b')).toBe(1)
    expect(positionAmongReadyJobs(rows, 'a')).toBe(2)
    expect(positionAmongReadyJobs(rows, 'd')).toBe(3)
    expect(positionAmongReadyJobs(rows, 'c')).toBeNull()
  })
})
