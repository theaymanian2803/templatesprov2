import { createFileRoute } from '@tanstack/react-router'
import { and, count, desc, isNotNull, ne } from 'drizzle-orm'
import { db } from '../../../server/db/client'
import { templates } from '../../../server/db/schema'

/**
 * Public template catalog used by Tooling's "Store demos" connection tab.
 * Only public catalog fields with a live demo URL are exposed; no prices,
 * license keys, buyer data, or admin fields leave this endpoint.
 *
 * Paginated with ?limit=12&offset=0 so Tooling can offer a "Show more" button.
 */
const DEFAULT_LIMIT = 12
const MAX_LIMIT = 60

function parseIntParam(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.trunc(parsed) : fallback
}

export const Route = createFileRoute('/api/tooling/templates')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const search = new URL(request.url).searchParams
          const limit = Math.min(MAX_LIMIT, Math.max(1, parseIntParam(search.get('limit'), DEFAULT_LIMIT)))
          const offset = Math.max(0, parseIntParam(search.get('offset'), 0))
          const where = and(isNotNull(templates.demo_url), ne(templates.demo_url, ''))

          const [rows, totalRows] = await Promise.all([
            db
              .select({
                id: templates.id,
                title: templates.title,
                category: templates.category,
                subcategory: templates.subcategory,
                demo_url: templates.demo_url,
                image_url: templates.image_url,
                tech_stack: templates.tech_stack,
              })
              .from(templates)
              .where(where)
              .orderBy(desc(templates.featured), desc(templates.created_at), desc(templates.id))
              .limit(limit)
              .offset(offset),
            db.select({ value: count() }).from(templates).where(where),
          ])

          const total = Number(totalRows[0]?.value ?? 0)
          const items = rows
            .filter((row) => row.demo_url)
            .map((row) => ({
              id: row.id,
              title: row.title,
              category: row.category,
              subcategory: row.subcategory,
              demo_url: row.demo_url,
              image_url: row.image_url,
              tech_stack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
            }))

          return new Response(
            JSON.stringify({
              site: 'Unccodestore',
              templates: items,
              total,
              limit,
              offset,
              hasMore: offset + items.length < total,
            }),
            {
              headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': 'public, max-age=60',
                'Access-Control-Allow-Origin': '*',
              },
            },
          )
        } catch {
          return new Response(
            JSON.stringify({ templates: [], total: 0, limit: 0, offset: 0, hasMore: false, error: 'Catalog is temporarily unavailable' }),
            {
              status: 503,
              headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Access-Control-Allow-Origin': '*',
              },
            },
          )
        }
      },
    },
  },
})
