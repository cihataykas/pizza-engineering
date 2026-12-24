/**
 * English and Turkish live next to the drawings. Every other language is one
 * file per episode in src/locales, loaded only when someone picks it. A line
 * that has no translation yet is shown in English.
 */
export const languages = [
  { code: 'en', name: 'English' },
  { code: 'zh', name: '简体中文' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'es', name: 'Español' },
  { code: 'ar', name: 'العربية' },
  { code: 'fr', name: 'Français' },
  { code: 'pt', name: 'Português' },
  { code: 'de', name: 'Deutsch' },
  { code: 'ja', name: '日本語' },
  { code: 'tr', name: 'Türkçe' },
] as const

export type Lang = (typeof languages)[number]['code']
/** A text in the two languages of the episode folder, plus any that were loaded. */
export type Text = { en: string; tr: string } & Partial<Record<Lang, string>>

export const isLang = (code: unknown): code is Lang => languages.some((language) => language.code === code)
export const direction = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr')

export const inLang = (text: Text, lang: Lang) => text[lang] ?? text.en

export type Words = Record<string, string | string[]>

/** The words drawn in a scene, for every language. English fills the gaps. */
export function labels<T extends Words>(text: { en: T; tr: T }): Record<Lang, T> {
  const all = Object.fromEntries(languages.map(({ code }) => [code, text.en])) as Record<Lang, T>
  return Object.assign(all, text)
}

/** Puts values into a text: fill('Guest {n}', { n: 2 }) is "Guest 2". */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole))

const tags: Partial<Record<Lang, string>> = { tr: 'tr-TR', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', pt: 'pt-BR', hi: 'en-IN' }
/** 1,000 in English, 1.000 in Turkish. Digits stay 0 to 9 in every language. */
export const formatNumber = (value: number, lang: Lang) =>
  value.toLocaleString(tags[lang] ?? 'en-US', { useGrouping: 'always' })
/** A word inside a line of text. German keeps the capital of its nouns. */
export const lower = (word: string, lang: Lang) => (lang === 'de' ? word : word.toLocaleLowerCase(lang))

export const percent = (value: number, lang: Lang) =>
  (value / 100).toLocaleString(tags[lang] ?? 'en-US', { style: 'percent', maximumFractionDigits: 1 })
