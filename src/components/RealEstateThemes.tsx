import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Building2 } from '@/components/ui/icons'
import { Link } from '@/lib/router'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { listTemplates } from '@/server/functions/templates'
import type { Template } from '@/hooks/useTemplates'
import ThemeCard, { ThemeCardSkeleton } from '@/components/ThemeCard'
import { selectRealEstateTemplates } from '@/lib/realEstateTemplates'

const RealEstateThemes = () => {
  const { t } = useTranslation()
  const { data: rows, isLoading } = useQuery({
    queryKey: ['real-estate-themes'],
    queryFn: async () => {
      const all = (await listTemplates({ data: { limit: 100 } })) as Template[]
      return selectRealEstateTemplates(all)
    },
  })

  const templates = useMemo(() => rows ?? [], [rows])

  if (!isLoading && templates.length === 0) return null

  return (
    <section className="relative overflow-hidden paper-lines py-20 md:py-24 text-[#111111]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(80% 50% at 50% 100%, rgba(239,122,82,0.04) 0%, rgba(239,122,82,0) 55%)',
        }}
      />

      <div className="relative container mx-auto z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 rounded-full border border-[#e85a2d]/25 bg-[#e85a2d]/5 px-3 py-1.5 mb-6 text-[11px] font-medium tracking-wide text-[#e85a2d]/90">
              <Building2 className="w-3.5 h-3.5" />
              {t('realestate.badge')}
            </motion.div>

            <motion.h2
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.06 }}
              className="font-slab font-bold text-3xl md:text-5xl text-[#111111] leading-[1.08] tracking-tight mb-4">
              {t('realestate.title1')} <span className="text-[#e85a2d]">{t('realestate.title2')}</span>
            </motion.h2>

            <motion.p
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.12 }}
              className="text-base text-[#787774] max-w-xl mx-auto leading-relaxed">
              {t('realestate.subtitle')}
            </motion.p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => <ThemeCardSkeleton key={i} />)
              : templates.map((template, index) => (
                  <ThemeCard key={template.id} template={template} index={index} />
                ))}
          </div>

          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-center mt-10">
            <Link
              to="/templates?category=Real%20Estate"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#e85a2d] text-white font-semibold text-sm rounded-lg hover:bg-[#d94523] transition-colors shadow-[0_0_30px_-8px_rgba(232,90,45,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d]/50">
              {t('realestate.viewAll')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default RealEstateThemes
