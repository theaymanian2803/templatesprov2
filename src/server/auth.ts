import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { getRequest } from '@tanstack/react-start/server'
import { db } from './db/client'
import * as schema from './db/schema'

// Google sign-in is origin-checked: the browser posts its own origin and better-auth
// rejects anything missing from trustedOrigins. Dev runs on 8080 but Vite steps forward
// to 8081, 8082, ... when another dev server already holds the port, so trust every
// loopback port locally and pin real hosts in production.
const isDev = Boolean(import.meta.env?.DEV) || process.env.NODE_ENV === 'development'
const localOrigins = ['http://localhost:*', 'http://127.0.0.1:*']

const trustedOrigins = [
  ...(isDev ? localOrigins : []),
  process.env.BETTER_AUTH_URL,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
].filter(Boolean) as string[]

export const auth = betterAuth({
  // In dev the OAuth redirect_uri must match whatever port the browser is on,
  // otherwise Google sends the callback to the production domain.
  baseURL: isDev
    ? {
        allowedHosts: ['localhost:*', '127.0.0.1:*'],
        protocol: 'http',
        fallback: 'http://localhost:8080',
      }
    : (process.env.BETTER_AUTH_URL ?? 'http://localhost:8080'),
  trustedOrigins,
  database: drizzleAdapter(db, {
    provider: 'sqlite',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await db
            .insert(schema.profiles)
            .values({ user_id: user.id, display_name: user.name || null })
            .onConflictDoNothing()
          const role = process.env.ADMIN_EMAIL && user.email === process.env.ADMIN_EMAIL ? 'admin' : 'user'
          await db
            .insert(schema.user_roles)
            .values({ user_id: user.id, role: role as 'admin' | 'user' })
            .onConflictDoNothing()
        },
      },
    },
  },
})

export async function getSession() {
  const request = getRequest()
  if (!request) return null
  return auth.api.getSession({ headers: request.headers })
}
