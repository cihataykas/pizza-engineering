import { isLang, type Lang } from './engine/language'

/**
 * English has the short addresses: /backend/cache. Every other language has its code in front:
 * /tr/backend/cache. Without a topic it is the welcome page: / or /tr.
 */
export const address = (lang: Lang, path = '') => `/${[lang === 'en' ? '' : lang, path].filter(Boolean).join('/')}`

/** An address without a language says nothing about the language: the visitor's own one is used then. */
export function readAddress({ pathname, hash }: { pathname: string; hash: string }): { lang?: Lang; path: string } {
  // Links from before had the topic after a #.
  const parts = (hash.startsWith('#/') ? hash.slice(1) : pathname).split('/').filter(Boolean)
  return isLang(parts[0]) ? { lang: parts[0], path: parts.slice(1).join('/') } : { path: parts.join('/') }
}
