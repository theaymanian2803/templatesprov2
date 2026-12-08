import { and, desc, eq, gte, inArray } from 'drizzle-orm'
import { db } from '../db/client'
import {
  order_items,
  orders,
  setup_clients,
  setup_events,
  setup_jobs,
  user as userTable,
} from '../db/schema'
import { mintPortalToken } from './tokens'
import { buildPortalUrl } from './portal-url'

export { buildPortalUrl, getOpsBaseUrl, DEFAULT_OPS_BASE_URL } from './portal-url'

export const OPEN_JOB_STATUSES = [
  'QUEUED',
  'ACTIVE',
  'WAITING_ON_CLIENT',
  'ON_HOLD',
] as const

export interface SetupClientRow {
  id: string
  email: string
  name: string
  user_id: string | null
  magic_token: string
  token_revoked_at: Date | null
  created_at: Date
  last_seen_at: Date | null
}

export interface SetupJobRef {
  jobId: string
  clientId: string
  portalToken: string
  portalUrl: string
  created: boolean
}

function refFrom(client: SetupClientRow, jobId: string, created: boolean): SetupJobRef {
  return {
    jobId,
    clientId: client.id,
    portalToken: client.magic_token,
    portalUrl: buildPortalUrl(client.magic_token),
    created,
  }
}

export async function findSetupClientByEmail(email: string): Promise<SetupClientRow | null> {
  const normalised = email.trim().toLowerCase()
  if (!normalised) return null
  const rows = await db
    .select()
    .from(setup_clients)
    .where(eq(setup_clients.email, normalised))
    .limit(1)
  return (rows[0] as SetupClientRow | undefined) ?? null
}

/** One row per buyer email: a repeat buyer keeps one portal (§5). */
export async function upsertSetupClient(input: {
  email: string
  name?: string | null
  userId?: string | null
}): Promise<SetupClientRow> {
  const email = input.email.trim().toLowerCase()
  const existing = await findSetupClientByEmail(email)
  if (existing) {
    if (input.userId && !existing.user_id) {
      await db
        .update(setup_clients)
        .set({ user_id: input.userId })
        .where(eq(setup_clients.id, existing.id))
      return { ...existing, user_id: input.userId }
    }
    return existing
  }
  const [created] = await db
    .insert(setup_clients)
    .values({
      email,
      name: input.name?.trim() || email.split('@')[0] || 'Client',
      user_id: input.userId ?? null,
      magic_token: mintPortalToken(),
    })
    .returning()
  return created as SetupClientRow
}

export async function findLatestJobForClient(clientId: string) {
  const rows = await db
    .select()
    .from(setup_jobs)
    .where(eq(setup_jobs.client_id, clientId))
    .orderBy(desc(setup_jobs.created_at))
    .limit(1)
  return rows[0] ?? null
}

export async function findOpenJobForClient(clientId: string) {
  const rows = await db
    .select()
    .from(setup_jobs)
    .where(
      and(
        eq(setup_jobs.client_id, clientId),
        inArray(setup_jobs.status, [...OPEN_JOB_STATUSES]),
      ),
    )
    .orderBy(desc(setup_jobs.created_at))
    .limit(1)
  return rows[0] ?? null
}

/**
 * Idempotent job creation for the paid checkout path, keyed on the unique
 * `setup_jobs.order_id` index.
 *
 * Called from BOTH the normal capture path and the "already processed" early
 * return of `capturePayPalOrder`, because that early return skips every
 * post-payment side effect — attaching creation only to the happy path would
 * make a partially failed capture permanently unrepairable (§8).
 */
export async function ensureSetupJobForOrder(orderId: string): Promise<SetupJobRef | null> {
  const existingJob = (
    await db.select().from(setup_jobs).where(eq(setup_jobs.order_id, orderId)).limit(1)
  )[0]
  if (existingJob) {
    const client = (
      await db
        .select()
        .from(setup_clients)
        .where(eq(setup_clients.id, existingJob.client_id))
        .limit(1)
    )[0]
    if (!client) return null
    return refFrom(client as SetupClientRow, existingJob.id, false)
  }

  const order = (await db.select().from(orders).where(eq(orders.id, orderId)).limit(1))[0]
  if (!order) return null

  const account = (
    await db.select().from(userTable).where(eq(userTable.id, order.user_id)).limit(1)
  )[0]

  const client = await upsertSetupClient({
    email: order.user_email,
    name: account?.name ?? null,
    userId: order.user_id,
  })

  // A template may genuinely not have been chosen. Never invent one from the
  // query string; only trust a real order item.
  const item = (
    await db.select().from(order_items).where(eq(order_items.order_id, orderId)).limit(1)
  )[0]

  const inserted = await db
    .insert(setup_jobs)
    .values({
      client_id: client.id,
      order_id: orderId,
      entry_source: 'CHECKOUT_ADDON',
      template_id: item?.template_id ?? null,
      template_name: item?.template_title ?? null,
      status: 'QUEUED',
      price_paid: Number(order.total_amount) || 0,
    })
    .onConflictDoNothing({ target: setup_jobs.order_id })
    .returning()

  const job = inserted[0]
  if (!job) {
    // Lost a race with a concurrent capture — the other writer's row wins.
    const raced = (
      await db.select().from(setup_jobs).where(eq(setup_jobs.order_id, orderId)).limit(1)
    )[0]
    if (!raced) return null
    return refFrom(client, raced.id, false)
  }

  await db.insert(setup_events).values({
    job_id: job.id,
    type: 'CREATED',
    to_status: 'QUEUED',
    actor: 'system',
    message: 'Job created from the checkout add-on.',
  })

  return refFrom(client, job.id, true)
}

export interface BookingJobInput {
  userId: string
  email: string
  name?: string | null
  templateId?: string | null
  templateName?: string | null
  notes?: string | null
}

export class SetupIntakeError extends Error {}

const MAX_BOOKING_JOBS_PER_HOUR = 3

/**
 * The free booking path (§8 edit 3). Requires a session at the caller, plus a
 * per-user rate limit, because an endpoint that mints a client, a queue
 * position and a working portal token on every POST is a queue-flooding hole.
 *
 * Reuses an existing open job instead of creating duplicates.
 */
export async function createBookingJob(input: BookingJobInput): Promise<SetupJobRef> {
  const client = await upsertSetupClient({
    email: input.email,
    name: input.name,
    userId: input.userId,
  })

  const open = await findOpenJobForClient(client.id)
  if (open) return refFrom(client, open.id, false)

  const since = new Date(Date.now() - 60 * 60 * 1000)
  const recent = await db
    .select({ id: setup_jobs.id })
    .from(setup_jobs)
    .where(and(eq(setup_jobs.client_id, client.id), gte(setup_jobs.created_at, since)))
  if (recent.length >= MAX_BOOKING_JOBS_PER_HOUR) {
    throw new SetupIntakeError(
      'Too many setup requests from this account in the last hour. Please try again later.',
    )
  }

  const [job] = await db
    .insert(setup_jobs)
    .values({
      client_id: client.id,
      order_id: null,
      entry_source: 'BOOKING_FORM',
      template_id: input.templateId ?? null,
      template_name: input.templateName?.trim() || null,
      status: 'QUEUED',
      price_paid: 0,
      internal_notes: input.notes?.trim() || null,
    })
    .returning()

  await db.insert(setup_events).values({
    job_id: job.id,
    type: 'CREATED',
    to_status: 'QUEUED',
    actor: 'buyer',
    message: 'Setup requested from the storefront booking form.',
  })

  return refFrom(client, job.id, true)
}
