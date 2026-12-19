import { Link } from '@/lib/router'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Layers,
  LayoutGrid,
  PanelsTopLeft,
  Pencil,
  ShoppingBag,
  Users,
} from '@/components/ui/icons'
import { useTranslation } from 'react-i18next'

const categoriesData = [
  {
    title: 'SaaS',
    descKey: 'categories.saasDesc',
    art: '/category-art/saas-cloud.webp',
    Icon: Layers,
  },
  {
    title: 'Portfolio',
    descKey: 'categories.portfolioDesc',
    art: '/category-art/portfolio-sites.webp',
    Icon: PanelsTopLeft,
  },
  {
    title: 'Business',
    descKey: 'categories.businessDesc',
    art: '/category-art/business-growth.webp',
    Icon: Building2,
  },
  {
    title: 'Agency',
    descKey: 'categories.agencyDesc',
    art: '/category-art/agency-team.webp',
    Icon: Users,
  },
  {
    title: 'E-Commerce',
    descKey: 'categories.ecommerceDesc',
    art: '/category-art/ecommerce-bag.webp',
    Icon: ShoppingBag,
  },
  {
    title: 'Blogging',
    descKey: 'categories.bloggingDesc',
    art: '/category-art/blogging-layout.webp',
    Icon: Pencil,
  },
]

const CategoryCard = ({ category, index }: { category: (typeof categoriesData)[number]; index: number }) => {
  const { t } = useTranslation()
  const categoryHref = `/templates?category=${encodeURIComponent(category.title)}`
  const Icon = category.Icon

  return (
    <motion.article
      initial={false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative isolate min-h-[196px] overflow-hidden rounded-[24px] border border-[#eee2d5] bg-[#fef9f7] shadow-[0_8px_24px_-20px_rgba(54,29,18,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-[#e9b18f] hover:shadow-[0_18px_36px_-24px_rgba(209,91,42,0.35)] motion-reduce:transform-none motion-reduce:transition-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(75% 85% at 100% 100%, rgba(239,122,82,0.12), transparent 68%)' }}
      />

      <img
        src={category.art}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        width={240}
        height={180}
        className="pointer-events-none absolute bottom-0 right-0 z-0 h-[78%] w-[43%] object-contain object-bottom transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none rtl:left-0 rtl:right-auto rtl:object-left-bottom"
      />

      <div className="relative z-10 flex min-h-[196px] flex-col items-start p-5 sm:p-6">
        <Link
          to={categoryHref}
          className="mb-3 flex w-full min-w-0 items-center justify-between gap-3 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d] focus-visible:ring-offset-2"
        >
          <span className="flex min-w-0 items-center gap-3">
            <Icon className="h-6 w-6 shrink-0 text-[#e85a2d]" aria-hidden="true" />
            <h3 className="truncate font-slab text-lg font-bold leading-snug text-[#1d1714] sm:text-xl">
              {category.title}
            </h3>
          </span>
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#f0e5dc] bg-white/70 text-[#1d1714] transition-colors group-hover:border-[#e85a2d]/40 group-hover:text-[#e85a2d]">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>

        <p className="mb-4 max-w-[68%] text-sm leading-relaxed text-[#5f5651]">
          {t(category.descKey)}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
          <Link
            to={`/templates?category=${encodeURIComponent(category.title)}&sort=newest`}
            className="rounded-sm font-semibold text-[#a83217] transition-colors hover:text-[#76291c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d] focus-visible:ring-offset-2"
          >
            {t('categories.newest')}
          </Link>
          <span className="h-3 w-px bg-[#e6d9ce]" aria-hidden="true" />
          <Link
            to={`/templates?category=${encodeURIComponent(category.title)}&sort=bestsellers`}
            className="rounded-sm font-semibold text-[#a83217] transition-colors hover:text-[#76291c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d] focus-visible:ring-offset-2"
          >
            {t('categories.bestsellers')}
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

const CategoriesSection = () => {
  const { t } = useTranslation()
  return (
    <section id="catalog" className="relative overflow-hidden bg-[#fcf6f1] py-14 pb-40 text-[#211815] sm:py-18 sm:pb-24 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#f4d3b5]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 h-[28rem] w-[28rem] rounded-full bg-[#f7e9d8]/60 blur-3xl"
      />

      <div className="relative container mx-auto max-w-7xl">
        <div className="mb-9 grid items-center gap-6 sm:mb-12 md:grid-cols-12 md:gap-8 lg:mb-14">
          <div className="md:col-span-7">
            <motion.span
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ef7a52]/25 bg-white/65 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#c4471f] shadow-sm sm:mb-5"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              {t('categories.badge')}
            </motion.span>
            <motion.h2
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 }}
              className="font-serif text-[clamp(2.7rem,4.5vw,4.9rem)] font-bold leading-[0.98] tracking-[-0.045em] text-[#241713]"
            >
              {t('categories.title1')}
              <br className="hidden md:block" />{' '}
              <span className="relative inline-block text-[#e85a2d]">
                {t('categories.title2')}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-[#e85a2d]/80"
                />
              </span>
              {' '}
              {t('categories.title3')}
            </motion.h2>
            <motion.p
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-[#655a53] sm:mt-6 sm:text-lg"
            >
              {t('categories.subtitle')}
            </motion.p>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] md:col-span-5 md:mx-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[12%] rounded-full bg-[#f4cba3]/35 blur-3xl"
            />
            <img
              src="/category-art/hero-laptop-plant.webp"
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              width={800}
              height={500}
              className="relative z-10 mx-auto h-[190px] w-full object-contain sm:h-[250px] md:h-[280px] lg:h-[340px]"
            />
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {categoriesData.map((category, index) => (
            <CategoryCard key={category.title} category={category} index={index} />
          ))}
        </div>

        <motion.div
          initial={false}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-9 flex items-center gap-3 sm:mt-12 sm:gap-8"
        >
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-r from-transparent via-[#e5b29a]/70 to-[#e5b29a]/80"
          />
          <Link
            to="/templates"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-14px_rgba(181,53,28,0.75)] transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d] focus-visible:ring-offset-2 sm:px-9 sm:text-base"
            style={{ background: 'linear-gradient(105deg, #211310 0%, #3c1b15 62%, #a6381e 100%)' }}
          >
            {t('categories.viewAll')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-transparent via-[#e5b29a]/70 to-[#e5b29a]/80"
          />
        </motion.div>
      </div>
    </section>
  )
}

export default CategoriesSection
