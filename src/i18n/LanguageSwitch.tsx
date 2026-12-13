import { useI18n } from './context'
import { LOCALES } from './messages'

export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n()
  return (
    <div className="lang-switch" role="radiogroup" aria-label={t.languageLabel}>
      {LOCALES.map((l) => (
        <button
          key={l.value}
          role="radio"
          aria-checked={locale === l.value}
          lang={l.value}
          className={locale === l.value ? 'lang selected' : 'lang'}
          onClick={() => setLocale(l.value)}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}
