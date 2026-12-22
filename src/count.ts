import type { Lang } from './engine/language'

export type Happening = 'videos' | 'play' | 'finish' | 'github' | 'x'

/** Counts that something happened. It says what and where, never who: see worker/index.ts. */
export function count(what: Happening, lang: Lang, path = '') {
  if (import.meta.env.PROD) navigator.sendBeacon('/count', JSON.stringify({ what, lang, path }))
}
