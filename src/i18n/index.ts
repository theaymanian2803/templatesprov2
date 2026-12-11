import { createInstance, type i18n as I18nInstance } from 'i18next'
import { initReactI18next } from 'react-i18next'
import { createIsomorphicFn } from '@tanstack/react-start'
import { getCookie, getRequestUrl } from '@tanstack/react-start/server'
import en from './locales/en'
import fr from './locales/fr'
import ar from './locales/ar'
import enTemplates from './locales/en.templates'
import frTemplates from './locales/fr.templates'
import arTemplates from './locales/ar.templates'
import enPreview from './locales/en.preview'
import frPreview from './locales/fr.preview'
import arPreview from './locales/ar.preview'
import enCheckout from './locales/en.checkout'
import frCheckout from './locales/fr.checkout'
import arCheckout from './locales/ar.checkout'
import enPages from './locales/en.pages'
import frPages from './locales/fr.pages'
import arPages from './locales/ar.pages'
import enComponents from './locales/en.components'
import frComponents from './locales/fr.components'
import arComponents from './locales/ar.components'

export type Lang = 'fr' | 'ar' | 'en'

export const SSR_LANG: Lang = 'fr'

/** Cookie that carries the visitor's language to the server, so SSR can render it. */
export const LANG_COOKIE = 'lang'

const LANGS: Lang[] = ['fr', 'ar', 'en']

export const isLang = (value: string | null | undefined): value is Lang =>
  !!value && LANGS.includes(value as Lang)

const resources = {
  en: { translation: { ...en, ...enTemplates, ...enPreview, ...enCheckout, ...enPages, ...enComponents } },
  fr: { translation: { ...fr, ...frTemplates, ...frPreview, ...frCheckout, ...frPages, ...frComponents } },
  ar: { translation: { ...ar, ...arTemplates, ...arPreview, ...arCheckout, ...arPages, ...arComponents } },
}

/**
 * `?lang=` and the `lang` cookie are read on both sides of the wire. They are
 * the only two inputs the server can also see, which is what lets SSR and the
 * first client render agree on a language.
 *
 * `localStorage` is deliberately not consulted: it is invisible to the server,
 * so a stored language would only ever change the client's first render, and
 * React would compare translated client markup with French server markup
 * (`Minified React error #425`) or abandon the hydrated boundary (#421).
 */
const readUrlLang = createIsomorphicFn()
  .server(() => {
    try {
      return new URL(getRequestUrl()).searchParams.get('lang')
    } catch {
      return null
    }
  })
  .client(() => new URLSearchParams(window.location.search).get('lang'))

const readCookieLang = createIsomorphicFn()
  .server(() => {
    try {
      return getCookie(LANG_COOKIE) ?? null
    } catch {
      return null
    }
  })
  .client(() => {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LANG_COOKIE}=([^;]+)`))
    return match ? decodeURIComponent(match[1]) : null
  })

/**
 * The decision itself, kept pure so it can be tested: `?lang=` wins, then the
 * cookie, then the language the server renders. Both inputs are visible to the
 * server, which is what keeps SSR and the first client render in agreement.
 */
export const pickLang = (
  urlLang: string | null | undefined,
  cookieLang: string | null | undefined,
): Lang => {
  if (isLang(urlLang)) return urlLang
  if (isLang(cookieLang)) return cookieLang
  return SSR_LANG
}

/** The language this request/render should use. Same answer on server and client. */
export const resolveLang = (): Lang => pickLang(readUrlLang(), readCookieLang())

export const langDir = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr')

/** A fresh i18next instance; the server must not share one between requests. */
export const createI18n = (lang: Lang): I18nInstance => {
  const instance = createInstance()
  void instance.use(initReactI18next).init({
    resources,
    lng: lang,
    fallbackLng: SSR_LANG,
    interpolation: { escapeValue: false },
    // Resources are inline, so init is synchronous: the first render already
    // has translations instead of keys.
    initAsync: false,
    react: { useSuspense: false },
  })
  return instance
}

export const applyLang = (lang: Lang) => {
  document.documentElement.lang = lang
  document.documentElement.dir = langDir(lang)
}

/** Persist the choice where the server can see it, then switch this instance. */
export const setLanguage = (instance: I18nInstance, lang: Lang) => {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`
  applyLang(lang)
  void instance.changeLanguage(lang)
}
