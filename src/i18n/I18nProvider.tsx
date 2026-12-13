import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext } from './context'
import { detectLocale, MESSAGES, type Locale } from './messages'

const STORAGE_KEY = 'locale'

function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectLocale(readSaved(), navigator.languages))

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = MESSAGES[locale].appTitle
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage may be blocked; the choice then lasts for this visit only.
    }
  }, [])

  const value = useMemo(() => ({ locale, setLocale, t: MESSAGES[locale] }), [locale, setLocale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
