import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const streams: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Three streams joined together', tr: 'Birbirine bağlı üç stream' }, source: code }],
}
