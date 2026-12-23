import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const bubbleSort: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Swap neighbors, stop when nothing moved', tr: 'Komşuları değiştir, değişim yoksa dur' }, source: code }],
}
