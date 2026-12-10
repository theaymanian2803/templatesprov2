import { createFileRoute, redirect } from '@tanstack/react-router'
import { resolveStoreProduct } from '@/server/functions/templates'

export const Route = createFileRoute('/store/$product')({
  beforeLoad: async ({ params }) => {
    const { id } = await resolveStoreProduct({ data: params.product })
    if (id) throw redirect({ to: '/template/$id', params: { id } as any, statusCode: 307 })
    throw redirect({ to: '/templates', statusCode: 307 })
  },
  component: () => null,
})
