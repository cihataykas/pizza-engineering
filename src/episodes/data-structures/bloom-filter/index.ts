import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const bloomFilter: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Twelve lamps and three names', tr: 'On iki lamba, üç isim' }, source: code }],
}
