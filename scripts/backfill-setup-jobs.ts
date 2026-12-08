/*
  backfill-setup-jobs.ts — turn legacy "Pro Hosting Request" contact rows into
  setup queue jobs, so a buyer who already paid is not invisible (design §8).

  Dry run by default. It reports what it found and writes only with --apply.

    npx tsx scripts/backfill-setup-jobs.ts            # report only
    npx tsx scripts/backfill-setup-jobs.ts --apply    # write client + job + CREATED event

  Idempotent: a contact that already produced a job is skipped, matched by the
  order id parsed out of the message or by the `backfill:` marker in
  setup_jobs.internal_notes. Never prints portal tokens or secret values.
*/

import { existsSync, readFileSync } from 'node:fs'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { eq, like } from 'drizzle-orm'
import {
  contacts,
  setup_clients,
  setup_events,
  setup_jobs,
} from '../src/server/db/schema'
import { mintPortalToken } from '../src/server/setup/tokens'
import { buildPortalUrl } from '../src/server/setup/portal-url'

function loadEnv(path: string) {
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!m) continue
    let v = m[2].trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1)
    }
    if (process.env[m[1]] === undefined) process.env[m[1]] = v
  }
}

const SUBJECT_PREFIX = 'Pro Hosting Request'
const ORDER_ID_RE = /Order ID:\s*([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/
const AMOUNT_RE = /Amount Paid:\s*\$?([0-9]+(?:\.[0-9]{1,2})?)/

interface Candidate {
  contactId: string
  email: string
  name: string
  orderId: string | null
  templateName: string | null
  pricePaid: number
  marker: string
}

function parseCandidate(row: {
  id: string
  email: string
  name: string
  subject: string
  message: string
}): Candidate {
  const orderMatch = row.message.match(ORDER_ID_RE)
  const amountMatch = row.message.match(AMOUNT_RE)
  const subjectSuffix = row.subject.slice(SUBJECT_PREFIX.length).replace(/^\s*[-–]\s*/, '')
  return {
    contactId: row.id,
    email: row.email.trim().toLowerCase(),
    name: row.name?.trim() || row.email.split('@')[0],
    orderId: orderMatch?.[1] ?? null,
    templateName: subjectSuffix || null,
    pricePaid: amountMatch ? Number(amountMatch[1]) || 0 : 0,
    marker: `backfill:contacts:${row.id}`,
  }
}

async function main() {
  const apply = process.argv.includes('--apply')
  loadEnv('.env')

  const url = process.env.TURSO_URL
  const authToken = process.env.TURSO_AUTH_TOKEN
  if (!url) throw new Error('Missing TURSO_URL (check .env)')

  const client = createClient({ url, authToken })
  const db = drizzle(client, {
    schema: { contacts, setup_clients, setup_events, setup_jobs },
  })

  const rows = await db
    .select()
    .from(contacts)
    .where(like(contacts.subject, `${SUBJECT_PREFIX}%`))

  const candidates: Candidate[] = []
  let alreadyConverted = 0

  for (const row of rows) {
    const candidate = parseCandidate(row)
    const converted = candidate.orderId
      ? (await db.select({ id: setup_jobs.id }).from(setup_jobs).where(eq(setup_jobs.order_id, candidate.orderId)).limit(1))[0]
      : (await db.select({ id: setup_jobs.id }).from(setup_jobs).where(eq(setup_jobs.internal_notes, candidate.marker)).limit(1))[0]
    if (converted) {
      alreadyConverted += 1
      continue
    }
    candidates.push(candidate)
  }

  console.log(`Contacts with subject "${SUBJECT_PREFIX}…": ${rows.length}`)
  console.log(`Already converted: ${alreadyConverted}`)
  console.log(`Would convert: ${candidates.length}`)

  for (const candidate of candidates) {
    console.log(
      `  - ${candidate.email} | order ${candidate.orderId ?? '(none)'} | $${candidate.pricePaid} | ${candidate.templateName ?? '(no template)'}`,
    )
  }

  if (!apply) {
    console.log('\nDry run. Re-run with --apply to write setup clients, jobs and CREATED events.')
    process.exit(0)
  }

  let created = 0
  for (const candidate of candidates) {
    let existingClient = (
      await db.select().from(setup_clients).where(eq(setup_clients.email, candidate.email)).limit(1)
    )[0]
    if (!existingClient) {
      await db
        .insert(setup_clients)
        .values({
          email: candidate.email,
          name: candidate.name,
          magic_token: mintPortalToken(),
        })
        .onConflictDoNothing()
      existingClient = (
        await db.select().from(setup_clients).where(eq(setup_clients.email, candidate.email)).limit(1)
      )[0]
    }
    if (!existingClient) {
      console.log(`  ! skipped ${candidate.email}: could not create client`)
      continue
    }

    const [job] = await db
      .insert(setup_jobs)
      .values({
        client_id: existingClient.id,
        order_id: candidate.orderId,
        entry_source: 'CHECKOUT_ADDON',
        template_id: null,
        template_name: candidate.templateName,
        status: 'QUEUED',
        price_paid: candidate.pricePaid,
        internal_notes: candidate.marker,
      })
      .onConflictDoNothing()
      .returning()

    if (!job) {
      console.log(`  ! skipped ${candidate.email}: job already exists`)
      continue
    }

    await db.insert(setup_events).values({
      job_id: job.id,
      type: 'CREATED',
      to_status: 'QUEUED',
      actor: 'system',
      message: 'Job created by backfill from a legacy pro hosting contact row.',
    })

    created += 1
    console.log(
      `  + ${candidate.email} -> job ${job.id} | portal ${buildPortalUrl(existingClient.magic_token)}`,
    )
  }

  console.log(`\nCreated ${created} job(s).`)
  process.exit(0)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
})
