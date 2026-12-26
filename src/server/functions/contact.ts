import { createServerFn } from '@tanstack/react-start'
import { db } from '../db/client'
import { contacts } from '../db/schema'
import { eq, desc } from 'drizzle-orm'
import { requireAdmin } from '../admin'
import { getSession } from '../auth'
import { z } from 'zod'

const contactSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(255),
  subject: z.string().trim().min(1).max(300),
  message: z.string().trim().min(1).max(5000),
  templateId: z.string().optional(),
  templateTitle: z.string().optional(),
})

export const submitContact = createServerFn({ method: 'POST' })
  .validator((v: unknown) => contactSchema.parse(v))
  .handler(async ({ data }) => {
    // Contact messages must always be tied to a real account so admins know
    // who is writing. Never trust the client-supplied email for identity.
    const session = await getSession()
    if (!session?.user) {
      throw new Error('Please sign in to send a message.')
    }
    const account = session.user
    const accountName = (account.name || '').trim()
    await db.insert(contacts).values({
      name: accountName || data.name,
      email: account.email,
      subject: data.subject,
      message: data.message,
      template_id: data.templateId ?? null,
      template_title: data.templateTitle ?? null,
    })
    return { success: true }
  })

export const listContacts = createServerFn({ method: 'GET' }).handler(async () => {
  await requireAdmin()
  return db.select().from(contacts).orderBy(desc(contacts.created_at))
})

export const markContactRead = createServerFn({ method: 'POST' })
  .validator((v: unknown) => z.string().min(1).parse(v))
  .handler(async ({ data: id }) => {
    await requireAdmin()
    await db.update(contacts).set({ is_read: true }).where(eq(contacts.id, id))
    return { success: true }
  })

export const deleteContact = createServerFn({ method: 'POST' })
  .validator((v: unknown) => z.string().min(1).parse(v))
  .handler(async ({ data: id }) => {
    await requireAdmin()
    await db.delete(contacts).where(eq(contacts.id, id))
    return { success: true }
  })
