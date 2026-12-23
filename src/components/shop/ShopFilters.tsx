import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { useCategoryTree } from '@/hooks/useTemplates'
import { sameCategoryValue } from '@/lib/categoryTree'
import { ChevronDown, ChevronRight } from '@/components/ui/icons'
import { useTranslation } from 'react-i18next'
import { useMemo, useState } from 'react'

export interface ShopFilterState {
  category: string | null
  subcategory: string | null
  minPrice: string
  maxPrice: string
  onSale: boolean
  sales: string[]
  rating: number | null
}

export const defaultFilters: ShopFilterState = {
  category: null,
  subcategory: null,
  minPrice: '',
  maxPrice: '',
  onSale: false,
  sales: [],
  rating: null,
}

const SALES_OPTIONS = [
  { value: 'none', label: 'filters.salesNone' },
  { value: 'low', label: 'filters.salesLow' },
  { value: 'medium', label: 'filters.salesMedium' },
  { value: 'high', label: 'filters.salesHigh' },
  { value: 'top', label: 'filters.salesTop' },
]

interface ShopFiltersProps {
  filters: ShopFilterState
  onChange: (next: ShopFilterState) => void
  totalCounts: Record<string, number>
}

const ShopFilters = ({ filters, onChange, totalCounts }: ShopFiltersProps) => {
  const { t } = useTranslation()
  const { data: categoryTree = [] } = useCategoryTree()
  const [priceMin, setPriceMin] = useState(filters.minPrice)
  const [priceMax, setPriceMax] = useState(filters.maxPrice)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    category: true,
    subcategory: true,
    price: true,
    onSale: true,
    sales: true,
    rating: true,
  })

  const parentList = useMemo(() => {
    const fromTree = categoryTree.map((node) => node.category)
    return fromTree.length > 0 ? fromTree : ['E-commerce', 'Real estate']
  }, [categoryTree])

  const allSubcategories = useMemo(() => {
    const merged = new Map<string, { name: string; count: number; category: string }>()
    for (const node of categoryTree) {
      for (const sub of node.subcategories) {
        const existing = merged.get(sub.name)
        if (existing) existing.count += sub.count
        else merged.set(sub.name, { name: sub.name, count: sub.count, category: node.category })
      }
    }
    return [...merged.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [categoryTree])

  const selectedCategoryNode = filters.category
    ? categoryTree.find((node) => sameCategoryValue(node.category, filters.category))
    : undefined
  const subcategoryOptions = selectedCategoryNode
    ? selectedCategoryNode.subcategories.map((sub) => ({ ...sub, category: selectedCategoryNode.category }))
    : allSubcategories

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  const setCategory = (category: string | null) => {
    if (category === null) {
      onChange({ ...filters, category: null, subcategory: null })
      return
    }
    const node = categoryTree.find((entry) => sameCategoryValue(entry.category, category))
    const keepSubcategory =
      !!filters.subcategory && !!node?.subcategories.some((sub) => sameCategoryValue(sub.name, filters.subcategory))
    onChange({ ...filters, category, subcategory: keepSubcategory ? filters.subcategory : null })
  }

  const setSubcategory = (subcategory: string | null, parentCategory?: string) => {
    onChange({
      ...filters,
      subcategory,
      category: subcategory ? parentCategory ?? filters.category : filters.category,
    })
  }

  const submitPrice = (e: React.FormEvent) => {
    e.preventDefault()
    onChange({ ...filters, minPrice: priceMin, maxPrice: priceMax })
  }

  const toggleSales = (value: string) => {
    const next = filters.sales.includes(value)
      ? filters.sales.filter((s) => s !== value)
      : [...filters.sales, value]
    onChange({ ...filters, sales: next })
  }

  return (
    <aside className="w-full">
      {/* Category */}
      <div className="border-b border-gray-200 pb-4 mb-4">
        <button
          onClick={() => toggleSection('category')}
          className="flex items-center justify-between w-full mb-3">
          <h3 className="text-sm font-bold text-gray-900">{t('filters.category')}</h3>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openSections.category ? '' : '-rotate-90'}`} />
        </button>
        {openSections.category && (
          <ul className="flex flex-col gap-0.5">
            <li>
              <button
                onClick={() => setCategory(null)}
                className={`w-full flex items-center justify-between px-2 py-1.5 text-sm transition-colors ${
                  !filters.category ? 'font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'
                }`}>
                <span>{t('filters.allCategories')}</span>
                <span className="text-xs text-gray-400">{totalCounts.__all ?? 0}</span>
              </button>
            </li>
            {parentList.map((cat) => {
              const treeCount = categoryTree.find((node) => sameCategoryValue(node.category, cat))?.count
              return (
                <li key={cat}>
                  <button
                    onClick={() => setCategory(cat)}
                    className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 text-sm transition-colors ${
                      sameCategoryValue(filters.category, cat) ? 'font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'
                    }`}>
                    <span>{cat}</span>
                    <span className="text-xs text-gray-400">{treeCount ?? totalCounts[cat] ?? 0}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* Subcategory */}
      {subcategoryOptions.length > 0 && (
        <div className="border-b border-gray-200 pb-4 mb-4">
          <button
            onClick={() => toggleSection('subcategory')}
            className="flex items-center justify-between w-full mb-3">
            <h3 className="text-sm font-bold text-gray-900">{t('filters.subcategory')}</h3>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openSections.subcategory ? '' : '-rotate-90'}`} />
          </button>
          {openSections.subcategory && (
            <ul className="flex flex-col gap-0.5">
              <li>
                <button
                  onClick={() => setSubcategory(null)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 text-sm transition-colors ${
                    !filters.subcategory ? 'font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'
                  }`}>
                  <span>{t('filters.allSubcategories')}</span>
                </button>
              </li>
              {subcategoryOptions.map((sub) => (
                <li key={`${sub.category}:${sub.name}`}>
                  <button
                    onClick={() => setSubcategory(sub.name, sub.category)}
                    className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 text-sm transition-colors text-left ${
                      sameCategoryValue(filters.subcategory, sub.name) ? 'font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'
                    }`}>
                    <span className="truncate">{sub.name}</span>
                    <span className="text-xs text-gray-400">{sub.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Price */}
      <div className="border-b border-gray-200 pb-4 mb-4">
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full mb-3">
          <h3 className="text-sm font-bold text-gray-900">{t('filters.price')}</h3>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openSections.price ? '' : '-rotate-90'}`} />
        </button>
        {openSections.price && (
          <form onSubmit={submitPrice} className="flex items-center gap-2">
            <div className="flex-1">
              <Input
                type="number"
                min={0}
                placeholder={t('filters.priceMin')}
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="h-9 text-sm border-gray-300"
              />
            </div>
            <span className="text-gray-400 text-sm">-</span>
            <div className="flex-1">
              <Input
                type="number"
                min={0}
                placeholder={t('filters.priceMax')}
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="h-9 text-sm border-gray-300"
              />
            </div>
            <button
              type="submit"
              className="w-9 h-9 shrink-0 rounded bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors">
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </form>
        )}
      </div>

      {/* On Sale */}
      <div className="border-b border-gray-200 pb-4 mb-4">
        <button
          onClick={() => toggleSection('onSale')}
          className="flex items-center justify-between w-full mb-3">
          <h3 className="text-sm font-bold text-gray-900">{t('filters.onSale')}</h3>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openSections.onSale ? '' : '-rotate-90'}`} />
        </button>
        {openSections.onSale && (
          <label className="flex items-center gap-2.5 cursor-pointer">
            <Checkbox
              checked={filters.onSale}
              onCheckedChange={(v) => onChange({ ...filters, onSale: v === true })}
            />
            <span className="text-sm text-gray-600">{t('filters.yes')}</span>
          </label>
        )}
      </div>

      {/* Sales */}
      <div className="border-b border-gray-200 pb-4 mb-4">
        <button
          onClick={() => toggleSection('sales')}
          className="flex items-center justify-between w-full mb-3">
          <h3 className="text-sm font-bold text-gray-900">{t('filters.sales')}</h3>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openSections.sales ? '' : '-rotate-90'}`} />
        </button>
        {openSections.sales && (
          <ul className="flex flex-col gap-1">
            {SALES_OPTIONS.map((opt) => (
              <li key={opt.value}>
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="flex items-center gap-2.5">
                    <Checkbox
                      checked={filters.sales.includes(opt.value)}
                      onCheckedChange={() => toggleSales(opt.value)}
                    />
                    <span className="text-sm text-gray-600">{t(opt.label)}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Rating */}
      <div className="border-b border-gray-200 pb-4 mb-4">
        <button
          onClick={() => toggleSection('rating')}
          className="flex items-center justify-between w-full mb-3">
          <h3 className="text-sm font-bold text-gray-900">{t('filters.rating')}</h3>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openSections.rating ? '' : '-rotate-90'}`} />
        </button>
        {openSections.rating && (
          <ul className="flex flex-col gap-1">
            <li>
              <label className="flex items-center gap-2.5 cursor-pointer py-1">
                <input
                  type="radio"
                  name="rating"
                  checked={filters.rating === null}
                  onChange={() => onChange({ ...filters, rating: null })}
                  className="w-4 h-4 accent-orange-500"
                />
                <span className="text-sm text-gray-600">{t('filters.showAll')}</span>
              </label>
            </li>
            {[4, 3, 2, 1].map((r) => (
              <li key={r}>
                <label className="flex items-center gap-2.5 cursor-pointer py-1">
                  <input
                    type="radio"
                    name="rating"
                    checked={filters.rating === r}
                    onChange={() => onChange({ ...filters, rating: r })}
                    className="w-4 h-4 accent-orange-500"
                  />
                  <span className="text-sm text-gray-600">{t('filters.starsAndHigher', { count: r })}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}

export default ShopFilters
