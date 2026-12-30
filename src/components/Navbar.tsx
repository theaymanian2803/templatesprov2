import { useCategories } from '@/hooks/useTemplates'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useFavorites } from '@/contexts/FavoritesContext'
import { useAllAccessPass, ALL_ACCESS_PRICE } from '@/hooks/useAllAccessPass'
import { formatPrice } from '@/lib/format'
import { useAdminRole } from '@/hooks/useAdminRole'
import { useUnreadNotificationCount } from '@/hooks/useNotifications'
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronRight,
  Cloud,
  Crown,
  Layers,
  ShoppingCart,
  Rocket,
  Palette,
  Code2,
  LayoutDashboard,
  Smartphone,
  Shield,
  FileText,
  HelpCircle,
  Users,
  Mail,
  BookOpen,
  Download,
  Library,
  FileCheck,
  Sparkles,
  Star,
  CreditCard,
  FileBarChart,
  Heart,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from '@/components/ui/icons'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from '@/lib/router'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from '@/components/LanguageSwitcher'

const categoryIconMap: Record<string, typeof ShoppingCart> = {
  'E-Commerce': ShoppingCart,
  'SaaS': Rocket,
  'Admin Templates': LayoutDashboard,
  'Portfolio': Palette,
  'Landing Pages': Layers,
  'UI Kits': Palette,
  'Code': Code2,
  'Mobile Apps': Smartphone,
  'WordPress Themes': FileText,
  'eCommerce Templates': ShoppingCart,
  'Site Templates': Layers,
  'Marketing Templates': Rocket,
  'CMS Templates': LayoutDashboard,
  'Blogging': FileText,
}

const getCategoryIcon = (cat: string) => {
  return categoryIconMap[cat] || LayoutDashboard
}

const userMenuItemClasses =
  'cursor-pointer text-[#262D20] hover:bg-[#F1F8E3] hover:text-[#10140C] focus:bg-[#F1F8E3] focus:text-[#10140C] transition-colors'

const signOutMenuItemClasses =
  'cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-600 focus:bg-red-50 focus:text-red-600 transition-colors'

const iconButtonClasses =
  'relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/80 text-[#262D20] shadow-[0_4px_12px_-8px_rgba(30,42,20,0.22)] backdrop-blur-md transition-colors hover:border-[#C7E06A] hover:bg-white hover:text-[#10140C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50'

const badgeClasses =
  'absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D1FE17] px-1 text-[10px] font-bold leading-none text-[#0f140b] ring-2 ring-white'

const navPillBase =
  'inline-flex items-center gap-1 rounded-full border px-3.5 py-2 font-slab text-[13px] font-bold tracking-[-0.015em] shadow-[0_4px_12px_-8px_rgba(30,42,20,0.22)] backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50'

const navPillActive = 'border-[#C7E06A] bg-[#F4FFD6] text-[#10140C]'

const navPillIdle = 'border-white/80 bg-white/80 text-[#26301D] hover:border-[#C7E06A] hover:bg-white hover:text-[#10140C]'

const megaPanelClasses =
  'pointer-events-auto fixed left-1/2 top-[84px] z-50 hidden w-[calc(100vw-24px)] -translate-x-1/2 pt-2 lg:block lg:top-[100px] lg:w-[calc(100vw-32px)]'

const megaCardClasses =
  'overflow-hidden rounded-[26px] border border-[#E1E9D4] bg-white/95 shadow-[0_34px_70px_-36px_rgba(30,42,20,0.5)] backdrop-blur-2xl'

const megaHeadingClasses = 'mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A846B]'

