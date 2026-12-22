import { languages, type Lang } from '../engine/language'
import { ui } from '../i18n'

export function LanguageSelect({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  return (
    <label className="langs">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3A9 9 0 1 0 12.01 3ZM3.5 9H20.5M3.5 15H20.5M12 3Q7.5 7.5 7.5 12T12 21Q16.5 16.5 16.5 12T12 3" />
      </svg>
      <select value={lang} aria-label={ui[lang].language} onChange={(e) => onLang(e.target.value as Lang)}>
        {languages.map(({ code, name }) => (
          <option key={code} value={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}
