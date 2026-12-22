import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const precisionRecall: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two numbers for one alarm', tr: 'Bir alarm için iki sayı' }, source: code }],
}