const MegaMenuItem = ({
  icon: Icon,
  title,
  desc,
  to,
  onClick,
}: {
  icon: typeof ShoppingCart
  title: string
  desc: string
  to: string
  onClick?: () => void
}) => (
  <Link
    to={to}
    onClick={onClick}
    className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#F4F9EB]">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1FBDA] text-[#3F6212] transition-colors group-hover:bg-[#D1FE17] group-hover:text-[#0f140b]">
      <Icon className="h-4 w-4" />
    </div>
    <div className="min-w-0">
      <p className="font-slab text-[13.5px] font-bold tracking-[-0.01em] text-[#10140C]">{title}</p>
      <p className="text-xs leading-snug text-[#626A5B]">{desc}</p>
    </div>
  </Link>
)

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [openMegaMenu, setOpenMegaMenu] = useState<string | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { user, signOut } = useAuth()
  const { totalItems, setAllAccess } = useCart()
  const { favorites } = useFavorites()
  const { data: allAccessPass } = useAllAccessPass()
  const { data: isAdmin } = useAdminRole()
  const { data: unreadNotifications } = useUnreadNotificationCount(!!user)
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const { data: categories } = useCategories()
  const passPrice = formatPrice(ALL_ACCESS_PRICE, { locale: i18n.language })

  useEffect(() => {
    const onScroll = () => setOpenMegaMenu(null)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Escape closes the inline search panel.
  useEffect(() => {
    if (!searchOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [searchOpen])

  // The mobile menu covers the page, so the page behind it must not scroll:
  // without this the list and the page move independently and the drawer feels
  // broken on touch. Closing on Escape and leaving the drawer when the layout
  // becomes the desktop nav keeps the lock from stranding a desktop visitor.
  useEffect(() => {
    if (!isOpen) return

    const { body } = document
    const previousOverflow = body.style.overflow
    const previousPaddingRight = body.style.paddingRight
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth

    body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onBreakpointChange = () => {
      if (desktop.matches) setIsOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onBreakpointChange)

    return () => {
      body.style.overflow = previousOverflow
      body.style.paddingRight = previousPaddingRight
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onBreakpointChange)
    }
  }, [isOpen])

  const openMega = (menu: string) => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    setOpenMegaMenu(menu)
  }

  const closeMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpenMegaMenu(null), 240)
  }

  const toggleMobileMenu = () => {
    setIsOpen((open) => !open)
    setSearchOpen(false)
    setOpenMegaMenu(null)
  }

  const toggleSearch = () => {
    setSearchOpen((open) => !open)
    setIsOpen(false)
    setOpenMegaMenu(null)
  }

  const handleSignOut = async () => {
    await signOut()
  }

  const handlePassClick = () => {
    setOpenMegaMenu(null)
    if (allAccessPass) {
      navigate('/downloads')
      return
    }
    setAllAccess(true)
    navigate('/checkout')
  }

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/templates?q=${encodeURIComponent(q)}` : '/templates')
    setQuery('')
    setIsOpen(false)
    setSearchOpen(false)
    setOpenMegaMenu(null)
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 lg:px-4 lg:pt-4">
        <div className="relative mx-auto max-w-[1320px]">
          <nav className="pointer-events-auto relative flex h-[72px] items-center justify-between gap-3 rounded-[24px] border border-white/60 bg-[#F7FAEE]/40 px-3 shadow-[0_20px_45px_-30px_rgba(30,42,20,0.5),inset_0_1px_0_rgba(255,255,255,0.55)] ring-1 ring-white/40 backdrop-blur-2xl lg:h-[84px] lg:rounded-[28px] lg:px-5">
            {/* Logo */}
            <Link to="/" aria-label="Unccodestore" className="flex shrink-0 items-center">
              <img
                src="/logo-mark.png"
                alt=""
                width={64}
                height={64}
                decoding="async"
                draggable={false}
                className="h-14 w-14 object-contain lg:h-16 lg:w-16"
              />
            </Link>

            {/* Desktop nav: one quiet pill group */}
            <div className="hidden items-center gap-1.5 lg:flex">
              {/* Browse */}
              <div
                className="relative"
                onMouseEnter={() => openMega('browse')}
                onMouseLeave={closeMega}>
                <button
                  type="button"
                  aria-expanded={openMegaMenu === 'browse'}
                  aria-haspopup="true"
                  className={`${navPillBase} ${openMegaMenu === 'browse' ? navPillActive : navPillIdle}`}>
                  {t('nav.browse')}
                  <ChevronDown className={`h-3 w-3 transition-transform ${openMegaMenu === 'browse' ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Company */}
              <div
                className="relative"
                onMouseEnter={() => openMega('company')}
                onMouseLeave={closeMega}>
                <button
                  type="button"
                  aria-expanded={openMegaMenu === 'company'}
                  aria-haspopup="true"
                  className={`${navPillBase} ${openMegaMenu === 'company' ? navPillActive : navPillIdle}`}>
                  {t('nav.company')}
                  <ChevronDown className={`h-3 w-3 transition-transform ${openMegaMenu === 'company' ? 'rotate-180' : ''}`} />
                </button>
                {openMegaMenu === 'company' && (
                  <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3">
                    <div className="w-[340px] rounded-2xl border border-[#E1E9D4] bg-white/95 p-2.5 shadow-[0_26px_54px_-30px_rgba(30,42,20,0.5)] backdrop-blur-2xl">
                      <MegaMenuItem icon={Users} title={t('nav.aboutUs')} desc={t('nav.aboutUsDesc')} to="/about" onClick={() => setOpenMegaMenu(null)} />
                      <MegaMenuItem icon={Cloud} title={t('nav.hosting')} desc={t('nav.hostingDesc')} to="/hosting" onClick={() => setOpenMegaMenu(null)} />
                      <MegaMenuItem icon={Mail} title={t('nav.contactUs')} desc={t('nav.contactUsDesc')} to="/contact" onClick={() => setOpenMegaMenu(null)} />
                      <MegaMenuItem icon={HelpCircle} title={t('nav.faq')} desc={t('nav.faqDesc')} to="/faq" onClick={() => setOpenMegaMenu(null)} />
                    </div>
                  </div>
                )}
              </div>

              {/* Pricing */}
              <Link
                to="/#pricing"
                onClick={() => setOpenMegaMenu(null)}
                className={`${navPillBase} ${navPillIdle}`}>
                {t('nav.pricing')}
              </Link>

              {/* Help & Legal */}
              <div
                className="relative"
                onMouseEnter={() => openMega('legal')}
                onMouseLeave={closeMega}>
                <button
                  type="button"
                  aria-expanded={openMegaMenu === 'legal'}
                  aria-haspopup="true"
                  className={`${navPillBase} ${openMegaMenu === 'legal' ? navPillActive : navPillIdle}`}>
                  {t('nav.helpLegal')}
                  <ChevronDown className={`h-3 w-3 transition-transform ${openMegaMenu === 'legal' ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {/* Desktop actions */}
            <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
              {/* Compact inline search on wide screens */}
              <form
                onSubmit={onSearch}
                role="search"
                className="hidden h-10 w-[190px] items-center rounded-full border border-white/80 bg-white/80 pl-3 pr-1 shadow-[0_4px_12px_-8px_rgba(30,42,20,0.22)] backdrop-blur-md transition-all duration-200 focus-within:w-[220px] focus-within:border-[#C7E06A] focus-within:bg-white focus-within:shadow-[0_10px_24px_-16px_rgba(100,140,10,0.55)] xl:flex">
                <Search className="h-3.5 w-3.5 shrink-0 text-[#6F7A5C]" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('common.search')}
                  aria-label={t('common.search')}
                  className="min-w-0 flex-1 bg-transparent px-2 text-[12.5px] text-[#10140C] outline-none placeholder:text-[#6F7A5C]/80"
                />
                <button
                  type="submit"
                  aria-label={t('common.submitSearch')}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D1FE17] text-[#0f140b] transition-colors hover:bg-[#E4FF6B]">
                  <Search className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                </button>
              </form>

              <LanguageSwitcher />

              {user ? (
                <>
                  <Link to="/notifications" className={iconButtonClasses} aria-label={t('notifications.title')}>
                    <Bell className="h-[18px] w-[18px]" />
                    {!!unreadNotifications && unreadNotifications > 0 && (
                      <span className={badgeClasses}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>
                    )}
                  </Link>
                  <Link to="/favorites" className={iconButtonClasses} aria-label={t('nav.favorites')}>
                    <Heart className="h-[18px] w-[18px]" />
                    {favorites.length > 0 && <span className={badgeClasses}>{favorites.length}</span>}
                  </Link>
                  <Link to="/cart" className={iconButtonClasses} aria-label={t('nav.cart')}>
                    <ShoppingCart className="h-[18px] w-[18px]" />
                    {totalItems > 0 && <span className={badgeClasses}>{totalItems > 9 ? '9+' : totalItems}</span>}
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10 rounded-full border border-white/80 bg-white/80 text-[#262D20] shadow-[0_4px_12px_-8px_rgba(30,42,20,0.22)] backdrop-blur-md hover:border-[#C7E06A] hover:bg-white">
                        <User className="h-[18px] w-[18px]" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-2xl border border-[#E1E9D4] bg-white p-1.5 text-[#10140C] shadow-[0_24px_50px_-28px_rgba(30,42,20,0.5)]">
                      <div className="px-3 py-2">
                        <p className="truncate text-sm font-semibold text-[#10140C]">{user.email}</p>
                        <p className="text-xs text-[#626A5B]">{t('nav.signedIn')}</p>
                      </div>
                      <DropdownMenuSeparator className="bg-[#E4E8DA]" />
                      <DropdownMenuItem asChild className={userMenuItemClasses}>
                        <Link to="/dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          {t('nav.dashboard')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className={userMenuItemClasses}>
                        <Link to="/downloads">
                          <Download className="mr-2 h-4 w-4" />
                          {t('nav.myDownloads')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className={userMenuItemClasses}>
                        <Link to="/notifications">
                          <Bell className="mr-2 h-4 w-4" />
                          {t('notifications.title')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className={userMenuItemClasses}>
                        <Link to="/profile">
                          <Settings className="mr-2 h-4 w-4" />
                          {t('nav.settings')}
                        </Link>
                      </DropdownMenuItem>
                      {isAdmin && (
                        <DropdownMenuItem asChild className={userMenuItemClasses}>
                          <Link to="/admin">
                            <Shield className="mr-2 h-4 w-4" />
                            {t('nav.admin')}
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator className="bg-[#E4E8DA]" />
                      <DropdownMenuItem onClick={handleSignOut} className={signOutMenuItemClasses}>
                        <LogOut className="mr-2 h-4 w-4" />
                        {t('nav.signOut')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Link to="/cart" className={iconButtonClasses} aria-label={t('nav.cart')}>
                    <ShoppingCart className="h-[18px] w-[18px]" />
                    {totalItems > 0 && <span className={badgeClasses}>{totalItems > 9 ? '9+' : totalItems}</span>}
                  </Link>
                  <Link to="/auth" className="ml-0.5">
                    <Button size="sm" className="h-10 rounded-full px-5 font-slab text-[13px] font-bold tracking-[-0.01em]">
                      {t('nav.signIn')}
                    </Button>
                  </Link>
                </>
              )}

              {/* Search toggle for lg..xl screens where the inline field is hidden */}
              <button
                type="button"
                onClick={toggleSearch}
                aria-label={t('common.search')}
                aria-expanded={searchOpen}
                className={`${iconButtonClasses} xl:hidden`}>
                {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
              </button>
            </div>

            {/* Mobile actions */}
            <div className="flex shrink-0 items-center gap-0.5 lg:hidden">
              <button
                type="button"
                onClick={toggleSearch}
                aria-label={t('common.search')}
                aria-expanded={searchOpen}
                className={iconButtonClasses}>
                {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
              </button>
              {user && (
                <Link to="/notifications" className={iconButtonClasses} aria-label={t('notifications.title')}>
                  <Bell className="h-5 w-5" />
                  {!!unreadNotifications && unreadNotifications > 0 && (
                    <span className={badgeClasses}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>
                  )}
                </Link>
              )}
              <Link to="/cart" className={iconButtonClasses} aria-label={t('nav.cart')}>
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && <span className={badgeClasses}>{totalItems > 9 ? '9+' : totalItems}</span>}
              </Link>
              <button
                type="button"
                id="mobile-menu-toggle"
                className={iconButtonClasses}
                onClick={toggleMobileMenu}
                aria-expanded={isOpen}
                aria-controls="mobile-menu"
                aria-label={isOpen ? t('common.closeMenu') : t('common.openMenu')}>
                {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </nav>

          {/* Compact search panel for mobile & lg..xl */}
          {searchOpen && (
            <div className="pointer-events-auto absolute inset-x-0 top-full z-20 mt-2">
              <form
                onSubmit={onSearch}
                role="search"
                className="flex items-center gap-1.5 rounded-[20px] border border-[#E1E9D4] bg-white/95 p-2 pl-4 shadow-[0_24px_50px_-28px_rgba(30,42,20,0.5)] backdrop-blur-xl">
                <Search className="h-4 w-4 shrink-0 text-[#6F7A5C]" aria-hidden="true" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('common.searchPlaceholder')}
                  aria-label={t('common.search')}
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#10140C] outline-none placeholder:text-[#6F7A5C]"
                />
                <button type="submit" className="btn-brand h-10 shrink-0 rounded-[14px] px-4 font-slab text-sm font-bold tracking-[-0.01em]">
                  {t('common.search')}
                </button>
              </form>
            </div>
          )}

          {/* Mobile menu: floating panel under the bar, scrolls on its own */}
          {isOpen && (
            <div
              id="mobile-menu"
              aria-labelledby="mobile-menu-toggle"
              className="pointer-events-auto absolute inset-x-0 top-full z-10 mt-2 max-h-[calc(100dvh-108px)] animate-fade-up overflow-y-auto overscroll-contain rounded-[24px] border border-[#E1E9D4] bg-[#FAFCF5] p-4 pb-7 shadow-[0_30px_60px_-30px_rgba(30,42,20,0.55)] no-scrollbar lg:hidden">
              <div className="flex flex-col gap-0.5">
                <div className="flex justify-end px-2 pb-1">
                  <LanguageSwitcher />
                </div>

                <p className="px-3 mb-1 mt-1 text-[11px] font-bold uppercase tracking-widest text-[#626A5B]/70">{t('nav.browse')}</p>
                <MobileNavLink to="/templates" onClick={() => setIsOpen(false)}>{t('nav.allTemplates')}</MobileNavLink>
                <MobileNavLink to="/templates?featured=true" onClick={() => setIsOpen(false)}>{t('nav.featuredThemes')}</MobileNavLink>
                <MobileNavLink to="/templates?sort=bestsellers" onClick={() => setIsOpen(false)}>{t('nav.bestSellers')}</MobileNavLink>
                <MobileNavLink to="/templates?sort=newest" onClick={() => setIsOpen(false)}>{t('nav.newestItems')}</MobileNavLink>
                <MobileNavLink to="/#pricing" onClick={() => setIsOpen(false)}>{t('nav.pricing')}</MobileNavLink>

                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false)
                    handlePassClick()
                  }}
                  className="btn-brand mx-0 mt-3 cursor-pointer rounded-2xl p-4 text-left">
                  <p className="flex items-center gap-1.5 font-slab text-sm font-bold">
                    <Crown className="h-4 w-4" />
                    {t('nav.allAccessPass')} — {passPrice}
                  </p>
                  <p className="mt-1 text-xs text-[#0f140b]/70">{t('nav.unlimitedDownloads300', { price: passPrice })}</p>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#0f140b] px-3 py-1.5 text-xs font-bold text-[#D1FE17]">
                    {allAccessPass ? t('nav.viewDownloads') : t('nav.getPass')}
                    <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                  </span>
                </button>

                <p className="px-3 mb-1 mt-4 text-[11px] font-bold uppercase tracking-widest text-[#626A5B]/70">{t('nav.categories')}</p>
                {(categories && categories.length > 0 ? categories : ['WordPress Themes', 'eCommerce Templates', 'Site Templates', 'Marketing Templates', 'CMS Templates', 'Blogging']).map((cat) => (
                  <MobileNavLink key={cat} to={`/templates?category=${encodeURIComponent(cat)}`} onClick={() => setIsOpen(false)}>
                    {cat}
                  </MobileNavLink>
                ))}

                <p className="px-3 mb-1 mt-4 text-[11px] font-bold uppercase tracking-widest text-[#626A5B]/70">{t('nav.company')}</p>
                <MobileNavLink to="/about" onClick={() => setIsOpen(false)}>{t('nav.aboutUs')}</MobileNavLink>
                <MobileNavLink to="/contact" onClick={() => setIsOpen(false)}>{t('nav.contactUs')}</MobileNavLink>
                <MobileNavLink to="/faq" onClick={() => setIsOpen(false)}>{t('nav.faq')}</MobileNavLink>

                <p className="px-3 mb-1 mt-4 text-[11px] font-bold uppercase tracking-widest text-[#626A5B]/70">{t('nav.helpLegal')}</p>
                <MobileNavLink to="/license" onClick={() => setIsOpen(false)}>{t('nav.license')}</MobileNavLink>
                <MobileNavLink to="/refunds" onClick={() => setIsOpen(false)}>{t('nav.refunds')}</MobileNavLink>
                <MobileNavLink to="/privacy" onClick={() => setIsOpen(false)}>{t('nav.privacyPolicy')}</MobileNavLink>
                <MobileNavLink to="/terms" onClick={() => setIsOpen(false)}>{t('nav.termsOfService')}</MobileNavLink>
                <MobileNavLink to="/cookies" onClick={() => setIsOpen(false)}>{t('nav.cookiePolicy')}</MobileNavLink>

                {user && (
                  <>
                    <p className="px-3 mb-1 mt-4 text-[11px] font-bold uppercase tracking-widest text-[#626A5B]/70">{t('nav.account')}</p>
                    <MobileNavLink to="/dashboard" onClick={() => setIsOpen(false)}>{t('nav.dashboard')}</MobileNavLink>
                    <MobileNavLink to="/downloads" onClick={() => setIsOpen(false)}>{t('nav.myDownloads')}</MobileNavLink>
                    <MobileNavLink to="/notifications" onClick={() => setIsOpen(false)}>{t('notifications.title')}</MobileNavLink>
                    <MobileNavLink to="/favorites" onClick={() => setIsOpen(false)}>{t('nav.favorites')} {favorites.length > 0 && `(${favorites.length})`}</MobileNavLink>
                    <MobileNavLink to="/profile" onClick={() => setIsOpen(false)}>{t('nav.settings')}</MobileNavLink>
                  </>
                )}

                <div className="my-3 h-px bg-[#E4EDD8]" />

                <div className="flex flex-col gap-2.5 px-1">
                  {user ? (
                    <>
                      <Link to="/dashboard" onClick={() => setIsOpen(false)}>
                        <Button variant="outline" size="sm" className="h-11 w-full rounded-xl font-slab text-sm font-semibold tracking-[-0.01em]">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          {t('nav.dashboard')}
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-11 w-full rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600"
                        onClick={() => {
                          handleSignOut()
                          setIsOpen(false)
                        }}>
                        <LogOut className="mr-2 h-4 w-4" />
                        {t('nav.signOut')}
                      </Button>
                    </>
                  ) : (
                    <Link to="/auth" className="w-full" onClick={() => setIsOpen(false)}>
                      <Button size="sm" className="h-11 w-full rounded-xl font-slab text-sm font-bold tracking-[-0.01em]">
                        {t('nav.signIn')}
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Browse mega panel (outside the blurred bar so fixed positioning stays viewport-relative) */}
      {openMegaMenu === 'browse' && (
        <div
          className={`${megaPanelClasses} max-w-[1160px]`}
          onMouseEnter={() => openMega('browse')}
          onMouseLeave={closeMega}>
          <div className={megaCardClasses}>
            <div className="grid grid-cols-[1.05fr_1fr_1fr] gap-6 p-5">
              <div>
                <p className={megaHeadingClasses}>{t('nav.categories')}</p>
                <div className="flex flex-col gap-0.5">
                  {(categories && categories.length > 0 ? categories : ['WordPress Themes', 'eCommerce Templates', 'Site Templates', 'Marketing Templates', 'CMS Templates', 'Blogging', 'E-Commerce', 'SaaS']).slice(0, 8).map((cat) => {
                    const Icon = getCategoryIcon(cat)
                    return (
                      <Link
                        key={cat}
                        to={`/templates?category=${encodeURIComponent(cat)}`}
                        onClick={() => setOpenMegaMenu(null)}
                        className="group flex items-center gap-2.5 rounded-xl px-3 py-2 transition-colors hover:bg-[#F4F9EB]">
                        <Icon className="h-4 w-4 text-[#6E7C5C] transition-colors group-hover:text-[#2F4A0D]" />
                        <span className="font-slab text-[13.5px] font-semibold tracking-[-0.01em] text-[#3D4A30] group-hover:text-[#10140C]">{cat}</span>
                      </Link>
                    )
                  })}
                </div>
              </div>
              <div>
                <p className={megaHeadingClasses}>{t('nav.featured')}</p>
                <MegaMenuItem icon={Sparkles} title={t('nav.featuredThemes')} desc={t('nav.featuredThemesDesc')} to="/templates?featured=true" onClick={() => setOpenMegaMenu(null)} />
                <MegaMenuItem icon={Star} title={t('nav.bestSellers')} desc={t('nav.bestSellersDesc')} to="/templates?sort=bestsellers" onClick={() => setOpenMegaMenu(null)} />
                <MegaMenuItem icon={Layers} title={t('nav.newestItems')} desc={t('nav.newestItemsDesc')} to="/templates?sort=newest" onClick={() => setOpenMegaMenu(null)} />
                <MegaMenuItem icon={Palette} title={t('nav.allTemplates')} desc={t('nav.allTemplatesDesc')} to="/templates" onClick={() => setOpenMegaMenu(null)} />
              </div>
              <div>
                <p className={megaHeadingClasses}>{t('nav.quickLinks')}</p>
                <MegaMenuItem icon={Download} title={t('nav.myDownloads')} desc={t('nav.myDownloadsDesc')} to="/downloads" onClick={() => setOpenMegaMenu(null)} />
                <MegaMenuItem icon={Heart} title={t('nav.myFavorites')} desc={t('nav.myFavoritesDesc')} to="/favorites" onClick={() => setOpenMegaMenu(null)} />
                <MegaMenuItem icon={ShoppingCart} title={t('nav.shoppingCart')} desc={t('nav.itemsInCart', { count: totalItems })} to="/cart" onClick={() => setOpenMegaMenu(null)} />
                <div className="btn-brand mt-3 rounded-2xl p-4">
                  <button
                    type="button"
                    onClick={handlePassClick}
                    className="group w-full cursor-pointer text-left">
                    <p className="flex items-center gap-1.5 font-slab text-sm font-bold">
                      <Crown className="h-4 w-4" />
                      {t('nav.allAccessPass')}
                    </p>
                    <p className="mt-1 text-xs text-[#0f140b]/70">{t('nav.unlimitedDownloads300', { price: passPrice })}</p>
                    <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#0f140b] px-3 py-1.5 text-xs font-bold text-[#D1FE17] transition-colors group-hover:bg-[#1c2614]">
                      {allAccessPass ? t('nav.viewDownloads') : t('nav.getPass')}
                      <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Help & legal mega panel */}
      {openMegaMenu === 'legal' && (
        <div
          className={`${megaPanelClasses} max-w-[1060px]`}
          onMouseEnter={() => openMega('legal')}
          onMouseLeave={closeMega}>
          <div className={megaCardClasses}>
            <div className="grid grid-cols-[1fr_1.15fr_1fr] gap-6 p-5">
              <div>
                <p className={megaHeadingClasses}>{t('nav.help')}</p>
                <div className="flex flex-col gap-0.5">
                  <MegaMenuItem icon={HelpCircle} title={t('nav.helpCenter')} desc={t('nav.helpCenterDesc')} to="/faq" onClick={() => setOpenMegaMenu(null)} />
                  <MegaMenuItem icon={Mail} title={t('nav.contactSupport')} desc={t('nav.contactSupportDesc')} to="/contact" onClick={() => setOpenMegaMenu(null)} />
                  <MegaMenuItem icon={HelpCircle} title={t('nav.faq')} desc={t('nav.faqDesc')} to="/faq" onClick={() => setOpenMegaMenu(null)} />
                </div>
              </div>
              <div>
                <p className={megaHeadingClasses}>{t('nav.legal')}</p>
                <div className="flex flex-col gap-0.5">
                  <MegaMenuItem icon={FileCheck} title={t('nav.license')} desc={t('nav.licenseDesc')} to="/license" onClick={() => setOpenMegaMenu(null)} />
                  <MegaMenuItem icon={Shield} title={t('nav.refunds')} desc={t('nav.refundsDesc')} to="/refunds" onClick={() => setOpenMegaMenu(null)} />
                  <MegaMenuItem icon={Library} title={t('nav.privacyPolicy')} desc={t('nav.privacyPolicyDesc')} to="/privacy" onClick={() => setOpenMegaMenu(null)} />
                  <MegaMenuItem icon={FileBarChart} title={t('nav.termsOfService')} desc={t('nav.termsOfServiceDesc')} to="/terms" onClick={() => setOpenMegaMenu(null)} />
                  <MegaMenuItem icon={FileText} title={t('nav.cookiePolicy')} desc={t('nav.cookiePolicyDesc')} to="/cookies" onClick={() => setOpenMegaMenu(null)} />
                </div>
              </div>
              <div>
                <div className="btn-brand-soft mt-3 rounded-2xl p-4">
                  <p className="font-slab text-sm font-bold">{t('sidebar.contactSupport')}</p>
                  <p className="mt-1 text-xs text-[#2F4A0D]/80">{t('nav.contactSupportDesc')}</p>
                  <Link
                    to="/contact"
                    onClick={() => setOpenMegaMenu(null)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-bold text-[#3F6212] transition-colors hover:bg-white">
                    {t('nav.contactUs')}
                    <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Spacer preserving page offset below the fixed floating bar */}
      <div aria-hidden="true" className="h-[84px] lg:h-[100px]" />
    </>
  )
}

const MobileNavLink = ({
  to,
  onClick,
  children,
}: {
  to: string
  onClick: () => void
  children: React.ReactNode
}) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center justify-between rounded-xl px-3 py-2.5 font-slab text-[14.5px] font-semibold tracking-[-0.01em] text-[#3A4334] transition-colors hover:bg-[#F1F8E3] hover:text-[#10140C]">
    {children}
    <ChevronRight className="h-4 w-4 text-[#7A846B]" />
  </Link>
)

export default Navbar
