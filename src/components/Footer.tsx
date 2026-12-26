import { useState } from 'react'
import { Twitter, Instagram, Linkedin, Github, Youtube, Mail, Loader2 } from '@/components/ui/icons'
import { BotanicalCorner } from '@/components/botanical/Botanical'
import { Link } from '@/lib/router'
import { useTranslation } from 'react-i18next'
import { useToast } from '@/hooks/use-toast'
import { subscribeToNewsletter } from '@/server/functions/newsletter'

const footerLinkKeys: Record<string, { key: string; to: string }[]> = {
  'footer.browse': [
    { key: 'footer.allTemplates', to: '/templates' },
    { key: 'footer.featuredThemes', to: '/templates?featured=true' },
    { key: 'footer.bestSellers', to: '/templates?sort=bestsellers' },
    { key: 'footer.newestItems', to: '/templates?sort=newest' },
  ],
  'footer.company': [
    { key: 'footer.aboutUs', to: '/about' },
    { key: 'footer.hosting', to: '/hosting' },
    { key: 'footer.contactUs', to: '/contact' },
    { key: 'footer.faq', to: '/faq' },
  ],
  'footer.helpLegal': [
    { key: 'footer.helpCenter', to: '/faq' },
    { key: 'footer.license', to: '/license' },
    { key: 'footer.refunds', to: '/refunds' },
    { key: 'footer.privacyPolicy', to: '/privacy' },
  ],
  'footer.account': [
    { key: 'footer.dashboard', to: '/dashboard' },
    { key: 'footer.myDownloads', to: '/downloads' },
    { key: 'footer.favorites', to: '/favorites' },
    { key: 'footer.shoppingCart', to: '/cart' },
  ],
}

const Footer = () => {
  const { t } = useTranslation()
  const { toast } = useToast()
  const year = new Date().getFullYear()
  const [email, setEmail] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!value || isSubscribing) return
    setIsSubscribing(true)
    try {
      await subscribeToNewsletter({ data: { email: value } })
      toast({ title: t('footer.subscribeSuccess') })
      setEmail('')
    } catch (error: any) {
      toast({ title: t('footer.subscribeError'), description: error.message, variant: 'destructive' })
    } finally {
      setIsSubscribing(false)
    }
  }

  return (
    <footer className="relative overflow-hidden bg-[#F2F5EA] text-[#10140C] pt-16">
      {/* subtle lime glow from the top edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(80% 34% at 50% 0%, rgba(209,254,23,0.18) 0%, rgba(242,245,234,0) 55%)',
        }}
      />

      {/* Corner plant — kept small so links stay readable */}
      <BotanicalCorner
        art="cluster"
        position="bottom-right"
        className="pointer-events-none -bottom-1 -right-1 w-[clamp(110px,11vw,160px)] opacity-65"
      />

      <div className="relative container mx-auto z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" aria-label="Unccodestore" className="flex items-center gap-2.5 mb-4">
              <img
                src="/logo-mark.png"
                alt=""
                width={52}
                height={52}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-[52px] w-[52px] shrink-0 object-contain"
              />
              <span className="font-slab font-bold text-xl text-[#10140C] tracking-tight">Unccodestore</span>
            </Link>
            <p className="text-[#5F6657] mb-6 max-w-xs leading-relaxed text-sm">
              {t('footer.tagline')}
            </p>
            <div className="flex items-center gap-3">
              {[
                { Icon: Twitter, label: 'Twitter' },
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Linkedin, label: 'LinkedIn' },
                { Icon: Github, label: 'GitHub' },
                { Icon: Youtube, label: 'YouTube' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-white/70 border border-[#DCE6CC] flex items-center justify-center text-[#5F6657] hover:bg-[#D1FE17]/35 hover:border-[#A0C213] hover:text-[#2F4A0D] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          {Object.entries(footerLinkKeys).map(([title, links]) => (
            <div key={title}>
              <h3 className="mb-4 font-slab text-[15px] font-bold tracking-[-0.015em] text-[#10140C]">
                {t(title)}
              </h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.key}>
                    <Link
                      to={link.to}
                      className="font-slab text-[14.5px] font-semibold tracking-[-0.01em] text-[#4F5A44] transition-colors hover:text-[#2F4A0D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50">
                      {t(link.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="border-t border-[#DCE5CE] py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-md">
              <h3 className="font-slab font-bold text-lg text-[#10140C] mb-1">{t('footer.newsletterTitle')}</h3>
              <p className="text-sm text-[#5F6657]">
                {t('footer.newsletterDesc')}
              </p>
            </div>
            <form
              onSubmit={handleSubscribe}
              className="flex w-full md:w-auto gap-3">
              <div className="relative flex-1 md:w-72">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#626A5B]/60" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label={t('footer.emailPlaceholder')}
                  placeholder={t('footer.emailPlaceholder')}
                  className="w-full h-11 pl-11 pr-4 rounded-lg bg-white border border-[#DCE6CC] text-sm text-[#10140C] placeholder:text-[#626A5B]/60 focus:outline-none focus:border-[#A0C213] focus:ring-2 focus:ring-[#D1FE17]/40 transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={isSubscribing}
                className="btn-brand inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg px-6 font-slab text-sm font-bold tracking-[-0.01em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 disabled:opacity-60">
                {isSubscribing && <Loader2 className="w-4 h-4 animate-spin" />}
                {t('footer.subscribe')}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-[#DCE5CE] z-10">
        <div className="container mx-auto py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[#5F6657]/75 text-sm">
          <p>{t('footer.rights', { year })}</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="font-slab text-[13.5px] font-semibold tracking-[-0.01em] text-[#3D4A30] transition-colors hover:text-[#2F4A0D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50">{t('footer.privacy')}</Link>
            <Link to="/terms" className="font-slab text-[13.5px] font-semibold tracking-[-0.01em] text-[#3D4A30] transition-colors hover:text-[#2F4A0D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50">{t('footer.terms')}</Link>
            <Link to="/cookies" className="font-slab text-[13.5px] font-semibold tracking-[-0.01em] text-[#3D4A30] transition-colors hover:text-[#2F4A0D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50">{t('footer.cookies')}</Link>
            <Link to="/license" className="font-slab text-[13.5px] font-semibold tracking-[-0.01em] text-[#3D4A30] transition-colors hover:text-[#2F4A0D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50">{t('footer.license')}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
