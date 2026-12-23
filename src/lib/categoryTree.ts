export interface CategoryRow {
  category?: string | null
  subcategory?: string | null
}

export interface SubcategoryNode {
  name: string
  count: number
}

export interface CategoryNode {
  category: string
  count: number
  subcategories: SubcategoryNode[]
}

/**
 * Groups catalog rows into a category -> subcategory tree with counts.
 * Empty subcategories are kept out of the subcategory list; rows without a
 * category fall into "Uncategorized" so admin-entered data is never dropped.
 */
export const buildCategoryTree = (rows: CategoryRow[]): CategoryNode[] => {
  const tree = new Map<string, { count: number; subcategories: Map<string, number> }>()

  for (const row of rows) {
    const category = (row.category ?? '').trim() || 'Uncategorized'
    const subcategory = (row.subcategory ?? '').trim()
    let entry = tree.get(category)
    if (!entry) {
      entry = { count: 0, subcategories: new Map() }
      tree.set(category, entry)
    }
    entry.count += 1
    if (subcategory) {
      entry.subcategories.set(subcategory, (entry.subcategories.get(subcategory) ?? 0) + 1)
    }
  }

  return [...tree.entries()]
    .map(([category, entry]) => ({
      category,
      count: entry.count,
      subcategories: [...entry.subcategories.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => {
      if (a.category === 'Uncategorized') return 1
      if (b.category === 'Uncategorized') return -1
      return a.category.localeCompare(b.category)
    })
}

/** Case-insensitive comparison used by category/subcategory filters. */
export const sameCategoryValue = (a: string | null | undefined, b: string | null | undefined) =>
  (a ?? '').trim().toLowerCase() === (b ?? '').trim().toLowerCase()
