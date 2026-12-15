export const SAAS_SECTION_LIMIT = 8

export const isSaasCategory = (category: string | null | undefined): boolean => {
  const normalized = (category || '').trim().toLowerCase()
  return normalized === 'saas' || normalized === 'sass'
}

export const selectSaasTemplates = <T extends { category?: string | null }>(
  rows: T[],
  limit = SAAS_SECTION_LIMIT,
): T[] => rows.filter((template) => isSaasCategory(template.category)).slice(0, limit)
