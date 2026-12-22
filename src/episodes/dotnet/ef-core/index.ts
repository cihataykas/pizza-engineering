import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const efCore: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Read one order, change it, save it', tr: 'Bir siparişi oku, değiştir, kaydet' }, source: code }],
}
