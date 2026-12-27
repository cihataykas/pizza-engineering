import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const strictMode: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two quiet mistakes get loud', tr: 'İki sessiz hata sesini çıkarıyor' }, source: code }],
}
