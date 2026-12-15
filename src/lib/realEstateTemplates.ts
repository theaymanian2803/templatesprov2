export const isRealEstateCategory = (category: string | null | undefined): boolean => {
  const normalized = (category || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  return normalized === 'realestate' || normalized === 'realestateagency'
}

export const selectRealEstateTemplates = <T extends { category?: string | null }>(rows: T[]): T[] =>
  rows.filter((template) => isRealEstateCategory(template.category))
