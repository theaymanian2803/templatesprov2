import { useTranslation } from 'react-i18next'
import { ArrowRight, MonitorSmartphone } from '@/components/ui/icons'
import { Link } from '@/lib/router'
import type { TemplateSnapshot } from '@/lib/snapshot'

const WEBSITE_PREVIEW_LABEL = 'animalsfoodprotemplates.unccode.site'
const SHOWCASE_SIZES = '(min-width: 1280px) 1152px, 100vw'

// Regenerate with:
// npm run snapshot:templates -- --url https://animalsfoodprotemplates.unccode.site/ --prefix showcase --dismiss-aria "Passer la visite"
const SHOWCASE_SNAPSHOT: TemplateSnapshot = {
  avif: {
    w720: 'https://pub-3fe2b2a234a04507951dc3d5646b7a33.r2.dev/snapshots/showcase-16ff606685-720.avif',
    w1440: 'https://pub-3fe2b2a234a04507951dc3d5646b7a33.r2.dev/snapshots/showcase-16ff606685-1440.avif',
  },
  webp: {
    w720: 'https://pub-3fe2b2a234a04507951dc3d5646b7a33.r2.dev/snapshots/showcase-16ff606685-720.webp',
    w1440: 'https://pub-3fe2b2a234a04507951dc3d5646b7a33.r2.dev/snapshots/showcase-16ff606685-1440.webp',
  },
  width: 1440,
  height: 900,
}

const WebsiteAppShowcase = () => {
  const { t } = useTranslation()

  return (
    <section id="showcase" className="relative paper-lines py-20 md:py-28 text-[#111111]">
      <div className="container mx-auto max-w-6xl">
        <div className="showcase-composition">
          {/* Website — fills the space, static (no scrolling) */}
          <div className="showcase-browser">
            <div className="showcase-browser-bar">
              <span className="showcase-dots" aria-hidden="true">
                <i className="showcase-dot showcase-dot--r" />
                <i className="showcase-dot showcase-dot--a" />
                <i className="showcase-dot showcase-dot--g" />
              </span>
              <span className="showcase-url">{WEBSITE_PREVIEW_LABEL}</span>
              <span className="showcase-live">
                <span className="showcase-live-dot" aria-hidden="true" />
                {t('showcase.livePreview')}
              </span>
            </div>

            <div className="showcase-viewport">
              <picture>
                <source
                  type="image/avif"
                  srcSet={`${SHOWCASE_SNAPSHOT.avif.w720} 720w, ${SHOWCASE_SNAPSHOT.avif.w1440} 1440w`}
                  sizes={SHOWCASE_SIZES}
                />
                <source
                  type="image/webp"
                  srcSet={`${SHOWCASE_SNAPSHOT.webp.w720} 720w, ${SHOWCASE_SNAPSHOT.webp.w1440} 1440w`}
                  sizes={SHOWCASE_SIZES}
                />
                <img
                  src={SHOWCASE_SNAPSHOT.webp.w1440}
                  srcSet={`${SHOWCASE_SNAPSHOT.webp.w720} 720w, ${SHOWCASE_SNAPSHOT.webp.w1440} 1440w`}
                  sizes={SHOWCASE_SIZES}
                  width={SHOWCASE_SNAPSHOT.width}
                  height={SHOWCASE_SNAPSHOT.height}
                  alt={t('showcase.websiteLabel')}
                  loading="lazy"
                  decoding="async"
                  className="showcase-image"
                />
              </picture>
              <div className="showcase-scrim" aria-hidden="true" />

              {/* Text inside the website */}
              <div className="showcase-copy">
                <span className="showcase-badge">
                  <MonitorSmartphone className="w-3.5 h-3.5" />
                  {t('showcase.badge')}
                </span>
                <h2 className="showcase-title">
                  {t('showcase.title1')} <span className="text-[#e85a2d]">{t('showcase.title2')}</span>
                </h2>
                <p className="showcase-subtitle">{t('showcase.subtitle')}</p>
                <Link to="/templates" className="showcase-cta">
                  {t('showcase.cta')}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>

          {/* Mobile — on top of the website */}
          <div className="showcase-phone">
            <div className="app-phone">
              <span className="app-phone-glow" aria-hidden="true" />
              <span className="app-phone-notch" aria-hidden="true" />
              <div className="app-phone-screen">
                <picture>
                  <source srcSet="/android.webp" type="image/webp" />
                  <img
                    src="/android.png"
                    alt={t('showcase.mobileLabel')}
                    loading="lazy"
                    decoding="async"
                    width={1080}
                    height={2424}
                  />
                </picture>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WebsiteAppShowcase
