import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const pythagoras: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Do two round things touch?', tr: 'İki yuvarlak şey birbirine değiyor mu?' }, source: code }],
}
