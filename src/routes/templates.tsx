import { createFileRoute } from '@tanstack/react-router'
import ShopFilters, { ShopFilterState, defaultFilters } from '@/components/shop/ShopFilters'
import ShopProductCard from '@/components/shop/ShopProductCard'
import ShopPromoBanner from '@/components/shop/ShopPromoBanner'
import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Skeleton } from '@/components/ui/skeleton'
import { Template, useSearchCatalog } from '@/hooks/useTemplates'
import { Filter, LayoutGrid, List, Search, SlidersHorizontal, X } from '@/components/ui/icons'
import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from '@/lib/router'
import { seoHead } from '@/lib/site'

const ITEMS_PER_PAGE = 10

type SortOption = 'best_match' | 'best_sellers' | 'newest' | 'best_rated' | 'trending' | 'price'
type ViewMode = 'list' | 'grid'

const Templates = () => {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category')
  const initialSubcategory = searchParams.get('subcategory')
  const initialQuery = searchParams.get('q') ?? ''

  const [filters, setFilters] = useState<ShopFilterState>(() => ({
    ...defaultFilters,
    category: initialCategory,
    subcategory: initialSubcategory,
  }))
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10))
  const [sortBy, setSortBy] = useState<SortOption>('best_match')
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  useEffect(() => {
    setPage(1)
  }, [filters, searchQuery, sortBy])

  const catalogParams = useMemo(
    () => ({
      category: filters.category,
      subcategory: filters.subcategory,
      query: searchQuery.trim() || undefined,
      minPrice: filters.minPrice ? parseFloat(filters.minPrice) : undefined,
      maxPrice: filters.maxPrice ? parseFloat(filters.maxPrice) : undefined,
      onSale: filters.onSale,
      rating: filters.rating,
      sales: filters.sales,
      sort: sortBy,
      page,
      pageSize: ITEMS_PER_PAGE,
    }),
    [filters, searchQuery, sortBy, page],
  )

  const { data: catalog, isLoading } = useSearchCatalog(catalogParams)

  const pagedTemplates = (catalog?.data ?? []) as Template[]
  const totalCount = catalog?.total ?? 0
  const totalPages = catalog?.totalPages ?? 1
  const currentPage = catalog?.page ?? 1
  const categoryCounts: Record<string, number> = catalog?.categoryCounts ?? { __all: 0 }

  // Sync URL when filters/search change
  useEffect(() => {
    const params: Record<string, string> = {}
    if (filters.category) params.category = filters.category
    if (filters.subcategory) params.subcategory = filters.subcategory
    if (searchQuery.trim()) params.q = searchQuery.trim()
    if (currentPage > 1) params.page = currentPage.toString()
    setSearchParams(params, { replace: true })
  }, [filters.category, filters.subcategory, searchQuery, currentPage, setSearchParams])

  const clearAll = () => {
    setFilters({ ...defaultFilters })
    setSearchQuery('')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
  }

  const handlePageChange = (p: number) => {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = []
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (currentPage > 3) pages.push('ellipsis')
      const start = Math.max(2, currentPage - 1)
      const end = Math.min(totalPages - 1, currentPage + 1)
      for (let i = start; i <= end; i++) pages.push(i)
      if (currentPage < totalPages - 2) pages.push('ellipsis')
      pages.push(totalPages)
    }
    return pages
  }

  const breadcrumbText = useMemo(() => {
    const parts = []
    if (searchQuery.trim()) parts.push(t('templatesPage.termWithQuery', { query: searchQuery.trim() }))
    if (filters.category) parts.push(filters.category)
    if (filters.subcategory) parts.push(filters.subcategory)
    return parts.length > 0 ? parts.join(' / ') : t('templatesPage.allCategories')
  }, [searchQuery, filters.category, filters.subcategory, t])

  const hasActiveFilters = filters.category || filters.subcategory || searchQuery.trim() || filters.minPrice || filters.maxPrice || filters.onSale || filters.sales.length > 0 || filters.rating !== null

  // Mobile filter drawer: Escape closes it and the page behind cannot scroll.
  useEffect(() => {
    if (!mobileFiltersOpen) return
    const previousOverflow = document.body.style.overflow
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileFiltersOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileFiltersOpen])

  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      <div className="pt-5 pb-20">
        <div className="container mx-auto max-w-[1400px]">
          {/* Full-width search bar */}
          <div className="mb-6">
            <form onSubmit={handleSearch} className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('templatesPage.searchPlaceholder')}
                className="flex-1 h-12 px-4 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label={t('templatesPage.clearSearch', { defaultValue: 'Clear search' })}
                  onClick={() => setSearchQuery('')}
                  className="px-3 py-2 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="btn-brand h-12 px-8 font-semibold text-sm flex items-center gap-2">
                <Search className="w-4 h-4" />
                {t('templatesPage.search')}
              </button>
            </form>
          </div>

          {/* Breadcrumb subtitle */}
          <div className="mb-6">
            <p className="text-sm text-gray-600">{t('templatesPage.websitesAndTemplates', { breadcrumb: breadcrumbText })}</p>
          </div>

          {/* Filter & Refine header */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pb-4 border-b border-gray-200 mb-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-2 border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50">
                <Filter className="w-4 h-4" />
                {t('templatesPage.filterRefine')}
                {hasActiveFilters && (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-500 text-white text-[10px] font-bold">
                    !
                  </span>
                )}
              </button>
              <span className="hidden lg:flex items-center gap-2 text-sm font-semibold text-gray-900">
                <Filter className="w-4 h-4" />
                {t('templatesPage.filterRefine')}
              </span>
            </div>

            <div className="flex w-full min-w-0 flex-wrap items-center gap-3 lg:w-auto lg:flex-nowrap">
              <span className="text-xs text-gray-500 hidden xl:block">{t('templatesPage.priceDisclaimer')}</span>
              {/* View toggle */}
              <div className="flex shrink-0 items-center gap-1 border border-gray-300 rounded overflow-hidden">
                <button
                type="button"
                aria-pressed={viewMode === 'list'}
                aria-label={t('templatesPage.listView', { defaultValue: 'List view' })}
                onClick={() => setViewMode('list')}
                className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-gradient-to-b from-[#d95427] to-[#a93410] text-white' : 'text-gray-500 hover:bg-[#fff2ea] hover:text-[#b83d18]'}`}>
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                aria-label={t('templatesPage.gridView', { defaultValue: 'Grid view' })}
                onClick={() => setViewMode('grid')}
                className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-gradient-to-b from-[#d95427] to-[#a93410] text-white' : 'text-gray-500 hover:bg-[#fff2ea] hover:text-[#b83d18]'}`}>
                <LayoutGrid className="w-4 h-4" />
              </button>
              </div>
              {/* Sort buttons */}
              <div className="flex w-full min-w-0 flex-wrap items-center gap-1 rounded border border-gray-300 sm:w-auto sm:flex-1 lg:flex-none lg:flex-nowrap">
                {(['best_match', 'best_sellers', 'newest', 'best_rated', 'trending', 'price'] as SortOption[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={sortBy === opt}
                    onClick={() => setSortBy(opt)}
                    className={`shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
                      sortBy === opt ? 'bg-gradient-to-b from-[#d95427] to-[#a93410] text-white' : 'bg-white text-gray-700 hover:bg-[#fff2ea] hover:text-[#b83d18]'
                    }`}>
                    {opt === 'best_match' ? t('templatesPage.sortBestMatch') : opt === 'best_sellers' ? t('templatesPage.sortBestSellers') : opt === 'newest' ? t('templatesPage.sortNewest') : opt === 'best_rated' ? t('templatesPage.sortBestRated') : opt === 'trending' ? t('templatesPage.sortTrending') : t('templatesPage.sortPrice')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Two-column layout */}
          <div className="flex gap-8">
            {/* Left sidebar */}
            <div className="hidden lg:block w-64 shrink-0">
              <div className="sticky top-24">
                <ShopFilters
                  filters={filters}
                  onChange={setFilters}
                  totalCounts={categoryCounts}
                />
                {hasActiveFilters && (
                  <button
                    onClick={clearAll}
                    className="btn-brand-outline mt-4 w-full py-2 text-sm font-medium rounded">
                    {t('templatesPage.clearAllFilters')}
                  </button>
                )}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              {/* Results count with breadcrumb links */}
              <div className="mb-4 text-sm text-gray-600">
                <span className="font-bold text-gray-900">{totalCount}</span>{' '}
                {t('templatesPage.itemsIn', { count: totalCount })}{' '}
                <button
                  type="button"
                  onClick={() => setFilters({ ...filters, category: null, subcategory: null })}
                  className="inline-flex min-h-6 items-center py-1 -my-1 text-[#b83d18] hover:underline">
                  {t('templatesPage.allCategories')}
                </button>
                {filters.category && <> / <span className="text-gray-900">{filters.category}</span></>}
                {filters.subcategory && <> / <span className="text-gray-900">{filters.subcategory}</span></>}
                {searchQuery && <> <span className="text-gray-500">{t('templatesPage.termWithQuery', { query: searchQuery })}</span></>}
                {hasActiveFilters && (
                  <button onClick={clearAll} className="ml-2 text-[#b83d18] hover:underline">
                    {t('templatesPage.clearAll')}
                  </button>
                )}
              </div>

              {isLoading ? (
                <div className="flex flex-col gap-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex flex-col md:flex-row bg-white border border-gray-200 rounded-lg p-4 gap-4">
                      <Skeleton className="w-full md:w-[280px] aspect-[16/10] rounded shrink-0" />
                      <div className="flex-1 space-y-3">
                        <Skeleton className="h-5 w-2/3" />
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-3/5" />
                      </div>
                      <div className="w-full md:w-[200px] space-y-3 shrink-0">
                        <Skeleton className="h-6 w-16 md:ml-auto" />
                        <Skeleton className="h-4 w-20 md:ml-auto" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : pagedTemplates.length > 0 ? (
                viewMode === 'list' ? (
                  <div className="flex flex-col gap-4">
                    {pagedTemplates.map((template, index) => (
                      <div key={template.id} className="flex flex-col gap-4">
                        {index === 1 && <ShopPromoBanner />}
                        <ShopProductCard template={template} query={searchQuery} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {pagedTemplates.map((template, index) => (
                      <div key={template.id} className="contents">
                        {index === 1 && <div className="sm:col-span-2 lg:col-span-3"><ShopPromoBanner /></div>}
                        <ShopProductCard template={template} query={searchQuery} cardView />
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center py-24 border border-dashed border-gray-300 rounded-lg bg-gray-50 text-center">
                  <LayoutGrid className="w-10 h-10 text-gray-400 mb-3" />
                  <h3 className="text-base font-bold text-gray-900 mb-1">{t('templatesPage.noItems')}</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    {t('templatesPage.noItemsDesc')}
                  </p>
                  <Button onClick={clearAll} size="sm" variant="outline">
                    <SlidersHorizontal className="w-4 h-4 mr-1" />
                    {t('templatesPage.resetFilters')}
                  </Button>
                </div>
              )}

              {/* Pagination */}
              {totalCount > 0 && totalPages > 1 && (
                <div className="mt-10 pt-6 border-t border-gray-200">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                          className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                      </PaginationItem>
                      {getPageNumbers().map((p, idx) => (
                        <PaginationItem key={idx}>
                          {p === 'ellipsis' ? (
                            <PaginationEllipsis />
                          ) : (
                            <PaginationLink
                              onClick={() => handlePageChange(p)}
                              isActive={currentPage === p}
                              className="cursor-pointer">
                              {p}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ))}
                      <PaginationItem>
                        <PaginationNext
                          onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                          className={
                            currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[60] lg:hidden bg-black/50"
          onClick={() => setMobileFiltersOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('templatesPage.filterRefine')}
            className="absolute top-0 left-0 h-full w-80 max-w-[85vw] bg-white p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
              <h2 className="font-bold text-gray-900">{t('templatesPage.filterRefine')}</h2>
              <button
                type="button"
                aria-label={t('common.close', { defaultValue: 'Close' })}
                onClick={() => setMobileFiltersOpen(false)}
                className="w-9 h-9 rounded flex items-center justify-center hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <ShopFilters filters={filters} onChange={setFilters} totalCounts={categoryCounts} />
            {hasActiveFilters && (
              <button
                onClick={clearAll}
                className="btn-brand-outline w-full mt-3 py-2 text-sm font-medium rounded">
                {t('templatesPage.clearAllFilters')}
              </button>
            )}
            <Button
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full mt-4 h-11 font-semibold">
              {t('templatesPage.showResults', { count: totalCount })}
            </Button>
          </div>
        </div>
      )}

      <Footer />
    </main>
  )
}

export const Route = createFileRoute('/templates')({
  component: Templates,
  head: () =>
    seoHead({
      title: 'Templates',
      description: 'Parcourez le catalogue de templates web premium et de code source.',
      path: '/templates',
    }),
})
