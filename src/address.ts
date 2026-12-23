import { isLang, type Lang } from './engine/language'

/**
 * English has the short addresses: /backend/cache. Every other language has its code in front:
 * /tr/backend/cache. Without a topic it is the welcome page: / or /tr.
 */
export const address = (lang: Lang, path = '') => `/${[lang === 'en' ? '' : lang, path].filter(Boolean).join('/')}`

/** Topics that moved to another category. Their old links still work. */
export const moved: Record<string, string> = {
  'software-engineering/algorithm': 'algorithms/algorithm',
  'software-engineering/big-o': 'algorithms/big-o',
  'software-engineering/binary-search': 'algorithms/binary-search',
  'software-engineering/recursion': 'algorithms/recursion',
  'software-engineering/array-linked-list': 'data-structures/array-linked-list',
  'software-engineering/stack-queue': 'data-structures/stack-queue',
  'software-engineering/hash-map': 'data-structures/hash-map',
}

/** An address without a language says nothing about the language: the visitor's own one is used then. */
export function readAddress({ pathname, hash }: { pathname: string; hash: string }): { lang?: Lang; path: string } {
  // Links from before had the topic after a #.
  const parts = (hash.startsWith('#/') ? hash.slice(1) : pathname).split('/').filter(Boolean)
  const lang = isLang(parts[0]) ? parts[0] : undefined
  const path = parts.slice(lang ? 1 : 0).join('/')
  return { ...(lang && { lang }), path: moved[path] ?? path }
}
