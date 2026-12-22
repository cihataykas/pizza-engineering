import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const jsx: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A slip for a table', tr: 'Bir masanın fişi' }, source: code }],
}
