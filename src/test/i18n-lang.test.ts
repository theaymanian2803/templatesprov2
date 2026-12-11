import { afterEach, describe, expect, it, vi } from 'vitest'
import { LANG_COOKIE, createI18n, pickLang, resolveLang, setLanguage } from '@/i18n'

/**
 * The rule these tests protect: the language used by the first client render
 * must be one the server can also see (`?lang=` or the `lang` cookie). Anything
 * only the browser can see - localStorage above all - changes the client's first
 * render relative to the server's and produces `Minified React error #425`/`#421`
 * on hydration.
 */
const clearLangInputs = () => {
  document.cookie = `${LANG_COOKIE}=; path=/; max-age=0`
  localStorage.clear()
  window.history.replaceState({}, '', '/')
}

describe('pickLang', () => {
  it('falls back to the language the server renders', () => {
    expect(pickLang(null, null)).toBe('fr')
    expect(pickLang(undefined, undefined)).toBe('fr')
  })

  it('reads the cookie the server can also see', () => {
    expect(pickLang(null, 'ar')).toBe('ar')
  })

  it('lets ?lang= win over the cookie', () => {
    expect(pickLang('en', 'ar')).toBe('en')
  })

  it('ignores values it cannot render', () => {
    expect(pickLang('de', 'de')).toBe('fr')
    expect(pickLang('', null)).toBe('fr')
  })
})

describe('resolveLang', () => {
  afterEach(clearLangInputs)

  it('ignores localStorage, which the server cannot see', () => {
    localStorage.setItem('lang', 'ar')
    expect(resolveLang()).toBe('fr')
  })
})

describe('createI18n', () => {
  it('has translations for the requested language on the first render', () => {
    const ar = createI18n('ar')
    const en = createI18n('en')

    expect(ar.t('common.skipToContent')).not.toBe('common.skipToContent')
    expect(ar.t('common.skipToContent')).not.toBe(en.t('common.skipToContent'))
  })
})

describe('setLanguage', () => {
  afterEach(clearLangInputs)

  it('persists the choice where the server can read it and updates the document', async () => {
    const instance = createI18n('fr')

    setLanguage(instance, 'ar')

    expect(document.cookie).toContain(`${LANG_COOKIE}=ar`)
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    await vi.waitFor(() => expect(instance.language).toBe('ar'))
  })
})
