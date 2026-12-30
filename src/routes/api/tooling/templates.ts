import { createFileRoute } from '@tanstack/react-router'
import { desc, ne } from 'drizzle-orm'
import { db } from '../../../server/db/client'
import { templates } from '../../../server/db/schema'

/**
 * Public template catalog used by Tooling's "Store demos" connection tab.
 * Only public catalog fields with a live demo URL are exposed; no prices,
 * license keys, buyer data, or admin fields leave this endpoint.
 */
export const Route = createFileRoute('/api/tooling/templates')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const rows = await db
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
            .where(ne(templates.demo_url, ''))
            .orderBy(desc(templates.featured), desc(templates.created_at))
            .limit(200)

          return new Response(
            JSON.stringify({
              site: 'Unccodestore',
              templates: rows
                .filter((row) => row.demo_url)
                .map((row) => ({
                  id: row.id,
                  title: row.title,
                  category: row.category,
                  subcategory: row.subcategory,
                  demo_url: row.demo_url,
                  image_url: row.image_url,
                  tech_stack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
                })),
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
            JSON.stringify({ templates: [], error: 'Catalog is temporarily unavailable' }),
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
