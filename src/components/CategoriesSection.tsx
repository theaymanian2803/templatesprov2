import { Link } from '@/lib/router'
import { motion } from 'framer-motion'
import { BotanicalCorner } from '@/components/botanical/Botanical'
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
      className="group relative isolate min-h-[196px] overflow-hidden rounded-[24px] border border-[#E1E9D4] bg-[#FDFEF9] shadow-[0_8px_24px_-20px_rgba(30,42,20,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-[#A0C213] hover:shadow-[0_18px_36px_-24px_rgba(110,140,20,0.45)] motion-reduce:transform-none motion-reduce:transition-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(75% 85% at 100% 100%, rgba(160,194,19,0.16), transparent 68%)' }}
      />

      <img
        src={category.art}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        width={240}
        height={180}
        style={{ filter: 'hue-rotate(46deg) saturate(1.08) brightness(1.02)' }}
        className="pointer-events-none absolute bottom-0 right-0 z-0 h-[78%] w-[43%] object-contain object-bottom transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none rtl:left-0 rtl:right-auto rtl:object-left-bottom"
      />

      <div className="relative z-10 flex min-h-[196px] flex-col items-start p-5 sm:p-6">
        <Link
          to={categoryHref}
          className="mb-3 flex w-full min-w-0 items-center justify-between gap-3 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600] focus-visible:ring-offset-2"
        >
          <span className="flex min-w-0 items-center gap-3">
            <Icon className="h-6 w-6 shrink-0 text-[#3F6212]" aria-hidden="true" />
            <h3 className="truncate font-slab text-lg font-bold leading-snug text-[#141A0F] sm:text-xl">
              {category.title}
            </h3>
          </span>
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE7C9] bg-white/80 text-[#141A0F] transition-colors group-hover:border-[#A0C213] group-hover:bg-[#D1FE17] group-hover:text-[#0f140b]">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>

        <p className="mb-4 max-w-[68%] text-sm leading-relaxed text-[#5F6657]">
          {t(category.descKey)}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
          <Link
            to={`/templates?category=${encodeURIComponent(category.title)}&sort=newest`}
            className="rounded-sm font-semibold text-[#3F6212] transition-colors hover:text-[#243B09] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600] focus-visible:ring-offset-2"
          >
            {t('categories.newest')}
          </Link>
          <span className="h-3 w-px bg-[#D8E3C5]" aria-hidden="true" />
          <Link
            to={`/templates?category=${encodeURIComponent(category.title)}&sort=bestsellers`}
            className="rounded-sm font-semibold text-[#3F6212] transition-colors hover:text-[#243B09] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600] focus-visible:ring-offset-2"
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
    <section id="catalog" className="relative overflow-hidden bg-[#F6F9EC] py-14 pb-40 text-[#141A0F] sm:py-18 sm:pb-24 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#D1FE17]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 h-[28rem] w-[28rem] rounded-full bg-[#E9F7C8]/70 blur-3xl"
      />

      {/* Plants peeking in from the section corners */}
      <BotanicalCorner
        art="vine"
        position="top-right"
        className="pointer-events-none hidden w-[210px] opacity-75 lg:block"
      />
      <BotanicalCorner
        art="sprig"
        position="bottom-left"
        className="pointer-events-none hidden w-[150px] opacity-55 lg:block"
      />

      <div className="relative z-10 container mx-auto max-w-7xl">
        <div className="mb-9 grid items-center gap-6 sm:mb-12 md:grid-cols-12 md:gap-8 lg:mb-14">
          <div className="md:col-span-7">
            <motion.span
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C7E06A] bg-[#F4FFD6] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#2F4A0D] shadow-[inset_0_0_0.7rem_rgba(209,254,23,0.45)] sm:mb-5"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              {t('categories.badge')}
            </motion.span>
            <motion.h2
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 }}
              className="font-slab text-[clamp(2.7rem,4.5vw,4.9rem)] font-bold leading-[0.98] tracking-[-0.045em] text-[#141A0F]"
            >
              {t('categories.title1')}
              <br className="hidden md:block" />{' '}
              <span className="relative isolate inline-block">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-[-0.06em] bottom-[0.07em] -z-10 h-[0.32em] -rotate-[0.8deg] rounded-sm bg-[#D1FE17]"
                />
                {t('categories.title2')}
              </span>
              {' '}
              {t('categories.title3')}
            </motion.h2>
            <motion.p
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-[#5F6657] sm:mt-6 sm:text-lg"
            >
              {t('categories.subtitle')}
            </motion.p>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] md:col-span-5 md:mx-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[12%] rounded-full bg-[#D1FE17]/35 blur-3xl"
            />
            <img
              src="/category-art/hero-laptop-plant.webp"
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              width={800}
              height={500}
              style={{ filter: 'hue-rotate(48deg) saturate(1.05) brightness(1.02)' }}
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
            className="h-px flex-1 bg-gradient-to-r from-transparent via-[#B7D65A]/70 to-[#B7D65A]/80"
          />
          <Link
            to="/templates"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-full px-6 py-3.5 text-sm font-bold text-[#D1FE17] shadow-[0_12px_28px_-14px_rgba(15,20,11,0.6)] transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600] focus-visible:ring-offset-2 sm:px-9 sm:text-base"
            style={{ background: 'linear-gradient(105deg, #0f140b 0%, #1f2c12 62%, #3b5206 100%)' }}
          >
            {t('categories.viewAll')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-transparent via-[#B7D65A]/70 to-[#B7D65A]/80"
          />
        </motion.div>
      </div>
    </section>
  )
}

export default CategoriesSection
