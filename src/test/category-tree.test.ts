import { describe, expect, it } from 'vitest'
import { buildCategoryTree, sameCategoryValue } from '@/lib/categoryTree'

describe('buildCategoryTree', () => {
  it('groups rows by category and subcategory with counts sorted by name', () => {
    const tree = buildCategoryTree([
      { category: 'E-commerce', subcategory: 'Scooters' },
      { category: 'E-commerce', subcategory: 'Pet Supplies' },
      { category: 'E-commerce', subcategory: 'Pet Supplies' },
      { category: 'Real estate', subcategory: 'Residential Property' },
      { category: 'E-commerce', subcategory: null },
    ])

    expect(tree).toEqual([
      {
        category: 'E-commerce',
        count: 4,
        subcategories: [
          { name: 'Pet Supplies', count: 2 },
          { name: 'Scooters', count: 1 },
        ],
      },
      {
        category: 'Real estate',
        count: 1,
        subcategories: [{ name: 'Residential Property', count: 1 }],
      },
    ])
  })

  it('keeps rows without a category under Uncategorized, ordered last', () => {
    const tree = buildCategoryTree([
      { category: 'E-commerce', subcategory: 'Scooters' },
      { category: '', subcategory: '' },
      { category: '  ', subcategory: '  ' },
    ])

    expect(tree[0].category).toBe('E-commerce')
    expect(tree[1]).toEqual({ category: 'Uncategorized', count: 2, subcategories: [] })
  })

  it('ignores blank subcategories while keeping the category count', () => {
    const tree = buildCategoryTree([{ category: 'E-commerce', subcategory: '  ' }])
    expect(tree).toEqual([{ category: 'E-commerce', count: 1, subcategories: [] }])
  })
})

describe('sameCategoryValue', () => {
  it('matches filters case-insensitively and trims whitespace', () => {
    expect(sameCategoryValue(' E-Commerce ', 'e-commerce')).toBe(true)
    expect(sameCategoryValue(null, '')).toBe(true)
    expect(sameCategoryValue('Optics', 'Scooters')).toBe(false)
  })
})
