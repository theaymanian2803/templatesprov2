import { motion } from 'framer-motion'
import {
  ArrowRight,
  Layers,
  MonitorSmartphone,
  Settings,
  ShieldCheck,
  Zap,
} from '@/components/ui/icons'
import { Link } from '@/lib/router'
import { useTranslation } from 'react-i18next'
import { useTemplates } from '@/hooks/useTemplates'
import FreeGiftBadge from '@/components/FreeGiftBadge'
import { BotanicalCorner } from '@/components/botanical/Botanical'

const HIGHLIGHTS = [
  { key: 'unique.modern', icon: Zap },
  { key: 'unique.responsive', icon: MonitorSmartphone },
  { key: 'unique.customizable', icon: Settings },
  { key: 'unique.reliable', icon: ShieldCheck },
] as const

const CARD_SIZES = '(min-width: 1024px) 210px, 45vw'

const UniqueThemesBanner = () => {
  const { data: templates, isLoading } = useTemplates({ limit: 6 })
  const { t } = useTranslation()

  return (
    <section className="relative overflow-hidden py-16 text-[#141A0F] md:py-24">
      <div className="container mx-auto px-4">
        <div className="unique-panel relative mx-auto max-w-7xl overflow-hidden rounded-[24px] border border-[#E1E9D4] shadow-[0_36px_90px_-56px_rgba(34,58,14,0.5)]">
          {/* Extra foliage tucked into the top-right corner */}
          <BotanicalCorner
            art="sprig"
            position="top-right"
            className="pointer-events-none hidden w-[160px] opacity-80 sm:block"
          />
          {/* Curved lime corner shapes */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 280"
            className="unique-ribbon unique-ribbon--top">
            <defs>
              <linearGradient id="unique-ribbon-top-grad" x1="0.15" y1="0" x2="0.85" y2="1">
                <stop offset="0" stopColor="#e9ff8a" />
                <stop offset="0.45" stopColor="#a0c213" />
                <stop offset="1" stopColor="#5f7a00" />
              </linearGradient>
            </defs>
            <path
              d="M196 0H374C338 70 214 118 108 150C58 166 20 202 0 258L0 148C28 124 54 98 88 70C122 42 158 18 196 0Z"
              fill="url(#unique-ribbon-top-grad)"
            />
            <path
              d="M188 12C154 30 122 54 94 78C66 102 38 128 10 152"
              fill="none"
              stroke="#f4ffcf"
              strokeOpacity="0.55"
              strokeWidth="2.5"
            />
            <path
              d="M214 10C176 34 142 60 112 86C82 112 48 142 10 176"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.3"
              strokeWidth="9"
            />
          </svg>
          {/* Potted plant prop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 220"
            className="unique-plant">
            <defs>
              <linearGradient id="unique-leaf-dark" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#2f5d27" />
                <stop offset="1" stopColor="#6d9e45" />
              </linearGradient>
              <linearGradient id="unique-leaf-mid" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#3f7330" />
                <stop offset="1" stopColor="#86b85a" />
              </linearGradient>
              <linearGradient id="unique-leaf-light" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#4f8438" />
                <stop offset="1" stopColor="#a3cd74" />
              </linearGradient>
              <linearGradient id="unique-pot-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fbfff0" />
                <stop offset="0.55" stopColor="#eef5df" />
                <stop offset="1" stopColor="#dbe5c8" />
              </linearGradient>
            </defs>
            <ellipse cx="92" cy="210" rx="52" ry="8" fill="#8a5638" opacity="0.18" />
            <path d="M90 154C84 108 62 66 24 40C58 50 86 88 98 150Z" fill="url(#unique-leaf-dark)" />
            <path d="M92 154C92 100 102 52 136 18C114 60 110 106 108 154Z" fill="url(#unique-leaf-mid)" />
            <path d="M94 154C116 118 146 96 176 90C144 112 124 136 112 160Z" fill="url(#unique-leaf-light)" />
            <path d="M88 154C64 128 38 116 6 118C40 126 68 144 80 162Z" fill="url(#unique-leaf-mid)" />
            <path d="M92 154C98 116 116 82 148 56C122 90 112 124 106 156Z" fill="url(#unique-leaf-mid)" opacity="0.9" />
            <path d="M90 154C78 124 58 102 32 88C60 110 76 132 84 160Z" fill="url(#unique-leaf-light)" opacity="0.85" />
            <path d="M90 154C84 108 62 66 24 40M92 154C92 100 102 52 136 18M94 154C116 118 146 96 176 90" fill="none" stroke="#d8ecb8" strokeOpacity="0.35" strokeWidth="1.5" />
            <rect x="38" y="150" width="96" height="18" rx="9" fill="#fbf3ea" />
            <path d="M45 166H127L119 206C118 211 114 214 109 214H63C58 214 54 211 53 206Z" fill="url(#unique-pot-grad)" />
            <path d="M103 166H127L119 206C118 211 114 214 109 214H96C102 200 104 182 103 166Z" fill="#d9c7b6" opacity="0.45" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 440 190"
            className="unique-ribbon unique-ribbon--bottom">
            <defs>
              <linearGradient id="unique-ribbon-bottom-grad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#d1fe17" />
                <stop offset="0.5" stopColor="#93bb00" />
                <stop offset="1" stopColor="#526b05" />
              </linearGradient>
            </defs>
            <path
              d="M246 190C316 154 376 132 440 124L440 190Z"
              fill="#f1ffcd"
              opacity="0.95"
            />
            <path
              d="M16 190C108 120 246 60 440 44L440 108C314 120 212 146 150 190Z"
              fill="url(#unique-ribbon-bottom-grad)"
            />
            <path
              d="M16 190C108 120 246 60 440 44"
              fill="none"
              stroke="#e9ff8a"
              strokeOpacity="0.6"
              strokeWidth="2.5"
            />
          </svg>

          <div className="relative z-10 grid items-center gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8 lg:px-10 lg:py-12 xl:px-12">
            {/* Left: wall-mounted template screens */}
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="unique-collage relative">
              <div aria-hidden="true" className="unique-shelf-glow" />
              <div className="unique-collage-grid grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {templates?.slice(0, 6).map((template, i) => (
                  <motion.div
                    key={template.id}
                    initial={false}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                    className="unique-card group">
                    {Number(template.price) <= 0 && (
                      <FreeGiftBadge className="absolute left-2 top-2 z-10 origin-top-left scale-90" />
                    )}
                    {template.snapshot ? (
                      <picture>
                        <source
                          type="image/avif"
                          srcSet={`${template.snapshot.avif.w720} 720w, ${template.snapshot.avif.w1440} 1440w`}
                          sizes={CARD_SIZES}
                        />
                        <source
                          type="image/webp"
                          srcSet={`${template.snapshot.webp.w720} 720w, ${template.snapshot.webp.w1440} 1440w`}
                          sizes={CARD_SIZES}
                        />
                        <img
                          src={template.snapshot.webp.w720}
                          alt={template.title}
                          loading="lazy"
                          decoding="async"
                          width={template.snapshot.width}
                          height={template.snapshot.height}
                          className="unique-card-img"
                        />
                      </picture>
                    ) : (
                      <img
                        src={template.image_url || '/placeholder.svg'}
                        alt={template.title}
                        loading="lazy"
                        decoding="async"
                        width={1200}
                        height={900}
                        className="unique-card-img"
                      />
                    )}
                  </motion.div>
                ))}
                {isLoading &&
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="unique-card animate-pulse bg-white/70" />
                  ))}
              </div>
            </motion.div>

            {/* Right: copy + CTA + highlights */}
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative z-10 max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#BFD65A] bg-[#F1FFCD] px-4 py-2 text-xs font-semibold tracking-wide text-[#2F4A0D] shadow-[inset_0_0_0.7rem_rgba(209,254,23,0.45)] sm:text-sm">
                <Layers className="h-4 w-4" weight="duotone" aria-hidden="true" />
                {t('unique.badge')}
              </span>

              <h2 className="mt-5 font-slab text-[clamp(2rem,3.2vw,2.85rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#141A0F]">
                {t('unique.title1')}{' '}
                <span className="relative inline-block text-[#2F4A0D]">
                  {t('unique.title2')}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 12"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-2 left-0 h-2.5 w-full text-[#7FA600]">
                    <path
                      d="M4 8C26 3 66 2 116 6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{' '}
                {t('unique.title3')}
              </h2>

              <p className="mt-6 max-w-lg text-base leading-[1.65] text-[#4D5645] sm:text-[1.05rem]">
                {t('unique.subtitle')}
              </p>

              <Link
                to="/templates"
                className="unique-cta mt-8 inline-flex items-center gap-2.5 rounded-[14px] px-7 py-4 text-sm font-bold text-[#0f140b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 focus-visible:ring-offset-2 sm:text-base">
                {t('unique.viewAll')}
                <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
              </Link>

              <ul className="unique-features mt-10 grid grid-cols-2 gap-y-6 sm:grid-cols-4">
                {HIGHLIGHTS.map(({ key, icon: Icon }) => (
                  <li key={key} className="unique-feature flex flex-col items-center text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#F1FFCD] text-[#2F4A0D] shadow-[0_4px_12px_-8px_rgba(70,96,10,0.5)] ring-1 ring-[#BFD65A]/80">
                      <Icon className="h-5 w-5" weight="duotone" aria-hidden="true" />
                    </span>
                    <span className="mt-2.5 text-xs font-semibold text-[#141A0F] sm:text-sm">
                      {t(key)}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default UniqueThemesBanner
