import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from '@/lib/router'
import { useTranslation } from 'react-i18next'
import { useTemplates, useCategories } from '@/hooks/useTemplates'
import ThemeCard, { ThemeCardSkeleton } from '@/components/ThemeCard'
import { ArrowUpRight } from '@/components/ui/icons'

const TemplatesSection = () => {
  const { data: categories } = useCategories()
  const { t } = useTranslation()
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const { data: templates, isLoading } = useTemplates({
    category: activeCategory || undefined,
    limit: 8,
  })

  const allCategories = t('templatesSection.allCategories')
  const categoryTabs = [allCategories, ...(categories || [])]

  return (
    <section className="relative overflow-hidden py-20 md:py-24 text-[#10140C]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(180deg, #FAFCF5 0%, #FAFCF5 100%)' }}
      />

      <div className="relative container mx-auto">
        {/* Heading */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#A0C213]/50 bg-[#D1FE17]/15 px-3 py-1.5 mb-5 text-[11px] font-medium tracking-wide text-[#2F4A0D]">
            {t('templatesSection.badge')}
          </span>
          <h2 className="font-slab font-bold text-3xl md:text-5xl text-[#10140C] tracking-tight mb-4 leading-[1.1]">
            {t('templatesSection.title1')} <span className="text-[#3F6212]">{t('templatesSection.title2')}</span>
          </h2>
          <p className="text-base text-[#626A5B] leading-[1.7]">
            {t('templatesSection.subtitle')}
          </p>
        </motion.div>

        {/* Category Tabs */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center gap-2.5 mb-12">
          {categoryTabs.map((tab) => {
            const active = (tab === allCategories && activeCategory === null) || activeCategory === tab
            return (
              <button
                key={tab}
                onClick={() => setActiveCategory(tab === allCategories ? null : tab)}
                className={`px-5 py-2.5 rounded-full text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 ${
                  active
                    ? 'btn-brand'
                    : 'bg-white text-[#10140C] border border-[#E4E8DA] hover:border-[#A0C213]/70 hover:text-[#2F4A0D]'
                }`}>
                {tab}
              </button>
            )
          })}
        </motion.div>

        {/* Theme Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-7xl mx-auto">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <ThemeCardSkeleton key={i} />)
            : templates?.slice(0, 8).map((template, index) => (
                <ThemeCard key={template.id} template={template} index={index} />
              ))}
        </div>

        {/* View More Button */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-10">
          <Link
            to="/templates"
            className="btn-brand-outline inline-flex items-center gap-2 px-8 py-3.5 font-semibold text-sm rounded-lg hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60">
            {t('templatesSection.viewMore')}
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

export default TemplatesSection
