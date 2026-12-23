import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const lruCache: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Room for three jars', tr: 'Üç kavanozluk yer' }, source: code }],
}
