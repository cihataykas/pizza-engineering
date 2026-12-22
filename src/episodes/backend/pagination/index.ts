import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const pagination: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two pages with a cursor', tr: 'Cursor ile iki sayfa' }, source: code }],
}
