import { useQuery } from "@tanstack/react-query"
import { listTemplates, listTemplatesPaginated, getTemplate, getCategories, getCategoryTree, searchCatalog } from "@/server/functions/templates"
import { adminListTemplates } from "@/server/functions/admin"
import type { TemplateSnapshot } from "@/lib/snapshot"

export interface Template {
  id: string; title: string; description: string | null; admin_description?: string | null; category: string
  subcategory?: string | null
  price: number; extended_price: number | null; source_price?: number; image_url: string
  snapshot?: TemplateSnapshot | null
  rating: number; sales: number; review_count?: number
  featured: boolean; features: string[]; demo_url: string | null
  source_file_url?: string | null; package_file_url?: string | null; youtube_id: string | null; license_product?: string | null; created_at: Date; updated_at: Date
  download_count: number
}

interface UseTemplatesOptions { featured?: boolean; category?: string; subcategory?: string; limit?: number; page?: number; pageSize?: number }

export const useTemplates = (options?: UseTemplatesOptions) => {
  return useQuery({
    queryKey: ["templates", options],
    queryFn: async () => listTemplates({ data: { featured: options?.featured, category: options?.category, subcategory: options?.subcategory, limit: options?.limit } }),
  })
}

export const useTemplatesPaginated = (options?: UseTemplatesOptions) => {
  return useQuery({
    queryKey: ["templates-paginated", options],
    queryFn: async () => listTemplatesPaginated({ data: { featured: options?.featured, category: options?.category, subcategory: options?.subcategory, page: options?.page || 1, pageSize: options?.pageSize || 9 } }),
  })
}

export const useTemplate = (id: string) => {
  return useQuery({
    queryKey: ["template", id],
    queryFn: async () => (await getTemplate({ data: id })) as Template | null,
    enabled: !!id,
  })
}

export const useCategories = () => {
  return useQuery({ queryKey: ["template-categories"], queryFn: async () => getCategories() })
}

export const useCategoryTree = () => {
  return useQuery({ queryKey: ["template-category-tree"], queryFn: async () => getCategoryTree() })
}

/** All templates (unpaginated, newest first) — admin only. */
export const useAdminTemplates = () => {
  return useQuery({ queryKey: ["admin-templates"], queryFn: async () => adminListTemplates() as unknown as Template[] })
}

export interface CatalogSearchInput {
  category?: string | null
  subcategory?: string | null
  query?: string
  minPrice?: number
  maxPrice?: number
  onSale?: boolean
  rating?: number | null
  sales?: string[]
  sort?: string
  page?: number
  pageSize?: number
}

export interface CatalogSearchResult {
  data: Template[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  categoryCounts: Record<string, number>
}

export const useSearchCatalog = (options: CatalogSearchInput) => {
  return useQuery({
    queryKey: ["catalog-search", options],
    queryFn: async () => searchCatalog({ data: options as any }) as Promise<CatalogSearchResult>,
  })
}
