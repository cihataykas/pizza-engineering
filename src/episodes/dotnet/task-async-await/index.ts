import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const taskAsyncAwait: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The thread goes back while the database works', tr: 'Veritabanı çalışırken thread geri döner' }, source: code }],
}
