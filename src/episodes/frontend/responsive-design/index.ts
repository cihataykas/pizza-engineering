import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const responsiveDesign: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'More columns when there is room', tr: 'Yer varsa daha çok sütun' }, source: code }],
}
