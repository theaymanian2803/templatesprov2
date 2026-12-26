import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { useState, type ReactNode } from 'react'
import { I18nextProvider, useTranslation } from 'react-i18next'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { CartProvider } from '@/contexts/CartContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { FavoritesProvider } from '@/contexts/FavoritesContext'
import ScrollToTop from '@/components/ScrollToTop'
import CookieConsent from '@/components/CookieConsent'
import ChatBubble from '@/components/ChatBubble'
import SiteAssistant from '@/components/assistant/SiteAssistant'

import '@/index.css'
import { createI18n, langDir, resolveLang } from '@/i18n'

const queryClient = new QueryClient()

function RootDocument({ children }: { children: ReactNode }) {
  // Resolved from `?lang=` / the `lang` cookie, which the server can read too,
  // so the document and its markup are rendered in the visitor's language from
  // the first byte - no post-hydration language switch.
  const lang = resolveLang()

  return (
    <html lang={lang} dir={langDir(lang)}>
      <head>
        <HeadContent />
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <title>Unccodestore — Templates Web Premium & Code Source</title>
        <meta name="author" content="Unccodestore" />
        <meta
          name="description"
          content="Unccodestore est la plateforme n°1 des templates web premium, du code source et des kits UI. Achetez des assets prêts pour la production pour développeurs et designers."
        />
        <meta
          property="og:description"
          content="Templates web premium et code source pour votre prochaine grande idée."
        />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400..800;1,400..700&family=Space+Grotesk:wght@300..700&family=JetBrains+Mono:wght@400;500&family=Cairo:wght@400;500;600;700;800&family=Amiri:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

/**
 * The i18n instance is per request on the server and per page load in the
 * browser, always created in the language `resolveLang()` reports - so SSR and
 * the first client render produce identical markup.
 */
function RootComponent() {
  const [i18n] = useState(() => createI18n(resolveLang()))

  return (
    <I18nextProvider i18n={i18n}>
      <MotionConfig reducedMotion="user">
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <FavoritesProvider>
              <CartProvider>
                <TooltipProvider>
                  <RootContent />
                </TooltipProvider>
              </CartProvider>
            </FavoritesProvider>
          </AuthProvider>
        </QueryClientProvider>
      </MotionConfig>
    </I18nextProvider>
  )
}

function RootContent() {
  const { t } = useTranslation()

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[200] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#10140C] focus:shadow-lg">
        {t('common.skipToContent')}
      </a>
      <Toaster />
      <Sonner />
      <ScrollToTop />
      <CookieConsent />
      <ChatBubble />
      <SiteAssistant />
      <div id="main-content">
        <Outlet />
      </div>
    </>
  )
}

export const Route = createRootRoute({
  shellComponent: RootDocument,
  component: RootComponent,
})
